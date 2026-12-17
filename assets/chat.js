/* Chat 1-1 kiểu Zalo mini (V4.2.0) — Supabase Auth + Postgres + Realtime + RLS.
 * Toàn bộ nội dung tin nhắn dựng bằng createElement/textContent (không innerHTML dữ liệu người dùng).
 * Khóa trên máy: chỉ phiên đăng nhập 'phong_lop3_chat_auth_v1'; cài đặt bố mẹ nằm trong hub_v2_state. */
(function () {
  'use strict';

  const CFG = window.PHONG_CHAT_CONFIG || {};
  const AUTH_KEY = CFG.AUTH_STORAGE_KEY || 'phong_lop3_chat_auth_v1';
  const DOMAIN = CFG.EMAIL_DOMAIN || 'lop3.local';
  const MAX_LEN = Number(CFG.MAX_LEN) || 200;
  const COOLDOWN_MS = Number(CFG.COOLDOWN_MS) || 3000;
  const HISTORY_LIMIT = Number(CFG.HISTORY_LIMIT) || 60;
  const STICKERS = Array.isArray(CFG.STICKERS) ? CFG.STICKERS : [];
  const QUICK = Array.isArray(CFG.QUICK_REPLIES) ? CFG.QUICK_REPLIES : [];
  const DUEL_CODE_RX = /^[A-Za-z0-9+\-$]{8,900}$/;

  const AVATARS = {
    'avatar-rookie': 'assets/v3/img/avatar-rookie.webp',
    'avatar-hero': 'assets/v3/img/avatar-hero.webp',
    'avatar-astro': 'assets/v3/img/avatar-astro.webp',
    'avatar-dragon': 'assets/v3/img/avatar-dragon.webp',
    'avatar-mecha': 'assets/v3/img/avatar-mecha.webp'
  };
  const GROUP_AVATAR = 'assets/v3/img/logo-3a2.webp';

  const $ = id => document.getElementById(id);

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

  /* ==================== TIỆN ÍCH ==================== */
  function normalizeNick(raw) {
    return String(raw || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[^a-z0-9._-]/g, '')
      .slice(0, 24);
  }

  function nickToEmail(nick) {
    return `${normalizeNick(nick)}@${DOMAIN}`;
  }

  function escapeRx(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  const BAD_RX = (() => {
    const words = (Array.isArray(CFG.BAD_WORDS) ? CFG.BAD_WORDS : [])
      .map(w => String(w || '').normalize('NFC').trim().toLowerCase())
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
      .map(w => escapeRx(w).replace(/\s+/g, '\\s+'));
    if (!words.length) return null;
    try {
      return new RegExp(`(?<![\\p{L}\\p{N}])(?:${words.join('|')})(?![\\p{L}\\p{N}])`, 'giu');
    } catch (_) {
      return null;
    }
  })();

  function filterBad(text) {
    const t = String(text || '').normalize('NFC');
    return BAD_RX ? t.replace(BAD_RX, '***') : t;
  }

  function cleanText(raw) {
    const t = String(raw || '')
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_LEN);
    return filterBad(t);
  }

  function safeAvatar(id) {
    return AVATARS[id] || AVATARS['avatar-rookie'];
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function fmtTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function dayKey(iso) {
    const d = new Date(iso);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function dayLabel(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const today = dayKey(new Date().toISOString());
    const yest = dayKey(new Date(Date.now() - 86400000).toISOString());
    const k = dayKey(iso);
    if (k === today) return 'Hôm nay';
    if (k === yest) return 'Hôm qua';
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
  }

  function fmtDuration(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
  }

  function mapProfile(p) {
    return {
      id: String(p.id),
      username: String(p.username || ''),
      displayName: String(p.display_name || p.username || 'Bạn'),
      avatarId: String(p.avatar_id || 'avatar-rookie'),
      role: p.role === 'parent' ? 'parent' : 'kid'
    };
  }

  function friendlyError(err) {
    const msg = String((err && (err.message || err.error_description)) || err || '');
    if (/invalid login|invalid_credentials|invalid grant/i.test(msg)) return 'Sai tên nick hoặc mật khẩu rồi. Thử lại nhé!';
    if (/fetch|network|failed to|load failed/i.test(msg)) return 'Không kết nối được máy chủ chat. Kiểm tra mạng nhé.';
    if (/spam/i.test(msg)) return 'Gửi chậm lại chút nhé (chống spam).';
    if (/row-level security|permission|not allowed|42501/i.test(msg)) return 'Tài khoản này chưa được phép làm việc đó.';
    return 'Có lỗi nhỏ, thử lại sau nhé.';
  }

  /* ==================== HUB (cài đặt bố mẹ, kèo, chấm đỏ) ==================== */
  function hub() {
    return window.HubV2 || null;
  }

  function hubState() {
    const h = hub();
    return h && typeof h.getState === 'function' ? h.getState() : {};
  }

  function chatEnabled() {
    return hubState().chatEnabled !== false;
  }

  function quickOnly() {
    return hubState().chatQuickOnly === true;
  }

  function saveHub(patch) {
    const h = hub();
    if (!h) return;
    Object.assign(h.getState(), patch);
    h.saveState();
  }

  function toast(msg) {
    const h = hub();
    if (h && typeof h.showToast === 'function') h.showToast(msg);
  }

  function sfx(name) {
    try {
      if (window.Sfx && typeof window.Sfx[name] === 'function') window.Sfx[name]();
    } catch (_) {}
  }

  /* ==================== TRANSPORT: SUPABASE ==================== */
  function createSupabaseTransport() {
    const client = typeof window.getPhongSupabaseClient === 'function'
      ? window.getPhongSupabaseClient()
      : window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, {
          auth: {
            storageKey: AUTH_KEY,
            storage: window.localStorage,
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: false
          },
          realtime: { params: { eventsPerSecond: 5 } }
        });
    let channel = null;

    const mapMsg = r => ({
      id: String(r.id),
      roomId: String(r.room_id),
      senderId: String(r.sender_id),
      msgType: r.msg_type,
      content: String(r.content || ''),
      meta: r.meta && typeof r.meta === 'object' ? r.meta : {},
      createdAt: r.created_at
    });

    const must = res => {
      if (res.error) throw res.error;
      return res.data;
    };

    return {
      mode: 'supabase',
      async getSession() {
        const { data } = await client.auth.getSession();
        const s = data && data.session;
        return s ? { userId: s.user.id, email: s.user.email } : null;
      },
      async signIn(email, password) {
        const data = must(await client.auth.signInWithPassword({ email, password }));
        return { userId: data.user.id, email: data.user.email };
      },
      async signOut() {
        if (channel) {
          try { await client.removeChannel(channel); } catch (_) {}
          channel = null;
        }
        try { await client.auth.signOut({ scope: 'local' }); } catch (_) {}
        try { localStorage.removeItem(AUTH_KEY); } catch (_) {}
      },
      async loadProfile(userId) {
        const data = must(await client.from('chat_profiles')
          .select('id,username,display_name,avatar_id,role').eq('id', userId).maybeSingle());
        return data ? mapProfile(data) : null;
      },
      async loadRooms(userId) {
        const mine = must(await client.from('chat_room_members').select('room_id,last_read_at').eq('user_id', userId)) || [];
        if (!mine.length) return [];
        const ids = mine.map(m => m.room_id);
        const [roomsRes, membersRes, unreadRes] = await Promise.all([
          client.from('chat_rooms').select('id,type,title').in('id', ids),
          client.from('chat_room_members').select('room_id,user_id').in('room_id', ids),
          client.rpc('chat_unread_counts')
        ]);
        const rooms = must(roomsRes) || [];
        const members = must(membersRes) || [];
        const userIds = Array.from(new Set(members.map(m => m.user_id)));
        const profs = must(await client.from('chat_profiles')
          .select('id,username,display_name,avatar_id,role').in('id', userIds)) || [];
        const profMap = {};
        profs.forEach(p => { profMap[p.id] = mapProfile(p); });
        const unreadMap = {};
        (unreadRes && Array.isArray(unreadRes.data) ? unreadRes.data : []).forEach(r => { unreadMap[r.room_id] = Number(r.unread) || 0; });
        const lastList = await Promise.all(rooms.map(r => client.from('chat_messages')
          .select('*').eq('room_id', r.id).order('id', { ascending: false }).limit(1)));
        return rooms.map((r, i) => {
          const last = lastList[i] && Array.isArray(lastList[i].data) && lastList[i].data[0];
          return {
            id: String(r.id),
            type: r.type === 'group' ? 'group' : 'direct',
            title: String(r.title || ''),
            members: members.filter(m => m.room_id === r.id).map(m => profMap[m.user_id]).filter(Boolean),
            lastMessage: last ? mapMsg(last) : null,
            unread: unreadMap[r.id] || 0
          };
        });
      },
      async loadMessages(roomId, limit) {
        const data = must(await client.from('chat_messages').select('*')
          .eq('room_id', roomId).order('id', { ascending: false }).limit(limit)) || [];
        return data.map(mapMsg).reverse();
      },
      async sendMessage(m) {
        const data = must(await client.from('chat_messages').insert({
          room_id: m.roomId,
          sender_id: m.senderId,
          msg_type: m.msgType,
          content: m.content,
          meta: m.meta
        }).select().single());
        return mapMsg(data);
      },
      async deleteMessage(id) {
        const data = must(await client.from('chat_messages').delete().eq('id', Number(id)).select('id'));
        return Array.isArray(data) && data.length > 0;
      },
      async markRead(roomId) {
        await client.rpc('chat_mark_read', { p_room: roomId });
      },
      subscribe(handlers) {
        channel = client.channel('phong-chat-' + Math.random().toString(36).slice(2, 8))
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' },
            payload => { if (payload && payload.new) handlers.onInsert(mapMsg(payload.new)); })
          .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'chat_messages' },
            payload => { if (payload && payload.old && payload.old.id !== undefined) handlers.onDelete(String(payload.old.id)); })
          .subscribe(status => handlers.onStatus(status));
        return () => {
          if (channel) {
            try { client.removeChannel(channel); } catch (_) {}
            channel = null;
          }
        };
      }
    };
  }

  /* ==================== TRANSPORT: MOCK (chỉ ?chat_mock=1, không gọi mạng) ==================== */
  function createMockTransport() {
    const USERS = [
      { id: 'u-phong', username: 'phong', password: '123456', display_name: 'Phong', avatar_id: 'avatar-rookie', role: 'kid' },
      { id: 'u-ban1', username: 'ban1', password: '654321', display_name: 'Lâm Tùng', avatar_id: 'avatar-hero', role: 'kid' },
      { id: 'u-mephong', username: 'mephong', password: '111111', display_name: 'Mẹ Phong', avatar_id: 'avatar-astro', role: 'parent' }
    ];
    const ROOMS = [
      { id: 'room-phong-ban1', type: 'direct', title: '', members: ['u-phong', 'u-ban1'] }
    ];
    const MOCK_CHAT_KEY = 'phong_mock_chat_db_v1';
    const seedAt = new Date(Date.now() - 3600 * 1000).toISOString();
    const defaultDb = () => ({
      messages: [
        { id: 'seed-1', roomId: 'room-phong-ban1', senderId: 'u-ban1', msgType: 'text', content: 'Chào Phong! Hôm nay ôn bài gì thế? 👋', meta: {}, createdAt: seedAt }
      ],
      lastRead: { 'room-phong-ban1': { 'u-phong': 0, 'u-ban1': Date.now() } }
    });
    function loadDb() {
      try {
        const raw = JSON.parse(sessionStorage.getItem(MOCK_CHAT_KEY) || 'null');
        if (raw && Array.isArray(raw.messages)) {
          return { messages: raw.messages, lastRead: raw.lastRead || { 'room-phong-ban1': { 'u-phong': 0, 'u-ban1': Date.now() } } };
        }
      } catch (_) {}
      const d = defaultDb();
      saveDb(d);
      return d;
    }
    function saveDb(d) {
      try { sessionStorage.setItem(MOCK_CHAT_KEY, JSON.stringify(d)); } catch (_) {}
    }
    function syncFromStorage() {
      const stored = loadDb();
      stored.messages.forEach(m => {
        if (!db.messages.some(x => x.id === m.id)) db.messages.push(m);
      });
      if (stored.lastRead) {
        Object.keys(stored.lastRead).forEach(rid => {
          db.lastRead[rid] = Object.assign({}, db.lastRead[rid] || {}, stored.lastRead[rid] || {});
        });
      }
    }
    const db = loadDb();
    const listeners = new Set();
    const tabId = Math.random().toString(36).slice(2);
    let me = null;
    let bc = null;

    function emit(ev) {
      listeners.forEach(h => {
        if (ev.type === 'insert') h.onInsert(ev.message);
        else if (ev.type === 'delete') h.onDelete(ev.id);
      });
    }

    function publish(ev) {
      if (bc) {
        try { bc.postMessage({ tab: tabId, ev }); } catch (_) {}
      }
      if (typeof window.__chatMockOutbox === 'function') {
        try { window.__chatMockOutbox(ev); } catch (_) {}
      }
    }

    function applyRemote(ev) {
      if (!ev || typeof ev !== 'object') return;
      if (ev.type === 'insert' && ev.message && typeof ev.message === 'object') {
        if (db.messages.some(m => m.id === ev.message.id)) return;
        db.messages.push(ev.message);
        saveDb(db);
        emit(ev);
      } else if (ev.type === 'delete') {
        const before = db.messages.length;
        db.messages = db.messages.filter(m => m.id !== String(ev.id));
        if (db.messages.length !== before) {
          saveDb(db);
          emit(ev);
        }
      }
    }

    try {
      bc = new BroadcastChannel('phong-chat-mock');
      bc.onmessage = e => { if (e.data && e.data.tab !== tabId) applyRemote(e.data.ev); };
    } catch (_) {
      bc = null;
    }
    window.__chatMockReceive = applyRemote;

    const tick = v => new Promise(resolve => setTimeout(() => resolve(v), 25));
    const isMember = (roomId, userId) => ROOMS.some(r => r.id === roomId && r.members.includes(userId));
    const lastReadOf = (roomId, userId) => (db.lastRead[roomId] && db.lastRead[roomId][userId]) || 0;

    return {
      mode: 'mock',
      async getSession() {
        let s = null;
        try { s = JSON.parse(localStorage.getItem(AUTH_KEY) || 'null'); } catch (_) { s = null; }
        if (!s || !s.user || !s.expires_at || s.expires_at * 1000 < Date.now()) return null;
        me = USERS.find(u => u.id === s.user.id) || null;
        return me ? { userId: me.id, email: s.user.email } : null;
      },
      async signIn(email, password) {
        await tick();
        const u = USERS.find(x => `${x.username}@${DOMAIN}` === email && x.password === password);
        if (!u) throw new Error('Invalid login credentials');
        me = u;
        localStorage.setItem(AUTH_KEY, JSON.stringify({
          access_token: 'mock-token-' + u.id,
          token_type: 'bearer',
          expires_in: 3600,
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          refresh_token: 'mock-refresh-' + u.id,
          user: { id: u.id, email, aud: 'authenticated', role: 'authenticated' }
        }));
        return { userId: u.id, email };
      },
      async signOut() {
        me = null;
        try { localStorage.removeItem(AUTH_KEY); } catch (_) {}
      },
      async loadProfile(userId) {
        await tick();
        const u = USERS.find(x => x.id === userId);
        return u ? mapProfile(u) : null;
      },
      async loadRooms(userId) {
        await tick();
        syncFromStorage();
        return ROOMS.filter(r => r.members.includes(userId)).map(r => {
          const msgs = db.messages.filter(m => m.roomId === r.id);
          const lr = lastReadOf(r.id, userId);
          return {
            id: r.id,
            type: r.type,
            title: r.title,
            members: r.members.map(id => mapProfile(USERS.find(u => u.id === id))),
            lastMessage: msgs.length ? msgs[msgs.length - 1] : null,
            unread: msgs.filter(m => m.senderId !== userId && new Date(m.createdAt).getTime() > lr).length
          };
        });
      },
      async loadMessages(roomId, limit) {
        await tick();
        syncFromStorage();
        if (!me || !isMember(roomId, me.id)) return [];
        return db.messages.filter(m => m.roomId === roomId).slice(-limit);
      },
      async sendMessage(m) {
        await tick();
        if (!me || !isMember(m.roomId, me.id)) throw new Error('row-level security violation');
        const msg = {
          id: 'm-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
          roomId: m.roomId,
          senderId: me.id,
          msgType: m.msgType,
          content: String(m.content || '').slice(0, 240),
          meta: m.meta || {},
          createdAt: new Date().toISOString()
        };
        db.messages.push(msg);
        saveDb(db);
        const ev = { type: 'insert', message: msg };
        setTimeout(() => emit(ev), 0);
        publish(ev);
        return msg;
      },
      async deleteMessage(id) {
        await tick();
        const msg = db.messages.find(m => m.id === String(id));
        if (!msg || !me) return false;
        if (msg.senderId !== me.id && me.role !== 'parent') return false;
        db.messages = db.messages.filter(m => m.id !== msg.id);
        saveDb(db);
        const ev = { type: 'delete', id: msg.id };
        setTimeout(() => emit(ev), 0);
        publish(ev);
        return true;
      },
      async markRead(roomId) {
        if (!me) return;
        db.lastRead[roomId] = db.lastRead[roomId] || {};
        db.lastRead[roomId][me.id] = Date.now();
        saveDb(db);
      },
      injectExternal(msg) {
        if (!msg || !msg.id) return;
        if (!db.messages.some(m => m.id === msg.id)) {
          db.messages.push(msg);
          saveDb(db);
        }
        const ev = { type: 'insert', message: msg };
        emit(ev);
        publish(ev);
      },
      subscribe(handlers) {
        listeners.add(handlers);
        setTimeout(() => handlers.onStatus('SUBSCRIBED'), 0);
        return () => listeners.delete(handlers);
      }
    };
  }

  /* ==================== TRẠNG THÁI ==================== */
  const state = {
    transport: null,
    me: null,
    rooms: [],
    activeRoomId: null,
    activeTab: 'msg',
    messages: new Map(),
    lastSentAt: 0,
    unsub: null,
    lbUnsub: null,
    parentUnlocked: false,
    started: false
  };

  /* ==================== HIỂN THỊ KHUNG ==================== */
  const VIEWS = ['chat-notice', 'chat-login', 'chat-locked', 'chat-app'];

  function showView(id) {
    VIEWS.forEach(v => {
      const node = $(v);
      if (node) node.hidden = v !== id;
    });
    const tabs = $('chat-main-tabs');
    if (tabs) tabs.hidden = id !== 'chat-app' || !chatEnabled();
    if (id !== 'chat-app') {
      document.body.classList.remove('chat-race-open');
    }
  }

  function renderRaceTab() {
    const pane = $('lb-pane');
    if (!pane) return;
    if (!chatEnabled()) {
      switchMainTab('msg');
      return;
    }
    const rid = state.activeRoomId || (state.rooms[0] && state.rooms[0].id) || '';
    if (window.Leaderboard && typeof window.Leaderboard.renderLeaderboardView === 'function') {
      window.Leaderboard.renderLeaderboardView(pane, rid);
    }
  }

  function switchMainTab(tab) {
    const next = (tab === 'race' && chatEnabled()) ? 'race' : 'msg';
    state.activeTab = next;
    const tMsg = $('chat-tab-msg');
    const tRace = $('chat-tab-race');
    if (tMsg) {
      tMsg.classList.toggle('active', next === 'msg');
      tMsg.setAttribute('aria-selected', String(next === 'msg'));
    }
    if (tRace) {
      tRace.classList.toggle('active', next === 'race');
      tRace.setAttribute('aria-selected', String(next === 'race'));
      tRace.hidden = !chatEnabled();
    }
    const pane = $('lb-pane');
    if (pane) pane.hidden = next !== 'race';
    document.body.classList.toggle('chat-race-open', next === 'race');
    if (next === 'race') renderRaceTab();
  }

  function showNotice(icon, title, text, actions) {
    $('chat-notice-icon').textContent = icon;
    $('chat-notice-title').textContent = title;
    $('chat-notice-text').textContent = text;
    const box = $('chat-notice-actions');
    box.replaceChildren(...(actions || []));
    showView('chat-notice');
  }

  function setBanner(text, kind) {
    const b = $('chat-banner');
    if (!b) return;
    if (!text) {
      b.hidden = true;
      b.textContent = '';
      return;
    }
    b.hidden = false;
    b.className = 'chat-banner ' + (kind || 'info');
    b.textContent = text;
  }

  function setNet(text, kind) {
    const n = $('chat-net');
    if (!n) return;
    n.textContent = text;
    n.className = 'chat-net ' + (kind || '');
  }

  function showLocked() {
    stopRealtime();
    showView('chat-locked');
    setBanner('', '');
  }

  function showOffline() {
    const retry = el('button', { type: 'button', className: 'chat-btn', id: 'chat-retry-btn', text: '🔄 Thử lại' });
    retry.addEventListener('click', () => start());
    showNotice('📴', 'Đang ngoại tuyến', 'Máy đang mất mạng nên chưa chat được. Các môn học vẫn làm bình thường. Có mạng lại thì bấm Thử lại nhé!', [retry]);
  }

  function showSetupNeeded() {
    const home = el('a', { href: 'index.html', className: 'chat-btn', text: '🏠 Về trang học' });
    showNotice('🔌', 'Chưa kết nối máy chủ chat', 'Bố mẹ cần tạo Supabase và điền SUPABASE_URL, SUPABASE_ANON_KEY vào assets/chat-config.js (xem docs/CHAT_SETUP.md).', [home]);
  }

  /* ==================== KHỞI ĐỘNG ==================== */
  async function start() {
    state.started = true;
    if (!chatEnabled()) {
      showLocked();
      return;
    }
    if (!state.transport) {
      if (CFG.DEMO_MODE) {
        state.transport = createMockTransport();
      } else if (!navigator.onLine) {
        showOffline();
        return;
      } else if (!CFG.SUPABASE_URL || !CFG.SUPABASE_ANON_KEY) {
        showSetupNeeded();
        return;
      } else if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        showNotice('🧩', 'Thiếu thư viện chat', 'Tải lại trang khi có mạng để nạp thư viện chat nhé.', []);
        return;
      } else {
        try {
          state.transport = createSupabaseTransport();
        } catch (_) {
          showSetupNeeded();
          return;
        }
      }
    } else if (state.transport.mode === 'supabase' && !navigator.onLine) {
      showOffline();
      return;
    }

    let sess = null;
    try {
      sess = await state.transport.getSession();
    } catch (_) {
      sess = null;
    }
    if (!sess) {
      showLogin();
      return;
    }
    await enterApp(sess);
  }

  function showLogin() {
    stopRealtime();
    state.me = null;
    showView('chat-login');
    setBanner('', '');
    const err = $('chat-login-err');
    err.hidden = true;
    $('chat-demo-hint').hidden = !CFG.DEMO_MODE;
    setTimeout(() => { try { $('chat-nick').focus(); } catch (_) {} }, 30);
  }

  async function handleLogin(ev) {
    ev.preventDefault();
    const err = $('chat-login-err');
    const btn = $('chat-login-btn');
    const nick = normalizeNick($('chat-nick').value);
    const pin = String($('chat-pin').value || '').trim();
    err.hidden = true;
    if (!nick || nick.length < 2) {
      err.textContent = 'Con nhập tên nick nhé (ví dụ: phong).';
      err.hidden = false;
      return;
    }
    if (pin.length < 6) {
      err.textContent = 'Mật khẩu cần ít nhất 6 ký tự nhé.';
      err.hidden = false;
      return;
    }
    if (!state.transport) await start();
    if (!state.transport) return;
    btn.disabled = true;
    btn.textContent = '⏳ Đang vào...';
    try {
      const sess = await state.transport.signIn(nickToEmail(nick), pin);
      $('chat-pin').value = '';
      await enterApp(sess);
    } catch (e) {
      err.textContent = friendlyError(e);
      err.hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = '➡️ Vào chat';
    }
  }

  async function enterApp(sess) {
    showView('chat-app');
    setNet('⏳ Đang nối...', 'wait');
    try {
      state.me = await state.transport.loadProfile(sess.userId);
    } catch (e) {
      setNet('⚪ Lỗi', 'off');
      showRetryNotice(e);
      return;
    }
    if (!state.me) {
      const out = el('button', { type: 'button', className: 'chat-btn', text: '🔁 Đổi nick' });
      out.addEventListener('click', logout);
      showNotice('🙋', 'Tài khoản chưa có hồ sơ chat', 'Bố mẹ chạy lệnh chat_admin_add_profile trong Supabase (xem docs/CHAT_SETUP.md) rồi đăng nhập lại nhé.', [out]);
      return;
    }
    renderMe();
    applyModes();
    await refreshRooms();
    if (state.rooms.length) saveHub({ lastChatRoomId: state.rooms[0].id });
    startRealtime();
    if (window.Leaderboard) {
      window.Leaderboard.syncAfterLogin?.(state.rooms[0] ? state.rooms[0].id : '');
      if (state.lbUnsub) { try { state.lbUnsub(); } catch (_) {} }
      state.lbUnsub = window.Leaderboard.subscribeLeaderboard?.(() => {
        if (state.activeTab === 'race' && chatEnabled()) renderRaceTab();
      }) || null;
    }
    if (window.location.hash === '#race' && chatEnabled()) {
      switchMainTab('race');
    } else if (window.matchMedia && !window.matchMedia('(max-width: 760px)').matches && state.rooms.length) {
      openRoom(state.rooms[0].id);
    } else {
      renderConversation();
    }
  }

  function showRetryNotice(e) {
    const retry = el('button', { type: 'button', className: 'chat-btn', text: '🔄 Thử lại' });
    retry.addEventListener('click', () => start());
    const out = el('button', { type: 'button', className: 'chat-btn ghost', text: '🔁 Đổi nick' });
    out.addEventListener('click', logout);
    showNotice('⚠️', 'Chưa tải được chat', friendlyError(e), [retry, out]);
  }

  function startRealtime() {
    stopRealtime();
    if (!state.transport) return;
    try {
      state.unsub = state.transport.subscribe({
        onInsert: handleInsert,
        onDelete: handleDelete,
        onStatus: handleStatus
      });
    } catch (_) {
      setNet('🟡 Chưa nhận tin tự động', 'wait');
    }
  }

  function stopRealtime() {
    if (typeof state.unsub === 'function') {
      try { state.unsub(); } catch (_) {}
    }
    state.unsub = null;
    if (typeof state.lbUnsub === 'function') {
      try { state.lbUnsub(); } catch (_) {}
    }
    state.lbUnsub = null;
  }

  function handleStatus(status) {
    if (status === 'SUBSCRIBED') setNet('🟢 Trực tuyến', 'on');
    else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setNet('🟡 Đang nối lại...', 'wait');
    else if (status === 'CLOSED') setNet('⚪ Đã ngắt', 'off');
  }

  async function logout() {
    stopRealtime();
    try {
      if (state.transport) await state.transport.signOut();
    } catch (_) {}
    state.me = null;
    state.rooms = [];
    state.activeRoomId = null;
    state.messages.clear();
    updateUnreadTotal();
    showLogin();
  }

  /* ==================== PHÒNG & DANH SÁCH BẠN ==================== */
  function roomPeer(room) {
    if (!room) return null;
    if (room.type === 'group') return null;
    return room.members.find(m => state.me && m.id !== state.me.id) || room.members[0] || null;
  }

  function roomTitle(room) {
    if (!room) return '';
    if (room.type === 'group') return room.title || 'Nhóm chat';
    const peer = roomPeer(room);
    return peer ? peer.displayName : 'Bạn';
  }

  function roomAvatar(room) {
    if (room && room.type === 'group') return GROUP_AVATAR;
    const peer = roomPeer(room);
    return safeAvatar(peer && peer.avatarId);
  }

  function previewOf(msg) {
    if (!msg) return 'Chưa có tin nhắn — chào bạn đi!';
    const prefix = state.me && msg.senderId === state.me.id ? 'Bạn: ' : '';
    if (msg.msgType === 'sticker') return prefix + '😊 Sticker';
    if (msg.msgType === 'duel') return prefix + '⚔️ Kèo Đấu Bóng Ma';
    if (msg.msgType === 'duel_result') return '⚔️ ' + filterBad(msg.content);
    if (msg.msgType === 'brag') return '📢 ' + filterBad(msg.content);
    if (msg.msgType === 'award') return '🏆 ' + filterBad(msg.content);
    return prefix + filterBad(msg.content);
  }

  function msgTime(msg) {
    const t = msg ? new Date(msg.createdAt).getTime() : 0;
    return Number.isFinite(t) ? t : 0;
  }

  async function refreshRooms() {
    if (!state.transport || !state.me) return;
    try {
      state.rooms = await state.transport.loadRooms(state.me.id);
    } catch (e) {
      setNet('🟡 Chưa tải được', 'wait');
      toast('⚠️ ' + friendlyError(e));
      state.rooms = state.rooms || [];
    }
    sortRooms();
    renderRoomList();
    updateUnreadTotal();
  }

  function sortRooms() {
    state.rooms.sort((a, b) => msgTime(b.lastMessage) - msgTime(a.lastMessage));
  }

  function renderMe() {
    const me = state.me;
    if (!me) return;
    $('chat-me-avatar').src = safeAvatar(me.avatarId);
    $('chat-me-name').textContent = me.displayName;
    $('chat-me-nick').textContent = '@' + me.username + (me.role === 'parent' ? ' · Bố mẹ' : '');
  }

  function renderRoomList() {
    const list = $('chat-friend-list');
    if (!list) return;
    if (!state.rooms.length) {
      list.replaceChildren(el('p', { className: 'chat-empty', text: 'Chưa có bạn nào. Bố mẹ tạo phòng chat trong Supabase nhé.' }));
      return;
    }
    list.replaceChildren(...state.rooms.map(room => {
      const btn = el('button', {
        type: 'button',
        className: 'chat-friend' + (room.id === state.activeRoomId ? ' active' : ''),
        'data-room-id': room.id
      });
      const av = el('img', { className: 'chat-avatar', src: roomAvatar(room), alt: '' });
      const info = el('span', { className: 'chat-friend-info' }, [
        el('span', { className: 'chat-friend-name', text: roomTitle(room) }),
        el('span', { className: 'chat-friend-preview', text: previewOf(room.lastMessage) })
      ]);
      const side = el('span', { className: 'chat-friend-side' }, [
        el('span', { className: 'chat-friend-time', text: room.lastMessage ? fmtTime(room.lastMessage.createdAt) : '' })
      ]);
      if (room.unread > 0) {
        side.append(el('span', { className: 'chat-unread-dot', text: room.unread > 9 ? '9+' : String(room.unread), 'aria-label': `${room.unread} tin chưa đọc` }));
      }
      btn.append(av, info, side);
      btn.addEventListener('click', () => openRoom(room.id));
      return btn;
    }));
  }

  function updateUnreadTotal() {
    const total = state.rooms.reduce((s, r) => s + (Number(r.unread) || 0), 0);
    const h = hub();
    if (h && typeof h.setChatUnread === 'function') h.setChatUnread(total);
    const base = 'Chat với bạn · Phong Lớp 3';
    document.title = total > 0 ? `(${total}) ${base}` : base;
  }

  async function openRoom(roomId) {
    const room = state.rooms.find(r => r.id === roomId);
    if (!room) return;
    state.activeRoomId = roomId;
    saveHub({ lastChatRoomId: roomId });
    document.body.classList.add('chat-conv-open');
    closePanels();
    renderRoomList();
    renderConversation(true);
    try {
      const msgs = await state.transport.loadMessages(roomId, HISTORY_LIMIT);
      if (state.activeRoomId !== roomId) return;
      const pending = (state.messages.get(roomId) || []).filter(m => m.status === 'sending' || m.status === 'failed');
      state.messages.set(roomId, mergeMessages(msgs, pending));
    } catch (e) {
      toast('⚠️ ' + friendlyError(e));
    }
    renderConversation();
    markRoomRead(room);
  }

  function mergeMessages(base, extra) {
    const out = base.slice();
    extra.forEach(m => {
      const cid = m.meta && m.meta.client_id;
      if (!out.some(x => x.id === m.id || (cid && x.meta && x.meta.client_id === cid))) out.push(m);
    });
    return out;
  }

  function markRoomRead(room) {
    if (!room || document.hidden) return;
    if (room.unread) {
      room.unread = 0;
      renderRoomList();
      updateUnreadTotal();
    }
    if (state.transport) state.transport.markRead(room.id).catch(() => {});
  }

  function backToList() {
    document.body.classList.remove('chat-conv-open');
    closePanels();
  }

  /* ==================== HỘI THOẠI ==================== */
  function renderConversation(loading) {
    const room = state.rooms.find(r => r.id === state.activeRoomId);
    const head = $('chat-conv-head-info');
    const box = $('chat-messages');
    const composer = $('chat-composer');
    if (!room) {
      head.replaceChildren(el('span', { className: 'chat-conv-title', text: 'Chọn một bạn để bắt đầu chat' }));
      box.replaceChildren(el('div', { className: 'chat-placeholder' }, [
        el('img', { src: 'assets/v3/img/phong-welcome-chibi.webp', alt: '' }),
        el('p', { text: 'Chọn bạn ở danh sách bên trái để nhắn tin nhé! 💬' })
      ]));
      composer.hidden = true;
      return;
    }
    composer.hidden = false;
    head.replaceChildren(
      el('img', { className: 'chat-avatar sm', src: roomAvatar(room), alt: '' }),
      el('span', { className: 'chat-conv-titles' }, [
        el('span', { className: 'chat-conv-title', text: roomTitle(room) }),
        el('span', { className: 'chat-conv-sub', text: room.type === 'group' ? `${room.members.length} thành viên` : '@' + ((roomPeer(room) || {}).username || '') })
      ])
    );
    if (loading) {
      box.replaceChildren(el('p', { className: 'chat-empty', text: '⏳ Đang tải tin nhắn...' }));
      return;
    }
    renderMessages();
  }

  function renderMessages() {
    const box = $('chat-messages');
    const room = state.rooms.find(r => r.id === state.activeRoomId);
    if (!box || !room) return;
    const msgs = (state.messages.get(room.id) || []).slice().sort((a, b) => msgTime(a) - msgTime(b));
    if (!msgs.length) {
      box.replaceChildren(el('p', { className: 'chat-empty', text: 'Chưa có tin nhắn. Gửi lời chào hoặc một sticker nhé! 👋' }));
      return;
    }
    const nodes = [];
    let lastDay = '';
    msgs.forEach(m => {
      const dk = dayKey(m.createdAt);
      if (dk !== lastDay) {
        lastDay = dk;
        nodes.push(el('div', { className: 'chat-day', text: dayLabel(m.createdAt) }));
      }
      nodes.push(buildBubble(m, room));
    });
    box.replaceChildren(...nodes);
    box.scrollTop = box.scrollHeight;
  }

  function canDelete(msg) {
    if (!state.me) return false;
    const parentOn = state.parentUnlocked || (hub() && hub().isParentMode && hub().isParentMode());
    if (!parentOn) return false;
    if (String(msg.id).startsWith('pending-')) return false;
    return msg.senderId === state.me.id || state.me.role === 'parent';
  }

  function buildBubble(msg, room) {
    const mine = state.me && msg.senderId === state.me.id;
    const row = el('div', { className: 'chat-row ' + (mine ? 'mine' : 'theirs'), 'data-msg-id': msg.id, 'data-msg-type': msg.msgType });
    if (!mine) {
      const sender = room.members.find(p => p.id === msg.senderId);
      row.append(el('img', { className: 'chat-avatar xs', src: safeAvatar(sender && sender.avatarId), alt: '' }));
    }
    const col = el('div', { className: 'chat-col' });
    if (!mine && room.type === 'group') {
      const sender = room.members.find(p => p.id === msg.senderId);
      col.append(el('span', { className: 'chat-sender', text: sender ? sender.displayName : 'Bạn' }));
    }
    const bubble = el('div', { className: 'chat-bubble type-' + msg.msgType });
    if (msg.msgType === 'sticker') {
      const st = STICKERS.find(s => s.id === (msg.meta && msg.meta.sticker));
      if (st) bubble.append(el('img', { className: 'chat-sticker', src: st.src, alt: st.label, title: st.label }));
      else bubble.append(el('span', { text: '😊 Sticker' }));
    } else if (msg.msgType === 'duel') {
      bubble.append(buildDuelCard(msg));
    } else if (msg.msgType === 'duel_result' || msg.msgType === 'brag' || msg.msgType === 'award') {
      bubble.append(buildRichCard(msg));
    } else {
      bubble.append(el('span', { className: 'chat-text', text: filterBad(msg.content) }));
    }
    const metaLine = el('div', { className: 'chat-meta' }, [el('span', { text: fmtTime(msg.createdAt) })]);
    if (mine) {
      const st = msg.status === 'sending' ? 'Đang gửi…' : msg.status === 'failed' ? 'Chưa gửi được ✗' : 'Đã gửi ✓';
      metaLine.append(el('span', { className: 'chat-status-' + (msg.status || 'sent'), text: ' · ' + st }));
    }
    if (canDelete(msg)) {
      const del = el('button', { type: 'button', className: 'chat-del-btn', title: 'Xóa tin này', 'aria-label': 'Xóa tin này', text: '🗑️' });
      del.addEventListener('click', () => deleteMessage(msg));
      metaLine.append(del);
    }
    col.append(bubble, metaLine);
    row.append(col);
    return row;
  }

  function buildRichCard(msg) {
    const meta = (msg && msg.meta && typeof msg.meta === 'object') ? msg.meta : {};
    const titles = {
      duel_result: '⚔️ Kết quả Đấu Bóng Ma',
      brag: String(meta.badge || '📢 Khoe thành tích'),
      award: '🏆 Huy hiệu & Cúp tuần'
    };
    const card = el('div', { className: 'chat-card-rich ' + msg.msgType });
    card.append(el('div', { className: 'chat-card-rich-title', text: titles[msg.msgType] || '✨ Tin vui' }));
    const imgSrc = String(meta.img || '');
    if (/^assets\/v[34]\//.test(imgSrc)) {
      card.append(el('img', { src: imgSrc, alt: '' }));
    }
    card.append(el('div', { className: 'chat-text', text: filterBad(msg.content) }));
    return card;
  }

  function buildDuelCard(msg) {
    const code = String((msg.meta && msg.meta.code) || '');
    const d = DUEL_CODE_RX.test(code) && window.DuelCard ? window.DuelCard.decodeDuelString(code) : null;
    if (!d) return el('span', { className: 'chat-text', text: '⚔️ Kèo không hợp lệ' });
    const subj = window.DuelCard.VALID_SUBJECTS[d.subj];
    const examLabel = String((msg.meta && msg.meta.examLabel) || (d.examId === 'mock' ? 'Thi thử' : 'Đề ' + d.examId)).slice(0, 40);
    const card = el('div', { className: 'chat-duel' });
    card.append(
      el('div', { className: 'chat-duel-title', text: '⚔️ Kèo Đấu Bóng Ma' }),
      el('div', { className: 'chat-duel-line', text: `${subj.label} · ${examLabel}` }),
      el('div', { className: 'chat-duel-line strong', text: `${d.nick} đạt ${d.score}/${d.maxScore} · ⏱️ ${fmtDuration(d.sec)}` })
    );
    const hp = new URLSearchParams();
    if (msg.roomId) hp.set('room', msg.roomId);
    if (msg.senderId) hp.set('from', msg.senderId);
    if (msg.id) hp.set('dk', msg.id);
    if (CFG.DEMO_MODE) hp.set('chat_mock', '1');
    const extra = hp.toString();
    const go = el('a', { className: 'chat-duel-go', href: `${subj.page}#duel=${code}${extra ? '&' + extra : ''}`, text: '⚔️ Nhận kèo' });
    card.append(go);
    return card;
  }

  async function deleteMessage(msg) {
    if (!state.transport) return;
    try {
      const ok = await state.transport.deleteMessage(msg.id);
      if (!ok) {
        toast('Chỉ xóa được tin của mình. Tin của bạn cần tài khoản Bố mẹ.');
        return;
      }
      handleDelete(msg.id);
      toast('🗑️ Đã xóa tin nhắn.');
    } catch (e) {
      toast('⚠️ ' + friendlyError(e));
    }
  }

  /* ==================== REALTIME ==================== */
  function handleInsert(msg) {
    if (!msg || !msg.roomId) return;
    const room = state.rooms.find(r => r.id === msg.roomId);
    if (!room) {
      refreshRooms();
      return;
    }
    const list = state.messages.get(msg.roomId) || [];
    const cid = msg.meta && msg.meta.client_id;
    const idx = list.findIndex(x => x.id === msg.id || (cid && x.meta && x.meta.client_id === cid));
    if (idx >= 0) {
      list[idx] = Object.assign({}, msg, { status: 'sent' });
    } else {
      list.push(Object.assign({}, msg, { status: 'sent' }));
      if (state.me && msg.senderId !== state.me.id) sfx('coin');
    }
    state.messages.set(msg.roomId, list);
    if (!room.lastMessage || msgTime(msg) >= msgTime(room.lastMessage)) room.lastMessage = msg;
    const isActive = room.id === state.activeRoomId;
    if (state.me && msg.senderId !== state.me.id && idx < 0) {
      if (isActive && !document.hidden) markRoomRead(room);
      else room.unread = (Number(room.unread) || 0) + 1;
    }
    sortRooms();
    renderRoomList();
    updateUnreadTotal();
    if (isActive) renderMessages();
  }

  function handleDelete(id) {
    const sid = String(id);
    state.messages.forEach((list, roomId) => {
      const next = list.filter(m => m.id !== sid);
      if (next.length !== list.length) {
        state.messages.set(roomId, next);
        const room = state.rooms.find(r => r.id === roomId);
        if (room && room.lastMessage && room.lastMessage.id === sid) room.lastMessage = next[next.length - 1] || null;
      }
    });
    state.rooms.forEach(room => {
      if (room.lastMessage && room.lastMessage.id === sid) room.lastMessage = null;
    });
    renderRoomList();
    renderMessages();
  }

  /* ==================== GỬI TIN ==================== */
  function composerNotice(text) {
    const n = $('chat-composer-notice');
    if (!n) return;
    n.textContent = text || '';
    n.hidden = !text;
    clearTimeout(composerNotice._t);
    if (text) composerNotice._t = setTimeout(() => { n.hidden = true; }, 3500);
  }

  async function sendPayload(msgType, content, meta) {
    const room = state.rooms.find(r => r.id === state.activeRoomId);
    if (!room || !state.me) {
      composerNotice('Chọn một bạn để nhắn trước nhé!');
      return false;
    }
    if (!chatEnabled()) {
      showLocked();
      return false;
    }
    if (msgType === 'text' && quickOnly() && !(meta && meta.quick)) {
      composerNotice('🔒 Bố mẹ đang bật chế độ chỉ Câu nhanh & Sticker.');
      return false;
    }
    const now = Date.now();
    const wait = COOLDOWN_MS - (now - state.lastSentAt);
    if (state.lastSentAt && wait > 0) {
      composerNotice(`⏳ Chờ ${Math.ceil(wait / 1000)} giây nữa rồi gửi tiếp nhé!`);
      return false;
    }
    if (state.transport.mode === 'supabase' && !navigator.onLine) {
      composerNotice('📴 Đang mất mạng, chưa gửi được.');
      return false;
    }
    const text = String(content || '').slice(0, 240);
    if (!text) return false;
    state.lastSentAt = now;
    const clientId = 'c' + now.toString(36) + Math.random().toString(36).slice(2, 7);
    const fullMeta = Object.assign({}, meta || {}, { client_id: clientId });
    const pending = {
      id: 'pending-' + clientId,
      roomId: room.id,
      senderId: state.me.id,
      msgType,
      content: text,
      meta: fullMeta,
      createdAt: new Date().toISOString(),
      status: 'sending'
    };
    const list = state.messages.get(room.id) || [];
    list.push(pending);
    state.messages.set(room.id, list);
    room.lastMessage = pending;
    sortRooms();
    renderRoomList();
    renderMessages();
    try {
      const saved = await state.transport.sendMessage({
        roomId: room.id,
        senderId: state.me.id,
        msgType,
        content: text,
        meta: fullMeta
      });
      handleInsert(saved);
      sfx('keyClick');
      return true;
    } catch (e) {
      const cur = state.messages.get(room.id) || [];
      const p = cur.find(x => x.meta && x.meta.client_id === clientId && String(x.id).startsWith('pending-'));
      if (p) p.status = 'failed';
      renderMessages();
      composerNotice('⚠️ ' + friendlyError(e));
      return false;
    }
  }

  async function sendText() {
    const input = $('chat-input');
    const raw = input.value;
    const text = cleanText(raw);
    if (!text) return;
    const ok = await sendPayload('text', text, {});
    if (ok) {
      input.value = '';
      updateCounter();
      if (text.includes('***')) composerNotice('🙈 Đã che bớt từ chưa đẹp bằng ***.');
    }
  }

  function updateCounter() {
    const input = $('chat-input');
    $('chat-count').textContent = `${input.value.length}/${MAX_LEN}`;
  }

  function sendSticker(id) {
    const st = STICKERS.find(s => s.id === id);
    if (!st) return;
    sendPayload('sticker', `[${st.label}]`, { sticker: st.id }).then(ok => { if (ok) closePanels(); });
  }

  function sendQuick(text) {
    sendPayload('text', cleanText(text), { quick: true }).then(ok => { if (ok) closePanels(); });
  }

  function extractDuelCode(raw) {
    const s = String(raw || '').trim();
    const m = s.match(/duel=([A-Za-z0-9+\-$%]+)/);
    let code = m ? m[1] : s;
    try { code = decodeURIComponent(code); } catch (_) {}
    return DUEL_CODE_RX.test(code) ? code : '';
  }

  function duelContent(d, examLabel) {
    const subj = window.DuelCard.VALID_SUBJECTS[d.subj];
    return `⚔️ Kèo ${subj.label} · ${examLabel}: ${d.score}/${d.maxScore} — dám đấu không?`.slice(0, 240);
  }

  function sendDuelCode(code, examLabelRaw) {
    if (!window.DuelCard) return;
    const d = code ? window.DuelCard.decodeDuelString(code) : null;
    if (!d) {
      composerNotice('Link kèo chưa đúng, con dán lại link có "#duel=" nhé.');
      return;
    }
    const examLabel = String(examLabelRaw || (d.examId === 'mock' ? 'Thi thử' : 'Đề ' + d.examId)).replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 40);
    sendPayload('duel', duelContent(d, examLabel), { code, examLabel }).then(ok => {
      if (ok) {
        closePanels();
        $('chat-duel-paste').value = '';
      }
    });
  }

  function latestDuel() {
    const ld = hubState().lastDuel;
    if (!ld || typeof ld !== 'object' || !DUEL_CODE_RX.test(String(ld.code || ''))) return null;
    const d = window.DuelCard ? window.DuelCard.decodeDuelString(ld.code) : null;
    return d ? { d, code: ld.code, examLabel: String(ld.examLabel || '') } : null;
  }

  /* ==================== BẢNG STICKER / CÂU NHANH / KÈO ==================== */
  const PANELS = ['chat-sticker-panel', 'chat-quick-panel', 'chat-duel-panel'];

  function closePanels() {
    PANELS.forEach(id => { const p = $(id); if (p) p.hidden = true; });
  }

  function togglePanel(id) {
    const p = $(id);
    const willOpen = p.hidden;
    closePanels();
    p.hidden = !willOpen;
    if (willOpen && id === 'chat-duel-panel') renderDuelPanel();
  }

  function buildStickerPanel() {
    const panel = $('chat-sticker-panel');
    panel.replaceChildren(...STICKERS.map(st => {
      const b = el('button', { type: 'button', className: 'chat-sticker-pick', 'data-sticker': st.id, title: st.label, 'aria-label': st.label });
      b.append(el('img', { src: st.src, alt: '', loading: 'lazy', decoding: 'async' }));
      b.addEventListener('click', () => sendSticker(st.id));
      return b;
    }));
  }

  function buildQuickPanel() {
    const panel = $('chat-quick-panel');
    panel.replaceChildren(...QUICK.map(q => {
      const b = el('button', { type: 'button', className: 'chat-quick-pick', text: q });
      b.addEventListener('click', () => sendQuick(q));
      return b;
    }));
  }

  function renderDuelPanel() {
    const box = $('chat-duel-latest');
    const ld = latestDuel();
    if (!ld) {
      box.replaceChildren(el('p', { className: 'chat-empty', text: 'Chưa có kèo mới. Làm xong một đề rồi quay lại đây, hoặc dán link kèo bên dưới.' }));
      return;
    }
    const subj = window.DuelCard.VALID_SUBJECTS[ld.d.subj];
    const label = ld.examLabel || (ld.d.examId === 'mock' ? 'Thi thử' : 'Đề ' + ld.d.examId);
    const btn = el('button', { type: 'button', id: 'chat-duel-send-latest', className: 'chat-btn gold', text: `⚔️ Gửi kèo ${subj.label} · ${label} (${ld.d.score}/${ld.d.maxScore})` });
    btn.addEventListener('click', () => sendDuelCode(ld.code, label));
    box.replaceChildren(btn);
  }

  /* ==================== CHẾ ĐỘ BỐ MẸ ==================== */
  function applyModes() {
    const input = $('chat-input');
    const send = $('chat-send');
    const q = quickOnly();
    input.disabled = q;
    send.disabled = q;
    input.placeholder = q ? '🔒 Bố mẹ chỉ cho nhắn Câu nhanh & Sticker' : 'Nhắn cho bạn... (tối đa 200 chữ)';
    $('chat-quick-only-note').hidden = !q;
    if (state.activeRoomId) renderMessages();
  }

  function requireParent(then) {
    if (state.parentUnlocked) {
      then();
      return;
    }
    const h = hub();
    if (!h || typeof h.askParentMathGate !== 'function') return;
    h.askParentMathGate('Bố mẹ quản lý chat', 'Chỉ bố mẹ mới đổi được cài đặt chat.', () => {
      state.parentUnlocked = true;
      then();
    });
  }

  function openParentPanel() {
    document.getElementById('chat-parent-modal')?.remove();
    const bd = el('div', { id: 'chat-parent-modal', className: 'hub-v3-backdrop', role: 'dialog', 'aria-modal': 'true' });
    const card = el('div', { className: 'hub-v3-dialog chat-parent-card' });
    const head = el('div', { className: 'hub-v3-dialog-head' }, [el('h2', { text: '👪 Bố mẹ quản lý chat' })]);
    const close = el('button', { type: 'button', className: 'hub-v3-close', id: 'chat-parent-close', text: 'Đóng' });
    close.addEventListener('click', () => bd.remove());
    head.append(close);

    const mk = (id, label, checked, onChange) => {
      const input = el('input', { type: 'checkbox', id });
      input.checked = checked;
      input.addEventListener('change', () => onChange(input.checked));
      return el('label', { className: 'chat-toggle', for: id }, [input, el('span', { text: label })]);
    };

    const tEnabled = mk('chat-toggle-enabled', 'Cho phép chat (tắt khi đến giờ ôn thi)', chatEnabled(), on => {
      saveHub({ chatEnabled: on });
      window.dispatchEvent(new CustomEvent('hub-chat-settings'));
      if (!on) {
        switchMainTab('msg');
        showLocked();
      } else if (state.me) {
        showView('chat-app');
        applyModes();
        refreshRooms();
        startRealtime();
      } else {
        start();
      }
    });
    const tQuick = mk('chat-toggle-quick', 'Chỉ cho nhắn Câu nhanh & Sticker (khóa ô gõ chữ)', quickOnly(), on => {
      saveHub({ chatQuickOnly: on });
      applyModes();
    });
    const tDel = mk('chat-toggle-delete', 'Hiện nút 🗑️ xóa tin nhắn', state.parentUnlocked, on => {
      state.parentUnlocked = on;
      renderMessages();
    });
    const goalBtn = el('button', { type: 'button', className: 'chat-btn ghost sm', text: '🎯 Mục tiêu tuần & Quà khích lệ' });
    goalBtn.addEventListener('click', () => {
      bd.remove();
      window.Leaderboard?.openGoalSettingsModal(() => {
        if (state.activeTab === 'race') renderRaceTab();
      });
    });
    const note = el('p', { className: 'chat-parent-note', text: 'Tài khoản bé chỉ xóa được tin của chính mình. Muốn xóa tin của bạn kia, đăng nhập tài khoản Bố mẹ hoặc xóa trong Supabase.' });
    card.append(head, tEnabled, tQuick, tDel, goalBtn, note);
    bd.append(card);
    bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
    document.body.append(bd);
  }

  /* ==================== GẮN SỰ KIỆN ==================== */
  function bindUi() {
    $('chat-login-form').addEventListener('submit', handleLogin);
    $('chat-logout-btn').addEventListener('click', logout);
    $('chat-parent-btn').addEventListener('click', () => requireParent(openParentPanel));
    $('chat-unlock-btn').addEventListener('click', () => requireParent(openParentPanel));
    $('chat-back-btn').addEventListener('click', backToList);
    $('chat-composer-form').addEventListener('submit', e => {
      e.preventDefault();
      sendText();
    });
    $('chat-input').addEventListener('input', updateCounter);
    $('chat-sticker-btn').addEventListener('click', () => togglePanel('chat-sticker-panel'));
    $('chat-quick-btn').addEventListener('click', () => togglePanel('chat-quick-panel'));
    $('chat-duel-btn').addEventListener('click', () => togglePanel('chat-duel-panel'));
    $('chat-duel-send-paste').addEventListener('click', () => sendDuelCode(extractDuelCode($('chat-duel-paste').value), ''));
    $('chat-tab-msg')?.addEventListener('click', () => switchMainTab('msg'));
    $('chat-tab-race')?.addEventListener('click', () => switchMainTab('race'));
    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#race' && state.me && chatEnabled()) switchMainTab('race');
    });
    buildStickerPanel();
    buildQuickPanel();
    updateCounter();

    window.addEventListener('offline', () => {
      setNet('📴 Ngoại tuyến', 'off');
      if (state.me) setBanner('📴 Mất mạng — tin mới sẽ hiện khi có mạng lại.', 'warn');
    });
    window.addEventListener('online', () => {
      setBanner('', '');
      if (!state.started || !chatEnabled()) return;
      if (!state.me) {
        start();
        return;
      }
      refreshRooms().then(() => {
        if (state.activeRoomId) openRoom(state.activeRoomId);
        startRealtime();
      });
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      const room = state.rooms.find(r => r.id === state.activeRoomId);
      if (room) markRoomRead(room);
    });
    window.addEventListener('hub-chat-settings', () => applyModes());
  }

  function init() {
    if (hub() && typeof hub().mountNavBar === 'function') {
      hub().mountNavBar('chat', { mode: 'ribbon', target: document.body });
    }
    bindUi();
    start();
  }

  window.PhongChat = {
    normalizeNick,
    nickToEmail,
    filterBad,
    cleanText,
    extractDuelCode,
    getState: () => ({
      mode: state.transport ? state.transport.mode : 'none',
      me: state.me ? Object.assign({}, state.me) : null,
      activeRoomId: state.activeRoomId,
      rooms: state.rooms.map(r => ({ id: r.id, unread: r.unread, title: roomTitle(r) }))
    }),
    debug: CFG.DEMO_MODE ? {
      resetCooldown: () => { state.lastSentAt = 0; },
      switchTab: tab => switchMainTab(tab)
    } : undefined,
    injectMockMessage: CFG.DEMO_MODE ? (msg => {
      if (state.transport && typeof state.transport.injectExternal === 'function') {
        state.transport.injectExternal(msg);
      } else {
        handleInsert(msg);
      }
    }) : undefined
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
