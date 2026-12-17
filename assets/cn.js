// v3.7.4: Công nghệ lớp 3 dùng cùng khung với Toán / Tiếng Việt (hk1.css):
// thanh trên + đồng hồ + menu Bố mẹ, cột trái là bản đồ đề, nội dung đề bên phải.
// Dữ liệu: cong-nghe-data.js (CN, CN_TIPS). Lưu ở phong_hk1_exams_v1.cn (giữ tương thích bản 3.7.3).
(function () {
  'use strict';
  const KEY = 'phong_hk1_exams_v1';
  const LIMIT = 35 * 60;
  const $ = id => document.getElementById(id);
  function el(tag, props, kids) {
    const n = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (k === 'className') n.className = v;
      else if (k === 'text') n.textContent = v;
      else n.setAttribute(k, v);
    });
    (kids || []).forEach(c => n.append(c));
    return n;
  }
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  let archive = read().cn || {};
  // view: 'tips' hoặc số đề (0-based)
  let view = archive.view === 'tips' ? 'tips' : (Number(archive.selected) || 0);
  if (view !== 'tips' && (view < 0 || view >= CN.length)) view = 0;
  let parentMode = false;
  let timerId = null;
  let bossCache = null;
  let justHit = false;
  let activeDuel = null;
  let duelStartedAt = Date.now();
  let examOpenedAt = Date.now();

  function applyDuelFromHash() {
    if (!window.DuelCard || typeof window.DuelCard.parseDuelFromHash !== 'function') return false;
    const d = window.DuelCard.parseDuelFromHash('cn');
    if (!d) return false;
    const targetIdx = Math.round(Number(d.examId)) - 1;
    if (!Number.isFinite(targetIdx) || targetIdx < 0 || targetIdx >= CN.length) return false;
    view = targetIdx;
    activeDuel = d;
    duelStartedAt = Date.now();
    examOpenedAt = Date.now();
    return true;
  }

  function getCnScoreTuple(i, e) {
    const done = essayDone(i, e);
    return {
      score: done ? total(i, e) : mcqScore(i, e),
      maxScore: done ? 10 : 7,
      sec: e.elapsed > 0 ? e.elapsed : Math.max(1, Math.min(2100, Math.round((Date.now() - examOpenedAt) / 1000)))
    };
  }

  function entry(i) {
    const e = archive[i] || (archive[i] = { answers: {}, essay: {} });
    e.answers = e.answers || {};
    e.essay = e.essay || {};
    if (typeof e.elapsed !== 'number') e.elapsed = typeof e.remaining === 'number' ? Math.max(0, LIMIT - e.remaining) : 0;
    if (e.mode !== 'up') e.mode = 'down';
    return e;
  }
  function save() {
    const latest = read();
    archive.selected = view === 'tips' ? (Number(archive.selected) || 0) : view;
    archive.view = view === 'tips' ? 'tips' : 'exam';
    latest.cn = archive;
    localStorage.setItem(KEY, JSON.stringify(latest));
  }
  // v3.7.6: đảo vị trí hiển thị để đáp án đúng rải đều A–D. answer / e.answers vẫn là chỉ số gốc
  // trong dữ liệu (bài đã lưu không bị lệch); order[j] = chỉ số gốc của phương án hiện ở vị trí j.
  // Mỗi chuỗi là vị trí đáp án đúng của 7 câu trong một đề, xáo sẵn để không thành quy luật A-B-C-D.
  const ANSWER_POS = ['CADBDAC', 'BDACADB', 'DBCACBD', 'ACBDBCA', 'BADCDCB', 'DCABADC'];
  function mcq(i) {
    return CN[i].mcq.map(([prompt, a, b, c, d, letter, why], k) => {
      const answer = 'ABCD'.indexOf(letter);
      const answerPos = 'ABCD'.indexOf(ANSWER_POS[i % ANSWER_POS.length][k % 7]);
      const r = (answer - answerPos + 4) % 4;
      const order = [0, 1, 2, 3].map(j => (j + r) % 4);
      return { prompt, opts: [a, b, c, d], answer, answerPos, order, why };
    });
  }
  const mcqScore = (i, e) => mcq(i).filter((q, k) => e.answers[k] === q.answer).length;
  const essayScore = e => Object.values(e.essay || {}).filter(v => v === true).length;
  const essayDone = (i, e) => CN[i].essay.every((_, k) => typeof (e.essay || {})[k] === 'boolean');
  const total = (i, e) => mcqScore(i, e) + essayScore(e);
  const filled = (i, e) => Object.values(e.answers).filter(v => v !== '' && v != null).length;

  function toast(msg) {
    const t = $('toast-banner');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { t.hidden = true; }, 2600);
  }
  let confirmCb = null;
  function askConfirm(title, msg, cb, okText) {
    $('confirm-title').textContent = title;
    $('confirm-msg').textContent = msg;
    $('confirm-ok-btn').textContent = okText || 'Đồng ý';
    confirmCb = cb;
    $('confirm-modal').hidden = false;
  }
  function closeConfirm() { $('confirm-modal').hidden = true; confirmCb = null; }

  /* ---------- Cột trái: bản đồ đề ---------- */
  function stageStatus(i) {
    const e = entry(i);
    if (e.submitted && essayDone(i, e)) {
      const sc = total(i, e);
      const stars = sc >= 9 ? 3 : sc >= 7 ? 2 : sc >= 5 ? 1 : 0;
      const sp = el('span', { className: 'stage-stars' + (stars ? ' lit' : ''), title: `Điểm: ${sc} / 10` }, ['★'.repeat(stars)]);
      if (stars < 3) sp.append(el('span', { className: 'star-off', text: '☆'.repeat(3 - stars) }));
      return { node: sp, cleared: stars > 0 };
    }
    if (e.submitted) return { node: el('span', { className: 'stage-prog-dot', text: 'Chờ bố mẹ chấm' }), cleared: false };
    const n = filled(i, e);
    if (n) return { node: el('span', { className: 'stage-prog-dot', text: `${n} câu ✓` }), cleared: false };
    return { node: el('span', { className: 'stage-stars', text: '☆☆☆' }), cleared: false };
  }
  function renderSidebar() {
    $('sidebar-title').textContent = '🗺️ Bản Đồ Ải Công Nghệ';
    const items = [];
    const tipsBtn = el('button', { type: 'button', className: 'nav-item stage-item' + (view === 'tips' ? ' active' : '') }, [
      el('span', { className: 'stage-left' }, [el('span', { className: 'stage-num', text: '📚' }), el('span', { className: 'stage-title', text: 'Kiến thức cần nhớ' })])
    ]);
    tipsBtn.addEventListener('click', () => go('tips'));
    items.push(tipsBtn);
    CN.forEach((ex, i) => {
      const { node, cleared } = stageStatus(i);
      const btn = el('button', { type: 'button', className: 'nav-item stage-item' + (view === i ? ' active' : '') + (cleared ? ' cleared' : ''), 'data-num': String(i + 1) }, [
        el('span', { className: 'stage-left' }, [el('span', { className: 'stage-num', text: String(i + 1).padStart(2, '0') }), el('span', { className: 'stage-title', text: ex.title })]),
        node
      ]);
      btn.addEventListener('click', () => go(i));
      items.push(btn);
    });
    $('exam-nav').replaceChildren(...items);
    const done = CN.filter((_, i) => entry(i).submitted).length;
    $('overall-progress').textContent = `${done} / ${CN.length} đề`;
    $('subject-bar').style.width = `${Math.round(done * 100 / CN.length)}%`;
  }

  /* ---------- Đồng hồ 35 phút ---------- */
  function fmt(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  function updateTimer() {
    const disp = $('timer-display');
    if (view === 'tips') { disp.textContent = '35:00'; $('timer-toggle').disabled = true; return; }
    const e = entry(view);
    $('timer-toggle').disabled = !!e.submitted;
    disp.textContent = e.mode === 'down' ? fmt(Math.max(0, LIMIT - e.elapsed)) : fmt(e.elapsed);
    $('timer-mode').textContent = e.mode === 'down' ? '↓35p' : '↑Lên';
    $('timer-toggle').textContent = timerId ? '⏸' : '▶';
    disp.parentElement.classList.toggle('timer-alert', e.mode === 'down' && LIMIT - e.elapsed <= 300 && !e.submitted);
  }
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; save(); } updateTimer(); }
  function toggleTimer() {
    if (view === 'tips') return;
    if (timerId) { stopTimer(); return; }
    timerId = setInterval(() => {
      const e = entry(view);
      e.elapsed++;
      if (e.elapsed % 5 === 0) save();
      if (e.mode === 'down' && e.elapsed >= LIMIT) { stopTimer(); toast('⏰ Hết 35 phút! Con kiểm tra lại rồi nộp bài nhé.'); }
      updateTimer();
    }, 1000);
    updateTimer();
  }

  /* ---------- Boss ---------- */
  function bossNode(i, e) {
    if (!window.HubV2 || typeof window.HubV2.createBossArena !== 'function') return null;
    let boss = bossCache && bossCache.i === i ? bossCache.boss : null;
    if (!boss) {
      boss = window.HubV2.createBossArena({
        bossKey: 'boss-slime', monsterKey: 'electric', bossName: 'Quái Chập Điện (Boss Công nghệ)',
        bossSub: 'Đạt từ 8 điểm để hạ gục Boss! Tự luận do bố mẹ chấm là đòn cuối.',
        fallbackImg: 'assets/v4/monsters/electric-healthy.png'
      });
      boss.el.id = 'cn-boss';
      bossCache = { i, boss };
    }
    const just = justHit; justHit = false;
    if (!e.submitted) boss.setProgress({ hpPercent: 100 });
    else {
      const sc = total(i, e), pct = sc * 10;
      if (sc >= 8 && just && !e.bossDown) {
        e.bossDown = true; save();
        setTimeout(() => boss.triggerDefeat({ title: 'Đã hạ gục Boss Công nghệ!', subtitle: `Bạn đạt ${sc}/10 điểm!`, badgeText: 'CHIẾN THẮNG BOSS CÔNG NGHỆ' }), 0);
      } else {
        boss.setProgress({ hpPercent: sc >= 8 ? 0 : Math.max(10, 100 - pct), damageText: just && pct ? `-${pct} HP!` : '' });
      }
    }
    return boss.el;
  }

  /* ---------- Nội dung ---------- */
  function parentBox(lines) {
    const bar = el('div', { className: 'parent-bar' });
    const box = el('div', { className: 'parent-answer-box', text: lines.join('\n') });
    bar.append(box);
    return bar;
  }
  const CN_DIAGRAMS = {
    1: { src: 'assets/v4/cong-nghe/den-hoc.webp', cap: 'Hình minh họa: Các bộ phận của đèn học' },
    2: { src: 'assets/v4/cong-nghe/quat-dien.webp', cap: 'Hình minh họa: Các bộ phận của quạt điện' },
    3: { src: 'assets/v4/cong-nghe/may-thu-thanh.webp', cap: 'Hình minh họa: Các bộ phận của máy thu thanh (ra-đi-ô)' },
    4: { src: 'assets/v4/cong-nghe/ti-vi.webp', cap: 'Hình minh họa: Các bộ phận của ti vi và điều khiển từ xa' }
  };
  function renderTips() {
    const card = el('div', { className: 'exam-header-card' }, [
      el('div', {}, [el('h2', { text: '📚 KIẾN THỨC CẦN NHỚ – CÔNG NGHỆ HỌC KÌ I' }), el('p', { text: 'Bài 1 đến Bài 5 · Kết nối tri thức · đọc 15 phút và xem sơ đồ bộ phận trước khi làm đề' })])
    ]);
    const sec = el('section', { className: 'section-card' });
    CN_TIPS.forEach(([t, b], idx) => {
      const box = el('div', { className: 'q-card' }, [el('p', { className: 'q-prompt', text: t }), el('p', { text: b })]);
      const diag = CN_DIAGRAMS[idx];
      if (diag) {
        const fig = el('figure', { className: 'cn-diagram-fig' }, [
          el('img', { src: diag.src, alt: diag.cap, loading: 'lazy' }),
          el('figcaption', { text: diag.cap })
        ]);
        box.append(fig);
      }
      sec.append(box);
    });
    const startBtn = el('button', { type: 'button', className: 'btn btn-primary', text: 'Bắt đầu làm Đề 1 →' });
    startBtn.addEventListener('click', () => go(0));
    return [card, sec, el('div', { className: 'exam-footer-nav' }, [el('span'), startBtn])];
  }
  function renderExam(i) {
    const e = entry(i), qs = mcq(i), ex = CN[i];
    const nodes = [];
    const head = el('div', { className: 'exam-header-card' });
    const acts = el('div', { className: 'exam-header-actions' });
    const subTop = el('button', { type: 'button', className: 'btn btn-submit', text: '✅ Nộp bài & Chấm điểm' });
    subTop.addEventListener('click', submit);
    subTop.disabled = !!e.submitted;
    const resetBtn = el('button', { type: 'button', className: 'btn', text: '↺ Làm lại đề này' });
    resetBtn.addEventListener('click', () => askConfirm('Làm lại đề này?', `Xóa toàn bộ câu trả lời của ${ex.title} để làm lại từ đầu?`, () => {
      archive[i] = { answers: {}, essay: {} }; bossCache = null; save(); render();
    }, 'Làm lại'));
    acts.append(subTop, resetBtn);
    head.append(el('div', {}, [
      el('h2', { text: `ĐỀ ÔN TẬP CUỐI HỌC KÌ I – ${ex.title.toUpperCase()}` }),
      el('p', { text: 'Môn: Công nghệ – Lớp 3 · Kết nối tri thức · Năm học 2026 – 2027 · 35 phút' })
    ]), acts);
    nodes.push(head);
    if (window.DuelCard && activeDuel && Number(activeDuel.examId) === i + 1) {
      const tuple = getCnScoreTuple(i, e);
      nodes.push(window.DuelCard.createDuelBanner({
        ghost: activeDuel,
        startedAt: duelStartedAt,
        submitted: !!e.submitted,
        myScore: e.submitted ? tuple.score : 0,
        myMaxScore: tuple.maxScore,
        mySec: tuple.sec,
        onDismiss: () => { activeDuel = null; }
      }));
    }
    const b = bossNode(i, e);
    if (b) nodes.push(b);

    if (parentMode) {
      nodes.push(el('div', { id: 'hub-parent-banner', className: 'hub-parent-banner' }, [
        el('div', {}, [el('div', { className: 'hub-parent-banner-title', text: '👨‍👩‍👧 Chế độ Bố Mẹ đang bật' }), el('div', { className: 'hub-parent-banner-sub', text: 'Đáp án và đáp án mẫu tự luận hiện ngay dưới từng câu.' })])
      ]));
    }
    if (e.submitted) {
      const m = mcqScore(i, e), done = essayDone(i, e);
      const box = el('div', { id: 'grade-summary', className: 'grade-summary' + (done && total(i, e) >= 8 ? ' good' : '') });
      box.append(el('div', {}, [
        el('div', { className: 'grade-score-main', text: done ? `Kết quả: ${total(i, e)} / 10 điểm (trắc nghiệm ${m}/7, tự luận ${essayScore(e)}/3)` : `Trắc nghiệm: ${m} / 7 điểm` }),
        el('div', { className: 'grade-score-sub', text: done ? 'Bố mẹ đã chấm xong phần tự luận.' : 'Bố mẹ đọc đáp án mẫu rồi bấm Đạt / Chưa đạt ở 3 câu tự luận bên dưới để ra điểm cuối.' })
      ]));
      if (window.DuelCard && typeof window.DuelCard.createPostSubmitActions === 'function') {
        const tuple = getCnScoreTuple(i, e);
        const duelOutcome = activeDuel && Number(activeDuel.examId) === i + 1
          ? window.DuelCard.evaluateOutcome(activeDuel, tuple.score, tuple.maxScore, tuple.sec)
          : null;
        box.append(window.DuelCard.createPostSubmitActions({
          subj: 'cn',
          examId: i + 1,
          examLabel: ex.title,
          score: tuple.score,
          maxScore: tuple.maxScore,
          sec: tuple.sec,
          bossDefeated: done && total(i, e) >= 8,
          duelOutcome
        }));
      }
      nodes.push(box);
    }

    const s1 = el('section', { className: 'section-card' }, [el('h3', { className: 'section-title', text: 'PHẦN I. TRẮC NGHIỆM (7 điểm)' })]);
    qs.forEach((q, k) => {
      const card = el('div', { className: 'q-card' });
      if (e.submitted) {
        const ok = e.answers[k] === q.answer;
        card.classList.add(ok ? 'graded-correct' : 'graded-wrong');
        card.append(el('span', { className: 'grade-pill ' + (ok ? 'ok' : 'err'), text: ok ? '✓ Đúng' : '✗ Chưa đúng' }));
      }
      card.append(el('p', { className: 'q-prompt', text: `Câu ${k + 1}. ${q.prompt}` }));
      const grid = el('div', { className: 'mcq-grid' });
      q.order.forEach((orig, j) => {
        const btn = el('button', { type: 'button', className: 'opt-btn' + (e.answers[k] === orig ? ' selected' : ''), 'data-opt': String(orig), text: `${'ABCD'[j]}. ${q.opts[orig]}` });
        btn.disabled = !!e.submitted;
        btn.addEventListener('click', () => {
          e.answers[k] = e.answers[k] === orig ? '' : orig;
          save();
          grid.querySelectorAll('.opt-btn').forEach(x => x.classList.toggle('selected', Number(x.dataset.opt) === e.answers[k]));
          renderSidebar();
        });
        grid.append(btn);
      });
      card.append(grid);
      if (e.submitted || parentMode) card.append(parentBox([`Đáp án: ${'ABCD'[q.answerPos]}. ${q.opts[q.answer]}`, `Vì sao: ${q.why}`]));
      s1.append(card);
    });
    nodes.push(s1);

    const s2 = el('section', { className: 'section-card' }, [el('h3', { className: 'section-title', text: 'PHẦN II. TỰ LUẬN (3 điểm)' })]);
    ex.essay.forEach(([prompt, model, tip], k) => {
      const idx = 7 + k, v = e.essay[k];
      const card = el('div', { className: 'q-card' + (v === true ? ' graded-correct' : v === false ? ' graded-wrong' : '') });
      if (v === true || v === false) card.append(el('span', { className: 'grade-pill ' + (v ? 'ok' : 'err'), text: v ? '✓ Đạt 1 điểm' : '✗ Chưa đạt' }));
      card.append(el('p', { className: 'q-prompt', text: `Câu ${idx + 1}. ${prompt}` }));
      const ta = el('textarea', { className: 'notebook-pad', rows: '4', placeholder: 'Viết câu trả lời của con ở đây (tự động lưu)...', 'aria-label': `Câu ${idx + 1}` });
      ta.value = e.answers[idx] || '';
      ta.disabled = !!e.submitted;
      ta.addEventListener('input', () => { e.answers[idx] = ta.value; save(); });
      card.append(ta);
      if (e.submitted || parentMode) card.append(parentBox([`Đáp án mẫu: ${model}`, `Bố mẹ chấm: ${tip}`]));
      if (e.submitted) {
        const yes = el('button', { type: 'button', className: 'btn' + (v === true ? ' btn-submit' : ''), text: '✓ Đạt 1 điểm' });
        const no = el('button', { type: 'button', className: 'btn' + (v === false ? ' btn-danger' : ''), text: '✗ Chưa đạt' });
        yes.addEventListener('click', () => mark(i, k, true));
        no.addEventListener('click', () => mark(i, k, false));
        card.append(el('div', { className: 'cn-mark' }, [el('span', { text: 'Bố mẹ chấm câu này:' }), yes, no]));
      }
      s2.append(card);
    });
    nodes.push(s2);

    const prev = el('button', { type: 'button', className: 'btn', text: i === 0 ? '← Kiến thức cần nhớ' : '← Đề trước' });
    prev.addEventListener('click', () => go(i === 0 ? 'tips' : i - 1));
    const subBottom = el('button', { type: 'button', className: 'btn btn-submit', text: '✅ Nộp bài & Chấm điểm' });
    subBottom.disabled = !!e.submitted;
    subBottom.addEventListener('click', submit);
    const next = el('button', { type: 'button', className: 'btn btn-primary', text: 'Đề tiếp theo →' });
    next.disabled = i >= CN.length - 1;
    next.addEventListener('click', () => go(i + 1));
    nodes.push(el('div', { className: 'exam-footer-nav' }, [prev, subBottom, next]));
    return nodes;
  }
  function render() {
    updateParentBtn();
    renderSidebar();
    $('content-area').replaceChildren(...(view === 'tips' ? renderTips() : renderExam(view)));
    updateTimer();
  }
  function go(v) {
    stopTimer();
    view = v;
    examOpenedAt = Date.now();
    if (activeDuel && Number(activeDuel.examId) !== Number(v) + 1) activeDuel = null;
    save();
    document.getElementById('sidebar').classList.remove('open');
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- Nộp bài & bố mẹ chấm ---------- */
  function finalize(i, e) {
    if (e.recorded || !essayDone(i, e)) return;
    e.recorded = true; save();
    const sc = total(i, e);
    window.Mastery?.recordSession({ subject: 'cn', title: 'Công nghệ HK1 · ' + CN[i].title, score10: sc, total: 10, correct: sc, pct: sc * 10 });
    const st = window.Leaderboard?.getWeeklyStats?.();
    if (st) {
      st.bestScore = Math.max(Number(st.bestScore) || 0, sc);
      window.HubV2?.saveState?.();
      window.Leaderboard?.scheduleSync?.();
    }
    if (window.HubV2 && typeof window.HubV2.showScoreReaction === 'function') {
      window.HubV2.showScoreReaction(sc, { subj: 'cn', examKey: 'cn:' + (i + 1), examLabel: 'Công nghệ ' + CN[i].title });
    }
  }
  function mark(i, k, ok) {
    const e = entry(i);
    e.essay[k] = ok; save();
    justHit = true;
    finalize(i, e);
    render();
  }
  function doSubmit() {
    const i = view, e = entry(i);
    if (e.submitted) return;
    stopTimer();
    e.submitted = true; e.essay = {}; save();
    mcq(i).forEach((q, k) => {
      const id = 'cn:' + i + ':' + k;
      if (!window.Mastery) return;
      if (e.answers[k] === q.answer) window.Mastery.recordReviewResult(id, true);
      else window.Mastery.recordWrong({ id, subject: 'cn', sourceLabel: 'Công nghệ · ' + CN[i].title, skillTag: 'Công nghệ HK1', prompt: q.prompt, userAnswer: typeof e.answers[k] === 'number' ? q.opts[e.answers[k]] : '', correctAnswer: q.opts[q.answer], explanation: q.why, options: q.order.map(o => q.opts[o]) });
    });
    const m = mcqScore(i, e);
    const sc10 = Number(((m / 7) * 10).toFixed(1));
    window.Leaderboard?.recordExamActivity?.({
      examId: 'cn:' + (i + 1),
      baseCoins: 10 + (m >= 6 ? 20 : 0),
      score10: sc10
    });
    if (activeDuel && Number(activeDuel.examId) === i + 1 && window.DuelCard && typeof window.DuelCard.notifyDuelSubmitted === 'function') {
      const tuple = getCnScoreTuple(i, e);
      window.DuelCard.notifyDuelSubmitted(activeDuel, {
        score: tuple.score,
        maxScore: tuple.maxScore,
        sec: tuple.sec,
        examLabel: 'Công nghệ ' + CN[i].title
      });
    }
    justHit = true;
    render();
    $('grade-summary')?.scrollIntoView({ block: 'center' });
  }
  function submit() {
    if (view === 'tips') return;
    const e = entry(view);
    const empty = mcq(view).filter((_, k) => typeof e.answers[k] !== 'number').length;
    if (empty) askConfirm('Còn câu chưa làm', `Còn ${empty} câu trắc nghiệm chưa chọn. Câu trống tính 0 điểm. Nộp bài luôn?`, doSubmit, 'Nộp bài');
    else doSubmit();
  }

  /* ---------- Bố mẹ ---------- */
  function updateParentBtn() {
    const btn = $('parent-mode-btn');
    btn.classList.toggle('unlocked', parentMode);
    btn.textContent = parentMode ? '🔓 Tắt chế độ Bố mẹ' : '🔒 Mở đáp án & cách giảng';
    const menuBtn = $('utils-toggle-btn');
    menuBtn.classList.toggle('unlocked', parentMode);
    menuBtn.textContent = parentMode ? '🔓 Bố mẹ: Bật ▾' : '👪 Bố mẹ ▾';
  }
  function setParent(on) {
    parentMode = on;
    if (window.HubV2 && typeof window.HubV2.setParentMode === 'function') window.HubV2.setParentMode(on);
    render();
  }

  /* ---------- Khởi động ---------- */
  if (window.HubV2) {
    window.HubV2.mountNavBar('cn', { mode: 'ribbon', target: document.body });
    const hs = window.HubV2.getState ? window.HubV2.getState() : {};
    parentMode = !!(hs && hs.parentMode);
    $('student-name').value = (hs && hs.studentName) || '';
    $('student-class').value = (hs && hs.studentClass) || '';
    window.addEventListener('hub:parent-mode-changed', ev => {
      parentMode = Boolean(ev && ev.detail && ev.detail.enabled);
      render();
    });
  }
  const syncProfile = () => window.HubV2?.syncProfile($('student-name').value, $('student-class').value);
  $('student-name').addEventListener('input', syncProfile);
  $('student-class').addEventListener('input', syncProfile);

  $('timer-toggle').addEventListener('click', toggleTimer);
  $('timer-mode').addEventListener('click', () => { if (view === 'tips') return; const e = entry(view); e.mode = e.mode === 'down' ? 'up' : 'down'; save(); updateTimer(); });
  $('timer-reset').addEventListener('click', () => { if (view === 'tips') return; stopTimer(); entry(view).elapsed = 0; save(); updateTimer(); });

  const menuBtn = $('utils-toggle-btn'), menu = $('utils-dropdown');
  menuBtn.addEventListener('click', ev => { ev.stopPropagation(); const open = menu.hidden; menu.hidden = !open; menuBtn.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('click', () => { if (!menu.hidden) { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } });
  $('parent-mode-btn').addEventListener('click', () => {
    menu.hidden = true;
    if (parentMode) { setParent(false); toast('🔒 Đã tắt Chế độ Bố Mẹ.'); return; }
    if (window.HubV2 && typeof window.HubV2.askParentMathGate === 'function') window.HubV2.askParentMathGate('Chế độ Bố Mẹ', 'Mở đáp án và cách giảng.', () => setParent(true));
    else setParent(true);
  });
  $('report-menu-btn').addEventListener('click', () => { menu.hidden = true; window.Mastery?.openParentReportModal(); });
  $('srs-menu-btn').addEventListener('click', () => { menu.hidden = true; window.Mastery?.openMistakeBookModal({ filter: 'due' }); });
  $('print-btn').addEventListener('click', () => { menu.hidden = true; window.print(); });
  $('export-json-btn').addEventListener('click', () => { menu.hidden = true; if (window.Mastery?.exportUnifiedBackup) window.Mastery.exportUnifiedBackup(); else window.HubV2?.exportAllBackup(); });
  $('import-json-btn').addEventListener('click', () => { menu.hidden = true; $('import-json-input').click(); });
  $('import-json-input').addEventListener('change', ev => {
    const f = ev.target.files && ev.target.files[0];
    if (f) { if (window.Mastery?.importUnifiedBackup) window.Mastery.importUnifiedBackup(f, () => { clearInterval(timerId); timerId = null; location.reload(); }); // dừng đồng hồ để không ghi đè dữ liệu vừa khôi phục
      else window.HubV2?.importAllBackup(f); }
    ev.target.value = '';
  });
  $('transfer-code-btn')?.addEventListener('click', () => { menu.hidden = true; window.Mastery?.openTransferModal(); });
  $('reset-subject-btn').addEventListener('click', () => {
    menu.hidden = true;
    askConfirm('Xóa toàn bộ bài làm môn Công nghệ?', `Bài làm và điểm của cả ${CN.length} đề Công nghệ sẽ bị xóa, không hoàn tác được.`, () => {
      archive = {}; bossCache = null; save(); render(); toast('🗑️ Đã xóa bài làm môn Công nghệ.');
    }, 'Xóa');
  });
  $('menu-toggle').addEventListener('click', () => $('sidebar').classList.toggle('open'));
  $('confirm-ok-btn').addEventListener('click', () => { const cb = confirmCb; closeConfirm(); if (cb) cb(); });
  $('confirm-cancel-btn').addEventListener('click', closeConfirm);
  $('confirm-backdrop').addEventListener('click', closeConfirm);
  window.addEventListener('pagehide', () => { if (timerId) stopTimer(); });

  // Cho phép kiểm thử gọi lại
  window.CNPage = { mcq, entry, go, render };
  applyDuelFromHash();
  window.addEventListener('hashchange', () => {
    if (applyDuelFromHash()) {
      save();
      render();
    }
  });
  render();
})();
