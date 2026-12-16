"""Exercise the local IOE V3.3 page in Windows Chrome with isolated storage."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import json

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
import os, sys
_chrome_candidate = os.environ.get("CHROME_PATH") or ("C:/Program Files/Google/Chrome/Application/chrome.exe" if sys.platform == "win32" else "/usr/bin/google-chrome")
CHROME = _chrome_candidate if (_chrome_candidate and Path(_chrome_candidate).exists()) else None
DRAFT = "ioe_grade3_mock_draft_v33"

class LocalServer(ThreadingHTTPServer):
    request_queue_size = 64

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

def read_draft(page):
    return page.evaluate("key => JSON.parse(localStorage.getItem(key))", DRAFT)

def new_page(context, url):
    page = context.new_page()
    page.goto(url, wait_until="load")
    return page

def verify_practice(page):
    cards = page.locator("#questions-container .q-card")
    expect(cards).to_have_count(20)
    expect(page.locator(".answer-feedback")).to_have_count(0)
    cards.nth(0).get_by_role("button", name="B has", exact=True).click()
    page.locator("#check-section-btn").click()
    expect(page.locator("#confirm-msg")).to_contain_text("19/20")
    page.locator("#confirm-cancel-btn").click()
    expect(page.locator(".answer-feedback")).to_have_count(0)
    page.locator("#check-section-btn").click()
    page.locator("#confirm-ok-btn").click()
    expect(page.locator("#section-score")).to_contain_text("1/20")
    expect(page.locator(".answer-feedback")).to_have_count(1)
    expect(page.locator(".q-status", has_text="Chưa làm")).to_have_count(19)
    expect(cards.nth(1).locator(".opt-correct")).to_have_count(0)
    expect(cards.nth(1).locator(".opt-btn").first).to_be_enabled()
    cards.nth(1).get_by_role("button", name="C dictionaries", exact=True).click()
    expect(cards.nth(1).locator(".answer-feedback")).to_have_count(0)
    page.locator("#check-section-btn").click()
    expect(page.locator("#confirm-msg")).to_contain_text("18/20")
    page.locator("#confirm-ok-btn").click()
    expect(page.locator("#section-score")).to_contain_text("2/20")
    expect(cards.nth(1).locator(".answer-feedback.ok")).to_have_count(1)

def verify_distribution(page):
    samples = page.evaluate("""() => Array.from({length: 50}, () =>
      pickMockQuestions().map(({section, group, key, optionOrder}) => ({
        id: section.id, group: group?.title || '', key, optionOrder
      })))""")
    expected = {i: ({12: 2, 13: 5, 14: 5}.get(i, 1)) for i in range(1, 17)}
    assert len({tuple(item["key"] for item in sample) for sample in samples}) == 50
    for sample in samples:
        assert len(sample) == len({q["key"] for q in sample}) == 25
        actual = {i: sum(q["id"] == i for q in sample) for i in range(1, 17)}
        assert actual == expected, actual
        for i in (12, 13, 14):
            positions = [j for j, q in enumerate(sample) if q["id"] == i]
            assert positions == list(range(positions[0], positions[-1] + 1))
            assert len({sample[j]["group"] for j in positions}) == 1 and sample[positions[0]]["group"]
    print("50 mock exams, counts per section:", json.dumps(expected))

def verify_mock(context, page, url):
    page.locator("#nav-mock-exam").click()
    expect(page.locator(".mock-composition li")).to_have_count(16)
    page.locator("#mock-new-btn").click()
    expect(page.locator("#mock-answered-count")).to_have_text("0/25")
    first = page.locator("#questions-container .q-card").first
    correct_pos = page.evaluate("mockSession.items[0].optionOrder.indexOf(mockSession.items[0].q.answer)")
    first.locator(".opt-btn").nth(correct_pos).click()
    expect(page.locator("#mock-answered-count")).to_have_text("1/25")
    page.wait_for_function("mockSession.remainingSec < 1799")
    before = read_draft(page)
    assert len(before["answers"]) == 1
    page.reload(wait_until="load")

    page.locator("#nav-mock-exam").click()
    expect(page.locator("#mock-continue-btn")).to_be_visible()
    expect(page.locator("#mock-new-btn")).to_be_visible()
    reloaded = read_draft(page)
    assert reloaded["items"] == before["items"]
    assert reloaded["answers"] == before["answers"]
    assert 0 <= before["remainingSec"] - reloaded["remainingSec"] < 2
    page.locator("#mock-new-btn").click()
    expect(page.locator("#confirm-title")).to_have_text("Làm đề mới?")
    page.locator("#confirm-cancel-btn").click()
    assert read_draft(page) == reloaded

    page.locator("#mock-continue-btn").click()
    expect(page.locator("#mock-answered-count")).to_have_text("1/25")
    expect(first.locator(".opt-btn.selected")).to_have_count(1)
    started = read_draft(page)
    page.wait_for_function("prev => mockSession.remainingSec < prev", arg=started["remainingSec"])
    page.close()

    page = new_page(context, url)
    after_close = read_draft(page)
    page.wait_for_timeout(2100)
    assert read_draft(page) == after_close, "Clock ran while the draft was closed"
    assert after_close["items"] == before["items"] and after_close["answers"] == before["answers"]
    page.locator("#nav-mock-exam").click()
    page.locator("#mock-continue-btn").click()
    expect(page.locator("#mock-answered-count")).to_have_text("1/25")

    page.locator("#mock-submit-btn").click()
    expect(page.locator("#confirm-msg")).to_contain_text("24/25")
    page.locator("#confirm-ok-btn").click()
    expect(page.locator("#mock-result-banner")).to_contain_text("1/25 câu đúng (4%)")
    assert read_draft(page) is None
    assert page.evaluate("mockSession.result.percent") == 4
    expect(page.locator(".answer-feedback")).to_have_count(1)
    expect(page.locator(".q-status", has_text="Chưa làm trong bài thi")).to_have_count(24)
    expect(page.get_by_text("Đã hạ gục Rồng Từ Vựng!", exact=True)).to_have_count(0)

    unfinished = page.locator("#questions-container .q-card").nth(1)
    expect(unfinished.locator(".answer-feedback")).to_have_count(0)
    field = unfinished.locator("input")
    expect(field).to_be_enabled()
    field.fill(page.evaluate("mockSession.items[1].q.answers[0]"))
    unfinished.get_by_role("button", name="Kiểm tra câu này").click()
    expect(unfinished.locator(".answer-feedback.ok")).to_have_count(1)
    expect(page.locator("#mock-result-banner")).to_contain_text("1/25 câu đúng (4%)")
    assert read_draft(page) is None
    return page

def verify_quick_review(page):
    page.evaluate("""() => {
      state.wrongKeys = ["1-1", "1-2", "1-3", "1-4", "1-5", "1-6"];
      saveState();
      renderAll();
    }""")
    before = page.evaluate("JSON.stringify(state.answers)")
    page.locator("#nav-wrong-hunter").click()
    page.locator("#hunt-quick-review-btn").click()
    picked = page.evaluate("quickReview.items.map(item => item.key)")
    assert len(picked) == len(set(picked)) == 5

    for step in range(5):
        expect(page.locator(".answer-feedback")).to_have_count(0)
        correct_pos = page.evaluate("""() => {
          const item = quickReview.items[quickReview.position];
          return item.optionOrder.indexOf(item.q.answer);
        }""")
        selected_pos = (correct_pos + 1) % 4 if step == 0 else correct_pos
        page.locator("#questions-container .q-card .opt-btn").nth(selected_pos).click()
        page.locator("#quick-review-action").click()
        expect(page.locator("#quick-review-reason")).to_be_visible()
        expect(page.locator(".answer-feedback.bad" if step == 0 else ".answer-feedback.ok")).to_have_count(1)
        assert len(page.locator("#quick-review-reason").inner_text()) > 25
        page.locator("#quick-review-action").click()

    expect(page.locator("#quick-review-result")).to_contain_text("4/5")
    wrong_keys = page.evaluate("state.wrongKeys")
    assert picked[0] in wrong_keys and all(key not in wrong_keys for key in picked[1:])
    assert len(wrong_keys) == 2
    assert page.evaluate("JSON.stringify(state.answers)") == before
    page.set_viewport_size({"width": 390, "height": 844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def verify_draft_handoff(context, page, url):
    page.locator("#nav-mock-exam").click()
    page.locator("#mock-restart-btn").click()
    expect(page.locator("#mock-submit-btn")).to_be_visible()
    before = read_draft(page)
    new_tab = new_page(context, url)
    new_tab.locator("#nav-mock-exam").click()
    new_tab.locator("#mock-continue-btn").click()
    expect(new_tab.locator("#mock-submit-btn")).to_be_visible()
    expect(page.locator("#mock-continue-btn")).to_be_visible()
    after = read_draft(new_tab)
    assert before["id"] == after["id"] and before["items"] == after["items"]
    assert before["writer"] != after["writer"]
    new_tab.set_viewport_size({"width": 390, "height": 844})
    assert new_tab.evaluate("document.documentElement.scrollWidth <= innerWidth")
    new_tab.close()


def main():
    with LocalServer(("127.0.0.1", 0), partial(QuietHandler, directory=ROOT)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/ioe.html"
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=CHROME, headless=True)
            context = browser.new_context(viewport={"width": 1366, "height": 768}, service_workers="block")
            def offline_external(route):
                if route.request.url.startswith(f"http://127.0.0.1:{server.server_port}/"):
                    route.continue_()
                else:
                    content_type = "text/css" if route.request.resource_type == "stylesheet" else "application/javascript"
                    route.fulfill(status=200, content_type=content_type, body="")
            context.route("**/*", offline_external)
            context.add_init_script("window.__localTest = true;")
            console_errors = []
            request_errors = []
            def attach_page(page):
                page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
                page.on("pageerror", lambda exc: console_errors.append(str(exc)))
                page.on("domcontentloaded", lambda: page.evaluate("window.sendReport = () => {}"))
            context.on("page", attach_page)
            context.on("response", lambda response: request_errors.append((response.status, response.url)) if response.status >= 400 else None)

            page = new_page(context, url)
            verify_practice(page)
            verify_distribution(page)
            page = verify_mock(context, page, url)
            verify_quick_review(page)
            page.set_viewport_size({"width": 1366, "height": 768})
            verify_draft_handoff(context, page, url)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            for width, height in ((390, 844), (1366, 768)):
                page.set_viewport_size({"width": width, "height": height})
                for name in ("index.html", "ioe.html", "toan.html", "tieng-viet.html", "tin-hoc-hk1.html", "cong-nghe.html", "b_t_p_l_i_luy_n_g_10_ng_n.html"):
                    page.goto(url.replace("ioe.html", name), wait_until="load")
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (name, width)
            assert not console_errors, console_errors
            assert not request_errors, request_errors
            print("Chrome", browser.version, "| Partial marking, draft reload and close, locked result, five-question review, draft handoff, 7 local pages")
            print("Console errors:", len(console_errors), "HTTP >= 400:", len(request_errors))
            browser.close()
        server.shutdown()

if __name__ == "__main__":
    main()
