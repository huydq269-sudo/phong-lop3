(function () {
  'use strict';

  const VALID_SUBJECTS = {
    ioe: { label: 'IOE Tiếng Anh', page: 'ioe.html', monster: 'dragon', bossName: 'Rồng Từ Vựng' },
    toan: { label: 'Toán HK1', page: 'toan.html', monster: 'math', bossName: 'Quái Số Học' },
    tv: { label: 'Tiếng Việt HK1', page: 'tieng-viet.html', monster: 'letter', bossName: 'Quái Chữ Cái' },
    tin: { label: 'Tin học HK1', page: 'tin-hoc-hk1.html', monster: 'robot', bossName: 'Robot Lỗi Máy' },
    cn: { label: 'Công nghệ HK1', page: 'cong-nghe.html', monster: 'electric', bossName: 'Quái Chập Điện' }
  };

  const VALID_AVATARS = {
    'avatar-rookie': 'assets/v3/img/avatar-rookie.webp',
    'avatar-hero': 'assets/v3/img/avatar-hero.webp',
    'avatar-astro': 'assets/v3/img/avatar-astro.webp',
    'avatar-dragon': 'assets/v3/img/avatar-dragon.webp',
    'avatar-mecha': 'assets/v3/img/avatar-mecha.webp'
  };

  function el(tag, props, kids) {
    const node = document.createElement(tag);
    if (props) {
      Object.entries(props).forEach(([k, v]) => {
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
      });
    }
    if (kids) {
      kids.forEach(c => {
        if (c !== null && c !== undefined) node.append(c);
      });
    }
    return node;
  }

  function sanitizeNick(raw) {
    const cleaned = String(raw ?? '')
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 20);
    return cleaned || 'Bạn 3A2';
  }

  function getDefaultShortNick() {
    try {
      const hs = window.HubV2 && typeof window.HubV2.getState === 'function' ? window.HubV2.getState() : null;
      const full = String(hs && hs.studentName ? hs.studentName : '').trim();
      if (!full) return 'Bạn 3A2';
      const parts = full.split(/\s+/).filter(Boolean);
      const last = parts.length ? parts[parts.length - 1] : '';
      return sanitizeNick(last);
    } catch (_) {
      return 'Bạn 3A2';
    }
  }

  function getEquippedAvatarId() {
    try {
      const hs = window.HubV2 && typeof window.HubV2.getState === 'function' ? window.HubV2.getState() : null;
      const id = hs && typeof hs.equippedAvatar === 'string' ? hs.equippedAvatar : 'avatar-rookie';
      return VALID_AVATARS[id] ? id : 'avatar-rookie';
    } catch (_) {
      return 'avatar-rookie';
    }
  }

  function formatDuration(sec) {
    const total = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function formatScoreNum(n) {
    const val = Number(n);
    if (!Number.isFinite(val)) return '0';
    return Number.isInteger(val) ? String(val) : val.toFixed(1).replace('.', ',');
  }

  function showMiniToast(msg) {
    const existing = document.getElementById('toast-banner');
    if (existing) {
      existing.textContent = msg;
      existing.hidden = false;
      clearTimeout(showMiniToast._t);
      showMiniToast._t = setTimeout(() => { existing.hidden = true; }, 3200);
      return;
    }
    const toast = el('div', { className: 'duel-toast', text: msg });
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function normalizePayload(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const subj = String(raw.subj || '');
    if (!Object.prototype.hasOwnProperty.call(VALID_SUBJECTS, subj)) return null;
    const score = Number(raw.score);
    const maxScore = Number(raw.maxScore);
    const sec = Math.max(0, Math.min(7200, Math.round(Number(raw.sec) || 0)));
    if (!Number.isFinite(score) || score < 0) return null;
    if (!Number.isFinite(maxScore) || maxScore <= 0 || maxScore > 100 || score > maxScore) return null;
    const examId = String(raw.examId ?? '1').replace(/[\u0000-\u001F\u007F]/g, '').slice(0, 24) || '1';
    const avatar = VALID_AVATARS[raw.avatar] ? raw.avatar : 'avatar-rookie';
    return {
      v: 1,
      subj,
      examId,
      nick: sanitizeNick(raw.nick),
      avatar,
      score: Math.round(score * 10) / 10,
      maxScore: Math.round(maxScore * 10) / 10,
      sec
    };
  }

  function encodeDuel(payload) {
    const clean = normalizePayload({
      v: 1,
      subj: payload && payload.subj,
      examId: payload && payload.examId,
      nick: payload && payload.nick ? payload.nick : getDefaultShortNick(),
      avatar: payload && payload.avatar ? payload.avatar : getEquippedAvatarId(),
      score: payload && payload.score,
      maxScore: payload && payload.maxScore,
      sec: payload && payload.sec
    });
    if (!clean || !window.LZString || typeof window.LZString.compressToEncodedURIComponent !== 'function') {
      return '';
    }
    return window.LZString.compressToEncodedURIComponent(JSON.stringify(clean));
  }

  function buildDuelUrl(payload) {
    const code = encodeDuel(payload);
    if (!code) return '';
    const subj = payload && VALID_SUBJECTS[payload.subj] ? payload.subj : '';
    let base = window.location.origin + window.location.pathname;
    if (subj && window.location.pathname.endsWith('index.html')) {
      base = base.slice(0, -'index.html'.length) + VALID_SUBJECTS[subj].page;
    }
    return `${base}#duel=${code}`;
  }

  function decodeDuelString(encoded) {
    if (!encoded || typeof encoded !== 'string') return null;
    if (!window.LZString || typeof window.LZString.decompressFromEncodedURIComponent !== 'function') return null;
    try {
      const jsonStr = window.LZString.decompressFromEncodedURIComponent(encoded.trim());
      if (!jsonStr || jsonStr.length > 1024) return null;
      const obj = JSON.parse(jsonStr);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.v !== 1) return null;
      const numSec = Number(obj.sec);
      if (!Number.isFinite(numSec) || numSec < 0 || numSec > 7200) return null;
      return normalizePayload(obj);
    } catch (_) {
      return null;
    }
  }

  function parseDuelFromHash(expectedSubj) {
    const hash = String(window.location.hash || '');
    const m = hash.match(/duel=([^&]+)/i);
    if (!m) return null;
    let rawToken = m[1];
    try {
      rawToken = decodeURIComponent(rawToken);
    } catch (_) {
      // Keep raw token if percent-decoding fails
    }
    const parsed = decodeDuelString(rawToken);
    if (!parsed) return null;
    if (expectedSubj && parsed.subj !== expectedSubj) return null;
    try {
      const sp = new URLSearchParams(window.location.search || '');
      const hp = new URLSearchParams(hash.replace(/^#/, ''));
      const roomId = sp.get('room') || hp.get('room') || '';
      const fromId = sp.get('from') || hp.get('from') || '';
      const dk = sp.get('dk') || hp.get('dk') || '';
      if (roomId) parsed.roomId = String(roomId).slice(0, 80);
      if (fromId) parsed.challengerId = String(fromId).slice(0, 80);
      if (dk) parsed.duelKey = String(dk).slice(0, 140);
    } catch (_) {}
    return parsed;
  }

  function clearDuelHash() {
    try {
      if (window.location.hash && window.location.hash.includes('duel=')) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch (_) {}
  }

  function evaluateOutcome(ghost, myScore, myMaxScore, mySec) {
    if (!ghost) return null;
    const ghMax = Math.max(0.1, Number(ghost.maxScore) || 10);
    const myMax = Math.max(0.1, Number(myMaxScore) || 10);
    const ghRatio = Number(ghost.score) / ghMax;
    const myRatio = Number(myScore) / myMax;
    const eps = 1e-6;
    if (myRatio > ghRatio + eps) {
      return { code: 'win', label: '🏆 Thắng Bóng Ma!', detail: 'Điểm cao hơn Bóng Ma!' };
    }
    if (myRatio < ghRatio - eps) {
      return { code: 'lose', label: '💪 Thua Bóng Ma — phục thù nhé!', detail: 'Thử làm lại để vượt Bóng Ma nào!' };
    }
    const myT = Math.round(Number(mySec) || 0);
    const ghT = Math.round(Number(ghost.sec) || 0);
    if (myT > 0 && ghT > 0) {
      if (myT < ghT) {
        return { code: 'win', label: '🏆 Thắng Bóng Ma!', detail: 'Bằng điểm nhưng con làm nhanh hơn!' };
      }
      if (myT > ghT) {
        return { code: 'lose', label: '💪 Thua Bóng Ma chút xíu!', detail: 'Bằng điểm nhưng Bóng Ma nhanh hơn vài giây!' };
      }
    }
    return { code: 'draw', label: '🤝 Hòa Bóng Ma!', detail: 'Cả hai bạn ngang tài ngang sức!' };
  }

  function renderQrToCanvas(canvas, text, ecLevel) {
    if (!canvas || !text || typeof window.qrcode !== 'function') return false;
    try {
      const qr = window.qrcode(0, ecLevel || 'M');
      qr.addData(text);
      qr.make();
      const count = qr.getModuleCount();
      const size = Math.max(180, canvas.width || 220);
      const margin = 4;
      const totalModules = count + margin * 2;
      const cell = Math.floor(size / totalModules);
      const actualSize = Math.max(size, totalModules * cell);
      canvas.width = actualSize;
      canvas.height = actualSize;
      const offset = Math.floor((actualSize - totalModules * cell) / 2);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, actualSize, actualSize);
      ctx.fillStyle = '#0F172A';
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            ctx.fillRect(offset + (c + margin) * cell, offset + (r + margin) * cell, cell, cell);
          }
        }
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function createDuelBanner(opts) {
    const { ghost, startedAt, submitted, myScore, myMaxScore, mySec, onDismiss } = opts || {};
    if (!ghost) return null;

    const banner = el('div', { id: 'duel-ghost-banner', className: 'duel-banner' });
    const left = el('div', { className: 'duel-banner-left' });
    const avatarImg = el('img', {
      className: 'duel-banner-avatar',
      src: VALID_AVATARS[ghost.avatar] || VALID_AVATARS['avatar-rookie'],
      alt: ''
    });
    const meta = el('div', { className: 'duel-banner-meta' });
    const title = el('div', { className: 'duel-banner-title' });
    title.textContent = `⚔️ Đấu Bóng Ma: ${ghost.nick}`;

    const target = el('div', { className: 'duel-banner-sub' });
    target.textContent = `Mục tiêu: ${formatScoreNum(ghost.score)}/${formatScoreNum(ghost.maxScore)} · Thời gian Bóng Ma: ${formatDuration(ghost.sec)}`;

    meta.append(title, target);
    left.append(avatarImg, meta);

    const mid = el('div', { className: 'duel-banner-mid' });
    let timerHandle = null;

    if (submitted) {
      const outcome = evaluateOutcome(ghost, myScore, myMaxScore, mySec);
      banner.classList.add('is-' + outcome.code);
      banner.setAttribute('data-duel-outcome', outcome.code);
      const outBadge = el('div', {
        className: `duel-outcome-pill ${outcome.code}`,
        text: `${outcome.label} (${formatScoreNum(myScore)}/${formatScoreNum(myMaxScore)} vs ${formatScoreNum(ghost.score)}/${formatScoreNum(ghost.maxScore)})`
      });
      const outDetail = el('div', { className: 'duel-banner-sub', text: outcome.detail });
      mid.append(outBadge, outDetail);
    } else {
      const ghostGoalSec = Math.max(20, ghost.sec || 120);
      const statusTxt = el('div', { className: 'duel-pace-label' });
      const track = el('div', { className: 'duel-progress-track' });
      const fill = el('div', { className: 'duel-progress-fill' });
      track.appendChild(fill);
      mid.append(statusTxt, track);

      const syncPace = () => {
        if (!banner.isConnected && timerHandle && (Date.now() - startStamp) > 2000) {
          clearInterval(timerHandle);
          timerHandle = null;
          return;
        }
        const elapsed = Math.max(0, Math.round((Date.now() - startStamp) / 1000));
        const pct = Math.min(100, Math.round((elapsed / ghostGoalSec) * 100));
        fill.style.width = `${pct}%`;
        fill.classList.toggle('ahead', elapsed > ghostGoalSec);
        statusTxt.textContent = elapsed <= ghostGoalSec
          ? `👻 Bóng Ma đang chạy: ${formatDuration(elapsed)} / ${formatDuration(ghostGoalSec)}`
          : `👻 Bóng Ma đã về đích (${formatDuration(ghostGoalSec)}) · Con cố lên!`;
      };
      const startStamp = Number(startedAt) || Date.now();
      syncPace();
      timerHandle = setInterval(syncPace, 500);
    }

    const closeBtn = el('button', {
      type: 'button',
      className: 'duel-dismiss-btn',
      title: 'Thoát chế độ Đấu Bóng Ma',
      'aria-label': 'Thoát chế độ Đấu Bóng Ma',
      text: '✕'
    });
    closeBtn.addEventListener('click', () => {
      if (timerHandle) {
        clearInterval(timerHandle);
        timerHandle = null;
      }
      clearDuelHash();
      banner.remove();
      if (typeof onDismiss === 'function') onDismiss();
    });

    banner.append(left, mid, closeBtn);
    return banner;
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return !!ok;
    } catch (_) {
      return false;
    }
  }

  function openChallengeModal(opts) {
    const existing = document.getElementById('duel-challenge-modal');
    if (existing) existing.remove();

    const subjInfo = VALID_SUBJECTS[opts.subj] || { label: 'Luyện tập Lớp 3' };
    const backdrop = el('div', { id: 'duel-challenge-modal', className: 'duel-modal-backdrop', role: 'dialog', 'aria-modal': 'true' });
    const card = el('div', { className: 'duel-modal-card' });

    const head = el('div', { className: 'duel-modal-head' }, [
      el('div', {}, [
        el('h3', { text: '⚔️ Thách bạn lớp 3A2' }),
        el('p', { text: `${subjInfo.label} · ${opts.examLabel || 'Đề ' + opts.examId} · Điểm của con: ${formatScoreNum(opts.score)}/${formatScoreNum(opts.maxScore)}` })
      ]),
      el('button', { type: 'button', className: 'duel-modal-close', 'aria-label': 'Đóng', text: '✕' })
    ]);

    const nickLabel = el('label', { className: 'duel-field-label', text: 'Biệt danh ngắn hiện trên link (chỉ dùng tên gọi, không ghi họ tên đầy đủ hay lớp):' });
    const nickInput = el('input', {
      type: 'text',
      id: 'duel-nick-input',
      className: 'duel-text-input',
      maxlength: '20',
      value: getDefaultShortNick(),
      placeholder: 'VD: Phong, Gấu, Bo...'
    });

    const linkLabel = el('label', { className: 'duel-field-label', text: 'Đường dẫn thách đấu (#duel=...):' });
    const urlInput = el('input', {
      type: 'text',
      id: 'duel-url-output',
      className: 'duel-text-input mono',
      readonly: 'true'
    });

    const qrWrap = el('div', { className: 'duel-qr-wrap' });
    const qrCanvas = el('canvas', { id: 'duel-qr-canvas', width: '216', height: '216' });
    const qrCap = el('span', { className: 'duel-qr-cap', text: 'Bạn bè quét mã QR hoặc bấm link để đấu cùng đề này' });
    qrWrap.append(qrCanvas, qrCap);

    const actions = el('div', { className: 'duel-modal-actions' });
    const copyBtn = el('button', { type: 'button', id: 'duel-copy-link-btn', className: 'duel-act-btn challenge', text: '📋 Copy link thách đấu' });
    const closeActionBtn = el('button', { type: 'button', className: 'duel-act-btn neutral', text: 'Đóng' });
    actions.append(copyBtn, closeActionBtn);

    function refreshUrlAndQr() {
      const nick = sanitizeNick(nickInput.value);
      const payload = {
        subj: opts.subj,
        examId: opts.examId,
        nick,
        avatar: getEquippedAvatarId(),
        score: opts.score,
        maxScore: opts.maxScore,
        sec: opts.sec
      };
      const code = encodeDuel(payload);
      if (code && window.HubV2 && typeof window.HubV2.setLastDuel === 'function') {
        window.HubV2.setLastDuel({
          code,
          subj: opts.subj,
          examId: opts.examId,
          examLabel: opts.examLabel || ('Đề ' + opts.examId),
          score: opts.score,
          maxScore: opts.maxScore,
          sec: opts.sec
        });
      }
      const fullUrl = buildDuelUrl(payload);
      urlInput.value = fullUrl;
      renderQrToCanvas(qrCanvas, fullUrl, 'M');
    }

    nickInput.addEventListener('input', refreshUrlAndQr);
    copyBtn.addEventListener('click', () => {
      copyTextSafe(urlInput.value).then(ok => {
        showMiniToast(ok ? '📋 Đã copy link thách đấu! Gửi bạn để thi đua nhé.' : 'Con chọn ô link ở trên rồi bấm Copy nhé.');
      });
    });

    const closeModal = () => backdrop.remove();
    head.querySelector('.duel-modal-close').addEventListener('click', closeModal);
    closeActionBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });

    card.append(head, nickLabel, nickInput, linkLabel, urlInput, qrWrap, actions);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
    refreshUrlAndQr();
  }

  function loadImageSafe(src) {
    return new Promise(resolve => {
      if (!src) { resolve(null); return; }
      const img = new Image();
      let settled = false;
      const done = val => {
        if (settled) return;
        settled = true;
        resolve(val);
      };
      const t = setTimeout(() => done(null), 2200);
      img.onload = () => { clearTimeout(t); done(img); };
      img.onerror = () => { clearTimeout(t); done(null); };
      img.src = src;
    });
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  async function generateTrophyCardDataUrl(opts) {
    const o = opts || {};
    const subjInfo = VALID_SUBJECTS[o.subj] || { label: 'Luyện tập Lớp 3', monster: 'dragon', bossName: 'Boss' };
    const nick = sanitizeNick(o.nick || getDefaultShortNick());
    const avatarId = VALID_AVATARS[o.avatar] ? o.avatar : getEquippedAvatarId();
    const hs = window.HubV2 && typeof window.HubV2.getState === 'function' ? window.HubV2.getState() : { streak: { count: 0 } };
    const rankInfo = window.HubV2 && typeof window.HubV2.getRankInfo === 'function'
      ? window.HubV2.getRankInfo()
      : { current: { name: 'Tân Binh', ring: '#94A3B8', img: 'assets/v4/badges/rank-1.png' } };
    const rank = rankInfo.current || { name: 'Tân Binh', ring: '#94A3B8', img: 'assets/v4/badges/rank-1.png' };
    const streakCount = hs && hs.streak ? (hs.streak.count || 0) : 0;

    const monsterImgSrc = `assets/v4/monsters/${subjInfo.monster}-${o.bossDefeated ? 'defeat' : 'healthy'}.png`;
    const [avatarImg, rankImg, monsterImg, logoImg] = await Promise.all([
      loadImageSafe(VALID_AVATARS[avatarId]),
      loadImageSafe(rank.img),
      loadImageSafe(monsterImgSrc),
      loadImageSafe('assets/v3/img/logo-3a2.webp')
    ]);

    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 960;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 720, 960);
    bg.addColorStop(0, '#0F172A');
    bg.addColorStop(0.5, '#1E1B4B');
    bg.addColorStop(1, '#312E81');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 720, 960);

    // Subtle decorative stars
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    [[74, 88, 5], [642, 110, 6], [110, 410, 4], [612, 460, 5], [88, 860, 5], [630, 840, 6]].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Faint 3A2 watermark
    if (logoImg) {
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.drawImage(logoImg, 130, 260, 460, 460);
      ctx.restore();
    }

    // Outer glow frame
    ctx.save();
    roundRectPath(ctx, 26, 26, 668, 908, 36);
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
    ctx.stroke();
    ctx.restore();

    // Header badge
    roundRectPath(ctx, 160, 54, 400, 54, 27);
    const pillGrad = ctx.createLinearGradient(160, 54, 560, 108);
    pillGrad.addColorStop(0, '#FDE047');
    pillGrad.addColorStop(1, '#F59E0B');
    ctx.fillStyle = pillGrad;
    ctx.fill();
    ctx.fillStyle = '#422006';
    ctx.font = '800 24px "Baloo 2", "Nunito", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('THẺ CHIẾN TÍCH · 3A2', 360, 82);

    // Avatar circle with rank ring
    const avX = 360, avY = 228, avR = 88;
    ctx.save();
    ctx.beginPath();
    ctx.arc(avX, avY, avR + 8, 0, Math.PI * 2);
    ctx.fillStyle = rank.ring || '#38BDF8';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(avX, avY, avR, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(avX - avR, avY - avR, avR * 2, avR * 2);
    if (avatarImg) {
      ctx.drawImage(avatarImg, avX - avR, avY - avR, avR * 2, avR * 2);
    }
    ctx.restore();

    // Nickname
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 42px "Baloo 2", "Nunito", sans-serif';
    ctx.fillText(nick, 360, 358);

    // Rank + Streak pills
    ctx.save();
    roundRectPath(ctx, 76, 396, 360, 58, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fill();
    if (rankImg) {
      ctx.drawImage(rankImg, 92, 404, 42, 42);
    }
    ctx.fillStyle = '#FDE68A';
    ctx.font = '800 22px "Nunito", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(rank.name, 146, 426);

    roundRectPath(ctx, 454, 396, 190, 58, 22);
    ctx.fillStyle = 'rgba(251, 146, 60, 0.24)';
    ctx.fill();
    ctx.fillStyle = '#FED7AA';
    ctx.textAlign = 'center';
    ctx.fillText(`🔥 ${streakCount} ngày`, 549, 426);
    ctx.restore();

    // Score card container
    roundRectPath(ctx, 58, 482, 604, 240, 28);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#93C5FD';
    ctx.font = '800 24px "Nunito", sans-serif';
    ctx.fillText(`${subjInfo.label} · ${o.examLabel || ('Đề ' + (o.examId || '1'))}`, 360, 526);

    ctx.fillStyle = o.bossDefeated ? '#4ADE80' : '#FACC15';
    ctx.font = '800 84px "Baloo 2", "Nunito", sans-serif';
    ctx.fillText(`${formatScoreNum(o.score)} / ${formatScoreNum(o.maxScore)}`, 360, 610);

    const subFacts = [];
    if (Number(o.sec) > 0) subFacts.push(`⏱️ ${formatDuration(o.sec)}`);
    if (o.duelOutcome && o.duelOutcome.label) subFacts.push(o.duelOutcome.label);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 22px "Nunito", sans-serif';
    ctx.fillText(subFacts.length ? subFacts.join('  ·  ') : 'Hoàn thành bài luyện tập lớp 3!', 360, 682);

    // Boss status bar at bottom
    roundRectPath(ctx, 58, 744, 604, 134, 26);
    ctx.fillStyle = o.bossDefeated ? 'rgba(22, 163, 74, 0.25)' : 'rgba(99, 102, 241, 0.24)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = o.bossDefeated ? 'rgba(74, 222, 128, 0.6)' : 'rgba(165, 180, 252, 0.45)';
    ctx.stroke();

    if (monsterImg) {
      ctx.drawImage(monsterImg, 84, 756, 110, 110);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = o.bossDefeated ? '#86EFAC' : '#E0E7FF';
    ctx.font = '800 27px "Baloo 2", "Nunito", sans-serif';
    ctx.fillText(o.bossDefeated ? `💥 ĐÃ HẠ GỤC ${subjInfo.bossName.toUpperCase()}!` : `⚔️ ĐANG ĐỐI ĐẦU ${subjInfo.bossName.toUpperCase()}`, 214, 796);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '700 20px "Nunito", sans-serif';
    ctx.fillText(o.bossDefeated ? 'Xuất sắc! Phong độ đỉnh cao lớp 3!' : 'Ôn kỹ thêm một chút là hạ gục ngay!', 214, 836);

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.6)';
    ctx.font = '700 16px "Nunito", sans-serif';
    ctx.fillText('Bộ luyện Lớp 3 · Chia sẻ chiến tích cùng bạn bè 3A2', 360, 912);

    return canvas.toDataURL('image/png');
  }

  function openTrophyCardModal(opts) {
    const existing = document.getElementById('duel-card-modal');
    if (existing) existing.remove();

    const backdrop = el('div', { id: 'duel-card-modal', className: 'duel-modal-backdrop', role: 'dialog', 'aria-modal': 'true' });
    const card = el('div', { className: 'duel-modal-card' });

    const head = el('div', { className: 'duel-modal-head' }, [
      el('div', {}, [
        el('h3', { text: '📸 Thẻ chiến tích của con' }),
        el('p', { text: 'Ảnh 720×960 PNG lưu kỷ niệm hoặc gửi khoe bạn bè.' })
      ]),
      el('button', { type: 'button', className: 'duel-modal-close', 'aria-label': 'Đóng', text: '✕' })
    ]);

    const nickLabel = el('label', { className: 'duel-field-label', text: 'Biệt danh ngắn trên thẻ (không ghi họ tên đầy đủ hay lớp):' });
    const nickInput = el('input', {
      type: 'text',
      id: 'duel-card-nick-input',
      className: 'duel-text-input',
      maxlength: '20',
      value: sanitizeNick(opts && opts.nick ? opts.nick : getDefaultShortNick())
    });

    const previewWrap = el('div', { className: 'duel-card-preview-wrap' });
    const previewImg = el('img', { id: 'duel-card-preview', className: 'duel-card-preview', alt: 'Thẻ chiến tích' });
    previewWrap.appendChild(previewImg);

    const actions = el('div', { className: 'duel-modal-actions' });
    const dlBtn = el('button', { type: 'button', id: 'duel-download-png-btn', className: 'duel-act-btn trophy', text: '📸 Tải ảnh PNG' });
    const shareBtn = el('button', { type: 'button', id: 'duel-share-png-btn', className: 'duel-act-btn challenge', text: '📤 Chia sẻ' });
    shareBtn.hidden = typeof navigator.share !== 'function';
    const closeBtn = el('button', { type: 'button', className: 'duel-act-btn neutral', text: 'Đóng' });
    actions.append(dlBtn, shareBtn, closeBtn);

    let currentDataUrl = '';
    async function refreshPreview() {
      currentDataUrl = await generateTrophyCardDataUrl({ ...opts, nick: nickInput.value });
      previewImg.src = currentDataUrl;
    }

    nickInput.addEventListener('input', refreshPreview);

    dlBtn.addEventListener('click', () => {
      if (!currentDataUrl) return;
      const a = document.createElement('a');
      a.href = currentDataUrl;
      a.download = `the-chien-tich-${opts.subj || 'lop3'}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showMiniToast('📸 Đã tải xuống ảnh Thẻ chiến tích!');
    });

    shareBtn.addEventListener('click', async () => {
      if (!currentDataUrl || typeof navigator.share !== 'function') return;
      try {
        const res = await fetch(currentDataUrl);
        const blob = await res.blob();
        const file = new File([blob], `the-chien-tich-${opts.subj || 'lop3'}.png`, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ title: 'Thẻ chiến tích 3A2', text: 'Cùng thi đua học tập nào!', files: [file] });
        } else {
          await navigator.share({ title: 'Thẻ chiến tích 3A2', text: `Tớ vừa đạt ${formatScoreNum(opts.score)}/${formatScoreNum(opts.maxScore)}!` });
        }
      } catch (_) {
        // User cancelled share or unsupported
      }
    });

    const closeModal = () => backdrop.remove();
    head.querySelector('.duel-modal-close').addEventListener('click', closeModal);
    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });

    card.append(head, nickLabel, nickInput, previewWrap, actions);
    backdrop.appendChild(card);
    document.body.appendChild(backdrop);
    refreshPreview();
  }

  function rememberLastDuel(opts) {
    try {
      const code = encodeDuel({
        subj: opts && opts.subj,
        examId: opts && opts.examId,
        nick: opts && opts.nick ? opts.nick : getDefaultShortNick(),
        avatar: opts && opts.avatar ? opts.avatar : getEquippedAvatarId(),
        score: opts && opts.score,
        maxScore: opts && opts.maxScore,
        sec: opts && opts.sec
      });
      if (code && window.HubV2 && typeof window.HubV2.setLastDuel === 'function') {
        window.HubV2.setLastDuel({
          code,
          subj: opts.subj,
          examId: opts.examId,
          examLabel: opts.examLabel || ('Đề ' + opts.examId),
          score: opts.score,
          maxScore: opts.maxScore,
          sec: opts.sec
        });
      }
    } catch (_) {}
  }

  function createPostSubmitActions(opts) {
    rememberLastDuel(opts);
    const wrap = el('div', { className: 'duel-post-actions' });
    const chalBtn = el('button', {
      type: 'button',
      className: 'duel-act-btn challenge',
      text: '⚔️ Thách bạn 3A2'
    });
    chalBtn.addEventListener('click', () => openChallengeModal(opts));

    const cardBtn = el('button', {
      type: 'button',
      className: 'duel-act-btn trophy',
      text: '📸 Lưu thẻ chiến tích'
    });
    cardBtn.addEventListener('click', () => openTrophyCardModal(opts));

    wrap.append(chalBtn, cardBtn);
    if (opts && (opts.bossDefeated || (opts.maxScore && Number(opts.score) / Number(opts.maxScore) >= 0.8)) &&
        window.HubV2?.isChatEnabled?.() !== false &&
        window.Leaderboard && typeof window.Leaderboard.createBragButton === 'function') {
      const scoreNum = Number(opts.score) || 0;
      const maxNum = Number(opts.maxScore) || 10;
      const scoreStr = maxNum === 10 ? scoreNum.toFixed(1).replace('.', ',') + '/10' : `${scoreNum}/${maxNum}`;
      const bragBtn = window.Leaderboard.createBragButton({
        key: `exam-high:${opts.subj}:${opts.examId}:${scoreStr}`,
        title: `Đạt ${scoreStr} · ${opts.examLabel || ('Đề ' + opts.examId)}!`,
        subtitle: opts.bossDefeated ? 'Hạ gục Boss thành công!' : 'Phong độ cực đỉnh!',
        badge: opts.bossDefeated ? '💥 HẠ BOSS' : '🌟 ĐIỂM CAO',
        scoreText: scoreStr
      });
      if (bragBtn) wrap.append(bragBtn);
    }
    return wrap;
  }

  const notifiedDuelKeys = new Set();

  function notifyDuelSubmitted(ghost, opts) {
    if (!ghost || !ghost.roomId || !ghost.challengerId) return;
    if (!opts) return;
    const duelKey = String(ghost.duelKey || `${ghost.subj}:${ghost.examId}:${ghost.nick}:${ghost.score}:${ghost.sec}`);
    if (notifiedDuelKeys.has(duelKey)) return;
    notifiedDuelKeys.add(duelKey);
    const outcome = evaluateOutcome(ghost, opts.score, opts.maxScore, opts.sec);
    if (window.Leaderboard && typeof window.Leaderboard.recordDuelOutcome === 'function') {
      window.Leaderboard.recordDuelOutcome({
        ghost,
        myScore: opts.score,
        myMaxScore: opts.maxScore,
        mySec: opts.sec,
        examLabel: opts.examLabel || ('Đề ' + (opts.examId || ghost.examId || 1)),
        outcome
      }).catch(() => {});
    }
  }

  window.DuelCard = {
    VALID_SUBJECTS,
    VALID_AVATARS,
    sanitizeNick,
    getDefaultShortNick,
    encodeDuel,
    buildDuelUrl,
    decodeDuelString,
    parseDuelFromHash,
    clearDuelHash,
    evaluateOutcome,
    renderQrToCanvas,
    createDuelBanner,
    openChallengeModal,
    generateTrophyCardDataUrl,
    openTrophyCardModal,
    rememberLastDuel,
    createPostSubmitActions,
    notifyDuelSubmitted
  };
})();
