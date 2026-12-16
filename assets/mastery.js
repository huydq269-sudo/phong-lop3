(function () {
  'use strict';

  const CONFIG = {
    appId: 'phong-lop3',
    childLabel: 'Phong · Lớp 3',
    srsKey: 'phong_lop3_srs_v1',
    backupPrefix: 'phong-lop3-backup',
    whitelistKeys: [
      'hub_v2_state',
      'ioe_grade3_practice_v1',
      'ioe_grade3_mock_draft_v33',
      'phong_hk1_exams_v1',
      'be-tap-lai-v1',
      'phong_lop3_srs_v1'
    ],
    hubKey: 'hub_v2_state',
    enKey: 'ioe_grade3_practice_v1',
    hk1Key: 'phong_hk1_exams_v1',
    typingKey: 'be-tap-lai-v1',
    totalEn: 320,
    totalEnSections: 16,
    totalToan: 30,
    totalTv: 30,
    totalTypingLessons: 24
  };

  const DAY_MS = 86400000;
  const INTERVAL_DAYS = [1, 3, 7];

  const EN_SECTION_SKILLS = {
    1: 'Trắc nghiệm (MCQ)',
    2: 'Điền từ vào chỗ trống',
    3: 'Điền chữ cái thiếu',
    4: 'Sắp xếp chữ cái',
    5: 'Chọn từ khác loại',
    6: 'Nối từ với định nghĩa',
    7: 'Sắp xếp từ thành câu',
    8: 'Chọn câu đúng ngữ pháp',
    9: 'Tìm & sửa lỗi sai',
    10: 'Hoàn thành hội thoại',
    11: 'Sắp xếp hội thoại',
    12: 'Câu hỏi theo tranh',
    13: 'Đọc hiểu trắc nghiệm',
    14: 'Đọc hiểu Đúng / Sai',
    15: 'Kiến thức liên môn',
    16: 'Nghe hiểu IOE'
  };

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeJson(key, val) {
    if (!CONFIG.whitelistKeys.includes(key)) return;
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (err) {
      console.warn('Mastery storage save failed:', key, err);
    }
  }

  function defaultSrsState() {
    return {
      version: 1,
      app: CONFIG.appId,
      items: {},
      history: [],
      snapshots: {}
    };
  }

  function loadSrs() {
    const raw = readJson(CONFIG.srsKey);
    const base = defaultSrsState();
    if (!raw || typeof raw !== 'object') return base;
    base.items = raw.items && typeof raw.items === 'object' ? raw.items : {};
    base.history = Array.isArray(raw.history) ? raw.history : [];
    base.snapshots = raw.snapshots && typeof raw.snapshots === 'object' ? raw.snapshots : {};
    return base;
  }

  function saveSrs(data) {
    data.version = 1;
    data.app = CONFIG.appId;
    writeJson(CONFIG.srsKey, data);
    updateBadges(data);
    try {
      window.dispatchEvent(new CustomEvent('mastery:updated', { detail: { app: CONFIG.appId } }));
    } catch (_) {}
  }

  function toast(msg) {
    if (window.HubV2 && typeof window.HubV2.showToast === 'function') {
      window.HubV2.showToast(msg);
    }
  }

  function classifyEnglishSkill(section, q) {
    if (!section) return 'IOE tổng hợp';
    if (EN_SECTION_SKILLS[section.id]) return EN_SECTION_SKILLS[section.id];
    const t = String(section.type || '');
    if (t === 'listening') return 'Nghe hiểu IOE';
    if (t === 'grouped-tf') return 'Đọc hiểu Đúng / Sai';
    if (t === 'grouped-mcq') return 'Đọc hiểu trắc nghiệm';
    if (t === 'odd') return 'Chọn từ khác loại';
    if (t === 'matching') return 'Nối từ với định nghĩa';
    if (t === 'reorder-words') return 'Sắp xếp từ thành câu';
    if (t === 'reorder-dialogue') return 'Sắp xếp hội thoại';
    if (t === 'mistake') return 'Tìm & sửa lỗi sai';
    if (t === 'fill') return 'Điền từ vào chỗ trống';
    return section.shortTitle || 'IOE tổng hợp';
  }

  function classifyExamSkill(subj, q) {
    const kind = String((q && q.kind) || '');
    const text = (
      String((q && q.prompt) || '') + ' ' +
      String((q && q.label) || '') + ' ' +
      String((q && Array.isArray(q.lines) ? q.lines.join(' ') : '') || '')
    ).toLowerCase();

    if (subj === 'toan') {
      if (kind === 'flow-fill' || kind === 'puzzle-fill') return 'Sơ đồ mũi tên / Ô số';
      if (text.includes('frac:') || text.includes('phần')) return 'Phân số (Nhận biết 1/n)';
      if (text.includes('đặt tính')) return 'Đặt tính rồi tính (Nhân/Chia)';
      if (text.includes('tìm x') || text.includes('tìm y') || text.includes('[[box]]') || text.includes('ô trống')) {
        return 'Tìm thành phần chưa biết';
      }
      if (kind === 'tf' || kind === 'tf-table') return 'Nhận định Đúng / Sai';
      if (text.includes('>') || text.includes('<') || text.includes('so sánh') || text.includes('điền dấu') || text.includes('bé nhất') || text.includes('lớn nhất')) {
        return 'So sánh & Điền dấu';
      }
      if (text.includes('đồng hồ') || text.includes('giờ') || text.includes('phút') || text.includes('nhiệt kế') || text.includes('kg') || text.includes(' g') || text.includes('ml') || text.includes('mm') || text.includes('dm') || text.includes('lít')) {
        return 'Đổi đơn vị & Đo lường';
      }
      if (text.includes('hình') || text.includes('góc vuông') || text.includes('chu vi') || text.includes('đỉnh') || text.includes('cạnh')) {
        return 'Hình học (Góc vuông & Chu vi)';
      }
      if (kind === 'word-problem' || text.includes('hỏi ') || text.includes('còn lại') || text.includes('tất cả') || text.includes('gấp') || text.includes('kém')) {
        return 'Toán có lời văn';
      }
      if (text.includes('giá trị của biểu thức') || text.includes('tính nhẩm') || kind === 'compute') {
        return 'Tính giá trị biểu thức';
      }
      return 'Số học Lớp 3';
    }

    // Tiếng Việt
    if (text.includes('s/x') || text.includes('ch/tr') || text.includes('l/n') || text.includes('r/d/gi') || text.includes('ai/ay') || text.includes('chính tả') || text.includes('lỗi sai')) {
      return 'Chính tả & Sửa lỗi câu';
    }
    if (text.includes('dấu chấm') || text.includes('dấu phẩy') || text.includes('dấu hỏi') || text.includes('dấu câu')) {
      return 'Dấu câu';
    }
    if (kind === 'odd-group' || text.includes('không cùng nhóm')) return 'Khoanh từ khác nhóm';
    if (kind === 'order-table' || text.includes('sắp xếp')) return 'Sắp xếp câu / sự việc';
    if (kind === 'categorize-table' || text.includes('chỉ sự vật') || text.includes('chỉ hoạt động') || text.includes('chỉ đặc điểm')) {
      return 'Từ loại (Sự vật / Hoạt động / Đặc điểm)';
    }
    if (text.includes('**') || text.includes('ai làm gì') || text.includes('ai thế nào') || text.includes('ai là gì') || text.includes('đặt câu hỏi') || text.includes('kiểu câu')) {
      return 'Kiểu câu & Bộ phận câu';
    }
    if (kind === 'match' || text.includes('nối')) return 'Nối ý & Từ ngữ';
    return 'Đọc hiểu văn bản';
  }

  function isItemDue(item, now) {
    if (!item || item.mastered) return false;
    if (item.nextReviewAt === null || item.nextReviewAt === undefined) return true;
    return Number(item.nextReviewAt) <= (now || Date.now());
  }

  function recordWrong(entry) {
    if (!entry || !entry.id) return null;
    const srs = loadSrs();
    const now = Date.now();
    const prev = srs.items[entry.id];
    const nextDue = entry.initialDue ? now : (now + DAY_MS);

    srs.items[entry.id] = {
      id: entry.id,
      subject: entry.subject || 'en',
      sourceLabel: String(entry.sourceLabel || ''),
      skillTag: String(entry.skillTag || 'Tổng hợp'),
      prompt: String(entry.prompt || ''),
      userAnswer: String(entry.userAnswer || '(Chưa trả lời)'),
      correctAnswer: String(entry.correctAnswer || ''),
      explanation: String(entry.explanation || ''),
      acceptedAnswers: Array.isArray(entry.acceptedAnswers) ? entry.acceptedAnswers.slice() : null,
      options: Array.isArray(entry.options) ? entry.options.slice() : null,
      kind: entry.kind || (Array.isArray(entry.options) ? 'mcq' : 'text'),
      level: 0,
      mastered: false,
      misses: prev ? (Number(prev.misses) || 0) + 1 : 1,
      reviews: prev ? (Number(prev.reviews) || 0) : 0,
      lastMissedAt: now,
      lastReviewedAt: prev ? (prev.lastReviewedAt || null) : null,
      nextReviewAt: nextDue
    };
    saveSrs(srs);
    return srs.items[entry.id];
  }

  function recordReviewResult(id, isCorrect) {
    if (!id) return null;
    const srs = loadSrs();
    const item = srs.items[id];
    if (!item) return null;
    const now = Date.now();
    item.reviews = (Number(item.reviews) || 0) + 1;
    item.lastReviewedAt = now;

    if (isCorrect) {
      const curLevel = Number(item.level) || 0;
      if (curLevel < 2) {
        item.level = curLevel + 1;
        item.mastered = false;
        item.nextReviewAt = now + INTERVAL_DAYS[item.level] * DAY_MS;
      } else {
        item.level = 2;
        item.mastered = true;
        item.nextReviewAt = null;
      }
    } else {
      item.misses = (Number(item.misses) || 1) + 1;
      item.level = 0;
      item.mastered = false;
      item.lastMissedAt = now;
      item.nextReviewAt = now + DAY_MS;
    }

    saveSrs(srs);
    return item;
  }

  function syncLegacyWrongKeys(wrongKeys, buildEntryFn) {
    if (!Array.isArray(wrongKeys) || !wrongKeys.length || typeof buildEntryFn !== 'function') return 0;
    const srs = loadSrs();
    const now = Date.now();
    let added = 0;
    wrongKeys.forEach(k => {
      const uid = 'en:' + k;
      if (srs.items[uid]) return;
      const entry = buildEntryFn(k);
      if (!entry) return;
      srs.items[uid] = {
        id: uid,
        subject: 'en',
        sourceLabel: String(entry.sourceLabel || ''),
        skillTag: String(entry.skillTag || 'IOE tổng hợp'),
        prompt: String(entry.prompt || ''),
        userAnswer: String(entry.userAnswer || '(Từ mục Săn lại câu sai)'),
        correctAnswer: String(entry.correctAnswer || ''),
        explanation: String(entry.explanation || ''),
        options: Array.isArray(entry.options) ? entry.options.slice() : null,
        kind: entry.kind || (Array.isArray(entry.options) ? 'mcq' : 'text'),
        level: 0,
        mastered: false,
        misses: 1,
        reviews: 0,
        lastMissedAt: now,
        lastReviewedAt: null,
        nextReviewAt: now
      };
      added++;
    });
    if (added > 0) saveSrs(srs);
    return added;
  }

  function recordSession(session) {
    if (!session || !session.title) return;
    const srs = loadSrs();
    const entry = {
      id: `${session.subject || 'en'}-${Date.now()}`,
      ts: Date.now(),
      subject: session.subject || 'en',
      title: String(session.title),
      correct: Number(session.correct) || 0,
      total: Number(session.total) || 0,
      score10: typeof session.score10 === 'number' ? session.score10 : null,
      pct: typeof session.pct === 'number' ? session.pct : (session.total ? Math.round(((Number(session.correct) || 0) / session.total) * 100) : 0)
    };
    srs.history.unshift(entry);
    if (srs.history.length > 30) srs.history.length = 30;
    saveSrs(srs);
  }

  function updateSnapshot(name, payload) {
    if (!name || !payload) return;
    const srs = loadSrs();
    srs.snapshots[name] = { ...payload, updatedAt: Date.now() };
    saveSrs(srs);
  }

  function getDueItems(skillTag) {
    const srs = loadSrs();
    const now = Date.now();
    return Object.values(srs.items)
      .filter(it => isItemDue(it, now) && (!skillTag || it.skillTag === skillTag))
      .sort((a, b) => (a.nextReviewAt || 0) - (b.nextReviewAt || 0));
  }

  function getPendingItems(skillTag) {
    const srs = loadSrs();
    return Object.values(srs.items)
      .filter(it => !it.mastered && (!skillTag || it.skillTag === skillTag))
      .sort((a, b) => (b.misses || 0) - (a.misses || 0));
  }

  function getMasteredItems(skillTag) {
    const srs = loadSrs();
    return Object.values(srs.items)
      .filter(it => it.mastered && (!skillTag || it.skillTag === skillTag))
      .sort((a, b) => (b.lastReviewedAt || 0) - (a.lastReviewedAt || 0));
  }

  function getDueEnglishKeys() {
    const set = new Set();
    getDueItems().forEach(it => {
      if (it.subject === 'en' && String(it.id).startsWith('en:')) {
        set.add(String(it.id).slice(3));
      }
    });
    return set;
  }

  function updateBadges(existingSrs) {
    const srs = existingSrs || loadSrs();
    const now = Date.now();
    const all = Object.values(srs.items || {});
    const dueCount = all.filter(it => isItemDue(it, now)).length;
    const pendingCount = all.filter(it => !it.mastered).length;
    document.querySelectorAll('#hub-srs-badge, [data-srs-due-badge]').forEach(el => {
      el.textContent = String(dueCount);
      el.dataset.pending = String(pendingCount);
      el.classList.toggle('has-due', dueCount > 0);
    });
    const btn = document.getElementById('hub-srs-btn');
    if (btn) {
      btn.title = `Sổ lỗi sai: ${dueCount} câu đến hạn hôm nay (${pendingCount} câu chưa thuộc)`;
    }
  }

  function formatRelativeDue(item) {
    if (item.mastered) return '⭐ Đã thuộc';
    const now = Date.now();
    const daysLeft = Math.ceil((Number(item.nextReviewAt || now) - now) / DAY_MS);
    const lvlLabel = `Mức ${item.level || 0}`;
    if (daysLeft <= 0) return `⏰ ${lvlLabel} · Đến hạn hôm nay`;
    return `🕒 ${lvlLabel} · Ôn sau ${daysLeft} ngày`;
  }

  function renderSafeRichSpan(parent, text) {
    const lines = String(text || '').split('\n');
    lines.forEach((line, li) => {
      if (li > 0) parent.appendChild(document.createElement('br'));
      const tokens = line.split(/(\[\[FRAC:\d+\/\d+\]\]|\*\*[^*]+\*\*)/g);
      tokens.forEach(tok => {
        if (!tok) return;
        const fm = tok.match(/^\[\[FRAC:(\d+)\/(\d+)\]\]$/);
        if (fm) {
          const fr = document.createElement('span');
          fr.className = 'mastery-frac';
          const num = document.createElement('span');
          num.textContent = fm[1];
          const den = document.createElement('span');
          den.textContent = fm[2];
          fr.append(num, den);
          parent.appendChild(fr);
        } else if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
          const st = document.createElement('strong');
          st.textContent = tok.slice(2, -2);
          parent.appendChild(st);
        } else {
          parent.appendChild(document.createTextNode(tok));
        }
      });
    });
  }

  function normCmp(s) {
    return String(s || '')
      .normalize('NFC')
      .trim()
      .toLowerCase()
      .replace(/^[a-d]\.\s*/i, '')
      .replace(/[.,!?;:"'“”()\[\]…]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stripPoliteVi(value) {
    let s = normCmp(value);
    let prev = '';
    const lead = /^(?:dạ|vâng|thưa|con sẽ|em sẽ|con nên|em nên|con phải|em phải|con|em|phải|nên|đó là|là|tên là|có|đang)\s+/;
    const tail = /\s+(?:ạ|nhé|nha|nhỉ|đâu|ngay|liền|đó|vậy|luôn|trước)$/;
    while (s !== prev) {
      prev = s;
      s = s.replace(lead, '').replace(tail, '').trim();
    }
    return s;
  }

  function hasWordPhrase(haystack, phrase) {
    const esc = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(?:^| )' + esc + '(?: |$)').test(haystack);
  }

  function matchFlexibleAccepted(answers, value) {
    const raw = normCmp(value);
    if (!raw) return false;
    const ansNorms = (answers || []).map(normCmp).filter(Boolean);
    if (ansNorms.includes('xa hơn') && hasWordPhrase(raw, 'gần hơn') && !hasWordPhrase(raw, 'không')) return false;
    if (ansNorms.includes('tránh xa') && (hasWordPhrase(raw, 'tới gần') || hasWordPhrase(raw, 'lại gần')) && !hasWordPhrase(raw, 'không')) return false;
    if ((ansNorms.includes('2') || ansNorms.includes('hai')) && /(?:^| )(1|3|4|5|6|7|8|9|0|một|ba|bốn|năm)(?: |$)/.test(raw)) return false;
    if (ansNorms[0] && !ansNorms[0].startsWith('không') && ansNorms[0] !== 'từ chối' && /(?:^| )(không lau|chưa lau|không cần|không phải|không báo|không tránh|không gửi|chẳng cần)(?: |$)/.test(raw)) return false;
    const clean = stripPoliteVi(raw);
    if (ansNorms.some(a => a === raw || (clean && a === clean))) return true;
    return ansNorms.some(a => a.length >= 2 && a !== 'con' && hasWordPhrase(raw, a));
  }

  function askMasteryConfirm(title, message, onConfirm, okLabel) {
    document.getElementById('mastery-confirm-modal')?.remove();
    const bd = document.createElement('div');
    bd.id = 'mastery-confirm-modal';
    bd.className = 'mastery-backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');

    const card = document.createElement('div');
    card.className = 'mastery-confirm-card';

    const h = document.createElement('h3');
    h.textContent = title;
    const p = document.createElement('p');
    p.textContent = message;

    const actions = document.createElement('div');
    actions.className = 'mastery-confirm-actions';

    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.id = 'mastery-confirm-cancel';
    cancel.className = 'mastery-btn ghost';
    cancel.textContent = 'Hủy';
    cancel.addEventListener('click', () => bd.remove());

    const ok = document.createElement('button');
    ok.type = 'button';
    ok.id = 'mastery-confirm-ok';
    ok.className = 'mastery-btn primary';
    ok.textContent = okLabel || 'Đồng ý';
    ok.addEventListener('click', () => {
      bd.remove();
      if (typeof onConfirm === 'function') onConfirm();
    });

    actions.append(cancel, ok);
    card.append(h, p, actions);
    bd.appendChild(card);
    bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
    document.body.appendChild(bd);
    ok.focus();
  }

    const TRANSFER_PREFIX = 'PHONG3:';
    const QR_SAFE_MAX_LEN = 2200;

    function buildTransferPayload() {
      const keysObj = {};
      CONFIG.whitelistKeys.forEach(k => {
        if (k.startsWith('mo_')) return;
        const val = readJson(k);
        if (val !== null && val !== undefined) keysObj[k] = val;
      });
      return {
        version: 2,
        app: CONFIG.appId,
        childLabel: CONFIG.childLabel,
        exportedAt: new Date().toISOString(),
        keys: keysObj
      };
    }

    function encodeTransferCode() {
      if (!window.LZString || typeof window.LZString.compressToEncodedURIComponent !== 'function') {
        return '';
      }
      const payload = buildTransferPayload();
      return TRANSFER_PREFIX + window.LZString.compressToEncodedURIComponent(JSON.stringify(payload));
    }

    function summarizeTransferPayload(parsed, validEntries) {
      const map = Object.fromEntries(validEntries);
      const hub = map[CONFIG.hubKey] || {};
      const en = map[CONFIG.enKey] || {};
      const hk1 = map[CONFIG.hk1Key] || {};
      const srs = map[CONFIG.srsKey] || {};
      const enCnt = en.answers && typeof en.answers === 'object' ? Object.keys(en.answers).length : 0;
      const subMap = hk1.submitted && typeof hk1.submitted === 'object' ? hk1.submitted : {};
      const hk1Cnt = Object.values(subMap).filter(Boolean).length;
      const srsCnt = srs.items && typeof srs.items === 'object' ? Object.keys(srs.items).length : 0;
      const coins = Number(hub.coins || 0);
      const dateStr = parsed.exportedAt ? String(parsed.exportedAt).slice(0, 10) : 'không rõ ngày';
      return {
        keyCount: validEntries.length,
        dateStr,
        coins,
        enCnt,
        hk1Cnt,
        srsCnt,
        text: `Tìm thấy ${validEntries.length} mục dữ liệu (${dateStr}): ${coins} Xu, ${enCnt} câu IOE, ${hk1Cnt} đề Toán/TV, ${srsCnt} câu Sổ lỗi.`
      };
    }

    function decodeTransferCode(rawStr) {
      const trimmed = String(rawStr || '').trim();
      if (!trimmed) return { ok: false, error: 'Chưa dán mã chuyển máy.' };
      if (!window.LZString || typeof window.LZString.decompressFromEncodedURIComponent !== 'function') {
        return { ok: false, error: 'Thiếu thư viện giải nén mã chuyển máy.' };
      }
      const token = trimmed.startsWith(TRANSFER_PREFIX) ? trimmed.slice(TRANSFER_PREFIX.length).trim() : trimmed;
      try {
        const jsonStr = window.LZString.decompressFromEncodedURIComponent(token);
        if (!jsonStr) return { ok: false, error: 'Mã chuyển máy không hợp lệ hoặc bị thiếu ký tự.' };
        const parsed = JSON.parse(jsonStr);
        if (!parsed || parsed.app !== CONFIG.appId || !parsed.keys || typeof parsed.keys !== 'object') {
          return { ok: false, error: `Mã này không phải dữ liệu của ${CONFIG.childLabel}.` };
        }
        const validEntries = Object.entries(parsed.keys).filter(([k, val]) =>
          !k.startsWith('mo_') &&
          CONFIG.whitelistKeys.includes(k) &&
          val !== null &&
          val !== undefined
        );
        if (!validEntries.length) {
          return { ok: false, error: 'Mã hợp lệ nhưng chưa có dữ liệu bài học để khôi phục.' };
        }
        return {
          ok: true,
          payload: parsed,
          validEntries,
          summary: summarizeTransferPayload(parsed, validEntries)
        };
      } catch (_) {
        return { ok: false, error: 'Không giải mã được chuỗi. Hãy kiểm tra đã copy đủ mã chưa.' };
      }
    }

    function canFitInSingleQr(code) {
      if (!code || typeof code !== 'string' || code.length > QR_SAFE_MAX_LEN) return null;
      if (typeof window.qrcode !== 'function') return null;
      try {
        const qr = window.qrcode(0, 'L');
        qr.addData(code);
        qr.make();
        return qr;
      } catch (_) {
        return null;
      }
    }

    function renderQrOnCanvas(canvas, qr) {
      if (!canvas || !qr) return;
      const count = qr.getModuleCount();
      const margin = 4;
      const total = count + margin * 2;
      const cell = Math.max(2, Math.floor(240 / total));
      const size = total * cell;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#0F172A';
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            ctx.fillRect((c + margin) * cell, (r + margin) * cell, cell, cell);
          }
        }
      }
    }

    function applyTransferPayload(decoded, onAfterRestore) {
      if (!decoded || !decoded.ok || !Array.isArray(decoded.validEntries)) return false;
      const safeEntries = decoded.validEntries.filter(([k, val]) =>
        !k.startsWith('mo_') &&
        CONFIG.whitelistKeys.includes(k) &&
        val !== null &&
        val !== undefined
      );
      if (!safeEntries.length) return false;
      safeEntries.forEach(([k, val]) => writeJson(k, val));
      if (window.HubV2 && typeof window.HubV2.loadState === 'function') {
        window.HubV2.loadState();
      }
      updateBadges();
      toast(`📱 Đã chuyển toàn bộ dữ liệu ${CONFIG.childLabel} thành công!`);
      if (typeof onAfterRestore === 'function') {
        onAfterRestore();
      } else {
        setTimeout(() => window.location.reload(), 300);
      }
      return true;
    }

    function openTransferModal(options) {
      const existing = document.getElementById('mastery-transfer-modal');
      if (existing) existing.remove();
      const opts = options || {};
      const code = typeof opts.overrideCode === 'string' ? opts.overrideCode : encodeTransferCode();

      const bd = document.createElement('div');
      bd.id = 'mastery-transfer-modal';
      bd.className = 'mastery-backdrop';
      bd.setAttribute('role', 'dialog');
      bd.setAttribute('aria-modal', 'true');

      const modal = document.createElement('div');
      modal.className = 'mastery-modal';

      const header = document.createElement('div');
      header.className = 'mastery-modal-head';
      const title = document.createElement('h3');
      title.textContent = '📱 Tạo mã & Chuyển máy (LZString / QR)';
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'mastery-close-btn';
      closeBtn.setAttribute('aria-label', 'Đóng');
      closeBtn.textContent = '✕';
      closeBtn.addEventListener('click', () => bd.remove());
      header.append(title, closeBtn);

      const body = document.createElement('div');
      body.className = 'mastery-modal-body';

      // Export Box
      const expBox = document.createElement('div');
      expBox.className = 'transfer-box';
      const expTitle = document.createElement('h4');
      expTitle.textContent = '1. Mã chuyển sang máy khác (6 khóa dữ liệu của Phong)';
      const expOut = document.createElement('textarea');
      expOut.id = 'transfer-code-out';
      expOut.className = 'transfer-textarea';
      expOut.readOnly = true;
      expOut.value = code;

      const copyRow = document.createElement('div');
      copyRow.className = 'report-foot-actions';
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.id = 'transfer-copy-btn';
      copyBtn.className = 'mastery-btn primary';
      copyBtn.textContent = '📋 Copy mã chuyển máy';
      const lenSpan = document.createElement('span');
      lenSpan.style.fontSize = '0.8rem';
      lenSpan.style.color = '#64748B';
      lenSpan.style.fontWeight = '700';
      lenSpan.textContent = `Độ dài: ${code.length} ký tự`;
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(expOut.value).then(() => toast('📋 Đã copy mã chuyển máy!')).catch(() => {
            expOut.select();
            document.execCommand('copy');
            toast('📋 Đã copy mã chuyển máy!');
          });
        } else {
          expOut.select();
          document.execCommand('copy');
          toast('📋 Đã copy mã chuyển máy!');
        }
      });
      copyRow.append(copyBtn, lenSpan);

      const qrBox = document.createElement('div');
      qrBox.id = 'transfer-qr-box';
      qrBox.className = 'duel-qr-wrap';
      const qrObj = canFitInSingleQr(code);
      if (qrObj) {
        const canvas = document.createElement('canvas');
        canvas.id = 'transfer-qr-canvas';
        renderQrOnCanvas(canvas, qrObj);
        const cap = document.createElement('span');
        cap.id = 'transfer-qr-cap';
        cap.className = 'duel-qr-cap';
        cap.textContent = 'Dữ liệu gọn vừa 1 mã QR — có thể quét trực tiếp sang máy mới!';
        qrBox.append(canvas, cap);
      } else {
        const notice = document.createElement('p');
        notice.id = 'transfer-qr-notice';
        notice.className = 'transfer-qr-notice';
        notice.textContent = 'Dữ liệu học tập đã nhiều nên không vừa 1 mã QR — bố mẹ bấm nút "Copy mã chuyển máy" ở trên rồi gửi sang máy mới để dán vào mục bên dưới nhé.';
        qrBox.append(notice);
      }
      expBox.append(expTitle, expOut, copyRow, qrBox);

      // Import Box
      const impBox = document.createElement('div');
      impBox.className = 'transfer-box';
      const impTitle = document.createElement('h4');
      impTitle.textContent = '2. Nhập mã từ máy cũ vào máy này';
      const impIn = document.createElement('textarea');
      impIn.id = 'transfer-code-in';
      impIn.className = 'transfer-textarea';
      impIn.placeholder = 'Dán mã PHONG3:... vào đây';
      const impErr = document.createElement('p');
      impErr.id = 'transfer-import-err';
      impErr.className = 'transfer-err';
      impErr.hidden = true;
      const impApplyBtn = document.createElement('button');
      impApplyBtn.type = 'button';
      impApplyBtn.id = 'transfer-apply-btn';
      impApplyBtn.className = 'mastery-btn primary';
      impApplyBtn.style.width = 'fit-content';
      impApplyBtn.textContent = '📥 Kiểm tra & Nhập mã';
      impApplyBtn.addEventListener('click', () => {
        const decoded = decodeTransferCode(impIn.value);
        if (!decoded.ok) {
          impErr.textContent = decoded.error;
          impErr.hidden = false;
          return;
        }
        impErr.hidden = true;
        askMasteryConfirm(
          `Khôi phục dữ liệu ${CONFIG.childLabel}?`,
          `${decoded.summary.text} Đồng ý ghi đè dữ liệu hiện tại của Phong? (Dữ liệu Bé Mỡ mo_* được giữ nguyên.)`,
          () => {
            bd.remove();
            applyTransferPayload(decoded, opts.onAfterRestore);
          },
          'Xác nhận nhập mã'
        );
      });
      impBox.append(impTitle, impIn, impErr, impApplyBtn);

      body.append(expBox, impBox);
      modal.append(header, body);
      bd.appendChild(modal);
      bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
      document.body.appendChild(bd);
    }

  function exportUnifiedBackup() {
    const keysObj = {};
    CONFIG.whitelistKeys.forEach(k => {
      if (k.startsWith('mo_')) return;
      const val = readJson(k);
      if (val !== null && val !== undefined) keysObj[k] = val;
    });
    const payload = {
      version: 2,
      app: CONFIG.appId,
      childLabel: CONFIG.childLabel,
      exportedAt: new Date().toISOString(),
      keys: keysObj
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${CONFIG.backupPrefix}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`💾 Đã xuất sao lưu gộp ${CONFIG.childLabel} (.json).`);
  }

  function importUnifiedBackup(file, onAfterRestore) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || parsed.app !== CONFIG.appId || !parsed.keys || typeof parsed.keys !== 'object') {
          toast(`⚠️ File không phải bản sao lưu của ${CONFIG.childLabel} (${CONFIG.appId})!`);
          return;
        }
        const validEntries = Object.entries(parsed.keys).filter(([k, val]) =>
          !k.startsWith('mo_') &&
          CONFIG.whitelistKeys.includes(k) &&
          val !== null &&
          val !== undefined
        );
        if (!validEntries.length) {
          toast('⚠️ File sao lưu không có dữ liệu hợp lệ.');
          return;
        }
        const exportedDate = parsed.exportedAt ? String(parsed.exportedAt).slice(0, 10) : 'không rõ ngày';
        askMasteryConfirm(
          `Khôi phục dữ liệu ${CONFIG.childLabel}?`,
          `Tìm thấy ${validEntries.length} mục sao lưu (${exportedDate}). Dữ liệu hiện tại của ${CONFIG.childLabel} sẽ được cập nhật theo file này (không ảnh hưởng dữ liệu của bé khác).`,
          () => {
            validEntries.forEach(([k, val]) => writeJson(k, val));
            if (window.HubV2 && typeof window.HubV2.loadState === 'function') {
              window.HubV2.loadState();
            }
            updateBadges();
            toast(`📂 Khôi phục thành công dữ liệu ${CONFIG.childLabel}!`);
            if (typeof onAfterRestore === 'function') {
              onAfterRestore();
            } else {
              setTimeout(() => window.location.reload(), 300);
            }
          },
          'Khôi phục ngay'
        );
      } catch (_) {
        toast('⚠️ Không đọc được file sao lưu JSON.');
      }
    };
    reader.readAsText(file);
  }

  function getStatsSummary() {
    const srs = loadSrs();
    const hub = readJson(CONFIG.hubKey) || {};
    const en = readJson(CONFIG.enKey) || {};
    const hk1 = readJson(CONFIG.hk1Key) || {};
    const typing = readJson(CONFIG.typingKey) || {};
    const now = Date.now();

    const enAnswers = en.answers && typeof en.answers === 'object' ? Object.keys(en.answers).length : 0;
    const enChecked = en.checked && typeof en.checked === 'object'
      ? Object.values(en.checked).filter(Boolean).length
      : 0;
    const enSnap = (srs.snapshots && srs.snapshots.en) || {};
    const enAnsweredCount = typeof enSnap.answered === 'number' ? Math.max(enAnswers, enSnap.answered) : enAnswers;
    const enCorrectCount = typeof enSnap.correct === 'number' ? enSnap.correct : 0;
    const enAccuracy = typeof enSnap.accuracy === 'number'
      ? enSnap.accuracy
      : (enAnsweredCount > 0 && enChecked > 0 ? Math.round((enCorrectCount / Math.max(1, enAnsweredCount)) * 100) : null);

    const hk1Submitted = hk1.submitted && typeof hk1.submitted === 'object' ? hk1.submitted : {};
    let toanSub = 0;
    let tvSub = 0;
    Object.entries(hk1Submitted).forEach(([k, v]) => {
      if (!v) return;
      if (k.startsWith('toan-')) toanSub++;
      else if (k.startsWith('tv-')) tvSub++;
    });
    const hk1Snap = (srs.snapshots && srs.snapshots.hk1) || {};

    const toanScores = (srs.history || []).filter(h => h.subject === 'toan' && typeof h.score10 === 'number').map(h => h.score10);
    const tvScores = (srs.history || []).filter(h => h.subject === 'tv' && typeof h.score10 === 'number').map(h => h.score10);
    const toanAvg = typeof hk1Snap.toanAvg === 'number'
      ? hk1Snap.toanAvg
      : (toanScores.length ? Number((toanScores.reduce((a, b) => a + b, 0) / toanScores.length).toFixed(1)) : null);
    const tvAvg = typeof hk1Snap.tvAvg === 'number'
      ? hk1Snap.tvAvg
      : (tvScores.length ? Number((tvScores.reduce((a, b) => a + b, 0) / tvScores.length).toFixed(1)) : null);

    let typingDone = 0;
    let typingTotal = CONFIG.totalTypingLessons;
    let typingHits = 0;
    let typingMisses = 0;
    const collectTyping = (block) => {
      if (!block || !Array.isArray(block.completed)) return;
      block.completed.forEach((done, idx) => {
        if (done) typingDone++;
        typingHits += Number((block.hits && block.hits[idx]) || (block.positions && block.positions[idx]) || 0);
        typingMisses += Number((block.misses && block.misses[idx]) || 0);
      });
    };
    collectTyping(typing);
    if (typing.telex) collectTyping(typing.telex);
    const typingSnap = (srs.snapshots && srs.snapshots.typing) || {};
    if (typeof typingSnap.done === 'number') typingDone = Math.max(typingDone, typingSnap.done);
    if (typeof typingSnap.total === 'number' && typingSnap.total > 0) typingTotal = typingSnap.total;
    const typingAcc = (typingHits + typingMisses) > 0
      ? Math.round((typingHits / (typingHits + typingMisses)) * 100)
      : (typeof typingSnap.avgAcc === 'number' ? typingSnap.avgAcc : null);

    const items = Object.values(srs.items || {});
    const dueCount = items.filter(it => isItemDue(it, now)).length;
    const pendingCount = items.filter(it => !it.mastered).length;
    const masteredCount = items.filter(it => it.mastered).length;

    const skillMap = {};
    items.forEach(it => {
      const tag = it.skillTag || 'Tổng hợp';
      if (!skillMap[tag]) {
        skillMap[tag] = { skillTag: tag, subject: it.subject, totalMisses: 0, pending: 0, count: 0 };
      }
      skillMap[tag].count++;
      skillMap[tag].totalMisses += Number(it.misses) || 1;
      if (!it.mastered) skillMap[tag].pending++;
    });
    const topWeakSkills = Object.values(skillMap)
      .sort((a, b) => (b.totalMisses - a.totalMisses) || (b.pending - a.pending))
      .slice(0, 6);

    return {
      studentName: hub.studentName || en.studentName || hk1.studentName || 'Phong',
      studentClass: hub.studentClass || en.studentClass || hk1.studentClass || '3',
      coins: Number(hub.coins) || 0,
      streak: Number(hub.streak && hub.streak.count) || 0,
      en: {
        answered: enAnsweredCount,
        total: CONFIG.totalEn,
        correct: enCorrectCount,
        checkedSections: enChecked,
        totalSections: CONFIG.totalEnSections,
        accuracy: enAccuracy
      },
      hk1: {
        toanDone: Math.max(toanSub, Number(hk1Snap.toanDone) || 0),
        totalToan: CONFIG.totalToan,
        tvDone: Math.max(tvSub, Number(hk1Snap.tvDone) || 0),
        totalTv: CONFIG.totalTv,
        doneAll: Math.max(toanSub + tvSub, Number(hk1Snap.doneAll) || 0),
        totalExams: CONFIG.totalToan + CONFIG.totalTv,
        toanAvg,
        tvAvg,
        oralAvg: typeof hk1Snap.oralAvg === 'number' ? hk1Snap.oralAvg : null
      },
      typing: {
        done: typingDone,
        total: typingTotal,
        accuracy: typingAcc
      },
      srs: { dueCount, pendingCount, masteredCount },
      topWeakSkills,
      history: (srs.history || []).slice(0, 10)
    };
  }

  function openMistakeBookModal(options) {
    const opts = options || {};
    document.getElementById('mastery-srs-modal')?.remove();

    const bd = document.createElement('div');
    bd.id = 'mastery-srs-modal';
    bd.className = 'mastery-backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');

    const modal = document.createElement('div');
    modal.className = 'mastery-modal';

    const stateUI = {
      tab: opts.filter || 'due',
      skillTag: opts.skillTag || '',
      reviewQueue: null,
      reviewIndex: 0,
      reviewCorrect: 0,
      checkedCurrent: false
    };

    function close() {
      bd.remove();
      updateBadges();
    }

    function subjectLabel(subj) {
      if (subj === 'en') return '🇬🇧 IOE';
      if (subj === 'toan') return '🧮 Toán';
      if (subj === 'tv') return '📖 Tiếng Việt';
      if (subj === 'tin') return 'Tin học';
      if (subj === 'cn') return '🔧 Công nghệ';
      return '⌨️ Tập gõ';
    }

    function startReview(items) {
      if (!items || !items.length) {
        toast('🎉 Không có câu nào trong danh sách ôn này!');
        return;
      }
      stateUI.reviewQueue = items.slice();
      stateUI.reviewIndex = 0;
      stateUI.reviewCorrect = 0;
      stateUI.checkedCurrent = false;
      render();
    }

    function renderReviewScreen(body) {
      const queue = stateUI.reviewQueue;
      if (stateUI.reviewIndex >= queue.length) {
        const doneBox = document.createElement('div');
        doneBox.className = 'mastery-review-done';
        const h = document.createElement('h3');
        h.textContent = `🎉 Hoàn thành lượt ôn ${queue.length} câu!`;
        const p = document.createElement('p');
        p.textContent = `Bạn trả lời đúng ${stateUI.reviewCorrect}/${queue.length} câu. Lịch ôn cách quãng 1 → 3 → 7 ngày đã tự động cập nhật!`;
        const backBtn = document.createElement('button');
        backBtn.type = 'button';
        backBtn.className = 'mastery-btn primary';
        backBtn.textContent = '📒 Quay lại Sổ lỗi sai';
        backBtn.addEventListener('click', () => {
          stateUI.reviewQueue = null;
          render();
        });
        doneBox.append(h, p, backBtn);
        body.appendChild(doneBox);
        return;
      }

      const item = queue[stateUI.reviewIndex];
      const card = document.createElement('div');
      card.className = 'mastery-review-card';

      const meta = document.createElement('div');
      meta.className = 'mastery-review-meta';
      meta.textContent = `Câu ${stateUI.reviewIndex + 1}/${queue.length} · ${subjectLabel(item.subject)} · ${item.sourceLabel} · Dạng: ${item.skillTag}`;

      const lvl = document.createElement('span');
      lvl.className = 'mastery-level-pill';
      lvl.textContent = `Mức ${item.level || 0} (Chu kỳ ${INTERVAL_DAYS[item.level || 0] || 7} ngày)`;

      const promptBox = document.createElement('div');
      promptBox.className = 'mastery-review-prompt';
      renderSafeRichSpan(promptBox, item.prompt || '(Xem lại câu hỏi trong bài)');

      card.append(meta, lvl, promptBox);

      const feedback = document.createElement('div');
      feedback.className = 'mastery-review-feedback';
      feedback.hidden = !stateUI.checkedCurrent;

      function applyOutcome(isOk) {
        if (stateUI.checkedCurrent) return;
        stateUI.checkedCurrent = true;
        if (isOk) stateUI.reviewCorrect++;
        if (window.Sfx) {
          if (isOk) window.Sfx.correct(stateUI.reviewCorrect);
          else window.Sfx.wrong();
        }
        const updated = recordReviewResult(item.id, isOk);
        feedback.hidden = false;
        feedback.className = 'mastery-review-feedback ' + (isOk ? 'ok' : 'bad');
        feedback.replaceChildren();
        const headline = document.createElement('div');
        headline.className = 'mastery-fb-title';
        if (isOk) {
          headline.textContent = updated && updated.mastered
            ? '⭐ Tuyệt vời! Câu này đã lên ⭐ ĐÃ THUỘC!'
            : `✅ Chính xác! Đã nâng lên Mức ${updated ? updated.level : 1} (hẹn ôn lại sau ${INTERVAL_DAYS[updated ? updated.level : 1] || 7} ngày).`;
        } else {
          headline.textContent = '❌ Chưa chính xác — Đã đặt lại Mức 0 để ngày mai ôn lại nhé!';
        }
        const ansLine = document.createElement('div');
        ansLine.className = 'mastery-fb-ans';
        ansLine.textContent = `Đáp án chuẩn: ${item.correctAnswer}`;
        feedback.append(headline, ansLine);
        if (item.explanation) {
          const exp = document.createElement('div');
          exp.className = 'mastery-fb-exp';
          exp.textContent = `💡 Giải thích: ${item.explanation}`;
          feedback.appendChild(exp);
        }
        nextWrap.hidden = false;
      }

      if (Array.isArray(item.options) && item.options.length > 0) {
        const optGrid = document.createElement('div');
        optGrid.className = 'mastery-opt-grid';
        const letters = ['A', 'B', 'C', 'D'];
        item.options.forEach((optText, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mastery-opt-btn';
          const trimmedOpt = String(optText || '').trim();
          const hasPrefix = /^[A-D]\./i.test(trimmedOpt);
          btn.textContent = hasPrefix ? trimmedOpt : `${letters[idx] || idx + 1}. ${trimmedOpt}`;
          btn.addEventListener('click', () => {
            if (stateUI.checkedCurrent) return;
            const ok = normCmp(optText) === normCmp(item.correctAnswer) ||
              normCmp(`${letters[idx]}. ${optText}`) === normCmp(item.correctAnswer) ||
              normCmp(letters[idx]) === normCmp(item.correctAnswer);
            btn.classList.add(ok ? 'correct' : 'wrong');
            applyOutcome(ok);
          });
          optGrid.appendChild(btn);
        });
        card.appendChild(optGrid);
      } else {
        const inputRow = document.createElement('div');
        inputRow.className = 'mastery-text-row';
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'mastery-text-input';
        inp.placeholder = 'Con gõ lại đáp án đúng ở đây...';

        const chkBtn = document.createElement('button');
        chkBtn.type = 'button';
        chkBtn.className = 'mastery-btn primary';
        chkBtn.textContent = 'Kiểm tra';
        chkBtn.addEventListener('click', () => {
          if (stateUI.checkedCurrent) return;
          const val = inp.value.trim();
          if (!val) {
            toast('Con hãy nhập câu trả lời hoặc bấm Xem đáp án nhé!');
            return;
          }
          const candidates = item.acceptedAnswers || [item.correctAnswer];
          const ok = (item.subject === 'tin' || Array.isArray(item.acceptedAnswers))
            ? matchFlexibleAccepted(candidates, val)
            : candidates.some(answer => normCmp(val) === normCmp(answer));
          applyOutcome(ok);
        });

        const revealBtn = document.createElement('button');
        revealBtn.type = 'button';
        revealBtn.className = 'mastery-btn ghost';
        revealBtn.textContent = '👁️ Xem đáp án & Tự chấm';
        revealBtn.addEventListener('click', () => {
          selfJudge.hidden = false;
        });

        inputRow.append(inp, chkBtn, revealBtn);
        card.appendChild(inputRow);

        var selfJudge = document.createElement('div');
        selfJudge.className = 'mastery-self-judge';
        selfJudge.hidden = true;
        const ansShow = document.createElement('div');
        ansShow.className = 'mastery-fb-ans';
        ansShow.textContent = `Đáp án chuẩn: ${item.correctAnswer}`;
        const jBtns = document.createElement('div');
        jBtns.className = 'mastery-judge-btns';
        const jOk = document.createElement('button');
        jOk.type = 'button';
        jOk.className = 'mastery-btn success';
        jOk.textContent = '✅ Con làm đúng';
        jOk.addEventListener('click', () => applyOutcome(true));
        const jBad = document.createElement('button');
        jBad.type = 'button';
        jBad.className = 'mastery-btn danger';
        jBad.textContent = '❌ Con vẫn nhầm';
        jBad.addEventListener('click', () => applyOutcome(false));
        jBtns.append(jOk, jBad);
        selfJudge.append(ansShow, jBtns);
        card.appendChild(selfJudge);
      }

      var nextWrap = document.createElement('div');
      nextWrap.className = 'mastery-next-wrap';
      nextWrap.hidden = !stateUI.checkedCurrent;
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.id = 'mastery-review-next';
      nextBtn.className = 'mastery-btn primary';
      nextBtn.textContent = stateUI.reviewIndex + 1 >= queue.length ? 'Xem tổng kết lượt ôn →' : 'Câu tiếp theo →';
      nextBtn.addEventListener('click', () => {
        stateUI.reviewIndex++;
        stateUI.checkedCurrent = false;
        render();
      });
      const exitBtn = document.createElement('button');
      exitBtn.type = 'button';
      exitBtn.className = 'mastery-btn ghost';
      exitBtn.textContent = 'Thoát lượt ôn';
      exitBtn.addEventListener('click', () => {
        stateUI.reviewQueue = null;
        render();
      });
      nextWrap.append(nextBtn, exitBtn);

      card.append(feedback, nextWrap);
      body.appendChild(card);
    }

    function render() {
      modal.replaceChildren();
      const due = getDueItems(stateUI.skillTag);
      const pending = getPendingItems(stateUI.skillTag);
      const mastered = getMasteredItems(stateUI.skillTag);

      const header = document.createElement('div');
      header.className = 'mastery-modal-head';
      const titleWrap = document.createElement('div');
      const h2 = document.createElement('h2');
      h2.textContent = '📒 Sổ Lỗi Sai & Ôn Cách Quãng';
      const sub = document.createElement('p');
      sub.textContent = 'Chu kỳ ghi nhớ: Sai (Mức 0 · 1 ngày) → Đúng lần 1 (3 ngày) → Đúng lần 2 (7 ngày) → Đã thuộc';
      titleWrap.append(h2, sub);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'mastery-close-btn';
      closeBtn.setAttribute('aria-label', 'Đóng');
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', close);
      header.append(titleWrap, closeBtn);
      modal.appendChild(header);

      const body = document.createElement('div');
      body.className = 'mastery-modal-body';

      if (stateUI.reviewQueue) {
        renderReviewScreen(body);
        modal.appendChild(body);
        return;
      }

      const actionBar = document.createElement('div');
      actionBar.className = 'mastery-action-bar';

      const drillDueBtn = document.createElement('button');
      drillDueBtn.type = 'button';
      drillDueBtn.id = 'srs-drill-due-btn';
      drillDueBtn.className = 'mastery-btn primary';
      drillDueBtn.textContent = `🎯 Ôn câu đến hạn (${due.length})`;
      drillDueBtn.disabled = due.length === 0;
      drillDueBtn.addEventListener('click', () => startReview(due));

      const drillAllBtn = document.createElement('button');
      drillAllBtn.type = 'button';
      drillAllBtn.id = 'srs-drill-all-btn';
      drillAllBtn.className = 'mastery-btn accent';
      drillAllBtn.textContent = `⚡ Ôn ngay tất cả câu sai (${pending.length})`;
      drillAllBtn.disabled = pending.length === 0;
      drillAllBtn.addEventListener('click', () => startReview(pending));

      actionBar.append(drillDueBtn, drillAllBtn);

      if (stateUI.skillTag) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'mastery-skill-filter';
        chip.textContent = `Dạng: ${stateUI.skillTag} ✕`;
        chip.addEventListener('click', () => {
          stateUI.skillTag = '';
          render();
        });
        actionBar.appendChild(chip);
      }

      body.appendChild(actionBar);

      const tabs = document.createElement('div');
      tabs.className = 'mastery-tabs';
      [
        { id: 'due', label: `⏰ Đến hạn hôm nay (${due.length})` },
        { id: 'pending', label: `📒 Chưa thuộc (${pending.length})` },
        { id: 'mastered', label: `⭐ Đã thuộc (${mastered.length})` }
      ].forEach(t => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mastery-tab' + (stateUI.tab === t.id ? ' active' : '');
        b.textContent = t.label;
        b.addEventListener('click', () => {
          stateUI.tab = t.id;
          render();
        });
        tabs.appendChild(b);
      });
      body.appendChild(tabs);

      const list = stateUI.tab === 'due' ? due : (stateUI.tab === 'mastered' ? mastered : pending);
      const listWrap = document.createElement('div');
      listWrap.className = 'mastery-list';

      if (!list.length) {
        const empty = document.createElement('div');
        empty.className = 'mastery-empty';
        empty.textContent = stateUI.tab === 'due'
          ? '🎉 Hôm nay không có câu nào đến hạn ôn! Bạn có thể bấm "Ôn ngay tất cả câu sai" nếu muốn luyện trước cùng bố mẹ.'
          : stateUI.tab === 'mastered'
            ? 'Chưa có câu nào lên mốc Đã thuộc (ôn đúng đủ 3 mốc 1 → 3 → 7 ngày).'
            : '🌟 Tuyệt vời! Sổ lỗi sai đang trống.';
        listWrap.appendChild(empty);
      } else {
        list.slice(0, 60).forEach(it => {
          const row = document.createElement('div');
          row.className = 'mastery-item';

          const top = document.createElement('div');
          top.className = 'mastery-item-top';
          const src = document.createElement('span');
          src.className = 'mastery-item-src';
          src.textContent = `${subjectLabel(it.subject)} · ${it.sourceLabel} · ${it.skillTag}`;
          const st = document.createElement('span');
          st.className = 'mastery-item-status' + (it.mastered ? ' mastered' : (isItemDue(it) ? ' due' : ''));
          st.textContent = formatRelativeDue(it);
          top.append(src, st);

          const pr = document.createElement('div');
          pr.className = 'mastery-item-prompt';
          renderSafeRichSpan(pr, it.prompt);

          const ans = document.createElement('div');
          ans.className = 'mastery-item-ans';
          const uSpan = document.createElement('span');
          uSpan.className = 'ans-wrong';
          uSpan.textContent = `Bé chọn: ${it.userAnswer}`;
          const cSpan = document.createElement('span');
          cSpan.className = 'ans-right';
          cSpan.textContent = `Đáp án đúng: ${it.correctAnswer}`;
          ans.append(uSpan, cSpan);

          row.append(top, pr, ans);
          if (it.explanation) {
            const ex = document.createElement('div');
            ex.className = 'mastery-item-exp';
            ex.textContent = `💡 ${it.explanation}`;
            row.appendChild(ex);
          }

          const rowFoot = document.createElement('div');
          rowFoot.className = 'mastery-item-foot';
          const missSpan = document.createElement('span');
          missSpan.textContent = `Sai ${it.misses || 1} lần · Đã ôn ${it.reviews || 0} lần`;
          const oneBtn = document.createElement('button');
          oneBtn.type = 'button';
          oneBtn.className = 'mastery-mini-btn';
          oneBtn.textContent = 'Ôn câu này';
          oneBtn.addEventListener('click', () => startReview([it]));
          rowFoot.append(missSpan, oneBtn);
          row.appendChild(rowFoot);

          listWrap.appendChild(row);
        });
      }

      body.appendChild(listWrap);
      modal.appendChild(body);
    }

    if (opts.autoStartReview) {
      const target = getPendingItems(stateUI.skillTag);
      if (target.length) stateUI.reviewQueue = opts.reviewLimit ? target.slice(0, opts.reviewLimit) : target;
    }

    render();
    bd.appendChild(modal);
    bd.addEventListener('click', e => { if (e.target === bd) close(); });
    document.body.appendChild(bd);
  }

  function openParentReportModal() {
    document.getElementById('mastery-report-modal')?.remove();
    const s = getStatsSummary();

    const bd = document.createElement('div');
    bd.id = 'mastery-report-modal';
    bd.className = 'mastery-backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');

    const modal = document.createElement('div');
    modal.className = 'mastery-modal mastery-report-modal';

    const header = document.createElement('div');
    header.className = 'mastery-modal-head';
    const titleWrap = document.createElement('div');
    const h2 = document.createElement('h2');
    h2.textContent = `📊 Báo Cáo Cho Bố Mẹ — ${s.studentName} (Lớp ${s.studentClass})`;
    const sub = document.createElement('p');
    sub.textContent = `${CONFIG.childLabel} · 🪙 ${s.coins} Xu · 🔥 Streak ${s.streak} ngày`;
    titleWrap.append(h2, sub);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'mastery-close-btn';
    closeBtn.setAttribute('aria-label', 'Đóng');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => bd.remove());
    header.append(titleWrap, closeBtn);

    const body = document.createElement('div');
    body.className = 'mastery-modal-body';

    const kpiGrid = document.createElement('div');
    kpiGrid.className = 'report-kpi-grid';

    function makeKpi(ico, title, main, detail, accentCls) {
      const card = document.createElement('div');
      card.className = `report-kpi-card ${accentCls || ''}`;
      const t = document.createElement('div');
      t.className = 'report-kpi-title';
      if (String(ico).endsWith('.png') || String(ico).endsWith('.webp')) {
        const im = document.createElement('img');
        im.className = 'hub-ico-sm';
        im.src = ico;
        im.alt = '';
        t.append(im, document.createTextNode(' ' + title));
      } else {
        t.textContent = `${ico} ${title}`;
      }
      const m = document.createElement('div');
      m.className = 'report-kpi-main';
      m.textContent = main;
      const d = document.createElement('div');
      d.className = 'report-kpi-sub';
      d.textContent = detail;
      card.append(t, m, d);
      return card;
    }

    kpiGrid.append(
      makeKpi(
        'assets/v4/icons/ioe.png',
        'IOE Tiếng Anh 3',
        `${s.en.answered} / ${s.en.total} câu`,
        `Đúng: ${s.en.accuracy !== null ? s.en.accuracy + '%' : 'Chưa chấm'} · ${s.en.checkedSections}/${s.en.totalSections} dạng`,
        'en'
      ),
      makeKpi(
        'assets/v4/icons/toan.png',
        'Toán & Tiếng Việt',
        `${s.hk1.doneAll} / ${s.hk1.totalExams} đề`,
        `Toán: ${s.hk1.toanDone}/${s.hk1.totalToan} (TB ${s.hk1.toanAvg !== null ? s.hk1.toanAvg : '--'}) · TV: ${s.hk1.tvDone}/${s.hk1.totalTv} (TB ${s.hk1.tvAvg !== null ? s.hk1.tvAvg : '--'}${s.hk1.oralAvg !== null ? ` · Đọc ${s.hk1.oralAvg}/3` : ''})`,
        'hk1'
      ),
      makeKpi(
        'assets/v4/icons/typing.png',
        'Bé Tập Lái (Gõ phím)',
        `${s.typing.done} / ${s.typing.total} bài`,
        `Chính xác TB: ${s.typing.accuracy !== null ? s.typing.accuracy + '%' : '--'}`,
        'typing'
      ),
      makeKpi(
        '📒',
        'Sổ lỗi sai (SRS)',
        `${s.srs.dueCount} câu đến hạn`,
        `Chưa thuộc: ${s.srs.pendingCount} · Đã thuộc: ${s.srs.masteredCount}`,
        'srs'
      )
    );
    body.appendChild(kpiGrid);

    const cols = document.createElement('div');
    cols.className = 'report-two-col';

    const skillPanel = document.createElement('section');
    skillPanel.className = 'report-panel';
    const sh = document.createElement('h3');
    sh.textContent = '🎯 Top dạng bài sai nhiều nhất';
    skillPanel.appendChild(sh);

    if (!s.topWeakSkills.length) {
      const em = document.createElement('div');
      em.className = 'report-empty';
      em.textContent = 'Chưa ghi nhận dạng bài sai nào. Khi bé làm bài và chấm điểm, hệ thống tự tổng hợp tại đây.';
      skillPanel.appendChild(em);
    } else {
      const tbl = document.createElement('div');
      tbl.className = 'report-skill-list';
      const weakest = s.topWeakSkills.find(skill => skill.pending > 0);
      if (weakest) {
        const topDrill = document.createElement('button');
        topDrill.id = 'report-weakest-five';
        topDrill.type = 'button';
        topDrill.className = 'mastery-btn primary';
        topDrill.textContent = 'Luyện ' + Math.min(5, weakest.pending) + ' câu dạng hay sai nhất';
        topDrill.addEventListener('click', () => {
          bd.remove();
          openMistakeBookModal({ filter: 'pending', skillTag: weakest.skillTag, autoStartReview: true, reviewLimit: 5 });
        });
        skillPanel.appendChild(topDrill);
      }
      s.topWeakSkills.forEach(sk => {
        const row = document.createElement('div');
        row.className = 'report-skill-row';
        const info = document.createElement('div');
        info.className = 'report-skill-info';
        const nm = document.createElement('strong');
        nm.textContent = sk.skillTag;
        const cnt = document.createElement('span');
        cnt.textContent = `${sk.totalMisses} lượt sai · ${sk.pending} câu chưa thuộc`;
        info.append(nm, cnt);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mastery-mini-btn hot';
        btn.textContent = '🔥 Ôn ngay dạng này';
        btn.disabled = sk.pending === 0;
        btn.addEventListener('click', () => {
          bd.remove();
          openMistakeBookModal({ filter: 'pending', skillTag: sk.skillTag, autoStartReview: true });
        });
        row.append(info, btn);
        tbl.appendChild(row);
      });
      skillPanel.appendChild(tbl);
    }

    const histPanel = document.createElement('section');
    histPanel.className = 'report-panel';
    const hh = document.createElement('h3');
    hh.textContent = '🕒 10 lượt làm bài gần nhất';
    histPanel.appendChild(hh);

    if (!s.history.length) {
      const em = document.createElement('div');
      em.className = 'report-empty';
      em.textContent = 'Chưa có lịch sử nộp bài.';
      histPanel.appendChild(em);
    } else {
      const ul = document.createElement('div');
      ul.className = 'report-history-list';
      s.history.forEach(h => {
        const row = document.createElement('div');
        row.className = 'report-history-row';
        const left = document.createElement('div');
        const t = document.createElement('strong');
        t.textContent = h.title;
        const dt = document.createElement('span');
        const d = new Date(h.ts || Date.now());
        dt.textContent = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        left.append(t, dt);

        const right = document.createElement('span');
        right.className = 'report-score-pill';
        right.textContent = typeof h.score10 === 'number'
          ? `${h.score10.toFixed(1)}đ (${h.correct}/${h.total})`
          : `${h.correct}/${h.total} (${h.pct}%)`;
        row.append(left, right);
        ul.appendChild(row);
      });
      histPanel.appendChild(ul);
    }

    cols.append(skillPanel, histPanel);
    body.appendChild(cols);

    const foot = document.createElement('div');
    foot.className = 'report-foot-actions';

    const openSrsBtn = document.createElement('button');
    openSrsBtn.type = 'button';
    openSrsBtn.className = 'mastery-btn primary';
    openSrsBtn.textContent = `📒 Mở Sổ lỗi sai (${s.srs.dueCount} đến hạn)`;
    openSrsBtn.addEventListener('click', () => {
      bd.remove();
      openMistakeBookModal({ filter: 'due' });
    });

    const expBtn = document.createElement('button');
    expBtn.type = 'button';
    expBtn.className = 'mastery-btn ghost';
    expBtn.textContent = '💾 Xuất sao lưu 1 file (.json)';
    expBtn.addEventListener('click', exportUnifiedBackup);

    const impInput = document.createElement('input');
    impInput.type = 'file';
    impInput.accept = '.json,application/json';
    impInput.hidden = true;
    impInput.addEventListener('change', e => {
      const f = e.target.files && e.target.files[0];
      if (f) importUnifiedBackup(f);
      e.target.value = '';
    });

    const impBtn = document.createElement('button');
    impBtn.type = 'button';
    impBtn.className = 'mastery-btn ghost';
    impBtn.textContent = '📂 Nhập khôi phục (.json)';
    impBtn.addEventListener('click', () => impInput.click());

    const transferBtn = document.createElement('button');
    transferBtn.type = 'button';
    transferBtn.className = 'mastery-btn ghost';
    transferBtn.textContent = '📱 Tạo mã chuyển máy';
    transferBtn.addEventListener('click', () => {
      bd.remove();
      openTransferModal();
    });

    foot.append(openSrsBtn, expBtn, impBtn, transferBtn, impInput);
    body.appendChild(foot);

    modal.append(header, body);
    bd.appendChild(modal);
    bd.addEventListener('click', e => { if (e.target === bd) bd.remove(); });
    document.body.appendChild(bd);
  }

  window.Mastery = {
    CONFIG,
    loadSrs,
    saveSrs,
    isItemDue,
    classifyEnglishSkill,
    classifyExamSkill,
    recordWrong,
    recordReviewResult,
    syncLegacyWrongKeys,
    recordSession,
    updateSnapshot,
    getDueItems,
    getPendingItems,
    getMasteredItems,
    getDueEnglishKeys,
    getStatsSummary,
    updateBadges,
    openMistakeBookModal,
    openParentReportModal,
    exportUnifiedBackup,
    importUnifiedBackup,
    encodeTransferCode,
    decodeTransferCode,
    canFitInSingleQr,
    applyTransferPayload,
    openTransferModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => updateBadges());
  } else {
    updateBadges();
  }
})();
