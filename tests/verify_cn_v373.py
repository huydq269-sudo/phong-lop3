"""Kiểm trang Công nghệ V3.7.4: khung giống Toán, chấm, Boss, sổ lỗi sai, trang chủ, hiển thị."""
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
        expect(p.locator(".brand-badge-cn")).to_have_count(1)
        expect(p.locator("#exam-nav .stage-item")).to_have_count(7)
        expect(p.locator("#cn-boss")).to_have_count(1)
        expect(p.locator("#cn-boss.defeated")).to_have_count(0)
        expect(p.locator("textarea.notebook-pad")).to_have_count(3)
        assert "logo-3a2" in p.evaluate("getComputedStyle(document.body,'::after').backgroundImage")

        # Đồng hồ chạy và tạm dừng được
        p.locator("#timer-toggle").click()
        expect(p.locator("#timer-display")).to_have_text("34:58", timeout=5000)
        p.locator("#timer-toggle").click()

        # Đề 1: đúng cả 7 câu, tự luận Đạt / Đạt / Chưa đạt
        cards = p.locator(".section-card").first.locator(".q-card")
        for k, a in enumerate(p.evaluate("CNPage.mcq(0).map(q=>q.answerPos)")):
            cards.nth(k).locator(".opt-btn").nth(a).click()
        p.locator(".exam-header-actions .btn-submit").click()
        summary = p.locator("#grade-summary")
        expect(summary).to_contain_text("7 / 7")
        expect(p.locator("#cn-boss.defeated")).to_have_count(0)
        marks = p.locator(".cn-mark")
        expect(marks).to_have_count(3)
        pos = p.evaluate("[0,1,2,3,4,5].flatMap(i=>CNPage.mcq(i).map(q=>q.answerPos))")
        assert all(pos.count(x) >= 10 for x in range(4)), pos
        marks.nth(0).get_by_text("✓ Đạt 1 điểm").click()
        expect(p.locator("#cn-boss.defeated")).to_have_count(1)
        expect(p.locator("#hub-v3-cutscene-backdrop")).to_have_count(1)
        p.evaluate(CLOSE_CUTSCENE)
        marks.nth(1).get_by_text("✓ Đạt 1 điểm").click()
        marks.nth(2).get_by_text("✗ Chưa đạt").click()
        expect(summary).to_contain_text("9 / 10")
        expect(p.locator("#overall-progress")).to_have_text("1 / 6 đề")
        assert p.evaluate("Mastery.loadSrs().history.filter(s=>s.subject==='cn').length") == 1
        p.reload()
        expect(summary).to_contain_text("9 / 10")

        # Đề 2: một câu sai, sáu câu trống
        p.locator("#exam-nav .stage-item[data-num='2']").click()
        expect(summary).to_have_count(0)
        cards.nth(0).locator(".opt-btn").nth((p.evaluate("CNPage.mcq(1)[0].answerPos") + 1) % 4).click()
        p.locator(".exam-header-actions .btn-submit").click()
        p.locator("#confirm-ok-btn").click()
        expect(summary).to_contain_text("0 / 7")
        assert p.evaluate("Mastery.loadSrs().items['cn:1:0'].subject") == "cn"
        p.locator("#exam-nav .stage-item").first.click()
        expect(p.locator(".exam-header-card h2")).to_contain_text("KIẾN THỨC CẦN NHỚ")

        p.goto(url + "index.html")
        expect(p.locator("[data-stat=cn]")).to_have_text("2 / 6 đề")
        assert p.evaluate("localStorage.getItem('mo_guard')") == "untouched"

        for width, height in ((390, 844), (1366, 768)):
            p.set_viewport_size({"width": width, "height": height})
            for name in ("index.html", "cong-nghe.html"):
                p.goto(url + name)
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (name, width)
        assert not errors, errors
        print("Công nghệ: khung giống Toán, đồng hồ, 9/10, 0/7, Boss, SRS, trang chủ, mo_guard, desktop và mobile OK")
        b.close()
    server.shutdown()
