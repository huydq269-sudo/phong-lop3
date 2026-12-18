/* Trình phát âm thanh dùng chung cho Bộ luyện lớp 3:
 * - 1 HTMLAudioElement duy nhất toàn trang -> không bao giờ chồng 2 giọng
 * - preservesPitch = true để nghe chậm 0.85x không bị méo/trầm giọng
 * - Chỉ phát khi người dùng bấm nút; tự động lùi mượt về speechSynthesis khi thiếu file hoặc trình duyệt chặn
 */
(function () {
  'use strict';

  const MANIFEST_URL = 'assets/audio/read-aloud/manifest.json';
  const sharedAudio = new Audio();
  let manifestData = null;
  let manifestPromise = null;
  let repeatTimer = null;
  let activeCleanup = null;
  let lastMode = 'idle';

  function applyPitchPreservation(audioEl, rate) {
    const r = Number(rate) > 0 ? Number(rate) : 1.0;
    audioEl.playbackRate = r;
    audioEl.defaultPlaybackRate = r;
    try {
      audioEl.preservesPitch = true;
      audioEl.mozPreservesPitch = true;
      audioEl.webkitPreservesPitch = true;
    } catch (_) {}
  }

  function clearAudioListeners() {
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
  }

  function stopAll() {
    if (repeatTimer) {
      clearTimeout(repeatTimer);
      repeatTimer = null;
    }
    clearAudioListeners();
    try {
      sharedAudio.pause();
      sharedAudio.currentTime = 0;
    } catch (_) {}
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    const fn = activeCleanup;
    activeCleanup = null;
    if (typeof fn === 'function') {
      try { fn(false); } catch (_) {}
    }
  }

  function loadManifest(force) {
    if (!force && manifestPromise) return manifestPromise;
    manifestPromise = fetch(MANIFEST_URL, { cache: 'no-cache' })
      .then(res => (res && res.ok ? res.json() : null))
      .then(data => {
        manifestData = (data && typeof data === 'object' && data.entries) ? data : { entries: {} };
        return manifestData;
      })
      .catch(() => {
        manifestData = { entries: {} };
        return manifestData;
      });
    return manifestPromise;
  }

  function getCachedReadAloudUrl(cardId) {
    const id = 'ra-' + String(cardId).padStart(2, '0');
    const entry = manifestData && manifestData.entries && manifestData.entries[id];
    if (entry && entry.file) {
      return 'assets/audio/read-aloud/' + String(entry.file).replace(/^\/+/, '');
    }
    return null;
  }

  async function getReadAloudUrl(cardId) {
    const cached = getCachedReadAloudUrl(cardId);
    if (cached) return cached;
    await loadManifest(false);
    return getCachedReadAloudUrl(cardId);
  }

  function speakTts({ text, lang = 'vi-VN', rate = 1.0, times = 1, gapMs = 700, onEnd, onMode, token }) {
    if (!('speechSynthesis' in window) || !text) {
      lastMode = 'none';
      if (token.active) {
        token.active = false;
        activeCleanup = null;
        if (typeof onEnd === 'function') onEnd(false);
      }
      return false;
    }
    lastMode = 'tts';
    if (typeof onMode === 'function') onMode('tts');
    let count = 0;
    const total = Math.max(1, Number(times) || 1);

    function speakOnce() {
      if (!token.active) return;
      const utter = new SpeechSynthesisUtterance(String(text));
      utter.lang = lang;
      utter.rate = Number(rate) > 0 ? Number(rate) : 1.0;
      utter.onend = () => {
        if (!token.active) return;
        count++;
        if (count < total) {
          repeatTimer = setTimeout(speakOnce, gapMs);
        } else {
          token.active = false;
          activeCleanup = null;
          if (typeof onEnd === 'function') onEnd(true);
        }
      };
      utter.onerror = () => {
        if (!token.active) return;
        token.active = false;
        activeCleanup = null;
        if (typeof onEnd === 'function') onEnd(false);
      };
      try {
        window.speechSynthesis.speak(utter);
      } catch (_) {
        token.active = false;
        activeCleanup = null;
        if (typeof onEnd === 'function') onEnd(false);
      }
    }

    speakOnce();
    return true;
  }

  function play(opts) {
    const cfg = opts || {};
    const {
      url = '',
      text = '',
      lang = 'vi-VN',
      rate = 1.0,
      times = 1,
      gapMs = 700,
      onEnd = null,
      onMode = null
    } = cfg;

    stopAll();

    const token = { active: true };
    activeCleanup = completed => {
      token.active = false;
      if (typeof onEnd === 'function') onEnd(Boolean(completed));
    };

    if (!url) {
      return speakTts({ text, lang, rate, times, gapMs, onEnd, onMode, token });
    }

    let count = 0;
    const total = Math.max(1, Number(times) || 1);
    let fellBack = false;

    const fallbackToTts = () => {
      if (fellBack || !token.active) return;
      fellBack = true;
      clearAudioListeners();
      try { sharedAudio.pause(); } catch (_) {}
      speakTts({
        text,
        lang,
        rate,
        times: Math.max(1, total - count),
        gapMs,
        onEnd,
        onMode,
        token
      });
    };

    function playOnce() {
      if (!token.active) return;
      clearAudioListeners();
      lastMode = 'mp3';
      if (typeof onMode === 'function') onMode('mp3');
      if (sharedAudio.getAttribute('data-req-url') !== url) {
        sharedAudio.src = url;
        sharedAudio.setAttribute('data-req-url', url);
      } else {
        try { sharedAudio.currentTime = 0; } catch (_) {}
      }
      applyPitchPreservation(sharedAudio, rate);

      sharedAudio.onended = () => {
        if (!token.active) return;
        count++;
        if (count < total) {
          repeatTimer = setTimeout(playOnce, gapMs);
        } else {
          token.active = false;
          activeCleanup = null;
          if (typeof onEnd === 'function') onEnd(true);
        }
      };
      sharedAudio.onerror = fallbackToTts;

      try {
        const p = sharedAudio.play();
        if (p && typeof p.catch === 'function') {
          p.catch(fallbackToTts);
        }
      } catch (_) {
        fallbackToTts();
      }
    }

    playOnce();
    return true;
  }

  loadManifest(false);

  window.PhongAudio = Object.freeze({
    play,
    stopAll,
    loadManifest,
    getReadAloudUrl,
    getCachedReadAloudUrl,
    getSharedAudio: () => sharedAudio,
    getLastMode: () => lastMode
  });
})();
