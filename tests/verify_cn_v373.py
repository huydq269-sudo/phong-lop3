"""Kiểm trang Công nghệ V3.7.3: chấm, Boss, sổ lỗi sai, trang chủ, hiển thị."""
from verify_ioe_v33 import CHROME, ROOT, QuietHandler, ThreadingHTTPServer, Thread, partial
from playwright.sync_api import sync_playwright, expect

CLOSE_CUTSCENE = "document.getElementById('hub-v3-cutscene-backdrop')?.remove()"

with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=ROOT)) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=CHROME)
        c = b.new_context(viewport={"width": 1366, "height": 768}, service_workers="block")
        p = c.new_page()
        errors = []

        def on_console(msg):
            src = (msg.location or {}).get("url", "")
            if msg.type == "error" and not (src.startswith("http") and not src.startswith(url)):
                errors.append(msg.text)

        p.on("console", on_console)
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("response", lambda r: errors.append(r.url) if r.status >= 400 and r.url.startswith(url) else None)
        p.goto(url + "index.html")
        p.evaluate("localStorage.clear();localStorage.setItem('mo_guard','untouched')")
        p.goto(url + "cong-nghe.html")
        expect(p.locator(".hub-nav-pill.hub-nav-cn.active")).to_have_count(1)
        expect(p.locator("#cn-boss")).to_have_count(1)
        expect(p.locator("#cn-boss.defeated")).to_have_count(0)
        expect(p.locator("textarea")).to_have_count(3)

        # Đề 1: đúng cả 7 câu, tự luận Đạt / Đạt / Chưa đạt
        for i, n in enumerate(p.evaluate("mcq().map(q=>q.answer)")):
            p.locator(f"input[name=q{i}][value='{n}']").check()
        p.locator("#submit").click()
        expect(p.locator("#result")).to_contain_text("7/7")
        expect(p.locator("#cn-boss.defeated")).to_have_count(0)
        marks = p.locator(".mark")
        marks.nth(0).get_by_role("button", name="✓ Đạt 1 điểm").click()
        expect(p.locator("#cn-boss.defeated")).to_have_count(1)
        expect(p.locator("#hub-v3-cutscene-backdrop")).to_have_count(1)
        p.evaluate(CLOSE_CUTSCENE)
        marks.nth(1).get_by_role("button", name="✓ Đạt 1 điểm").click()
        marks.nth(2).get_by_role("button", name="✗ Chưa đạt").click()
        expect(p.locator("#result")).to_contain_text("9/10")
        assert p.evaluate("Mastery.loadSrs().history.filter(s=>s.subject==='cn').length") == 1
        p.reload()
        expect(p.locator("#result")).to_contain_text("9/10")

        # Đề 2: một câu sai, sáu câu trống
        p.locator("#pick").select_option("1")
        p.locator("input[name=q0][value='1']").check()
        p.once("dialog", lambda d: d.accept())
        p.locator("#submit").click()
        expect(p.locator("#result")).to_contain_text("0/7")
        expect(p.locator("#cn-boss.defeated")).to_have_count(0)
        assert p.evaluate("Mastery.loadSrs().items['cn:1:0'].subject") == "cn"

        p.goto(url + "index.html")
        expect(p.locator("[data-stat=cn]")).to_have_text("2 / 2 đề")
        expect(p.locator(".subject-card")).to_have_count(6)
        assert p.evaluate("localStorage.getItem('mo_guard')") == "untouched"

        for width, height in ((390, 844), (1366, 768)):
            p.set_viewport_size({"width": width, "height": height})
            for name in ("index.html", "cong-nghe.html"):
                p.goto(url + name)
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (name, width)
        assert not errors, errors
        print("Công nghệ: 2 đề, 9/10, Boss, SRS, trang chủ, mo_guard, desktop và mobile OK")
        b.close()
    server.shutdown()
