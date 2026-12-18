"""Verify V4.2.0 Chat 1-1: mock realtime between 2 isolated contexts, stickers, duel cards, filters, parent gate, isolation, layout, offline SW."""

from functools import partial
import os
from pathlib import Path
import re
import sys
from threading import Thread

sys.path.insert(0, str(Path(__file__).resolve().parent))
from verify_ioe_v33 import CHROME, LocalServer, QuietHandler, ROOT

from playwright.sync_api import expect, sync_playwright

ALLOWED_LEARNING_KEYS = {
    "hub_v2_state",
    "ioe_grade3_practice_v1",
    "ioe_grade3_mock_draft_v33",
    "phong_hk1_exams_v1",
    "be-tap-lai-v1",
    "phong_lop3_srs_v1",
}
AUTH_KEY = "phong_lop3_chat_auth_v1"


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


def route_offline_external(context, base_url):
    context.route(
        "**/*",
        lambda route: route.continue_()
        if route.request.url.startswith(base_url)
        else route.fulfill(
            status=200,
            content_type="text/css" if route.request.resource_type == "stylesheet" else "application/javascript",
            body="",
        ),
    )


def check_visible_images(page, label):
    bad = page.evaluate("""() => Array.from(document.querySelectorAll('img')).filter(img => {
        const s = getComputedStyle(img);
        const r = img.getBoundingClientRect();
        if (s.display === 'none' || s.visibility === 'hidden' || r.width === 0 || r.height === 0) return false;
        return !img.complete || img.naturalWidth <= 0;
    }).map(img => img.getAttribute('src'))""")
    assert not bad, (label, bad)


def verify_chat_two_users(browser, base_url):
    errors = []
    ctx_a = browser.new_context(viewport={"width": 1366, "height": 768}, service_workers="block")
    ctx_b = browser.new_context(viewport={"width": 1366, "height": 768}, service_workers="block")
    route_offline_external(ctx_a, base_url)
    route_offline_external(ctx_b, base_url)
    attach_error_listeners(ctx_a, base_url, errors)
    attach_error_listeners(ctx_b, base_url, errors)

    pa = ctx_a.new_page()
    pb = ctx_b.new_page()

    out_a = []
    out_b = []
    pa.expose_function("pyRelayA", lambda ev: out_a.append(ev))
    pb.expose_function("pyRelayB", lambda ev: out_b.append(ev))

    def flush():
        while out_a:
            ev = out_a.pop(0)
            pb.evaluate("(e) => window.__chatMockReceive && window.__chatMockReceive(e)", ev)
        while out_b:
            ev = out_b.pop(0)
            pa.evaluate("(e) => window.__chatMockReceive && window.__chatMockReceive(e)", ev)

    # Pre-seed mo_* isolation guards & clean learning keys
    for p in (pa, pb):
        p.goto(base_url + "index.html", wait_until="load")
        p.evaluate("""() => {
            localStorage.clear();
            localStorage.setItem('mo_guard', 'untouched');
            localStorage.setItem('mo_hub_v3_state', '{"coins":55}');
        }""")

    # Load mock chat on both browsers
    pa.goto(base_url + "chat.html?chat_mock=1", wait_until="load")
    pb.goto(base_url + "chat.html?chat_mock=1", wait_until="load")
    pa.evaluate("() => { window.__chatMockOutbox = (ev) => window.pyRelayA(ev); }")
    pb.evaluate("() => { window.__chatMockOutbox = (ev) => window.pyRelayB(ev); }")

    assert pa.evaluate("PhongChat.nickToEmail(' Phong ')") == "phong@lop3.local"

    # Login user A (phong) & check alphanumeric + min-6 password validation
    expect(pa.locator("#chat-login")).to_be_visible()
    assert pa.locator("#chat-pin").get_attribute("inputmode") is None
    pa.locator("#chat-nick").fill("Phong")
    pa.locator("#chat-pin").fill("lop3a2")
    assert pa.locator("#chat-pin").input_value() == "lop3a2"
    pa.locator("#chat-pin").fill("12345")
    pa.locator("#chat-login-btn").click()
    expect(pa.locator("#chat-login-err")).to_be_visible()
    pa.locator("#chat-pin").fill("123456")
    pa.locator("#chat-login-btn").click()
    expect(pa.locator("#chat-app")).to_be_visible()
    expect(pa.locator("#chat-me-nick")).to_contain_text("@phong")

    expect(pb.locator("#chat-login")).to_be_visible()
    pb.locator("#chat-nick").fill("ban1")
    pb.locator("#chat-pin").fill("654321")
    pb.locator("#chat-login-btn").click()
    expect(pb.locator("#chat-app")).to_be_visible()
    expect(pb.locator("#chat-me-nick")).to_contain_text("@ban1")

    # Verify auth key isolation (no sb-* default key)
    keys_a = pa.evaluate("Object.keys(localStorage)")
    assert AUTH_KEY in keys_a, keys_a
    assert not any(k.startswith("sb-") for k in keys_a), keys_a

    # Seed latest duel on phong
    pa.evaluate("""() => {
        const code = DuelCard.encodeDuel({
            subj: 'toan', examId: 3, nick: 'Phong', avatar: 'avatar-rookie', score: 9, maxScore: 10, sec: 120
        });
        HubV2.setLastDuel({ code, subj: 'toan', examId: 3, examLabel: 'Đề số 3', score: 9, maxScore: 10, sec: 120 });
    }""")

    # 1. Text message realtime + spam cooldown + bad word filter
    pa.locator("#chat-input").fill("Xin chào bạn 1 nhé!")
    pa.locator("#chat-send").click()
    expect(pa.locator("#chat-messages .chat-row.mine").last).to_contain_text("Đã gửi ✓")
    flush()
    expect(pb.locator("#chat-messages .chat-row.theirs .chat-text", has_text="Xin chào bạn 1 nhé!")).to_be_visible()

    # Immediate 2nd send triggers 3s cooldown notice
    pa.locator("#chat-input").fill("Tin gửi quá nhanh")
    pa.locator("#chat-send").click()
    expect(pa.locator("#chat-composer-notice")).to_contain_text("Chờ")

    # Bad word filter
    assert pa.evaluate("PhongChat.filterBad('Đừng nói đm đồ chó nhé')") == "Đừng nói *** *** nhé"
    pa.evaluate("PhongChat.debug.resetCooldown()")
    pa.locator("#chat-input").fill("Đừng nói đm đồ chó nhé")
    pa.locator("#chat-send").click()
    expect(pa.locator("#chat-messages .chat-row.mine").last).to_contain_text("Đã gửi ✓")
    flush()
    expect(pb.locator("#chat-messages .chat-row.theirs .chat-text", has_text="Đừng nói *** *** nhé")).to_be_visible()

    # 2. Sticker Chibi 3D realtime + naturalWidth > 0
    pa.evaluate("PhongChat.debug.resetCooldown()")
    pa.locator("#chat-sticker-btn").click()
    expect(pa.locator("#chat-sticker-panel")).to_be_visible()
    pa.locator("#chat-sticker-panel .chat-sticker-pick").first.click()
    expect(pa.locator("#chat-messages .chat-row.mine").last).to_contain_text("Đã gửi ✓")
    flush()
    sticker_img = pb.locator("#chat-messages .chat-row.theirs img.chat-sticker").last
    expect(sticker_img).to_be_visible()
    assert sticker_img.evaluate("el => el.complete && el.naturalWidth > 0")

    # 3. Send Ghost Duel card from phong -> click on ban1 jumps to toan.html Exam 3
    pa.evaluate("PhongChat.debug.resetCooldown()")
    pa.locator("#chat-duel-btn").click()
    expect(pa.locator("#chat-duel-send-latest")).to_be_visible()
    pa.locator("#chat-duel-send-latest").click()
    expect(pa.locator("#chat-messages .chat-row.mine").last).to_contain_text("Đã gửi ✓")
    flush()
    duel_link = pb.locator("#chat-messages .chat-duel-go").last
    expect(duel_link).to_be_visible()
    check_visible_images(pa, "chat-desktop-a")
    check_visible_images(pb, "chat-desktop-b")

    # Click duel link in ban1 -> opens Toán Đề số 3 with #duel-ghost-banner
    duel_link.click()
    pb.wait_for_load_state("load")
    assert "toan.html#duel=" in pb.url
    expect(pb.locator("#duel-ghost-banner")).to_be_visible()
    assert "ĐỀ SỐ 3" in pb.locator(".exam-header-card h2").inner_text().upper()

    # 4. Parent Gate controls on phong
    pa.locator("#chat-parent-btn").click()
    expect(pa.locator("#hub-v3-parent-gate")).to_be_visible()
    q_text = pa.locator("#hub-v3-parent-gate p").first.inner_text()
    m = re.search(r"(\d+)\s*×\s*(\d+)", q_text)
    assert m, q_text
    ans = int(m.group(1)) * int(m.group(2))
    pa.locator("#hub-v3-gate-input").fill(str(ans + 1))
    pa.locator("#hub-v3-gate-submit").click()
    expect(pa.locator("#hub-v3-gate-err")).to_be_visible()
    pa.locator("#hub-v3-gate-input").fill(str(ans))
    pa.locator("#hub-v3-gate-submit").click()
    expect(pa.locator("#chat-parent-modal")).to_be_visible()

    # Quick-only mode locks free text input, keeps quick replies working
    pa.locator("#chat-toggle-quick").check()
    expect(pa.locator("#chat-input")).to_be_disabled()
    expect(pa.locator("#chat-quick-only-note")).to_be_visible()
    pa.locator("#chat-parent-close").click()
    pa.evaluate("PhongChat.debug.resetCooldown()")
    pa.locator("#chat-quick-btn").click()
    pa.locator("#chat-quick-panel .chat-quick-pick").first.click()
    pa.locator("#chat-parent-btn").click()
    pa.locator("#chat-toggle-quick").uncheck()
    expect(pa.locator("#chat-input")).to_be_enabled()

    # Disable chat locks screen -> unlock via parent gate restores
    pa.locator("#chat-toggle-enabled").uncheck()
    pa.locator("#chat-parent-close").click()
    expect(pa.locator("#chat-locked")).to_be_visible()
    pa.locator("#chat-unlock-btn").click()
    expect(pa.locator("#chat-parent-modal")).to_be_visible()
    pa.locator("#chat-toggle-enabled").check()
    pa.locator("#chat-parent-close").click()
    expect(pa.locator("#chat-app")).to_be_visible()

    # 5. Data isolation & backup token exclusion
    backup_check = pa.evaluate("""() => {
        const wl = Mastery.CONFIG.whitelistKeys.slice();
        const code = Mastery.encodeTransferCode();
        const dec = Mastery.decodeTransferCode(code);
        return {
            wl,
            exportedKeys: Object.keys((dec && dec.payload && dec.payload.keys) || {}),
            mo_guard: localStorage.getItem('mo_guard'),
            mo_hub: localStorage.getItem('mo_hub_v3_state'),
            auth_present: Boolean(localStorage.getItem('phong_lop3_chat_auth_v1'))
        };
    }""")
    assert backup_check["auth_present"] is True
    assert AUTH_KEY not in backup_check["wl"]
    assert AUTH_KEY not in backup_check["exportedKeys"]
    assert not any(k.startswith("mo_") for k in backup_check["exportedKeys"])
    assert backup_check["mo_guard"] == "untouched"
    assert backup_check["mo_hub"] == '{"coins":55}'

    # 6. Responsive layouts (Desktop 1366x768 & Mobile 390x844) + Typing single-screen check
    for width, height in ((1366, 768), (390, 844)):
        pa.set_viewport_size({"width": width, "height": height})
        assert pa.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), ("chat", width)
        if width == 390:
            # Test mobile back to friend list and re-open conversation
            pa.locator("#chat-back-btn").click()
            assert pa.evaluate("!document.body.classList.contains('chat-conv-open')")
            pa.locator("#chat-friend-list .chat-friend").first.click()
            assert pa.evaluate("document.body.classList.contains('chat-conv-open')")

    for pg_name in ("index.html", "b_t_p_l_i_luy_n_g_10_ng_n.html"):
        for width, height in ((1366, 768), (390, 844)):
            pa.set_viewport_size({"width": width, "height": height})
            pa.goto(base_url + pg_name, wait_until="load")
            assert pa.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), (pg_name, width)
            check_visible_images(pa, f"{pg_name}-{width}")
            if pg_name == "b_t_p_l_i_luy_n_g_10_ng_n.html" and width == 1366:
                dims = pa.evaluate("""() => ({
                    scrollH: document.documentElement.scrollHeight,
                    handsVisible: getComputedStyle(document.getElementById('hands-overlay')).display !== 'none'
                })""")
                assert dims["scrollH"] <= 768, dims
                assert dims["handsVisible"] is True

    # 7. Configured chat.html (without ?chat_mock=1) opens login cleanly with Supabase UMD + sb_publishable_ key, 0 console errors
    pa.set_viewport_size({"width": 1366, "height": 768})
    pa.evaluate("localStorage.removeItem('phong_lop3_chat_auth_v1')")
    pa.goto(base_url + "chat.html", wait_until="load")
    expect(pa.locator("#chat-login")).to_be_visible()
    pa.locator("#chat-pin").fill("lop3a2")
    assert pa.locator("#chat-pin").input_value() == "lop3a2"

    assert not errors, errors
    ctx_a.close()
    ctx_b.close()


def verify_offline_sw_chat(browser, base_url):
    errors = []
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    route_offline_external(ctx, base_url)
    attach_error_listeners(ctx, base_url, errors)
    p = ctx.new_page()

    p.goto(base_url + "index.html", wait_until="load")
    p.wait_for_function("navigator.serviceWorker.controller")
    p.wait_for_function("caches.has('phong-lop3-v4.4.0')")
    p.wait_for_function("""async () => {
        const c = await caches.open('phong-lop3-v4.4.0');
        return Boolean(
            await c.match('./chat.html') &&
            await c.match('./assets/chat.js?v=4.4.0') &&
            await c.match('./assets/vendor/supabase.min.js?v=4.4.0')
        );
    }""")
    p.goto(base_url + "chat.html", wait_until="load")
    p.wait_for_timeout(300)

    ctx.set_offline(True)
    p.goto(base_url + "index.html", wait_until="domcontentloaded")
    expect(p.locator(".hero")).to_be_visible()
    p.goto(base_url + "chat.html", wait_until="domcontentloaded")
    expect(p.locator("#chat-notice")).to_be_visible()
    expect(p.locator("#chat-notice-title")).to_contain_text("ngoại tuyến")
    ctx.set_offline(False)

    assert not errors, errors
    ctx.close()


def main():
    with LocalServer(("127.0.0.1", 0), partial(QuietHandler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base_url = f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=CHROME, headless=True)
            verify_chat_two_users(browser, base_url)
            verify_offline_sw_chat(browser, base_url)
            browser.close()
        server.shutdown()
    print("Chat V4.2.0 OK: 2-user mock realtime, sticker, duel link, filter, spam guard, parent gate, mo_* isolation, typing <=768px, offline SW v4.2.0")


if __name__ == "__main__":
    main()
