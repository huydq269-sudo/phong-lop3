const CACHE_NAME = 'phong-lop3-v4.3.0';
const SHELL_ASSETS = [
  './',
  './index.html',
  './ioe.html',
  './toan.html',
  './tieng-viet.html',
  './luyen-de-hk1.html',
  './tin-hoc-hk1.html',
  './cong-nghe.html',
  './chat.html',
  './b_t_p_l_i_luy_n_g_10_ng_n.html',
  './tin-hoc-data.js?v=4.3.0',
  './cong-nghe-data.js?v=4.3.0',
  './assets/cn.js?v=4.3.0',
  './styles.css?v=4.3.0',
  './assets/core.css?v=4.3.0',
  './assets/chat.css?v=4.3.0',
  './assets/leaderboard.css?v=4.3.0',
  './assets/hk1.css?v=4.3.0',
  './assets/chat-config.js?v=4.3.0',
  './assets/core.js?v=4.3.0',
  './assets/race-rules.js?v=4.3.0',
  './assets/leaderboard.js?v=4.3.0',
  './assets/sfx.js?v=4.3.0',
  './assets/mastery.js?v=4.3.0',
  './assets/duel-card.js?v=4.3.0',
  './assets/chat.js?v=4.3.0',
  './assets/hk1.js?v=4.3.0',
  './assets/v3/media/manifest-media.js?v=4.3.0',
  './config.js?v=4.3.0',
  './data.js?v=4.3.0',
  './ioe-parent-guide.js?v=4.3.0',
  './app.js?v=4.3.0',
  './read-aloud-data.js?v=4.3.0',
  './exams-data.js?v=4.3.0',
  './assets/v3/img/logo-3a2.webp',
  './assets/v3/img/phong-welcome-chibi.webp',
  './assets/v3/img/avatar-rookie.webp',
  './assets/v4/badges/rank-1.png',
  './assets/v4/badges/rank-2.png',
  './assets/v4/badges/rank-3.png',
  './assets/v4/badges/rank-4.png',
  './assets/v4/badges/rank-5.png',
  './assets/v4/cong-nghe/den-hoc.webp',
  './assets/v4/cong-nghe/may-thu-thanh.webp',
  './assets/v4/cong-nghe/quat-dien.webp',
  './assets/v4/cong-nghe/ti-vi.webp',
  './assets/v4/icons/cong-nghe.png',
  './assets/v4/icons/ioe.png',
  './assets/v4/icons/tieng-viet.png',
  './assets/v4/icons/tin-hoc.png',
  './assets/v4/icons/toan.png',
  './assets/v4/icons/typing.png',
  './assets/v4/monsters/dragon-defeat.png',
  './assets/v4/monsters/dragon-healthy.png',
  './assets/v4/monsters/dragon-hit.png',
  './assets/v4/monsters/electric-defeat.png',
  './assets/v4/monsters/electric-healthy.png',
  './assets/v4/monsters/electric-hit.png',
  './assets/v4/monsters/letter-defeat.png',
  './assets/v4/monsters/letter-healthy.png',
  './assets/v4/monsters/letter-hit.png',
  './assets/v4/monsters/math-defeat.png',
  './assets/v4/monsters/math-healthy.png',
  './assets/v4/monsters/math-hit.png',
  './assets/v4/monsters/robot-defeat.png',
  './assets/v4/monsters/robot-healthy.png',
  './assets/v4/monsters/robot-hit.png',
  './assets/vendor/gsap.min.js?v=4.3.0',
  './assets/vendor/confetti.min.js?v=4.3.0',
  './assets/vendor/diff.min.js?v=4.3.0',
  './assets/vendor/zzfx.min.js?v=4.3.0',
  './assets/vendor/lz-string.min.js?v=4.3.0',
  './assets/vendor/qrcode.min.js?v=4.3.0',
  './assets/vendor/supabase.min.js?v=4.3.0',
  './manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('phong-lop3-') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isMediaAsset(pathname) {
  return /\.(webp|png|jpg|jpeg|mp3|mp4)$/i.test(pathname);
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.hostname.endsWith('.supabase.co')) return;
  if (url.origin !== self.location.origin) return;

  if (isMediaAsset(url.pathname)) {
    // Cache-First for media assets; only cache HTTP 200 (never cache 206 partial video/audio ranges)
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-First for HTML/JS/CSS/JSON
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
