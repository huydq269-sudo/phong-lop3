/* Cấu hình Chat 1-1 (V4.2.0). Xem hướng dẫn ở docs/CHAT_SETUP.md.
 * Chỉ điền Project URL và anon public key. KHÔNG dán service_role key vào đây. */
(function () {
  'use strict';
  let demo = false;
  try {
    demo = new URLSearchParams(window.location.search).get('chat_mock') === '1' ||
      /(?:^|[#&])chat_mock=1(?:&|$)/.test(window.location.hash || '');
  } catch (_) {
    demo = false;
  }

  window.PHONG_CHAT_CONFIG = Object.freeze({
    SUPABASE_URL: 'https://jizneklcgiaietcaodyx.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_6h6dm9Auhl30zzgoIZGjjQ_WayPQ52p',
    EMAIL_DOMAIN: 'lop3.local',
    AUTH_STORAGE_KEY: 'phong_lop3_chat_auth_v1',
    // Chỉ bật khi kiểm thử tự động: chat.html?chat_mock=1 (không gọi mạng ngoài)
    DEMO_MODE: demo,
    MAX_LEN: 200,
    COOLDOWN_MS: 3000,
    HISTORY_LIMIT: 60,

    STICKERS: Object.freeze([
      { id: 'phong-hi', label: 'Phong chào', src: 'assets/v3/img/phong-welcome-chibi.webp' },
      { id: 'phong-wow', label: 'Phong khen', src: 'assets/v3/img/phong-praise-chibi.webp' },
      { id: 'phong-tease', label: 'Phong trêu', src: 'assets/v3/img/phong-tease-chibi.webp' },
      { id: 'dragon-ko', label: 'Rồng gục', src: 'assets/v4/monsters/dragon-defeat.png' },
      { id: 'math-hit', label: 'Quái Số trúng đòn', src: 'assets/v4/monsters/math-hit.png' },
      { id: 'robot-ok', label: 'Robot vui', src: 'assets/v4/monsters/robot-healthy.png' },
      { id: 'letter-ok', label: 'Quái Chữ', src: 'assets/v4/monsters/letter-healthy.png' },
      { id: 'electric-ok', label: 'Quái Điện', src: 'assets/v4/monsters/electric-healthy.png' },
      { id: 'chest', label: 'Rương vàng', src: 'assets/v3/img/ui-chest-open.webp' },
      { id: 'coin', label: 'Xu vàng', src: 'assets/v3/img/ui-coin.webp' },
      { id: 'fire', label: 'Lửa chuỗi ngày', src: 'assets/v3/img/ui-flame.webp' },
      { id: 'rocket', label: 'Tên lửa', src: 'assets/v3/img/car-rocket.webp' }
    ]),

    QUICK_REPLIES: Object.freeze([
      'Cố lên bạn ơi! 🔥',
      'Đỉnh quá 👏',
      'Đấu một ván không? ⚔️',
      'Hạ Boss rồi! 🏆',
      'Tớ đang ôn bài, lát nói nhé 📚',
      'Hẹn mai chơi tiếp nha 👋'
    ]),

    // Từ thô tục cơ bản (so khớp nguyên từ, giữ dấu để không bắt nhầm chữ thường như "đeo", "lớn")
    BAD_WORDS: Object.freeze([
      'đm', 'đmm', 'dm', 'dmm', 'đcm', 'dcm', 'đkm', 'vcl', 'vkl', 'vl', 'clgt', 'cmm', 'cc',
      'địt', 'đụ', 'đéo', 'cặc', 'lồn', 'buồi', 'đĩ', 'cave',
      'ngu', 'đần', 'óc chó', 'đồ chó', 'con chó', 'chó chết', 'thằng ngu', 'con ngu',
      'mẹ mày', 'bố mày', 'khốn nạn', 'mất dạy', 'chết tiệt', 'câm mồm', 'im mồm'
    ])
  });

  let sharedClient = null;
  window.getPhongSupabaseClient = function getPhongSupabaseClient() {
    if (sharedClient) return sharedClient;
    const cfg = window.PHONG_CHAT_CONFIG;
    if (!cfg || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) return null;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    sharedClient = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: {
        storageKey: cfg.AUTH_STORAGE_KEY || 'phong_lop3_chat_auth_v1',
        storage: window.localStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false
      },
      realtime: { params: { eventsPerSecond: 5 } }
    });
    return sharedClient;
  };
})();
