(function () {
  'use strict';

  const HUB_KEY = 'hub_v2_state';
  const LEGACY_KEYS = {
    ioe: 'ioe_grade3_practice_v1',
    hk1: 'phong_hk1_exams_v1',
    typing: 'be-tap-lai-v1'
  };

  const RANKS = [
    { name: 'Tân Binh', min: 0, ring: '#94A3B8', badge: '🌱' },
    { name: 'Tay Đua Nhí', min: 100, ring: '#38BDF8', badge: '🏎️' },
    { name: 'Chiến Binh Lớp 3', min: 300, ring: '#A78BFA', badge: '⚔️' },
    { name: 'Siêu Nhân Tri Thức', min: 600, ring: '#FBBF24', badge: '⚡' },
    { name: 'Trùm Cuối Vũ Trụ', min: 1000, ring: '#F43F5E', badge: '👑' }
  ];

  const AVATARS_CATALOG = [
    { id: 'avatar-rookie', name: 'Bé Phi Công', cost: 0, img: 'assets/v3/img/avatar-rookie.webp', desc: 'Mặc định miễn phí' },
    { id: 'avatar-hero', name: 'Siêu Nhân Nhí', cost: 50, img: 'assets/v3/img/avatar-hero.webp', desc: 'Áo choàng xanh vàng' },
    { id: 'avatar-astro', name: 'Phi Hành Gia Nhí', cost: 100, img: 'assets/v3/img/avatar-astro.webp', desc: 'Khám phá ngân hà' },
    { id: 'avatar-dragon', name: 'Rồng Con Đi Học', cost: 180, img: 'assets/v3/img/avatar-dragon.webp', desc: 'Đáng yêu siêu cấp' },
    { id: 'avatar-mecha', name: 'Robot Siêu Nhân', cost: 280, img: 'assets/v3/img/avatar-mecha.webp', desc: 'Chiến binh vàng xanh' }
  ];

  const CARS_CATALOG = [
    { id: 'car-red', name: 'Xe Đua Đỏ', cost: 0, desc: 'Xe đua kinh điển' },
    { id: 'car-police', name: 'Xe Cảnh Sát Siêu Tốc', cost: 60, desc: 'Đèn còi xanh đỏ nhấp nháy' },
    { id: 'car-f1', name: 'Siêu Xe F1 Tia Chớp', cost: 120, desc: 'Vệt tia chớp vàng rực rỡ' },
    { id: 'car-tank', name: 'Xe Tăng Robot', cost: 200, desc: 'Pháo tháp & khói dày cực ngầu' },
    { id: 'car-rocket', name: 'Phi Thuyền Tên Lửa', cost: 320, desc: 'Động cơ phản lực cầu vồng' }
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
      lastRankIndex: 0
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
      node.textContent = `🪙 ${hubState.coins} Xu`;
    });
    const rankInfo = getRankInfo();
    const av = getEquippedAvatarObj();
    document.querySelectorAll('.hub-avatar-ring').forEach(img => {
      if (img.getAttribute('src') !== av.img) img.src = av.img;
      img.style.setProperty('--rank-ring', rankInfo.current.ring);
    });
    document.querySelectorAll('.hub-streak-chip').forEach(node => {
      node.textContent = `🔥 ${hubState.streak?.count || 0}`;
    });
  }

  function syncProfile(name, cls) {
    if (typeof name === 'string') hubState.studentName = name.trim();
    if (typeof cls === 'string') hubState.studentClass = cls.trim();
    saveState();
    propagateProfileToLegacy();
  }

  function playFanfareSound() {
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

  function showCutscenePopup({ mediaKey, fallbackImg, fallbackCarId, title, subtitle, badgeText }) {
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
    if (mediaKey && mediaAvailable(mediaKey)) {
      const vid = document.createElement('video');
      vid.src = `assets/v3/media/${mediaKey}.mp4`;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.controls = true;
      vid.onerror = () => {
        stage.replaceChildren(buildFallbackVisual(fallbackImg, fallbackCarId));
      };
      stage.appendChild(vid);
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

    card.appendChild(closeBtn);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
    fireConfetti();
    playFanfareSound();
  }

  function buildFallbackVisual(fallbackImg, fallbackCarId) {
    if (fallbackCarId) {
      const wrap = document.createElement('div');
      wrap.innerHTML = getCarSvg(fallbackCarId);
      return wrap.firstElementChild;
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
        badgeText: '🏆 RƯƠNG VÀNG CHIẾN THẮNG'
      });
    }
    saveState();
    updateCoinsUI();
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
    dialog.className = 'hub-v3-dialog';

    const head = document.createElement('div');
    head.className = 'hub-v3-dialog-head';
    head.innerHTML = '<h2>🎯 Nhiệm Vụ Hôm Nay &amp; Danh Hiệu</h2>';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'hub-v3-close';
    closeBtn.textContent = 'Đóng';
    closeBtn.addEventListener('click', () => backdrop.remove());
    head.appendChild(closeBtn);

    const rank = getRankInfo();
    const av = getEquippedAvatarObj();
    const banner = document.createElement('div');
    banner.className = 'hub-v3-rank-banner';
    const avImg = document.createElement('img');
    avImg.src = av.img;
    avImg.alt = av.name;
    avImg.style.setProperty('--rank-ring', rank.current.ring);

    const infoDiv = document.createElement('div');
    infoDiv.style.flex = '1';
    infoDiv.innerHTML = `
      <div style="font-weight:800;font-size:1.06rem;">${rank.current.badge} Hạng hiện tại: ${rank.current.name}</div>
      <div style="font-size:0.86rem;color:#475569;">
        Tích lũy: <strong>${rank.lifetimeCoins} Xu</strong> ·
        ${rank.next ? `Còn <strong>${rank.next.min - rank.lifetimeCoins} Xu</strong> lên ${rank.next.badge} ${rank.next.name}` : 'Đã đạt hạng cao nhất!'}
        · 🔥 Streak: <strong>${hubState.streak.count} ngày</strong>
      </div>
      <div class="hub-v3-progress-track"><div class="hub-v3-progress-fill" style="width:${rank.progressPct}%"></div></div>
    `;
    banner.append(avImg, infoDiv);

    const d = hubState.daily;
    const missions = [
      { title: '🇬🇧 Làm đúng 10 câu IOE', cur: Math.min(10, d.ioeCorrect), target: 10, bonus: '+15 🪙', done: d.claimed.ioe_10 },
      { title: '⌨️ Hoàn thành 1 bài Gõ 10 ngón / Từ yếu', cur: Math.min(1, d.typingDone), target: 1, bonus: '+15 🪙', done: d.claimed.typing_1 },
      { title: '📘 Nộp 1 đề Toán hoặc Tiếng Việt HK1', cur: Math.min(1, d.hk1Done), target: 1, bonus: '+20 🪙', done: d.claimed.hk1_1 }
    ];

    const listWrap = document.createElement('div');
    listWrap.style.cssText = 'display:grid;gap:8px;';
    missions.forEach(m => {
      const row = document.createElement('div');
      row.className = 'hub-v3-mission-row' + (m.done ? ' done' : '');
      row.innerHTML = `
        <div><strong>${m.title}</strong><div style="font-size:0.82rem;color:#475569;">Tiến độ: ${m.cur} / ${m.target}</div></div>
        <span style="font-weight:800;color:${m.done ? '#15803D' : '#B45309'};">${m.done ? '✅ Đã nhận ' + m.bonus : 'Thưởng ' + m.bonus}</span>
      `;
      listWrap.appendChild(row);
    });

    const doneCnt = missions.filter(m => m.done).length;
    const chestNote = document.createElement('div');
    chestNote.style.cssText = 'padding:10px 12px;border-radius:12px;background:#FFFBEB;border:1.5px solid #FCD34D;font-size:0.88rem;font-weight:700;color:#92400E;';
    chestNote.textContent = doneCnt >= 3
      ? '🏆 Tuyệt vời! Hôm nay bé đã xong 3/3 nhiệm vụ và mở Rương Vàng (+25 🪙)!'
      : `💡 Hoàn thành từ 2/3 nhiệm vụ để thắp sáng 🔥 Streak hôm nay (${doneCnt}/3); xong 3/3 mở Rương Vàng (+25 🪙)!`;

    const rankRow = document.createElement('div');
    rankRow.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;font-size:0.78rem;';
    RANKS.forEach((rk, i) => {
      const tag = document.createElement('span');
      tag.style.cssText = `padding:3px 9px;border-radius:999px;border:1px solid ${i <= rank.index ? rk.ring : '#CBD5E1'};background:${i === rank.index ? '#FEF08A' : '#F8FAFC'};font-weight:700;`;
      tag.textContent = `${rk.badge} ${rk.name} (${rk.min}+)`;
      rankRow.appendChild(tag);
    });

    dialog.append(head, banner, listWrap, chestNote, rankRow);
    backdrop.appendChild(dialog);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) backdrop.remove(); });
    document.body.appendChild(backdrop);
  }

  /* ==================== 3-TAB SHOP MODAL ==================== */
  function openShopModal(initialTab = 'cars') {
    let currentTab = initialTab;
    let backdrop = document.getElementById('hub-v3-shop-modal');
    if (backdrop) backdrop.remove();

    backdrop = document.createElement('div');
    backdrop.id = 'hub-v3-shop-modal';
    backdrop.className = 'hub-v3-backdrop';

    const dialog = document.createElement('div');
    dialog.className = 'hub-v3-dialog';
    backdrop.appendChild(dialog);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) backdrop.remove(); });
    document.body.appendChild(backdrop);

    function renderShop() {
      dialog.replaceChildren();

      const head = document.createElement('div');
      head.className = 'hub-v3-dialog-head';
      head.innerHTML = `<h2>🛒 Cửa Hàng Đổi Xu <span style="font-size:0.92rem;color:#B45309;">(Đang có: 🪙 ${hubState.coins} Xu)</span></h2>`;
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'hub-v3-close';
      closeBtn.textContent = 'Đóng';
      closeBtn.addEventListener('click', () => backdrop.remove());
      head.appendChild(closeBtn);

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
        grid.className = 'hub-v3-grid';
        CARS_CATALOG.forEach(car => {
          const owned = hubState.ownedCars.includes(car.id);
          const equipped = hubState.equippedCar === car.id;
          const card = document.createElement('div');
          card.className = 'hub-v3-card' + (equipped ? ' equipped' : '');

          const prev = document.createElement('div');
          prev.className = 'hub-v3-preview';
          prev.innerHTML = getCarSvg(car.id);

          const title = document.createElement('div');
          title.innerHTML = `<strong>${car.name}</strong><div style="font-size:0.78rem;color:#475569;">${car.desc}</div>`;

          const btn = document.createElement('button');
          btn.type = 'button';
          if (equipped) {
            btn.className = 'hub-v3-btn green';
            btn.textContent = '✅ Đang lái';
            btn.disabled = true;
          } else if (owned) {
            btn.className = 'hub-v3-btn';
            btn.textContent = '🚗 Chọn lái xe này';
            btn.addEventListener('click', () => {
              hubState.equippedCar = car.id;
              saveState();
              window.dispatchEvent(new CustomEvent('hub:car-changed', { detail: { carId: car.id } }));
              showToast(`🏎️ Đã đổi sang ${car.name}!`);
              renderShop();
            });
          } else {
            btn.className = 'hub-v3-btn gold';
            btn.textContent = `🔓 Mở khóa (${car.cost} 🪙)`;
            btn.addEventListener('click', () => {
              const res = spendCoins(car.cost, `Mở khóa ${car.name}`);
              if (!res.ok) return;
              hubState.ownedCars.push(car.id);
              hubState.equippedCar = car.id;
              saveState();
              window.dispatchEvent(new CustomEvent('hub:car-changed', { detail: { carId: car.id } }));
              renderShop();
              showCutscenePopup({
                mediaKey: 'car-turbo',
                fallbackCarId: car.id,
                title: `Mở Khóa ${car.name}!`,
                subtitle: 'Siêu xe mới đã vào gara và sẵn sàng lăn bánh ở Bé Tập Lái!',
                badgeText: '🏎️ SIÊU XE MỚI'
              });
            });
          }

          card.append(prev, title, btn);
          grid.appendChild(card);
        });
        body.appendChild(grid);
      } else if (currentTab === 'avatars') {
        const grid = document.createElement('div');
        grid.className = 'hub-v3-grid';
        AVATARS_CATALOG.forEach(av => {
          const owned = hubState.ownedAvatars.includes(av.id);
          const equipped = hubState.equippedAvatar === av.id;
          const card = document.createElement('div');
          card.className = 'hub-v3-card' + (equipped ? ' equipped' : '');

          const prev = document.createElement('div');
          prev.className = 'hub-v3-preview';
          prev.innerHTML = `<img src="${av.img}" alt="${av.name}">`;

          const title = document.createElement('div');
          title.innerHTML = `<strong>${av.name}</strong><div style="font-size:0.78rem;color:#475569;">${av.desc}</div>`;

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
              showToast(`🦸 Đã trang bị Avatar ${av.name}!`);
              renderShop();
            });
          } else {
            btn.className = 'hub-v3-btn gold';
            btn.textContent = `🔓 Mua (${av.cost} 🪙)`;
            btn.addEventListener('click', () => {
              const res = spendCoins(av.cost, `Mua Avatar ${av.name}`);
              if (!res.ok) return;
              hubState.ownedAvatars.push(av.id);
              hubState.equippedAvatar = av.id;
              saveState();
              updateCoinsUI();
              renderShop();
              showCutscenePopup({
                mediaKey: 'victory-hero',
                fallbackImg: av.img,
                title: `Sở Hữu ${av.name}!`,
                subtitle: 'Avatar mới đã được gắn lên góc trên màn hình của bé!',
                badgeText: '🦸 CHIẾN BINH MỚI'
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
        topNote.innerHTML = `<span style="font-size:0.86rem;color:#475569;">Quà ngoài đời cần có bố mẹ nhập phép nhân xác nhận trước khi trừ Xu.</span>`;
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
        grid.className = 'hub-v3-grid';
        hubState.rewards.forEach(rw => {
          const card = document.createElement('div');
          card.className = 'hub-v3-card';
          card.innerHTML = `
            <div style="font-size:2rem;text-align:center;">${rw.icon || '🎁'}</div>
            <div><strong>${rw.title}</strong><div style="font-size:0.84rem;color:#B45309;font-weight:800;">Giá: ${rw.cost} 🪙</div></div>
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
        hist.style.marginTop = '12px';
        hist.innerHTML = `<strong style="font-size:0.88rem;">📜 Lịch sử đổi quà (${hubState.redeemHistory.length}):</strong>`;
        if (hubState.redeemHistory.length) {
          const ul = document.createElement('ul');
          ul.style.cssText = 'margin:6px 0 0;padding-left:18px;font-size:0.82rem;color:#475569;';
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
  function createBossArena({ bossKey, bossName, bossSub, fallbackImg, hearts }) {
    const el = document.createElement('section');
    el.className = 'hub-v3-boss-arena';

    const avBox = document.createElement('div');
    avBox.className = 'hub-v3-boss-avatar';
    const idleKey = `${bossKey}-idle`;
    if (mediaAvailable(idleKey)) {
      const vid = document.createElement('video');
      vid.src = `assets/v3/media/${idleKey}.mp4`;
      vid.autoplay = true;
      vid.loop = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.onerror = () => {
        const img = document.createElement('img');
        img.src = fallbackImg;
        img.alt = bossName;
        img.className = 'boss-idle';
        avBox.replaceChildren(img);
      };
      avBox.appendChild(vid);
    } else {
      const img = document.createElement('img');
      img.src = fallbackImg;
      img.alt = bossName;
      img.className = 'boss-idle';
      avBox.appendChild(img);
    }

    const info = document.createElement('div');
    info.className = 'hub-v3-boss-info';

    const top = document.createElement('div');
    top.className = 'hub-v3-boss-top';
    const nameEl = document.createElement('span');
    nameEl.className = 'hub-v3-boss-name';
    nameEl.textContent = bossName;

    const rightSpan = document.createElement('span');
    rightSpan.style.cssText = 'font-size:0.82rem;font-weight:800;color:#475569;';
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
    sub.style.cssText = 'font-size:0.8rem;color:#475569;font-weight:600;';
    sub.textContent = bossSub || '';

    const track = document.createElement('div');
    track.className = 'hub-v3-hp-track';
    const fill = document.createElement('div');
    fill.className = 'hub-v3-hp-fill';
    fill.style.width = '100%';
    track.appendChild(fill);

    info.append(top, sub, track);
    el.append(avBox, info);

    function setProgress({ hpPercent, heartsLeft, damageText, critical }) {
      const clamped = Math.max(0, Math.min(100, Math.round(hpPercent)));
      fill.style.width = `${clamped}%`;
      fill.classList.toggle('warn', clamped <= 60 && clamped > 30);
      fill.classList.toggle('crit', clamped <= 30);
      hpText.textContent = `${clamped}% HP`;
      el.classList.toggle('defeated', clamped === 0);
      if (typeof heartsLeft === 'number') {
        const lost = Math.max(0, (hearts || 5) - heartsLeft);
        heartsSpan.textContent = '❤️'.repeat(Math.max(0, heartsLeft)) + '🤍'.repeat(lost);
      }
      if (damageText) {
        el.classList.remove('hit');
        void el.offsetWidth;
        el.classList.add('hit');
        const pop = document.createElement('span');
        pop.className = 'hub-v3-dmg-float';
        pop.textContent = critical ? `⚡ CHÍ MẠNG ${damageText}` : damageText;
        el.appendChild(pop);
        setTimeout(() => pop.remove(), 1200);
      }
    }

    function triggerDefeat({ title, subtitle, badgeText }) {
      setProgress({ hpPercent: 0, damageText: '-100% K.O!', critical: true });
      showCutscenePopup({
        mediaKey: 'boss-defeat',
        fallbackImg,
        title: title || `🎉 Đã Hạ Gục ${bossName}!`,
        subtitle: subtitle || 'Chiến thắng vang dội! Boss đã nổ tung thành mưa Xu vàng!',
        badgeText: badgeText || '💥 HẠ GỤC BOSS THÀNH CÔNG'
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
    const payload = {
      version: 3,
      app: 'lop3-v2-hub',
      exportedAt: new Date().toISOString(),
      keys: {
        [HUB_KEY]: readJson(HUB_KEY) || hubState,
        [LEGACY_KEYS.ioe]: readJson(LEGACY_KEYS.ioe),
        [LEGACY_KEYS.hk1]: readJson(LEGACY_KEYS.hk1),
        [LEGACY_KEYS.typing]: readJson(LEGACY_KEYS.typing)
      }
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lop3-v3-all-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('💾 Đã xuất sao lưu gộp cả 3 môn (.json).');
  }

  function importAllBackup(file, onAfterRestore) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (parsed && parsed.app === 'lop3-v2-hub' && parsed.keys) {
          Object.entries(parsed.keys).forEach(([k, val]) => {
            if (val !== null && val !== undefined) writeJson(k, val);
          });
          loadState();
          updateCoinsUI();
          showToast('📂 Khôi phục dữ liệu cả 3 môn thành công!');
          if (typeof onAfterRestore === 'function') onAfterRestore();
          else setTimeout(() => window.location.reload(), 350);
          return;
        }
        throw new Error('Không đúng định dạng file sao lưu 3 môn.');
      } catch (err) {
        showToast('⚠️ File sao lưu tổng không hợp lệ.');
      }
    };
    reader.readAsText(file);
  }

  /* ==================== SHARED NAVIGATION BAR ==================== */
  function buildNavMarkup(activePage, compact) {
    const pages = [
      { id: 'ioe', href: 'index.html', label: '🇬🇧 IOE' },
      { id: 'hk1', href: 'luyen-de-hk1.html', label: '📘 Toán & TV' },
      { id: 'typing', href: 'b_t_p_l_i_luy_n_g_10_ng_n.html', label: '⌨️ Gõ 10 ngón' }
    ];

    const nav = document.createElement('nav');
    nav.className = 'hub-nav-group';
    nav.setAttribute('aria-label', 'Chuyển nhanh giữa 3 môn');
    pages.forEach(p => {
      const a = document.createElement('a');
      a.href = p.href;
      a.className = 'hub-nav-pill' + (p.id === activePage ? ' active' : '');
      a.textContent = p.label;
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
    profBtn.innerHTML = `<img class="hub-avatar-ring" src="${av.img}" alt="Avatar" style="--rank-ring:${rank.current.ring}"><span class="hub-streak-chip">🔥 ${hubState.streak.count || 0}</span>`;
    profBtn.addEventListener('click', openMissionsModal);

    const coins = document.createElement('span');
    coins.className = 'hub-coins-badge';
    coins.title = 'Ví Xu tích lũy chung của cả 3 môn';
    coins.textContent = `🪙 ${hubState.coins} Xu`;

    const shopBtn = document.createElement('button');
    shopBtn.type = 'button';
    shopBtn.className = 'hub-shop-btn';
    shopBtn.title = 'Mở Cửa Hàng Đổi Xu';
    shopBtn.textContent = compact ? '🛒 Shop' : '🛒 Cửa Hàng';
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

    menu.append(expBtn, impBtn);
    wrap.append(bBtn, menu, impInput);
    right.append(profBtn, coins, shopBtn, wrap);

    return { nav, right };
  }

  function mountNavBar(activePage, options) {
    const opts = options || {};
    const mode = opts.mode || 'ribbon';
    const target = opts.target || document.body;
    const { nav, right } = buildNavMarkup(activePage, mode === 'inline');

    if (mode === 'inline') {
      target.classList.add('hub-v2-inline');
      target.replaceChildren(nav, right);
    } else {
      const strip = document.createElement('div');
      strip.className = 'hub-v2-ribbon';
      strip.append(nav, right);
      target.prepend(strip);
    }
    registerPWA();
  }

  loadState();

  window.HubV2 = {
    getState: () => hubState,
    saveState,
    loadState,
    syncProfile,
    addCoins,
    spendCoins,
    getRankInfo,
    recordMissionProgress,
    openMissionsModal,
    openShopModal,
    getCarSvg,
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
    showToast
  };
})();
