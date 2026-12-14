(function () {
  'use strict';

  const HUB_KEY = 'hub_v2_state';
  const LEGACY_KEYS = {
    ioe: 'ioe_grade3_practice_v1',
    hk1: 'phong_hk1_exams_v1',
    typing: 'be-tap-lai-v1'
  };

  function defaultState() {
    return {
      version: 2,
      studentName: '',
      studentClass: '',
      coins: 0,
      awardedKeys: {},
      weakWords: [],
      weakKeys: {}
    };
  }

  let hubState = defaultState();
  let toastTimer = null;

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

  function loadState() {
    const saved = readJson(HUB_KEY);
    if (saved && typeof saved === 'object') {
      hubState = Object.assign(defaultState(), saved);
      if (!Array.isArray(hubState.weakWords)) hubState.weakWords = [];
      if (!hubState.awardedKeys || typeof hubState.awardedKeys !== 'object') hubState.awardedKeys = {};
      if (!hubState.weakKeys || typeof hubState.weakKeys !== 'object') hubState.weakKeys = {};
    }
    // Bootstrap profile from existing IOE / HK1 saves if hub profile is empty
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

  function updateCoinsUI() {
    document.querySelectorAll('.hub-coins-badge').forEach(node => {
      node.textContent = `🪙 ${hubState.coins} Xu`;
    });
  }

  function syncProfile(name, cls) {
    if (typeof name === 'string') hubState.studentName = name.trim();
    if (typeof cls === 'string') hubState.studentClass = cls.trim();
    saveState();
    propagateProfileToLegacy();
  }

  function addCoins(amount, reason, onceKey) {
    const pts = Number(amount) || 0;
    if (pts <= 0) return { added: false, coins: hubState.coins };
    if (onceKey) {
      if (hubState.awardedKeys[onceKey]) {
        return { added: false, coins: hubState.coins };
      }
      hubState.awardedKeys[onceKey] = true;
    }
    hubState.coins += pts;
    saveState();
    updateCoinsUI();
    showToast(`+${pts} 🪙${reason ? ' · ' + reason : ''}`);
    return { added: true, coins: hubState.coins };
  }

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
      version: 2,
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
    a.download = `lop3-v2-all-backup-${new Date().toISOString().slice(0, 10)}.json`;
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

  function fireConfetti() {
    try {
      if (typeof window.confetti === 'function') {
        window.confetti({ particleCount: 75, spread: 70, origin: { y: 0.65 } });
      }
    } catch (e) {}
  }

  function buildNavMarkup(activePage, compact) {
    const pages = [
      { id: 'ioe', href: 'index.html', label: compact ? '🇬🇧 IOE' : '🇬🇧 IOE' },
      { id: 'hk1', href: 'luyen-de-hk1.html', label: compact ? '📘 Toán & TV' : '📘 Toán & TV' },
      { id: 'typing', href: 'b_t_p_l_i_luy_n_g_10_ng_n.html', label: compact ? '⌨️ Gõ 10 ngón' : '⌨️ Gõ 10 ngón' }
    ];

    const nav = document.createElement('nav');
    nav.className = 'hub-nav-group';
    nav.setAttribute('aria-label', 'Chuyển nhanh giữa 3 môn V2');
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

    const coins = document.createElement('span');
    coins.className = 'hub-coins-badge';
    coins.title = 'Ví Xu tích lũy chung của cả 3 môn';
    coins.textContent = `🪙 ${hubState.coins} Xu`;

    const wrap = document.createElement('div');
    wrap.className = 'hub-backup-wrap';

    const bBtn = document.createElement('button');
    bBtn.type = 'button';
    bBtn.className = 'hub-backup-btn';
    bBtn.setAttribute('aria-expanded', 'false');
    bBtn.setAttribute('aria-haspopup', 'true');
    bBtn.textContent = compact ? '💾 3 môn ▾' : '💾 Sao lưu 3 môn ▾';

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
    right.append(coins, wrap);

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
  }

  loadState();

  window.HubV2 = {
    getState: () => hubState,
    saveState,
    loadState,
    syncProfile,
    addCoins,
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
