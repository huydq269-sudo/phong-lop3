    'use strict';

    const STORAGE_KEY = 'phong_hk1_exams_v1';
    // Trang toan.html / tieng-viet.html khóa môn qua <body data-subject="toan|tv">
    const LOCKED_SUBJECT = ['tv', 'toan'].includes(document.body.dataset.subject) ? document.body.dataset.subject : '';
    const DATA = window.EXAMS_DATA || { tv: [], toan: [] };
    const READ_ALOUD = Array.isArray(window.READ_ALOUD_CARDS) ? window.READ_ALOUD_CARDS : [];
    const DEFAULT_COUNTDOWN_SECONDS = 40 * 60;

    const state = {
      subject: 'tv',
      examNum: { tv: 1, toan: 1 },
      studentName: '',
      studentClass: '',
      answers: {},       // { "tv-1": { fieldKey: value }, ... }
      hideDictation: {},
      submitted: {},     // { "tv-1": true, ... }
      examTimers: {},    // { "tv-1": { elapsed: 0, mode: 'down' } }
      parentMode: false,
      timerSeconds: 0,
      timerRunning: false
    };

    let timerId = null;
    let toastTimer = null;
    let pendingConfirmCb = null;
    let parentGateExpected = 56;
    let activeDuel = null;
    let duelStartedAt = Date.now();
    let examOpenedAt = Date.now();

    function applyDuelFromHash() {
      if (!window.DuelCard || typeof window.DuelCard.parseDuelFromHash !== 'function') return false;
      const d = window.DuelCard.parseDuelFromHash(LOCKED_SUBJECT || '');
      if (!d) return false;
      const list = DATA[d.subj] || [];
      const targetNum = Math.round(Number(d.examId));
      if (!Number.isFinite(targetNum) || targetNum < 1 || targetNum > list.length) return false;
      state.subject = d.subj;
      state.examNum[d.subj] = targetNum;
      activeDuel = d;
      duelStartedAt = Date.now();
      examOpenedAt = Date.now();
      return true;
    }

    function getHk1ElapsedSec(subj, num) {
      const t = state.examTimers && state.examTimers[examKey(subj, num)];
      if (t && t.elapsed > 0) return t.elapsed;
      return Math.max(1, Math.min(2400, Math.round((Date.now() - examOpenedAt) / 1000)));
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed.subject === 'tv' || parsed.subject === 'toan') state.subject = parsed.subject;
        if (parsed.examNum) Object.assign(state.examNum, parsed.examNum);
        if (typeof parsed.studentName === 'string') state.studentName = parsed.studentName;
        if (typeof parsed.studentClass === 'string') state.studentClass = parsed.studentClass;
        if (parsed.answers && typeof parsed.answers === 'object') state.answers = parsed.answers;
        if (parsed.hideDictation && typeof parsed.hideDictation === 'object') state.hideDictation = parsed.hideDictation;
        if (parsed.submitted && typeof parsed.submitted === 'object') state.submitted = parsed.submitted;
        if (parsed.examTimers && typeof parsed.examTimers === 'object') state.examTimers = parsed.examTimers;
        if (typeof parsed.parentMode === 'boolean') state.parentMode = parsed.parentMode;
        if (typeof parsed.timerSeconds === 'number') state.timerSeconds = parsed.timerSeconds;
      } catch (e) {
        console.warn('Could not load saved exams:', e);
      }
    }

    function saveState() {
      try {
        const shared = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        const next = { ...state };
        if (shared.tin) next.tin = shared.tin;
        if (shared.cn) next.cn = shared.cn;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (e) {
        console.warn('Could not save exams:', e);
      }
    }

    function showToast(msg) {
      const box = document.getElementById('toast-banner');
      box.textContent = msg;
      box.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { box.hidden = true; }, 4500);
    }

    function examKey(subj, num) {
      return `${subj}-${num}`;
    }

    function getAns(subj, num, field) {
      return state.answers[examKey(subj, num)]?.[field];
    }

    function setAns(subj, num, field, val) {
      const k = examKey(subj, num);
      if (!state.answers[k]) state.answers[k] = {};
      if (val === '' || val === null || val === undefined || (Array.isArray(val) && val.length === 0)) {
        delete state.answers[k][field];
      } else {
        state.answers[k][field] = val;
      }
      saveState();
      updateProgressOnly();
    }

    function countFilledInExam(subj, num) {
      const map = state.answers[examKey(subj, num)] || {};
      return Object.entries(map).filter(([k, v]) => {
        if (k === 'oral-card' || k === 'oral-touched') return false;
        if (Array.isArray(v)) return v.length > 0;
        return String(v).trim() !== '';
      }).length;
    }

    function getOralCardIndex(num) {
      if (!READ_ALOUD.length) return 0;
      const saved = getAns('tv', num, 'oral-card');
      const idx = Number.parseInt(saved, 10);
      if (Number.isInteger(idx) && idx >= 0 && idx < READ_ALOUD.length) return idx;
      return (Math.max(1, Number(num) || 1) - 1) % READ_ALOUD.length;
    }

    function getOralChecks(num) {
      const touched = getAns('tv', num, 'oral-touched') === '1';
      if (!touched && getAns('tv', num, 'oral-done') === '1') {
        return [true, true, true];
      }
      return [
        getAns('tv', num, 'oral-c1') === '1',
        getAns('tv', num, 'oral-c2') === '1',
        getAns('tv', num, 'oral-c3') === '1'
      ];
    }

    function getOralScore(num) {
      return getOralChecks(num).reduce((sum, ok) => sum + (ok ? 1 : 0), 0);
    }

    function saveOralChecks(num, checks) {
      const arr = [!!checks[0], !!checks[1], !!checks[2]];
      const score = arr.reduce((s, ok) => s + (ok ? 1 : 0), 0);
      setAns('tv', num, 'oral-touched', '1');
      setAns('tv', num, 'oral-c1', arr[0] ? '1' : '');
      setAns('tv', num, 'oral-c2', arr[1] ? '1' : '');
      setAns('tv', num, 'oral-c3', arr[2] ? '1' : '');
      setAns('tv', num, 'oral-done', score === 3 ? '1' : '');
    }

    function countWords(text) {
      const t = String(text || '').trim();
      return t ? t.split(/\s+/).length : 0;
    }

    function el(tag, attrs = {}, children = []) {
      const node = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = v;
        else node.setAttribute(k, v);
      }
      for (const ch of children) {
        if (ch !== null && ch !== undefined) node.append(ch);
      }
      return node;
    }

    // Safe DOM-only rich text renderer supporting **bold**, [[FRAC:a/b]], and static [[BOX]]
    function renderRichText(container, text, opts = {}) {
      const str = String(text || '');
      const pattern = /(\*\*[^*]+\*\*|\[\[FRAC:[^/\]]+\/[^\]]+\]\]|\[\[BOX\]\])/g;
      let last = 0;
      let m;
      while ((m = pattern.exec(str)) !== null) {
        if (m.index > last) {
          container.append(document.createTextNode(str.slice(last, m.index)));
        }
        const tok = m[0];
        if (tok.startsWith('**') && tok.endsWith('**')) {
          container.append(el('strong', { className: 'bold-highlight', text: tok.slice(2, -2) }));
        } else if (tok.startsWith('[[FRAC:')) {
          const inner = tok.slice(7, -2);
          const slashIdx = inner.indexOf('/');
          const num = inner.slice(0, slashIdx).trim();
          const den = inner.slice(slashIdx + 1).trim();
          const frac = el('span', { className: 'frac', 'aria-label': `${num} phần ${den}` }, [
            el('span', { className: 'frac-num', text: num }),
            el('span', { className: 'frac-den', text: den })
          ]);
          container.append(frac);
        } else if (tok === '[[BOX]]') {
          if (opts.staticBoxes) {
            container.append(el('span', { className: 'math-blank-box', text: '?' }));
          } else {
            container.append(document.createTextNode('□'));
          }
        }
        last = m.index + tok.length;
      }
      if (last < str.length) {
        container.append(document.createTextNode(str.slice(last)));
      }
      return container;
    }

    function richEl(tag, className, text, opts = {}) {
      const node = el(tag, className ? { className } : {});
      renderRichText(node, text, opts);
      return node;
    }

    function createNotebookPad(subj, num, field, placeholder, rows = 4, tall = false) {
      const wrap = el('div', { className: 'notebook-wrap' });
      const val = getAns(subj, num, field) || '';

      const toolbar = el('div', { className: 'notebook-toolbar' });
      const hint = el('span', { text: 'Gõ bài viết của con vào dòng kẻ dưới đây (tự động lưu):' });
      const wordCounter = el('span', { text: `${countWords(val)} chữ` });
      toolbar.append(hint, wordCounter);

      const ta = el('textarea', {
        className: 'notebook-pad' + (tall ? ' tall' : ''),
        rows: String(rows),
        placeholder
      });
      ta.value = val;

      const autoGrow = () => {
        ta.style.height = 'auto';
        const minH = tall ? 252 : 144;
        ta.style.height = Math.max(minH, ta.scrollHeight + 6) + 'px';
      };

      ta.addEventListener('input', () => {
        setAns(subj, num, field, ta.value);
        wordCounter.textContent = `${countWords(ta.value)} chữ`;
        autoGrow();
      });

      requestAnimationFrame(autoGrow);
      wrap.append(toolbar, ta);
      return wrap;
    }

    // Determine whether [[BOX]] on this line is just a prompt placeholder before "…..":
    function hasStaticBoxAndDots(text) {
      return /\[\[BOX\]\]/.test(text) && /(?:…{2,}|\.{4,}|…)/.test(text);
    }

    // Replace [[BOX]] and …… / ..... with live inline <input> boxes (safe rich text around inputs)
    function renderInlineText(subj, num, fieldPrefix, text, forceWide = false) {
      const p = el('p', { className: 'inline-line' });
      const keepBoxStatic = hasStaticBoxAndDots(text);
      const tokenRe = /(\[\[BOX\]\]|…{2,}|\.{4,}|…)/g;
      let lastIdx = 0;
      let boxIdx = 0;
      let m;

      while ((m = tokenRe.exec(text)) !== null) {
        if (m.index > lastIdx) {
          renderRichText(p, text.slice(lastIdx, m.index), { staticBoxes: true });
        }
        const tok = m[0];
        if (tok === '[[BOX]]' && keepBoxStatic) {
          p.append(el('span', { className: 'math-blank-box', text: '?' }));
        } else {
          const fKey = `${fieldPrefix}-b${boxIdx++}`;
          const isBox = tok === '[[BOX]]';
          const inpProps = {
            type: 'text',
            className: isBox ? 'inline-box' : ('inline-dots' + (forceWide || tok.length > 10 ? ' wide' : '')),
            placeholder: isBox ? '?' : 'Gõ vào đây...'
          };
          if (subj === 'toan' && (isBox || !/dư|viết/i.test(text))) {
            inpProps.inputMode = 'decimal';
          }
          const inp = el('input', inpProps);
          inp.value = getAns(subj, num, fKey) || '';
          inp.addEventListener('input', () => setAns(subj, num, fKey, inp.value));
          p.append(inp);
        }
        lastIdx = m.index + tok.length;
      }
      if (lastIdx < text.length) {
        renderRichText(p, text.slice(lastIdx), { staticBoxes: true });
      }
      return p;
    }

    function renderDiagramList(images) {
      if (!images || !images.length) return null;
      const box = el('div', { className: 'q-diagrams' });
      for (const src of images) {
        const img = el('img', { src, alt: 'Hình minh họa bài toán' });
        img.addEventListener('click', () => {
          document.getElementById('modal-img').src = src;
          document.getElementById('image-modal').hidden = false;
        });
        box.append(img);
      }
      return box;
    }

    function renderMcqOptions(subj, num, field, options) {
      const grid = el('div', { className: 'mcq-grid' + (options.every(o => o.length <= 3) ? ' cols-4' : '') });
      const cur = getAns(subj, num, field);
      const buttons = [];
      for (const opt of options) {
        const btn = el('button', {
          type: 'button',
          className: 'opt-btn' + (cur === opt ? ' selected' : ''),
          'data-opt': opt
        });
        renderRichText(btn, opt);
        btn.addEventListener('click', () => {
          const next = getAns(subj, num, field) === opt ? '' : opt;
          setAns(subj, num, field, next);
          buttons.forEach(b => b.classList.toggle('selected', b.dataset.opt === next));
        });
        buttons.push(btn);
        grid.append(btn);
      }
      return grid;
    }

    function renderTfRows(subj, num, fBase, items) {
      const wrap = el('div', { style: 'display:grid; gap:6px;' });
      items.forEach((rawText, idx) => {
        const cleanLn = rawText.replace(/\[\[BOX\]\]/g, '').trim();
        const row = el('div', { className: 'tf-row' });
        row.append(richEl('span', '', cleanLn));
        const pills = el('div', { className: 'tf-pills' });
        const cur = getAns(subj, num, `${fBase}-tf${idx}`);
        const btnD = el('button', { type: 'button', className: 'tf-btn' + (cur === 'Đ' ? ' selected' : ''), text: 'Đ' });
        const btnS = el('button', { type: 'button', className: 'tf-btn' + (cur === 'S' ? ' selected' : ''), text: 'S' });
        btnD.addEventListener('click', () => {
          const nxt = getAns(subj, num, `${fBase}-tf${idx}`) === 'Đ' ? '' : 'Đ';
          setAns(subj, num, `${fBase}-tf${idx}`, nxt);
          btnD.classList.toggle('selected', nxt === 'Đ');
          btnS.classList.toggle('selected', nxt === 'S');
        });
        btnS.addEventListener('click', () => {
          const nxt = getAns(subj, num, `${fBase}-tf${idx}`) === 'S' ? '' : 'S';
          setAns(subj, num, `${fBase}-tf${idx}`, nxt);
          btnD.classList.toggle('selected', nxt === 'Đ');
          btnS.classList.toggle('selected', nxt === 'S');
        });
        pills.append(btnD, btnS);
        row.append(pills);
        wrap.append(row);
      });
      return wrap;
    }

    // Normalization and Auto-Grading
    function normVal(v, keepPunct = false) {
      const s = String(v || '').trim();
      if (keepPunct && /^[.!?:,]$/.test(s)) return s;
      let out = s.toLowerCase()
        .replace(/[–−]/g, '-')
        .replace(/\s*\(\s*dư\s*(\d+)\s*\)/gi, ' dư $1')
        .replace(/\s*,\s*dư\s*(\d+)/gi, ' dư $1')
        .replace(/\bdư\s*(\d+)/gi, ' dư $1')
        .replace(/\s+/g, ' ')
        .trim();
      // Normalize thousand separators like "1 000" -> "1000"
      if (/^\d{1,3}( \d{3})+$/.test(out)) {
        out = out.replace(/ /g, '');
      }
      // Trim trailing dot unless punctuation-only
      if (out.length > 1 && out.endsWith('.')) out = out.slice(0, -1).trim();
      return out;
    }

    function matchesExpected(actual, expected) {
      if (Array.isArray(expected)) {
        return expected.some(opt => matchesExpected(actual, opt));
      }
      const keepPunct = /^[.!?:,]$/.test(String(expected).trim());
      return normVal(actual, keepPunct) === normVal(expected, keepPunct) && String(actual || '').trim() !== '';
    }

    function extractFillInputKeys(subj, num, fBase, q) {
      const lines = q.lines && q.lines.length ? q.lines : [q.prompt];
      const prefix = q.lines && q.lines.length ? null : `${fBase}-p`;
      const tokenRe = /(\[\[BOX\]\]|…{2,}|\.{4,}|…)/g;
      const keys = [];
      lines.forEach((ln, lIdx) => {
        const keepBoxStatic = hasStaticBoxAndDots(ln);
        let bIdx = 0;
        let m;
        tokenRe.lastIndex = 0;
        while ((m = tokenRe.exec(ln)) !== null) {
          if (m[0] === '[[BOX]]' && keepBoxStatic) continue;
          const pfx = prefix || `${fBase}-l${lIdx}`;
          keys.push(`${pfx}-b${bIdx++}`);
        }
      });
      return keys;
    }

    function gradeQuestion(subj, num, q) {
      if (!q || q.answer === undefined || q.answer === null) return null;
      const fBase = subj === 'tv' ? `q${q.id}` : (q.label && q.label.startsWith('Bài') ? `p2-b${q.id}` : `p1-q${q.id}`);
      let total = 0;
      let ok = 0;

      if (q.kind === 'mcq') {
        total = 1;
        const val = String(getAns(subj, num, fBase) || '').trim();
        if (val === q.answer || val.startsWith(q.answer + '.')) ok = 1;
      } else if (q.kind === 'tf' || q.kind === 'tf-table') {
        total = q.answer.length;
        q.answer.forEach((exp, idx) => {
          if ((getAns(subj, num, `${fBase}-tf${idx}`) || '') === exp) ok++;
        });
      } else if (q.kind === 'match') {
        total = q.answer.length;
        q.answer.forEach((exp, idx) => {
          const val = String(getAns(subj, num, `${fBase}-m${idx}`) || '').trim().toLowerCase();
          if (val && val.startsWith(exp.toLowerCase() + ')')) ok++;
        });
      } else if (q.kind === 'order-table') {
        total = q.answer.length;
        q.answer.forEach((exp, idx) => {
          if (String(getAns(subj, num, `${fBase}-ord${idx}`) || '').trim() === String(exp)) ok++;
        });
      } else if (q.kind === 'odd-group') {
        total = q.answer.length;
        q.answer.forEach((exp, idx) => {
          if (matchesExpected(getAns(subj, num, `${fBase}-odd${idx}`), exp)) ok++;
        });
      } else if (q.kind === 'categorize-table') {
        total = q.answer.length;
        q.answer.forEach((expWords, cIdx) => {
          const raw = String(getAns(subj, num, `${fBase}-cat${cIdx}`) || '');
          const gotTokens = raw.split(/[,;\n]+/).map(s => normVal(s)).filter(Boolean).sort();
          const expTokens = expWords.map(s => normVal(s)).sort();
          if (gotTokens.length === expTokens.length && gotTokens.every((t, i) => t === expTokens[i])) ok++;
        });
      } else if (q.kind === 'fill') {
        const keys = extractFillInputKeys(subj, num, fBase, q);
        total = q.answer.length;
        q.answer.forEach((exp, i) => {
          if (matchesExpected(getAns(subj, num, keys[i]), exp)) ok++;
        });
      } else if (q.kind === 'compute') {
        total = q.answer.length;
        q.answer.forEach((exp, idx) => {
          let val = String(getAns(subj, num, `${fBase}-c${idx}`) || '');
          // If child wrote "= 228" or "207 + 21 = 228", extract last segment after '=' too
          if (val.includes('=')) val = val.split('=').pop().trim();
          if (matchesExpected(val, exp)) ok++;
        });
      } else if (q.kind === 'table-fill') {
        const rows = ['1', '2'];
        rows.forEach(rKey => {
          const rowExp = q.answer[rKey] || [];
          rowExp.forEach((exp, idx) => {
            total++;
            if (matchesExpected(getAns(subj, num, `${fBase}-t${rKey}-${idx + 1}`), exp)) ok++;
          });
        });
      } else if (q.kind === 'flow-fill' || q.kind === 'puzzle-fill') {
        total = q.answer.length;
        q.answer.forEach((exp, idx) => {
          if (matchesExpected(getAns(subj, num, `${fBase}-s${idx}`), exp)) ok++;
        });
      }
      if (!total) return null;
      return { ok, total, full: ok === total };
    }

    function computeExamGrade(subj, exam) {
      const qs = subj === 'tv' ? exam.questions : [...exam.part1, ...exam.part2];
      let qCorrect = 0, qTotal = 0, slotCorrect = 0, slotTotal = 0;
      const byId = new Map();
      qs.forEach(q => {
        const res = gradeQuestion(subj, exam.num, q);
        if (res) {
          qTotal++;
          slotTotal += res.total;
          slotCorrect += res.ok;
          if (res.full) qCorrect++;
          byId.set(q, res);
        }
      });
      if (subj === 'tv') {
        const oralScore = getOralScore(exam.num);
        const readingScore7 = slotTotal ? ((slotCorrect / slotTotal) * 7) : 0;
        const score10 = Math.min(10, oralScore + readingScore7);
        return { qCorrect, qTotal, slotCorrect, slotTotal, oralScore, readingScore7, score10, byId };
      }
      const score10 = slotTotal ? ((slotCorrect / slotTotal) * 10) : 0;
      return { qCorrect, qTotal, slotCorrect, slotTotal, score10, byId };
    }

    let hk1ParentExpandAll = false;

    function buildHk1TeachingTip(subj, q, sampleText, meta = {}) {
      if (meta.isEssay) {
        return 'Bố mẹ hỏi gợi mở con 3 ý theo mạch Mở bài – Thân bài – Kết bài (mỗi ý 1–2 câu kể miệng thành tiếng trước khi gõ), rồi nhắc con kiểm tra viết hoa đầu câu và dấu chấm kết câu.';
      }
      const prompt = String((q && q.prompt) || '') + ' ' + String((q && q.lines && q.lines.join(' ')) || '');
      const low = prompt.toLowerCase();
      if (subj === 'toan') {
        if (low.includes('frac:') || low.includes('phần')) {
          return 'Bố mẹ cho con đếm tổng số phần BẰNG NHAU mà hình đã chia để làm mẫu số, rồi đếm số phần được tô màu làm tử số.';
        }
        if (low.includes('biểu thức') || low.includes('tính giá trị')) {
          return 'Nhắc con quy tắc tính biểu thức lớp 3: thực hiện nhân/chia trước, cộng/trừ sau; nếu có dấu ngoặc đơn () thì tính trong ngoặc trước rồi mới tính kết quả cuối.';
        }
        if (low.includes('đặt tính') || low.includes('dư') || String(sampleText || '').toLowerCase().includes('dư')) {
          return 'Với phép chia, nhắc con đặt tính chia từ trái sang phải, kiểm tra SỐ DƯ luôn phải BÉ HƠN số chia và thử lại bằng: Thương × Số chia + Số dư = Số bị chia.';
        }
        if (low.includes('tìm x') || low.includes('[[box]]') || low.includes('ô trống')) {
          return 'Hỏi con tên gọi thành phần chưa biết (Số hạng / Số bị trừ / Số trừ / Thừa số / Số bị chia) rồi đọc quy tắc tìm để con tự tính bước 1, sau đó thay số ngược lại thử.';
        }
        if (low.includes('góc vuông') || low.includes('đỉnh') || low.includes('cạnh') || low.includes('chu vi') || low.includes('hình')) {
          return 'Bố mẹ cùng con chỉ tay đếm trực tiếp từng đỉnh, cạnh hoặc dùng ê-ke kiểm tra góc vuông trên hình; với chu vi thì cộng độ dài tất cả các cạnh (hoặc (dài + rộng) × 2).';
        }
        if (low.includes('kg') || low.includes(' g') || low.includes('ml') || low.includes('mm') || low.includes('dm') || low.includes('đơn vị')) {
          return 'Nhắc con đổi về CÙNG MỘT ĐƠN VỊ trước khi tính (1 kg = 1000 g; 1 l = 1000 ml; 1 m = 10 dm = 100 cm = 1000 mm).';
        }
        if (low.includes('nhiệt kế') || low.includes('đồng hồ') || low.includes('quy luật')) {
          return 'Hướng dẫn con nhìn kỹ vạch chia nhỏ trên nhiệt kế/mặt đồng hồ hoặc tìm nhóm lặp lại theo thứ tự 1–2–3 của quy luật hình.';
        }
        if (q && q.kind === 'tf') {
          return 'Bảo con tự nhẩm tính riêng từng vế a), b) ra nháp trước rồi mới đối chiếu xem phép tính ghi trong đề đúng (Đ) hay sai (S).';
        }
        if ((q && !q.options) && (low.includes('hỏi') || low.includes('tất cả') || low.includes('còn lại') || low.includes('gấp') || low.includes('kém'))) {
          return 'Bố mẹ cùng con tóm tắt 2 dòng (Cho biết gì? Hỏi gì?), xác định xem bài giải cần 1 bước hay 2 bước phép tính rồi hướng dẫn con viết câu lời giải đủ ý và đơn vị.';
        }
        return 'Hướng dẫn con đọc kỹ câu hỏi, nháp phép tính ra bảng nháp rồi đối chiếu kết quả trước khi chọn đáp án.';
      }
      // Tiếng Việt
      if (prompt.includes('**')) {
        return 'Chỉ cho con phần chữ in đậm rồi hỏi nó trả lời cho câu hỏi nào: chỉ người/vật (Ai? Cái gì?), chỉ hành động (Làm gì?), chỉ đặc điểm (Thế nào?), chỉ thời gian (Khi nào?) hay nơi chốn (Ở đâu?).';
      }
      if (low.includes('không cùng nhóm') || low.includes('khoanh')) {
        return 'Bố mẹ bảo con gọi tên từng từ thuộc nhóm nào (sự vật, hoạt động hay đặc điểm) để con tự phát hiện ra 1 từ “lạc nhóm”.';
      }
      if (low.includes('gạch') || low.includes('lỗi') || low.includes('viết lại') || low.includes('đặt câu')) {
        return 'Hướng dẫn con đọc to câu văn để nghe xem chỗ nào viết sai chính tả hoặc thiếu ý, sau khi sửa bảo con đọc lại cả câu xem đã trọn nghĩa chưa.';
      }
      if (q && q.kind === 'mcq') {
        return 'Cho con quay lại bài đọc phía trên, lấy ngón tay chỉ đúng dòng có từ khóa giống câu hỏi để tự kiểm chứng đáp án thay vì đoán.';
      }
      return 'Bố mẹ cho con tìm chi tiết gợi ý ngay trong đoạn văn đọc hiểu và hướng dẫn con trả lời thành câu hoàn chỉnh, viết hoa đầu câu.';
    }

    function attachParentHelper(card, sampleText, label = '👨‍👩‍👧 Đáp án & cách bố mẹ giảng cho con', meta = {}) {
      if (!state.parentMode || !sampleText) return;
      const bar = el('div', { className: 'parent-bar' });
      const btn = el('button', { type: 'button', className: 'parent-toggle-btn', text: hk1ParentExpandAll ? '🔼 Thu gọn hướng dẫn' : label });
      const box = el('div', { className: 'parent-answer-box', hidden: !hk1ParentExpandAll });

      const ansTitle = el('div', { style: 'font-weight:800;color:#047857;margin-bottom:2px;', text: '✅ Đáp án & lời giải chuẩn:' });
      const ansBody = el('div');
      renderRichText(ansBody, sampleText, { staticBoxes: true });

      const tipTitle = el('div', { style: 'font-weight:800;color:#1D4ED8;margin-top:8px;margin-bottom:2px;', text: '🗣️ Cách bố mẹ giảng cho con:' });
      const tipBody = el('div', { style: 'color:#1E293B;font-weight:600;', text: buildHk1TeachingTip(meta.subj || state.subject, meta.q, sampleText, meta) });

      box.append(ansTitle, ansBody, tipTitle, tipBody);
      btn.addEventListener('click', () => {
        box.hidden = !box.hidden;
        btn.textContent = box.hidden ? label : '🔼 Thu gọn hướng dẫn';
      });
      bar.append(btn, box);
      card.append(bar);
    }

    function buildStep1Hint(sampleText) {
      const firstLine = String(sampleText || '')
        .split(/\n+/)
        .map(s => s.trim())
        .find(Boolean) || '';
      if (!firstLine) return 'Đọc kỹ dữ kiện đề bài và thực hiện từng bước nhé!';
      return firstLine
        .replace(/(Đáp số\s*:).*$/i, '$1 ...')
        .replace(/(=)\s*[-+]?[\d.,]+(?:\s*[^\n]*)?$/g, '$1 ...');
    }

    function attachEaseLearningTools(card, subj, num, q, speechParts) {
      if (!window.HubV2) return;
      const learnBar = el('div', { className: 'hub-v3-learn-bar' });
      let hasControl = false;

      if (speechParts && speechParts.length) {
        const readText = speechParts.filter(Boolean).join('. ');
        const spkBtn = el('button', { type: 'button', className: 'hub-v3-speak-btn', text: '🔊 Đọc đề' });
        spkBtn.addEventListener('click', () => window.HubV2.speakVi(readText, spkBtn));
        learnBar.append(spkBtn);
        hasControl = true;
      }

      let hintBox = null;
      if (q && q.sampleAnswer) {
        const hintId = `hk1:${subj}-${num}-q${q.id || ''}-${q.label || ''}`;
        const unlocked = window.HubV2.isHintUnlocked(hintId);
        const hintBtn = el('button', {
          type: 'button',
          className: 'hub-v3-hint-btn',
          text: unlocked ? '💡 Gợi ý (Đã mở)' : '💡 Gợi ý (-5 Xu)'
        });
        hintBox = el('div', {
          className: 'hub-v3-hint-box',
          hidden: !unlocked,
          text: '💡 Định hướng bước 1: ' + buildStep1Hint(q.sampleAnswer)
        });
        hintBtn.addEventListener('click', () => {
          const res = window.HubV2.unlockHint(hintId, 5);
          if (!res.ok) return;
          hintBtn.textContent = '💡 Gợi ý (Đã mở)';
          hintBox.hidden = false;
        });
        learnBar.append(hintBtn);
        hasControl = true;
      }

      if (hasControl) {
        const parentBar = card.querySelector('.parent-bar');
        if (parentBar) {
          parentBar.before(learnBar);
          if (hintBox) parentBar.before(hintBox);
        } else {
          card.append(learnBar);
          if (hintBox) card.append(hintBox);
        }
      }
    }

    function decorateCardWithGrade(card, res, isSubmitted, sampleText, meta = {}) {
      if (isSubmitted && res) {
        card.classList.add(res.full ? 'graded-correct' : 'graded-wrong');
        const msg = res.full
          ? (res.total > 1 ? `✓ Đúng (${res.ok}/${res.total} ý)` : '✓ Đúng')
          : `✗ Chưa đúng (${res.ok}/${res.total} ý)`;
        const pill = el('span', { className: 'grade-pill ' + (res.full ? 'ok' : 'err'), text: msg });
        card.prepend(pill);
      }
      attachParentHelper(card, sampleText, '👨‍👩‍👧 Đáp án & cách bố mẹ giảng cho con', meta);
    }

    // Dictation Sentence Splitter & TTS Controller
    function splitDictationSentences(dictation) {
      const out = [];
      if (dictation.title && dictation.title !== 'Nghe – viết') {
        out.push(dictation.title + '.');
      }
      for (const para of (dictation.paragraphs || [])) {
        const cleaned = para.trim();
        if (!cleaned) continue;
        const parts = cleaned.match(/[^.!?…]+(?:[.!?…]+[”"»)]*|$)/g) || [cleaned];
        for (const p of parts) {
          const s = p.trim();
          if (s) out.push(s);
        }
      }
      return out.length ? out : [dictation.title || 'Nghe viết'];
    }

    let activeAudio = null;
    let activeOralSpeakBtn = null;
    let oralTimerInterval = null;
    let oralRecorder = null;
    let oralRecStream = null;
    let oralRecTimer = null;
    let oralRecBlobUrl = null;

    function stopOralTimer() {
      if (oralTimerInterval) {
        clearInterval(oralTimerInterval);
        oralTimerInterval = null;
      }
    }

    function cleanupOralRecording() {
      if (oralRecTimer) {
        clearInterval(oralRecTimer);
        oralRecTimer = null;
      }
      if (oralRecorder) {
        try {
          oralRecorder.onstop = null;
          if (oralRecorder.state !== 'inactive') oralRecorder.stop();
        } catch (_) {}
        oralRecorder = null;
      }
      if (oralRecStream) {
        try {
          oralRecStream.getTracks().forEach(t => t.stop());
        } catch (_) {}
        oralRecStream = null;
      }
      if (oralRecBlobUrl) {
        try { URL.revokeObjectURL(oralRecBlobUrl); } catch (_) {}
        oralRecBlobUrl = null;
      }
    }

    function stopSpeech() {
      stopOralTimer();
      if (window.PhongAudio && typeof window.PhongAudio.stopAll === 'function') {
        window.PhongAudio.stopAll();
      }
      if (activeAudio) {
        try {
          activeAudio.pause();
          activeAudio.currentTime = 0;
        } catch (e) {}
        activeAudio = null;
      }
      if (activeOralSpeakBtn) {
        activeOralSpeakBtn.classList.remove('speaking');
        activeOralSpeakBtn.textContent = '🔊 Nghe đọc mẫu';
        activeOralSpeakBtn = null;
      }
      if (window.HubV2 && typeof window.HubV2.stopSpeakVi === 'function') {
        window.HubV2.stopSpeakVi();
      } else if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
    }

    function buildOralCard(exam) {
      const subj = 'tv';
      const num = exam.num;
      const oralCard = el('div', { id: 'oral-card', className: 'oral-card' });

      function formatMmSs(sec) {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      }

      function renderOralInner() {
        stopOralTimer();
        cleanupOralRecording();
        oralCard.replaceChildren();

        const idx = getOralCardIndex(num);
        const card = READ_ALOUD[idx] || {
          id: num,
          title: 'Phiếu luyện đọc',
          type: 'prose',
          passage: exam.oral || 'Bé hãy luyện đọc to, rõ ràng và diễn cảm.',
          question: 'Con hãy nêu điều con nhớ nhất trong đoạn vừa đọc.',
          hint: 'Trả lời tròn câu, đúng nội dung đoạn đọc.'
        };
        const wc = countWords(card.passage);
        let checks = getOralChecks(num);

        const topRow = el('div', { className: 'oral-top-row' });
        topRow.append(el('h4', { className: 'subsection-title', style: 'margin:0;', text: 'I. Đọc thành tiếng (3 điểm)' }));
        const scoreBadge = el('span', { className: 'oral-score-pill' });
        topRow.append(scoreBadge);

        const head = el('div', { className: 'oral-head' });
        const titleWrap = el('div', { className: 'oral-title-wrap' }, [
          el('h5', { className: 'oral-passage-title', text: `📖 Phiếu số ${card.id}: ${card.title}` }),
          el('span', { className: 'oral-word-badge', text: `~${wc} chữ` })
        ]);
        const drawBtn = el('button', {
          type: 'button',
          id: 'oral-draw-btn',
          className: 'btn oral-draw-btn',
          text: '🎲 Bốc thăm đoạn khác'
        });
        drawBtn.addEventListener('click', () => {
          stopSpeech();
          if (READ_ALOUD.length > 1) {
            let nextIdx = idx;
            for (let t = 0; t < 10 && nextIdx === idx; t++) {
              nextIdx = Math.floor(Math.random() * READ_ALOUD.length);
            }
            if (nextIdx === idx) nextIdx = (idx + 1) % READ_ALOUD.length;
            setAns(subj, num, 'oral-card', String(nextIdx));
          }
          renderOralInner();
        });
        head.append(titleWrap, drawBtn);

        const passageBox = el('div', {
          id: 'oral-passage-text',
          className: 'oral-passage' + (card.type === 'poem' ? ' is-poem' : ''),
          text: card.passage
        });

        // Audio sample + Stopwatch toolbar
        const tools = el('div', { className: 'oral-tools' });
        const speakBtn = el('button', {
          type: 'button',
          id: 'oral-speak-btn',
          className: 'btn oral-speak-btn',
          text: '🔊 Nghe đọc mẫu'
        });
        if (window.PhongAudio && typeof window.PhongAudio.loadManifest === 'function') {
          window.PhongAudio.loadManifest(false);
        }
        speakBtn.addEventListener('click', () => {
          const wasSelf = activeOralSpeakBtn === speakBtn;
          stopSpeech();
          if (wasSelf) return;

          const mp3Url = (window.PhongAudio && typeof window.PhongAudio.getCachedReadAloudUrl === 'function')
            ? window.PhongAudio.getCachedReadAloudUrl(card.id)
            : null;
          const text = `${card.title}. ${card.passage}`;

          if (!mp3Url && !('speechSynthesis' in window)) {
            showToast('Trình duyệt không hỗ trợ đọc giọng nói.');
            return;
          }

          activeOralSpeakBtn = speakBtn;
          speakBtn.classList.add('speaking');
          speakBtn.textContent = '⏸ Dừng đọc mẫu';
          const resetOralBtn = () => {
            if (activeOralSpeakBtn === speakBtn) {
              speakBtn.classList.remove('speaking');
              speakBtn.textContent = '🔊 Nghe đọc mẫu';
              activeOralSpeakBtn = null;
            }
          };

          if (window.PhongAudio && typeof window.PhongAudio.play === 'function') {
            window.PhongAudio.play({
              url: mp3Url || '',
              text,
              lang: 'vi-VN',
              rate: 0.85,
              onEnd: resetOralBtn
            });
            return;
          }

          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = 'vi-VN';
          utter.rate = 0.85;
          utter.onend = resetOralBtn;
          utter.onerror = resetOralBtn;
          window.speechSynthesis.speak(utter);
        });

        let oralSec = 0;
        let oralRunning = false;
        const timerPill = el('div', { className: 'oral-timer-pill', title: 'Đo tốc độ đọc (gợi ý hoàn thành trong 60 giây)' });
        const timerText = el('span', { id: 'oral-timer-display', text: '⏱️ 00:00' });
        const timerAlert = el('span', { className: 'oral-timer-alert', hidden: true, text: 'Quá 60 giây!' });
        const timerToggle = el('button', { type: 'button', id: 'oral-timer-toggle', className: 'mini-btn', text: '▶ Bấm giờ đọc' });
        const timerReset = el('button', { type: 'button', id: 'oral-timer-reset', className: 'mini-btn', text: '↺', title: 'Đặt lại giờ đọc' });

        function syncOralTimerUI() {
          timerText.textContent = `⏱️ ${formatMmSs(oralSec)}`;
          const over = oralSec >= 60;
          timerPill.classList.toggle('over-60', over);
          timerAlert.hidden = !over;
          timerToggle.textContent = oralRunning ? '⏸ Tạm dừng' : '▶ Bấm giờ đọc';
        }

        timerToggle.addEventListener('click', () => {
          if (oralRunning) {
            stopOralTimer();
            oralRunning = false;
            syncOralTimerUI();
            return;
          }
          oralRunning = true;
          syncOralTimerUI();
          oralTimerInterval = setInterval(() => {
            oralSec++;
            syncOralTimerUI();
          }, 1000);
        });

        timerReset.addEventListener('click', () => {
          stopOralTimer();
          oralRunning = false;
          oralSec = 0;
          syncOralTimerUI();
        });

        timerPill.append(timerText, timerAlert, timerToggle, timerReset);
        tools.append(speakBtn, timerPill);

        const canRecordVoice = typeof window.MediaRecorder === 'function'
          && Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function');
        let playbackWrap = null;
        if (canRecordVoice) {
          const recBtn = el('button', {
            type: 'button',
            id: 'oral-record-btn',
            className: 'btn oral-record-btn',
            text: '🎙️ Thu giọng nghe lại'
          });
          playbackWrap = el('div', { id: 'oral-playback-wrap', className: 'oral-playback-wrap', hidden: true });
          const recAudio = el('audio', { id: 'oral-playback-audio', controls: 'true' });
          const playBtn = el('button', { type: 'button', className: 'mini-btn', text: '▶️ Nghe lại' });
          const delBtn = el('button', { type: 'button', className: 'mini-btn', text: '🗑️ Xóa bản thu' });
          playBtn.addEventListener('click', () => {
            try { recAudio.currentTime = 0; recAudio.play(); } catch (_) {}
          });
          delBtn.addEventListener('click', () => {
            cleanupOralRecording();
            recAudio.removeAttribute('src');
            playbackWrap.hidden = true;
            recBtn.classList.remove('recording');
            recBtn.textContent = '🎙️ Thu giọng nghe lại';
          });
          playbackWrap.append(recAudio, playBtn, delBtn);

          if (typeof navigator.mediaDevices.enumerateDevices === 'function') {
            navigator.mediaDevices.enumerateDevices().then(devs => {
              if (Array.isArray(devs) && devs.length > 0 && !devs.some(d => d.kind === 'audioinput')) {
                recBtn.hidden = true;
              }
            }).catch(() => {});
          }

          recBtn.addEventListener('click', async () => {
            if (oralRecorder && oralRecorder.state === 'recording') {
              try { oralRecorder.stop(); } catch (_) {}
              recBtn.classList.remove('recording');
              recBtn.textContent = '🎙️ Thu giọng nghe lại';
              return;
            }
            stopSpeech();
            cleanupOralRecording();
            recAudio.removeAttribute('src');
            playbackWrap.hidden = true;
            try {
              const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
              oralRecStream = stream;
              const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']
                .find(m => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(m)) || '';
              const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
              oralRecorder = recorder;
              const chunks = [];
              let recSec = 0;
              recorder.ondataavailable = ev => {
                if (ev.data && ev.data.size > 0) chunks.push(ev.data);
              };
              recorder.onstop = () => {
                if (oralRecTimer) { clearInterval(oralRecTimer); oralRecTimer = null; }
                if (oralRecStream) {
                  try { oralRecStream.getTracks().forEach(t => t.stop()); } catch (_) {}
                  oralRecStream = null;
                }
                oralRecorder = null;
                recBtn.classList.remove('recording');
                recBtn.textContent = '🎙️ Thu giọng nghe lại';
                if (chunks.length) {
                  const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
                  oralRecBlobUrl = URL.createObjectURL(blob);
                  recAudio.src = oralRecBlobUrl;
                  playbackWrap.hidden = false;
                }
              };
              recorder.start();
              recBtn.classList.add('recording');
              recBtn.textContent = '⏹️ Dừng thu (00:00)';
              oralRecTimer = setInterval(() => {
                recSec++;
                recBtn.textContent = `⏹️ Dừng thu (${formatMmSs(recSec)})`;
                if (recSec >= 120 && oralRecorder && oralRecorder.state === 'recording') {
                  try { oralRecorder.stop(); } catch (_) {}
                }
              }, 1000);
            } catch (err) {
              cleanupOralRecording();
              recBtn.classList.remove('recording');
              recBtn.textContent = '🎙️ Thu giọng nghe lại';
              if (err && (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError')) {
                recBtn.hidden = true;
                showToast('Máy chưa có micro để thu âm.');
              } else {
                showToast('Chưa mở được micro. Bố mẹ kiểm tra quyền micro nếu muốn thu nhé.');
              }
            }
          });

          tools.append(recBtn);
        }

        // Oral Question + Hint
        const qaBox = el('div', { className: 'oral-qa' });
        qaBox.append(el('p', { className: 'oral-question-text', text: `❓ Câu hỏi phụ: ${card.question}` }));
        const hintBtn = el('button', {
          type: 'button',
          id: 'oral-hint-btn',
          className: 'btn oral-hint-btn',
          style: 'width:fit-content;',
          text: '👁️ Xem gợi ý đáp án'
        });
        const hintBox = el('div', {
          id: 'oral-hint-box',
          className: 'oral-hint-box',
          hidden: true,
          text: `💡 Gợi ý: ${card.hint}`
        });
        hintBtn.addEventListener('click', () => {
          hintBox.hidden = !hintBox.hidden;
          hintBtn.textContent = hintBox.hidden ? '👁️ Xem gợi ý đáp án' : '🔼 Ẩn gợi ý đáp án';
        });
        qaBox.append(hintBtn, hintBox);

        // 3 Criteria Checkboxes + Quick 3/3 Button
        const rubric = el('div', { className: 'oral-rubric' });
        const checksGrid = el('div', { className: 'oral-checks' });
        const labels = [
          'Đọc to, rõ ràng (+1đ)',
          'Đúng tốc độ, ít vấp (+1đ)',
          'Trả lời đúng câu hỏi (+1đ)'
        ];
        const checkInputs = [];
        const checkWraps = [];

        const quickBtn = el('button', {
          type: 'button',
          id: 'oral-quick-btn',
          className: 'btn oral-quick-btn'
        });

        function refreshScoreUI() {
          const pts = checks.reduce((s, ok) => s + (ok ? 1 : 0), 0);
          scoreBadge.textContent = `Điểm đọc: ${pts} / 3 điểm`;
          scoreBadge.classList.toggle('full', pts === 3);
          checkInputs.forEach((inp, i) => {
            inp.checked = checks[i];
            checkWraps[i].classList.toggle('checked', checks[i]);
          });
          quickBtn.className = 'btn oral-quick-btn' + (pts === 3 ? ' btn-primary' : '');
          quickBtn.textContent = pts === 3 ? '✓ Đã đạt 3/3 điểm (Bấm để bỏ)' : '✅ Đánh dấu đạt 3/3 điểm';
        }

        labels.forEach((lbl, i) => {
          const wrap = el('label', { className: 'oral-check' });
          const cb = el('input', { type: 'checkbox', 'data-oral-idx': String(i) });
          cb.checked = checks[i];
          cb.addEventListener('change', () => {
            checks[i] = cb.checked;
            saveOralChecks(num, checks);
            refreshScoreUI();
          });
          wrap.append(cb, el('span', { text: lbl }));
          checkInputs.push(cb);
          checkWraps.push(wrap);
          checksGrid.append(wrap);
        });

        quickBtn.addEventListener('click', () => {
          const allDone = checks.every(Boolean);
          checks = allDone ? [false, false, false] : [true, true, true];
          saveOralChecks(num, checks);
          refreshScoreUI();
        });

        const rubricActions = el('div', { className: 'oral-rubric-actions' }, [
          el('span', { style: 'font-size:0.82rem;color:var(--muted);font-weight:600;', text: 'Phụ huynh nghe bé đọc rồi tích tiêu chí tương ứng (tối đa 3 điểm):' }),
          quickBtn
        ]);
        refreshScoreUI();

        rubric.append(checksGrid, rubricActions);
        if (playbackWrap) {
          oralCard.append(topRow, head, passageBox, tools, playbackWrap, qaBox, rubric);
        } else {
          oralCard.append(topRow, head, passageBox, tools, qaBox, rubric);
        }
      }

      renderOralInner();
      return oralCard;
    }

    function renderTvExam(exam, isSubmitted, gradeInfo) {
      const frag = document.createDocumentFragment();
      const subj = 'tv';
      const num = exam.num;

      // Part A: Reading
      const secA = el('section', { className: 'section-card' });
      secA.append(el('h3', { className: 'section-title', text: 'A. KIỂM TRA ĐỌC (10 điểm)' }));

      secA.append(buildOralCard(exam));

      secA.append(el('h4', { className: 'subsection-title', text: 'II. Đọc hiểu (7 điểm)' }));

      // Reading passage
      const r = exam.reading;
      const rCard = el('article', { className: 'reading-card' });
      if (r.title) rCard.append(el('h4', { text: r.title }));
      if (r.columns) {
        const cols = el('div', { className: 'reading-cols' });
        for (const colParas of r.columns) {
          const div = el('div', { className: 'reading-prose' });
          for (const para of colParas) {
            const p = el('p');
            para.split('\n').forEach((ln, idx) => {
              if (idx > 0) p.append(document.createElement('br'));
              p.append(document.createTextNode(ln));
            });
            div.append(p);
          }
          cols.append(div);
        }
        rCard.append(cols);
      } else {
        const prose = el('div', { className: 'reading-prose' });
        for (const para of r.paragraphs) {
          prose.append(el('p', { text: para }));
        }
        rCard.append(prose);
      }
      if (r.author) rCard.append(el('div', { className: 'reading-author', text: r.author }));
      secA.append(rCard);

      // Reading questions
      for (const q of exam.questions) {
        const qCard = el('div', { className: 'q-card' });
        qCard.append(richEl('p', 'q-prompt', q.prompt));
        const fBase = `q${q.id}`;

        if (q.kind === 'mcq') {
          for (const ln of q.lines) qCard.append(richEl('p', 'inline-line', ln));
          qCard.append(renderMcqOptions(subj, num, fBase, q.options));
        } else if (q.kind === 'odd-group' && q.oddGroups) {
          q.oddGroups.forEach((grp, gIdx) => {
            const row = el('div', { className: 'odd-row' });
            if (grp.prefix) row.append(el('span', { className: 'odd-prefix', text: grp.prefix }));
            const cur = getAns(subj, num, `${fBase}-odd${gIdx}`) || '';
            const btns = [];
            grp.choices.forEach(ch => {
              const b = el('button', {
                type: 'button',
                className: 'odd-chip' + (cur === ch ? ' selected' : ''),
                text: ch
              });
              b.addEventListener('click', () => {
                const nxt = getAns(subj, num, `${fBase}-odd${gIdx}`) === ch ? '' : ch;
                setAns(subj, num, `${fBase}-odd${gIdx}`, nxt);
                btns.forEach(x => x.classList.toggle('selected', x.textContent === nxt));
              });
              btns.push(b);
              row.append(b);
            });
            qCard.append(row);
          });
        } else if (q.kind === 'fill') {
          if (q.lines.length) {
            q.lines.forEach((ln, idx) => {
              const hasToken = /\[\[BOX\]\]|…|\.{4,}/.test(ln);
              if (hasToken) {
                qCard.append(renderInlineText(subj, num, `${fBase}-l${idx}`, ln));
              } else {
                qCard.append(richEl('p', 'inline-line', ln));
              }
            });
            if (!q.lines.some(ln => /\[\[BOX\]\]|…|\.{4,}/.test(ln))) {
              qCard.append(createNotebookPad(subj, num, fBase, 'Con gõ câu trả lời vào đây...', 3));
            }
          } else {
            qCard.append(createNotebookPad(subj, num, fBase, 'Con gõ câu trả lời vào đây...', 3));
          }
        } else if (q.kind === 'underline') {
          qCard.append(el('span', { style: 'font-size:0.82rem; color:var(--muted); font-weight:600;', text: 'Bấm trực tiếp vào các từ cần gạch dưới:' }));
          q.lines.forEach((ln, lIdx) => {
            const cleanLine = ln.replace(/\*\*/g, '');
            // Non-word instruction sublines inside underline+write (like "a) Gạch chân dưới..." or "b) Đặt một câu...")
            if (/^[a-d]\)\s*(gạch|đặt|viết|tìm)/i.test(cleanLine)) {
              qCard.append(richEl('p', 'inline-line', ln));
              return;
            }
            const row = el('div', { className: 'underline-sentence' });
            const savedList = getAns(subj, num, `${fBase}-u${lIdx}`) || [];
            const tokens = cleanLine.split(/(\s+)/);
            tokens.forEach((tok, tIdx) => {
              if (!tok.trim()) return;
              if (/^[a-d]\)$/i.test(tok)) {
                row.append(el('strong', { text: tok + ' ' }));
                return;
              }
              const chip = el('button', {
                type: 'button',
                className: 'word-chip' + (savedList.includes(tIdx) ? ' marked' : ''),
                text: tok
              });
              chip.addEventListener('click', () => {
                const cur = [...(getAns(subj, num, `${fBase}-u${lIdx}`) || [])];
                const pos = cur.indexOf(tIdx);
                if (pos >= 0) cur.splice(pos, 1);
                else cur.push(tIdx);
                setAns(subj, num, `${fBase}-u${lIdx}`, cur);
                chip.classList.toggle('marked', cur.includes(tIdx));
              });
              row.append(chip);
            });
            qCard.append(row);
          });
          if (q.dualWrite) {
            qCard.append(createNotebookPad(subj, num, `${fBase}-w`, 'Con viết lại câu đã sửa hoặc đặt câu mới vào dòng kẻ này...', 3));
          }
        } else if (q.kind === 'match') {
          const mg = el('div', { className: 'match-grid' });
          const leftCol = el('div', { style: 'display:grid; gap:6px;' });
          const rightCol = el('div', { style: 'display:grid; gap:6px;' });
          q.matchLeft.forEach((item, idx) => {
            const row = el('div', { className: 'match-row' });
            row.append(el('span', { text: item }));
            const sel = el('select', { className: 'match-select' });
            sel.append(el('option', { value: '', text: '-- Chọn --' }));
            for (const rItem of q.matchRight) {
              sel.append(el('option', { value: rItem, text: rItem }));
            }
            sel.value = getAns(subj, num, `${fBase}-m${idx}`) || '';
            sel.addEventListener('change', () => setAns(subj, num, `${fBase}-m${idx}`, sel.value));
            row.append(sel);
            leftCol.append(row);
          });
          q.matchRight.forEach(rItem => {
            rightCol.append(el('div', { className: 'match-row', text: rItem }));
          });
          mg.append(leftCol, rightCol);
          qCard.append(mg);
        } else if (q.kind === 'tf-table') {
          qCard.append(renderTfRows(subj, num, fBase, q.statements));
        } else if (q.kind === 'order-table') {
          q.orderItems.forEach((it, idx) => {
            const row = el('div', { className: 'order-row', style: 'justify-content:flex-start;' });
            const inp = el('input', { type: 'text', className: 'order-input', placeholder: '#' });
            inp.value = getAns(subj, num, `${fBase}-ord${idx}`) || '';
            inp.addEventListener('input', () => setAns(subj, num, `${fBase}-ord${idx}`, inp.value));
            row.append(inp, el('span', { text: it }));
            qCard.append(row);
          });
        } else if (q.kind === 'categorize-table') {
          const tbl = el('table', { className: 'data-table' });
          const thead = el('thead');
          const hr = el('tr');
          q.tableHeaders.forEach(h => hr.append(el('th', { text: h })));
          thead.append(hr);
          const tbody = el('tbody');
          const dr = el('tr');
          q.tableHeaders.forEach((_, cIdx) => {
            const td = el('td');
            const ta = el('textarea', { className: 'table-input', rows: '3', placeholder: 'Gõ các từ (cách nhau dấu phẩy)...' });
            ta.value = getAns(subj, num, `${fBase}-cat${cIdx}`) || '';
            ta.addEventListener('input', () => setAns(subj, num, `${fBase}-cat${cIdx}`, ta.value));
            td.append(ta);
            dr.append(td);
          });
          tbody.append(dr);
          tbl.append(thead, tbody);
          qCard.append(tbl);
        } else {
          for (const ln of q.lines) qCard.append(richEl('p', 'inline-line', ln));
          qCard.append(createNotebookPad(subj, num, fBase, 'Con gõ câu trả lời thành câu hoàn chỉnh vào dòng kẻ này...', 4));
        }

        decorateCardWithGrade(qCard, gradeInfo?.byId.get(q), isSubmitted, q.sampleAnswer, { subj, q });
        attachEaseLearningTools(qCard, subj, num, q, [q.prompt, ...(q.lines || [])]);
        secA.append(qCard);
      }

      frag.append(secA);

      // Part B: Writing (Nghe-viet & Tap lam van)
      const secB = el('section', { className: 'section-card' });
      secB.append(el('h3', { className: 'section-title', text: 'B. KIỂM TRA VIẾT (10 điểm)' }));

      if (exam.dictation) {
        const dCard = el('div', { className: 'q-card' });
        const dHead = el('div', { style: 'display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;' });
        dHead.append(el('h4', { className: 'subsection-title', text: 'I. Nghe – viết (3 điểm)' }));

        const hideKey = examKey(subj, num);
        let isHidden = !!state.hideDictation[hideKey];
        const toggleBtn = el('button', {
          type: 'button',
          className: 'btn',
          text: isHidden ? '👁️ Hiện đoạn mẫu' : '🙈 Ẩn đoạn mẫu để nghe – viết'
        });
        dHead.append(toggleBtn);
        dCard.append(dHead);

        // Sentence-by-sentence TTS controls (offline Neural MP3 + speechSynthesis fallback)
        const sentences = splitDictationSentences(exam.dictation);
        let curSentIdx = 0;
        let ttsRate = 0.8;

        {
          const ttsBar = el('div', { className: 'tts-bar' });
          const counterSpan = el('span', { className: 'tts-counter', text: `Câu 1 / ${sentences.length}` });
          const updateCounter = () => {
            counterSpan.textContent = `Câu ${curSentIdx + 1} / ${sentences.length}`;
            prevSentBtn.disabled = curSentIdx <= 0;
            nextSentBtn.disabled = curSentIdx >= sentences.length - 1;
          };
          const speakFallback = () => {
            if (!('speechSynthesis' in window)) return;
            const utter = new SpeechSynthesisUtterance(sentences[curSentIdx]);
            utter.lang = 'vi-VN';
            utter.rate = ttsRate;
            window.speechSynthesis.speak(utter);
          };
          const speakCurrent = () => {
            stopSpeech();
            const mp3Url = `assets/audio/tv/tv${num}-s${curSentIdx}.mp3`;
            if (window.PhongAudio && typeof window.PhongAudio.play === 'function') {
              window.PhongAudio.play({
                url: mp3Url,
                text: sentences[curSentIdx],
                lang: 'vi-VN',
                rate: ttsRate
              });
              return;
            }
            const audio = new Audio(mp3Url);
            audio.playbackRate = ttsRate;
            activeAudio = audio;
            audio.addEventListener('error', () => {
              if (activeAudio === audio) {
                activeAudio = null;
                speakFallback();
              }
            });
            audio.play().catch(() => {
              if (activeAudio === audio) {
                activeAudio = null;
                speakFallback();
              }
            });
          };

          const playBtn = el('button', { type: 'button', className: 'btn btn-primary', text: '▶ Đọc câu hiện tại' });
          const prevSentBtn = el('button', { type: 'button', className: 'btn', text: '⏮ Câu trước' });
          const nextSentBtn = el('button', { type: 'button', className: 'btn', text: '⏭ Câu tiếp' });
          const stopBtn = el('button', { type: 'button', className: 'btn', text: '⏸ Dừng' });

          playBtn.addEventListener('click', speakCurrent);
          prevSentBtn.addEventListener('click', () => {
            if (curSentIdx > 0) { curSentIdx--; updateCounter(); speakCurrent(); }
          });
          nextSentBtn.addEventListener('click', () => {
            if (curSentIdx < sentences.length - 1) { curSentIdx++; updateCounter(); speakCurrent(); }
          });
          stopBtn.addEventListener('click', stopSpeech);

          const speedGroup = el('div', { className: 'speed-group', role: 'group', 'aria-label': 'Tốc độ đọc' });
          const speeds = [{ label: 'Chậm 0.65x', val: 0.65 }, { label: 'Vừa 0.8x', val: 0.8 }, { label: 'Nhanh 1.0x', val: 1.0 }];
          const sBtns = speeds.map(sp => {
            const sb = el('button', { type: 'button', className: 'speed-btn' + (sp.val === ttsRate ? ' active' : ''), text: sp.label });
            sb.addEventListener('click', () => {
              ttsRate = sp.val;
              sBtns.forEach(x => x.classList.remove('active'));
              sb.classList.add('active');
            });
            speedGroup.append(sb);
            return sb;
          });

          ttsBar.append(playBtn, prevSentBtn, nextSentBtn, stopBtn, counterSpan, speedGroup);
          updateCounter();
          dCard.append(ttsBar);
        }

        const dBox = el('div', { className: 'dictation-box', hidden: isHidden });
        dBox.append(el('h4', { text: exam.dictation.title }));
        for (const p of exam.dictation.paragraphs) dBox.append(el('p', { text: p }));
        dCard.append(dBox);

        toggleBtn.addEventListener('click', () => {
          isHidden = !isHidden;
          state.hideDictation[hideKey] = isHidden;
          dBox.hidden = isHidden;
          saveState();
          toggleBtn.textContent = isHidden ? '👁️ Hiện đoạn mẫu' : '🙈 Ẩn đoạn mẫu để nghe – viết';
        });

        dCard.append(createNotebookPad(subj, num, 'dictation', 'Con gõ lại đoạn văn Nghe – viết vào các dòng kẻ này...', 6, true));

        const diffBar = el('div', { className: 'dictation-diff-bar' });
        const diffBtn = el('button', { type: 'button', className: 'btn btn-primary', text: '🔍 Soi lỗi chính tả' });
        const diffResult = el('div', { className: 'dictation-diff-result', hidden: true });
        diffBar.append(diffBtn);
        dCard.append(diffBar, diffResult);

        diffBtn.addEventListener('click', () => {
          const typed = String(getAns(subj, num, 'dictation') || '');
          if (!typed.trim()) {
            showToast('Con hãy gõ đoạn văn vào dòng kẻ phía trên trước khi soi lỗi nhé!');
            return;
          }
          const expectedText = (exam.dictation.paragraphs || []).join('\n');
          const res = computeDictationDiff(expectedText, typed);
          diffResult.replaceChildren();
          const summaryText = res.errorCount === 0
            ? '🌟 Tuyệt vời! Không phát hiện lỗi chính tả nào so với đoạn mẫu.'
            : `Phát hiện ${res.errorCount} chỗ khác với bản mẫu (xanh: đúng · đỏ gạch ngang: chữ mẫu thiếu/nhầm · cam: chữ gõ thừa/sai):`;
          diffResult.append(el('div', { className: 'diff-summary', text: summaryText }));

          const body = el('div');
          for (const part of res.parts) {
            if (part.removed) {
              body.append(el('span', { className: 'diff-del', text: part.value }));
            } else if (part.added) {
              body.append(el('span', { className: 'diff-ins', text: part.value }));
            } else {
              body.append(el('span', { className: 'diff-ok', text: part.value }));
            }
          }
          diffResult.append(body);
          diffResult.hidden = false;

          if (res.wrongWords.length && window.HubV2) {
            for (const w of res.wrongWords) {
              window.HubV2.addWeakWord(w, 'tv-dictation');
            }
            showToast(`📝 Đã lưu ${res.wrongWords.length} từ cần luyện lại vào kho Từ yếu!`);
          }
        });

        secB.append(dCard);
      }

      if (exam.essay) {
        const eCard = el('div', { className: 'q-card' });
        eCard.append(el('h4', { className: 'subsection-title', text: 'II. Tập làm văn (7 điểm)' }));
        eCard.append(el('p', { className: 'q-prompt', style: 'font-weight:600;', text: exam.essay.intro }));

        const tPills = el('div', { className: 'topic-pills' });
        const selectedTopic = getAns(subj, num, 'essay-topic') || exam.essay.topics[0] || '';
        const tButtons = [];
        for (const tp of exam.essay.topics) {
          const btn = el('button', {
            type: 'button',
            className: 'topic-btn' + (selectedTopic === tp ? ' selected' : ''),
            text: tp
          });
          btn.addEventListener('click', () => {
            setAns(subj, num, 'essay-topic', tp);
            tButtons.forEach(b => b.classList.toggle('selected', b.textContent === tp));
          });
          tButtons.push(btn);
          tPills.append(btn);
        }
        eCard.append(tPills);
        eCard.append(createNotebookPad(subj, num, 'essay-body', 'Con gõ đoạn văn Tập làm văn của mình vào các dòng kẻ này...', 8, true));
        if (exam.essay.sampleAnswers && exam.essay.sampleAnswers.length) {
          attachParentHelper(eCard, exam.essay.sampleAnswers.join('\n\n'), '👨‍👩‍👧 Xem gợi ý dàn ý & cách giảng Tập làm văn', { subj: 'tv', isEssay: true });
        }
        secB.append(eCard);
      }

      frag.append(secB);
      return frag;
    }

    function renderToanExam(exam, isSubmitted, gradeInfo) {
      const frag = document.createDocumentFragment();
      const subj = 'toan';
      const num = exam.num;

      // Part I
      const sec1 = el('section', { className: 'section-card' });
      sec1.append(el('h3', { className: 'section-title', text: 'PHẦN I. TRẮC NGHIỆM (4 điểm)' }));

      for (const q of exam.part1) {
        const qCard = el('div', { className: 'q-card' });
        const fBase = `p1-q${q.id}`;

        if (q.kind === 'fill' && (q.prompt.includes('[[BOX]]') || q.prompt.includes('…'))) {
          qCard.append(renderInlineText(subj, num, `${fBase}-p`, q.prompt));
        } else {
          qCard.append(richEl('p', 'q-prompt', q.prompt, { staticBoxes: true }));
        }

        const diag = renderDiagramList(q.images);
        if (diag) qCard.append(diag);

        if (q.kind === 'mcq') {
          for (const ln of q.lines) qCard.append(richEl('p', 'inline-line', ln, { staticBoxes: true }));
          qCard.append(renderMcqOptions(subj, num, fBase, q.options));
        } else if (q.kind === 'tf') {
          qCard.append(renderTfRows(subj, num, fBase, q.lines));
        } else {
          q.lines.forEach((ln, idx) => {
            qCard.append(renderInlineText(subj, num, `${fBase}-l${idx}`, ln));
          });
        }

        decorateCardWithGrade(qCard, gradeInfo?.byId.get(q), isSubmitted, q.sampleAnswer, { subj, q });
        attachEaseLearningTools(qCard, subj, num, q, [q.prompt, ...(q.lines || [])]);
        sec1.append(qCard);
      }
      frag.append(sec1);

      // Part II
      const sec2 = el('section', { className: 'section-card' });
      sec2.append(el('h3', { className: 'section-title', text: 'PHẦN II. TỰ LUẬN (6 điểm)' }));

      for (const q of exam.part2) {
        const qCard = el('div', { className: 'q-card' });
        const fBase = `p2-b${q.id}`;
        if (q.kind === 'fill' && q.lines.length === 0 && (q.prompt.includes('[[BOX]]') || q.prompt.includes('…') || q.prompt.includes('.....'))) {
          qCard.append(renderInlineText(subj, num, `${fBase}-p`, q.prompt));
        } else {
          qCard.append(richEl('p', 'q-prompt', q.prompt, { staticBoxes: true }));
        }

        const diag = renderDiagramList(q.images);
        if (diag) qCard.append(diag);

        if (q.kind === 'compute' && q.subItems && q.subItems.length) {
          const grid = el('div', { className: 'compute-grid' });
          q.subItems.forEach((expr, idx) => {
            if (q.isExpression) {
              const row = el('div', { className: 'compute-row expr-card' });
              row.append(richEl('span', 'compute-expr', expr));
              const steps = el('div', { className: 'expr-steps' });
              const l1 = el('div', { className: 'expr-step-line' });
              const stepInp = el('input', { type: 'text', className: 'compute-input', placeholder: 'Bước trung gian (VD: 207 + 21)' });
              stepInp.value = getAns(subj, num, `${fBase}-c${idx}-step`) || '';
              stepInp.addEventListener('input', () => setAns(subj, num, `${fBase}-c${idx}-step`, stepInp.value));
              l1.append(el('span', { className: 'compute-expr', text: '=' }), stepInp);

              const l2 = el('div', { className: 'expr-step-line' });
              const finInp = el('input', { type: 'text', inputMode: 'decimal', className: 'compute-input', placeholder: 'Kết quả cuối...' });
              finInp.value = getAns(subj, num, `${fBase}-c${idx}`) || '';
              finInp.addEventListener('input', () => setAns(subj, num, `${fBase}-c${idx}`, finInp.value));
              l2.append(el('span', { className: 'compute-expr', text: '=' }), finInp);

              steps.append(l1, l2);
              row.append(steps);
              grid.append(row);
            } else {
              const row = el('div', { className: 'compute-row' });
              row.append(richEl('span', 'compute-expr', expr + ' ='));
              const isDivExpr = expr.includes(':') || /dư/i.test(expr);
              const inp = el('input', {
                type: 'text',
                inputMode: isDivExpr ? 'text' : 'decimal',
                className: 'compute-input',
                placeholder: isDivExpr ? 'VD: 142 dư 5' : 'Nhập số...'
              });
              inp.value = getAns(subj, num, `${fBase}-c${idx}`) || '';
              inp.addEventListener('input', () => setAns(subj, num, `${fBase}-c${idx}`, inp.value));
              row.append(inp);
              grid.append(row);
            }
          });
          qCard.append(grid);
        } else if (q.kind === 'table-fill' && q.table) {
          const tbl = el('table', { className: 'data-table' });
          q.table.forEach((rowCells, rIdx) => {
            const tr = el('tr');
            rowCells.forEach((cellVal, cIdx) => {
              const cellTag = rIdx === 0 ? 'th' : 'td';
              const cell = el(cellTag);
              if (cellVal) {
                cell.textContent = cellVal;
              } else {
                const inp = el('input', { type: 'text', inputMode: 'decimal', className: 'table-input', placeholder: '?' });
                inp.value = getAns(subj, num, `${fBase}-t${rIdx}-${cIdx}`) || '';
                inp.addEventListener('input', () => setAns(subj, num, `${fBase}-t${rIdx}-${cIdx}`, inp.value));
                cell.append(inp);
              }
              tr.append(cell);
            });
            tbl.append(tr);
          });
          qCard.append(tbl);
        } else if ((q.kind === 'flow-fill' || q.kind === 'puzzle-fill') && q.slotLabels) {
          const grid = el('div', { className: 'slot-grid' });
          q.slotLabels.forEach((lbl, sIdx) => {
            const item = el('div', { className: 'slot-item' });
            item.append(el('label', { className: 'slot-label', text: lbl }));
            const inp = el('input', { type: 'text', inputMode: 'decimal', className: 'compute-input', style: 'width:100%;', placeholder: 'Điền số...' });
            inp.value = getAns(subj, num, `${fBase}-s${sIdx}`) || '';
            inp.addEventListener('input', () => setAns(subj, num, `${fBase}-s${sIdx}`, inp.value));
            item.append(inp);
            grid.append(item);
          });
          qCard.append(grid);
        } else if (q.kind === 'fill') {
          q.lines.forEach((ln, idx) => {
            qCard.append(renderInlineText(subj, num, `${fBase}-l${idx}`, ln));
          });
          if (q.hasGrid) {
            qCard.append(createNotebookPad(subj, num, `${fBase}-sol`, 'Con có thể viết thêm lời giải vào đây nếu cần...', 3));
          }
        } else {
          for (const ln of q.lines) qCard.append(richEl('p', 'inline-line', ln));
          qCard.append(createNotebookPad(subj, num, `${fBase}-sol`, 'Bài giải:\n...\nĐáp số: ...', 5));
        }

        decorateCardWithGrade(qCard, gradeInfo?.byId.get(q), isSubmitted, q.sampleAnswer, { subj, q });
        attachEaseLearningTools(qCard, subj, num, q, [q.prompt, ...(q.lines || [])]);
        sec2.append(qCard);
      }
      frag.append(sec2);
      return frag;
    }

    function buildStageStatusNode(subj, exam) {
      const cnt = countFilledInExam(subj, exam.num);
      const submitted = !!state.submitted[examKey(subj, exam.num)];
      if (submitted) {
        const grade = computeExamGrade(subj, exam);
        const starsCount = grade.score10 >= 9 ? 3 : (grade.score10 >= 7 ? 2 : (grade.score10 >= 5 ? 1 : 0));
        const sp = el('span', {
          className: 'stage-stars' + (starsCount > 0 ? ' lit' : ''),
          title: `Điểm tự chấm: ${grade.score10.toFixed(1)} / 10`
        });
        const on = document.createTextNode('★'.repeat(starsCount));
        sp.appendChild(on);
        if (starsCount < 3) {
          sp.appendChild(el('span', { className: 'star-off', text: '☆'.repeat(3 - starsCount) }));
        }
        return { node: sp, cleared: starsCount > 0 };
      }
      if (cnt > 0) {
        return {
          node: el('span', { className: 'stage-prog-dot', text: `${cnt} mục ✓` }),
          cleared: false
        };
      }
      return {
        node: el('span', { className: 'stage-stars', text: '☆☆☆', title: 'Ải mới chưa chinh phục' }),
        cleared: false
      };
    }

    function updateProgressOnly() {
      const subj = state.subject;
      const list = DATA[subj] || [];
      let doneSubj = 0;
      list.forEach(e => {
        if (countFilledInExam(subj, e.num) > 0) doneSubj++;
      });

      if (LOCKED_SUBJECT) {
        document.getElementById('overall-progress').textContent = `${doneSubj} / ${list.length} đề`;
      } else {
        const tvDone = (DATA.tv || []).filter(e => countFilledInExam('tv', e.num) > 0).length;
        const toanDone = (DATA.toan || []).filter(e => countFilledInExam('toan', e.num) > 0).length;
        const totalExams = (DATA.tv?.length || 0) + (DATA.toan?.length || 0);
        document.getElementById('overall-progress').textContent = `${tvDone + toanDone} / ${totalExams} đề`;
      }
      const pct = list.length ? Math.round((doneSubj / list.length) * 100) : 0;
      document.getElementById('subject-bar').style.width = `${pct}%`;

      const examByNum = new Map(list.map(e => [e.num, e]));
      document.querySelectorAll('#exam-nav .nav-item').forEach(btn => {
        const n = Number(btn.dataset.num);
        const exam = examByNum.get(n);
        if (!exam) return;
        const { node, cleared } = buildStageStatusNode(subj, exam);
        btn.classList.toggle('cleared', cleared);
        const oldBadge = btn.querySelector('.stage-stars, .stage-prog-dot, .nav-badge');
        if (oldBadge) oldBadge.replaceWith(node);
      });
    }

    function renderSidebar() {
      const subj = state.subject;
      const list = DATA[subj] || [];
      const curNum = state.examNum[subj];
      document.getElementById('sidebar-title').textContent = subj === 'tv' ? '🗺️ Bản Đồ 30 Ải Tiếng Việt' : '🗺️ Bản Đồ 30 Ải Toán';

      const nav = document.getElementById('exam-nav');
      nav.replaceChildren(...list.map(exam => {
        const { node, cleared } = buildStageStatusNode(subj, exam);
        const btn = el('button', {
          type: 'button',
          className: 'nav-item stage-item' + (exam.num === curNum ? ' active' : '') + (cleared ? ' cleared' : ''),
          'data-num': String(exam.num)
        });
        const left = el('span', { className: 'stage-left' }, [
          el('span', { className: 'stage-num', text: String(exam.num).padStart(2, '0') }),
          el('span', { className: 'stage-title', text: exam.title })
        ]);
        btn.append(left, node);
        btn.addEventListener('click', () => {
          switchExam(subj, exam.num);
        });
        return btn;
      }));
    }

    function createPrintHeader(subj, exam) {
      const wrap = el('div', { id: 'print-paper-header' });
      const top = el('div', { className: 'print-grid' });
      const left = el('div', {}, [
        el('div', { text: 'TRƯỜNG TIỂU HỌC: ........................................' }),
        el('div', { text: `Họ và tên: ${state.studentName.trim() || '............................................'}` }),
        el('div', { text: `Lớp: ${state.studentClass.trim() || '3.....'}` })
      ]);
      const right = el('div', { style: 'text-align:center;' }, [
        el('div', { style: 'font-weight:800;', text: 'BÀI KIỂM TRA ĐỊNH KÌ CUỐI HỌC KÌ I' }),
        el('div', { style: 'font-weight:700;', text: `Môn: ${subj === 'tv' ? 'Tiếng Việt' : 'Toán'} – ${exam.title}` }),
        el('div', { text: 'Thời gian làm bài: 40 phút' })
      ]);
      top.append(left, right);

      const scoreRow = el('div', { className: 'print-score-row' }, [
        el('div', { className: 'print-score-box', text: 'Điểm:\n\n' }),
        el('div', { text: 'Lời nhận xét của giáo viên / phụ huynh:' })
      ]);
      wrap.append(top, scoreRow);
      return wrap;
    }

    function buildGradeSummaryBanner(subj, exam, gradeInfo) {
      const box = el('div', { id: 'grade-summary', className: 'grade-summary' + (gradeInfo.score10 >= 8 ? ' good' : '') });
      const left = el('div');
      const scoreText = gradeInfo.score10.toFixed(1).replace('.', ',');
      const mainMsg = subj === 'tv'
        ? `Kết quả tự chấm: Đọc thành tiếng ${gradeInfo.oralScore || 0}/3đ + Đọc hiểu ${(gradeInfo.readingScore7 || 0).toFixed(1).replace('.', ',')}/7đ (${gradeInfo.qCorrect}/${gradeInfo.qTotal} câu) · Tổng ${scoreText} / 10 điểm`
        : `Kết quả phần tự chấm: ${gradeInfo.qCorrect} / ${gradeInfo.qTotal} câu (${gradeInfo.slotCorrect} / ${gradeInfo.slotTotal} ý) · ${scoreText} / 10 điểm`;
      left.append(
        el('div', { className: 'grade-score-main', text: mainMsg }),
        el('div', { className: 'grade-score-sub', text: 'Các câu viết / tự luận không tự chấm — bố mẹ dùng Chế độ Phụ huynh để xem gợi ý đáp án chấm thêm cho con.' })
      );
      const editBtn = el('button', { type: 'button', className: 'btn btn-primary', text: '✏️ Sửa bài làm tiếp' });
      editBtn.addEventListener('click', () => {
        delete state.submitted[examKey(subj, exam.num)];
        saveState();
        renderAll();
      });
      box.append(left, editBtn);
      if (window.DuelCard && typeof window.DuelCard.createPostSubmitActions === 'function') {
        const myScore = Number(gradeInfo.score10.toFixed(1));
        const mySec = getHk1ElapsedSec(subj, exam.num);
        const duelMatched = activeDuel && activeDuel.subj === subj && Number(activeDuel.examId) === exam.num;
        const duelOutcome = duelMatched ? window.DuelCard.evaluateOutcome(activeDuel, myScore, 10, mySec) : null;
        box.append(window.DuelCard.createPostSubmitActions({
          subj,
          examId: exam.num,
          examLabel: exam.title,
          score: myScore,
          maxScore: 10,
          sec: mySec,
          bossDefeated: myScore >= 8.0,
          duelOutcome
        }));
      }
      return box;
    }

    let justSubmittedExamKey = null;

    function formatSrsFieldVal(val) {
      return Array.isArray(val) ? val.join(', ') : String(val || '').trim();
    }

    function buildExamSrsEntry(subj, exam, q) {
      const fBase = subj === 'tv' ? `q${q.id}` : (q.label && q.label.startsWith('Bài') ? `p2-b${q.id}` : `p1-q${q.id}`);
      const num = exam.num;
      let userAns = '(Chưa làm)';
      let correctAns = '';
      let opts = null;
      let kind = q.kind === 'mcq' ? 'mcq' : 'text';

      if (q.kind === 'mcq') {
        userAns = formatSrsFieldVal(getAns(subj, num, fBase)) || '(Chưa chọn)';
        opts = Array.isArray(q.options) ? q.options.slice() : null;
        const matchedOpt = (opts || []).find(o => String(o).trim() === q.answer || String(o).trim().startsWith(q.answer + '.'));
        correctAns = matchedOpt || String(q.answer || '');
      } else if (q.kind === 'tf' || q.kind === 'tf-table') {
        userAns = q.answer.map((_, idx) => getAns(subj, num, `${fBase}-tf${idx}`) || '?').join(', ');
        correctAns = q.answer.join(', ');
      } else if (q.kind === 'match') {
        userAns = q.answer.map((_, idx) => getAns(subj, num, `${fBase}-m${idx}`) || '?').join(', ');
        correctAns = q.answer.join(', ');
      } else if (q.kind === 'order-table') {
        userAns = q.answer.map((_, idx) => getAns(subj, num, `${fBase}-ord${idx}`) || '?').join(' → ');
        correctAns = q.answer.join(' → ');
      } else if (q.kind === 'odd-group') {
        userAns = q.answer.map((_, idx) => getAns(subj, num, `${fBase}-odd${idx}`) || '?').join(', ');
        correctAns = q.answer.join(', ');
      } else if (q.kind === 'categorize-table') {
        userAns = q.answer.map((_, idx) => getAns(subj, num, `${fBase}-cat${idx}`) || '?').join(' | ');
        correctAns = q.answer.map(arr => arr.join(', ')).join(' | ');
      } else if (q.kind === 'fill') {
        const keys = extractFillInputKeys(subj, num, fBase, q);
        userAns = keys.map(k => getAns(subj, num, k) || '?').join(', ');
        correctAns = q.answer.join(', ');
      } else if (q.kind === 'compute') {
        userAns = q.answer.map((_, idx) => getAns(subj, num, `${fBase}-c${idx}`) || '?').join(', ');
        correctAns = q.answer.join(', ');
      } else if (q.kind === 'table-fill') {
        const uParts = [], cParts = [];
        ['1', '2'].forEach(rKey => {
          (q.answer[rKey] || []).forEach((exp, idx) => {
            uParts.push(getAns(subj, num, `${fBase}-t${rKey}-${idx + 1}`) || '?');
            cParts.push(exp);
          });
        });
        userAns = uParts.join(', ');
        correctAns = cParts.join(', ');
      } else if (q.kind === 'flow-fill' || q.kind === 'puzzle-fill') {
        userAns = q.answer.map((_, idx) => getAns(subj, num, `${fBase}-s${idx}`) || '?').join(' → ');
        correctAns = q.answer.join(' → ');
      }

      const rawPrompt = [q.label ? q.label + ':' : '', q.prompt || '', Array.isArray(q.lines) ? q.lines.join(' / ') : '']
        .filter(Boolean)
        .join(' ')
        .trim();

      return {
        id: `${subj}:${exam.num}-${fBase}`,
        subject: subj,
        sourceLabel: `${subj === 'toan' ? 'Toán' : 'Tiếng Việt'} ${exam.title} · ${q.label || ('Câu ' + q.id)}`,
        skillTag: window.Mastery ? window.Mastery.classifyExamSkill(subj, q) : (subj === 'toan' ? 'Toán Lớp 3' : 'Tiếng Việt Lớp 3'),
        prompt: rawPrompt || '(Xem đề bài)',
        userAnswer: userAns,
        correctAnswer: correctAns || String(q.sampleAnswer || ''),
        explanation: buildHk1TeachingTip(subj, q, q.sampleAnswer || correctAns, { subj, q }),
        options: opts,
        kind
      };
    }

    function syncHk1MasterySnapshot() {
      if (!window.Mastery) return;
      const toanList = DATA.toan || [];
      const tvList = DATA.tv || [];
      let toanDone = 0, tvDone = 0;
      const toanScores = [], tvScores = [], oralScores = [];
      toanList.forEach(ex => {
        if (state.submitted[examKey('toan', ex.num)]) {
          toanDone++;
          const g = computeExamGrade('toan', ex);
          if (g) toanScores.push(g.score10);
        }
      });
      tvList.forEach(ex => {
        if (state.submitted[examKey('tv', ex.num)]) {
          tvDone++;
          const g = computeExamGrade('tv', ex);
          if (g) {
            tvScores.push(g.score10);
            oralScores.push(g.oralScore);
          }
        }
      });
      window.Mastery.updateSnapshot('hk1', {
        toanDone,
        tvDone,
        doneAll: toanDone + tvDone,
        toanAvg: toanScores.length ? Number((toanScores.reduce((a, b) => a + b, 0) / toanScores.length).toFixed(1)) : null,
        tvAvg: tvScores.length ? Number((tvScores.reduce((a, b) => a + b, 0) / tvScores.length).toFixed(1)) : null,
        oralAvg: oralScores.length ? Number((oralScores.reduce((a, b) => a + b, 0) / oralScores.length).toFixed(1)) : null
      });
    }

    function submitCurrentExam(subj, exam) {
      const key = examKey(subj, exam.num);
      state.submitted[key] = true;
      justSubmittedExamKey = key;
      saveState();
      const gradeInfo = computeExamGrade(subj, exam);
      if (window.Mastery && gradeInfo) {
        const qs = subj === 'tv' ? exam.questions : [...exam.part1, ...exam.part2];
        qs.forEach(q => {
          const res = gradeInfo.byId.get(q);
          if (!res) return;
          const entry = buildExamSrsEntry(subj, exam, q);
          if (!res.full) {
            window.Mastery.recordWrong(entry);
          } else {
            window.Mastery.recordReviewResult(entry.id, true);
          }
        });
        window.Mastery.recordSession({
          subject: subj,
          title: `${subj === 'toan' ? 'Toán' : 'Tiếng Việt'} · ${exam.title}`,
          correct: gradeInfo.slotCorrect,
          total: gradeInfo.slotTotal,
          score10: Number(gradeInfo.score10.toFixed(1)),
          pct: Math.round(gradeInfo.score10 * 10)
        });
        syncHk1MasterySnapshot();
      }
      if (window.HubV2) {
        const baseRes = window.HubV2.addCoins(10, `Nộp bài ${exam.title}`, `hk1-submit:${key}`, { silentRankUp: true });
        if (gradeInfo && gradeInfo.score10 >= 8.0) {
          const bonusRes = window.HubV2.addCoins(20, `Đạt >= 8.0 điểm ${exam.title}`, `hk1-high:${key}`, { silentRankUp: true });
          if (bonusRes.added > 0 || baseRes.added > 0) {
            showToast(`🎉 Xuất sắc! Đạt ${gradeInfo.score10.toFixed(1).replace('.', ',')}/10 điểm (+${baseRes.added + bonusRes.added} 🪙)`);
          }
        } else if (baseRes.added > 0) {
          showToast(`✅ Đã nộp bài và nhận +${baseRes.added} 🪙!`);
        }
        window.HubV2.recordMissionProgress('hk1', 1);
        const examLabelFull = `${subj === 'toan' ? 'Toán' : 'Tiếng Việt'} ${exam.title}`;
        if (window.Leaderboard && typeof window.Leaderboard.recordExamActivity === 'function') {
          const s10 = gradeInfo ? Number(gradeInfo.score10.toFixed(1)) : 0;
          const baseCoins = 10 + (s10 >= 8.0 ? 20 : 0);
          window.Leaderboard.recordExamActivity({
            examId: `${subj}:${exam.num}`,
            baseCoins,
            score10: s10
          });
        }
        if (activeDuel && activeDuel.subj === subj && Number(activeDuel.examId) === exam.num && gradeInfo && window.DuelCard && typeof window.DuelCard.notifyDuelSubmitted === 'function') {
          window.DuelCard.notifyDuelSubmitted(activeDuel, {
            score: Number(gradeInfo.score10.toFixed(1)),
            maxScore: 10,
            sec: getHk1ElapsedSec(subj, exam.num),
            examLabel: examLabelFull
          });
        }
        if (gradeInfo) {
          window.HubV2.showScoreReaction(gradeInfo.score10, {
            subj,
            examKey: key,
            examLabel: examLabelFull
          });
        }
      }
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderWorkspace() {
      const subj = state.subject;
      const list = DATA[subj] || [];
      const num = state.examNum[subj];
      const exam = list.find(e => e.num === num) || list[0];
      const area = document.getElementById('content-area');
      if (!exam) {
        area.replaceChildren(el('div', { className: 'section-card', text: 'Không tìm thấy dữ liệu đề thi.' }));
        return;
      }

      const key = examKey(subj, exam.num);
      const isSubmitted = !!state.submitted[key];
      const gradeInfo = isSubmitted ? computeExamGrade(subj, exam) : null;

      const printHeader = createPrintHeader(subj, exam);

      const headerCard = el('div', { className: 'exam-header-card' });
      const titleBox = el('div');
      titleBox.append(
        el('h2', { text: `ĐỀ KIỂM TRA CUỐI HỌC KÌ I – ${exam.title.toUpperCase()}` }),
        el('p', { text: `Môn: ${subj === 'tv' ? 'Tiếng Việt' : 'Toán'} – Lớp 3 · Năm học 2026 – 2027` })
      );

      const hActions = el('div', { className: 'exam-header-actions' });
      const submitTopBtn = el('button', { type: 'button', className: 'btn btn-submit', text: '✅ Nộp bài & Chấm điểm' });
      submitTopBtn.addEventListener('click', () => submitCurrentExam(subj, exam));

      const resetExamBtn = el('button', { type: 'button', className: 'btn', text: '↺ Làm lại đề này' });
      resetExamBtn.addEventListener('click', () => {
        const cnt = countFilledInExam(subj, exam.num);
        askConfirm(
          'Làm lại đề này?',
          cnt > 0
            ? `Đề này đang có ${cnt} mục đã làm. Con có chắc muốn xóa toàn bộ câu trả lời của ${exam.title} để làm lại từ đầu không?`
            : `Xóa trạng thái bài làm của ${exam.title}?`,
          () => {
            delete state.answers[key];
            delete state.submitted[key];
            saveState();
            renderAll();
          }
        );
      });
      hActions.append(submitTopBtn, resetExamBtn);
      headerCard.append(titleBox, hActions);

      const nodes = [printHeader, headerCard];

      if (window.DuelCard && activeDuel && activeDuel.subj === subj && Number(activeDuel.examId) === exam.num) {
        const myScore = isSubmitted && gradeInfo ? Number(gradeInfo.score10.toFixed(1)) : 0;
        const mySec = getHk1ElapsedSec(subj, exam.num);
        nodes.push(window.DuelCard.createDuelBanner({
          ghost: activeDuel,
          startedAt: duelStartedAt,
          submitted: isSubmitted && !!gradeInfo,
          myScore,
          myMaxScore: 10,
          mySec,
          onDismiss: () => { activeDuel = null; }
        }));
      }

      if (window.HubV2) {
        const isMath = subj === 'toan';
        const boss = window.HubV2.createBossArena({
          bossKey: isMath ? 'boss-slime' : 'boss-robot',
          monsterKey: isMath ? 'math' : 'letter',
          bossName: isMath ? 'Quái Số Học (Boss Toán)' : 'Quái Chữ Cái (Boss Tiếng Việt)',
          bossSub: 'Nộp bài đạt >= 8,0 điểm để hạ gục Boss!',
          fallbackImg: isMath ? 'assets/v4/monsters/math-healthy.png' : 'assets/v4/monsters/letter-healthy.png'
        });
        nodes.push(boss.el);
        if (isSubmitted && gradeInfo) {
          const pct = Math.round(gradeInfo.score10 * 10);
          if (gradeInfo.score10 >= 8.0) {
            if (justSubmittedExamKey === key) {
              justSubmittedExamKey = null;
              boss.triggerDefeat({
                title: isMath ? '🎉 Đã Hạ Gục Quái Vật Mực Tím!' : '🎉 Đã Hạ Gục Robot Chính Tả!',
                subtitle: `Bé đạt ${gradeInfo.score10.toFixed(1).replace('.', ',')}/10 điểm! Xuất sắc!`,
                badgeText: isMath ? '💥 CHIẾN THẮNG BOSS TOÁN' : '💥 CHIẾN THẮNG BOSS TIẾNG VIỆT'
              });
            } else {
              boss.setProgress({ hpPercent: 0 });
            }
          } else {
            boss.setProgress({
              hpPercent: Math.max(10, 100 - pct),
              damageText: justSubmittedExamKey === key ? `-${pct} HP!` : ''
            });
            justSubmittedExamKey = null;
          }
        }
      }

      if (state.parentMode) {
        const pBanner = el('div', { id: 'hub-parent-banner', className: 'hub-parent-banner' });
        const pLeft = el('div', {}, [
          el('div', { className: 'hub-parent-banner-title', text: '👨‍👩‍👧 Chế độ Bố Mẹ đang bật' }),
          el('div', { className: 'hub-parent-banner-sub', text: 'Xem đáp án chuẩn, lời giải và hướng dẫn cách giảng cho con ở từng câu.' })
        ]);
        const pActions = el('div', { className: 'hub-parent-banner-actions' });
        const expAllBtn = el('button', {
          type: 'button',
          id: 'parent-expand-all-btn',
          className: 'hub-parent-mini-btn',
          text: hk1ParentExpandAll ? '🙈 Thu gọn tất cả' : '👁️ Mở tất cả hướng dẫn giảng'
        });
        expAllBtn.addEventListener('click', () => {
          hk1ParentExpandAll = !hk1ParentExpandAll;
          document.querySelectorAll('#content-area .parent-bar').forEach(bar => {
            const box = bar.querySelector('.parent-answer-box');
            const btn = bar.querySelector('.parent-toggle-btn');
            if (box && btn) {
              box.hidden = !hk1ParentExpandAll;
              btn.textContent = hk1ParentExpandAll ? '🔼 Thu gọn hướng dẫn' : '👨‍👩‍👧 Đáp án & cách bố mẹ giảng cho con';
            }
          });
          expAllBtn.textContent = hk1ParentExpandAll ? '🙈 Thu gọn tất cả' : '👁️ Mở tất cả hướng dẫn giảng';
        });
        const lockQuickBtn = el('button', {
          type: 'button',
          id: 'parent-lock-quick-btn',
          className: 'hub-parent-mini-btn lock',
          text: '🔒 Khóa lại'
        });
        lockQuickBtn.addEventListener('click', () => {
          hk1ParentExpandAll = false;
          state.parentMode = false;
          if (window.HubV2 && typeof window.HubV2.setParentMode === 'function') {
            window.HubV2.setParentMode(false);
          } else {
            saveState();
            renderAll();
            showToast('🔒 Đã khóa Chế độ Bố Mẹ.');
          }
        });
        const reportQuickBtn = el('button', {
          type: 'button',
          id: 'parent-report-btn',
          className: 'hub-parent-mini-btn',
          text: '📊 Báo cáo Bố Mẹ'
        });
        reportQuickBtn.addEventListener('click', () => {
          window.Mastery?.openParentReportModal();
        });
        pActions.append(expAllBtn, reportQuickBtn, lockQuickBtn);
        pBanner.append(pLeft, pActions);
        nodes.push(pBanner);
      }

      if (isSubmitted && gradeInfo) {
        nodes.push(buildGradeSummaryBanner(subj, exam, gradeInfo));
      }

      const bodyFrag = subj === 'tv' ? renderTvExam(exam, isSubmitted, gradeInfo) : renderToanExam(exam, isSubmitted, gradeInfo);
      nodes.push(bodyFrag);

      const footerNav = el('div', { className: 'exam-footer-nav' });
      const prevBtn = el('button', { type: 'button', className: 'btn', text: '← Đề trước' });
      prevBtn.disabled = exam.num <= 1;
      prevBtn.addEventListener('click', () => {
        if (exam.num > 1) switchExam(subj, exam.num - 1);
      });

      const submitBottomBtn = el('button', { type: 'button', className: 'btn btn-submit', text: '✅ Nộp bài & Chấm điểm' });
      submitBottomBtn.addEventListener('click', () => submitCurrentExam(subj, exam));

      const nextBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Đề tiếp theo →' });
      nextBtn.disabled = exam.num >= list.length;
      nextBtn.addEventListener('click', () => {
        if (exam.num < list.length) switchExam(subj, exam.num + 1);
      });

      footerNav.append(prevBtn, submitBottomBtn, nextBtn);
      nodes.push(footerNav);
      area.replaceChildren(...nodes);
    }

    function switchExam(subj, num) {
      stopSpeech();
      cleanupOralRecording();
      stopTimer();
      state.subject = subj;
      state.examNum[subj] = num;
      examOpenedAt = Date.now();
      if (activeDuel && (activeDuel.subj !== subj || Number(activeDuel.examId) !== num)) {
        activeDuel = null;
      }
      saveState();
      document.getElementById('sidebar').classList.remove('open');
      updateTimerDisplay();
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function updateParentModeBtn() {
      const btn = document.getElementById('parent-mode-btn');
      btn.classList.toggle('unlocked', state.parentMode);
      btn.textContent = state.parentMode ? '🔓 Tắt chế độ Bố mẹ' : '🔒 Mở đáp án & cách giảng';
      const menuBtn = document.getElementById('utils-toggle-btn');
      if (menuBtn && menuBtn.classList.contains('btn-parent-menu')) {
        menuBtn.classList.toggle('unlocked', state.parentMode);
        menuBtn.textContent = state.parentMode ? '🔓 Bố mẹ: Bật ▾' : '👪 Bố mẹ ▾';
      }
    }

    function renderAll() {
      const isTv = state.subject === 'tv';
      const tabTv = document.getElementById('tab-tv');
      const tabToan = document.getElementById('tab-toan');
      if (tabTv && tabToan) {
        tabTv.classList.toggle('active', isTv);
        tabTv.setAttribute('aria-selected', String(isTv));
        tabToan.classList.toggle('active', !isTv);
        tabToan.setAttribute('aria-selected', String(!isTv));
      }
      updateParentModeBtn();

      renderSidebar();
      renderWorkspace();
      updateProgressOnly();
      updateTimerDisplay();
      syncMathScratchVisibility();
    }

    // Per-exam Timer (40-min countdown or count-up)
    function getCurrentTimer() {
      const k = examKey(state.subject, state.examNum[state.subject]);
      if (!state.examTimers[k]) {
        state.examTimers[k] = { elapsed: 0, mode: 'down' };
      }
      return state.examTimers[k];
    }

    function stopTimer() {
      clearInterval(timerId);
      timerId = null;
      state.timerRunning = false;
      const btn = document.getElementById('timer-toggle');
      if (btn) btn.textContent = '▶';
    }

    function updateTimerDisplay() {
      const t = getCurrentTimer();
      const shown = t.mode === 'down' ? Math.max(0, DEFAULT_COUNTDOWN_SECONDS - t.elapsed) : t.elapsed;
      const m = String(Math.floor(shown / 60)).padStart(2, '0');
      const s = String(shown % 60).padStart(2, '0');
      document.getElementById('timer-display').textContent = `${m}:${s}`;
      document.getElementById('timer-mode').textContent = t.mode === 'down' ? '↓40p' : '↑Lên';
    }

    function toggleTimer() {
      const btn = document.getElementById('timer-toggle');
      if (state.timerRunning) {
        stopTimer();
        saveState();
      } else {
        const t = getCurrentTimer();
        if (t.mode === 'down' && t.elapsed >= DEFAULT_COUNTDOWN_SECONDS) {
          t.elapsed = 0;
        }
        state.timerRunning = true;
        btn.textContent = '⏸';
        timerId = setInterval(() => {
          const cur = getCurrentTimer();
          cur.elapsed += 1;
          updateTimerDisplay();
          if (cur.mode === 'down' && cur.elapsed >= DEFAULT_COUNTDOWN_SECONDS) {
            cur.elapsed = DEFAULT_COUNTDOWN_SECONDS;
            stopTimer();
            saveState();
            showToast('⏰ Đã hết 40 phút làm bài! Con vẫn có thể làm tiếp hoặc bấm Nộp bài.');
          } else if (cur.elapsed % 10 === 0) {
            saveState();
          }
        }, 1000);
      }
    }

    // Confirm Modal
    function askConfirm(title, msg, onOk) {
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-msg').textContent = msg;
      pendingConfirmCb = onOk;
      document.getElementById('confirm-modal').hidden = false;
    }

    function closeConfirm() {
      pendingConfirmCb = null;
      document.getElementById('confirm-modal').hidden = true;
    }

    // Parent Gate Modal
    function openParentGate() {
      const a = 6 + Math.floor(Math.random() * 4); // 6..9
      const b = 6 + Math.floor(Math.random() * 4);
      parentGateExpected = a * b;
      document.getElementById('parent-question-text').textContent = `Để tránh bé xem trước đáp án, bố mẹ hãy trả lời phép tính nhanh: ${a} × ${b} = ?`;
      document.getElementById('parent-answer-input').value = '';
      document.getElementById('parent-error-msg').hidden = true;
      document.getElementById('parent-modal').hidden = false;
      setTimeout(() => document.getElementById('parent-answer-input').focus(), 20);
    }

    function verifyParentGate() {
      const val = Number(document.getElementById('parent-answer-input').value.trim());
      if (val === parentGateExpected) {
        state.parentMode = true;
        document.getElementById('parent-modal').hidden = true;
        saveState();
        if (window.HubV2 && typeof window.HubV2.setParentMode === 'function') {
          window.HubV2.setParentMode(true);
        } else {
          renderAll();
          showToast('🔓 Đã bật Chế độ Bố Mẹ: hiện đáp án & cách giảng cho con.');
        }
      } else {
        const err = document.getElementById('parent-error-msg');
        err.textContent = 'Chưa đúng rồi! Hãy thử tính lại phép nhân trên nhé.';
        err.hidden = false;
      }
    }

    // JSON Backup & Restore (Unified Isolated)
    function exportJsonBackup() {
      if (window.Mastery && typeof window.Mastery.exportUnifiedBackup === 'function') {
        window.Mastery.exportUnifiedBackup();
        return;
      }
      window.HubV2?.exportAllBackup();
    }

    function handleImportFile(file) {
      if (!file) return;
      if (window.Mastery && typeof window.Mastery.importUnifiedBackup === 'function') {
        window.Mastery.importUnifiedBackup(file);
        return;
      }
      window.HubV2?.importAllBackup(file);
    }

    // Init
    loadState();
    if (LOCKED_SUBJECT) state.subject = LOCKED_SUBJECT;
    if (window.HubV2) {
      window.HubV2.mountNavBar(LOCKED_SUBJECT || 'hk1', { mode: 'ribbon', target: document.body });
      const hs = window.HubV2.getState();
      if (!state.studentName && hs.studentName) state.studentName = hs.studentName;
      if (!state.studentClass && hs.studentClass) state.studentClass = hs.studentClass;
      if (typeof hs.parentMode === 'boolean') state.parentMode = hs.parentMode;
      window.addEventListener('hub:parent-mode-changed', e => {
        const next = Boolean(e && e.detail && e.detail.enabled);
        if (!next) hk1ParentExpandAll = false;
        state.parentMode = next;
        saveState();
        renderAll();
      });
    }
    document.getElementById('student-name').value = state.studentName;
    document.getElementById('student-class').value = state.studentClass;
    document.getElementById('student-name').addEventListener('input', e => {
      state.studentName = e.target.value;
      if (window.HubV2) window.HubV2.syncProfile(state.studentName, state.studentClass);
      const ph = document.getElementById('print-paper-header');
      if (ph) ph.replaceWith(createPrintHeader(state.subject, DATA[state.subject].find(x => x.num === state.examNum[state.subject])));
      saveState();
    });
    document.getElementById('student-class').addEventListener('input', e => {
      state.studentClass = e.target.value;
      if (window.HubV2) window.HubV2.syncProfile(state.studentName, state.studentClass);
      const ph = document.getElementById('print-paper-header');
      if (ph) ph.replaceWith(createPrintHeader(state.subject, DATA[state.subject].find(x => x.num === state.examNum[state.subject])));
      saveState();
    });

    document.getElementById('tab-tv')?.addEventListener('click', () => {
      switchExam('tv', state.examNum.tv);
    });
    document.getElementById('tab-toan')?.addEventListener('click', () => {
      switchExam('toan', state.examNum.toan);
    });

    document.getElementById('timer-toggle').addEventListener('click', toggleTimer);
    document.getElementById('timer-mode').addEventListener('click', () => {
      const t = getCurrentTimer();
      t.mode = t.mode === 'down' ? 'up' : 'down';
      updateTimerDisplay();
      saveState();
    });
    document.getElementById('timer-reset').addEventListener('click', () => {
      stopTimer();
      const t = getCurrentTimer();
      t.elapsed = 0;
      updateTimerDisplay();
      saveState();
    });

    document.getElementById('parent-mode-btn').addEventListener('click', () => {
      if (state.parentMode) {
        hk1ParentExpandAll = false;
        state.parentMode = false;
        saveState();
        if (window.HubV2 && typeof window.HubV2.setParentMode === 'function') {
          window.HubV2.setParentMode(false);
        } else {
          renderAll();
          showToast('🔒 Đã tắt Chế độ Bố Mẹ.');
        }
      } else {
        openParentGate();
      }
    });
    document.getElementById('parent-unlock-btn').addEventListener('click', verifyParentGate);
    document.getElementById('parent-answer-input').addEventListener('keydown', e => {
      if (e.key === 'Enter') verifyParentGate();
    });
    document.getElementById('parent-cancel-btn').addEventListener('click', () => { document.getElementById('parent-modal').hidden = true; });
    document.getElementById('parent-backdrop').addEventListener('click', () => { document.getElementById('parent-modal').hidden = true; });

    const utilsToggle = document.getElementById('utils-toggle-btn');
    const utilsMenu = document.getElementById('utils-dropdown');
    utilsToggle.addEventListener('click', e => {
      e.stopPropagation();
      const willOpen = utilsMenu.hidden;
      utilsMenu.hidden = !willOpen;
      utilsToggle.setAttribute('aria-expanded', String(willOpen));
    });
    document.addEventListener('click', () => {
      if (!utilsMenu.hidden) {
        utilsMenu.hidden = true;
        utilsToggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.getElementById('report-menu-btn')?.addEventListener('click', () => {
      utilsMenu.hidden = true;
      window.Mastery?.openParentReportModal();
    });
    document.getElementById('srs-menu-btn')?.addEventListener('click', () => {
      utilsMenu.hidden = true;
      window.Mastery?.openMistakeBookModal({ filter: 'due' });
    });
    document.getElementById('print-btn').addEventListener('click', () => {
      utilsMenu.hidden = true;
      window.print();
    });
    document.getElementById('export-json-btn').addEventListener('click', () => {
      utilsMenu.hidden = true;
      exportJsonBackup();
    });
    document.getElementById('import-json-btn').addEventListener('click', () => {
      utilsMenu.hidden = true;
      document.getElementById('import-json-input').click();
    });
    document.getElementById('import-json-input').addEventListener('change', e => {
      const file = e.target.files?.[0];
      handleImportFile(file);
      e.target.value = '';
    });
    document.getElementById('transfer-code-btn')?.addEventListener('click', () => {
      utilsMenu.hidden = true;
      window.Mastery?.openTransferModal();
    });

    document.getElementById('menu-toggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });

    document.getElementById('reset-subject-btn').addEventListener('click', () => {
      const subj = state.subject;
      const subjName = subj === 'tv' ? 'Tiếng Việt' : 'Toán';
      const doneExams = (DATA[subj] || []).filter(e => countFilledInExam(subj, e.num) > 0).length;
      askConfirm(
        `Xóa toàn bộ bài làm môn ${subjName}?`,
        doneExams > 0
          ? `Hiện có ${doneExams} đề môn ${subjName} đã làm bài. Thao tác này sẽ xóa sạch bài làm của cả ${doneExams} đề đó và không thể hoàn tác!`
          : `Hiện chưa có bài làm nào trong môn ${subjName}. Bạn vẫn muốn đặt lại dữ liệu môn này?`,
        () => {
          for (const k of Object.keys(state.answers)) {
            if (k.startsWith(`${subj}-`)) delete state.answers[k];
          }
          for (const k of Object.keys(state.submitted)) {
            if (k.startsWith(`${subj}-`)) delete state.submitted[k];
          }
          saveState();
          renderAll();
          showToast(`🗑️ Đã xóa bài làm môn ${subjName}.`);
        }
      );
    });

    document.getElementById('confirm-ok-btn').addEventListener('click', () => {
      const cb = pendingConfirmCb;
      closeConfirm();
      if (cb) cb();
    });
    document.getElementById('confirm-cancel-btn').addEventListener('click', closeConfirm);
    document.getElementById('confirm-backdrop').addEventListener('click', closeConfirm);

    document.getElementById('close-image-modal').addEventListener('click', () => {
      document.getElementById('image-modal').hidden = true;
    });
    document.getElementById('modal-backdrop').addEventListener('click', () => {
      document.getElementById('image-modal').hidden = true;
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopSpeech();
    });
    window.addEventListener('pagehide', cleanupOralRecording);
    window.addEventListener('beforeunload', () => {
      stopSpeech();
      cleanupOralRecording();
    });

    function normalizeSpellToken(tok) {
      return String(tok || '')
        .replace(/^[.,!?;:"'“”‘’()\[\]…–—-]+|[.,!?;:"'“”‘’()\[\]…–—-]+$/g, '')
        .trim();
    }

    function simpleWordDiff(expectedText, actualText) {
      const a = String(expectedText || '').trim().split(/\s+/).filter(Boolean);
      const b = String(actualText || '').trim().split(/\s+/).filter(Boolean);
      const m = a.length;
      const n = b.length;
      const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
      for (let i = m - 1; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
          if (a[i] === b[j]) dp[i][j] = 1 + dp[i + 1][j + 1];
          else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
        }
      }
      const parts = [];
      let i = 0;
      let j = 0;
      while (i < m && j < n) {
        if (a[i] === b[j]) {
          parts.push({ value: a[i] + ' ', added: false, removed: false });
          i++;
          j++;
        } else if (dp[i + 1][j] >= dp[i][j + 1]) {
          parts.push({ value: a[i] + ' ', added: false, removed: true });
          i++;
        } else {
          parts.push({ value: b[j] + ' ', added: true, removed: false });
          j++;
        }
      }
      while (i < m) parts.push({ value: a[i++] + ' ', added: false, removed: true });
      while (j < n) parts.push({ value: b[j++] + ' ', added: true, removed: false });
      return parts;
    }

    function computeDictationDiff(expectedText, actualText) {
      const expectedTokens = String(expectedText || '').trim().split(/\s+/).filter(Boolean);
      const actualTokens = String(actualText || '').trim().split(/\s+/).filter(Boolean);
      let parts = null;
      if (window.Diff && typeof window.Diff.diffArrays === 'function') {
        try {
          const arrParts = window.Diff.diffArrays(expectedTokens, actualTokens);
          parts = arrParts.map(p => ({
            value: (p.value || []).join(' ') + ' ',
            added: !!p.added,
            removed: !!p.removed
          }));
        } catch (_) {
          parts = null;
        }
      }
      if (!parts) {
        parts = simpleWordDiff(expectedText, actualText);
      }

      let errorCount = 0;
      const wrongSet = new Set();
      for (const p of parts) {
        if (!p.added && !p.removed) continue;
        const words = String(p.value || '').trim().split(/\s+/).filter(Boolean);
        if (!words.length) continue;
        errorCount += words.length;
        if (p.removed) {
          for (const rawWord of words) {
            const cleaned = normalizeSpellToken(rawWord);
            if (cleaned && /[\p{L}]/u.test(cleaned)) {
              wrongSet.add(cleaned);
            }
          }
        }
      }
      return { parts, errorCount, wrongWords: Array.from(wrongSet) };
    }

    const scratchFab = document.getElementById('math-scratch-fab');
    const scratchDrawer = document.getElementById('math-scratch-drawer');
    const scratchCanvas = document.getElementById('math-scratch-canvas');
    let scratchInkColor = '#0F172A';
    let scratchDrawing = false;

    function syncMathScratchVisibility() {
      const isMath = state.subject === 'toan';
      if (scratchFab) scratchFab.hidden = !isMath;
      if (!isMath && scratchDrawer) scratchDrawer.hidden = true;
    }

    function ensureScratchCanvasSize() {
      if (!scratchCanvas) return;
      const rect = scratchCanvas.getBoundingClientRect();
      const targetW = Math.max(260, Math.round(rect.width || 520));
      const targetH = Math.max(180, Math.round(rect.height || 270));
      if (scratchCanvas.width !== targetW || scratchCanvas.height !== targetH) {
        scratchCanvas.width = targetW;
        scratchCanvas.height = targetH;
      }
    }

    if (scratchFab && scratchDrawer && scratchCanvas) {
      const ctx = scratchCanvas.getContext('2d');
      const getPos = evt => {
        const rect = scratchCanvas.getBoundingClientRect();
        const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
        const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
        return {
          x: ((clientX - rect.left) / Math.max(1, rect.width)) * scratchCanvas.width,
          y: ((clientY - rect.top) / Math.max(1, rect.height)) * scratchCanvas.height
        };
      };

      const startStroke = evt => {
        ensureScratchCanvasSize();
        scratchDrawing = true;
        const p = getPos(evt);
        ctx.strokeStyle = scratchInkColor;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
      };

      const moveStroke = evt => {
        if (!scratchDrawing) return;
        const p = getPos(evt);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      };

      const endStroke = () => {
        if (!scratchDrawing) return;
        scratchDrawing = false;
        ctx.closePath();
      };

      scratchCanvas.addEventListener('pointerdown', evt => {
        evt.preventDefault();
        if (scratchCanvas.setPointerCapture) scratchCanvas.setPointerCapture(evt.pointerId);
        startStroke(evt);
      });
      scratchCanvas.addEventListener('pointermove', evt => {
        if (!scratchDrawing) return;
        evt.preventDefault();
        moveStroke(evt);
      });
      scratchCanvas.addEventListener('pointerup', endStroke);
      scratchCanvas.addEventListener('pointercancel', endStroke);

      scratchFab.addEventListener('click', () => {
        scratchDrawer.hidden = !scratchDrawer.hidden;
        if (!scratchDrawer.hidden) ensureScratchCanvasSize();
      });

      document.getElementById('scratch-close-btn').addEventListener('click', () => {
        scratchDrawer.hidden = true;
      });
      document.getElementById('scratch-clear-btn').addEventListener('click', () => {
        ctx.clearRect(0, 0, scratchCanvas.width, scratchCanvas.height);
      });

      const inkBtns = [
        document.getElementById('scratch-ink-black'),
        document.getElementById('scratch-ink-red')
      ];
      inkBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          scratchInkColor = btn.dataset.color || '#0F172A';
          inkBtns.forEach(b => b.classList.toggle('active', b === btn));
        });
      });
    }

    applyDuelFromHash();
    window.addEventListener('hashchange', () => {
      if (applyDuelFromHash()) {
        saveState();
        renderAll();
      }
    });
    renderAll();
    if (Object.values(state.submitted || {}).some(Boolean)) {
      syncHk1MasterySnapshot();
    }
