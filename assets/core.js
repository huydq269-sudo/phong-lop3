(function () {
  'use strict';

  const HUB_KEY = 'hub_v2_state';
  const LEGACY_KEYS = {
    ioe: 'ioe_grade3_practice_v1',
    mock: 'ioe_grade3_mock_draft_v33',
    hk1: 'phong_hk1_exams_v1',
    typing: 'be-tap-lai-v1',
    srs: 'phong_lop3_srs_v1'
  };
  const PHONG_WHITELIST = [HUB_KEY, LEGACY_KEYS.ioe, LEGACY_KEYS.mock, LEGACY_KEYS.hk1, LEGACY_KEYS.typing, LEGACY_KEYS.srs];

  const RANKS = [
    { name: 'Tân Binh', min: 0, ring: '#94A3B8', badge: '🌱', img: 'assets/v4/badges/rank-1.png' },
    { name: 'Tay Đua Nhí', min: 100, ring: '#38BDF8', badge: '🏎️', img: 'assets/v4/badges/rank-2.png' },
    { name: 'Chiến Binh Lớp 3', min: 300, ring: '#A78BFA', badge: '⚔️', img: 'assets/v4/badges/rank-3.png' },
    { name: 'Siêu Nhân Tri Thức', min: 600, ring: '#FBBF24', badge: '⚡', img: 'assets/v4/badges/rank-4.png' },
    { name: 'Trùm Cuối Vũ Trụ', min: 1000, ring: '#F43F5E', badge: '👑', img: 'assets/v4/badges/rank-5.png' }
  ];

  const AVATARS_CATALOG = [
    { id: 'avatar-rookie', name: 'Bé Phi Công', cost: 0, img: 'assets/v3/img/avatar-rookie.webp', desc: 'Mặc định miễn phí' },
    { id: 'avatar-hero', name: 'Siêu Nhân Nhí', cost: 50, img: 'assets/v3/img/avatar-hero.webp', desc: 'Áo choàng xanh vàng' },
    { id: 'avatar-astro', name: 'Phi Hành Gia Nhí', cost: 100, img: 'assets/v3/img/avatar-astro.webp', desc: 'Khám phá ngân hà' },
    { id: 'avatar-dragon', name: 'Rồng Con Đi Học', cost: 180, img: 'assets/v3/img/avatar-dragon.webp', desc: 'Đáng yêu siêu cấp' },
    { id: 'avatar-mecha', name: 'Robot Siêu Nhân', cost: 280, img: 'assets/v3/img/avatar-mecha.webp', desc: 'Chiến binh vàng xanh' }
  ];

  const CARS_CATALOG = [
    { id: 'car-red', name: 'Xe Đua Đỏ', cost: 0, rarity: 'common', rarityLabel: 'Thường', speed: 60, cool: 65, img: 'assets/v3/img/car-red.webp', desc: 'Siêu xe thể thao đỏ sọc vàng kinh điển' },
    { id: 'car-police', name: 'Xe Cảnh Sát Siêu Tốc', cost: 60, rarity: 'rare', rarityLabel: 'Hiếm', speed: 74, cool: 78, img: 'assets/v3/img/car-police.webp', desc: 'Đèn còi xanh đỏ tương lai rực rỡ' },
    { id: 'car-f1', name: 'Siêu Xe F1 Tia Chớp', cost: 120, rarity: 'epic', rarityLabel: 'Sử Thi', speed: 90, cool: 86, img: 'assets/v3/img/car-f1.webp', desc: 'Công thức 1 vàng xanh khí động học' },
    { id: 'car-tank', name: 'Xe Tăng Robot', cost: 200, rarity: 'epic', rarityLabel: 'Sử Thi', speed: 70, cool: 92, img: 'assets/v3/img/car-tank.webp', desc: 'Pháo tháp năng lượng lam siêu ngầu' },
    { id: 'car-rocket', name: 'Phi Thuyền Tên Lửa', cost: 320, rarity: 'legendary', rarityLabel: 'Huyền Thoại', speed: 98, cool: 96, img: 'assets/v3/img/car-rocket.webp', desc: 'Đuôi phản lực cầu vồng siêu thanh' },
    { id: 'car-dragon', name: 'Siêu Xe Rồng Lửa', cost: 450, rarity: 'legendary', rarityLabel: 'Huyền Thoại', speed: 100, cool: 100, img: 'assets/v3/img/car-dragon.webp', desc: 'Cánh gió vây rồng phát lửa cam rực rỡ' }
  ];

  const DEFAULT_REWARDS = [
    { id: 'rw-cartoon', title: 'Xem hoạt hình thêm 15 phút', icon: '📺', cost: 100 },
    { id: 'rw-snack', title: 'Chọn 1 món ăn vặt yêu thích', icon: '🍦', cost: 200 },
    { id: 'rw-park', title: 'Đi công viên / nhà sách cuối tuần', icon: '🎡', cost: 350 },
    { id: 'rw-toy', title: '1 món đồ chơi tự chọn', icon: '🧸', cost: 600 }
  ];

  function todayKey(offsetDays = 0) {
    const d = new Date(Date.now() + offsetDays * 86400000);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function defaultDaily() {
    return {
      date: todayKey(),
      ioeCorrect: 0,
      typingDone: 0,
      hk1Done: 0,
      ioeAwardedIds: {},
      claimed: { ioe_10: false, typing_1: false, hk1_1: false, chest: false }
    };
  }

  function defaultState() {
    return {
      version: 3,
      studentName: '',
      studentClass: '',
      coins: 0,
      lifetimeCoins: 0,
      awardedKeys: {},
      weakWords: [],
      weakKeys: {},
      ownedCars: ['car-red'],
      equippedCar: 'car-red',
      ownedAvatars: ['avatar-rookie'],
      equippedAvatar: 'avatar-rookie',
      streak: { count: 0, lastCompletedDate: '' },
      daily: defaultDaily(),
      rewards: DEFAULT_REWARDS.map(r => ({ ...r })),
      redeemHistory: [],
      unlockedHints: {},
      lastRankIndex: 0,
      parentMode: false,
      welcomeSeen: false,
      sfxEnabled: true,
      chatEnabled: true,
      chatQuickOnly: false,
      lastDuel: null,
      bossesDefeated: 0,
      weeklyGoal: 5,
      weeklyRewardNote: '',
      weeklyStats: null,
      trophies: [],
      lastBragAt: 0,
      braggedKeys: {},
      lastChatRoomId: null
    };
  }

  let hubState = defaultState();
  let toastTimer = null;
  let activeAudioBtn = null;
  let audioCtx = null;

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.warn('HubV2 storage save failed:', key, e);
    }
  }

  function getRankIndexFor(pts) {
    let idx = 0;
    for (let i = 0; i < RANKS.length; i++) {
      if (pts >= RANKS[i].min) idx = i;
    }
    return idx;
  }

  function ensureDailyCurrent() {
    const today = todayKey();
    const yesterday = todayKey(-1);
    if (!hubState.streak || typeof hubState.streak !== 'object') {
      hubState.streak = { count: 0, lastCompletedDate: '' };
    }
    if (hubState.streak.lastCompletedDate &&
        hubState.streak.lastCompletedDate !== today &&
        hubState.streak.lastCompletedDate !== yesterday) {
      hubState.streak.count = 0;
    }
    if (!hubState.daily || hubState.daily.date !== today) {
      hubState.daily = defaultDaily();
    } else {
      if (!hubState.daily.claimed) hubState.daily.claimed = { ioe_10: false, typing_1: false, hk1_1: false, chest: false };
      if (!hubState.daily.ioeAwardedIds) hubState.daily.ioeAwardedIds = {};
    }
  }

  function loadState() {
    const saved = readJson(HUB_KEY);
    if (saved && typeof saved === 'object') {
      hubState = Object.assign(defaultState(), saved);
      hubState.version = 3;
      if (!Array.isArray(hubState.weakWords)) hubState.weakWords = [];
      if (!hubState.awardedKeys || typeof hubState.awardedKeys !== 'object') hubState.awardedKeys = {};
      if (!hubState.weakKeys || typeof hubState.weakKeys !== 'object') hubState.weakKeys = {};
      if (typeof saved.lifetimeCoins !== 'number') {
        hubState.lifetimeCoins = Math.max(0, Number(hubState.coins) || 0);
      }
      if (!Array.isArray(hubState.ownedCars) || !hubState.ownedCars.length) hubState.ownedCars = ['car-red'];
      if (!hubState.ownedCars.includes('car-red')) hubState.ownedCars.unshift('car-red');
      if (!CARS_CATALOG.some(c => c.id === hubState.equippedCar)) hubState.equippedCar = 'car-red';
      if (!Array.isArray(hubState.ownedAvatars) || !hubState.ownedAvatars.length) hubState.ownedAvatars = ['avatar-rookie'];
      if (!hubState.ownedAvatars.includes('avatar-rookie')) hubState.ownedAvatars.unshift('avatar-rookie');
      if (!AVATARS_CATALOG.some(a => a.id === hubState.equippedAvatar)) hubState.equippedAvatar = 'avatar-rookie';
      if (!Array.isArray(hubState.rewards)) hubState.rewards = DEFAULT_REWARDS.map(r => ({ ...r }));
      if (!Array.isArray(hubState.redeemHistory)) hubState.redeemHistory = [];
      if (!hubState.unlockedHints || typeof hubState.unlockedHints !== 'object') hubState.unlockedHints = {};
      if (typeof saved.lastRankIndex !== 'number') hubState.lastRankIndex = getRankIndexFor(hubState.lifetimeCoins);
      hubState.sfxEnabled = saved.sfxEnabled !== false;
      hubState.chatEnabled = saved.chatEnabled !== false;
      hubState.chatQuickOnly = saved.chatQuickOnly === true;
      if (!saved.lastDuel || typeof saved.lastDuel !== 'object') hubState.lastDuel = null;
      hubState.bossesDefeated = Math.max(0, Number(saved.bossesDefeated) || 0);
      hubState.weeklyGoal = Math.max(1, Math.min(20, Number(saved.weeklyGoal) || 5));
      hubState.weeklyRewardNote = typeof saved.weeklyRewardNote === 'string' ? saved.weeklyRewardNote.slice(0, 140) : '';
      if (!saved.weeklyStats || typeof saved.weeklyStats !== 'object') hubState.weeklyStats = null;
      if (!Array.isArray(saved.trophies)) hubState.trophies = [];
      hubState.lastBragAt = Math.max(0, Number(saved.lastBragAt) || 0);
      if (!saved.braggedKeys || typeof saved.braggedKeys !== 'object') hubState.braggedKeys = {};
      hubState.lastChatRoomId = saved.lastChatRoomId ? String(saved.lastChatRoomId) : null;
    }
    ensureDailyCurrent();

    const ioeSaved = readJson(LEGACY_KEYS.ioe);
    const hk1Saved = readJson(LEGACY_KEYS.hk1);
    if (!hubState.studentName) {
      hubState.studentName = (hk1Saved?.studentName || ioeSaved?.studentName || '').trim();
    }
    if (!hubState.studentClass) {
      hubState.studentClass = (hk1Saved?.studentClass || ioeSaved?.studentClass || '').trim();
    }
    propagateProfileToLegacy();
    saveState();
  }

  function saveState() {
    writeJson(HUB_KEY, hubState);
  }

  function propagateProfileToLegacy() {
    ['ioe', 'hk1'].forEach(k => {
      const key = LEGACY_KEYS[k];
      const obj = readJson(key);
      if (obj && typeof obj === 'object') {
        let changed = false;
        if (hubState.studentName && obj.studentName !== hubState.studentName) {
          obj.studentName = hubState.studentName;
          changed = true;
        }
        if (hubState.studentClass && obj.studentClass !== hubState.studentClass) {
          obj.studentClass = hubState.studentClass;
          changed = true;
        }
        if (changed) writeJson(key, obj);
      }
    });
  }

  function showToast(msg) {
    let el = document.getElementById('hub-v2-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hub-v2-toast';
      el.className = 'hub-v2-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 3800);
  }

  function getRankInfo() {
    const pts = Math.max(0, Number(hubState.lifetimeCoins) || 0);
    const idx = getRankIndexFor(pts);
    const current = RANKS[idx];
    const next = RANKS[idx + 1] || null;
    const progressPct = next
      ? Math.min(100, Math.round(((pts - current.min) / Math.max(1, next.min - current.min)) * 100))
      : 100;
    return { index: idx, current, next, lifetimeCoins: pts, progressPct };
  }

  function getEquippedAvatarObj() {
    return AVATARS_CATALOG.find(a => a.id === hubState.equippedAvatar) || AVATARS_CATALOG[0];
  }

  function updateCoinsUI() {
    document.querySelectorAll('.hub-coins-badge').forEach(node => {
      const valNode = node.querySelector('.hub-coins-val');
      if (valNode) valNode.textContent = `${hubState.coins} Xu`;
      else node.textContent = `${hubState.coins} Xu`;
    });
    const rankInfo = getRankInfo();
    const av = getEquippedAvatarObj();
    document.querySelectorAll('.hub-avatar-ring').forEach(img => {
      if (img.getAttribute('src') !== av.img) img.src = av.img;
      img.style.setProperty('--rank-ring', rankInfo.current.ring);
    });
    document.querySelectorAll('.hub-rank-ico').forEach(img => {
      if (img.getAttribute('src') !== rankInfo.current.img) img.src = rankInfo.current.img;
      img.alt = rankInfo.current.name;
    });
    document.querySelectorAll('.hub-streak-chip').forEach(node => {
      const val = node.querySelector('.hub-streak-val');
      if (val) val.textContent = `${hubState.streak?.count || 0}`;
      else node.textContent = `${hubState.streak?.count || 0}`;
    });
  }

  function syncProfile(name, cls) {
    if (typeof name === 'string') hubState.studentName = name.trim();
    if (typeof cls === 'string') hubState.studentClass = cls.trim();
    saveState();
    propagateProfileToLegacy();
  }

  function isSfxEnabled() {
    return hubState.sfxEnabled !== false;
  }

  function updateSfxUI() {
    const on = isSfxEnabled();
    document.querySelectorAll('.hub-sfx-btn').forEach(btn => {
      btn.setAttribute('aria-pressed', String(on));
      btn.classList.toggle('muted', !on);
      btn.textContent = on ? '🔊' : '🔇';
      btn.title = on ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng';
    });
  }

  function setSfxEnabled(val) {
    hubState.sfxEnabled = Boolean(val);
    saveState();
    updateSfxUI();
    try {
      window.dispatchEvent(new CustomEvent('hub-sfx-change', { detail: { enabled: hubState.sfxEnabled } }));
    } catch (_) {}
    return hubState.sfxEnabled;
  }

  function toggleSfx() {
    return setSfxEnabled(!isSfxEnabled());
  }

  function playFanfareSound() {
    if (!isSfxEnabled()) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const now = audioCtx.currentTime + i * 0.09;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.001, now);
        g.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      });
    } catch (_) {}
  }

  function fireConfetti() {
    try {
      if (typeof window.confetti === 'function') {
        window.confetti({ particleCount: 80, spread: 72, origin: { y: 0.65 } });
      }
    } catch (_) {}
  }

  function mediaAvailable(key) {
    return Boolean(window.V3_MEDIA && window.V3_MEDIA[key] === true);
  }

  function showCutscenePopup({ mediaKey, videoSrc, fallbackImg, fallbackCarId, title, subtitle, badgeText, skipFanfare, bragMeta }) {
    let backdrop = document.getElementById('hub-v3-cutscene-backdrop');
    if (backdrop) backdrop.remove();

    backdrop = document.createElement('div');
    backdrop.id = 'hub-v3-cutscene-backdrop';
    backdrop.className = 'hub-v3-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');

    const card = document.createElement('div');
    card.className = 'hub-v3-cutscene-card';

    if (badgeText) {
      const tag = document.createElement('div');
      tag.style.cssText = 'display:inline-block;margin:0 auto;padding:4px 12px;border-radius:999px;background:#FEF08A;border:1.5px solid #D97706;color:#78350F;font-weight:800;font-size:0.84rem;';
      tag.textContent = badgeText;
      card.appendChild(tag);
    }

    const h = document.createElement('h2');
    h.style.cssText = 'margin:0;font-family:"Baloo 2","Be Vietnam Pro",sans-serif;font-size:1.5rem;font-weight:800;color:#1E3A8A;';
    h.textContent = title || '🎉 Tuyệt vời!';
    card.appendChild(h);

    const stage = document.createElement('div');
    stage.className = 'hub-v3-cutscene-stage';
    const resolvedSrc = videoSrc || (mediaKey && mediaAvailable(mediaKey) ? `assets/v3/media/${mediaKey}.mp4` : '');
    if (resolvedSrc) {
      const vid = document.createElement('video');
      vid.preload = 'none';
      vid.src = resolvedSrc;
      if (fallbackImg) vid.poster = fallbackImg;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.controls = true;
      vid.volume = 0.35;
      vid.onerror = () => {
        stage.replaceChildren(buildFallbackVisual(fallbackImg, fallbackCarId));
      };
      stage.appendChild(vid);
      vid.play().catch(() => {
        vid.muted = true;
        vid.play().catch(() => {});
      });
    } else {
      stage.appendChild(buildFallbackVisual(fallbackImg, fallbackCarId));
    }
    card.appendChild(stage);

    if (subtitle) {
      const p = document.createElement('p');
      p.style.cssText = 'margin:0;font-size:0.98rem;font-weight:600;color:#334155;';
      p.textContent = subtitle;
      card.appendChild(p);
    }

    const actRow = document.createElement('div');
    actRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;justify-content:center;align-items:center;';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'hub-v3-btn gold';
    closeBtn.style.cssText = 'padding:10px 20px;font-size:0.96rem;';
    closeBtn.textContent = '🎉 Tuyệt vời! Tiếp tục';
    const closeFn = () => {
      stage.querySelectorAll('video').forEach(v => { try { v.pause(); } catch (_) {} });
      backdrop.remove();
    };
    closeBtn.addEventListener('click', closeFn);
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop) closeFn();
    });

    if (bragMeta && isChatEnabled() && window.Leaderboard && typeof window.Leaderboard.createBragButton === 'function') {
      const bragBtn = window.Leaderboard.createBragButton(bragMeta);
      if (bragBtn) actRow.appendChild(bragBtn);
    }
    actRow.appendChild(closeBtn);
    card.appendChild(actRow);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
    if (!skipFanfare) {
      fireConfetti();
      playFanfareSound();
    }
  }

  function getCarObj(carId) {
    return CARS_CATALOG.find(c => c.id === carId) || CARS_CATALOG[0];
  }

  function getCarVisual(carId) {
    const car = getCarObj(carId);
    return `<img class="car-img" src="${car.img}" alt="${car.name}">`;
  }

  function buildFallbackVisual(fallbackImg, fallbackCarId) {
    if (fallbackCarId) {
      const car = getCarObj(fallbackCarId);
      const img = document.createElement('img');
      img.src = car.img;
      img.alt = car.name;
      img.className = 'car-cutscene-img bounce';
      return img;
    }
    const img = document.createElement('img');
    img.src = fallbackImg || 'assets/v3/img/avatar-hero.webp';
    img.alt = 'Chiến thắng';
    img.className = 'bounce';
    return img;
  }

  function addCoins(amount, reason, onceKey, opts) {
    const pts = Number(amount) || 0;
    if (pts <= 0) return { added: false, coins: hubState.coins };
    if (onceKey) {
      if (hubState.awardedKeys[onceKey]) {
        return { added: false, coins: hubState.coins };
      }
      hubState.awardedKeys[onceKey] = true;
    }
    hubState.coins += pts;
    hubState.lifetimeCoins = (Number(hubState.lifetimeCoins) || 0) + pts;

    const newRankIdx = getRankIndexFor(hubState.lifetimeCoins);
    const rankedUp = newRankIdx > (hubState.lastRankIndex || 0);
    if (rankedUp) hubState.lastRankIndex = newRankIdx;

    saveState();
    updateCoinsUI();
    window.Leaderboard?.scheduleSync?.();
    showToast(`+${pts} 🪙${reason ? ' · ' + reason : ''}`);

    if (rankedUp && !(opts && opts.silentRankUp)) {
      const r = RANKS[newRankIdx];
      showCutscenePopup({
        mediaKey: 'victory-hero',
        fallbackImg: getEquippedAvatarObj().img,
        title: `Lên Hạng ${r.badge} ${r.name}!`,
        subtitle: `Chúc mừng bé đã đạt mốc ${hubState.lifetimeCoins} Xu tích lũy!`,
        badgeText: '⚡ THĂNG HẠNG SIÊU NHÂN'
      });
    } else if (window.Sfx && typeof window.Sfx.coin === 'function') {
      window.Sfx.coin();
    }
    return { added: true, coins: hubState.coins, rankedUp };
  }

  function spendCoins(amount, reason) {
    const pts = Number(amount) || 0;
    if (pts <= 0) return { ok: true, coins: hubState.coins };
    if (hubState.coins < pts) {
      showToast(`Chưa đủ Xu! Bé cần ${pts} Xu (đang có ${hubState.coins} Xu).`);
      return { ok: false, coins: hubState.coins };
    }
    hubState.coins -= pts;
    saveState();
    updateCoinsUI();
    if (reason) showToast(`-${pts} 🪙 · ${reason}`);
    return { ok: true, coins: hubState.coins };
  }

  function recordMissionProgress(kind, delta = 1, uniqueKey) {
    ensureDailyCurrent();
    const d = hubState.daily;
    if (kind === 'ioe') {
      if (uniqueKey) {
        if (d.ioeAwardedIds[uniqueKey]) return;
        d.ioeAwardedIds[uniqueKey] = true;
      }
      d.ioeCorrect += Number(delta) || 1;
      if (d.ioeCorrect >= 10 && !d.claimed.ioe_10) {
        d.claimed.ioe_10 = true;
        addCoins(15, 'Xong nhiệm vụ 10 câu IOE', `m-ioe:${d.date}`, { silentRankUp: true });
      }
    } else if (kind === 'typing') {
      d.typingDone += Number(delta) || 1;
      if (d.typingDone >= 1 && !d.claimed.typing_1) {
        d.claimed.typing_1 = true;
        addCoins(15, 'Xong nhiệm vụ Gõ 10 ngón', `m-typ:${d.date}`, { silentRankUp: true });
      }
    } else if (kind === 'hk1') {
      d.hk1Done += Number(delta) || 1;
      if (d.hk1Done >= 1 && !d.claimed.hk1_1) {
        d.claimed.hk1_1 = true;
        addCoins(20, 'Xong nhiệm vụ Nộp đề Toán/TV', `m-hk1:${d.date}`, { silentRankUp: true });
      }
    }

    const doneCount = (d.claimed.ioe_10 ? 1 : 0) + (d.claimed.typing_1 ? 1 : 0) + (d.claimed.hk1_1 ? 1 : 0);
    if (doneCount >= 2 && hubState.streak.lastCompletedDate !== d.date) {
      hubState.streak.count = (hubState.streak.count || 0) + 1;
      hubState.streak.lastCompletedDate = d.date;
      showToast(`🔥 Tuyệt vời! Chuỗi học liên tục đạt ${hubState.streak.count} ngày!`);
    }
    if (doneCount === 3 && !d.claimed.chest) {
      d.claimed.chest = true;
      addCoins(25, 'Mở Rương Vàng 3/3 nhiệm vụ ngày', `m-chest:${d.date}`);
      showCutscenePopup({
        mediaKey: 'victory-hero',
        fallbackImg: 'assets/v3/img/avatar-hero.webp',
        title: 'Hoàn Thành 3/3 Nhiệm Vụ Hôm Nay!',
        subtitle: 'Mở khóa Rương Vàng (+25 🪙) và giữ vững ngọn lửa Streak!',
        badgeText: '🏆 RƯƠNG VÀNG CHIẾN THẮNG',
        bragMeta: {
          key: `chest:${d.date}`,
          title: 'Hoàn thành 3/3 Nhiệm vụ hôm nay!',
          subtitle: `Mở khóa Rương Vàng (+25 Xu) · Streak ${hubState.streak.count || 1} ngày!`,
          badge: '🏆 RƯƠNG VÀNG 3/3'
        }
      });
    }
    saveState();
    updateCoinsUI();
    window.Leaderboard?.scheduleSync?.();
  }

  /* ==================== 5 DETAILED RIGHT-FACING CAR SVGs ==================== */
  function getCarSvg(carId) {
    if (carId === 'car-police') {
      return `<svg class="car-svg" viewBox="0 0 140 72" aria-hidden="true">
        <ellipse cx="70" cy="66" rx="54" ry="5" fill="rgba(16, 32, 48, 0.34)"/>
        <rect x="61" y="10" width="16" height="6" rx="2.5" stroke="#16324F" stroke-width="2" class="car-police-flash"/>
        <path d="M18 46 C18 34 26 20 46 16 L76 16 C92 16 102 26 108 32 L125 36 C131 38 133 44 132 51 C131 55 127 56 122 56 L22 56 C17 56 16 51 18 46 Z" fill="#1E3A8A" stroke="#0F172A" stroke-width="3" stroke-linejoin="round"/>
        <path d="M40 34 L106 34 L123 40 L124 49 L22 49 L24 38 Z" fill="#FFFFFF" stroke="#0F172A" stroke-width="2"/>
        <polygon points="73,37 75,41 79,41 76,44 77,48 73,45 69,48 70,44 67,41 71,41" fill="#FACC15" stroke="#92400E" stroke-width="1"/>
        <path d="M44 20 L67 20 L67 33 L36 33 C38 25 41 21 44 20 Z" fill="#BAE6FD" stroke="#0F172A" stroke-width="2.2"/>
        <path d="M72 20 L82 20 C90 20 97 26 101 33 L72 33 Z" fill="#BAE6FD" stroke="#0F172A" stroke-width="2.2"/>
        <circle cx="40" cy="55" r="12.5" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
        <circle cx="40" cy="55" r="5.5" fill="#E2E8F0"/>
        <circle cx="104" cy="55" r="12.5" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
        <circle cx="104" cy="55" r="5.5" fill="#E2E8F0"/>
      </svg>`;
    }
    if (carId === 'car-f1') {
      return `<svg class="car-svg" viewBox="0 0 140 72" aria-hidden="true">
        <ellipse cx="72" cy="66" rx="56" ry="5" fill="rgba(16, 32, 48, 0.34)"/>
        <path d="M4 35 L15 31 L11 38 L19 41 L6 46 Z" fill="#FACC15" stroke="#CA8A04" stroke-width="1.4"/>
        <path d="M12 24 L26 24 L29 39 L16 39 Z" fill="#2563EB" stroke="#0F172A" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M18 48 L36 28 L76 26 L104 35 L134 44 L132 53 L20 53 Z" fill="#FACC15" stroke="#0F172A" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M38 41 L98 41" stroke="#2563EB" stroke-width="5.5" stroke-linecap="round"/>
        <circle cx="66" cy="24" r="8" fill="#EF4444" stroke="#0F172A" stroke-width="2.2"/>
        <path d="M68 20 L74 23 L68 26 Z" fill="#E0F2FE"/>
        <circle cx="38" cy="53" r="13" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
        <circle cx="38" cy="53" r="5.5" fill="#FACC15"/>
        <circle cx="108" cy="53" r="12.5" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
        <circle cx="108" cy="53" r="5.5" fill="#FACC15"/>
      </svg>`;
    }
    if (carId === 'car-tank') {
      return `<svg class="car-svg" viewBox="0 0 140 72" aria-hidden="true">
        <ellipse cx="70" cy="66" rx="54" ry="5" fill="rgba(16, 32, 48, 0.34)"/>
        <circle cx="10" cy="36" r="5" fill="#E2E8F0" opacity="0.85"/>
        <circle cx="18" cy="30" r="7" fill="#CBD5E1" opacity="0.75"/>
        <rect x="78" y="18" width="52" height="8" rx="4" fill="#475569" stroke="#0F172A" stroke-width="2.4"/>
        <rect x="40" y="12" width="46" height="20" rx="8" fill="#16A34A" stroke="#0F172A" stroke-width="2.6"/>
        <circle cx="56" cy="22" r="4.5" fill="#FACC15" stroke="#0F172A" stroke-width="1.6"/>
        <path d="M22 44 L30 30 L108 30 L122 44 L118 54 L22 54 Z" fill="#22C55E" stroke="#0F172A" stroke-width="2.8" stroke-linejoin="round"/>
        <rect x="20" y="45" width="100" height="19" rx="9.5" fill="#334155" stroke="#0F172A" stroke-width="2.8"/>
        <circle cx="34" cy="54.5" r="5.5" fill="#CBD5E1"/>
        <circle cx="58" cy="54.5" r="5.5" fill="#CBD5E1"/>
        <circle cx="82" cy="54.5" r="5.5" fill="#CBD5E1"/>
        <circle cx="106" cy="54.5" r="5.5" fill="#CBD5E1"/>
      </svg>`;
    }
    if (carId === 'car-rocket') {
      return `<svg class="car-svg" viewBox="0 0 140 72" aria-hidden="true">
        <ellipse cx="74" cy="66" rx="50" ry="4.5" fill="rgba(16, 32, 48, 0.28)"/>
        <path d="M3 40 L24 32 L24 48 Z" fill="#F97316"/>
        <path d="M8 40 L24 35 L24 45 Z" fill="#FACC15"/>
        <path d="M12 40 L24 38 L24 42 Z" fill="#38BDF8"/>
        <path d="M24 22 L42 32 L24 32 Z" fill="#EC4899" stroke="#0F172A" stroke-width="2"/>
        <path d="M24 58 L42 48 L24 48 Z" fill="#EC4899" stroke="#0F172A" stroke-width="2"/>
        <path d="M24 30 C44 22 86 22 114 31 L135 40 L114 49 C86 58 44 58 24 50 Z" fill="#F8FAFC" stroke="#0F172A" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M108 29 L135 40 L108 51 Z" fill="#EF4444" stroke="#0F172A" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="76" cy="39" rx="14" ry="8" fill="#38BDF8" stroke="#0F172A" stroke-width="2.4"/>
        <circle cx="72" cy="37" r="3" fill="#FFFFFF" opacity="0.8"/>
        <circle cx="48" cy="56" r="8.5" fill="#1E293B" stroke="#0F172A" stroke-width="2.4"/>
        <circle cx="96" cy="56" r="8.5" fill="#1E293B" stroke="#0F172A" stroke-width="2.4"/>
      </svg>`;
    }
    // Default car-red: exact original V1/V2 car SVG
    return `<svg class="car-svg" viewBox="0 0 140 72" aria-hidden="true">
      <ellipse cx="70" cy="66" rx="54" ry="5" fill="rgba(16, 32, 48, 0.34)"/>
      <path d="M12 27 L24 27 L29 36 L19 36 Z" fill="#D93B26" stroke="#16324F" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="8" y="22" width="18" height="6" rx="3" fill="#FFCA3A" stroke="#16324F" stroke-width="2.4"/>
      <path d="M18 46 C18 34 26 20 46 16 L76 16 C92 16 102 26 108 32 L125 36 C131 38 133 44 132 51 C131 55 127 56 122 56 L22 56 C17 56 16 51 18 46 Z" fill="#FF5A36" stroke="#16324F" stroke-width="3" stroke-linejoin="round"/>
      <path d="M20 45 L130 45" stroke="#FFCA3A" stroke-width="5" stroke-linecap="round"/>
      <path d="M44 21 L67 21 L67 34 L36 34 C38 26 41 22 44 21 Z" fill="#BCEEFF" stroke="#16324F" stroke-width="2.4"/>
      <path d="M72 21 L82 21 C90 21 97 27 101 34 L72 34 Z" fill="#BCEEFF" stroke="#16324F" stroke-width="2.4"/>
      <circle cx="40" cy="55" r="12.5" fill="#2E3F52" stroke="#16324F" stroke-width="3"/>
      <circle cx="40" cy="55" r="5.5" fill="#DCE8F2"/>
      <circle cx="104" cy="55" r="12.5" fill="#2E3F52" stroke="#16324F" stroke-width="3"/>
      <circle cx="104" cy="55" r="5.5" fill="#DCE8F2"/>
    </svg>`;
  }

  /* ==================== PARENT GATE FOR SHOP REWARDS ==================== */
  function askParentMathGate(titleText, descText, onSuccess) {
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 6 + Math.floor(Math.random() * 4);
    const expected = a * b;

    const backdrop = document.createElement('div');
    backdrop.className = 'hub-v3-backdrop';
    backdrop.id = 'hub-v3-parent-gate';

    const card = document.createElement('div');
    card.className = 'hub-v3-dialog';
    card.style.maxWidth = '420px';

    const head = document.createElement('div');
    head.className = 'hub-v3-dialog-head';
    head.innerHTML = `<h2>🔒 ${titleText}</h2>`;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'hub-v3-close';
    closeBtn.textContent = 'Đóng';
    closeBtn.addEventListener('click', () => backdrop.remove());
    head.appendChild(closeBtn);

    const p = document.createElement('p');
    p.style.margin = '0';
    p.textContent = `${descText} Bố mẹ trả lời nhanh: ${a} × ${b} = ?`;

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'numeric';
    input.id = 'hub-v3-gate-input';
    input.placeholder = 'Nhập đáp số...';
    input.style.cssText = 'padding:9px 12px;border:2px solid #93C5FD;border-radius:10px;font-weight:800;font-size:1.05rem;';

    const err = document.createElement('p');
    err.id = 'hub-v3-gate-err';
    err.style.cssText = 'margin:0;color:#DC2626;font-weight:700;';
    err.hidden = true;

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'hub-v3-btn green';
    okBtn.id = 'hub-v3-gate-submit';
    okBtn.textContent = '✅ Xác nhận';
    okBtn.addEventListener('click', () => {
      const val = Number(String(input.value || '').trim());
      if (val !== expected) {
        err.textContent = 'Chưa đúng rồi! Nhờ bố mẹ kiểm tra lại nhé.';
        err.hidden = false;
        return;
      }
      backdrop.remove();
      onSuccess();
    });

    card.append(head, p, input, err, okBtn);
    backdrop.appendChild(card);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) backdrop.remove(); });
    document.body.appendChild(backdrop);
    input.focus();
  }

  /* ==================== MISSIONS & RANKS MODAL ==================== */
  function openMissionsModal() {
    ensureDailyCurrent();
    let backdrop = document.getElementById('hub-v3-missions-modal');
    if (backdrop) backdrop.remove();

    backdrop = document.createElement('div');
    backdrop.id = 'hub-v3-missions-modal';
    backdrop.className = 'hub-v3-backdrop';

    const dialog = document.createElement('div');
    dialog.className = 'hub-v3-dialog hub-arcade';

    const head = document.createElement('div');
    head.className = 'hub-v3-dialog-head';
    head.innerHTML = `<h2><img class="hub-ico-lg" src="assets/v3/img/ui-flame.webp" alt=""> Nhiệm Vụ Hôm Nay &amp; Danh Hiệu</h2>`;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'hub-v3-close';
    closeBtn.textContent = '✕ Đóng';
    closeBtn.addEventListener('click', () => backdrop.remove());
    head.appendChild(closeBtn);

    const rank = getRankInfo();
    const av = getEquippedAvatarObj();
    const banner = document.createElement('div');
    banner.className = 'hub-v3-rank-banner';
    const avImg = document.createElement('img');
    avImg.src = av.img;
    avImg.alt = av.name;
    avImg.className = 'hub-mission-av';
    avImg.style.setProperty('--rank-ring', rank.current.ring);

    const rkImg = document.createElement('img');
    rkImg.src = rank.current.img;
    rkImg.alt = rank.current.name;
    rkImg.className = 'hub-mission-rank-badge';

    const infoDiv = document.createElement('div');
    infoDiv.style.flex = '1';
    infoDiv.style.minWidth = '200px';
    infoDiv.innerHTML = `
      <div class="hub-rank-title">Hạng hiện tại: ${rank.current.name}</div>
      <div class="hub-rank-sub">
        Tích lũy: <strong>${rank.lifetimeCoins} Xu</strong> ·
        ${rank.next ? `Còn <strong>${rank.next.min - rank.lifetimeCoins} Xu</strong> lên ${rank.next.name}` : 'Đã đạt hạng cao nhất!'}
        · Chuỗi: <strong>${hubState.streak.count} ngày</strong>
      </div>
      <div class="hub-v3-progress-track"><div class="hub-v3-progress-fill" style="width:${rank.progressPct}%"></div></div>
    `;
    banner.append(avImg, rkImg, infoDiv);

    const d = hubState.daily;
    const missions = [
      { icon: 'assets/v4/icons/ioe.png', title: 'Làm đúng 10 câu IOE Tiếng Anh', cur: Math.min(10, d.ioeCorrect), target: 10, bonus: '+15 Xu', done: d.claimed.ioe_10, go: [{ href: 'ioe.html', label: 'Làm luôn' }] },
      { icon: 'assets/v4/icons/typing.png', title: 'Hoàn thành 1 bài Gõ 10 ngón / Từ yếu', cur: Math.min(1, d.typingDone), target: 1, bonus: '+15 Xu', done: d.claimed.typing_1, go: [{ href: 'b_t_p_l_i_luy_n_g_10_ng_n.html', label: 'Làm luôn' }] },
      { icon: 'assets/v4/icons/toan.png', title: 'Nộp 1 đề Toán hoặc Tiếng Việt HK1', cur: Math.min(1, d.hk1Done), target: 1, bonus: '+20 Xu', done: d.claimed.hk1_1, go: [{ href: 'toan.html', label: 'Toán' }, { href: 'tieng-viet.html', label: 'Tiếng Việt' }] }
    ];
    const currentPage = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

    const listWrap = document.createElement('div');
    listWrap.style.cssText = 'display:grid;gap:9px;';
    missions.forEach(m => {
      const pct = Math.min(100, Math.round((m.cur / m.target) * 100));
      const row = document.createElement('div');
      row.className = 'hub-v3-mission-row' + (m.done ? ' done' : '');
      row.innerHTML = `
        <div class="hub-mission-left">
          <img class="hub-mission-ico" src="${m.icon}" alt="">
          <div style="flex:1;min-width:0;">
            <strong class="hub-mission-title">${m.title}</strong>
            <div class="hub-mission-meta">Tiến độ: ${m.cur} / ${m.target}</div>
            <div class="hub-mini-bar"><span style="width:${pct}%"></span></div>
          </div>
        </div>
        <div class="hub-mission-right">
          <span class="hub-mission-reward ${m.done ? 'done' : ''}">
            <img class="hub-ico-sm" src="assets/v3/img/ui-coin.webp" alt="">
            ${m.done ? '✅ Đã nhận ' + m.bonus : 'Thưởng ' + m.bonus}
          </span>
        </div>
      `;
      if (!m.done && Array.isArray(m.go)) {
        const goWrap = document.createElement('div');
        goWrap.className = 'hub-mission-go-wrap';
        m.go.forEach(g => {
          const link = document.createElement('a');
          link.className = 'hub-mission-go';
          link.href = g.href;
          link.textContent = g.label + ' →';
          // Đang ở đúng trang rồi thì chỉ cần đóng cửa sổ để bé làm tiếp
          if (g.href.toLowerCase() === currentPage) {
            link.addEventListener('click', e => {
              e.preventDefault();
              backdrop.remove();
            });
          }
          goWrap.appendChild(link);
        });
        row.querySelector('.hub-mission-right').appendChild(goWrap);
      }
      listWrap.appendChild(row);
    });

    const doneCnt = missions.filter(m => m.done).length;
    const chestNote = document.createElement('div');
    chestNote.className = 'hub-chest-card' + (doneCnt >= 3 ? ' open' : '');
    const chestImg = doneCnt >= 3 ? 'assets/v3/img/ui-chest-open.webp' : 'assets/v3/img/ui-chest-closed.webp';
    chestNote.innerHTML = `
      <img class="hub-chest-img" src="${chestImg}" alt="Rương Vàng">
      <div>
        <strong>${doneCnt >= 3 ? 'Rương Vàng Đã Mở (+25 Xu)!' : `Rương Kho Báu Ngày (${doneCnt}/3)`}</strong>
        <div class="hub-chest-sub">${doneCnt >= 3
          ? 'Tuyệt vời! Hôm nay bé đã xong 3/3 nhiệm vụ và thắp sáng ngọn lửa Streak!'
          : 'Xong từ 2/3 nhiệm vụ để giữ 🔥 Streak; hoàn thành 3/3 mở Rương Vàng (+25 Xu)!'}</div>
      </div>
    `;

    const rankRow = document.createElement('div');
    rankRow.className = 'hub-ranks-ladder';
    RANKS.forEach((rk, i) => {
      const tag = document.createElement('span');
      tag.className = 'hub-rank-pill' + (i === rank.index ? ' current' : (i < rank.index ? ' unlocked' : ''));
      tag.innerHTML = `<img src="${rk.img}" alt=""> <span>${rk.name} (${rk.min}+)</span>`;
      rankRow.appendChild(tag);
    });

    const welcomeBtn = document.createElement('button');
    welcomeBtn.type = 'button';
    welcomeBtn.id = 'hub-replay-welcome-btn';
    welcomeBtn.className = 'hub-welcome-replay-btn';
    welcomeBtn.textContent = '👋 Nghe lại lời chào & cổ vũ của Phong';
    welcomeBtn.addEventListener('click', () => {
      backdrop.remove();
      openWelcomeModal('welcome');
    });

    dialog.append(head, banner, listWrap, chestNote, rankRow, welcomeBtn);
    backdrop.appendChild(dialog);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) backdrop.remove(); });
    document.body.appendChild(backdrop);

    if (window.gsap) {
      try {
        window.gsap.fromTo(dialog.querySelectorAll('.hub-v3-mission-row, .hub-rank-pill'),
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.28, stagger: 0.04, ease: 'back.out(1.3)', clearProps: 'transform,opacity' }
        );
      } catch (_) {}
    }
  }

  /* ==================== 3-TAB ARCADE SHOP MODAL ==================== */
  function openShopModal(initialTab = 'cars') {
    let currentTab = initialTab;
    let backdrop = document.getElementById('hub-v3-shop-modal');
    if (backdrop) backdrop.remove();

    backdrop = document.createElement('div');
    backdrop.id = 'hub-v3-shop-modal';
    backdrop.className = 'hub-v3-backdrop';

    const dialog = document.createElement('div');
    dialog.className = 'hub-v3-dialog hub-arcade hub-shop-dialog';
    backdrop.appendChild(dialog);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) backdrop.remove(); });
    document.body.appendChild(backdrop);

    function renderShop() {
      dialog.replaceChildren();

      const head = document.createElement('div');
      head.className = 'hub-arcade-banner';
      head.style.backgroundImage = "linear-gradient(105deg, rgba(15, 23, 42, 0.88) 0%, rgba(30, 27, 75, 0.72) 55%, rgba(15, 23, 42, 0.9) 100%), url('assets/v3/img/banner-garage.webp')";
      head.innerHTML = `
        <div class="hub-banner-left">
          <div class="hub-banner-kicker">ARCADE GARAGE V3.1</div>
          <h2 style="display:flex;align-items:center;gap:8px;"><img class="hub-ico-lg" src="assets/v3/img/ui-chest-open.webp" alt=""> Cửa Hàng Siêu Cấp</h2>
        </div>
        <div class="hub-banner-right">
          <span class="hub-arcade-coin-pill">
            <img class="hub-ico" src="assets/v3/img/ui-coin.webp" alt="">
            <span>${hubState.coins} Xu</span>
          </span>
        </div>
      `;
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'hub-v3-close';
      closeBtn.textContent = '✕ Đóng';
      closeBtn.addEventListener('click', () => backdrop.remove());
      head.querySelector('.hub-banner-right').appendChild(closeBtn);

      const tabs = document.createElement('div');
      tabs.className = 'hub-v3-tabs';
      [
        { id: 'cars', label: '🏎️ Gara Siêu Xe' },
        { id: 'avatars', label: '🦸 Avatar Chiến Binh' },
        { id: 'rewards', label: '🎁 Đổi Quà Ngoài Đời' }
      ].forEach(t => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'hub-v3-tab' + (currentTab === t.id ? ' active' : '');
        b.textContent = t.label;
        b.addEventListener('click', () => { currentTab = t.id; renderShop(); });
        tabs.appendChild(b);
      });

      const body = document.createElement('div');

      if (currentTab === 'cars') {
        const grid = document.createElement('div');
        grid.className = 'hub-v3-grid hub-cars-grid';
        CARS_CATALOG.forEach(car => {
          const owned = hubState.ownedCars.includes(car.id);
          const equipped = hubState.equippedCar === car.id;
          const card = document.createElement('div');
          card.className = `hub-v3-card hub-car-card rarity-${car.rarity}${equipped ? ' equipped' : ''}`;

          const topMeta = document.createElement('div');
          topMeta.className = 'hub-card-top';
          topMeta.innerHTML = `<span class="hub-rarity-pill ${car.rarity}">${car.rarityLabel}</span>${equipped ? '<span class="hub-equipped-tag">★ ĐANG LÁI</span>' : ''}`;

          const prev = document.createElement('div');
          prev.className = 'hub-v3-preview hub-car-stage';
          prev.innerHTML = `<div class="hub-spotlight" aria-hidden="true"></div><img class="hub-car-preview-img" src="${car.img}" alt="${car.name}">`;

          const title = document.createElement('div');
          title.className = 'hub-card-info';
          title.innerHTML = `<strong>${car.name}</strong><div class="hub-card-desc">${car.desc}</div>`;

          const stats = document.createElement('div');
          stats.className = 'hub-car-stats';
          stats.innerHTML = `
            <div class="hub-stat-row"><span>Tốc độ</span><div class="hub-stat-track"><i style="width:${car.speed}%"></i></div><b>${car.speed}</b></div>
            <div class="hub-stat-row"><span>Độ ngầu</span><div class="hub-stat-track cool"><i style="width:${car.cool}%"></i></div><b>${car.cool}</b></div>
          `;

          const btn = document.createElement('button');
          btn.type = 'button';
          if (equipped) {
            btn.className = 'hub-v3-btn green';
            btn.textContent = '✅ Đang lái trên đường đua';
            btn.disabled = true;
          } else if (owned) {
            btn.className = 'hub-v3-btn';
            btn.textContent = '🚗 Chọn lái xe này';
            btn.addEventListener('click', () => {
              hubState.equippedCar = car.id;
              saveState();
              window.Leaderboard?.scheduleSync?.();
              window.dispatchEvent(new CustomEvent('hub:car-changed', { detail: { carId: car.id } }));
              showToast(`🏎️ Đã đổi sang ${car.name}!`);
              renderShop();
            });
          } else {
            btn.className = 'hub-v3-btn gold';
            btn.innerHTML = `🔓 Mở khóa (${car.cost} <img class="hub-ico-sm" src="assets/v3/img/ui-coin.webp" alt="Xu">)`;
            btn.addEventListener('click', () => {
              const res = spendCoins(car.cost, `Mở khóa ${car.name}`);
              if (!res.ok) return;
              hubState.ownedCars.push(car.id);
              hubState.equippedCar = car.id;
              saveState();
              window.Leaderboard?.scheduleSync?.();
              window.dispatchEvent(new CustomEvent('hub:car-changed', { detail: { carId: car.id } }));
              renderShop();
              showCutscenePopup({
                mediaKey: 'car-turbo',
                fallbackCarId: car.id,
                title: `Mở Khóa ${car.name}!`,
                subtitle: 'Siêu xe 3D mới đã vào gara và sẵn sàng lăn bánh ở Bé Tập Lái!',
                badgeText: '🏎️ SIÊU XE MỚI',
                bragMeta: {
                  key: 'unlock-car:' + car.id,
                  title: `Mở khóa ${car.name}!`,
                  subtitle: `Vừa tậu siêu xe ${car.name} trong Cửa Hàng!`,
                  badge: '🏎️ SIÊU XE MỚI',
                  carId: car.id
                }
              });
            });
          }

          card.append(topMeta, prev, title, stats, btn);
          grid.appendChild(card);
        });
        body.appendChild(grid);
      } else if (currentTab === 'avatars') {
        const grid = document.createElement('div');
        grid.className = 'hub-v3-grid hub-avatars-grid';
        AVATARS_CATALOG.forEach(av => {
          const owned = hubState.ownedAvatars.includes(av.id);
          const equipped = hubState.equippedAvatar === av.id;
          const card = document.createElement('div');
          card.className = 'hub-v3-card hub-avatar-card' + (equipped ? ' equipped' : '');

          const prev = document.createElement('div');
          prev.className = 'hub-v3-preview hub-avatar-stage';
          prev.innerHTML = `<div class="hub-spotlight" aria-hidden="true"></div><img src="${av.img}" alt="${av.name}">`;

          const title = document.createElement('div');
          title.className = 'hub-card-info';
          title.innerHTML = `<strong>${av.name}</strong><div class="hub-card-desc">${av.desc}</div>`;

          const btn = document.createElement('button');
          btn.type = 'button';
          if (equipped) {
            btn.className = 'hub-v3-btn green';
            btn.textContent = '✅ Đang dùng';
            btn.disabled = true;
          } else if (owned) {
            btn.className = 'hub-v3-btn';
            btn.textContent = '✨ Trang bị Avatar';
            btn.addEventListener('click', () => {
              hubState.equippedAvatar = av.id;
              saveState();
              updateCoinsUI();
              window.Leaderboard?.scheduleSync?.();
              showToast(`🦸 Đã trang bị Avatar ${av.name}!`);
              renderShop();
            });
          } else {
            btn.className = 'hub-v3-btn gold';
            btn.innerHTML = `🔓 Mua (${av.cost} <img class="hub-ico-sm" src="assets/v3/img/ui-coin.webp" alt="Xu">)`;
            btn.addEventListener('click', () => {
              const res = spendCoins(av.cost, `Mua Avatar ${av.name}`);
              if (!res.ok) return;
              hubState.ownedAvatars.push(av.id);
              hubState.equippedAvatar = av.id;
              saveState();
              updateCoinsUI();
              window.Leaderboard?.scheduleSync?.();
              renderShop();
              showCutscenePopup({
                mediaKey: 'victory-hero',
                fallbackImg: av.img,
                title: `Sở Hữu ${av.name}!`,
                subtitle: 'Avatar mới đã được gắn lên góc trên màn hình của bé!',
                badgeText: '🦸 CHIẾN BINH MỚI',
                bragMeta: {
                  key: 'unlock-avatar:' + av.id,
                  title: `Mở khóa Avatar ${av.name}!`,
                  subtitle: `Vừa tậu chiến binh ${av.name} trong Cửa Hàng!`,
                  badge: '🦸 AVATAR MỚI',
                  avatarId: av.id
                }
              });
            });
          }
          card.append(prev, title, btn);
          grid.appendChild(card);
        });
        body.appendChild(grid);
      } else {
        const topNote = document.createElement('div');
        topNote.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;';
        topNote.innerHTML = `<span class="hub-reward-note">Quà ngoài đời cần có bố mẹ nhập phép nhân xác nhận trước khi trừ Xu.</span>`;
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'hub-v3-btn soft';
        editBtn.textContent = '⚙️ Bố mẹ tùy chỉnh quà';
        editBtn.addEventListener('click', () => {
          askParentMathGate('Tùy chỉnh danh sách quà', 'Mở quyền chỉnh sửa quà cho phụ huynh.', () => {
            openRewardEditorModal(renderShop);
          });
        });
        topNote.appendChild(editBtn);

        const grid = document.createElement('div');
        grid.className = 'hub-v3-grid hub-rewards-grid';
        hubState.rewards.forEach(rw => {
          const card = document.createElement('div');
          card.className = 'hub-v3-card hub-reward-card';
          card.innerHTML = `
            <div class="hub-reward-icon">${rw.icon || '🎁'}</div>
            <div class="hub-card-info">
              <strong>${rw.title}</strong>
              <div class="hub-reward-price"><img class="hub-ico-sm" src="assets/v3/img/ui-coin.webp" alt=""> ${rw.cost} Xu</div>
            </div>
          `;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'hub-v3-btn gold';
          btn.textContent = `🎁 Đổi quà (${rw.cost} Xu)`;
          btn.addEventListener('click', () => {
            if (hubState.coins < rw.cost) {
              showToast(`Chưa đủ Xu để đổi "${rw.title}" (cần ${rw.cost} Xu).`);
              return;
            }
            askParentMathGate('Xác nhận đổi quà cho bé', `Đổi "${rw.title}" (${rw.cost} Xu).`, () => {
              const res = spendCoins(rw.cost, `Đổi quà: ${rw.title}`);
              if (!res.ok) return;
              hubState.redeemHistory.unshift({
                id: rw.id,
                title: rw.title,
                cost: rw.cost,
                redeemedAt: new Date().toLocaleString('vi-VN')
              });
              if (hubState.redeemHistory.length > 30) hubState.redeemHistory.length = 30;
              saveState();
              renderShop();
              fireConfetti();
              playFanfareSound();
            });
          });
          card.appendChild(btn);
          grid.appendChild(card);
        });

        const hist = document.createElement('div');
        hist.className = 'hub-redeem-hist';
        hist.innerHTML = `<strong>📜 Lịch sử đổi quà (${hubState.redeemHistory.length}):</strong>`;
        if (hubState.redeemHistory.length) {
          const ul = document.createElement('ul');
          hubState.redeemHistory.slice(0, 6).forEach(item => {
            const li = document.createElement('li');
            li.textContent = `${item.title} (-${item.cost} Xu) · ${item.redeemedAt}`;
            ul.appendChild(li);
          });
          hist.appendChild(ul);
        }

        body.append(topNote, grid, hist);
      }

      dialog.append(head, tabs, body);
      if (window.gsap) {
        try {
          window.gsap.fromTo(dialog.querySelectorAll('.hub-v3-card'),
            { y: 14, opacity: 0, scale: 0.96 },
            { y: 0, opacity: 1, scale: 1, duration: 0.28, stagger: 0.045, ease: 'back.out(1.4)', clearProps: 'transform,opacity' }
          );
        } catch (_) {}
      }
    }

    renderShop();
  }

  function openRewardEditorModal(onDone) {
    const backdrop = document.createElement('div');
    backdrop.className = 'hub-v3-backdrop';
    const card = document.createElement('div');
    card.className = 'hub-v3-dialog';
    card.style.maxWidth = '520px';

    function renderEditor() {
      card.replaceChildren();
      const head = document.createElement('div');
      head.className = 'hub-v3-dialog-head';
      head.innerHTML = '<h2>⚙️ Bố mẹ tùy chỉnh quà</h2>';
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'hub-v3-close';
      closeBtn.textContent = 'Xong';
      closeBtn.addEventListener('click', () => {
        backdrop.remove();
        if (typeof onDone === 'function') onDone();
      });
      head.appendChild(closeBtn);
      card.appendChild(head);

      hubState.rewards.forEach((rw, idx) => {
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;gap:6px;align-items:center;';
        const titleIn = document.createElement('input');
        titleIn.type = 'text';
        titleIn.value = rw.title;
        titleIn.style.cssText = 'flex:1;padding:6px 8px;border:1.5px solid #CBD5E1;border-radius:8px;';
        titleIn.addEventListener('change', () => { rw.title = titleIn.value.trim() || rw.title; saveState(); });

        const costIn = document.createElement('input');
        costIn.type = 'number';
        costIn.value = rw.cost;
        costIn.style.cssText = 'width:76px;padding:6px 8px;border:1.5px solid #CBD5E1;border-radius:8px;';
        costIn.addEventListener('change', () => { rw.cost = Math.max(10, Number(costIn.value) || 50); saveState(); });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'hub-v3-btn danger';
        delBtn.textContent = 'Xóa';
        delBtn.addEventListener('click', () => {
          hubState.rewards.splice(idx, 1);
          saveState();
          renderEditor();
        });
        row.append(titleIn, costIn, delBtn);
        card.appendChild(row);
      });

      const addRow = document.createElement('div');
      addRow.style.cssText = 'display:flex;gap:6px;padding-top:8px;border-top:1px solid #E2E8F0;';
      const newTitle = document.createElement('input');
      newTitle.placeholder = 'Tên quà mới...';
      newTitle.style.cssText = 'flex:1;padding:6px 8px;border:1.5px solid #93C5FD;border-radius:8px;';
      const newCost = document.createElement('input');
      newCost.type = 'number';
      newCost.value = '150';
      newCost.style.cssText = 'width:76px;padding:6px 8px;border:1.5px solid #93C5FD;border-radius:8px;';
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'hub-v3-btn';
      addBtn.textContent = '+ Thêm';
      addBtn.addEventListener('click', () => {
        const t = newTitle.value.trim();
        if (!t) return;
        hubState.rewards.push({ id: 'rw-' + Date.now(), title: t, icon: '🎁', cost: Math.max(10, Number(newCost.value) || 100) });
        saveState();
        renderEditor();
      });
      addRow.append(newTitle, newCost, addBtn);
      card.appendChild(addRow);
    }

    renderEditor();
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
  }

  /* ==================== BOSS ARENA HUD ==================== */
  const ARENA_BG = {
    'boss-dragon': 'assets/v3/img/bg-arena-dragon.webp',
    'boss-slime': 'assets/v3/img/bg-arena-slime.webp',
    'boss-robot': 'assets/v3/img/bg-arena-robot.webp'
  };

  const MONSTER_PACK = {
    dragon: {
      healthy: 'assets/v4/monsters/dragon-healthy.png',
      hit: 'assets/v4/monsters/dragon-hit.png',
      defeat: 'assets/v4/monsters/dragon-defeat.png',
      video: 'assets/v4/monsters/dragon-defeat.mp4',
      mediaKey: 'v4-dragon-defeat',
      bg: 'assets/v3/img/bg-arena-dragon.webp'
    },
    math: {
      healthy: 'assets/v4/monsters/math-healthy.png',
      hit: 'assets/v4/monsters/math-hit.png',
      defeat: 'assets/v4/monsters/math-defeat.png',
      video: 'assets/v4/monsters/math-defeat.mp4',
      mediaKey: 'v4-math-defeat',
      bg: 'assets/v3/img/bg-arena-slime.webp'
    },
    letter: {
      healthy: 'assets/v4/monsters/letter-healthy.png',
      hit: 'assets/v4/monsters/letter-hit.png',
      defeat: 'assets/v4/monsters/letter-defeat.png',
      video: 'assets/v4/monsters/letter-defeat.mp4',
      mediaKey: 'v4-letter-defeat',
      bg: 'assets/v3/img/bg-arena-robot.webp'
    },
    robot: {
      healthy: 'assets/v4/monsters/robot-healthy.png',
      hit: 'assets/v4/monsters/robot-hit.png',
      defeat: 'assets/v4/monsters/robot-defeat.png',
      video: 'assets/v4/monsters/robot-defeat.mp4',
      mediaKey: 'v4-robot-defeat',
      bg: 'assets/v3/img/bg-arena-robot.webp'
    },
    electric: {
      healthy: 'assets/v4/monsters/electric-healthy.png',
      hit: 'assets/v4/monsters/electric-hit.png',
      defeat: 'assets/v4/monsters/electric-defeat.png',
      video: 'assets/v4/monsters/electric-defeat.mp4',
      mediaKey: 'v4-electric-defeat',
      bg: 'assets/v3/img/bg-arena-slime.webp'
    }
  };

  function createBossArena({ bossKey, monsterKey, bossName, bossSub, fallbackImg, hearts }) {
    const resolvedMonsterKey = monsterKey || (bossKey === 'boss-dragon' ? 'dragon' : bossKey === 'boss-robot' ? 'robot' : bossKey === 'boss-slime' ? 'math' : '');
    const monster = MONSTER_PACK[resolvedMonsterKey] || null;

    const el = document.createElement('section');
    el.className = 'hub-v3-boss-arena hub-boss-bg';
    const bgImg = (monster && monster.bg) || ARENA_BG[bossKey];
    if (bgImg) {
      el.style.backgroundImage = `linear-gradient(100deg, rgba(15, 23, 42, 0.86) 0%, rgba(15, 23, 42, 0.56) 55%, rgba(15, 23, 42, 0.82) 100%), url('${bgImg}')`;
    }

    const avBox = document.createElement('div');
    avBox.className = 'hub-v3-boss-avatar';
    avBox.dataset.state = 'healthy';
    let avImg = null;
    if (monster) {
      avImg = document.createElement('img');
      avImg.src = monster.healthy;
      avImg.alt = bossName;
      avImg.className = 'boss-idle hub-v4-monster-img';
      avImg.onerror = () => {
        if (fallbackImg && avImg.getAttribute('src') !== fallbackImg) avImg.src = fallbackImg;
      };
      avBox.appendChild(avImg);
    } else {
      const idleKey = `${bossKey}-idle`;
      const img = document.createElement('img');
      img.src = fallbackImg;
      img.alt = bossName;
      img.className = 'boss-idle';
      avImg = img;
      if (mediaAvailable(idleKey)) {
        const vid = document.createElement('video');
        vid.preload = 'none';
        vid.src = `assets/v3/media/${idleKey}.mp4`;
        vid.autoplay = true;
        vid.loop = true;
        vid.muted = true;
        vid.playsInline = true;
        vid.onerror = () => avBox.replaceChildren(img);
        avBox.appendChild(vid);
      } else {
        avBox.appendChild(img);
      }
    }

    const info = document.createElement('div');
    info.className = 'hub-v3-boss-info';

    const top = document.createElement('div');
    top.className = 'hub-v3-boss-top';
    const nameEl = document.createElement('span');
    nameEl.className = 'hub-v3-boss-name';
    nameEl.textContent = bossName;

    const rightSpan = document.createElement('span');
    rightSpan.className = 'hub-v3-boss-hp-meta';
    const hpText = document.createElement('span');
    hpText.textContent = '100% HP';
    const heartsSpan = document.createElement('span');
    heartsSpan.style.marginLeft = '8px';
    if (typeof hearts === 'number') {
      heartsSpan.textContent = '❤️'.repeat(Math.max(0, hearts));
    }
    rightSpan.append(hpText, heartsSpan);
    top.append(nameEl, rightSpan);

    const sub = document.createElement('div');
    sub.className = 'hub-v3-boss-sub';
    sub.textContent = bossSub || '';

    const track = document.createElement('div');
    track.className = 'hub-v3-hp-track';
    const fill = document.createElement('div');
    fill.className = 'hub-v3-hp-fill';
    fill.style.width = '100%';
    const ticks = document.createElement('div');
    ticks.className = 'hub-v3-hp-ticks';
    ticks.setAttribute('aria-hidden', 'true');
    track.append(fill, ticks);

    info.append(top, sub, track);
    el.append(avBox, info);

    let hitTimer = null;
    function setProgress({ hpPercent, heartsLeft, damageText, critical }) {
      const clamped = Math.max(0, Math.min(100, Math.round(hpPercent)));
      if (window.gsap) {
        try {
          window.gsap.to(fill, { width: `${clamped}%`, duration: 0.45, ease: 'power2.out' });
        } catch (_) {
          fill.style.width = `${clamped}%`;
        }
      } else {
        fill.style.width = `${clamped}%`;
      }
      fill.classList.toggle('warn', clamped <= 60 && clamped > 30);
      fill.classList.toggle('crit', clamped <= 30);
      hpText.textContent = `${clamped}% HP`;
      el.classList.toggle('defeated', clamped === 0);

      if (monster && avImg) {
        clearTimeout(hitTimer);
        if (clamped === 0) {
          avImg.src = monster.defeat;
          avBox.dataset.state = 'defeat';
        } else if (damageText) {
          avImg.src = monster.hit;
          avBox.dataset.state = 'hit';
          hitTimer = setTimeout(() => {
            if (!el.classList.contains('defeated')) {
              const settleHit = clamped <= 60;
              avImg.src = settleHit ? monster.hit : monster.healthy;
              avBox.dataset.state = settleHit ? 'hit' : 'healthy';
            }
          }, 950);
        } else {
          const bruised = clamped <= 60;
          avImg.src = bruised ? monster.hit : monster.healthy;
          avBox.dataset.state = bruised ? 'hit' : 'healthy';
        }
      }

      if (typeof heartsLeft === 'number') {
        const lost = Math.max(0, (hearts || 5) - heartsLeft);
        heartsSpan.textContent = '❤️'.repeat(Math.max(0, heartsLeft)) + '🤍'.repeat(lost);
      }
      if (damageText) {
        if (clamped > 0 && window.Sfx && typeof window.Sfx.bossHit === 'function') {
          window.Sfx.bossHit();
        }
        el.classList.remove('hit');
        void el.offsetWidth;
        el.classList.add('hit');
        if (window.gsap) {
          try {
            window.gsap.fromTo(el, { x: -7 }, { x: 0, duration: 0.42, ease: 'elastic.out(1.2, 0.35)', clearProps: 'transform' });
          } catch (_) {}
        }
        const pop = document.createElement('span');
        pop.className = 'hub-v3-dmg-float';
        pop.textContent = critical ? `⚡ CHÍ MẠNG ${damageText}` : damageText;
        el.appendChild(pop);
        setTimeout(() => pop.remove(), 1200);
      }
    }

    function triggerDefeat({ title, subtitle, badgeText }) {
      setProgress({ hpPercent: 0, damageText: '-100% K.O!', critical: true });
      hubState.bossesDefeated = Math.max(0, Number(hubState.bossesDefeated) || 0) + 1;
      saveState();
      window.Leaderboard?.scheduleSync?.();
      if (window.Sfx && typeof window.Sfx.bossDefeat === 'function') {
        window.Sfx.bossDefeat();
      }
      const hasV4Vid = monster && mediaAvailable(monster.mediaKey);
      showCutscenePopup({
        mediaKey: monster ? null : 'boss-defeat',
        videoSrc: hasV4Vid ? monster.video : null,
        fallbackImg: (monster && monster.defeat) || fallbackImg,
        title: title || `🎉 Đã Hạ Gục ${bossName}!`,
        subtitle: subtitle || 'Chiến thắng vang dội! Boss đã bị hạ gục hoàn toàn!',
        badgeText: badgeText || '💥 HẠ GỤC BOSS THÀNH CÔNG',
        skipFanfare: true,
        bragMeta: {
          key: `boss:${bossKey}:${new Date().toISOString().slice(0, 10)}:${hubState.bossesDefeated}`,
          title: title || `Hạ gục ${bossName}!`,
          subtitle: subtitle || 'Vừa hạ gục Boss cực ngầu!',
          badge: badgeText || '💥 HẠ BOSS'
        }
      });
    }

    return { el, setProgress, triggerDefeat };
  }

  function showCombo(count) {
    if (!count || count < 3) return;
    document.querySelectorAll('.hub-v3-combo').forEach(n => n.remove());
    const badge = document.createElement('div');
    badge.className = 'hub-v3-combo';
    badge.textContent = `🔥 COMBO x${count}!`;
    document.body.appendChild(badge);
    setTimeout(() => badge.remove(), 1250);
  }

  function isHintUnlocked(hintId) {
    return Boolean(hubState.unlockedHints && hubState.unlockedHints[hintId]);
  }

  function unlockHint(hintId, cost = 5) {
    if (isHintUnlocked(hintId)) return { ok: true, free: true };
    const res = spendCoins(cost, 'Mở gợi ý bài tập');
    if (!res.ok) return { ok: false };
    hubState.unlockedHints[hintId] = true;
    saveState();
    return { ok: true, free: false };
  }

  /* ==================== VIETNAMESE TTS & PWA ==================== */
  function stopSpeakVi() {
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (activeAudioBtn) {
      activeAudioBtn.classList.remove('speaking');
      activeAudioBtn.textContent = '🔊 Đọc đề';
      activeAudioBtn = null;
    }
  }

  function speakVi(text, btnEl) {
    if (!('speechSynthesis' in window)) {
      showToast('Trình duyệt không hỗ trợ đọc giọng nói.');
      return;
    }
    const wasSame = activeAudioBtn && activeAudioBtn === btnEl;
    if (window.PhongAudio && typeof window.PhongAudio.stopAll === 'function') {
      window.PhongAudio.stopAll();
    }
    stopSpeakVi();
    if (wasSame) return;

    const clean = String(text || '').replace(/\[\[FRAC:(\d+)\/(\d+)\]\]/g, '$1 phần $2').replace(/\*\*/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = 'vi-VN';
    utter.rate = 0.85;
    if (btnEl) {
      activeAudioBtn = btnEl;
      btnEl.classList.add('speaking');
      btnEl.textContent = '⏸ Dừng đọc';
    }
    utter.onend = () => {
      if (btnEl && activeAudioBtn === btnEl) stopSpeakVi();
    };
    utter.onerror = () => {
      if (btnEl && activeAudioBtn === btnEl) stopSpeakVi();
    };
    window.speechSynthesis.speak(utter);
  }

  function registerPWA() {
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  /* ==================== WEAK WORDS, WEAK KEYS & BACKUP ==================== */
  function cleanWeakWord(raw) {
    const w = String(raw || '')
      .trim()
      .replace(/^[“"'‘(\[.,!?;:–\-]+|[”"'’)\].,!?;:–\-]+$/g, '')
      .trim();
    if (!w || w.length < 2 || w.length > 32) return '';
    return w;
  }

  function addWeakWord(word, source) {
    const cleaned = cleanWeakWord(word);
    if (!cleaned) return false;
    const norm = cleaned.toLowerCase();
    const existing = hubState.weakWords.find(item => String(item.word || '').toLowerCase() === norm);
    const now = new Date().toISOString();
    if (existing) {
      existing.misses = (existing.misses || 1) + 1;
      existing.updatedAt = now;
      if (source) existing.source = source;
    } else {
      hubState.weakWords.unshift({
        word: cleaned,
        source: source || 'unknown',
        misses: 1,
        updatedAt: now
      });
    }
    hubState.weakWords.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    if (hubState.weakWords.length > 80) hubState.weakWords.length = 80;
    saveState();
    return true;
  }

  function removeWeakWord(word) {
    const norm = cleanWeakWord(word).toLowerCase();
    if (!norm) return;
    hubState.weakWords = hubState.weakWords.filter(item => String(item.word || '').toLowerCase() !== norm);
    saveState();
  }

  function getWeakWords() {
    return hubState.weakWords.slice();
  }

  function recordWeakKey(keyChar) {
    const k = String(keyChar || '').toLowerCase();
    if (!k || k.length > 1) return;
    hubState.weakKeys[k] = (hubState.weakKeys[k] || 0) + 1;
    saveState();
  }

  function getTopWeakKeys(limit) {
    const lim = limit || 5;
    return Object.entries(hubState.weakKeys || {})
      .filter(([, cnt]) => cnt > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, lim)
      .map(([key, count]) => ({ key, count }));
  }

  function exportAllBackup() {
    if (window.Mastery && typeof window.Mastery.exportUnifiedBackup === 'function') {
      window.Mastery.exportUnifiedBackup();
      return;
    }
    const keysObj = {};
    PHONG_WHITELIST.forEach(k => {
      if (k.startsWith('mo_')) return;
      const v = readJson(k);
      if (v !== null && v !== undefined) keysObj[k] = v;
    });
    const payload = {
      version: 2,
      app: 'phong-lop3',
      exportedAt: new Date().toISOString(),
      keys: keysObj
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `phong-lop3-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('💾 Đã xuất sao lưu gộp Phong Lớp 3 (.json).');
  }

  function importAllBackup(file, onAfterRestore) {
    if (!file) return;
    if (window.Mastery && typeof window.Mastery.importUnifiedBackup === 'function') {
      window.Mastery.importUnifiedBackup(file, onAfterRestore);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (parsed && parsed.app === 'phong-lop3' && parsed.keys) {
          Object.entries(parsed.keys).forEach(([k, val]) => {
            if (!k.startsWith('mo_') && PHONG_WHITELIST.includes(k) && val !== null && val !== undefined) {
              writeJson(k, val);
            }
          });
          loadState();
          updateCoinsUI();
          showToast('📂 Khôi phục dữ liệu Phong Lớp 3 thành công!');
          if (typeof onAfterRestore === 'function') onAfterRestore();
          else setTimeout(() => window.location.reload(), 350);
          return;
        }
        throw new Error('Không đúng định dạng file sao lưu Phong Lớp 3.');
      } catch (err) {
        showToast('⚠️ File sao lưu không phải của Phong Lớp 3.');
      }
    };
    reader.readAsText(file);
  }

  /* ==================== CHAT UNREAD & LAST DUEL HELPERS ==================== */
  function setChatUnread(count) {
    const n = Math.max(0, Math.round(Number(count) || 0));
    const text = n > 9 ? '9+' : String(n);
    document.querySelectorAll('.hub-chat-dot').forEach(dot => {
      dot.hidden = n <= 0;
      dot.textContent = n > 0 ? text : '';
    });
    return n;
  }

  function setLastDuel(info) {
    if (!info || typeof info !== 'object' || !info.code) return null;
    hubState.lastDuel = {
      code: String(info.code).slice(0, 900),
      subj: String(info.subj || '').slice(0, 16),
      examId: String(info.examId ?? '1').slice(0, 24),
      examLabel: String(info.examLabel || '').slice(0, 50),
      score: Number(info.score) || 0,
      maxScore: Number(info.maxScore) || 10,
      sec: Math.max(0, Math.round(Number(info.sec) || 0)),
      savedAt: Date.now()
    };
    saveState();
    return hubState.lastDuel;
  }

  async function pollChatUnreadOnce() {
    try {
      if (!navigator.onLine || hubState.chatEnabled === false) return 0;
      const cfg = window.PHONG_CHAT_CONFIG;
      if (!cfg || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) return 0;
      const authKey = cfg.AUTH_STORAGE_KEY || 'phong_lop3_chat_auth_v1';
      const raw = localStorage.getItem(authKey);
      if (!raw) return 0;
      const parsed = JSON.parse(raw);
      const token = parsed && (parsed.access_token || (parsed.currentSession && parsed.currentSession.access_token));
      const exp = Number((parsed && (parsed.expires_at || (parsed.currentSession && parsed.currentSession.expires_at))) || 0);
      if (!token || (exp && exp * 1000 <= Date.now())) return 0;
      const url = String(cfg.SUPABASE_URL).replace(/\/+$/, '') + '/rest/v1/rpc/chat_unread_counts';
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          apikey: cfg.SUPABASE_ANON_KEY,
          Authorization: 'Bearer ' + token,
          'Content-Type': 'application/json'
        },
        body: '{}'
      });
      if (!res.ok) return 0;
      const rows = await res.json();
      const total = Array.isArray(rows) ? rows.reduce((s, r) => s + (Number(r && r.unread) || 0), 0) : 0;
      return setChatUnread(total);
    } catch (_) {
      return 0;
    }
  }

  /* ==================== SHARED NAVIGATION BAR ==================== */
  function buildNavMarkup(activePage, compact) {
    const pages = [
      { id: 'home', href: 'index.html', emoji: '🏠', label: 'Trang chủ', iconOnly: true },
      { id: 'ioe', href: 'ioe.html', icon: 'assets/v4/icons/ioe.png', label: 'IOE' },
      { id: 'toan', href: 'toan.html', icon: 'assets/v4/icons/toan.png', label: 'Toán' },
      { id: 'tv', href: 'tieng-viet.html', icon: 'assets/v4/icons/tieng-viet.png', label: 'Tiếng Việt' },
      { id: 'tin', href: 'tin-hoc-hk1.html', icon: 'assets/v4/icons/tin-hoc.png', label: 'Tin học' },
      { id: 'cn', href: 'cong-nghe.html', icon: 'assets/v4/icons/cong-nghe.png', label: 'Công nghệ' },
      { id: 'typing', href: 'b_t_p_l_i_luy_n_g_10_ng_n.html', icon: 'assets/v4/icons/typing.png', label: 'Gõ 10 ngón' },
      { id: 'chat', href: 'chat.html', emoji: '💬', label: 'Chat', iconOnly: Boolean(compact) }
    ];

    const nav = document.createElement('nav');
    nav.className = 'hub-nav-group';
    nav.setAttribute('aria-label', 'Chọn môn học');
    pages.forEach(p => {
      const a = document.createElement('a');
      a.href = p.href;
      a.className = 'hub-nav-pill hub-nav-' + p.id + (p.id === activePage ? ' active' : '') + (p.iconOnly ? ' icon-only' : '');
      const ico = p.icon ? `<img class="hub-ico" src="${p.icon}" alt="">` : `<span class="hub-nav-emoji" aria-hidden="true">${p.emoji}</span>`;
      a.innerHTML = p.iconOnly ? ico : `${ico}<span>${p.label}</span>`;
      if (p.id === 'chat') {
        const dot = document.createElement('span');
        dot.className = 'hub-chat-dot';
        dot.hidden = true;
        a.appendChild(dot);
      }
      if (p.iconOnly) { a.title = p.label; a.setAttribute('aria-label', p.label); }
      if (p.id === activePage) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    });

    const right = document.createElement('div');
    right.className = 'hub-v2-right';

    const rank = getRankInfo();
    const av = getEquippedAvatarObj();

    const profBtn = document.createElement('button');
    profBtn.type = 'button';
    profBtn.className = 'hub-profile-btn';
    profBtn.title = 'Xem Nhiệm Vụ Hôm Nay & Danh Hiệu';
    profBtn.innerHTML = `<img class="hub-avatar-ring" src="${av.img}" alt="Avatar" style="--rank-ring:${rank.current.ring}"><img class="hub-rank-ico" src="${rank.current.img}" alt="${rank.current.name}"><span class="hub-streak-chip"><img class="hub-ico-sm" src="assets/v3/img/ui-flame.webp" alt=""> <span class="hub-streak-val">${hubState.streak.count || 0}</span></span>`;
    profBtn.addEventListener('click', openMissionsModal);

    const coins = document.createElement('span');
    coins.className = 'hub-coins-badge';
    coins.title = 'Ví Xu tích lũy chung của cả 3 môn';
    coins.innerHTML = `<img class="hub-ico" src="assets/v3/img/ui-coin.webp" alt=""> <span class="hub-coins-val">${hubState.coins} Xu</span>`;

    const shopBtn = document.createElement('button');
    shopBtn.type = 'button';
    shopBtn.className = 'hub-shop-btn';
    shopBtn.title = 'Mở Cửa Hàng Đổi Xu';
    shopBtn.innerHTML = `<img class="hub-ico" src="assets/v3/img/ui-chest-open.webp" alt=""> <span>${compact ? 'Shop' : 'Cửa Hàng'}</span>`;
    shopBtn.addEventListener('click', () => openShopModal('cars'));

    const wrap = document.createElement('div');
    wrap.className = 'hub-backup-wrap';

    const bBtn = document.createElement('button');
    bBtn.type = 'button';
    bBtn.className = 'hub-backup-btn';
    bBtn.setAttribute('aria-expanded', 'false');
    bBtn.setAttribute('aria-haspopup', 'true');
    bBtn.textContent = compact ? '💾' : '💾 Sao lưu ▾';

    const menu = document.createElement('div');
    menu.className = 'hub-backup-menu';
    menu.hidden = true;
    menu.setAttribute('role', 'menu');

    const expBtn = document.createElement('button');
    expBtn.type = 'button';
    expBtn.setAttribute('role', 'menuitem');
    expBtn.textContent = '⬇ Xuất sao lưu 3 môn (.json)';
    expBtn.addEventListener('click', () => {
      menu.hidden = true;
      bBtn.setAttribute('aria-expanded', 'false');
      exportAllBackup();
    });

    const impInput = document.createElement('input');
    impInput.type = 'file';
    impInput.accept = '.json,application/json';
    impInput.hidden = true;
    impInput.addEventListener('change', e => {
      importAllBackup(e.target.files && e.target.files[0]);
      e.target.value = '';
    });

    const impBtn = document.createElement('button');
    impBtn.type = 'button';
    impBtn.setAttribute('role', 'menuitem');
    impBtn.textContent = '⬆ Nhập khôi phục 3 môn (.json)';
    impBtn.addEventListener('click', () => {
      menu.hidden = true;
      bBtn.setAttribute('aria-expanded', 'false');
      impInput.click();
    });

    const transferBtn = document.createElement('button');
    transferBtn.type = 'button';
    transferBtn.setAttribute('role', 'menuitem');
    transferBtn.textContent = '📱 Tạo mã chuyển máy';
    transferBtn.addEventListener('click', () => {
      menu.hidden = true;
      bBtn.setAttribute('aria-expanded', 'false');
      window.Mastery?.openTransferModal();
    });

    bBtn.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      bBtn.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', () => {
      if (!menu.hidden) {
        menu.hidden = true;
        bBtn.setAttribute('aria-expanded', 'false');
      }
    });

    menu.append(expBtn, impBtn, transferBtn);
    wrap.append(bBtn, menu, impInput);
    // Trang nào đã có mục Sao lưu trong menu Bố mẹ thì không lặp lại nút Sao lưu ở thanh trên
    const pageHasBackup = Boolean(document.getElementById('export-json-btn'));

    const sfxBtn = document.createElement('button');
    sfxBtn.type = 'button';
    sfxBtn.className = 'hub-sfx-btn' + (isSfxEnabled() ? '' : ' muted');
    sfxBtn.setAttribute('aria-label', 'Bật hoặc tắt âm thanh hiệu ứng');
    sfxBtn.setAttribute('aria-pressed', String(isSfxEnabled()));
    sfxBtn.textContent = isSfxEnabled() ? '🔊' : '🔇';
    sfxBtn.title = isSfxEnabled() ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng';
    sfxBtn.addEventListener('click', () => {
      const next = toggleSfx();
      if (next && window.Sfx && typeof window.Sfx.keyClick === 'function') {
        window.Sfx.keyClick();
      }
    });

    if (!compact) {
      const srsBtn = document.createElement('button');
      srsBtn.type = 'button';
      srsBtn.id = 'hub-srs-btn';
      srsBtn.className = 'hub-srs-btn';
      srsBtn.title = 'Mở Sổ lỗi sai & Ôn cách quãng';
      srsBtn.innerHTML = '📒 Sổ lỗi <span class="hub-srs-badge" id="hub-srs-badge">0</span>';
      srsBtn.addEventListener('click', () => {
        if (window.Mastery && typeof window.Mastery.openMistakeBookModal === 'function') {
          window.Mastery.openMistakeBookModal({ filter: 'due' });
        }
      });
      right.append(srsBtn, profBtn, coins, shopBtn, sfxBtn);
    } else {
      right.append(profBtn, coins, shopBtn, sfxBtn);
    }
    if (!pageHasBackup) right.append(wrap);

    return { nav, right };
  }

  function mountNavBar(activePage, options) {
    const opts = options || {};
    const mode = opts.mode || 'ribbon';
    const target = opts.target || document.body;
    const { nav, right } = buildNavMarkup(activePage, mode === 'inline');
    // v3.7.3: logo lớp 3A2 làm nền mờ phía sau mỗi trang môn học (không áp cho Gõ 10 ngón)
    if (activePage !== 'typing') document.body.classList.add('hub-class-watermark');

    if (mode === 'inline') {
      target.classList.add('hub-v2-inline');
      target.replaceChildren(nav, right);
    } else {
      const strip = document.createElement('div');
      strip.className = 'hub-v2-ribbon';
      strip.append(nav, right);
      target.prepend(strip);
    }
    if (window.Mastery && typeof window.Mastery.updateBadges === 'function') {
      window.Mastery.updateBadges();
    }
    mountWelcomeDock(activePage);
    compactStudentInputs();
    registerPWA();
    if (activePage !== 'chat') pollChatUnreadOnce();
  }

  /* Họ tên + Lớp: nhập một lần, sau đó thu gọn thành chip "👦 Phong · 3A" */
  function compactStudentInputs() {
    const wrap = document.querySelector('.student-inputs');
    if (!wrap || wrap.dataset.compactReady) return;
    wrap.dataset.compactReady = '1';
    const nameEl = wrap.querySelector('#student-name');
    const classEl = wrap.querySelector('#student-class');
    if (!nameEl) return;
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'student-chip';
    chip.title = 'Bấm để sửa họ tên và lớp';
    wrap.appendChild(chip);
    const refresh = () => {
      const name = (nameEl.value || '').trim();
      const cls = classEl ? (classEl.value || '').trim() : '';
      chip.textContent = `👦 ${name}${cls ? ' · ' + cls : ''}`;
      return name;
    };
    const collapse = () => { if (refresh()) wrap.classList.add('is-compact'); };
    chip.addEventListener('click', () => {
      wrap.classList.remove('is-compact');
      nameEl.focus();
    });
    wrap.addEventListener('focusout', e => {
      if (e.relatedTarget && wrap.contains(e.relatedTarget)) return;
      collapse();
    });
    [nameEl, classEl].forEach(el => el && el.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); el.blur(); collapse(); }
    }));
    setTimeout(collapse, 0);
  }

  /* ==================== PHONG WELCOME DOCK & MODAL ==================== */
  const PHONG_CLIPS = {
    welcome: {
      mediaKey: 'phong-welcome',
      tabLabel: '🏆 Phong thách đấu Xu',
      quote: '“Chào cậu, tớ là Phong đây! Tớ cày sẵn một đống Xu rồi đấy, xem hôm nay cậu có vượt được tớ không nào!”'
    },
    cheer: {
      mediaKey: 'phong-cheer',
      tabLabel: '💪 Phong cổ vũ',
      quote: '“Chào cậu, tớ là Phong đây! Chúng mình cùng cố gắng học nhé!”'
    }
  };

  function openWelcomeModal(initialClip) {
    let activeKey = (initialClip && PHONG_CLIPS[initialClip]) ? initialClip : 'welcome';
    document.getElementById('hub-welcome-dock')?.remove();
    document.getElementById('hub-welcome-modal')?.remove();

    hubState.welcomeSeen = true;
    saveState();

    const bd = document.createElement('div');
    bd.id = 'hub-welcome-modal';
    bd.className = 'hub-v3-backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');

    const card = document.createElement('div');
    card.className = 'hub-welcome-modal';

    const head = document.createElement('div');
    head.className = 'hub-welcome-head';
    const title = document.createElement('h3');
    title.textContent = '👋 Phong Lớp 3 Gửi Lời Chào!';
    const xBtn = document.createElement('button');
    xBtn.type = 'button';
    xBtn.className = 'hub-v3-close';
    xBtn.textContent = '✕';
    xBtn.setAttribute('aria-label', 'Đóng');
    xBtn.addEventListener('click', () => bd.remove());
    head.append(title, xBtn);

    const stage = document.createElement('div');
    stage.className = 'hub-welcome-stage';

    const quoteEl = document.createElement('div');
    quoteEl.className = 'hub-welcome-quote';

    const tabsRow = document.createElement('div');
    tabsRow.className = 'hub-welcome-tabs';

    let currentVideo = null;
    function renderClip() {
      const cfg = PHONG_CLIPS[activeKey] || PHONG_CLIPS.welcome;
      stage.replaceChildren();
      quoteEl.textContent = cfg.quote;
      if (mediaAvailable(cfg.mediaKey)) {
        const vid = document.createElement('video');
        vid.preload = 'none';
        vid.src = `assets/v3/media/${cfg.mediaKey}.mp4`;
        vid.poster = 'assets/v3/img/phong-welcome-chibi.webp';
        vid.controls = true;
        vid.autoplay = true;
        vid.playsInline = true;
        vid.onerror = () => {
          const im = document.createElement('img');
          im.src = 'assets/v3/img/phong-welcome-chibi.webp';
          im.alt = 'Phong Chibi';
          stage.replaceChildren(im);
        };
        stage.appendChild(vid);
        currentVideo = vid;
        vid.play().catch(() => {});
      } else {
        const im = document.createElement('img');
        im.src = 'assets/v3/img/phong-welcome-chibi.webp';
        im.alt = 'Phong Chibi';
        stage.appendChild(im);
        currentVideo = null;
      }
      tabsRow.querySelectorAll('button').forEach(b => {
        b.classList.toggle('active', b.dataset.clip === activeKey);
      });
    }

    if (mediaAvailable('phong-cheer')) {
      ['welcome', 'cheer'].forEach(k => {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.clip = k;
        b.className = 'hub-welcome-tab' + (k === activeKey ? ' active' : '');
        b.textContent = PHONG_CLIPS[k].tabLabel;
        b.addEventListener('click', () => {
          activeKey = k;
          renderClip();
        });
        tabsRow.appendChild(b);
      });
    }

    const actions = document.createElement('div');
    actions.className = 'hub-welcome-actions';
    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'hub-v3-btn';
    replayBtn.textContent = '🔁 Nghe lại';
    replayBtn.addEventListener('click', () => {
      if (currentVideo) {
        currentVideo.currentTime = 0;
        currentVideo.muted = false;
        currentVideo.play().catch(() => {});
      } else {
        renderClip();
      }
    });

    const goBtn = document.createElement('button');
    goBtn.type = 'button';
    goBtn.id = 'hub-welcome-start-btn';
    goBtn.className = 'hub-v3-btn primary';
    goBtn.textContent = '🚀 Vào học ngay!';
    goBtn.addEventListener('click', () => {
      fireConfetti();
      bd.remove();
    });

    actions.append(replayBtn, goBtn);
    card.append(head, stage, quoteEl);
    if (tabsRow.childElementCount > 0) card.appendChild(tabsRow);
    card.appendChild(actions);
    bd.appendChild(card);
    bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
    document.body.appendChild(bd);
    renderClip();
  }

  function mountWelcomeDock(activePage) {
    if (!['home', 'ioe', 'hk1', 'toan', 'tv'].includes(activePage)) return;
    if (hubState.welcomeSeen) return;
    if (document.getElementById('hub-welcome-dock')) return;

    const dock = document.createElement('aside');
    dock.id = 'hub-welcome-dock';
    dock.className = 'hub-welcome-dock';
    dock.setAttribute('aria-label', 'Lời chào từ Phong');

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.id = 'hub-welcome-dock-close';
    closeBtn.className = 'hub-welcome-dock-x';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Đóng lời chào');
    closeBtn.addEventListener('click', () => {
      hubState.welcomeSeen = true;
      saveState();
      dock.remove();
    });

    const thumb = document.createElement('div');
    thumb.className = 'hub-welcome-dock-thumb';
    if (navigator.onLine && mediaAvailable('phong-welcome')) {
      const vid = document.createElement('video');
      vid.src = 'assets/v3/media/phong-welcome.mp4';
      vid.poster = 'assets/v3/img/phong-welcome-chibi.webp';
      vid.autoplay = true;
      vid.loop = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.onerror = () => {
        const im = document.createElement('img');
        im.src = 'assets/v3/img/phong-welcome-chibi.webp';
        im.alt = 'Phong Chibi';
        thumb.replaceChildren(im);
      };
      thumb.appendChild(vid);
    } else {
      const im = document.createElement('img');
      im.src = 'assets/v3/img/phong-welcome-chibi.webp';
      im.alt = 'Phong Chibi';
      thumb.appendChild(im);
    }

    const info = document.createElement('div');
    info.className = 'hub-welcome-dock-info';
    const bubble = document.createElement('div');
    bubble.className = 'hub-welcome-dock-bubble';
    bubble.textContent = '👋 Phong có lời nhắn cho cậu nè!';
    const hearBtn = document.createElement('button');
    hearBtn.type = 'button';
    hearBtn.id = 'hub-welcome-hear-btn';
    hearBtn.className = 'hub-welcome-dock-btn';
    hearBtn.textContent = '🔊 Nghe Phong nói';
    hearBtn.addEventListener('click', () => openWelcomeModal('welcome'));

    info.append(bubble, hearBtn);
    dock.append(closeBtn, thumb, info);
    document.body.appendChild(dock);
  }

  function showScoreReaction(score10, meta) {
    const num = Math.max(0, Math.min(10, Number(score10) || 0));
    const isHigh = num >= 7.0;
    const mediaKey = isHigh ? 'phong-praise' : 'phong-tease';
    const posterImg = isHigh ? 'assets/v3/img/phong-praise-chibi.webp' : 'assets/v3/img/phong-tease-chibi.webp';
    const quoteText = isHigh
      ? '“Oa, đỉnh thật! Cậu làm thế này chắc sắp nhiều Xu hơn tớ mất rồi!”'
      : '“Ớ ờ, được có thế thôi á? Làm lại đi xem có thắng được tớ không nào!”';

    document.getElementById('hub-welcome-dock')?.remove();
    document.getElementById('hub-reaction-dock')?.remove();

    const dock = document.createElement('aside');
    dock.id = 'hub-reaction-dock';
    dock.className = `hub-welcome-dock hub-reaction-dock ${isHigh ? 'praise' : 'tease'}`;
    dock.setAttribute('aria-label', isHigh ? 'Phong khen ngợi' : 'Phong thách đấu');

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'hub-welcome-dock-x';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', 'Đóng');
    closeBtn.addEventListener('click', () => dock.remove());

    const stage = document.createElement('div');
    stage.className = 'hub-reaction-media';

    let vidEl = null;
    const muteBtn = document.createElement('button');
    muteBtn.type = 'button';
    muteBtn.className = 'hub-reaction-mini';
    muteBtn.title = 'Bật / Tắt tiếng';
    muteBtn.textContent = '🔊';

    if (mediaAvailable(mediaKey)) {
      const vid = document.createElement('video');
      vid.src = `assets/v3/media/${mediaKey}.mp4`;
      vid.poster = posterImg;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.onerror = () => {
        const im = document.createElement('img');
        im.src = posterImg;
        im.alt = 'Phong Chibi';
        stage.replaceChildren(im);
        vidEl = null;
      };
      stage.appendChild(vid);
      vidEl = vid;
      vid.play().catch(() => {
        vid.muted = true;
        muteBtn.textContent = '🔇';
        vid.play().catch(() => {});
      });
    } else {
      const im = document.createElement('img');
      im.src = posterImg;
      im.alt = 'Phong Chibi';
      stage.appendChild(im);
    }

    muteBtn.addEventListener('click', () => {
      if (!vidEl) return;
      vidEl.muted = !vidEl.muted;
      muteBtn.textContent = vidEl.muted ? '🔇' : '🔊';
      if (vidEl.paused) vidEl.play().catch(() => {});
    });

    const replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'hub-reaction-mini';
    replayBtn.title = 'Xem lại';
    replayBtn.textContent = '🔁';
    replayBtn.addEventListener('click', () => {
      if (!vidEl) return;
      vidEl.currentTime = 0;
      vidEl.muted = false;
      muteBtn.textContent = '🔊';
      vidEl.play().catch(() => {});
    });

    const body = document.createElement('div');
    body.className = 'hub-reaction-body';

    const scoreBadge = document.createElement('div');
    scoreBadge.className = 'hub-reaction-score';
    scoreBadge.textContent = `${isHigh ? '🌟 ' : '😜 '}${num.toFixed(1).replace('.', ',')}/10 điểm`;

    const quote = document.createElement('div');
    quote.className = 'hub-reaction-quote';
    quote.textContent = quoteText;

    const ctrls = document.createElement('div');
    ctrls.className = 'hub-reaction-ctrls';
    ctrls.append(muteBtn, replayBtn);
    if (isHigh && isChatEnabled() && window.Leaderboard && typeof window.Leaderboard.createBragButton === 'function') {
      const m = meta || {};
      const sFmt = num.toFixed(1).replace('.', ',');
      const bragBtn = window.Leaderboard.createBragButton({
        key: `score:${m.examKey || (m.subj || 'exam')}:${sFmt}:${new Date().toISOString().slice(0, 10)}`,
        title: `Đạt ${sFmt}/10 điểm${m.examLabel ? ' · ' + m.examLabel : ''}!`,
        subtitle: num >= 9 ? 'Điểm siêu cao luôn nè!' : 'Vượt mốc 8+ rồi nha!',
        badge: '🌟 ĐIỂM CAO',
        scoreText: `${sFmt}/10`
      }, true);
      if (bragBtn) ctrls.appendChild(bragBtn);
    }

    body.append(scoreBadge, quote, ctrls);
    dock.append(closeBtn, stage, body);
    document.body.appendChild(dock);
  }

  function isParentMode() {
    return Boolean(hubState.parentMode);
  }

  function isChatEnabled() {
    return hubState.chatEnabled !== false;
  }

  function setParentMode(val) {
    hubState.parentMode = Boolean(val);
    saveState();
    window.dispatchEvent(new CustomEvent('hub:parent-mode-changed', {
      detail: { enabled: hubState.parentMode }
    }));
    showToast(hubState.parentMode
      ? '🔓 Đã bật Chế độ Bố Mẹ — Hiện đáp án & cách giảng cho con.'
      : '🔒 Đã khóa Chế độ Bố Mẹ.');
    return hubState.parentMode;
  }

  function toggleParentModeWithGate() {
    if (isParentMode()) {
      setParentMode(false);
      return;
    }
    askParentMathGate(
      'Mở khóa Chế độ Bố Mẹ',
      'Xác nhận phụ huynh để xem đáp án và hướng dẫn giảng cho con.',
      () => setParentMode(true)
    );
  }

  loadState();

  window.HubV2 = {
    getState: () => hubState,
    saveState,
    loadState,
    syncProfile,
    isParentMode,
    setParentMode,
    toggleParentModeWithGate,
    askParentMathGate,
    addCoins,
    spendCoins,
    getRankInfo,
    recordMissionProgress,
    openMissionsModal,
    openShopModal,
    getCarSvg,
    getCarVisual,
    getCarObj,
    getEquippedCar: () => hubState.equippedCar || 'car-red',
    getEquippedAvatar: getEquippedAvatarObj,
    showCutscenePopup,
    createBossArena,
    showCombo,
    isHintUnlocked,
    unlockHint,
    speakVi,
    stopSpeakVi,
    registerPWA,
    addWeakWord,
    removeWeakWord,
    getWeakWords,
    recordWeakKey,
    getTopWeakKeys,
    exportAllBackup,
    importAllBackup,
    fireConfetti,
    mountNavBar,
    openWelcomeModal,
    showScoreReaction,
    showToast,
    isSfxEnabled,
    setSfxEnabled,
    toggleSfx,
    isChatEnabled: () => hubState.chatEnabled !== false,
    setChatUnread,
    setLastDuel,
    pollChatUnreadOnce
  };
})();
