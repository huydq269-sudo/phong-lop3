"""Verify V4.1.0 features: SFX, Ghost Duel, XSS safety, Trophy Card, Voice Rec, Transfer LZString/QR, Typing fit, Offline SW."""

from functools import partial
import json
import os
from pathlib import Path
import sys
from threading import Thread

sys.path.insert(0, str(Path(__file__).resolve().parent))
from verify_ioe_v33 import CHROME, LocalServer, QuietHandler, ROOT

from playwright.sync_api import expect, sync_playwright

ALLOWED_KEYS = {
    "hub_v2_state",
    "ioe_grade3_practice_v1",
    "ioe_grade3_mock_draft_v33",
    "phong_hk1_exams_v1",
    "be-tap-lai-v1",
    "phong_lop3_srs_v1",
}


def attach_error_listeners(target, base_url, errors):
    def on_console(msg):
        src = (msg.location or {}).get("url", "")
        if msg.type == "error" and (not src or src.startswith(base_url)):
            errors.append(f"console: {msg.text}")

    target.on("console", on_console)
    target.on("pageerror", lambda exc: errors.append(f"pageerror: {exc}"))
    target.on(
        "response",
        lambda res: errors.append(f"http {res.status}: {res.url}")
        if res.status >= 400 and res.url.startswith(base_url)
        else None,
    )


def verify_sfx_and_keys(page, base_url):
    page.goto(base_url + "index.html", wait_until="load")
    page.evaluate("localStorage.clear()")
    page.reload(wait_until="load")

    sfx_res = page.evaluate("""() => {
        Sfx.correct(1);
        Sfx.correct(4);
        Sfx.wrong();
        Sfx.bossHit();
        Sfx.bossDefeat();
        Sfx.coin();
        Sfx.keyClick();
        return {
            before: HubV2.isSfxEnabled(),
            keys: Object.keys(localStorage)
        };
    }""")
    assert sfx_res["before"] is True
    assert set(sfx_res["keys"]).issubset(ALLOWED_KEYS), sfx_res["keys"]

    page.locator(".hub-sfx-btn").first.click()
    assert page.evaluate("JSON.parse(localStorage.getItem('hub_v2_state')).sfxEnabled") is False
    page.locator(".hub-sfx-btn").first.click()
    assert page.evaluate("JSON.parse(localStorage.getItem('hub_v2_state')).sfxEnabled") is True


def verify_ghost_duel_and_card(page, base_url):
    # Toán win
    page.goto(base_url + "toan.html", wait_until="load")
    page.evaluate("""() => {
        localStorage.clear();
        const hs = HubV2.getState();
        hs.studentName = 'Nguyễn Minh Phong';
        hs.studentClass = '3A2';
        localStorage.setItem('hub_v2_state', JSON.stringify(hs));
    }""")
    page.reload(wait_until="load")

    toan_code = page.evaluate("""() => DuelCard.encodeDuel({
        subj: 'toan', examId: 2, nick: 'Bo', avatar: 'avatar-hero', score: 1.5, maxScore: 10, sec: 90
    })""")
    page.goto(base_url + f"toan.html#duel={toan_code}", wait_until="load")
    expect(page.locator("#duel-ghost-banner")).to_be_visible()
    assert "ĐỀ SỐ 2" in page.locator(".exam-header-card h2").inner_text().upper()

    page.evaluate("""() => {
        const ex = EXAMS_DATA.toan.find(x => x.num === 2);
        const cards = document.querySelectorAll('.section-card .q-card');
        ex.part1.forEach((q, idx) => {
            if (q.kind === 'mcq' && cards[idx]) {
                const btn = Array.from(cards[idx].querySelectorAll('.opt-btn'))
                    .find(b => b.textContent.trim().startsWith(q.answer + '.'));
                if (btn) btn.click();
            }
        });
    }""")
    page.locator(".exam-header-actions .btn-submit").click()
    if page.locator("#confirm-ok-btn").is_visible():
        page.locator("#confirm-ok-btn").click()
    expect(page.locator("#duel-ghost-banner[data-duel-outcome='win']")).to_be_visible()

    # Challenge modal privacy & QR
    page.locator(".duel-act-btn.challenge").click()
    expect(page.locator("#duel-challenge-modal")).to_be_visible()
    assert page.locator("#duel-nick-input").input_value() == "Phong"
    chal_url = page.locator("#duel-url-output").input_value()
    decoded = page.evaluate("(u) => DuelCard.decodeDuelString(u.split('#duel=')[1])", chal_url)
    assert decoded["nick"] == "Phong"
    assert "Nguyễn Minh" not in json.dumps(decoded) and "3A2" not in json.dumps(decoded)
    assert page.evaluate("document.getElementById('duel-qr-canvas').width") >= 180
    page.locator("#duel-challenge-modal .duel-modal-close").click()

    # Trophy card PNG
    png_url = page.evaluate("""async () => await DuelCard.generateTrophyCardDataUrl({
        subj: 'toan', examId: 2, examLabel: 'Đề số 2', nick: 'Phong', score: 8.5, maxScore: 10, sec: 50, bossDefeated: true
    })""")
    assert png_url.startswith("data:image/png;base64,") and len(png_url) > 5000, len(png_url)

    # XSS & malformed payload safety
    xss_code = page.evaluate("""() => DuelCard.encodeDuel({
        subj: 'toan', examId: 1, nick: '<img src=x onerror=\"window.__xss=1\">', avatar: 'avatar-astro', score: 4, maxScore: 10, sec: 60
    })""")
    page.goto(base_url + f"toan.html#duel={xss_code}", wait_until="load")
    expect(page.locator("#duel-ghost-banner")).to_be_visible()
    assert page.evaluate("window.__xss === undefined")
    assert "<img src=x" in page.locator(".duel-banner-title").inner_text()

    page.goto(base_url + "toan.html#duel=%%%broken%%%", wait_until="load")
    page.reload(wait_until="load")
    expect(page.locator("#duel-ghost-banner")).to_have_count(0)

    # Tin hoc lose check
    tin_code = page.evaluate("""() => DuelCard.encodeDuel({
        subj: 'tin', examId: 2, nick: 'An', avatar: 'avatar-dragon', score: 10, maxScore: 10, sec: 100
    })""")
    page.goto(base_url + f"tin-hoc-hk1.html#duel={tin_code}", wait_until="load")
    expect(page.locator("#duel-ghost-banner")).to_be_visible()
    assert page.locator("#pick").input_value() == "1"
    page.once("dialog", lambda d: d.accept())
    page.locator("#submit").click()
    expect(page.locator("#duel-ghost-banner[data-duel-outcome='lose']")).to_be_visible()

    # Cong nghe check
    cn_code = page.evaluate("""() => DuelCard.encodeDuel({
        subj: 'cn', examId: 2, nick: 'Chi', avatar: 'avatar-rookie', score: 5, maxScore: 10, sec: 80
    })""")
    page.goto(base_url + f"cong-nghe.html#duel={cn_code}", wait_until="load")
    expect(page.locator("#duel-ghost-banner")).to_be_visible()
    assert "ĐỀ 2" in page.locator(".exam-header-card h2").inner_text().upper()

    # IOE mock 25q duel check
    ioe_code = page.evaluate("""() => DuelCard.encodeDuel({
        subj: 'ioe', examId: 'mock', nick: 'Minh', avatar: 'avatar-mecha', score: 12, maxScore: 25, sec: 300
    })""")
    page.goto(base_url + f"ioe.html#duel={ioe_code}", wait_until="load")
    expect(page.locator("#duel-ghost-banner")).to_be_visible()
    expect(page.locator("#questions-container .q-card")).to_have_count(25)


def verify_voice_and_transfer(context, page, base_url):
    page.goto(base_url + "tieng-viet.html", wait_until="load")
    expect(page.locator("#oral-card")).to_be_visible()
    assert set(page.evaluate("Object.keys(localStorage)")).issubset(ALLOWED_KEYS)

    no_mic_page = context.new_page()
    no_mic_page.add_init_script("try { delete window.MediaRecorder; } catch(e) { window.MediaRecorder = undefined; }")
    no_mic_page.goto(base_url + "tieng-viet.html", wait_until="load")
    expect(no_mic_page.locator("#oral-record-btn")).to_have_count(0)
    no_mic_page.close()

    # Transfer code + conditional QR + 6-key restore + mo_* untouched
    page.goto(base_url + "index.html", wait_until="load")
    page.evaluate("""() => {
        localStorage.clear();
        const data = {
            hub_v2_state: { coins: 88, lifetimeCoins: 180, streak: { count: 3, lastDate: '2026-12-16' }, sfxEnabled: true, equippedAvatar: 'avatar-hero' },
            ioe_grade3_practice_v1: { answers: { '1-1': 'a' }, checked: { '1-1': true }, wrongKeys: [] },
            ioe_grade3_mock_draft_v33: { id: 'm1', writer: 'w1', items: [], answers: { '1-2': 'c' }, remainingSec: 1200 },
            phong_hk1_exams_v1: { subject: 'toan', examNum: { tv: 2, toan: 4 }, answers: { 'toan-4': { 'p1-q1': 'B' } }, submitted: { 'toan-4': true } },
            'be-tap-lai-v1': { stars: { '0': 3 }, bestWpm: 28 },
            phong_lop3_srs_v1: { version: 1, items: { 'toan:4': { id: 'toan:4', subject: 'toan', level: 1 } }, history: [], snapshots: {} }
        };
        Object.entries(data).forEach(([k, v]) => localStorage.setItem(k, JSON.stringify(v)));
        localStorage.setItem('mo_guard', 'untouched');
        localStorage.setItem('mo_hub_v3_state', '{"coins":77}');
    }""")
    page.reload(wait_until="load")
    before = page.evaluate("""() => {
        const out = {};
        Mastery.CONFIG.whitelistKeys.forEach(k => { out[k] = JSON.parse(localStorage.getItem(k)); });
        return out;
    }""")

    page.locator("#transfer-code-btn").click()
    expect(page.locator("#mastery-transfer-modal")).to_be_visible()
    expect(page.locator("#transfer-qr-canvas")).to_be_visible()
    code = page.locator("#transfer-code-out").input_value()
    assert code.startswith("PHONG3:")

    # Large payload hides QR & displays string-only notice
    page.evaluate("Mastery.openTransferModal({ overrideCode: 'PHONG3:' + 'A'.repeat(3000) })")
    expect(page.locator("#transfer-qr-canvas")).to_have_count(0)
    expect(page.locator("#transfer-qr-notice")).to_be_visible()

    page.evaluate("Mastery.CONFIG.whitelistKeys.forEach(k => localStorage.removeItem(k))")
    decoded = page.evaluate("(c) => Mastery.decodeTransferCode(c)", code)
    assert decoded["ok"] is True
    page.evaluate("(d) => Mastery.applyTransferPayload(d, () => {})", decoded)

    after = page.evaluate("""() => {
        const out = {};
        Mastery.CONFIG.whitelistKeys.forEach(k => { out[k] = JSON.parse(localStorage.getItem(k)); });
        return {
            out,
            mo_guard: localStorage.getItem('mo_guard'),
            mo_hub: localStorage.getItem('mo_hub_v3_state'),
            allKeys: Object.keys(localStorage)
        };
    }""")
    assert after["out"] == before
    assert after["mo_guard"] == "untouched"
    assert after["mo_hub"] == '{"coins":77}'
    assert set(k for k in after["allKeys"] if not k.startswith("mo_")).issubset(ALLOWED_KEYS)


def verify_typing_layout(page, base_url):
    page.set_viewport_size({"width": 1366, "height": 768})
    page.goto(base_url + "b_t_p_l_i_luy_n_g_10_ng_n.html", wait_until="load")
    dims = page.evaluate("""() => ({
        scrollH: document.documentElement.scrollHeight,
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        hands: document.querySelectorAll('#hands-overlay').length
    })""")
    assert dims["scrollH"] <= 768, dims
    assert dims["scrollW"] <= dims["innerW"], dims
    assert dims["hands"] == 1, dims


def verify_offline_sw(browser, base_url):
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    errors = []
    attach_error_listeners(ctx, base_url, errors)
    ctx.route(
        "**/*",
        lambda route: route.continue_()
        if route.request.url.startswith(base_url)
        else route.fulfill(status=200, content_type="text/css" if route.request.resource_type == "stylesheet" else "application/javascript", body=""),
    )
    p = ctx.new_page()
    p.goto(base_url + "index.html", wait_until="load")
    p.wait_for_function("navigator.serviceWorker.controller")
    p.wait_for_function("caches.has('phong-lop3-v4.4.0')")
    # Wait until SHELL_ASSETS finished caching
    p.wait_for_function("""async () => {
        const c = await caches.open('phong-lop3-v4.4.0');
        return Boolean(await c.match('./assets/duel-card.js?v=4.4.0') && await c.match('./toan.html'));
    }""")

    # Visit pages while online so dynamic assets/icons on each are also cached
    for name in ("toan.html", "ioe.html"):
        p.goto(base_url + name, wait_until="load")
    p.wait_for_timeout(400)

    ctx.set_offline(True)
    for name in ("index.html", "toan.html", "ioe.html"):
        p.goto(base_url + name, wait_until="domcontentloaded")
        expect(p.locator("body")).to_be_visible()
    ctx.set_offline(False)
    assert not errors, errors
    ctx.close()


def main():
    with LocalServer(("127.0.0.1", 0), partial(QuietHandler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base_url = f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=CHROME, headless=True)
            context = browser.new_context(viewport={"width": 1366, "height": 768}, service_workers="block")
            context.route(
                "**/*",
                lambda route: route.continue_()
                if route.request.url.startswith(base_url)
                else route.fulfill(status=200, content_type="text/css" if route.request.resource_type == "stylesheet" else "application/javascript", body=""),
            )
            errors = []
            attach_error_listeners(context, base_url, errors)
            page = context.new_page()

            verify_sfx_and_keys(page, base_url)
            verify_ghost_duel_and_card(page, base_url)
            verify_voice_and_transfer(context, page, base_url)
            verify_typing_layout(page, base_url)
            assert not errors, errors
            context.close()

            verify_offline_sw(browser, base_url)
            browser.close()
        server.shutdown()
    print("V4.1.0 OK: SFX, Ghost Duel (win/lose/XSS/25q), Trophy PNG, Voice Rec, Transfer QR, Typing 768px, Offline SW v4.1.0")


if __name__ == "__main__":
    main()
