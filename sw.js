const CACHE_NAME = 'phong-lop3-v4.4.0';
const AUDIO_CACHE = 'phong-lop3-audio-v1';
const MAX_AUDIO_FILES = 300;
const MAX_AUDIO_BYTES = 60 * 1024 * 1024;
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
  './tin-hoc-data.js?v=4.4.0',
  './cong-nghe-data.js?v=4.4.0',
  './assets/cn.js?v=4.4.0',
  './styles.css?v=4.4.0',
  './assets/core.css?v=4.4.0',
  './assets/chat.css?v=4.4.0',
  './assets/leaderboard.css?v=4.4.0',
  './assets/hk1.css?v=4.4.0',
  './assets/chat-config.js?v=4.4.0',
  './assets/core.js?v=4.4.0',
  './assets/audio-player.js?v=4.4.0',
  './assets/race-rules.js?v=4.4.0',
  './assets/leaderboard.js?v=4.4.0',
  './assets/sfx.js?v=4.4.0',
  './assets/mastery.js?v=4.4.0',
  './assets/duel-card.js?v=4.4.0',
  './assets/chat.js?v=4.4.0',
  './assets/hk1.js?v=4.4.0',
  './assets/v3/media/manifest-media.js?v=4.4.0',
  './config.js?v=4.4.0',
  './data.js?v=4.4.0',
  './ioe-parent-guide.js?v=4.4.0',
  './app.js?v=4.4.0',
  './read-aloud-data.js?v=4.4.0',
  './exams-data.js?v=4.4.0',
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
  './assets/vendor/gsap.min.js?v=4.4.0',
  './assets/vendor/confetti.min.js?v=4.4.0',
  './assets/vendor/diff.min.js?v=4.4.0',
  './assets/vendor/zzfx.min.js?v=4.4.0',
  './assets/vendor/lz-string.min.js?v=4.4.0',
  './assets/vendor/qrcode.min.js?v=4.4.0',
  './assets/vendor/supabase.min.js?v=4.4.0',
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
      .then(keys => Promise.all(keys.filter(k => k.startsWith('phong-lop3-') && k !== CACHE_NAME && k !== AUDIO_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isAudioAsset(pathname) {
  return /\/assets\/audio\/.*\.mp3$/i.test(pathname);
}

function isMediaAsset(pathname) {
  return /\.(webp|png|jpg|jpeg|mp3|mp4)$/i.test(pathname);
}

async function trimAudioCache(cache) {
  try {
    const keys = await cache.keys();
    const entries = [];
    let totalBytes = 0;
    for (const k of keys) {
      const r = await cache.match(k);
      let len = r ? Number(r.headers.get('Content-Length') || 0) : 0;
      if (!len && r) {
        try { len = (await r.clone().arrayBuffer()).byteLength; } catch (_) { len = 0; }
      }
      entries.push({ req: k, len });
      totalBytes += len;
    }
    while (entries.length > MAX_AUDIO_FILES || (totalBytes > MAX_AUDIO_BYTES && entries.length > 1)) {
      const oldest = entries.shift();
      await cache.delete(oldest.req);
      totalBytes -= oldest.len;
    }
  } catch (_) {}
}

async function pruneStaleReadAloudCache(manifestRes) {
  try {
    const data = await manifestRes.json();
    const entries = data && typeof data === 'object' && data.entries ? Object.values(data.entries) : [];
    const activeFiles = new Set(entries.map(e => String(e && e.file ? e.file : '')).filter(Boolean));
    const cache = await caches.open(AUDIO_CACHE);
    const keys = await cache.keys();
    for (const k of keys) {
      const u = new URL(k.url);
      if (!/\/assets\/audio\/read-aloud\//i.test(u.pathname)) continue;
      const fname = u.pathname.split('/').pop() || '';
      if (fname.startsWith('ra-') && fname.endsWith('.mp3') && !activeFiles.has(fname)) {
        await cache.delete(k);
      }
    }
  } catch (_) {}
}

async function sliceRangeResponse(fullRes, rangeHeader) {
  const buf = await fullRes.arrayBuffer();
  const total = buf.byteLength;
  const ct = fullRes.headers.get('Content-Type') || 'audio/mpeg';
  const m = /^bytes=(\d*)-(\d*)$/i.exec(String(rangeHeader || '').trim());
  if (!m) {
    return new Response(buf, {
      status: 200,
      headers: { 'Content-Type': ct, 'Content-Length': String(total), 'Accept-Ranges': 'bytes' }
    });
  }
  let start = m[1] === '' ? 0 : Number(m[1]);
  let end = m[2] === '' ? total - 1 : Number(m[2]);
  if (m[1] === '' && m[2] !== '') {
    const suffixLen = Number(m[2]);
    start = Math.max(0, total - suffixLen);
    end = total - 1;
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= total || end < start) {
    return new Response('', {
      status: 416,
      statusText: 'Range Not Satisfiable',
      headers: { 'Content-Range': `bytes */${total}` }
    });
  }
  end = Math.min(total - 1, end);
  const chunk = buf.slice(start, end + 1);
  return new Response(chunk, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': ct,
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(chunk.byteLength),
      'Accept-Ranges': 'bytes'
    }
  });
}

async function handleAudioRequest(req, url) {
  const cache = await caches.open(AUDIO_CACHE);
  const cacheKey = new Request(url.href, { method: 'GET' });
  let fullRes = await cache.match(cacheKey);
  if (!fullRes) {
    const netRes = await fetch(cacheKey);
    if (netRes && netRes.status === 200) {
      await cache.put(cacheKey, netRes.clone());
      await trimAudioCache(cache);
    }
    fullRes = netRes;
  }
  if (req.headers.has('range') && fullRes && fullRes.status === 200) {
    return sliceRangeResponse(fullRes, req.headers.get('range'));
  }
  return fullRes;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.hostname.endsWith('.supabase.co')) return;
  if (url.origin !== self.location.origin) return;

  if (isAudioAsset(url.pathname)) {
    event.respondWith(handleAudioRequest(req, url));
    return;
  }

  if (isMediaAsset(url.pathname)) {
    // Cache-First for non-audio media assets; only cache HTTP 200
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
          if (/\/assets\/audio\/read-aloud\/manifest\.json$/i.test(url.pathname)) {
            pruneStaleReadAloudCache(res.clone());
          }
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
