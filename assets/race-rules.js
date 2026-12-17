/* Luật tính điểm Đua Top công bằng (V4.3.0).
 * Chỉnh các hằng số ở đây để đổi cân bằng cho toàn bộ ứng dụng. */
(function () {
  'use strict';

  const RULES = {
    VN_OFFSET_MS: 7 * 3600 * 1000,
    DAILY_RACE_CAP: 100,
    WEEKLY_GOAL_EXAMS: 5,
    FIRST_TRY_RATE: 1.0,
    SECOND_TRY_RATE: 0.3,
    THIRD_PLUS_RATE: 0.0,
    TEAM_BOSS_HP_PER_MEMBER: 300,
    BRAG_COOLDOWN_MS: 60000
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function vnNow(nowMs) {
    return new Date((typeof nowMs === 'number' ? nowMs : Date.now()) + RULES.VN_OFFSET_MS);
  }

  function getVnDateKey(nowMs) {
    const d = vnNow(nowMs);
    return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  }

  function getVnWeekKey(nowMs) {
    const d = vnNow(nowMs);
    const utcDay = d.getUTCDay() || 7; // Mon=1 .. Sun=7
    const target = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 4 - utcDay));
    const yearStart = new Date(Date.UTC(target.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((target - yearStart) / 86400000) + 1) / 7);
    return `${target.getUTCFullYear()}-W${pad2(weekNo)}`;
  }

  function getPrevVnWeekKey(weekKeyOrNowMs) {
    if (typeof weekKeyOrNowMs === 'number' || weekKeyOrNowMs === undefined) {
      return getVnWeekKey((typeof weekKeyOrNowMs === 'number' ? weekKeyOrNowMs : Date.now()) - 7 * 86400000);
    }
    const m = String(weekKeyOrNowMs || '').match(/^(\d{4})-W(\d{2})$/);
    if (!m) return getVnWeekKey(Date.now() - 7 * 86400000);
    const yr = Number(m[1]);
    const wk = Number(m[2]);
    // ISO week 1 Thursday
    const jan4 = new Date(Date.UTC(yr, 0, 4));
    const day = jan4.getUTCDay() || 7;
    const thu1 = jan4.getTime() + (4 - day) * 86400000;
    const prevThu = thu1 + (wk - 2) * 7 * 86400000;
    return getVnWeekKey(prevThu - RULES.VN_OFFSET_MS);
  }

  function clampGoal(g) {
    const n = Math.round(Number(g) || RULES.WEEKLY_GOAL_EXAMS);
    return Math.max(1, Math.min(50, n));
  }

  function createEmptyWeeklyStats(weekKey, goal) {
    return {
      weekKey: weekKey || getVnWeekKey(),
      raceCoins: 0,
      examsDone: {},
      dailyRace: {},
      bestScore: 0,
      goal: clampGoal(goal)
    };
  }

  function ensureCurrentWeekStats(raw, nowMs, defaultGoal) {
    const curWeek = getVnWeekKey(nowMs);
    const fallbackGoal = clampGoal(defaultGoal || (raw && raw.goal) || RULES.WEEKLY_GOAL_EXAMS);
    if (!raw || typeof raw !== 'object' || raw.weekKey !== curWeek) {
      return createEmptyWeeklyStats(curWeek, fallbackGoal);
    }
    return {
      weekKey: curWeek,
      raceCoins: Math.max(0, Number(raw.raceCoins) || 0),
      examsDone: raw.examsDone && typeof raw.examsDone === 'object' && !Array.isArray(raw.examsDone)
        ? Object.assign({}, raw.examsDone)
        : {},
      dailyRace: raw.dailyRace && typeof raw.dailyRace === 'object' && !Array.isArray(raw.dailyRace)
        ? Object.assign({}, raw.dailyRace)
        : {},
      bestScore: Math.max(0, Math.min(10, Number(raw.bestScore) || 0)),
      goal: fallbackGoal
    };
  }

  function getRemainingDailyCap(stats, nowMs) {
    const st = ensureCurrentWeekStats(stats, nowMs);
    const today = getVnDateKey(nowMs);
    const used = Math.max(0, Number(st.dailyRace[today]) || 0);
    return Math.max(0, RULES.DAILY_RACE_CAP - used);
  }

  function computeExamRaceAward({ stats, examId, baseCoins, score10, nowMs }) {
    const st = ensureCurrentWeekStats(stats, nowMs);
    const id = String(examId || 'exam').trim() || 'exam';
    const prevCount = Math.max(0, Number(st.examsDone[id]) || 0);
    const attemptNum = prevCount + 1;

    let rate = RULES.THIRD_PLUS_RATE;
    if (attemptNum === 1) rate = RULES.FIRST_TRY_RATE;
    else if (attemptNum === 2) rate = RULES.SECOND_TRY_RATE;

    const rawCoins = Math.round(Math.max(0, Number(baseCoins) || 0) * rate);
    const remainingCap = getRemainingDailyCap(st, nowMs);
    const raceCoinsAdded = Math.min(rawCoins, remainingCap);
    const today = getVnDateKey(nowMs);

    st.examsDone[id] = attemptNum;
    st.dailyRace[today] = (Number(st.dailyRace[today]) || 0) + raceCoinsAdded;
    st.raceCoins += raceCoinsAdded;

    const s10 = Number(score10);
    if (Number.isFinite(s10) && s10 >= 0 && s10 <= 10) {
      st.bestScore = Math.max(st.bestScore, Math.round(s10 * 10) / 10);
    }

    return {
      stats: st,
      attemptNum,
      rate,
      raceCoinsAdded,
      capped: rawCoins > raceCoinsAdded,
      remainingCap: Math.max(0, remainingCap - raceCoinsAdded),
      distinctExams: Object.keys(st.examsDone).length
    };
  }

  function normalizePlayerRow(row, currentWeekKey) {
    const r = row || {};
    const curWeek = currentWeekKey || getVnWeekKey();
    const isSameWeek = String(r.week_key || '') === curWeek;
    const goal = clampGoal(r.weekly_goal);
    const weeklyExams = isSameWeek ? Math.max(0, Number(r.weekly_exams) || 0) : 0;
    const weeklyRaceCoins = isSameWeek ? Math.max(0, Number(r.weekly_race_coins) || 0) : 0;
    const weeklyBestScore = isSameWeek ? Math.max(0, Math.min(10, Number(r.weekly_best_score) || 0)) : 0;
    const teamBossDamage = isSameWeek ? Math.max(0, Number(r.team_boss_damage) || 0) : 0;
    return {
      user_id: String(r.user_id || ''),
      username: String(r.username || ''),
      display_name: String(r.display_name || r.username || 'Bạn'),
      week_key: curWeek,
      raw_week_key: String(r.week_key || ''),
      weekly_race_coins: weeklyRaceCoins,
      weekly_exams: weeklyExams,
      weekly_goal: goal,
      goalPct: computeGoalProgressPct(weeklyExams, goal),
      weekly_best_score: weeklyBestScore,
      team_boss_damage: teamBossDamage,
      lifetime_coins: Math.max(0, Number(r.lifetime_coins) || 0),
      streak: Math.max(0, Number(r.streak) || 0),
      bosses_defeated: Math.max(0, Number(r.bosses_defeated) || 0),
      equipped_car: String(r.equipped_car || 'car-red'),
      equipped_avatar: String(r.equipped_avatar || 'avatar-rookie')
    };
  }

  function computeGoalProgressPct(weeklyExams, goal) {
    const g = clampGoal(goal);
    const done = Math.max(0, Number(weeklyExams) || 0);
    return Math.min(100, Math.round((done / g) * 100));
  }

  function rankPlayers(rows, currentWeekKey) {
    const curWeek = currentWeekKey || getVnWeekKey();
    const list = (rows || []).map(r => normalizePlayerRow(r, curWeek));
    list.sort((a, b) => {
      if (b.goalPct !== a.goalPct) return b.goalPct - a.goalPct;
      if (b.weekly_race_coins !== a.weekly_race_coins) return b.weekly_race_coins - a.weekly_race_coins;
      if (b.weekly_best_score !== a.weekly_best_score) return b.weekly_best_score - a.weekly_best_score;
      if (b.streak !== a.streak) return b.streak - a.streak;
      return a.display_name.localeCompare(b.display_name, 'vi');
    });
    return list;
  }

  function getRaceHint(rankedRows, myUserId) {
    if (!rankedRows || !rankedRows.length) return 'Làm 1 đề bất kỳ để khởi động đường đua tuần!';
    const meIdx = rankedRows.findIndex(r => r.user_id === myUserId);
    const me = meIdx >= 0 ? rankedRows[meIdx] : rankedRows[0];
    const remainingExams = Math.max(0, me.weekly_goal - me.weekly_exams);
    const leader = rankedRows[0];
    if (me.user_id === leader.user_id) {
      if (remainingExams > 0) {
        return remainingExams === 1
          ? 'Bạn đang dẫn đầu! Còn 1 đề nữa là về đích!'
          : `Bạn đang dẫn đầu! Còn ${remainingExams} đề nữa là về đích!`;
      }
      return 'Bạn đã về đích tuần này và đang dẫn đầu! 👑';
    }
    if (remainingExams > 0 && me.goalPct < leader.goalPct) {
      return remainingExams === 1
        ? `Còn 1 đề nữa là về đích để đuổi kịp ${leader.display_name}!`
        : `Còn ${remainingExams} đề nữa là về đích tuần này!`;
    }
    const diffCoins = Math.max(0, leader.weekly_race_coins - me.weekly_race_coins);
    if (diffCoins > 0) {
      return `Kém ${leader.display_name} ${diffCoins} Xu đua — làm thêm đề mới để vượt nhé!`;
    }
    return `Đang bám sát ${leader.display_name}! Cố lên nào! 🔥`;
  }

  function evaluateDuelWinner(challengerId, opponentId, cScore, cMax, cSec, oScore, oMax, oSec) {
    const cm = Math.max(0.1, Number(cMax) || 10);
    const om = Math.max(0.1, Number(oMax) || 10);
    const cr = (Number(cScore) || 0) / cm;
    const or = (Number(oScore) || 0) / om;
    const eps = 1e-6;
    if (or > cr + eps) return opponentId;
    if (cr > or + eps) return challengerId;
    const ct = Math.max(0, Math.round(Number(cSec) || 0));
    const ot = Math.max(0, Math.round(Number(oSec) || 0));
    if (ct > 0 && ot > 0) {
      if (ot < ct) return opponentId;
      if (ct < ot) return challengerId;
    }
    return null;
  }

  function computeTeamBoss(rows, currentWeekKey, hpPerMember) {
    const list = (rows || []).map(r => normalizePlayerRow(r, currentWeekKey));
    const count = Math.max(1, list.length);
    const maxHp = count * Math.max(100, Number(hpPerMember) || RULES.TEAM_BOSS_HP_PER_MEMBER);
    const totalDamage = list.reduce((s, r) => s + r.team_boss_damage, 0);
    const remainingHp = Math.max(0, maxHp - totalDamage);
    const hpPct = Math.max(0, Math.min(100, Math.round((remainingHp / maxHp) * 100)));
    return {
      maxHp,
      totalDamage,
      remainingHp,
      hpPct,
      defeated: totalDamage >= maxHp,
      contributions: list
        .map(r => ({ user_id: r.user_id, display_name: r.display_name, avatar: r.equipped_avatar, damage: r.team_boss_damage }))
        .sort((a, b) => b.damage - a.damage)
    };
  }

  function pickWinners(rows, field) {
    let best = 0;
    let winners = [];
    rows.forEach(r => {
      const val = Number(r[field]) || 0;
      if (val <= 0) return;
      if (val > best) {
        best = val;
        winners = [r];
      } else if (val === best) {
        winners.push(r);
      }
    });
    return { value: best, winners };
  }

  function computeWeeklyAwards(rawRows, prevWeekKey, hpPerMember) {
    const week = prevWeekKey || getPrevVnWeekKey();
    const inWeek = (rawRows || [])
      .filter(r => String(r && r.week_key) === week)
      .map(r => normalizePlayerRow(r, week));
    if (!inWeek.length) return [];

    const awards = [];
    const defs = [
      { key: 'most_coins', field: 'weekly_race_coins', label: 'Nhiều Xu đua nhất' },
      { key: 'longest_streak', field: 'streak', label: 'Chuỗi ngày dài nhất' },
      { key: 'best_score', field: 'weekly_best_score', label: 'Điểm cao nhất 1 đề' }
    ];
    defs.forEach(def => {
      const res = pickWinners(inWeek, def.field);
      if (res.winners.length) {
        awards.push({
          award: def.key,
          week_key: week,
          label: def.label,
          value: res.value,
          user_id: res.winners.length === 1 ? res.winners[0].user_id : null,
          winner_ids: res.winners.map(w => w.user_id),
          winner_names: res.winners.map(w => w.display_name)
        });
      }
    });

    const boss = computeTeamBoss(inWeek, week, hpPerMember);
    if (boss.defeated) {
      awards.push({
        award: 'team_boss',
        week_key: week,
        label: 'Hạ Boss Đồng Đội Tuần',
        value: boss.totalDamage,
        user_id: null,
        winner_ids: inWeek.map(r => r.user_id),
        winner_names: inWeek.map(r => r.display_name)
      });
    }
    return awards;
  }

  window.RaceRules = Object.freeze({
    RULES,
    getVnDateKey,
    getVnWeekKey,
    getPrevVnWeekKey,
    clampGoal,
    createEmptyWeeklyStats,
    ensureCurrentWeekStats,
    getRemainingDailyCap,
    computeExamRaceAward,
    normalizePlayerRow,
    computeGoalProgressPct,
    rankPlayers,
    getRaceHint,
    evaluateDuelWinner,
    computeTeamBoss,
    computeWeeklyAwards
  });
})();
