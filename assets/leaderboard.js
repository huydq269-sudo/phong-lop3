/* Đấu Trường Đua Top Công Bằng (V4.3.0) — đồng bộ Supabase & chế độ mock ?chat_mock=1.
 * Không tạo khóa localStorage mới: toàn bộ dữ liệu học nằm trong hub_v2_state, phiên đọc từ phong_lop3_chat_auth_v1.
 * Dựng toàn bộ DOM bằng createElement/textContent, tự hạ cấp êm khi ngoại tuyến hoặc chưa tạo bảng SQL. */
(function () {
  'use strict';

  const CFG = window.PHONG_CHAT_CONFIG || {};
  const AUTH_KEY = CFG.AUTH_STORAGE_KEY || 'phong_lop3_chat_auth_v1';
  const MOCK_LB_STORAGE = 'phong_mock_lb_db_v1'; // Chỉ dùng sessionStorage khi ?chat_mock=1
  const CAR_IMGS = {
    'car-red': 'assets/v3/img/car-red.webp',
    'car-police': 'assets/v3/img/car-police.webp',
    'car-f1': 'assets/v3/img/car-f1.webp',
    'car-tank': 'assets/v3/img/car-tank.webp',
    'car-rocket': 'assets/v3/img/car-rocket.webp',
    'car-dragon': 'assets/v3/img/car-dragon.webp'
  };
  const AVATARS = {
    'avatar-rookie': 'assets/v3/img/avatar-rookie.webp',
    'avatar-hero': 'assets/v3/img/avatar-hero.webp',
    'avatar-astro': 'assets/v3/img/avatar-astro.webp',
    'avatar-dragon': 'assets/v3/img/avatar-dragon.webp',
    'avatar-mecha': 'assets/v3/img/avatar-mecha.webp'
  };

  let syncTimer = null;
  let tablesUnavailable = false;
  let activeSubj = null;
  let lbChannel = null;
  const mockSubscribers = new Set();

  function el(tag, props, kids) {
    const node = document.createElement(tag);
    if (props) {
      Object.entries(props).forEach(([k, v]) => {
        if (v === undefined || v === null || v === false) return;
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = v;
        else node.setAttribute(k, v === true ? '' : String(v));
      });
    }
    (kids || []).forEach(c => { if (c !== null && c !== undefined) node.append(c); });
    return node;
  }

  function hub() { return window.HubV2 || null; }
  function hubState() {
    const h = hub();
    return h && typeof h.getState === 'function' ? h.getState() : {};
  }
  function rules() { return window.RaceRules || null; }
  function saveHub() {
    const h = hub();
    if (h && typeof h.saveState === 'function') h.saveState();
  }
  function toast(msg) {
    const h = hub();
    if (h && typeof h.showToast === 'function') h.showToast(msg);
  }
  function carImg(id) { return CAR_IMGS[id] || CAR_IMGS['car-red']; }
  function avatarImg(id) { return AVATARS[id] || AVATARS['avatar-rookie']; }
  function isChatEnabled() { return hubState().chatEnabled !== false; }

  function readAuthSession() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      const userId = (p && p.user && p.user.id) || (p && p.currentSession && p.currentSession.user && p.currentSession.user.id);
      const exp = Number((p && (p.expires_at || (p.currentSession && p.currentSession.expires_at))) || 0);
      if (!userId || (exp && exp * 1000 < Date.now())) return null;
      return { userId: String(userId) };
    } catch (_) {
      return null;
    }
  }

  function getWeeklyStats(nowMs) {
    const hs = hubState();
    const r = rules();
    if (!r) return { weekKey: '2026-W51', raceCoins: 0, examsDone: {}, dailyRace: {}, bestScore: 0, goal: 5 };
    const next = r.ensureCurrentWeekStats(hs.weeklyStats, nowMs, hs.weeklyGoal || 5);
    const prevKey = hs.weeklyStats && hs.weeklyStats.weekKey;
    if (prevKey !== next.weekKey || !hs.weeklyStats) {
      hs.weeklyStats = next;
      saveHub();
    } else {
      hs.weeklyStats = next;
    }
    return next;
  }

  function buildMyStatPayload(userId, nowMs) {
    const hs = hubState();
    const st = getWeeklyStats(nowMs);
    return {
      user_id: userId,
      week_key: st.weekKey,
      weekly_race_coins: st.raceCoins,
      weekly_exams: Object.keys(st.examsDone || {}).length,
      weekly_goal: st.goal,
      weekly_best_score: st.bestScore,
      lifetime_coins: Math.max(0, Number(hs.lifetimeCoins) || 0),
      streak: Math.max(0, (hs.streak && hs.streak.count) || 0),
      bosses_defeated: Math.max(0, Number(hs.bossesDefeated) || 0),
      team_boss_damage: st.raceCoins,
      equipped_car: hs.equippedCar || 'car-red',
      equipped_avatar: hs.equippedAvatar || 'avatar-rookie',
      updated_at: new Date().toISOString()
    };
  }

  /* ==================== MOCK LAYER (?chat_mock=1) ==================== */
  let mockTabId = Math.random().toString(36).slice(2);
  let mockBc = null;

  function defaultMockDb(nowMs) {
    const r = rules();
    const curWeek = r ? r.getVnWeekKey(nowMs) : '2026-W51';
    return {
      profiles: {
        'u-phong': { user_id: 'u-phong', username: 'phong', display_name: 'Phong', equipped_car: 'car-red', equipped_avatar: 'avatar-rookie' },
        'u-ban1': { user_id: 'u-ban1', username: 'ban1', display_name: 'Lâm Tùng', equipped_car: 'car-f1', equipped_avatar: 'avatar-hero' },
        'u-mephong': { user_id: 'u-mephong', username: 'mephong', display_name: 'Mẹ Phong', equipped_car: 'car-red', equipped_avatar: 'avatar-astro' }
      },
      rooms: {
        'room-phong-ban1': ['u-phong', 'u-ban1']
      },
      stats: {
        'u-phong': {
          user_id: 'u-phong', week_key: curWeek, weekly_race_coins: 0, weekly_exams: 0,
          weekly_goal: 5, weekly_best_score: 0, lifetime_coins: 0, streak: 0, bosses_defeated: 0,
          team_boss_damage: 0, equipped_car: 'car-red', equipped_avatar: 'avatar-rookie'
        },
        'u-ban1': {
          user_id: 'u-ban1', week_key: curWeek, weekly_race_coins: 25, weekly_exams: 1,
          weekly_goal: 5, weekly_best_score: 8.5, lifetime_coins: 110, streak: 2, bosses_defeated: 1,
          team_boss_damage: 25, equipped_car: 'car-f1', equipped_avatar: 'avatar-hero'
        }
      },
      duels: [],
      awards: []
    };
  }

  function loadMockDb() {
    try {
      const raw = sessionStorage.getItem(MOCK_LB_STORAGE);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const db = defaultMockDb();
    saveMockDb(db);
    return db;
  }

  function saveMockDb(db) {
    try { sessionStorage.setItem(MOCK_LB_STORAGE, JSON.stringify(db)); } catch (_) {}
  }

  function notifyMockSubscribers() {
    mockSubscribers.forEach(fn => { try { fn(); } catch (_) {} });
  }

  function broadcastMock(ev) {
    if (mockBc) {
      try { mockBc.postMessage({ tab: mockTabId, ev }); } catch (_) {}
    }
    if (typeof window.__lbMockOutbox === 'function') {
      try { window.__lbMockOutbox(ev); } catch (_) {}
    }
  }

  function applyMockRemote(ev) {
    if (!ev || typeof ev !== 'object') return;
    const db = loadMockDb();
    if (ev.type === 'stat' && ev.row && ev.row.user_id) {
      db.stats[ev.row.user_id] = Object.assign({}, db.stats[ev.row.user_id] || {}, ev.row);
    } else if (ev.type === 'duel' && ev.row) {
      if (!db.duels.some(d => d.room_id === ev.row.room_id && d.duel_key === ev.row.duel_key)) {
        db.duels.unshift(ev.row);
      }
    } else if (ev.type === 'award' && ev.row) {
      if (!db.awards.some(a => a.room_id === ev.row.room_id && a.week_key === ev.row.week_key && a.award === ev.row.award)) {
        db.awards.push(ev.row);
      }
    }
    saveMockDb(db);
    notifyMockSubscribers();
  }

  if (CFG.DEMO_MODE) {
    try {
      mockBc = new BroadcastChannel('phong-lb-mock');
      mockBc.onmessage = e => { if (e.data && e.data.tab !== mockTabId) applyMockRemote(e.data.ev); };
    } catch (_) { mockBc = null; }
    window.__lbMockReceive = applyMockRemote;
  }

  function isMockMode() { return Boolean(CFG.DEMO_MODE); }

  async function mockPushChatMessage(roomId, senderId, msgType, content, meta) {
    const msg = {
      id: 'lb-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
      roomId,
      senderId,
      msgType,
      content,
      meta: meta || {},
      createdAt: new Date().toISOString()
    };
    if (window.PhongChat && typeof window.PhongChat.injectMockMessage === 'function') {
      window.PhongChat.injectMockMessage(msg);
    } else {
      // Lưu vào hàng đợi mock chat trong sessionStorage để chat.html?chat_mock=1 đọc khi mở lại
      try {
        const key = 'phong_mock_chat_db_v1';
        const raw = JSON.parse(sessionStorage.getItem(key) || 'null') || { messages: [], lastRead: {} };
        if (!raw.messages.some(m => m.id === msg.id)) raw.messages.push(msg);
        sessionStorage.setItem(key, JSON.stringify(raw));
      } catch (_) {}
      try {
        const bc = new BroadcastChannel('phong-chat-mock');
        bc.postMessage({ tab: 'lb', ev: { type: 'insert', message: msg } });
        bc.close();
      } catch (_) {}
      if (typeof window.__chatMockOutbox === 'function') {
        try { window.__chatMockOutbox({ type: 'insert', message: msg }); } catch (_) {}
      }
    }
    return msg;
  }

  /* ==================== TRANSPORT ==================== */
  function sbClient() {
    return typeof window.getPhongSupabaseClient === 'function' ? window.getPhongSupabaseClient() : null;
  }

  async function getRoomIdForAction(preferredRoomId) {
    const auth = readAuthSession();
    if (!auth) return '';
    const hsRoom = preferredRoomId || hubState().lastChatRoomId;
    if (isMockMode()) {
      const db = loadMockDb();
      if (hsRoom && db.rooms[hsRoom]) return hsRoom;
      const found = Object.keys(db.rooms).find(id => db.rooms[id].includes(auth.userId));
      return found || '';
    }
    if (hsRoom) return hsRoom;
    const sb = sbClient();
    if (!sb || !navigator.onLine || tablesUnavailable) return '';
    try {
      const { data } = await sb.from('chat_room_members').select('room_id').eq('user_id', auth.userId).limit(1);
      return data && data[0] ? String(data[0].room_id) : '';
    } catch (_) {
      return '';
    }
  }

  async function syncMyStatsNow() {
    const auth = readAuthSession();
    if (!auth || !isChatEnabled()) return false;
    const row = buildMyStatPayload(auth.userId);
    if (isMockMode()) {
      const db = loadMockDb();
      db.stats[auth.userId] = Object.assign({}, db.profiles[auth.userId] || {}, row);
      saveMockDb(db);
      broadcastMock({ type: 'stat', row: db.stats[auth.userId] });
      notifyMockSubscribers();
      return true;
    }
    if (!navigator.onLine || tablesUnavailable) return false;
    const sb = sbClient();
    if (!sb) return false;
    try {
      const { error } = await sb.from('chat_player_stats').upsert(row, { onConflict: 'user_id' });
      if (error) {
        if (/404|PGRST205|42P01/i.test(String(error.code || error.message))) tablesUnavailable = true;
        return false;
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function scheduleSync() {
    clearTimeout(syncTimer);
    if (isMockMode()) {
      syncTimer = setTimeout(() => { syncMyStatsNow(); }, 60);
    } else {
      syncTimer = setTimeout(() => { syncMyStatsNow(); }, 2000);
    }
  }

  async function sendRoomCard(roomId, senderId, msgType, content, meta) {
    if (!roomId || !senderId) return false;
    if (isMockMode()) {
      await mockPushChatMessage(roomId, senderId, msgType, content, meta);
      return true;
    }
    const sb = sbClient();
    if (!sb || !navigator.onLine || tablesUnavailable) return false;
    try {
      await sb.from('chat_messages').insert({
        room_id: roomId,
        sender_id: senderId,
        msg_type: msgType,
        content: String(content || '').slice(0, 240),
        meta: meta || {}
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  async function fetchRoomBundle(roomId, opts) {
    const auth = readAuthSession();
    const r = rules();
    const curWeek = r ? r.getVnWeekKey() : '2026-W51';
    if (!auth) return null;

    if (isMockMode()) {
      const db = loadMockDb();
      const existing = db.stats[auth.userId];
      // Đảm bảo thông số mới nhất của người đang mở được phản ánh (không ghi đè dòng tuần cũ trước khi chốt cúp)
      if (!(opts && opts.skipMySync) && (!existing || String(existing.week_key || '') === curWeek)) {
        const myStat = buildMyStatPayload(auth.userId);
        db.stats[auth.userId] = Object.assign({}, db.profiles[auth.userId] || {}, existing || {}, myStat);
        saveMockDb(db);
      }

      const members = (db.rooms[roomId] || Object.keys(db.stats)).filter(uid => db.profiles[uid]);
      const rows = members.map(uid => {
        const prof = db.profiles[uid] || {};
        const st = db.stats[uid] || { user_id: uid, week_key: curWeek };
        return Object.assign({}, st, {
          user_id: uid,
          username: prof.username || uid,
          display_name: prof.display_name || prof.username || 'Bạn',
          equipped_car: st.equipped_car || prof.equipped_car || 'car-red',
          equipped_avatar: st.equipped_avatar || prof.equipped_avatar || 'avatar-rookie'
        });
      });
      const duels = db.duels.filter(d => !roomId || d.room_id === roomId).slice(0, 20);
      const awards = db.awards.filter(a => !roomId || a.room_id === roomId);
      return { myUserId: auth.userId, roomId: roomId || 'room-phong-ban1', rows, duels, awards, curWeek };
    }

    const sb = sbClient();
    if (!sb || !navigator.onLine || tablesUnavailable) return null;
    try {
      let rid = roomId || await getRoomIdForAction('');
      if (!rid) return null;
      const [memRes, statsRes, duelRes, awardRes] = await Promise.all([
        sb.from('chat_room_members').select('user_id').eq('room_id', rid),
        sb.from('chat_player_stats').select('*'),
        sb.from('chat_duel_results').select('*').eq('room_id', rid).order('created_at', { ascending: false }).limit(20),
        sb.from('chat_weekly_awards').select('*').eq('room_id', rid).order('created_at', { ascending: false }).limit(40)
      ]);
      if (statsRes.error || duelRes.error || awardRes.error) {
        const err = statsRes.error || duelRes.error || awardRes.error;
        if (/404|PGRST205|42P01/i.test(String(err.code || err.message))) tablesUnavailable = true;
        return null;
      }
      const userIds = (memRes.data || []).map(m => m.user_id);
      const profRes = userIds.length
        ? await sb.from('chat_profiles').select('id,username,display_name,avatar_id').in('id', userIds)
        : { data: [] };
      const profMap = {};
      (profRes.data || []).forEach(p => { profMap[p.id] = p; });
      const statsMap = {};
      (statsRes.data || []).forEach(s => { statsMap[s.user_id] = s; });
      const rows = userIds.map(uid => {
        const p = profMap[uid] || {};
        const s = statsMap[uid] || { user_id: uid, week_key: curWeek };
        return Object.assign({}, s, {
          user_id: uid,
          username: p.username || '',
          display_name: p.display_name || p.username || 'Bạn',
          equipped_car: s.equipped_car || 'car-red',
          equipped_avatar: s.equipped_avatar || p.avatar_id || 'avatar-rookie'
        });
      });
      return {
        myUserId: auth.userId,
        roomId: rid,
        rows,
        duels: duelRes.data || [],
        awards: awardRes.data || [],
        curWeek
      };
    } catch (_) {
      return null;
    }
  }

  /* ==================== NGHIỆP VỤ: GHI ĐỀ, BOSS, ĐỐI KHÁNG, KHOE, CÚP TUẦN ==================== */
  async function checkTeamBossAndAwards(roomId) {
    const auth = readAuthSession();
    const r = rules();
    if (!auth || !r || !roomId || !isChatEnabled()) return;
    const bundle = await fetchRoomBundle(roomId);
    if (!bundle) return;

    const boss = r.computeTeamBoss(bundle.rows, bundle.curWeek);
    if (boss.defeated && !bundle.awards.some(a => a.week_key === bundle.curWeek && a.award === 'team_boss')) {
      const awardRow = {
        room_id: roomId,
        week_key: bundle.curWeek,
        award: 'team_boss',
        user_id: null,
        meta: { label: 'Hạ Boss Đồng Đội Tuần', value: boss.totalDamage, winner_names: boss.contributions.map(c => c.display_name) },
        created_at: new Date().toISOString()
      };
      const inserted = await saveWeeklyAward(awardRow);
      if (inserted) {
        rememberTrophy({ week_key: bundle.curWeek, award: 'team_boss', label: 'Hạ Boss Đồng Đội Tuần', value: boss.totalDamage, wonByMe: true });
        await sendRoomCard(roomId, auth.userId, 'award', `🎉 Cả phòng đã hạ gục Boss Đồng Đội tuần ${bundle.curWeek}!`, {
          award: 'team_boss',
          week_key: bundle.curWeek,
          label: 'Hạ Boss Đồng Đội Tuần',
          img: 'assets/v4/monsters/dragon-defeat.png'
        });
      }
    }
    await checkAndClosePreviousWeek(bundle);
  }

  function rememberTrophy(t) {
    const hs = hubState();
    if (!Array.isArray(hs.trophies)) hs.trophies = [];
    if (hs.trophies.some(x => x.week_key === t.week_key && x.award === t.award)) return;
    hs.trophies.unshift(t);
    hs.trophies = hs.trophies.slice(0, 24);
    saveHub();
  }

  async function saveWeeklyAward(row) {
    if (isMockMode()) {
      const db = loadMockDb();
      if (db.awards.some(a => a.room_id === row.room_id && a.week_key === row.week_key && a.award === row.award)) return false;
      db.awards.push(row);
      saveMockDb(db);
      broadcastMock({ type: 'award', row });
      notifyMockSubscribers();
      return true;
    }
    const sb = sbClient();
    if (!sb || !navigator.onLine || tablesUnavailable) return false;
    try {
      const { error } = await sb.from('chat_weekly_awards').insert(row);
      return !error;
    } catch (_) {
      return false;
    }
  }

  function syncLocalTrophiesFromBundle(bundle) {
    const auth = readAuthSession();
    if (!auth || !bundle || !Array.isArray(bundle.awards)) return;
    bundle.awards.forEach(a => {
      const m = a.meta && typeof a.meta === 'object' ? a.meta : {};
      const ids = Array.isArray(m.winner_ids) ? m.winner_ids : [];
      const isMine = a.award === 'team_boss' || a.user_id === auth.userId || ids.includes(auth.userId);
      if (isMine) {
        rememberTrophy({
          week_key: a.week_key,
          award: a.award,
          label: m.label || a.award,
          value: m.value,
          wonByMe: true,
          winner_names: Array.isArray(m.winner_names) ? m.winner_names : []
        });
      }
    });
  }

  async function syncAfterLogin(roomId) {
    const auth = readAuthSession();
    if (!auth || !isChatEnabled()) return false;
    const rid = await getRoomIdForAction(roomId || '');
    if (rid) {
      const bundle = await fetchRoomBundle(rid, { skipMySync: true });
      if (bundle) {
        await checkAndClosePreviousWeek(bundle);
        syncLocalTrophiesFromBundle(bundle);
      }
    }
    return syncMyStatsNow();
  }

  async function checkAndClosePreviousWeek(bundle) {
    const r = rules();
    const auth = readAuthSession();
    if (!r || !auth || !bundle || !bundle.roomId) return [];
    const prevWeek = r.getPrevVnWeekKey(bundle.curWeek);
    const hasPrevRows = bundle.rows.some(row => String(row.week_key) === prevWeek);
    if (!hasPrevRows) return [];

    const awards = r.computeWeeklyAwards(bundle.rows, prevWeek);
    const created = [];
    for (const aw of awards) {
      if (bundle.awards.some(a => a.week_key === prevWeek && a.award === aw.award)) continue;
      const row = {
        room_id: bundle.roomId,
        week_key: prevWeek,
        award: aw.award,
        user_id: aw.user_id,
        meta: { label: aw.label, value: aw.value, winner_ids: aw.winner_ids, winner_names: aw.winner_names },
        created_at: new Date().toISOString()
      };
      const ok = await saveWeeklyAward(row);
      if (ok) {
        created.push(row);
        if (aw.winner_ids.includes(auth.userId)) {
          rememberTrophy({ week_key: prevWeek, award: aw.award, label: aw.label, value: aw.value, wonByMe: true, winner_names: aw.winner_names });
        }
        await sendRoomCard(bundle.roomId, auth.userId, 'award', `🏆 Cúp tuần ${prevWeek}: ${aw.label} — ${aw.winner_names.join(' & ')}!`, {
          award: aw.award,
          week_key: prevWeek,
          label: aw.label,
          winner_names: aw.winner_names,
          img: 'assets/v4/badges/rank-5.png'
        });
      }
    }
    return created;
  }

  async function recordExamActivity({ examId, baseCoins, score10, nowMs }) {
    const r = rules();
    if (!r) return null;
    const hs = hubState();
    const res = r.computeExamRaceAward({
      stats: getWeeklyStats(nowMs),
      examId,
      baseCoins,
      score10,
      nowMs
    });
    hs.weeklyStats = res.stats;
    saveHub();
    scheduleSync();

    const roomId = await getRoomIdForAction('');
    if (roomId && isChatEnabled()) {
      await syncMyStatsNow();
      await checkTeamBossAndAwards(roomId);
    }
    return res;
  }

  async function recordDuelOutcome({ duel, ghost, examLabel, myScore, myMaxScore, mySec }) {
    const auth = readAuthSession();
    const r = rules();
    const d = duel || ghost;
    const roomId = d && (d.roomId || d.room);
    const challengerId = d && (d.challengerId || d.from);
    if (!auth || !r || !d || !roomId || !challengerId || !isChatEnabled()) return null;
    if (challengerId === auth.userId) return null;
    const duelKey = String(d.duelKey || d.dk || `${d.subj}-${d.examId}-${d.score}-${d.sec}`).slice(0, 120);
    const winnerId = r.evaluateDuelWinner(challengerId, auth.userId, d.score, d.maxScore, d.sec, myScore, myMaxScore, mySec);
    const row = {
      room_id: String(roomId),
      duel_key: duelKey,
      challenger_id: String(challengerId),
      opponent_id: auth.userId,
      subject: String(d.subj),
      exam_label: String(examLabel || ('Đề ' + d.examId)).slice(0, 60),
      challenger_score: Number(d.score) || 0,
      opponent_score: Number(myScore) || 0,
      challenger_time_s: Math.max(0, Math.round(Number(d.sec) || 0)),
      opponent_time_s: Math.max(0, Math.round(Number(mySec) || 0)),
      winner_id: winnerId,
      created_at: new Date().toISOString()
    };

    let inserted = false;
    if (isMockMode()) {
      const db = loadMockDb();
      if (!db.duels.some(x => x.room_id === row.room_id && x.duel_key === row.duel_key)) {
        db.duels.unshift(row);
        saveMockDb(db);
        broadcastMock({ type: 'duel', row });
        notifyMockSubscribers();
        inserted = true;
      }
    } else {
      const sb = sbClient();
      if (sb && navigator.onLine && !tablesUnavailable) {
        try {
          const { error } = await sb.from('chat_duel_results').insert(row);
          inserted = !error;
        } catch (_) { inserted = false; }
      }
    }

    if (inserted) {
      let myName = 'Bạn';
      if (isMockMode()) {
        const p = loadMockDb().profiles[auth.userId];
        if (p) myName = p.display_name;
      } else {
        const hsName = (hubState().studentName || '').trim().split(/\s+/).pop();
        if (hsName) myName = hsName;
      }
      const fmtPair = Number(myMaxScore) === 10
        ? `${String(myScore).replace('.', ',')}đ vs ${String(d.score).replace('.', ',')}đ`
        : `${myScore}/${myMaxScore} vs ${d.score}/${d.maxScore}`;
      const statusTxt = winnerId === auth.userId
        ? `${myName} vừa thắng kèo ${row.exam_label}: ${fmtPair}! 🏆`
        : winnerId === null
          ? `${myName} vừa hòa kèo ${row.exam_label}: ${fmtPair}! 🤝`
          : `${myName} vừa trả kèo ${row.exam_label}: ${fmtPair}!`;
      await sendRoomCard(row.room_id, auth.userId, 'duel_result', statusTxt, {
        duel_key: row.duel_key,
        winner_id: winnerId,
        challenger_name: d.nick,
        opponent_name: myName,
        exam_label: row.exam_label
      });
    }
    return { inserted, row };
  }

  function createBragButton(opts, compact) {
    if (!opts || !opts.key || !isChatEnabled()) return null;
    if (!readAuthSession()) return null;
    const hs = hubState();
    const already = hs.braggedKeys && hs.braggedKeys[opts.key];
    const btn = el('button', {
      type: 'button',
      className: 'lb-brag-btn' + (compact ? ' sm' : ''),
      text: already ? '✅ Đã khoe' : (compact ? '📢 Khoe' : '📢 Khoe vào chat')
    });
    if (already) btn.disabled = true;

    btn.addEventListener('click', async () => {
      const cur = hubState();
      if (!isChatEnabled()) {
        toast('🔒 Bố mẹ đang tạm khóa chat.');
        return;
      }
      cur.braggedKeys = cur.braggedKeys || {};
      if (cur.braggedKeys[opts.key]) {
        btn.disabled = true;
        btn.textContent = compact ? '✅ Đã khoe' : '✅ Đã khoe vào chat';
        toast('Thành tích này bạn vừa khoe rồi!');
        return;
      }
      const waitMs = (rules() ? rules().RULES.BRAG_COOLDOWN_MS : 60000) - (Date.now() - (Number(cur.lastBragAt) || 0));
      if (cur.lastBragAt && waitMs > 0) {
        toast(`⏳ Chờ ${Math.ceil(waitMs / 1000)} giây nữa mới khoe tiếp nhé!`);
        return;
      }
      const auth = readAuthSession();
      const roomId = await getRoomIdForAction('');
      if (!auth || !roomId) {
        toast('Vào 💬 Chat đăng nhập trước rồi mới khoe được nhé!');
        return;
      }
      btn.disabled = true;
      const resolvedImg = opts.img || (opts.carId ? carImg(opts.carId) : (opts.avatarId ? avatarImg(opts.avatarId) : ''));
      const msgText = `${opts.title || 'Vừa lập thành tích mới!'} ${opts.subtitle || ''}`.trim();
      const ok = await sendRoomCard(roomId, auth.userId, 'brag', msgText, {
        key: opts.key,
        title: opts.title || '',
        subtitle: opts.subtitle || '',
        badge: opts.badge || '',
        img: resolvedImg
      });
      if (ok) {
        cur.lastBragAt = Date.now();
        cur.braggedKeys[opts.key] = true;
        saveHub();
        btn.textContent = compact ? '✅ Đã khoe' : '✅ Đã khoe vào chat!';
        toast('📢 Đã khoe thành tích sang phòng chat!');
      } else {
        btn.disabled = false;
        toast('Chưa gửi được sang chat (kiểm tra mạng nhé).');
      }
    });
    return btn;
  }

  /* ==================== UI: THẺ TRANG CHỦ & MÀN ĐUA TOP ==================== */
  function buildTracksDom(rankedRows, myUserId) {
    const wrap = el('div', { className: 'lb-tracks' });
    rankedRows.forEach((p, idx) => {
      const row = el('div', {
        className: 'lb-track-row' + (p.user_id === myUserId ? ' is-me' : '') + (idx === 0 ? ' is-leader' : ''),
        'data-user-id': p.user_id
      });
      const head = el('div', { className: 'lb-player-head' });
      const idBox = el('div', { className: 'lb-player-id' }, [
        el('span', { className: 'lb-rank-tag' + (idx === 0 ? ' top1' : ''), text: idx === 0 ? '👑 #1' : `#${idx + 1}` }),
        el('img', { className: 'lb-av-mini', src: avatarImg(p.equipped_avatar), alt: '' }),
        el('span', { className: 'lb-player-name', text: p.display_name + (p.user_id === myUserId ? ' (Bạn)' : '') })
      ]);
      const metrics = el('div', { className: 'lb-player-metrics' }, [
        el('span', { className: 'lb-pill green', text: `${p.weekly_exams}/${p.weekly_goal} đề (${p.goalPct}%)` }),
        el('span', { className: 'lb-pill gold', text: `${p.weekly_race_coins} Xu đua` }),
        el('span', { className: 'lb-pill', text: `Cao nhất ${String(p.weekly_best_score).replace('.', ',')}đ` })
      ]);
      head.append(idBox, metrics);

      const lane = el('div', { className: 'lb-lane' });
      const fill = el('div', { className: 'lb-lane-fill', style: `width:${p.goalPct}%` });
      const car = el('img', {
        className: 'lb-car-sprite',
        src: carImg(p.equipped_car),
        alt: p.display_name,
        style: `left:calc(${Math.min(84, Math.max(2, Math.round(p.goalPct * 0.84)))}%)`
      });
      const finish = el('span', { className: 'lb-lane-finish', text: '🏁' });
      lane.append(fill, car, finish);

      row.append(head, lane);
      wrap.append(row);
    });
    return wrap;
  }

  function buildBossBarDom(boss) {
    const box = el('div', { className: 'lb-boss-mini' });
    box.append(el('img', {
      src: boss.defeated ? 'assets/v4/monsters/dragon-defeat.png' : 'assets/v4/monsters/dragon-healthy.png',
      alt: 'Boss Tuần'
    }));
    const barWrap = el('div', { className: 'lb-boss-bar-wrap' });
    barWrap.append(
      el('div', { className: 'lb-boss-bar-top' }, [
        el('span', { text: boss.defeated ? '💥 Đã hạ Boss Đồng Đội Tuần!' : '🐉 Boss Đồng Đội Tuần' }),
        el('span', { text: `HP ${boss.remainingHp}/${boss.maxHp}` })
      ]),
      el('div', { className: 'lb-boss-track' }, [
        el('div', { className: 'lb-boss-fill', style: `width:${boss.hpPct}%` })
      ])
    );
    box.append(barWrap);
    return box;
  }

  async function renderHomeRaceCard(containerEl) {
    if (!containerEl) return;
    if (!isChatEnabled()) {
      containerEl.hidden = true;
      containerEl.replaceChildren();
      return;
    }
    containerEl.hidden = false;
    const auth = readAuthSession();
    const r = rules();
    const chatUrl = isMockMode() ? 'chat.html?chat_mock=1#race' : 'chat.html#race';
    const loginUrl = isMockMode() ? 'chat.html?chat_mock=1' : 'chat.html';

    if (!auth) {
      containerEl.replaceChildren(
        el('div', { className: 'lb-card-head' }, [
          el('h2', { className: 'lb-card-title', text: '🏁 Đường đua Tuần này' })
        ]),
        el('div', { className: 'lb-invite-row' }, [
          el('span', { text: 'Đăng nhập 💬 Chat để đua Siêu Xe 3D và đánh Boss Tuần cùng bạn bè!' }),
          el('a', { className: 'pill-btn chat-pill', href: loginUrl, text: '💬 Mở Chat để Đua Top →' })
        ])
      );
      return;
    }

    const bundle = await fetchRoomBundle('');
    const curWeek = r ? r.getVnWeekKey() : '2026-W51';
    const rawRows = (bundle && bundle.rows && bundle.rows.length)
      ? bundle.rows
      : [Object.assign(buildMyStatPayload(auth.userId), { display_name: 'Bạn' })];
    const ranked = r ? r.rankPlayers(rawRows, curWeek) : [];
    const boss = r ? r.computeTeamBoss(rawRows, curWeek) : { maxHp: 300, remainingHp: 300, hpPct: 100, defeated: false };
    const hint = r ? r.getRaceHint(ranked, auth.userId) : '';

    containerEl.replaceChildren(
      el('div', { className: 'lb-card-head' }, [
        el('h2', { className: 'lb-card-title', text: `🏁 Đường đua Tuần này (${curWeek})` }),
        el('span', { className: 'lb-hint-pill', text: hint })
      ]),
      buildTracksDom(ranked, auth.userId),
      buildBossBarDom(boss),
      el('div', { className: 'lb-card-head' }, [
        el('span', { style: 'font-size:0.84rem;font-weight:700;color:#4E6A85;', text: `Hôm nay còn nhận tối đa ${r ? r.getRemainingDailyCap(getWeeklyStats()) : 100}/100 Xu đua` }),
        el('a', { className: 'link-btn', href: chatUrl, text: '🏆 Xem Đua Top chi tiết →' })
      ])
    );
  }

  function renderHeadToHeadBlock(bundle, ranked) {
    const block = el('section', { className: 'lb-block' });
    block.append(el('h3', { text: '⚔️ Tỉ số Đối kháng Đấu Bóng Ma' }));
    const duels = (bundle && bundle.duels) || [];
    const nameMap = {};
    ranked.forEach(p => { nameMap[p.user_id] = p.display_name; });

    if (ranked.length >= 2) {
      const a = ranked.find(p => p.user_id === bundle.myUserId) || ranked[0];
      const b = ranked.find(p => p.user_id !== a.user_id) || ranked[1];
      let aWins = 0, bWins = 0, draws = 0;
      duels.forEach(d => {
        if (d.winner_id === a.user_id) aWins++;
        else if (d.winner_id === b.user_id) bWins++;
        else draws++;
      });
      block.append(el('div', {
        className: 'lb-h2h-score',
        text: `${a.display_name} ${aWins} – ${bWins} ${b.display_name}` + (draws ? ` (Hòa ${draws})` : '')
      }));
    }

    if (!duels.length) {
      block.append(el('p', { className: 'chat-empty', text: 'Chưa có trận Đấu Bóng Ma nào. Gửi thẻ kèo trong tab Tin nhắn để thi nhé!' }));
      return block;
    }

    const list = el('div', { className: 'lb-duel-list' });
    duels.slice(0, 5).forEach(d => {
      const wName = d.winner_id ? (nameMap[d.winner_id] || 'Bạn') : '';
      const txt = `${d.exam_label}: ${nameMap[d.opponent_id] || 'Bạn'} ${d.opponent_score}đ vs ${nameMap[d.challenger_id] || 'Bạn'} ${d.challenger_score}đ — ${wName ? '🏆 ' + wName + ' thắng' : '🤝 Hòa'}`;
      list.append(el('div', { className: 'lb-match-row', text: txt }));
    });
    block.append(list);
    return block;
  }

  function renderTrophyAndProfileBlock(bundle) {
    const hs = hubState();
    const block = el('section', { className: 'lb-block' });
    const head = el('div', { className: 'lb-card-head' }, [
      el('h3', { text: '🏆 Tủ Cúp & Tổng Thành Tích' })
    ]);
    const goalBtn = el('button', { type: 'button', id: 'lb-goal-settings-btn', className: 'chat-btn ghost sm', text: '🎯 Mục tiêu tuần' });
    goalBtn.addEventListener('click', () => {
      const h = hub();
      if (h && typeof h.askParentMathGate === 'function') {
        h.askParentMathGate('Bố mẹ chỉnh mục tiêu tuần', 'Cài đặt số đề và quà khích lệ cho bé.', openGoalSettingsModal);
      } else {
        openGoalSettingsModal();
      }
    });
    head.append(goalBtn);
    block.append(head);

    if (hs.weeklyRewardNote) {
      block.append(el('div', { className: 'lb-reward-banner', text: `🎁 Quà thật cho cúp tuần (cục bộ): ${hs.weeklyRewardNote}` }));
    }

    const rankInfo = hub() && hub().getRankInfo ? hub().getRankInfo() : { current: { badge: '🌱', name: 'Tân Binh' } };
    block.append(el('div', { className: 'lb-summary-pills' }, [
      el('span', { className: 'lb-pill gold', text: `🪙 Tổng Xu: ${hs.lifetimeCoins || 0}` }),
      el('span', { className: 'lb-pill', text: `🔥 Chuỗi: ${(hs.streak && hs.streak.count) || 0} ngày` }),
      el('span', { className: 'lb-pill green', text: `🐉 Boss hạ: ${hs.bossesDefeated || 0}` }),
      el('span', { className: 'lb-pill', text: `${rankInfo.current.badge} ${rankInfo.current.name}` })
    ]));

    const combined = [];
    const seen = new Set();
    ((bundle && bundle.awards) || []).forEach(a => {
      const k = `${a.week_key}:${a.award}`;
      if (seen.has(k)) return;
      seen.add(k);
      const m = a.meta && typeof a.meta === 'object' ? a.meta : {};
      combined.push({
        week_key: a.week_key,
        award: a.award,
        label: m.label || a.award,
        winners: Array.isArray(m.winner_names) ? m.winner_names.join(' & ') : ''
      });
    });
    (hs.trophies || []).forEach(t => {
      const k = `${t.week_key}:${t.award}`;
      if (seen.has(k)) return;
      seen.add(k);
      combined.push({
        week_key: t.week_key,
        award: t.award,
        label: t.label || t.award,
        winners: Array.isArray(t.winner_names) ? t.winner_names.join(' & ') : ''
      });
    });

    if (!combined.length) {
      block.append(el('p', { className: 'chat-empty', text: 'Chưa có cúp tuần nào. Hoàn thành mục tiêu tuần và hạ Boss Đồng Đội để nhận cúp nhé!' }));
    } else {
      const grid = el('div', { className: 'lb-trophy-grid' });
      combined.forEach(t => {
        grid.append(el('div', { className: 'lb-trophy-card' }, [
          el('strong', { text: `🏆 ${t.label}` }),
          el('span', { text: `Tuần ${t.week_key}${t.winners ? ' · ' + t.winners : ''}` })
        ]));
      });
      block.append(grid);
    }
    return block;
  }

  async function renderLeaderboardView(containerEl, roomId) {
    if (!containerEl) return;
    if (!isChatEnabled()) {
      containerEl.replaceChildren(el('p', { className: 'chat-empty', text: '🔒 Bố mẹ đang tạm khóa chat và Đua Top.' }));
      return;
    }
    const auth = readAuthSession();
    const r = rules();
    if (!auth) {
      containerEl.replaceChildren(el('p', { className: 'chat-empty', text: 'Hãy đăng nhập chat trước để xem bảng Đua Top nhé!' }));
      return;
    }

    containerEl.replaceChildren(el('p', { className: 'chat-empty', text: '⏳ Đang tải Đấu Trường Đua Top...' }));
    const bundle = await fetchRoomBundle(roomId || '');
    const curWeek = (bundle && bundle.curWeek) || (r ? r.getVnWeekKey() : '2026-W51');
    const rawRows = (bundle && bundle.rows && bundle.rows.length)
      ? bundle.rows
      : [Object.assign(buildMyStatPayload(auth.userId), { display_name: 'Bạn' })];

    if (bundle) {
      await checkAndClosePreviousWeek(bundle);
      syncLocalTrophiesFromBundle(bundle);
    }

    const ranked = r ? r.rankPlayers(rawRows, curWeek) : [];
    const boss = r ? r.computeTeamBoss(rawRows, curWeek) : { maxHp: 300, totalDamage: 0, remainingHp: 300, hpPct: 100, defeated: false, contributions: [] };
    const hint = r ? r.getRaceHint(ranked, auth.userId) : '';
    const remCap = r ? r.getRemainingDailyCap(getWeeklyStats()) : 100;

    // Khối 1: Đường đua Tuần
    const b1 = el('section', { className: 'lb-block' });
    b1.append(
      el('div', { className: 'lb-card-head' }, [
        el('h3', { text: `🏁 1. Đường đua Tuần (${curWeek})` }),
        el('span', { className: 'lb-hint-pill', text: hint })
      ]),
      el('div', { className: 'lb-summary-pills' }, [
        el('span', { className: 'lb-pill gold', text: `Còn nhận tối đa ${remCap}/${r ? r.RULES.DAILY_RACE_CAP : 100} Xu đua hôm nay` }),
        el('span', { className: 'lb-pill', text: 'Lần đầu 100% · Lần 2: 30% · Lần 3+: 0%' })
      ]),
      buildTracksDom(ranked, auth.userId)
    );

    // Khối 2: Boss Đồng Đội Tuần
    const b2 = el('section', { className: 'lb-block' });
    b2.append(
      el('h3', { text: '🐉 2. Boss Đồng Đội Tuần' }),
      buildBossBarDom(boss),
      el('div', { className: 'lb-summary-pills' }, boss.contributions.map(c =>
        el('span', { className: 'lb-pill', text: `${c.display_name}: ${c.damage} sát thương` })
      ))
    );

    // Khối 3 & 4
    const b3 = renderHeadToHeadBlock(bundle || { myUserId: auth.userId, duels: [] }, ranked);
    const b4 = renderTrophyAndProfileBlock(bundle);

    containerEl.replaceChildren(b1, b2, b3, b4);
  }

  function openGoalSettingsModal(onSaved) {
    document.getElementById('lb-goal-modal')?.remove();
    const st = getWeeklyStats();
    const hs = hubState();
    const bd = el('div', { id: 'lb-goal-modal', className: 'hub-v3-backdrop', role: 'dialog', 'aria-modal': 'true' });
    const card = el('div', { className: 'hub-v3-dialog', style: 'max-width:440px;' });

    const head = el('div', { className: 'hub-v3-dialog-head' }, [el('h2', { text: '🎯 Mục tiêu tuần & Quà khích lệ' })]);
    const closeBtn = el('button', { type: 'button', className: 'hub-v3-close', text: 'Đóng' });
    closeBtn.addEventListener('click', () => bd.remove());
    head.append(closeBtn);

    const lblGoal = el('label', { className: 'chat-field' }, [
      el('span', { text: 'Mục tiêu số đề khác nhau mỗi tuần (1–20):' })
    ]);
    const goalInput = el('input', { type: 'number', id: 'lb-goal-input', min: '1', max: '20', value: String(st.goal || 5) });
    lblGoal.append(goalInput);

    const lblNote = el('label', { className: 'chat-field' }, [
      el('span', { text: 'Quà thật cho cúp tuần (chỉ lưu trên máy này):' })
    ]);
    const noteInput = el('input', { type: 'text', id: 'lb-reward-note-input', maxlength: '80', value: hs.weeklyRewardNote || '', placeholder: 'VD: Đạt cúp tuần được đi ăn kem cuối tuần' });
    lblNote.append(noteInput);

    const saveBtn = el('button', { type: 'button', id: 'lb-goal-save-btn', className: 'hub-v3-btn green', text: '✅ Lưu mục tiêu' });
    saveBtn.addEventListener('click', () => {
      const g = rules() ? rules().clampGoal(goalInput.value) : Math.max(1, Math.min(20, Number(goalInput.value) || 5));
      hs.weeklyGoal = g;
      hs.weeklyStats = getWeeklyStats();
      hs.weeklyStats.goal = g;
      hs.weeklyRewardNote = String(noteInput.value || '').trim().slice(0, 80);
      saveHub();
      scheduleSync();
      bd.remove();
      toast('🎯 Đã lưu mục tiêu tuần!');
      if (typeof onSaved === 'function') onSaved();
    });

    card.append(head, lblGoal, lblNote, saveBtn);
    bd.append(card);
    bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
    document.body.append(bd);
  }

  function subscribeLeaderboard(cb) {
    if (typeof cb === 'function') mockSubscribers.add(cb);
    if (isMockMode() || tablesUnavailable || !navigator.onLine) {
      return () => mockSubscribers.delete(cb);
    }
    const sb = sbClient();
    const auth = readAuthSession();
    if (!sb || !auth) return () => mockSubscribers.delete(cb);
    if (!lbChannel) {
      try {
        lbChannel = sb.channel('phong-lb-' + Math.random().toString(36).slice(2, 7))
          .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_player_stats' }, notifyMockSubscribers)
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_duel_results' }, notifyMockSubscribers)
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_weekly_awards' }, notifyMockSubscribers)
          .subscribe();
      } catch (_) {}
    }
    return () => {
      mockSubscribers.delete(cb);
      if (!mockSubscribers.size && lbChannel && sb) {
        try { sb.removeChannel(lbChannel); } catch (_) {}
        lbChannel = null;
      }
    };
  }

  /* ==================== API KIỂM THỬ CỤC BỘ (?chat_mock=1) ==================== */
  const debugApi = CFG.DEMO_MODE ? {
    resetMock: () => {
      sessionStorage.removeItem(MOCK_LB_STORAGE);
      return loadMockDb();
    },
    getMockDb: loadMockDb,
    setPeerRow: (userId, patch) => {
      const db = loadMockDb();
      db.stats[userId] = Object.assign({}, db.stats[userId] || { user_id: userId }, patch);
      saveMockDb(db);
      broadcastMock({ type: 'stat', row: db.stats[userId] });
      notifyMockSubscribers();
      return db.stats[userId];
    },
    resetBragCooldown: () => {
      const hs = hubState();
      hs.lastBragAt = 0;
      hs.braggedKeys = {};
      saveHub();
    },
    forceClosePrevWeek: (roomId) => fetchRoomBundle(roomId || 'room-phong-ban1', { skipMySync: true }).then(b => checkAndClosePreviousWeek(b).then(res => { syncLocalTrophiesFromBundle(b); return res; })),
    setActiveSubject: s => { activeSubj = s; }
  } : undefined;

  window.Leaderboard = {
    getWeeklyStats,
    recordExamActivity,
    recordDuelOutcome,
    syncMyStatsNow,
    syncAfterLogin,
    scheduleSync,
    createBragButton,
    renderHomeRaceCard,
    renderLeaderboardView,
    openGoalSettingsModal,
    subscribeLeaderboard,
    checkAndClosePreviousWeek,
    fetchRoomBundle,
    debug: debugApi
  };
})();
