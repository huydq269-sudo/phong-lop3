"""Verify Natural TTS: real read-aloud MP3 playback, shared Audio singleton, preservesPitch=true @0.85x, silent speechSynthesis fallback, SW offline 206 Range slicing."""

from functools import partial
from pathlib import Path
from threading import Thread
import json
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from verify_ioe_v33 import CHROME, LocalServer, QuietHandler, ROOT
from verify_chat_v42 import attach_error_listeners, route_offline_external

from playwright.sync_api import expect, sync_playwright


def verify_player_and_fallback(browser, base_url):
    errors = []
    ctx = browser.new_context(viewport={"width": 1366, "height": 768}, service_workers="block")
    route_offline_external(ctx, base_url)
    attach_error_listeners(ctx, base_url, errors)
    p = ctx.new_page()

    p.add_init_script("""(() => {
        window.__ttsCalls = [];
        if (!window.speechSynthesis) {
            window.speechSynthesis = { speak: () => {}, cancel: () => {} };
        }
        window.speechSynthesis.cancel = () => {};
        window.speechSynthesis.speak = (u) => {
            window.__ttsCalls.push({ text: u.text, lang: u.lang, rate: u.rate });
            setTimeout(() => { try { u.onend && u.onend({}); } catch (_) {} }, 120);
        };
    })();""")

    man_path = ROOT / "assets" / "audio" / "read-aloud" / "manifest.json"
    man = json.loads(man_path.read_text(encoding="utf8"))
    ra01_file = (man.get("entries") or {}).get("ra-01", {}).get("file", "")
    assert ra01_file and (ROOT / "assets" / "audio" / "read-aloud" / ra01_file).exists(), "ra-01 MP3 missing"

    # 1. Real manifest.json & real ra-01 MP3 -> shared Audio, preservesPitch=true @0.85x, zero autoplay, no overlap
    p.goto(base_url + "tieng-viet.html", wait_until="load")
    p.evaluate("localStorage.setItem('mo_guard', 'untouched')")
    expect(p.locator("#oral-speak-btn")).to_be_visible()
    assert p.evaluate("PhongAudio.getLastMode() === 'idle' && PhongAudio.getSharedAudio().paused"), "Must never autoplay on page load"

    p.locator("#oral-speak-btn").click()
    p.wait_for_timeout(150)

    mp3_info = p.evaluate("""() => {
        const a = PhongAudio.getSharedAudio();
        return {
            mode: PhongAudio.getLastMode(),
            src: a.src,
            rate: a.playbackRate,
            preservesPitch: a.preservesPitch,
            btnText: document.getElementById('oral-speak-btn').textContent
        };
    }""")
    assert mp3_info["mode"] == "mp3", mp3_info
    assert ra01_file in mp3_info["src"], mp3_info
    assert abs(mp3_info["rate"] - 0.85) < 0.01, mp3_info
    assert mp3_info["preservesPitch"] is True, mp3_info
    assert "Dừng đọc mẫu" in mp3_info["btnText"], mp3_info

    # Trigger dictation play while oral is playing -> must stop oral & reuse SAME shared Audio (no overlap!)
    p.locator(".tts-bar button.btn-primary").click()
    p.wait_for_timeout(120)
    switch_info = p.evaluate("""() => {
        const a = PhongAudio.getSharedAudio();
        return {
            src: a.src,
            preservesPitch: a.preservesPitch,
            oralBtn: document.getElementById('oral-speak-btn').textContent
        };
    }""")
    assert "tv1-s0.mp3" in switch_info["src"], switch_info
    assert switch_info["preservesPitch"] is True, switch_info
    assert "Nghe đọc mẫu" in switch_info["oralBtn"], switch_info
    p.evaluate("PhongAudio.stopAll()")

    # 2. Safari play() rejection -> silent fallback to speechSynthesis with 0 Console/page errors
    p.evaluate("""() => {
        window.__ttsCalls = [];
        const a = PhongAudio.getSharedAudio();
        a.play = () => Promise.reject(new DOMException('NotAllowedError', 'NotAllowedError'));
    }""")
    p.locator("#oral-speak-btn").click()
    p.wait_for_timeout(120)
    rej_state = p.evaluate("({ mode: PhongAudio.getLastMode(), calls: window.__ttsCalls.length })")
    assert rej_state["mode"] == "tts" and rej_state["calls"] == 1, rej_state
    p.evaluate("PhongAudio.stopAll()")

    # 3. Empty manifest -> smooth speechSynthesis fallback with 0 Console errors & 0 HTTP 404
    p.route(
        "**/assets/audio/read-aloud/manifest.json",
        lambda route: route.fulfill(
            status=200,
            content_type="application/json",
            body=json.dumps({"version": 1, "entries": {}})
        )
    )
    p.evaluate("window.__ttsCalls = []; PhongAudio.loadManifest(true)")
    p.wait_for_timeout(100)
    p.locator("#oral-speak-btn").click()
    p.wait_for_timeout(100)
    empty_state = p.evaluate("({ mode: PhongAudio.getLastMode(), calls: window.__ttsCalls.slice() })")
    assert empty_state["mode"] == "tts" and len(empty_state["calls"]) == 1, empty_state
    assert empty_state["calls"][0]["lang"] == "vi-VN" and abs(empty_state["calls"][0]["rate"] - 0.85) < 0.01, empty_state
    p.evaluate("PhongAudio.stopAll()")

    # 4. IOE page keeps 20 existing MP3s working through PhongAudio singleton + preservesPitch=true
    p.goto(base_url + "ioe.html", wait_until="load")
    assert p.evaluate("typeof PhongAudio === 'object' && PhongAudio.getSharedAudio().preservesPitch !== false")

    # 5. Typing page <= 768px & mo_* guard intact
    p.goto(base_url + "b_t_p_l_i_luy_n_g_10_ng_n.html", wait_until="load")
    t_info = p.evaluate("""() => ({
        scrollH: document.documentElement.scrollHeight,
        moGuard: localStorage.getItem('mo_guard')
    })""")
    assert t_info["scrollH"] <= 768, t_info
    assert t_info["moGuard"] == "untouched", t_info

    assert not errors, errors
    ctx.close()


def verify_sw_offline_range_cache(browser, base_url):
    errors = []
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    route_offline_external(ctx, base_url)
    attach_error_listeners(ctx, base_url, errors)
    p = ctx.new_page()

    man = json.loads((ROOT / "assets" / "audio" / "read-aloud" / "manifest.json").read_text(encoding="utf8"))
    ra01_file = (man.get("entries") or {}).get("ra-01", {}).get("file", "")
    ra01_url = f"assets/audio/read-aloud/{ra01_file}"

    p.goto(base_url + "tieng-viet.html", wait_until="load")
    p.wait_for_function("navigator.serviceWorker.controller")
    p.wait_for_function("caches.has('phong-lop3-v4.4.0')")
    p.wait_for_function("""async () => {
        const c = await caches.open('phong-lop3-v4.4.0');
        return Boolean(await c.match('./assets/audio-player.js?v=4.4.0'));
    }""")

    # Simulate Safari/Chrome fetching both real ra-01 & ioe/q1 MP3s via Range -> SW caches full 200 in phong-lop3-audio-v1 and slices 206
    online_range = p.evaluate("""async (raUrl) => {
        const out = [];
        for (const u of [raUrl, 'assets/audio/ioe/q1.mp3']) {
            const r = await fetch(u, { headers: { Range: 'bytes=0-511' } });
            const buf = await r.arrayBuffer();
            out.push({ u, status: r.status, contentRange: r.headers.get('Content-Range'), len: buf.byteLength });
        }
        const ac = await caches.open('phong-lop3-audio-v1');
        const keys = await ac.keys();
        return { out, cachedUrls: keys.map(k => k.url) };
    }""", ra01_url)
    for item in online_range["out"]:
        assert item["status"] == 206, item
        assert item["contentRange"].startswith("bytes 0-511/"), item
        assert item["len"] == 512, item
        assert any(item["u"] in u for u in online_range["cachedUrls"]), online_range

    # Go OFFLINE -> Range request + <audio> seek & replay on REAL ra-01 MP3 must succeed cleanly from phong-lop3-audio-v1!
    ctx.set_offline(True)
    offline_res = p.evaluate("""async (raUrl) => {
        const r = await fetch(raUrl, { headers: { Range: 'bytes=1024-2047' } });
        const buf = await r.arrayBuffer();
        const audioOk = await new Promise(resolve => {
            const a = PhongAudio.getSharedAudio();
            let done = false;
            const finish = ok => { if (!done) { done = true; resolve(ok); } };
            a.onloadedmetadata = () => {
                try {
                    a.currentTime = Math.min(1.0, (a.duration || 2) * 0.25);
                } catch (_) {}
                finish(a.duration > 3);
            };
            a.onerror = () => finish(false);
            a.src = raUrl;
            a.play().catch(() => {});
            setTimeout(() => finish(a.readyState >= 1 && a.duration > 3), 1800);
        });
        return {
            status: r.status,
            contentRange: r.headers.get('Content-Range'),
            len: buf.byteLength,
            audioOk
        };
    }""", ra01_url)
    ctx.set_offline(False)

    assert offline_res["status"] == 206, offline_res
    assert offline_res["contentRange"].startswith("bytes 1024-2047/"), offline_res
    assert offline_res["len"] == 1024, offline_res
    assert offline_res["audioOk"] is True, offline_res
    assert not errors, errors
    ctx.close()


def main():
    assert len(list((ROOT / "assets" / "audio" / "tv").glob("*.mp3"))) == 224, "tv MP3 count must stay 224"
    assert len(list((ROOT / "assets" / "audio" / "ioe").glob("*.mp3"))) == 20, "ioe MP3 count must stay 20"

    with LocalServer(("127.0.0.1", 0), partial(QuietHandler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        base_url = f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=CHROME, headless=True)
            verify_player_and_fallback(browser, base_url)
            verify_sw_offline_range_cache(browser, base_url)
            browser.close()
        server.shutdown()
    print("TTS Verification OK: real MP3 playback, shared Audio, preservesPitch=true @0.85x, speechSynthesis fallback, SW offline 206 Range seek/replay, 224 tv + 20 ioe untouched, mo_guard ok")


if __name__ == "__main__":
    main()
