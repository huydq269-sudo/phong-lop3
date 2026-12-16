const CACHE_NAME = 'phong-lop3-v3.7.6';
const SHELL_ASSETS = [
  './',
  './index.html',
  './ioe.html',
  './toan.html',
  './tieng-viet.html',
  './luyen-de-hk1.html',
  './tin-hoc-hk1.html',
  './cong-nghe.html',
  './b_t_p_l_i_luy_n_g_10_ng_n.html',
  './tin-hoc-data.js?v=3.7.6',
  './cong-nghe-data.js?v=3.7.6',
  './assets/cn.js?v=3.7.6',
  './styles.css?v=3.7.6',
  './assets/core.css?v=3.7.6',
  './assets/hk1.css?v=3.7.6',
  './assets/core.js?v=3.7.6',
  './assets/mastery.js?v=3.7.6',
  './assets/hk1.js?v=3.7.6',
  './assets/v3/media/manifest-media.js?v=3.7.6',
  './config.js?v=3.7.6',
  './data.js?v=3.7.6',
  './ioe-parent-guide.js?v=3.7.6',
  './app.js?v=3.7.6',
  './read-aloud-data.js?v=3.7.6',
  './exams-data.js?v=3.7.6',
  './assets/v3/img/logo-3a2.webp',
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
