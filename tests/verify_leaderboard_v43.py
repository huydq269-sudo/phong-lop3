"""Verify V4.3.0 Đấu Trường Đua Top Công Bằng: fair race rules, 2-user mock sync, duel H2H, Team Boss, weekly trophies, brag cooldown, parent lock, isolation, layout, offline SW."""

from pathlib import Path
from threading import Thread
from functools import partial
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from verify_ioe_v33 import CHROME, LocalServer, QuietHandler, ROOT
from verify_chat_v42 import (
    ALLOWED_LEARNING_KEYS,
    AUTH_KEY,
    attach_error_listeners,
    check_visible_images,
    route_offline_external,
)

from playwright.sync_api import expect, sync_playwright


def login_mock(page, base_url, nick, pin):
    page.goto(base_url + "chat.html?chat_mock=1", wait_until="load")
    expect(page.locator("#chat-login")).to_be_visible()
    page.locator("#chat-nick").fill(nick)
    page.locator("#chat-pin").fill(pin)
    page.locator("#chat-login-btn").click()
    expect(page.locator("#chat-app")).to_be_visible()


def assert_storage_isolated(page, expect_mo_state):
    res = page.evaluate("""() => {
        const keys = Object.keys(localStorage).sort();
        return {
            keys,
            moGuard: localStorage.getItem('mo_guard'),
            moState: localStorage.getItem('mo_hub_v3_state')
        };
    }""")
    allowed = ALLOWED_LEARNING_KEYS | {AUTH_KEY, "mo_guard", "mo_hub_v3_state"}
    bad = [k for k in res["keys"] if k not in allowed]
    assert not bad, f"Unexpected localStorage keys: {bad}"
    assert res["moGuard"] == "untouched", res
    assert res["moState"] == expect_mo_state, res


def test_fair_race_rules_unit(page, base_url):
    page.goto(base_url + "index.html?chat_mock=1", wait_until="load")
    res = page.evaluate("""() => {
        const R = window.RaceRules;
        const now = Date.UTC(2026, 11, 17, 5, 0, 0); // 12:00 UTC+7
        let st = R.createEmptyWeeklyStats(R.getVnWeekKey(now), 5);

        // 1st attempt: 100%
        const r1 = R.computeExamRaceAward({ stats: st, examId: 'toan:1', baseCoins: 30, score10: 9, nowMs: now });
        st = r1.stats;
        // 2nd attempt same exam: 30% of 30 = 9
        const r2 = R.computeExamRaceAward({ stats: st, examId: 'toan:1', baseCoins: 30, score10: 9.5, nowMs: now });
        st = r2.stats;
        // 3rd attempt same exam: 0%
        const r3 = R.computeExamRaceAward({ stats: st, examId: 'toan:1', baseCoins: 30, score10: 10, nowMs: now });
        st = r3.stats;

        // Daily cap 100 Xu/ngay
        const r4 = R.computeExamRaceAward({ stats: st, examId: 'toan:2', baseCoins: 30, score10: 8, nowMs: now });
        st = r4.stats;
        const r5 = R.computeExamRaceAward({ stats: st, examId: 'toan:3', baseCoins: 50, score10: 9, nowMs: now });
        st = r5.stats;

        // Old week row normalization
        const curWeek = R.getVnWeekKey(now);
        const prevWeek = R.getPrevVnWeekKey(curWeek);
        const stale = R.normalizePlayerRow({
            user_id: 'u-ban1',
            display_name: 'Lâm Tùng',
            week_key: prevWeek,
            weekly_race_coins: 99,
            weekly_exams: 5,
            weekly_goal: 5,
            weekly_best_score: 10,
            team_boss_damage: 99,
            streak: 4
        }, curWeek);

        // Tiebreaker & draw checks
        const winScore = R.evaluateDuelWinner('u-a', 'u-b', 8, 10, 60, 9, 10, 120);
        const winTime = R.evaluateDuelWinner('u-a', 'u-b', 9, 10, 120, 9, 10, 80);
        const drawExact = R.evaluateDuelWinner('u-a', 'u-b', 9, 10, 80, 9, 10, 80);

        // Weekly trophy close with tie on best_score
        const prevAwards = R.computeWeeklyAwards([
            { user_id: 'u-phong', display_name: 'Phong', week_key: prevWeek, weekly_race_coins: 120, weekly_exams: 5, weekly_goal: 5, weekly_best_score: 9.5, streak: 3, team_boss_damage: 320 },
            { user_id: 'u-ban1', display_name: 'Lâm Tùng', week_key: prevWeek, weekly_race_coins: 80, weekly_exams: 4, weekly_goal: 5, weekly_best_score: 9.5, streak: 5, team_boss_damage: 300 }
        ], prevWeek);

        return {
            r1Coins: r1.raceCoinsAdded,
            r2Coins: r2.raceCoinsAdded,
            r3Coins: r3.raceCoinsAdded,
            r5Coins: r5.raceCoinsAdded,
            totalCap: st.raceCoins,
            distinct: Object.keys(st.examsDone).length,
            stale,
            winScore,
            winTime,
            drawExact,
            prevAwards
        };
    }""")
    assert res["r1Coins"] == 30, res
    assert res["r2Coins"] == 9, res
    assert res["r3Coins"] == 0, res
    assert res["totalCap"] == 100, res
    assert res["r5Coins"] == 31, res  # 100 - (30 + 9 + 30) = 31
    assert res["distinct"] == 3, res
    assert res["stale"]["weekly_race_coins"] == 0 and res["stale"]["weekly_exams"] == 0 and res["stale"]["goalPct"] == 0, res
    assert res["winScore"] == "u-b" and res["winTime"] == "u-b" and res["drawExact"] is None, res
    best_aw = next(a for a in res["prevAwards"] if a["award"] == "best_score")
    assert set(best_aw["winner_ids"]) == {"u-phong", "u-ban1"}, best_aw
    assert any(a["award"] == "team_boss" for a in res["prevAwards"]), res["prevAwards"]


def verify_two_players_and_ui(browser, base_url):
    errors = []
    ctx_a = browser.new_context(viewport={"width": 1366, "height": 768}, service_workers="block")
    ctx_b = browser.new_context(viewport={"width": 1366, "height": 768}, service_workers="block")
    route_offline_external(ctx_a, base_url)
    route_offline_external(ctx_b, base_url)
    attach_error_listeners(ctx_a, base_url, errors)
    attach_error_listeners(ctx_b, base_url, errors)

    pa = ctx_a.new_page()
    pb = ctx_b.new_page()

    chat_a, chat_b = [], []
    lb_a, lb_b = [], []
    pa.expose_function("pyChatA", lambda ev: chat_a.append(ev))
    pb.expose_function("pyChatB", lambda ev: chat_b.append(ev))
    pa.expose_function("pyLbA", lambda ev: lb_a.append(ev))
    pb.expose_function("pyLbB", lambda ev: lb_b.append(ev))

    def hook_relays(page, chat_fn, lb_fn):
        page.evaluate(f"""() => {{
            window.__chatMockOutbox = (e) => window.{chat_fn}(e);
            window.__lbMockOutbox = (e) => window.{lb_fn}(e);
        }}""")

    def flush():
        while chat_a:
            pb.evaluate("(e) => window.__chatMockReceive && window.__chatMockReceive(e)", chat_a.pop(0))
        while chat_b:
            pa.evaluate("(e) => window.__chatMockReceive && window.__chatMockReceive(e)", chat_b.pop(0))
        while lb_a:
            pb.evaluate("(e) => window.__lbMockReceive && window.__lbMockReceive(e)", lb_a.pop(0))
        while lb_b:
            pa.evaluate("(e) => window.__lbMockReceive && window.__lbMockReceive(e)", lb_b.pop(0))

    mo_sample = '{"coins":77,"avatar":"be-mo"}'
    for p in (pa, pb):
        p.goto(base_url + "index.html", wait_until="load")
        p.evaluate(f"""() => {{
            localStorage.clear();
            localStorage.setItem('mo_guard', 'untouched');
            localStorage.setItem('mo_hub_v3_state', '{mo_sample}');
        }}""")

    # 1. Guest state on index.html (logged out -> invites to Chat, greeting remains "Chào bạn!")
    pa.goto(base_url + "index.html?chat_mock=1", wait_until="load")
    expect(pa.locator("#hello")).to_contain_text("Chào bạn!")
    expect(pa.locator("#home-race-card")).to_be_visible()
    expect(pa.locator("#home-race-card")).to_contain_text("Mở Chat để Đua Top")

    # 2. Login Phong & Lâm Tùng on separate contexts
    login_mock(pa, base_url, "phong", "123456")
    hook_relays(pa, "pyChatA", "pyLbA")
    login_mock(pb, base_url, "ban1", "654321")
    hook_relays(pb, "pyChatB", "pyLbB")
    expect(pa.locator("#chat-tab-race")).to_be_visible()
    expect(pb.locator("#chat-tab-race")).to_be_visible()

    # Sync initial mock stats between contexts
    pb.evaluate("""() => Leaderboard.recordExamActivity({ examId: 'toan:1', baseCoins: 30, score10: 8.5 })""")
    pa.wait_for_timeout(120)
    flush()

    # Check old-week row rendering displays 0 on Đua Top
    pa.locator("#chat-tab-race").click()
    expect(pa.locator("#lb-pane")).to_be_visible()
    pa.evaluate("""() => {
        const prev = RaceRules.getPrevVnWeekKey();
        Leaderboard.debug.setPeerRow('u-ban1', { week_key: prev, weekly_race_coins: 99, weekly_exams: 5, team_boss_damage: 99 });
    }""")
    expect(pa.locator("#lb-pane")).to_contain_text("0/5 đề (0%)")

    # Restore peer row and verify live rank swap when Lâm Tùng exceeds Phong
    pa.evaluate("""() => {
        const cur = RaceRules.getVnWeekKey();
        Leaderboard.debug.setPeerRow('u-ban1', { week_key: cur, weekly_race_coins: 30, weekly_exams: 2, weekly_goal: 5, weekly_best_score: 8.5, team_boss_damage: 30 });
    }""")
    first_row = pa.locator("#lb-pane .lb-track-row").first
    expect(first_row).to_contain_text("Lâm Tùng")

    # Switch back to Phong on home page and verify race card & car sprite
    pa.goto(base_url + "index.html?chat_mock=1", wait_until="load")
    expect(pa.locator("#home-race-card .lb-track-row")).to_have_count(2)
    expect(pa.locator("#home-race-card")).to_contain_text("Boss Đồng Đội Tuần")
    check_visible_images(pa, "index.html#home-race-card")

    # 3. Phong does Toán Đề 3 -> car moves forward -> Brag button (once + 60s cooldown)
    pa.goto(base_url + "toan.html?chat_mock=1", wait_until="load")
    hook_relays(pa, "pyChatA", "pyLbA")
    pa.locator('#exam-nav button.nav-item[data-num="3"]').click()
    pa.evaluate("""() => {
        Leaderboard.recordExamActivity({ examId: 'toan:3', baseCoins: 30, score10: 9.5 });
        Leaderboard.recordExamActivity({ examId: 'toan:4', baseCoins: 30, score10: 9.0 });
        Leaderboard.recordExamActivity({ examId: 'toan:5', baseCoins: 30, score10: 9.0 });
        DuelCard.rememberLastDuel({ subj: 'toan', examId: 3, examLabel: 'Đề 3', score: 8.0, maxScore: 10, sec: 95 });
        const btn = Leaderboard.createBragButton({ key: 'toan:3:high', title: 'Đạt 9,5/10 Toán Đề 3!', badge: '🌟 ĐIỂM CAO' });
        btn.id = 'test-brag-1';
        document.body.appendChild(btn);
        const btn2 = Leaderboard.createBragButton({ key: 'toan:4:high', title: 'Đạt 9,0/10 Toán Đề 4!', badge: '🌟 ĐIỂM CAO' });
        btn2.id = 'test-brag-2';
        document.body.appendChild(btn2);
    }""")
    pa.wait_for_timeout(120)
    flush()
    pa.locator("#test-brag-1").click()
    pa.wait_for_timeout(80)
    flush()
    expect(pa.locator("#test-brag-1")).to_be_disabled()
    # Second brag within 60s cooldown must be blocked
    pa.locator("#test-brag-2").click()
    pa.wait_for_timeout(60)
    assert pa.evaluate("Boolean((HubV2.getState().braggedKeys || {})['toan:4:high'])") is False

    # Verify brag card arrived in Lâm Tùng's chat & Phong overtook #1
    expect(pb.locator("#chat-messages .chat-card-rich.brag")).to_have_count(1)
    pb.locator("#chat-tab-race").click()
    expect(pb.locator("#lb-pane .lb-track-row").first).to_contain_text("Phong")
    pb.locator("#chat-tab-msg").click()

    # 4. Phong sends Duel card for Toán Đề 3 -> Lâm Tùng clicks card & wins -> duel_result card + no duplicate
    pa.goto(base_url + "chat.html?chat_mock=1", wait_until="load")
    hook_relays(pa, "pyChatA", "pyLbA")
    pa.locator("#chat-duel-btn").click()
    pa.locator("#chat-duel-panel button").first.click()
    pa.wait_for_timeout(120)
    flush()

    duel_link = pb.locator("#chat-messages .chat-duel-go").last
    href = duel_link.get_attribute("href")
    assert "room=" in href and "from=" in href and "dk=" in href and "chat_mock=1" in href, href
    pb.goto(base_url + href, wait_until="load")
    hook_relays(pb, "pyChatB", "pyLbB")
    expect(pb.locator("#duel-ghost-banner")).to_be_visible()
    pb.evaluate("""async () => {
        const g = DuelCard.parseDuelFromHash('toan');
        const r1 = await Leaderboard.recordDuelOutcome({ duel: g, examLabel: 'Toán Đề 3', myScore: 9.5, myMaxScore: 10, mySec: 70 });
        const r2 = await Leaderboard.recordDuelOutcome({ duel: g, examLabel: 'Toán Đề 3', myScore: 9.5, myMaxScore: 10, mySec: 70 });
        window.__duelTestRes = { first: r1 && r1.inserted, second: r2 && r2.inserted };
    }""")
    pb.wait_for_timeout(120)
    flush()
    d_res = pb.evaluate("window.__duelTestRes")
    assert d_res == {"first": True, "second": False}, d_res

    # Check H2H tally and duel_result in chat
    pa.reload(wait_until="load")
    hook_relays(pa, "pyChatA", "pyLbA")
    expect(pa.locator("#chat-messages .chat-card-rich.duel_result")).to_have_count(1)
    pa.locator("#chat-tab-race").click()
    expect(pa.locator("#lb-pane .lb-h2h-score")).to_contain_text("1")
    expect(pa.locator("#lb-pane")).to_contain_text("Toán Đề 3")

    # 5. Team Boss damage until defeat + Weekly trophies close
    pa.evaluate("""async () => {
        const cur = RaceRules.getVnWeekKey();
        const prev = RaceRules.getPrevVnWeekKey(cur);
        // Push Team Boss past 600 HP (2 members * 300)
        Leaderboard.debug.setPeerRow('u-ban1', { week_key: cur, weekly_race_coins: 550, weekly_exams: 5, team_boss_damage: 550 });
        await Leaderboard.recordExamActivity({ examId: 'toan:6', baseCoins: 30, score10: 9 });
        // Close previous week with peer row in prevWeek
        Leaderboard.debug.setPeerRow('u-ban1', { week_key: prev, weekly_race_coins: 140, weekly_exams: 5, weekly_best_score: 9.5, streak: 4, team_boss_damage: 620 });
        await Leaderboard.debug.forceClosePrevWeek('room-phong-ban1');
        // Restore cur week for display checks
        Leaderboard.debug.setPeerRow('u-ban1', { week_key: cur, weekly_race_coins: 550, weekly_exams: 5, team_boss_damage: 550 });
    }""")
    pa.wait_for_timeout(120)
    pa.locator("#chat-tab-msg").click()
    pa.locator("#chat-tab-race").click()
    expect(pa.locator("#lb-pane")).to_contain_text("Đã hạ Boss Đồng Đội Tuần")
    expect(pa.locator("#lb-pane .lb-trophy-card").first).to_be_visible()
    assert pa.evaluate("(HubV2.getState().trophies || []).length >= 1")

    # 6. Mobile 390x844 overflow checks on index & chat (#lb-pane)
    pa.set_viewport_size({"width": 390, "height": 844})
    assert pa.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    pa.goto(base_url + "index.html?chat_mock=1", wait_until="load")
    assert pa.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
    pa.set_viewport_size({"width": 1366, "height": 768})

    # 7. Parent Goal Settings save & Parent Lock hides ALL leaderboard UI
    pa.evaluate("""() => {
        const hs = HubV2.getState();
        hs.weeklyGoal = 8;
        hs.weeklyRewardNote = 'Đi ăn kem cùng bố mẹ';
        HubV2.saveState();
    }""")
    pa.reload(wait_until="load")
    expect(pa.locator("#home-race-card")).to_contain_text("/8 đề")

    pa.evaluate("""() => {
        const hs = HubV2.getState();
        hs.chatEnabled = false;
        HubV2.saveState();
        window.dispatchEvent(new CustomEvent('hub-chat-settings'));
    }""")
    expect(pa.locator("#home-race-card")).to_be_hidden()
    expect(pa.locator("#chat-home-btn")).to_be_hidden()
    pa.goto(base_url + "chat.html?chat_mock=1#race", wait_until="load")
    expect(pa.locator("#chat-locked")).to_be_visible()
    expect(pa.locator("#chat-tab-race")).to_be_hidden()
    assert pa.evaluate("Leaderboard.createBragButton({ key: 'locked', title: 'Locked' }) === null")

    # Restore chatEnabled for remaining checks
    pa.evaluate("""() => {
        const hs = HubV2.getState();
        hs.chatEnabled = true;
        HubV2.saveState();
    }""")

    # 8. Typing page constraint (scrollHeight <= 768 at 1366x768 & #hands-overlay visible)
    pa.goto(base_url + "b_t_p_l_i_luy_n_g_10_ng_n.html", wait_until="load")
    typing = pa.evaluate("""() => ({
        scrollH: document.documentElement.scrollHeight,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
        handsOk: Boolean(document.querySelector('#hands-overlay') && getComputedStyle(document.querySelector('#hands-overlay')).display !== 'none')
    })""")
    assert typing["scrollH"] <= 768, typing
    assert not typing["overflowX"], typing
    assert typing["handsOk"], typing

    assert_storage_isolated(pa, mo_sample)
    assert not errors, errors
    ctx_a.close()
    ctx_b.close()


def verify_offline_sw_v43(browser, base_url):
    errors = []
    ctx = browser.new_context(viewport={"width": 1366, "height": 768})
    route_offline_external(ctx, base_url)
    attach_error_listeners(ctx, base_url, errors)
    p = ctx.new_page()

    p.goto(base_url + "index.html", wait_until="load")
    p.wait_for_function("navigator.serviceWorker.controller")
    p.wait_for_function("caches.has('phong-lop3-v4.3.0')")
    p.wait_for_function("""async () => {
        const c = await caches.open('phong-lop3-v4.3.0');
        return Boolean(
            await c.match('./assets/race-rules.js?v=4.3.0') &&
            await c.match('./assets/leaderboard.js?v=4.3.0') &&
            await c.match('./assets/leaderboard.css?v=4.3.0') &&
            await c.match('./chat.html')
        );
    }""")
    for pg in ("toan.html", "chat.html"):
        p.goto(base_url + pg, wait_until="load")
    p.wait_for_timeout(300)

    ctx.set_offline(True)
    p.goto(base_url + "index.html", wait_until="domcontentloaded")
    expect(p.locator(".hero")).to_be_visible()
    p.goto(base_url + "toan.html", wait_until="domcontentloaded")
    expect(p.locator("#content-area")).to_be_visible()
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
            ctx = browser.new_context(viewport={"width": 1366, "height": 768}, service_workers="block")
            errs = []
            route_offline_external(ctx, base_url)
            attach_error_listeners(ctx, base_url, errs)
            p = ctx.new_page()
            test_fair_race_rules_unit(p, base_url)
            assert not errs, errs
            ctx.close()

            verify_two_players_and_ui(browser, base_url)
            verify_offline_sw_v43(browser, base_url)
            browser.close()
        server.shutdown()
    print("Leaderboard V4.3.0 OK: fair race rules, 2-user rank swap, duel H2H, Team Boss, weekly trophies, brag 60s, parent lock, mo_* isolation, typing <=768px, offline SW v4.3.0")


if __name__ == "__main__":
    main()
