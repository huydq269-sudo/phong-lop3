const STORAGE_KEY = "ioe_grade3_practice_v1";
const MOCK_DRAFT_KEY = "ioe_grade3_mock_draft_v33";
const MOCK_TIME = 1800;
const MOCK_WRITER = Date.now() + "-" + Math.random().toString(36).slice(2);
const MOCK_QUOTAS = { 12: 2, 13: 5, 14: 5 };
const MOCK_SIZE = IOE_SECTIONS.reduce((sum, section) => sum + (MOCK_QUOTAS[section.id] ?? 1), 0);

const state = {
  currentSectionId: 1,
  studentName: "",
  studentClass: "",
  answers: {},      // { "secId-qId": value }
  checked: {},      // { secId: boolean }
  gradedAnswers: {}, // { "secId-qId": last graded answer }
  wrongKeys: [],    // [ "secId-qId" ]
  showTranscripts: {}, // { qId: boolean }
  timerSeconds: 0,
  timerRunning: false
};

let activeViewMode = "section";
let wrongHunterChecked = {};
let mockSession = null;
let activeIoeDuel = null;
let ioeDuelStartedAt = Date.now();

function applyIoeDuelFromHash() {
  if (!window.DuelCard || typeof window.DuelCard.parseDuelFromHash !== "function") return false;
  const d = window.DuelCard.parseDuelFromHash("ioe");
  if (!d) return false;
  activeIoeDuel = d;
  ioeDuelStartedAt = Date.now();
  pauseMockClock();
  stopIoeAudio();
  if (mockSession && !mockSession.submitted) {
    activeViewMode = "mock-exam";
    startMockClock();
    return true;
  }
  mockSession = {
    id: Date.now() + "-" + Math.random().toString(36).slice(2),
    items: pickMockQuestions(),
    answers: {},
    remainingSec: MOCK_TIME,
    submitted: false
  };
  saveMockDraft(true);
  activeViewMode = "mock-exam";
  startMockClock();
  return true;
}
let mockTimerId = null;
let mockDeadline = null;
let quickReview = null;

let timerInterval = null;
let activeIoeAudio = null;
let activeRepeatTimer = null;
let pendingConfirmCb = null;
let toastTimer = null;
let parentExpandAll = false;

function isParentModeOn() {
  return Boolean(window.HubV2 && typeof window.HubV2.isParentMode === "function" && window.HubV2.isParentMode());
}

function updateIoeParentBtn() {
  const btn = document.getElementById("parent-mode-btn");
  if (!btn) return;
  const on = isParentModeOn();
  btn.classList.toggle("unlocked", on);
  btn.textContent = on ? "🔓 Tắt chế độ Bố mẹ" : "🔒 Mở đáp án & cách giảng";
  const menuBtn = document.getElementById("utils-toggle-btn");
  if (menuBtn && menuBtn.classList.contains("btn-parent-menu")) {
    menuBtn.classList.toggle("unlocked", on);
    menuBtn.textContent = on ? "🔓 Bố mẹ: Bật ▾" : "👪 Bố mẹ ▾";
  }
}

function makeNavGroupLabel(text) {
  const label = document.createElement("div");
  label.className = "nav-group-label";
  label.textContent = text;
  return label;
}

function findGroupForQuestion(section, q) {
  if (!section || !Array.isArray(section.groups)) return null;
  return section.groups.find((g) => Array.isArray(g.questions) && g.questions.includes(q)) || null;
}

function createParentBannerEl(onToggleExpand) {
  const banner = document.createElement("div");
  banner.className = "hub-parent-banner";
  banner.id = "hub-parent-banner";

  const left = document.createElement("div");
  const title = document.createElement("div");
  title.className = "hub-parent-banner-title";
  title.textContent = "👨‍👩‍👧 Chế độ Bố Mẹ đang bật";
  const sub = document.createElement("div");
  sub.className = "hub-parent-banner-sub";
  sub.textContent = "Xem đáp án đúng, giải thích chi tiết và gợi ý cách giảng cho con ở từng câu.";
  left.append(title, sub);

  const actions = document.createElement("div");
  actions.className = "hub-parent-banner-actions";

  const expBtn = document.createElement("button");
  expBtn.type = "button";
  expBtn.id = "parent-expand-all-btn";
  expBtn.className = "hub-parent-mini-btn";
  expBtn.textContent = parentExpandAll ? "🙈 Thu gọn tất cả" : "👁️ Mở tất cả giải thích";
  expBtn.addEventListener("click", () => {
    parentExpandAll = !parentExpandAll;
    if (typeof onToggleExpand === "function") onToggleExpand();
  });

  const lockBtn = document.createElement("button");
  lockBtn.type = "button";
  lockBtn.id = "parent-lock-quick-btn";
  lockBtn.className = "hub-parent-mini-btn lock";
  lockBtn.textContent = "🔒 Khóa lại";
  lockBtn.addEventListener("click", () => {
    if (window.HubV2 && typeof window.HubV2.setParentMode === "function") {
      window.HubV2.setParentMode(false);
    }
  });

  const reportBtn = document.createElement("button");
  reportBtn.type = "button";
  reportBtn.id = "parent-report-btn";
  reportBtn.className = "hub-parent-mini-btn";
  reportBtn.textContent = "📊 Báo cáo Bố Mẹ";
  reportBtn.addEventListener("click", () => {
    if (window.Mastery && typeof window.Mastery.openParentReportModal === "function") {
      window.Mastery.openParentReportModal();
    }
  });

  actions.append(expBtn, reportBtn, lockBtn);
  banner.append(left, actions);
  return banner;
}

function syncIoeParentBanner() {
  document.getElementById("hub-parent-banner")?.remove();
  if (!isParentModeOn()) return;
  const header = document.getElementById("section-header");
  if (!header || !header.parentElement) return;
  const banner = createParentBannerEl(() => {
    document.querySelectorAll("#questions-container .hub-parent-guide-card").forEach((wrap) => {
      const box = wrap.querySelector(".hub-parent-guide-box");
      const btn = wrap.querySelector(".hub-parent-guide-btn");
      if (box && btn) {
        box.hidden = !parentExpandAll;
        btn.textContent = parentExpandAll ? "🔼 Thu gọn giải thích" : "👨‍👩‍👧 Xem giải thích cho bố mẹ";
      }
    });
    const expBtn = document.getElementById("parent-expand-all-btn");
    if (expBtn) expBtn.textContent = parentExpandAll ? "🙈 Thu gọn tất cả" : "👁️ Mở tất cả giải thích";
  });
  header.after(banner);
}

function showToast(msg) {
  const box = document.getElementById("toast-banner");
  if (!box) return;
  box.textContent = msg;
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { box.hidden = true; }, 4200);
}

function stopIoeAudio() {
  if (activeRepeatTimer) {
    clearTimeout(activeRepeatTimer);
    activeRepeatTimer = null;
  }
  if (activeIoeAudio) {
    try {
      activeIoeAudio.pause();
      activeIoeAudio.currentTime = 0;
    } catch (e) {}
    activeIoeAudio = null;
  }
  if (window.PhongAudio && typeof window.PhongAudio.stopAll === "function") {
    window.PhongAudio.stopAll();
  }
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
}

function askConfirm(title, msg, onOk, confirmLabel = "Đồng ý xóa") {
  document.getElementById("confirm-ok-btn").textContent = confirmLabel;
  document.getElementById("confirm-title").textContent = title;
  document.getElementById("confirm-msg").textContent = msg;
  pendingConfirmCb = onOk;
  document.getElementById("confirm-modal").classList.remove("hidden");
}

function closeConfirm() {
  pendingConfirmCb = null;
  document.getElementById("confirm-modal").classList.add("hidden");
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      Object.assign(state, parsed);
      if (!Array.isArray(state.wrongKeys)) state.wrongKeys = [];
      state.gradedAnswers = restoreGradedAnswers(parsed);
    }
  } catch (e) {
    console.warn("Could not load state:", e);
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn("Could not save state:", e);
  }
}

function restoreGradedAnswers(saved) {
  if (saved.gradedAnswers && typeof saved.gradedAnswers === "object") return saved.gradedAnswers;
  const graded = {};
  for (const section of IOE_SECTIONS) {
    if (!saved.checked?.[section.id]) continue;
    for (const q of getAllQuestions(section)) {
      if (!isQuestionAnsweredWithMap(section, q, saved.answers ?? {})) continue;
      const key = qKey(section.id, q.id);
      graded[key] = saved.answers[key];
    }
  }
  return graded;
}

function isPracticeGraded(section, q) {
  const key = qKey(section.id, q.id);
  return isQuestionAnswered(section, q) &&
    JSON.stringify(state.gradedAnswers[key]) === JSON.stringify(state.answers[key]);
}

function practiceStatus(section, q) {
  if (isPracticeGraded(section, q)) return isQuestionCorrect(section, q) ? "✓ Đúng" : "✗ Sai";
  return isQuestionAnswered(section, q) ? "Chưa chấm" : "Chưa làm";
}

function savePracticeAnswer(section, q, value, card) {
  const key = qKey(section.id, q.id);
  if (JSON.stringify(state.answers[key]) !== JSON.stringify(value)) delete state.gradedAnswers[key];
  state.answers[key] = value;
  saveState();
  if (card && !isPracticeGraded(section, q)) {
    card.classList.remove("correct", "incorrect");
    card.querySelector(".answer-feedback")?.remove();
    const badge = card.querySelector(".q-status");
    if (badge) {
      badge.className = "q-status";
      badge.textContent = practiceStatus(section, q);
    }
    const result = document.getElementById("section-score");
    if (result) result.textContent = practiceScore(section);
  }
}

function practiceScore(section) {
  const qs = getAllQuestions(section);
  const correct = qs.filter(q => isPracticeGraded(section, q) && isQuestionCorrect(section, q)).length;
  return `Kết quả: ${correct}/${qs.length} câu đúng`;
}

function requestPracticeGrade(sections, afterGrade = renderAll) {
  const questions = sections.flatMap(section => getAllQuestions(section).map(q => ({ section, q })));
  const remaining = questions.filter(({ section, q }) => !isQuestionAnswered(section, q)).length;
  const grade = () => {
    gradeAndSyncSections(sections);
    if (sections.length === 1) ioeBossJustGraded = sections[0].id;
    afterGrade();
  };
  if (remaining) {
    askConfirm("Còn câu chưa làm", `Còn ${remaining}/${questions.length} câu trống. Các câu này tính 0 điểm và giữ kín đáp án để con làm tiếp.`, grade, "Chấm câu đã làm");
  } else grade();
}

function qKey(secId, qId) {
  return `${secId}-${qId}`;
}

function normText(s) {
  return String(s || "")
    .trim()
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/→|=>/g, "->")
    .replace(/\s*->\s*/g, " -> ")
    .replace(/\s+/g, " ")
    .trim();
}

function normSentence(s) {
  return normText(s).replace(/[.?!,]/g, "").replace(/\s+/g, " ").trim();
}

function getAllQuestions(section) {
  if (section.questions) return section.questions;
  if (section.groups) return section.groups.flatMap((g) => g.questions);
  return [];
}

function isQuestionAnsweredWithMap(section, q, answerMap = state.answers) {
  const val = answerMap[qKey(section.id, q.id)];
  if (val === undefined || val === null) return false;
  if (Array.isArray(val)) {
    if (section.type === "reorder-words") return val.length === q.words.length;
    return val.length > 0;
  }
  return String(val).trim() !== "";
}

function isQuestionAnswered(section, q) {
  return isQuestionAnsweredWithMap(section, q, state.answers);
}

function isQuestionCorrectWithMap(section, q, answerMap = state.answers) {
  const key = qKey(section.id, q.id);
  const val = answerMap[key];
  if (val === undefined || val === null) return false;

  switch (section.type) {
    case "mcq":
    case "odd":
    case "grouped-mcq":
      return val === q.answer;
    case "grouped-tf":
      return val === q.answer;
    case "fill":
    case "image-text":
      return q.answers.some((a) => normText(a) === normText(val));
    case "matching":
      return val === q.answer;
    case "reorder-words": {
      const built = Array.isArray(val) ? val.map((idx) => q.words[idx]).join(" ") : String(val);
      return [q.answer, ...(q.alts || [])].some((a) => normSentence(built) === normSentence(a));
    }
    case "mistake": {
      const userNorm = normText(val);
      return q.answers.some((a) => normText(a) === userNorm);
    }
    case "reorder-dialogue": {
      const order = Array.isArray(val) ? val : [0, 1, 2, 3];
      return JSON.stringify(order) === JSON.stringify(q.answerOrder);
    }
    case "listening":
      if (q.kind === "mcq") return val === q.answer;
      if (q.kind === "tf") return val === q.answer;
      return q.answers.some((a) => normText(a) === normText(val));
    default:
      return false;
  }
}

function isQuestionCorrect(section, q) {
  return isQuestionCorrectWithMap(section, q, state.answers);
}

function getCorrectAnswerDisplay(section, q, optionOrder) {
  const displayIndex = optionOrder ? optionOrder.indexOf(q.answer) : q.answer;
  const letters = ["A", "B", "C", "D"];
  switch (section.type) {
    case "mcq":
    case "odd":
    case "grouped-mcq":
      return section.type === "odd"
        ? q.options[q.answer]
        : `${letters[displayIndex]}. ${q.options[q.answer]}`;
    case "grouped-tf":
      return q.answer === "T" ? "T (True)" : "F (False)";
    case "fill":
    case "image-text":
      return q.answers[0];
    case "matching":
      return `${q.answer} (${section.definitions[q.answer]})`;
    case "reorder-words":
      return q.answer;
    case "mistake":
      return `${q.wrong} → ${q.fix}`;
    case "reorder-dialogue":
      return q.answerOrder.map((i) => q.lines[i]).join(" → ");
    case "listening":
      if (q.kind === "mcq") return `${letters[displayIndex]}. ${q.options[q.answer]}`;
      if (q.kind === "tf") return q.answer === "T" ? "T (True)" : "F (False)";
      return q.answers[0];
    default:
      return "";
  }
}

function updateStats() {
  let totalAnswered = 0;
  let totalGraded = 0;
  let totalCorrect = 0;
  let totalQuestions = 0;

  IOE_SECTIONS.forEach((sec) => {
    const qs = getAllQuestions(sec);
    totalQuestions += qs.length;
    qs.forEach((q) => {
      if (isQuestionAnswered(sec, q)) totalAnswered++;
      if (isPracticeGraded(sec, q)) {
        totalGraded++;
        if (isQuestionCorrect(sec, q)) totalCorrect++;
      }
    });
  });

  document.getElementById("overall-progress-text").textContent = `${totalAnswered} / ${totalQuestions} câu`;
  document.getElementById("overall-score-text").textContent = `Đúng: ${totalCorrect}`;
  const pct = totalQuestions ? Math.round((totalAnswered / totalQuestions) * 100) : 0;
  document.getElementById("overall-bar").style.width = `${pct}%`;

  if (window.Mastery && (totalAnswered > 0 || totalGraded > 0)) {
    window.Mastery.updateSnapshot("en", {
      answered: totalAnswered,
      graded: totalGraded,
      correct: totalCorrect,
      total: totalQuestions,
      accuracy: totalGraded > 0 ? Math.round((totalCorrect / totalGraded) * 100) : null
    });
  }
}

function renderSidebar() {
  const nav = document.getElementById("section-nav");
  nav.innerHTML = "";

  nav.appendChild(makeNavGroupLabel("Ôn tập"));

  // 1. Pinned: 🔥 Săn lại câu sai
  const huntBtn = document.createElement("button");
  huntBtn.type = "button";
  huntBtn.id = "nav-wrong-hunter";
  huntBtn.className = `nav-item nav-item-hunt ${activeViewMode === "wrong-hunter" ? "active" : ""}`;
  huntBtn.innerHTML = `
    <span class="nav-title">🔥 Săn lại câu sai</span>
    <span class="nav-badge" id="wrong-hunter-count">${state.wrongKeys.length}</span>
  `;
  huntBtn.addEventListener("click", () => {
    stopIoeAudio();
    activeViewMode = "wrong-hunter";
    document.getElementById("sidebar").classList.remove("open");
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  nav.appendChild(huntBtn);

  const reviewBtn = document.createElement("button");
  reviewBtn.type = "button";
  reviewBtn.id = "nav-quick-review";
  reviewBtn.className = `nav-item ${activeViewMode === "quick-review" ? "active" : ""}`;
  reviewBtn.innerHTML = '<span class="nav-title">⚡ Ôn 5 phút</span><span class="nav-badge">Tối đa 5 câu</span>';
  reviewBtn.addEventListener("click", openQuickReview);
  nav.appendChild(reviewBtn);

  // Thi thử 30 phút
  const mockBtn = document.createElement("button");
  mockBtn.type = "button";
  mockBtn.id = "nav-mock-exam";
  mockBtn.className = `nav-item nav-item-mock ${activeViewMode.startsWith("mock-") ? "active" : ""}`;
  mockBtn.innerHTML = `
    <span class="nav-title">⏱️ Thi thử 30 phút</span>
    <span class="nav-badge">${mockSession ? (mockSession.submitted ? "Xong" : formatTime(Math.ceil(mockSession.remainingSec))) : MOCK_SIZE + " câu"}</span>
  `;
  mockBtn.addEventListener("click", () => {
    stopIoeAudio();
    activeViewMode = mockSession?.submitted ? "mock-exam" : "mock-lobby";
    document.getElementById("sidebar").classList.remove("open");
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  nav.appendChild(mockBtn);

  nav.appendChild(makeNavGroupLabel(`${IOE_SECTIONS.length} dạng bài`));

  IOE_SECTIONS.forEach((sec) => {
    const qs = getAllQuestions(sec);
    const answeredCount = qs.filter((q) => isQuestionAnswered(sec, q)).length;
    const correctCount = state.checked[sec.id]
      ? qs.filter((q) => isPracticeGraded(sec, q) && isQuestionCorrect(sec, q)).length
      : null;

    const btn = document.createElement("button");
    btn.className = `nav-item ${activeViewMode === "section" && sec.id === state.currentSectionId ? "active" : ""}`;
    btn.innerHTML = `
      <span class="nav-title">${sec.shortTitle}</span>
      <span class="nav-badge ${answeredCount === qs.length ? "done" : ""}">
        ${correctCount !== null ? `${correctCount}/${qs.length} ✓` : `${answeredCount}/${qs.length}`}
      </span>
    `;
    btn.addEventListener("click", () => {
      stopIoeAudio();
      activeViewMode = "section";
      state.currentSectionId = sec.id;
      saveState();
      document.getElementById("sidebar").classList.remove("open");
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    nav.appendChild(btn);
  });
}

// v3.7.3: Rồng Từ Vựng trong từng dạng bài luyện tập (giống Boss Toán/Tiếng Việt)
let ioeBossJustGraded = null;
let ioeBossCache = null;
function renderSectionBoss(section, header) {
  if (!window.HubV2 || typeof window.HubV2.createBossArena !== "function") return;
  let boss = ioeBossCache && ioeBossCache.sectionId === section.id ? ioeBossCache.boss : null;
  if (!boss) {
    boss = window.HubV2.createBossArena({
      bossKey: "boss-dragon", monsterKey: "dragon", bossName: "Rồng Từ Vựng",
      bossSub: "Bấm “Chấm điểm phần này”, đúng từ 80% số câu để hạ gục Rồng!",
      fallbackImg: "assets/v4/monsters/dragon-healthy.png"
    });
    boss.el.id = "section-boss";
    document.getElementById("section-boss")?.remove();
    ioeBossCache = { sectionId: section.id, boss };
  }
  if (header.nextElementSibling !== boss.el) header.after(boss.el);
  const justGraded = ioeBossJustGraded === section.id;
  ioeBossJustGraded = null;
  if (!state.checked[section.id]) { boss.setProgress({ hpPercent: 100 }); return; }
  const qs = getAllQuestions(section);
  const total = qs.length || 1;
  const correct = qs.filter(q => isPracticeGraded(section, q) && isQuestionCorrect(section, q)).length;
  const pct = Math.round(correct * 100 / total);
  const won = correct * 100 >= 80 * total;
  if (won && justGraded) {
    boss.triggerDefeat({
      title: "Đã hạ gục Rồng Từ Vựng!",
      subtitle: `${section.shortTitle}: đúng ${correct}/${qs.length} câu (${pct}%)!`,
      badgeText: "CHIẾN THẮNG BOSS IOE"
    });
  } else {
    boss.setProgress({ hpPercent: won ? 0 : Math.max(10, 100 - pct), damageText: justGraded && correct ? `-${pct} HP!` : "" });
  }
}

function renderSectionHeader(section) {
  const header = document.getElementById("section-header");
  const qs = getAllQuestions(section);
  const isChecked = !!state.checked[section.id];

  header.innerHTML = `
    <div>
      <h2>${section.title}</h2>
      <p>${section.instruction}${isChecked ? ` <strong id="section-score">${practiceScore(section)}</strong>` : ""}</p>
    </div>
    <div class="section-actions">
      <button id="check-section-btn" class="success-btn">✓ Chấm điểm phần này</button>
      <button id="reset-section-btn" class="secondary-btn">↺ Làm lại phần này</button>
    </div>
  `;

  renderSectionBoss(section, header);
  document.getElementById("check-section-btn").addEventListener("click", () => requestPracticeGrade([section]));

  document.getElementById("reset-section-btn").addEventListener("click", () => {
    askConfirm("Làm lại phần này?", "Bài làm đã lưu của phần này sẽ được đặt lại.", () => {
      qs.forEach(q => {
        const key = qKey(section.id, q.id);
        delete state.answers[key];
        delete state.gradedAnswers[key];
      });
      delete state.checked[section.id];
      saveState();
      renderAll();
    }, "Làm lại phần này");
  });
}

function renderSectionFooter(section) {
  const footer = document.getElementById("section-footer");
  const idx = IOE_SECTIONS.findIndex((s) => s.id === section.id);
  const prev = IOE_SECTIONS[idx - 1];
  const next = IOE_SECTIONS[idx + 1];

  footer.innerHTML = `
    <div>
      ${prev ? `<button id="prev-sec-btn" class="secondary-btn">← ${prev.shortTitle}</button>` : ""}
    </div>
    <div style="display:flex; gap:8px; flex-wrap:wrap;">
      <button id="check-section-btn-2" class="success-btn">✓ Chấm điểm phần này</button>
      ${next ? `<button id="next-sec-btn" class="primary-btn">${next.shortTitle} →</button>` : ""}
    </div>
  `;

  if (prev) {
    document.getElementById("prev-sec-btn").addEventListener("click", () => {
      stopIoeAudio();
      state.currentSectionId = prev.id;
      saveState();
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  if (next) {
    document.getElementById("next-sec-btn").addEventListener("click", () => {
      stopIoeAudio();
      state.currentSectionId = next.id;
      saveState();
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  document.getElementById("check-section-btn-2").addEventListener("click", () => requestPracticeGrade([section]));
}

function createFeedbackEl(section, q) {
  if (!isPracticeGraded(section, q)) return null;
  const ok = isQuestionCorrect(section, q);
  const div = document.createElement("div");
  div.className = `answer-feedback ${ok ? "ok" : "bad"}`;
  div.innerHTML = ok
    ? `✅ Chính xác!`
    : `❌ Chưa đúng. Đáp án đúng: <strong>${getCorrectAnswerDisplay(section, q)}</strong>`;
  return div;
}

function createCardShell(section, q, promptHtml) {
  const card = document.createElement("div");
  const isChecked = isPracticeGraded(section, q);
  const ok = isChecked ? isQuestionCorrect(section, q) : null;
  card.className = `q-card ${isChecked ? (ok ? "correct" : "incorrect") : ""}`;
  card._hintMeta = { section, q };

  const top = document.createElement("div");
  top.className = "q-top";
  top.innerHTML = `
    <div class="q-prompt"><span class="q-num">Câu ${q.id}</span>${promptHtml}</div>
    ${state.checked[section.id] ? `<span class="q-status ${isChecked ? (ok ? "ok" : "bad") : ""}">${practiceStatus(section, q)}</span>` : ""}
  `;
  card.appendChild(top);
  return card;
}

function renderMcqOptions(section, q, container, showLetters = true) {
  const key = qKey(section.id, q.id);
  const selected = state.answers[key];
  const isChecked = isPracticeGraded(section, q);
  const letters = ["A", "B", "C", "D"];

  const grid = document.createElement("div");
  grid.className = "options-grid";

  q.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    let cls = "opt-btn";
    if (selected === idx) cls += " selected";
    if (isChecked) {
      if (idx === q.answer) cls += " opt-correct";
      else if (selected === idx && idx !== q.answer) cls += " opt-wrong";
    }
    btn.className = cls;
    btn.innerHTML = `
      ${showLetters ? `<span class="opt-letter">${letters[idx]}</span>` : ""}
      <span>${optText}</span>
    `;
    btn.addEventListener("click", () => {
      savePracticeAnswer(section, q, idx);
      renderAll();
    });
    grid.appendChild(btn);
  });

  container.appendChild(grid);
}

function renderTfOptions(section, q, container) {
  const key = qKey(section.id, q.id);
  const selected = state.answers[key];
  const isChecked = isPracticeGraded(section, q);

  const grid = document.createElement("div");
  grid.className = "options-grid";
  [
    { val: "T", label: "True (Đúng)" },
    { val: "F", label: "False (Sai)" }
  ].forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    let cls = "opt-btn";
    if (selected === item.val) cls += " selected";
    if (isChecked) {
      if (item.val === q.answer) cls += " opt-correct";
      else if (selected === item.val && item.val !== q.answer) cls += " opt-wrong";
    }
    btn.className = cls;
    btn.innerHTML = `<span class="opt-letter">${item.val}</span><span>${item.label}</span>`;
    btn.addEventListener("click", () => {
      savePracticeAnswer(section, q, item.val);
      renderAll();
    });
    grid.appendChild(btn);
  });
  container.appendChild(grid);
}

function speakViaSpeechSynthesis(text, times = 2, rate = 0.92) {
  if (!("speechSynthesis" in window)) {
    showToast("Trình duyệt không hỗ trợ đọc giọng nói. Hãy bấm Xem Transcript để đọc.");
    return;
  }
  let count = 0;
  function speakOnce() {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-GB";
    utter.rate = rate;
    utter.onend = () => {
      count++;
      if (count < times) {
        activeRepeatTimer = setTimeout(speakOnce, 700);
      }
    };
    window.speechSynthesis.speak(utter);
  }
  speakOnce();
}

function speakText(text, times = 2, rate = 0.92, audioSrc = "") {
  stopIoeAudio();
  if (window.PhongAudio && typeof window.PhongAudio.play === "function") {
    window.PhongAudio.play({
      url: audioSrc || "",
      text,
      lang: "en-GB",
      rate,
      times,
      gapMs: 700
    });
    return;
  }
  if (!audioSrc) {
    speakViaSpeechSynthesis(text, times, rate);
    return;
  }
  let count = 0;
  function playOnce() {
    const audio = new Audio(audioSrc);
    audio.playbackRate = rate;
    activeIoeAudio = audio;
    const handleFallback = () => {
      if (activeIoeAudio === audio) {
        activeIoeAudio = null;
        speakViaSpeechSynthesis(text, times - count, rate);
      }
    };
    audio.addEventListener("ended", () => {
      count++;
      if (count < times && activeIoeAudio === audio) {
        activeRepeatTimer = setTimeout(playOnce, 700);
      } else if (activeIoeAudio === audio) {
        activeIoeAudio = null;
      }
    });
    audio.addEventListener("error", handleFallback);
    audio.play().catch(handleFallback);
  }
  playOnce();
}

function openImageModal(src) {
  document.getElementById("modal-img").src = src;
  document.getElementById("image-modal").classList.remove("hidden");
}

function renderQuestions(section) {
  const container = document.getElementById("questions-container");
  container.innerHTML = "";

  if (section.type === "mcq" || section.type === "odd") {
    section.questions.forEach((q) => {
      const prompt = section.type === "odd" ? "Chọn từ khác loại:" : q.prompt;
      const card = createCardShell(section, q, prompt);
      renderMcqOptions(section, q, card, section.type === "mcq");
      const fb = createFeedbackEl(section, q);
      if (fb) card.appendChild(fb);
      container.appendChild(card);
    });
    return;
  }

  if (section.type === "fill") {
    section.questions.forEach((q) => {
      const key = qKey(section.id, q.id);
      const val = state.answers[key] || "";
      const card = createCardShell(section, q, `${q.before} <span class="blank-slot"></span> ${q.after}`);
      const slot = card.querySelector(".blank-slot");
      const input = document.createElement("input");
      input.type = "text";
      input.className = "inline-input";
      input.placeholder = "Nhập 1 từ...";
      input.value = val;
      input.addEventListener("input", (e) => {
        savePracticeAnswer(section, q, e.target.value, card);
        updateStats();
      });
      slot.appendChild(input);
      const fb = createFeedbackEl(section, q);
      if (fb) card.appendChild(fb);
      container.appendChild(card);
    });
    return;
  }

  if (section.type === "image-text") {
    const split = document.createElement("div");
    split.className = "split-image-layout";

    const imgPanel = document.createElement("div");
    imgPanel.className = "sticky-image-panel";
    imgPanel.innerHTML = `
      <img src="${section.image}" alt="${section.title}" />
      <p class="zoom-hint">🔍 Nhấn vào hình để phóng to</p>
    `;
    imgPanel.querySelector("img").addEventListener("click", () => openImageModal(section.image));

    const grid = document.createElement("div");
    grid.className = "compact-grid";

    section.questions.forEach((q) => {
      const key = qKey(section.id, q.id);
      const val = state.answers[key] || "";
      const card = createCardShell(section, q, q.prompt);
      const input = document.createElement("input");
      input.type = "text";
      input.className = "text-answer-input";
      input.style.width = "100%";
      input.placeholder = section.id === 3 ? "Nhập chữ cái thiếu..." : "Nhập từ đúng...";
      input.value = val;
      input.addEventListener("input", (e) => {
        savePracticeAnswer(section, q, e.target.value, card);
        updateStats();
      });
      card.appendChild(input);
      const fb = createFeedbackEl(section, q);
      if (fb) card.appendChild(fb);
      grid.appendChild(card);
    });

    split.appendChild(imgPanel);
    split.appendChild(grid);
    container.appendChild(split);
    return;
  }

  if (section.type === "matching") {
    const layout = document.createElement("div");
    layout.className = "matching-layout";

    const leftCol = document.createElement("div");
    leftCol.className = "compact-grid";

    const defEntries = Object.entries(section.definitions);

    section.questions.forEach((q) => {
      const key = qKey(section.id, q.id);
      const val = state.answers[key] || "";
      const card = createCardShell(section, q, `<strong>${q.word}</strong>`);
      const sel = document.createElement("select");
      sel.className = "match-select";
      sel.innerHTML = `<option value="">-- Chọn định nghĩa (A-T) --</option>` +
        defEntries.map(([letter, text]) =>
          `<option value="${letter}" ${val === letter ? "selected" : ""}>${letter}. ${text}</option>`
        ).join("");
      sel.addEventListener("change", (e) => {
        savePracticeAnswer(section, q, e.target.value, card);
        renderSidebar();
        updateStats();
      });
      card.appendChild(sel);
      const fb = createFeedbackEl(section, q);
      if (fb) card.appendChild(fb);
      leftCol.appendChild(card);
    });

    const rightCol = document.createElement("div");
    rightCol.className = "definitions-panel";
    rightCol.innerHTML = `<h3>Cột B – Định nghĩa</h3>` +
      defEntries.map(([letter, text]) => `<div class="def-item"><strong>${letter}.</strong> ${text}</div>`).join("");

    layout.appendChild(leftCol);
    layout.appendChild(rightCol);
    container.appendChild(layout);
    return;
  }

  if (section.type === "reorder-words") {
    section.questions.forEach((q) => {
      const key = qKey(section.id, q.id);
      const pickedIndices = Array.isArray(state.answers[key]) ? state.answers[key] : [];
      const card = createCardShell(section, q, "Sắp xếp các từ sau thành câu đúng:");

      const dropzone = document.createElement("div");
      dropzone.className = "answer-dropzone";
      if (pickedIndices.length === 0) {
        dropzone.innerHTML = `<span style="color:var(--text-muted);font-size:0.88rem;">Nhấn các từ bên dưới để ghép câu...</span>`;
      } else {
        pickedIndices.forEach((wordIdx, pos) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "word-chip placed";
          chip.textContent = q.words[wordIdx];
          chip.title = "Nhấn để bỏ từ này";
          chip.addEventListener("click", () => {
            const next = [...pickedIndices];
            next.splice(pos, 1);
            savePracticeAnswer(section, q, next);
            renderAll();
          });
          dropzone.appendChild(chip);
        });
      }
      card.appendChild(dropzone);

      const bank = document.createElement("div");
      bank.className = "word-bank";
      q.words.forEach((w, idx) => {
        const chip = document.createElement("button");
        chip.type = "button";
        const isUsed = pickedIndices.includes(idx);
        chip.className = `word-chip ${isUsed ? "used" : ""}`;
        chip.textContent = w;
        chip.addEventListener("click", () => {
          savePracticeAnswer(section, q, [...pickedIndices, idx]);
          renderAll();
        });
        bank.appendChild(chip);
      });

      if (pickedIndices.length > 0) {
        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "mini-btn";
        clearBtn.textContent = "↺ Xếp lại";
        clearBtn.addEventListener("click", () => {
          savePracticeAnswer(section, q, []);
          renderAll();
        });
        bank.appendChild(clearBtn);
      }

      card.appendChild(bank);
      const fb = createFeedbackEl(section, q);
      if (fb) card.appendChild(fb);
      container.appendChild(card);
    });
    return;
  }

  if (section.type === "mistake") {
    section.questions.forEach((q) => {
      const key = qKey(section.id, q.id);
      const val = state.answers[key] || "";
      const card = createCardShell(section, q, q.sentence);
      const row = document.createElement("div");
      row.className = "mistake-row";
      row.innerHTML = `<span style="font-size:0.9rem;color:var(--text-muted)">Sửa thành:</span>`;
      const input = document.createElement("input");
      input.type = "text";
      input.className = "text-answer-input";
      input.placeholder = "VD: has (hoặc have -> has)";
      input.value = val;
      input.addEventListener("input", (e) => {
        savePracticeAnswer(section, q, e.target.value, card);
        updateStats();
      });
      row.appendChild(input);
      card.appendChild(row);
      const fb = createFeedbackEl(section, q);
      if (fb) card.appendChild(fb);
      container.appendChild(card);
    });
    return;
  }

  if (section.type === "reorder-dialogue") {
    section.questions.forEach((q) => {
      const key = qKey(section.id, q.id);
      // Chưa bấm ▲/▼ thì chưa tính là đã làm câu này
      const order = Array.isArray(state.answers[key]) ? state.answers[key] : [0, 1, 2, 3];
      const card = createCardShell(section, q, "Sắp xếp thứ tự hội thoại (1 → 4):");
      const list = document.createElement("div");
      list.className = "dialogue-lines";

      order.forEach((lineIdx, pos) => {
        const item = document.createElement("div");
        item.className = "dialogue-line-card";
        item.innerHTML = `
          <span class="order-num-badge">${pos + 1}</span>
          <span class="line-text">${q.lines[lineIdx]}</span>
          <div class="order-controls">
            <button type="button" class="mini-btn up-btn" ${pos === 0 ? "disabled" : ""}>▲</button>
            <button type="button" class="mini-btn down-btn" ${pos === order.length - 1 ? "disabled" : ""}>▼</button>
          </div>
        `;
        item.querySelector(".up-btn").addEventListener("click", () => {
          if (pos === 0) return;
          const next = [...order];
          [next[pos - 1], next[pos]] = [next[pos], next[pos - 1]];
          savePracticeAnswer(section, q, next);
          renderAll();
        });
        item.querySelector(".down-btn").addEventListener("click", () => {
          if (pos === order.length - 1) return;
          const next = [...order];
          [next[pos + 1], next[pos]] = [next[pos], next[pos + 1]];
          savePracticeAnswer(section, q, next);
          renderAll();
        });
        list.appendChild(item);
      });

      card.appendChild(list);
      const fb = createFeedbackEl(section, q);
      if (fb) card.appendChild(fb);
      container.appendChild(card);
    });
    return;
  }

  if (section.type === "grouped-mcq" || section.type === "grouped-tf") {
    section.groups.forEach((group) => {
      const gBlock = document.createElement("div");
      gBlock.className = "group-block";

      const gHeader = document.createElement("div");
      gHeader.className = "group-block-header";
      gHeader.innerHTML = `<h3>${group.title}</h3>`;

      if (group.image) {
        const img = document.createElement("img");
        img.src = group.image;
        img.alt = group.title;
        img.className = "scene-img";
        img.addEventListener("click", () => openImageModal(group.image));
        gHeader.appendChild(img);
      }

      if (group.passage) {
        const pBox = document.createElement("div");
        pBox.className = "passage-box";
        pBox.textContent = group.passage;
        gHeader.appendChild(pBox);
      }

      gBlock.appendChild(gHeader);

      group.questions.forEach((q) => {
        const card = createCardShell(section, q, q.prompt);
        if (section.type === "grouped-mcq") {
          renderMcqOptions(section, q, card, true);
        } else {
          renderTfOptions(section, q, card);
        }
        const fb = createFeedbackEl(section, q);
        if (fb) card.appendChild(fb);
        gBlock.appendChild(card);
      });

      container.appendChild(gBlock);
    });
    return;
  }

  if (section.type === "listening") {
    section.questions.forEach((q) => {
      const key = qKey(section.id, q.id);
      const card = createCardShell(section, q, `<span style="color:var(--text-muted);font-size:0.85rem;">[${q.part}]</span><br/>${q.prompt}`);

      const audioBar = document.createElement("div");
      audioBar.className = "audio-bar";

      const play2x = document.createElement("button");
      play2x.type = "button";
      play2x.className = "audio-btn";
      play2x.textContent = "🔊 Nghe 2 lần";
      play2x.addEventListener("click", () => speakText(q.transcript, 2, 0.92, `assets/audio/ioe/q${q.id}.mp3`));

      const playSlow = document.createElement("button");
      playSlow.type = "button";
      playSlow.className = "audio-btn slow";
      playSlow.textContent = "🐢 Nghe chậm (1 lần)";
      playSlow.addEventListener("click", () => speakText(q.transcript, 1, 0.75, `assets/audio/ioe/q${q.id}.mp3`));

      const toggleTr = document.createElement("button");
      toggleTr.type = "button";
      toggleTr.className = "secondary-btn";
      toggleTr.style.padding = "5px 10px";
      toggleTr.style.fontSize = "0.82rem";
      toggleTr.textContent = state.showTranscripts[q.id] ? "🙈 Ẩn Transcript" : "📝 Xem Transcript";
      toggleTr.addEventListener("click", () => {
        state.showTranscripts[q.id] = !state.showTranscripts[q.id];
        saveState();
        renderAll();
      });

      audioBar.appendChild(play2x);
      audioBar.appendChild(playSlow);
      audioBar.appendChild(toggleTr);
      card.appendChild(audioBar);

      if (state.showTranscripts[q.id]) {
        const tr = document.createElement("div");
        tr.className = "transcript-box";
        tr.innerHTML = `<strong>Transcript:</strong> "${q.transcript}"`;
        card.appendChild(tr);
      }

      if (q.kind === "mcq") {
        renderMcqOptions(section, q, card, true);
      } else if (q.kind === "tf") {
        renderTfOptions(section, q, card);
      } else {
        const val = state.answers[key] || "";
        const input = document.createElement("input");
        input.type = "text";
        input.className = "text-answer-input";
        input.placeholder = "Nhập MỘT từ hoặc số...";
        input.value = val;
        input.addEventListener("input", (e) => {
          savePracticeAnswer(section, q, e.target.value, card);
          updateStats();
        });
        card.appendChild(input);
      }

      const fb = createFeedbackEl(section, q);
      if (fb) card.appendChild(fb);
      container.appendChild(card);
    });
  }
}

function renderSummaryModal() {
  const body = document.getElementById("summary-body");
  let totalQ = 0;
  let totalAns = 0;
  let totalCor = 0;

  const rows = IOE_SECTIONS.map((sec) => {
    const qs = getAllQuestions(sec);
    const ans = qs.filter((q) => isQuestionAnswered(sec, q)).length;
    const cor = qs.filter((q) => isPracticeGraded(sec, q) && isQuestionCorrect(sec, q)).length;
    totalQ += qs.length;
    totalAns += ans;
    totalCor += cor;
    const pct = Math.round((cor / qs.length) * 100);
    return `
      <tr>
        <td>${sec.shortTitle}</td>
        <td>${ans} / ${qs.length}</td>
        <td><strong>${cor} / ${qs.length}</strong> (${pct}%)</td>
        <td>${state.checked[sec.id] ? "✅ Đã chấm" : "⏳ Chưa chấm"}</td>
      </tr>
    `;
  }).join("");

  const totalPct = Math.round((totalCor / totalQ) * 100);
  body.innerHTML = `
    <p><strong>Học sinh:</strong> ${state.studentName || "(Chưa nhập)"} &nbsp;|&nbsp; <strong>Lớp:</strong> ${state.studentClass || "(Chưa nhập)"} &nbsp;|&nbsp; <strong>Thời gian:</strong> ${formatTime(state.timerSeconds)}</p>
    <p style="font-size:1.1rem;">Tổng điểm hiện tại: <strong style="color:var(--primary)">${totalCor} / ${totalQ} câu đúng (${totalPct}%)</strong> (Đã làm ${totalAns}/${totalQ} câu)</p>
    <div style="margin-bottom:12px;display:flex;flex-wrap:wrap;gap:8px;">
      <button id="check-all-btn" class="success-btn">✓ Chấm điểm tất cả 16 dạng ngay</button>
      <button id="summary-parent-report-btn" class="secondary-btn" type="button">📊 Báo cáo cho Bố Mẹ (3 môn)</button>
      <button id="summary-srs-btn" class="secondary-btn" type="button">📒 Mở Sổ lỗi sai</button>
    </div>
    <table class="summary-table">
      <thead>
        <tr>
          <th>Dạng bài</th>
          <th>Đã làm</th>
          <th>Số câu đúng</th>
          <th>Trạng thái</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;

  document.getElementById("check-all-btn").addEventListener("click", () => {
    requestPracticeGrade(IOE_SECTIONS, () => {
      renderAll();
      renderSummaryModal();
    });
  });
  document.getElementById("summary-parent-report-btn")?.addEventListener("click", () => {
    document.getElementById("summary-modal").classList.add("hidden");
    window.Mastery?.openParentReportModal();
  });
  document.getElementById("summary-srs-btn")?.addEventListener("click", () => {
    document.getElementById("summary-modal").classList.add("hidden");
    window.Mastery?.openMistakeBookModal({ filter: "due" });
  });
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function syncTimerUI() {
  document.getElementById("timer-display").textContent = formatTime(state.timerSeconds);
  document.getElementById("timer-toggle-btn").textContent = state.timerRunning ? "⏸" : "▶";
}

function startTimerLoop() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (state.timerRunning) {
      state.timerSeconds++;
      syncTimerUI();
      if (state.timerSeconds % 5 === 0) saveState();
    }
  }, 1000);
}

function syncPrintHeader(section) {
  const host = document.getElementById("print-paper-header");
  if (!host) return;
  const secTitle = section ? section.title : "Luyện Thi IOE Tiếng Anh Lớp 3";
  host.innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "print-grid";

  const left = document.createElement("div");
  const l1 = document.createElement("div"); l1.textContent = "TRƯỜNG TIỂU HỌC: ........................................";
  const l2 = document.createElement("div"); l2.textContent = `Họ và tên: ${(state.studentName || "").trim() || "............................................"}`;
  const l3 = document.createElement("div"); l3.textContent = `Lớp: ${(state.studentClass || "").trim() || "3....."}`;
  left.append(l1, l2, l3);

  const right = document.createElement("div");
  right.style.textAlign = "center";
  const r1 = document.createElement("div"); r1.style.fontWeight = "800"; r1.textContent = "BÀI LUYỆN THI IOE TIẾNG ANH LỚP 3";
  const r2 = document.createElement("div"); r2.style.fontWeight = "700"; r2.textContent = secTitle;
  const r3 = document.createElement("div"); r3.textContent = `Thời gian làm: ${formatTime(state.timerSeconds)}`;
  right.append(r1, r2, r3);
  grid.append(left, right);

  const scoreRow = document.createElement("div");
  scoreRow.className = "print-score-row";
  const sb = document.createElement("div"); sb.className = "print-score-box"; sb.textContent = "Điểm:";
  const cmt = document.createElement("div"); cmt.textContent = "Lời nhận xét của giáo viên / phụ huynh:";
  scoreRow.append(sb, cmt);
  host.append(grid, scoreRow);
}

function exportJsonBackup() {
  if (window.Mastery && typeof window.Mastery.exportUnifiedBackup === "function") {
    window.Mastery.exportUnifiedBackup();
    return;
  }
  window.HubV2?.exportAllBackup();
}

function handleImportFile(file) {
  if (!file) return;
  if (window.Mastery && typeof window.Mastery.importUnifiedBackup === "function") {
    window.Mastery.importUnifiedBackup(file);
    return;
  }
  window.HubV2?.importAllBackup(file);
}

function renderAll() {
  if (activeViewMode !== "mock-exam") pauseMockClock();
  if (activeViewMode !== "section") document.getElementById("section-boss")?.remove();
  updateIoeParentBtn();
  renderSidebar();
  if (activeViewMode === "quick-review") {
    syncPrintHeader({ title: "Ôn 5 phút", shortTitle: "Ôn 5 phút", questions: [] });
    renderQuickReview();
    syncIoeParentBanner();
    updateStats();
    return;
  }
  if (activeViewMode === "wrong-hunter") {
    const huntSec = { title: "🔥 Săn lại câu sai", shortTitle: "Săn câu sai", questions: [] };
    syncPrintHeader(huntSec);
    renderWrongHunterView();
    syncIoeParentBanner();
    updateStats();
    return;
  }
  if (activeViewMode === "mock-lobby" || activeViewMode === "mock-exam") {
    const mockSec = { title: "⏱️ Thi thử 30 phút IOE", shortTitle: "Thi thử", questions: [] };
    syncPrintHeader(mockSec);
    if (activeViewMode === "mock-lobby") renderMockLobby();
    else renderMockExamView();
    syncIoeParentBanner();
    updateStats();
    return;
  }
  const section = IOE_SECTIONS.find((s) => s.id === state.currentSectionId) || IOE_SECTIONS[0];
  syncPrintHeader(section);
  renderSectionHeader(section);
  renderQuestions(section);
  document.querySelectorAll("#questions-container .q-card").forEach((card) => {
    if (card._hintMeta) {
      attachIoeHintUI(card._hintMeta.section, card._hintMeta.q, card);
      attachIoeParentGuideUI(card._hintMeta.section, findGroupForQuestion(card._hintMeta.section, card._hintMeta.q), card._hintMeta.q, card);
    }
  });
  syncIoeParentBanner();
  renderSectionFooter(section);
  updateStats();
}

function init() {
  loadState();
  if (window.Mastery && typeof window.Mastery.syncLegacyWrongKeys === "function" && Array.isArray(state.wrongKeys) && state.wrongKeys.length) {
    window.Mastery.syncLegacyWrongKeys(state.wrongKeys, (k) => {
      const found = findQuestionByKey(k);
      if (!found) return null;
      return buildEnSrsPayload(found.section, found.group, found.q, state.answers[k], null);
    });
  }
  if (window.HubV2) {
    window.HubV2.mountNavBar("ioe", { mode: "ribbon", target: document.body });
    const hs = window.HubV2.getState();
    if (!state.studentName && hs.studentName) state.studentName = hs.studentName;
    if (!state.studentClass && hs.studentClass) state.studentClass = hs.studentClass;
  }

  const nameInput = document.getElementById("student-name");
  const classInput = document.getElementById("student-class");
  nameInput.value = state.studentName || "";
  classInput.value = state.studentClass || "";

  nameInput.addEventListener("input", (e) => {
    state.studentName = e.target.value;
    if (window.HubV2) window.HubV2.syncProfile(state.studentName, state.studentClass);
    syncPrintHeader(IOE_SECTIONS.find((s) => s.id === state.currentSectionId));
    saveState();
  });
  classInput.addEventListener("input", (e) => {
    state.studentClass = e.target.value;
    if (window.HubV2) window.HubV2.syncProfile(state.studentName, state.studentClass);
    syncPrintHeader(IOE_SECTIONS.find((s) => s.id === state.currentSectionId));
    saveState();
  });

  mockSession = loadMockDraft();

  document.getElementById("menu-toggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });

  document.getElementById("timer-toggle-btn").addEventListener("click", () => {
    state.timerRunning = !state.timerRunning;
    syncTimerUI();
    saveState();
  });

  document.getElementById("timer-reset-btn").addEventListener("click", () => {
    state.timerRunning = false;
    state.timerSeconds = 0;
    syncTimerUI();
    saveState();
  });

  document.getElementById("reset-all-btn").addEventListener("click", () => {
    const totalAnswered = IOE_SECTIONS.reduce(
      (sum, sec) => sum + getAllQuestions(sec).filter((q) => isQuestionAnswered(sec, q)).length,
      0
    );
    const totalQ = IOE_SECTIONS.reduce((sum, sec) => sum + getAllQuestions(sec).length, 0);
    askConfirm(
      "Xóa toàn bộ bài làm IOE?",
      totalAnswered > 0
        ? `Hiện con đã trả lời ${totalAnswered} / ${totalQ} câu. Thao tác này sẽ xóa sạch bài làm cả 16 dạng để làm lại từ đầu.`
        : `Đặt lại trạng thái và đồng hồ cho bộ ${totalQ} câu IOE?`,
      () => {
        stopIoeAudio();
        state.answers = {};
        state.checked = {};
        state.gradedAnswers = {};
        state.wrongKeys = [];
        wrongHunterChecked = {};
        quickReview = null;
        state.timerSeconds = 0;
        state.timerRunning = false;
        saveState();
        syncTimerUI();
        renderAll();
        showToast("🗑️ Đã xóa toàn bộ bài làm IOE.");
      }
    );
  });

  const utilsToggle = document.getElementById("utils-toggle-btn");
  const utilsMenu = document.getElementById("utils-dropdown");
  utilsToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = utilsMenu.hidden;
    utilsMenu.hidden = !willOpen;
    utilsToggle.setAttribute("aria-expanded", String(willOpen));
  });
  document.addEventListener("click", () => {
    if (!utilsMenu.hidden) {
      utilsMenu.hidden = true;
      utilsToggle.setAttribute("aria-expanded", "false");
    }
  });

  document.getElementById("report-menu-btn")?.addEventListener("click", () => {
    utilsMenu.hidden = true;
    window.Mastery?.openParentReportModal();
  });
  document.getElementById("srs-menu-btn")?.addEventListener("click", () => {
    utilsMenu.hidden = true;
    window.Mastery?.openMistakeBookModal({ filter: "due" });
  });
  document.getElementById("print-btn").addEventListener("click", () => {
    utilsMenu.hidden = true;
    syncPrintHeader(IOE_SECTIONS.find((s) => s.id === state.currentSectionId));
    window.print();
  });
  document.getElementById("export-json-btn").addEventListener("click", () => {
    utilsMenu.hidden = true;
    exportJsonBackup();
  });
  document.getElementById("import-json-btn").addEventListener("click", () => {
    utilsMenu.hidden = true;
    document.getElementById("import-json-input").click();
  });
  document.getElementById("import-json-input").addEventListener("change", (e) => {
    handleImportFile(e.target.files?.[0]);
    e.target.value = "";
  });
  document.getElementById("transfer-code-btn")?.addEventListener("click", () => {
    utilsMenu.hidden = true;
    window.Mastery?.openTransferModal();
  });

  document.getElementById("confirm-ok-btn").addEventListener("click", () => {
    const cb = pendingConfirmCb;
    closeConfirm();
    if (cb) cb();
  });
  document.getElementById("confirm-cancel-btn").addEventListener("click", closeConfirm);
  document.getElementById("confirm-backdrop").addEventListener("click", closeConfirm);

  document.getElementById("summary-btn").addEventListener("click", () => {
    renderSummaryModal();
    document.getElementById("summary-modal").classList.remove("hidden");
  });

  const parentBtn = document.getElementById("parent-mode-btn");
  if (parentBtn) {
    parentBtn.addEventListener("click", () => {
      if (window.HubV2 && typeof window.HubV2.toggleParentModeWithGate === "function") {
        window.HubV2.toggleParentModeWithGate();
      }
    });
  }
  window.addEventListener("hub:parent-mode-changed", () => {
    if (!isParentModeOn()) parentExpandAll = false;
    renderAll();
  });
  updateIoeParentBtn();

  document.getElementById("close-summary-modal").addEventListener("click", () => {
    document.getElementById("summary-modal").classList.add("hidden");
  });
  document.querySelector("#summary-modal .modal-backdrop").addEventListener("click", () => {
    document.getElementById("summary-modal").classList.add("hidden");
  });

  document.getElementById("close-image-modal").addEventListener("click", () => {
    document.getElementById("image-modal").classList.add("hidden");
  });
  document.querySelector("#image-modal .modal-backdrop").addEventListener("click", () => {
    document.getElementById("image-modal").classList.add("hidden");
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopIoeAudio();
      pauseMockClock();
    } else if (activeViewMode === "mock-exam") startMockClock();
  });
  window.addEventListener("pagehide", pauseMockClock);
  window.addEventListener("storage", event => {
    if (event.key !== MOCK_DRAFT_KEY || mockSession?.submitted) return;
    const previousId = mockSession?.id;
    const wasExam = activeViewMode === "mock-exam";
    if (wasExam) pauseMockClock();
    mockSession = loadMockDraft();
    if (wasExam) {
      activeViewMode = "mock-lobby";
      closeConfirm();
      showToast("Bài thi thử đã thay đổi ở tab khác.");
    }
    if (wasExam || (activeViewMode === "mock-lobby" && previousId !== mockSession?.id)) renderAll();
  });
  window.addEventListener("pageshow", () => {
    if (activeViewMode === "mock-exam") startMockClock();
  });
  window.addEventListener("beforeunload", stopIoeAudio);

  syncTimerUI();
  startTimerLoop();
  applyIoeDuelFromHash();
  window.addEventListener("hashchange", () => {
    if (applyIoeDuelFromHash()) renderAll();
  });
  renderAll();
}

function findQuestionByKey(key) {
  const [secStr, ...rest] = String(key || "").split("-");
  const secId = Number(secStr);
  const qId = rest.join("-");
  const section = IOE_SECTIONS.find((s) => s.id === secId);
  if (!section) return null;
  if (section.questions) {
    const q = section.questions.find((item) => String(item.id) === qId);
    if (q) return { section, group: null, q, key };
  }
  if (section.groups) {
    for (const g of section.groups) {
      const q = g.questions.find((item) => String(item.id) === qId);
      if (q) return { section, group: g, q, key };
    }
  }
  return null;
}

function extractWeakWordCandidates(section, q) {
  const out = [];
  if (section.type === "mcq" || section.type === "odd" || section.type === "grouped-mcq") {
    const opt = String(q.options?.[q.answer] || "").trim();
    if (opt && opt.length <= 28 && /[a-zA-Z]{2,}/.test(opt)) out.push(opt);
  } else if (section.type === "fill" || section.type === "image-text") {
    const ans = String(q.answers?.[0] || "").trim();
    if (ans && ans.length <= 24 && /[a-zA-Z]{2,}/.test(ans)) out.push(ans);
  } else if (section.type === "matching") {
    const w = String(q.word || "").trim();
    if (w && w.length <= 24 && /[a-zA-Z]{2,}/.test(w)) out.push(w);
  } else if (section.type === "mistake") {
    const fix = String(q.fix || "").trim();
    if (fix && fix.length <= 24 && /[a-zA-Z]{2,}/.test(fix)) out.push(fix);
  } else if (section.type === "listening") {
    if (q.kind === "mcq") {
      const opt = String(q.options?.[q.answer] || "").trim();
      if (opt && opt.length <= 28 && /[a-zA-Z]{2,}/.test(opt)) out.push(opt);
    } else if (q.kind === "text" && q.answers?.[0]) {
      const ans = String(q.answers[0] || "").trim();
      if (ans && ans.length <= 24 && /[a-zA-Z]{2,}/.test(ans)) out.push(ans);
    }
  }
  return out;
}

function getEliminatedOptionIndices(section, q, key) {
  const opts = q && q.options;
  if (!Array.isArray(opts) || opts.length < 3 || typeof q.answer !== "number") return [];
  const wrongIndices = [];
  for (let i = 0; i < opts.length; i++) {
    if (i !== q.answer) wrongIndices.push(i);
  }
  // Deterministic selection based on key hash so re-renders keep exact same 2 eliminated choices
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = ((hash * 31) + key.charCodeAt(i)) | 0;
  const start = Math.abs(hash) % wrongIndices.length;
  const count = opts.length >= 4 ? 2 : 1;
  const out = [];
  for (let c = 0; c < count; c++) {
    out.push(wrongIndices[(start + c) % wrongIndices.length]);
  }
  return out;
}

function buildIoeHintText(section, q) {
  if (section.type === "mcq" || section.type === "odd" || section.type === "grouped-mcq" || (section.type === "listening" && q.kind === "mcq")) {
    return "🎯 Đã kích hoạt trợ giúp 50/50: gạch bỏ 2 đáp án sai để bé dễ chọn hơn!";
  }
  if (section.type === "fill" || section.type === "image-text" || section.type === "mistake" || section.type === "listening") {
    const ans = String((q.answers && q.answers[0]) || "").trim();
    if (ans) {
      const words = ans.split(/\s+/).length;
      return `💡 Gợi ý: Chữ cái đầu là "${ans[0].toUpperCase()}..." · Gồm ${words} từ (${ans.length} ký tự).`;
    }
  }
  if (section.type === "reorder-words") {
    const firstWord = String(q.answer || "").trim().split(/\s+/)[0] || "";
    return `💡 Gợi ý: Câu bắt đầu bằng từ "${firstWord}" (${q.words.length} thẻ từ).`;
  }
  if (section.type === "reorder-dialogue" && Array.isArray(q.answerOrder) && q.lines) {
    return `💡 Gợi ý: Câu mở đầu (số 1) là "${q.lines[q.answerOrder[0]]}".`;
  }
  if (section.type === "matching" && section.definitions) {
    const def = String(section.definitions[q.answer] || "");
    return `💡 Gợi ý nghĩa: "...${def.slice(0, Math.min(28, def.length))}..."`;
  }
  return "💡 Gợi ý: Đọc kỹ từ khóa trong câu hỏi và đối chiếu với ngữ cảnh/đoạn văn nhé!";
}

function applyEliminatedVisuals(card, section, q, key) {
  const elim = getEliminatedOptionIndices(section, q, key);
  if (!elim.length) return;
  const btns = card.querySelectorAll(".options-grid .opt-btn");
  elim.forEach((idx) => {
    const b = btns[idx];
    if (b) {
      b.classList.add("eliminated");
      b.disabled = true;
    }
  });
}

function attachIoeHintUI(section, q, card) {
  if (!window.HubV2 || card.querySelector(".hub-v3-learn-bar")) return;
  const key = qKey(section.id, q.id);
  const hintId = "ioe:" + key;
  const unlocked = window.HubV2.isHintUnlocked(hintId);

  const bar = document.createElement("div");
  bar.className = "hub-v3-learn-bar";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "hub-v3-hint-btn";
  btn.textContent = unlocked ? "💡 Gợi ý (Đã mở)" : "💡 Gợi ý (-5 Xu)";

  const box = document.createElement("div");
  box.className = "hub-v3-hint-box";
  box.textContent = buildIoeHintText(section, q);
  box.hidden = !unlocked;

  if (unlocked) {
    applyEliminatedVisuals(card, section, q, key);
  }

  btn.addEventListener("click", () => {
    const res = window.HubV2.unlockHint(hintId, 5);
    if (!res.ok) return;
    btn.textContent = "💡 Gợi ý (Đã mở)";
    box.hidden = false;
    applyEliminatedVisuals(card, section, q, key);
  });

  bar.appendChild(btn);
  const fb = card.querySelector(".answer-feedback");
  if (fb) {
    fb.before(bar, box);
  } else {
    card.append(bar, box);
  }
}

function attachIoeParentGuideUI(section, group, q, card, optionOrder) {
  if (!isParentModeOn() || card.querySelector(".hub-parent-guide-card")) return;
  const guide = typeof window.getIoeParentGuide === "function"
    ? window.getIoeParentGuide(section, group, q, (sec, qq) => getCorrectAnswerDisplay(sec, qq, optionOrder))
    : {
        answerText: getCorrectAnswerDisplay(section, q, optionOrder),
        why: "Đối chiếu kỹ từ khóa và ngữ pháp trong câu.",
        teachTip: "Bố mẹ cho con đọc lại câu và dịch nghĩa các từ khóa."
      };

  const wrap = document.createElement("div");
  wrap.className = "hub-parent-guide-card";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "hub-parent-guide-btn";
  btn.textContent = parentExpandAll ? "🔼 Thu gọn giải thích" : "👨‍👩‍👧 Xem giải thích cho bố mẹ";

  const box = document.createElement("div");
  box.className = "hub-parent-guide-box";
  box.hidden = !parentExpandAll;

  const makeRow = (labelText, valueText, labelCls = "", valCls = "") => {
    const r = document.createElement("div");
    r.className = "hub-parent-row";
    const lbl = document.createElement("div");
    lbl.className = "hub-parent-label" + (labelCls ? " " + labelCls : "");
    lbl.textContent = labelText;
    const val = document.createElement("div");
    val.className = "hub-parent-val" + (valCls ? " " + valCls : "");
    val.textContent = valueText;
    r.append(lbl, val);
    return r;
  };

  box.append(
    makeRow("✅ Đáp án đúng:", guide.answerText, "", "ans"),
    makeRow("📘 Giải thích chi tiết:", guide.why),
    makeRow("🗣️ Cách bố mẹ giảng cho con:", guide.teachTip, "teach")
  );

  btn.addEventListener("click", () => {
    box.hidden = !box.hidden;
    btn.textContent = box.hidden ? "👨‍👩‍👧 Xem giải thích cho bố mẹ" : "🔼 Thu gọn giải thích";
  });

  wrap.append(btn, box);
  card.appendChild(wrap);
}

function formatEnPromptForSrs(sec, group, q) {
  if (!sec || !q) return "";
  if (sec.type === "odd") return `Chọn từ khác loại: ${(q.options || []).join(", ")}`;
  if (sec.type === "fill") return `${q.before || ""} ___ ${q.after || ""}`.trim();
  if (sec.type === "matching") return `Tìm nghĩa tiếng Việt của từ: ${q.word || ""}`;
  if (sec.type === "reorder-words") return `Sắp xếp từ thành câu: ${(q.words || []).join(" / ")}`;
  if (sec.type === "mistake") return `Tìm và sửa lỗi sai: ${q.sentence || ""}`;
  if (sec.type === "reorder-dialogue") return `Sắp xếp hội thoại: ${(q.lines || []).join(" / ")}`;
  const gPrefix = group && group.title ? `[${group.title}] ` : "";
  return gPrefix + String(q.prompt || "");
}

function formatEnUserAnsForSrs(sec, q, rawVal) {
  if (rawVal === undefined || rawVal === null || rawVal === "") return "(Từ mục Săn lại câu sai)";
  if (Array.isArray(rawVal)) {
    if (sec.type === "reorder-words" && q.words) return rawVal.map((i) => q.words[i]).join(" ");
    if (sec.type === "reorder-dialogue" && q.lines) return rawVal.map((i) => q.lines[i]).join(" → ");
    return rawVal.join(", ");
  }
  if (typeof rawVal === "number" && q.options && q.options[rawVal] !== undefined) {
    return q.options[rawVal];
  }
  if (sec.type === "matching" && sec.definitions && sec.definitions[rawVal]) {
    return `${rawVal} (${sec.definitions[rawVal]})`;
  }
  return String(rawVal);
}

function buildEnSrsPayload(sec, group, q, rawUserAns, optionOrder) {
  if (!sec || !q) return null;
  const key = qKey(sec.id, q.id);
  const guide = typeof window.getIoeParentGuide === "function"
    ? window.getIoeParentGuide(sec, group, q, (s, qq) => getCorrectAnswerDisplay(s, qq, optionOrder))
    : null;
  const isMcq = Array.isArray(q.options) && q.options.length > 0 && sec.type !== "matching";
  return {
    id: "en:" + key,
    subject: "en",
    sourceLabel: `${sec.shortTitle} · Câu ${q.id}`,
    skillTag: window.Mastery ? window.Mastery.classifyEnglishSkill(sec, q) : sec.shortTitle,
    prompt: formatEnPromptForSrs(sec, group, q),
    userAnswer: formatEnUserAnsForSrs(sec, q, rawUserAns),
    correctAnswer: getCorrectAnswerDisplay(sec, q, optionOrder),
    explanation: guide ? `${guide.why} ${guide.teachTip}`.trim() : buildIoeHintText(sec, q),
    options: isMcq ? q.options : null,
    kind: isMcq ? "mcq" : "text"
  };
}

function pushEnWrongToSrs(sec, group, q, rawUserAns, optionOrder) {
  if (!window.Mastery) return;
  const entry = buildEnSrsPayload(sec, group, q, rawUserAns, optionOrder);
  if (entry) window.Mastery.recordWrong(entry);
}

function gradeAndSyncSections(sections) {
  let coinsGained = 0;
  let newWrongCount = 0;
  let streak = 0;
  let maxCombo = 0;
  let gradedTotal = 0;
  let gradedCorrect = 0;
  sections.forEach((sec) => {
    state.checked[sec.id] = true;
    const qs = getAllQuestions(sec);
    qs.forEach((q) => {
      const key = qKey(sec.id, q.id);
      if (!isQuestionAnswered(sec, q)) return;
      gradedTotal++;
      state.gradedAnswers[key] = state.answers[key];
      if (isQuestionCorrect(sec, q)) {
        gradedCorrect++;
        streak++;
        if (streak > maxCombo) maxCombo = streak;
        const idx = state.wrongKeys.indexOf(key);
        if (idx !== -1) state.wrongKeys.splice(idx, 1);
        window.Mastery?.recordReviewResult("en:" + key, true);
        if (window.HubV2) {
          const r = window.HubV2.addCoins(2, "Đúng câu IOE", "ioe-q:" + key);
          if (r.added) coinsGained += 2;
          window.HubV2.recordMissionProgress("ioe", 1, "ioe-" + key);
        }
      } else {
        streak = 0;
        if (!state.wrongKeys.includes(key)) {
          state.wrongKeys.push(key);
          newWrongCount++;
        }
        const grp = findGroupForQuestion(sec, q);
        pushEnWrongToSrs(sec, grp, q, state.answers[key], null);
        if (window.HubV2) {
          extractWeakWordCandidates(sec, q).forEach((w) => window.HubV2.addWeakWord(w, "ioe"));
        }
      }
    });
  });
  saveState();
  if (gradedTotal > 0 && window.Mastery) {
    window.Mastery.recordSession({
      subject: "en",
      title: sections.length === 1 ? sections[0].shortTitle : "Chấm toàn bộ IOE Lớp 3",
      correct: gradedCorrect,
      total: gradedTotal
    });
  }
  if (maxCombo >= 3 && window.HubV2) {
    window.HubV2.showCombo(maxCombo);
  }
  if (window.Sfx) {
    if (gradedCorrect > 0) window.Sfx.correct(Math.max(1, maxCombo));
    else if (gradedTotal > 0) window.Sfx.wrong();
  }
  if (gradedTotal >= 5 && window.HubV2 && typeof window.HubV2.showScoreReaction === "function") {
    window.HubV2.showScoreReaction(Number(((gradedCorrect / gradedTotal) * 10).toFixed(1)));
  }
  if (coinsGained > 0) {
    showToast(`🪙 Tuyệt vời! Con nhận thêm +${coinsGained} Xu từ các câu làm đúng!`);
  } else if (newWrongCount > 0) {
    showToast(`🔥 Đã đưa ${newWrongCount} câu chưa đúng vào mục "Săn lại câu sai"!`);
  }
}

function renderStandaloneQuestionCard(item, {
  answerMap, isChecked, onAnswerChange, lockOnChecked, extraFooter,
  showContext = true, allowHints = true, pendingLabel = ""
}) {
  const { section, group, q, optionOrder } = item;
  const key = qKey(section.id, q.id);
  const ok = isChecked ? isQuestionCorrectWithMap(section, q, answerMap) : null;
  const card = document.createElement("div");
  card.className = `q-card ${isChecked ? (ok ? "correct" : "incorrect") : ""}`;

  const secTag = document.createElement("div");
  secTag.className = "q-sec-tag";
  secTag.textContent = section.shortTitle;
  card.appendChild(secTag);

  const rawPrompt = section.type === "odd" ? "Chọn từ khác loại:"
    : section.type === "fill" ? `${q.before} <span class="blank-slot"></span> ${q.after}`
    : section.type === "matching" ? `<strong>${q.word}</strong>`
    : section.type === "reorder-words" ? "Sắp xếp các từ sau thành câu đúng:"
    : section.type === "mistake" ? q.sentence
    : section.type === "reorder-dialogue" ? "Sắp xếp thứ tự hội thoại (1 → 4):"
    : section.type === "listening" ? `<span style="color:var(--text-muted);font-size:0.85rem;">[${q.part}]</span><br/>${q.prompt}`
    : q.prompt;

  const top = document.createElement("div");
  top.className = "q-top";
  top.innerHTML = `
    <div class="q-prompt"><span class="q-num">Câu ${q.id}</span>${rawPrompt}</div>
    ${isChecked ? `<span class="q-status ${ok ? "ok" : "bad"}">${ok ? "✓ Đúng" : "✗ Sai"}</span>` :
      pendingLabel ? `<span class="q-status">${pendingLabel}</span>` : ""}
  `;
  card.appendChild(top);

  // Inline image / passage context for grouped or image-text items
  if (showContext && ((group && (group.image || group.passage)) || section.image)) {
    const ctx = document.createElement("div");
    ctx.className = "mock-context";
    const imgSrc = (group && group.image) || section.image;
    if (imgSrc) {
      const img = document.createElement("img");
      img.src = imgSrc;
      img.alt = section.title;
      img.addEventListener("click", () => openImageModal(imgSrc));
      ctx.appendChild(img);
    }
    if (group && group.passage) {
      const p = document.createElement("p");
      p.style.margin = imgSrc ? "8px 0 0" : "0";
      p.textContent = group.passage;
      ctx.appendChild(p);
    }
    card.appendChild(ctx);
  }

  if (section.type === "listening") {
    const audioBar = document.createElement("div");
    audioBar.className = "audio-bar";
    const play2x = document.createElement("button");
    play2x.type = "button";
    play2x.className = "audio-btn";
    play2x.textContent = "🔊 Nghe 2 lần";
    play2x.addEventListener("click", () => speakText(q.transcript, 2, 0.92, `assets/audio/ioe/q${q.id}.mp3`));
    audioBar.appendChild(play2x);
    card.appendChild(audioBar);
  }

  const val = answerMap[key];
  const letters = ["A", "B", "C", "D"];

  if (section.type === "mcq" || section.type === "odd" || section.type === "grouped-mcq" || (section.type === "listening" && q.kind === "mcq")) {
    const showLetters = section.type !== "odd";
    const grid = document.createElement("div");
    grid.className = "options-grid";
    (optionOrder ?? q.options.map((_, i) => i)).forEach((idx, position) => {
      const optText = q.options[idx];
      const btn = document.createElement("button");
      btn.type = "button";
      let cls = "opt-btn";
      if (val === idx) cls += " selected";
      if (isChecked) {
        if (idx === q.answer) cls += " opt-correct";
        else if (val === idx && idx !== q.answer) cls += " opt-wrong";
      }
      btn.className = cls;
      btn.disabled = Boolean(lockOnChecked && isChecked);
      btn.innerHTML = `${showLetters ? `<span class="opt-letter">${letters[position]}</span>` : ""}<span>${optText}</span>`;
      btn.addEventListener("click", () => {
        answerMap[key] = idx;
        onAnswerChange(true);
      });
      grid.appendChild(btn);
    });
    card.appendChild(grid);
  } else if (section.type === "grouped-tf" || (section.type === "listening" && q.kind === "tf")) {
    const grid = document.createElement("div");
    grid.className = "options-grid";
    [{ v: "T", label: "True (Đúng)" }, { v: "F", label: "False (Sai)" }].forEach((it) => {
      const btn = document.createElement("button");
      btn.type = "button";
      let cls = "opt-btn";
      if (val === it.v) cls += " selected";
      if (isChecked) {
        if (it.v === q.answer) cls += " opt-correct";
        else if (val === it.v && it.v !== q.answer) cls += " opt-wrong";
      }
      btn.className = cls;
      btn.disabled = Boolean(lockOnChecked && isChecked);
      btn.innerHTML = `<span class="opt-letter">${it.v}</span><span>${it.label}</span>`;
      btn.addEventListener("click", () => {
        answerMap[key] = it.v;
        onAnswerChange(true);
      });
      grid.appendChild(btn);
    });
    card.appendChild(grid);
  } else if (section.type === "fill" || section.type === "image-text" || section.type === "mistake" || section.type === "listening") {
    const input = document.createElement("input");
    input.type = "text";
    input.className = section.type === "fill" ? "inline-input" : "text-answer-input";
    if (section.type !== "fill") input.style.width = "100%";
    input.placeholder = section.type === "mistake" ? "VD: has" : "Nhập đáp án...";
    input.value = val || "";
    input.disabled = Boolean(lockOnChecked && isChecked);
    input.addEventListener("input", (e) => {
      answerMap[key] = e.target.value;
      onAnswerChange(false);
    });
    if (section.type === "fill") card.querySelector(".blank-slot").appendChild(input);
    else card.appendChild(input);
  } else if (section.type === "matching") {
    const sel = document.createElement("select");
    sel.className = "match-select";
    sel.disabled = Boolean(lockOnChecked && isChecked);
    const entries = Object.entries(section.definitions || {});
    sel.innerHTML = `<option value="">-- Chọn định nghĩa (A-T) --</option>` +
      entries.map(([l, t]) => `<option value="${l}" ${val === l ? "selected" : ""}>${l}. ${t}</option>`).join("");
    sel.addEventListener("change", (e) => {
      answerMap[key] = e.target.value;
      onAnswerChange(false);
    });
    card.appendChild(sel);
  } else if (section.type === "reorder-words") {
    const picked = Array.isArray(val) ? val : [];
    const dropzone = document.createElement("div");
    dropzone.className = "answer-dropzone";
    if (!picked.length) {
      dropzone.innerHTML = `<span style="color:var(--text-muted);font-size:0.88rem;">Nhấn các từ bên dưới để ghép câu...</span>`;
    } else {
      picked.forEach((wIdx, pos) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "word-chip placed";
        chip.textContent = q.words[wIdx];
        chip.disabled = Boolean(lockOnChecked && isChecked);
        chip.addEventListener("click", () => {
          const nxt = [...picked];
          nxt.splice(pos, 1);
          answerMap[key] = nxt;
          onAnswerChange(true);
        });
        dropzone.appendChild(chip);
      });
    }
    const bank = document.createElement("div");
    bank.className = "word-bank";
    q.words.forEach((w, idx) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `word-chip ${picked.includes(idx) ? "used" : ""}`;
      chip.textContent = w;
      chip.disabled = Boolean(lockOnChecked && isChecked);
      chip.addEventListener("click", () => {
        answerMap[key] = [...picked, idx];
        onAnswerChange(true);
      });
      bank.appendChild(chip);
    });
    card.append(dropzone, bank);
  } else if (section.type === "reorder-dialogue") {
    const order = Array.isArray(val) ? val : [0, 1, 2, 3];
    const list = document.createElement("div");
    list.className = "dialogue-lines";
    order.forEach((lineIdx, pos) => {
      const row = document.createElement("div");
      row.className = "dialogue-line-card";
      row.innerHTML = `<span class="order-num-badge">${pos + 1}</span><span class="line-text">${q.lines[lineIdx]}</span>
        <div class="order-controls">
          <button type="button" class="mini-btn up-btn" ${pos === 0 || (lockOnChecked && isChecked) ? "disabled" : ""}>▲</button>
          <button type="button" class="mini-btn down-btn" ${pos === order.length - 1 || (lockOnChecked && isChecked) ? "disabled" : ""}>▼</button>
        </div>`;
      row.querySelector(".up-btn").addEventListener("click", () => {
        const nxt = [...order];
        [nxt[pos - 1], nxt[pos]] = [nxt[pos], nxt[pos - 1]];
        answerMap[key] = nxt;
        onAnswerChange(true);
      });
      row.querySelector(".down-btn").addEventListener("click", () => {
        const nxt = [...order];
        [nxt[pos + 1], nxt[pos]] = [nxt[pos], nxt[pos + 1]];
        answerMap[key] = nxt;
        onAnswerChange(true);
      });
      list.appendChild(row);
    });
    card.appendChild(list);
  }

  if (isChecked) {
    const fb = document.createElement("div");
    fb.className = `answer-feedback ${ok ? "ok" : "bad"}`;
    fb.innerHTML = ok
      ? "✅ Chính xác!"
      : `❌ Chưa đúng. Đáp án đúng: <strong>${getCorrectAnswerDisplay(section, q, optionOrder)}</strong>`;
    card.appendChild(fb);
  }

  if (typeof extraFooter === "function") {
    const ef = extraFooter();
    if (ef) card.appendChild(ef);
  }
  if (allowHints) attachIoeHintUI(section, q, card);
  attachIoeParentGuideUI(section, item.group || null, q, card, optionOrder);
  return card;
}

function checkWrongHunterKeys(keysToTest) {
  let fixed = 0;
  let coins = 0;
  keysToTest.forEach((k) => {
    const found = findQuestionByKey(k);
    if (!found) return;
    wrongHunterChecked[k] = true;
    if (isQuestionCorrect(found.section, found.q)) {
      const idx = state.wrongKeys.indexOf(k);
      if (idx !== -1) state.wrongKeys.splice(idx, 1);
      fixed++;
      if (window.HubV2) {
        const r = window.HubV2.addCoins(2, "Sửa đúng câu IOE", "ioe-q:" + k);
        coins += r.added;
      }
    }
  });
  saveState();
  renderAll();
  if (fixed > 0) {
    showToast(`🎉 Con đã sửa đúng ${fixed} câu! ${coins > 0 ? `+${coins} 🪙` : ""}`);
  } else {
    showToast("Vẫn còn chỗ chưa đúng — con xem gợi ý đáp án và thử lại nhé!");
  }
}

function renderWrongHunterView() {
  const header = document.getElementById("section-header");
  const container = document.getElementById("questions-container");
  const footer = document.getElementById("section-footer");

  header.innerHTML = `
    <div>
      <h2>🔥 Săn lại câu sai (${state.wrongKeys.length} câu)</h2>
      <p>Sửa lại những câu đã làm nhầm ở 16 dạng bài. Làm đúng lại câu nào, câu đó tự gạch khỏi danh sách!</p>
    </div>
    <div class="section-actions">
      <button id="hunt-quick-review-btn" class="secondary-btn">Ôn 5 phút</button>
      <button id="hunt-check-all-btn" class="success-btn" ${state.wrongKeys.length ? "" : "disabled"}>✓ Kiểm tra lại tất cả</button>
    </div>
  `;
  document.getElementById("hunt-quick-review-btn").addEventListener("click", openQuickReview);
  document.getElementById("hunt-check-all-btn").addEventListener("click", () => {
    checkWrongHunterKeys([...state.wrongKeys]);
  });

  container.innerHTML = "";
  if (!state.wrongKeys.length) {
    const empty = document.createElement("div");
    empty.className = "hunt-empty-card";
    empty.innerHTML = `
      <h3 style="margin:0;color:#15803D;">🌟 Tuyệt vời! Không còn câu sai nào để săn lại!</h3>
      <p style="margin:0;color:var(--text-muted);">Khi bé làm bài và bấm Chấm điểm ở bất kỳ dạng nào, các câu làm sai sẽ tự động xuất hiện tại đây.</p>
    `;
    container.appendChild(empty);
  } else {
    state.wrongKeys.forEach((key) => {
      const item = findQuestionByKey(key);
      if (!item) return;
      const card = renderStandaloneQuestionCard(item, {
        answerMap: state.answers,
        isChecked: !!wrongHunterChecked[key],
        lockOnChecked: false,
        onAnswerChange: (shouldReRender) => {
          wrongHunterChecked[key] = false;
          saveState();
          updateStats();
          if (shouldReRender) renderAll();
        },
        extraFooter: () => {
          const bar = document.createElement("div");
          bar.className = "hunt-card-actions";
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "primary-btn";
          btn.textContent = "✓ Kiểm tra câu này";
          btn.addEventListener("click", () => checkWrongHunterKeys([key]));
          bar.appendChild(btn);
          return bar;
        }
      });
      container.appendChild(card);
    });
  }

  footer.innerHTML = `<div></div><button id="hunt-back-btn" class="secondary-btn">← Quay lại phần luyện tập</button>`;
  document.getElementById("hunt-back-btn").addEventListener("click", () => {
    activeViewMode = "section";
    renderAll();
  });
}

const quickReviewReasons = [
  "My cousin chỉ một người. Với thói quen mỗi ngày, dùng has breakfast.",
  "Five là số nhiều. Dictionary đổi y thành ies để thành dictionaries.",
  "Câu sau They are cần đại từ sở hữu đứng một mình. Mine nghĩa là của tôi.",
  "But nối hai ý trái nhau. Sau can’t dùng động từ nguyên mẫu ride.",
  "Between dùng khi vật ở giữa hai nơi được nêu tên.",
  "Cloudy and cool tả thời tiết. Câu hỏi phù hợp là What is the weather like?",
  "Now báo việc đang diễn ra. Sam and Ben là hai người nên dùng are making.",
  "Orange bắt đầu bằng âm nguyên âm nên dùng an.",
  "Noisy nghĩa là ồn ào. Từ trái nghĩa là quiet, tức yên tĩnh.",
  "Begin và start đều nghĩa là bắt đầu.",
  "Milk không đếm trực tiếp từng đơn vị nên hỏi How much.",
  "Dùng on trước một ngày cụ thể trong tháng.",
  "The children là số nhiều nên dùng brush thay vì brushes.",
  "Yes, please là cách lịch sự để nhận lời mời uống nước.",
  "Vet là bác sĩ thú y, người chăm sóc động vật bị ốm.",
  "Doesn’t đi với he. Động từ theo sau giữ nguyên là like.",
  "Mia có hai anh trai. Youngest nói về người nhỏ tuổi nhất trong cả nhóm.",
  "8:15 là 15 phút sau 8 giờ. A quarter past eight diễn đạt đúng giờ đó.",
  "Từ cần điền bổ nghĩa cho speak. Quietly nghĩa là nói khẽ.",
  "Ngày sau Thursday là Friday."
];

function quickReviewReason({ section, group, q }) {
  if (section.id === 1 && quickReviewReasons[q.id - 1]) return quickReviewReasons[q.id - 1];
  if (typeof window.getIoeParentGuide === "function") {
    const g = window.getIoeParentGuide(section, group, q, getCorrectAnswerDisplay);
    if (g && g.why) return `${g.why} Gợi ý nhớ nhanh: ${g.teachTip}`;
  }
  if (section.type === "matching") return `${q.word} có nghĩa là “${section.definitions[q.answer]}”.`;
  if (section.type === "listening") return `Nghe lại lời đọc và đối chiếu đáp án với chi tiết trong câu: “${q.transcript}”`;
  if (group?.passage) return "Tìm từ khóa của câu hỏi trong đoạn. Đọc cả câu chứa chi tiết đó rồi đối chiếu người, việc hoặc thời gian trong đáp án.";
  if (section.type === "reorder-words") return "Tìm người hoặc vật được nhắc tới, rồi xác định hành động. Đọc cả câu theo thứ tự vừa xếp để kiểm tra nghĩa.";
  if (section.type === "reorder-dialogue") return "Tìm lời mở đầu hoặc câu hỏi trước, rồi ghép lời đáp ngay sau câu hỏi phù hợp.";
  if (section.type === "mistake") return `Chỗ cần sửa là “${q.wrong}”. Đọc lại cả câu sau khi thay bằng “${q.fix}”.`;
  if (section.type === "odd") return "So sánh nghĩa của các từ. Tìm từ không thuộc cùng nhóm với ba từ còn lại.";
  if (section.image || group?.image) return "Đối chiếu đáp án với đúng người, đồ vật hoặc chi tiết được chỉ trong tranh.";
  return "Đọc lại cả câu với đáp án, rồi đối chiếu nghĩa và dấu hiệu ngữ pháp trong câu.";
}

function startQuickReview() {
  const wrongCandidates = [...new Set(state.wrongKeys)].map(findQuestionByKey).filter(Boolean);
  const dueKeys = window.Mastery ? window.Mastery.getDueEnglishKeys() : new Set();
  const dueFirst = wrongCandidates.filter(it => dueKeys.has(it.key));
  const restWrong = wrongCandidates.filter(it => !dueKeys.has(it.key));
  let ordered = [...shuffled(dueFirst), ...shuffled(restWrong)];
  if (ordered.length < 5 && dueKeys.size > 0) {
    const existingSet = new Set(ordered.map(it => it.key));
    const extra = [...dueKeys].filter(k => !existingSet.has(k)).map(findQuestionByKey).filter(Boolean);
    ordered = [...ordered, ...shuffled(extra)];
  }
  quickReview = {
    items: ordered.slice(0, 5).map(item => ({
      ...item, optionOrder: item.q.options ? shuffled(item.q.options.map((_, index) => index)) : null
    })),
    position: 0, answers: {}, checked: new Set(), correct: 0
  };
}

function openQuickReview() {
  stopIoeAudio();
  if (!quickReview?.items.length || quickReview.position === quickReview.items.length) startQuickReview();
  activeViewMode = "quick-review";
  document.getElementById("sidebar").classList.remove("open");
  renderAll();
  window.scrollTo(0, 0);
}

function renderQuickReview() {
  const header = document.getElementById("section-header");
  const container = document.getElementById("questions-container");
  const footer = document.getElementById("section-footer");
  const total = quickReview.items.length;
  const item = quickReview.items[quickReview.position];
  const subtitle = item ? `Câu ${quickReview.position + 1}/${total}, lấy từ các câu con từng làm sai.`
    : total ? `Con đã ôn ${total} câu.` : "Khi con chấm bài có câu sai, các câu đó sẽ xuất hiện ở đây.";
  header.innerHTML = `<div><h2>Ôn 5 phút</h2><p>${subtitle}</p></div>`;
  container.replaceChildren();
  footer.replaceChildren();

  if (!item) {
    if (!total) return;
    const result = document.createElement("section");
    result.className = "mock-banner good";
    result.id = "quick-review-result";
    result.textContent = `Lượt này con làm đúng ${quickReview.correct}/${total} câu.`;
    container.appendChild(result);
    const nextRound = document.createElement("button");
    nextRound.type = "button";
    nextRound.className = "primary-btn";
    nextRound.textContent = "Ôn lượt khác";
    nextRound.addEventListener("click", openQuickReview);
    footer.appendChild(nextRound);
    return;
  }

  const checked = quickReview.checked.has(item.key);
  const card = renderStandaloneQuestionCard(item, {
    answerMap: quickReview.answers, isChecked: checked, lockOnChecked: true, allowHints: false,
    onAnswerChange: shouldReRender => { if (shouldReRender) renderQuickReview(); }
  });
  card.querySelector(".q-num").textContent = `Câu ${quickReview.position + 1}`;
  if (checked) {
    const reason = document.createElement("p");
    reason.className = "answer-feedback";
    reason.id = "quick-review-reason";
    reason.textContent = quickReviewReason(item);
    card.appendChild(reason);
  }
  container.appendChild(card);

  const button = document.createElement("button");
  button.type = "button";
  button.id = "quick-review-action";
  button.className = checked ? "primary-btn" : "success-btn";
  button.textContent = checked ? (quickReview.position + 1 === total ? "Xem kết quả" : "Câu tiếp theo") : "Kiểm tra câu này";
  button.addEventListener("click", () => {
    stopIoeAudio();
    if (checked) {
      quickReview.position++;
      renderQuickReview();
      window.scrollTo(0, 0);
      return;
    }
    if (!isQuestionAnsweredWithMap(item.section, item.q, quickReview.answers)) {
      showToast("Con làm xong câu này trước nhé.");
      return;
    }
    quickReview.checked.add(item.key);
    const isOk = isQuestionCorrectWithMap(item.section, item.q, quickReview.answers);
    if (window.Sfx) {
      if (isOk) window.Sfx.correct(quickReview.correct + 1);
      else window.Sfx.wrong();
    }
    window.Mastery?.recordReviewResult("en:" + item.key, isOk);
    if (isOk) {
      quickReview.correct++;
      state.wrongKeys = state.wrongKeys.filter(key => key !== item.key);
      saveState();
    }
    renderAll();
  });
  footer.appendChild(button);
}

function shuffled(values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function pickMockQuestions() {
  return IOE_SECTIONS.flatMap(section => {
    const count = MOCK_QUOTAS[section.id] ?? 1;
    const group = section.groups ? shuffled(section.groups.filter(g => g.questions.length >= count))[0] : null;
    const pool = group?.questions ?? section.questions ?? [];
    const selection = shuffled(pool).slice(0, count);
    const selected = group ? pool.filter(q => selection.includes(q)) : selection;
    return selected.map(q => ({
      section, group, q,
      key: qKey(section.id, q.id),
      optionOrder: q.options ? shuffled(q.options.map((_, index) => index)) : null
    }));
  });
}

function loadMockDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(MOCK_DRAFT_KEY));
    if (!draft || typeof draft.id !== "string" || !Array.isArray(draft.items) ||
        draft.items.length !== MOCK_SIZE || !Number.isFinite(draft.remainingSec)) return null;
    if (new Set(draft.items.map(entry => entry?.key)).size !== MOCK_SIZE) return null;
    const items = draft.items.map(entry => {
      const item = findQuestionByKey(entry?.key);
      if (!item) return null;
      const { options } = item.q;
      const order = entry.optionOrder;
      if (options && (!Array.isArray(order) || order.length !== options.length ||
          new Set(order).size !== options.length || order.some(index =>
            !Number.isInteger(index) || index < 0 || index >= options.length))) return null;
      return { ...item, optionOrder: options ? order : null };
    });
    if (items.some(item => !item)) return null;
    const answers = Object.fromEntries(items.filter(item => Object.hasOwn(draft.answers ?? {}, item.key))
      .map(item => [item.key, draft.answers[item.key]]));
    return {
      id: draft.id, items, answers,
      remainingSec: Math.max(0, Math.min(MOCK_TIME, draft.remainingSec)),
      submitted: false
    };
  } catch {
    return null;
  }
}

function saveMockDraft(claim = false) {
  if (!mockSession || mockSession.submitted) return;
  try {
    if (!claim) {
      const current = JSON.parse(localStorage.getItem(MOCK_DRAFT_KEY));
      if (current?.id !== mockSession.id || current.writer !== MOCK_WRITER) return;
    }
    localStorage.setItem(MOCK_DRAFT_KEY, JSON.stringify({
      id: mockSession.id, writer: MOCK_WRITER,
      items: mockSession.items.map(({ key, optionOrder }) => ({ key, optionOrder })),
      answers: mockSession.answers,
      remainingSec: mockSession.remainingSec
    }));
  } catch {
    showToast("Trình duyệt đang chặn lưu nháp đề thi thử.");
  }
}

function pauseMockClock() {
  if (mockDeadline === null) return;
  mockSession.remainingSec = Math.max(0, (mockDeadline - performance.now()) / 1000);
  clearInterval(mockTimerId);
  mockTimerId = null;
  mockDeadline = null;
  saveMockDraft();
}

function syncMockClock() {
  const time = formatTime(Math.ceil(mockSession.remainingSec));
  const timer = document.getElementById("mock-countdown-text");
  if (timer) timer.textContent = time;
  const badge = document.querySelector("#nav-mock-exam .nav-badge");
  if (badge) badge.textContent = time;
}

function startMockClock() {
  if (mockDeadline !== null || !mockSession || mockSession.submitted || document.hidden) return;
  mockDeadline = performance.now() + mockSession.remainingSec * 1000;
  mockTimerId = setInterval(() => {
    const previousSecond = Math.ceil(mockSession.remainingSec);
    mockSession.remainingSec = Math.max(0, (mockDeadline - performance.now()) / 1000);
    if (Math.ceil(mockSession.remainingSec) !== previousSecond) {
      syncMockClock();
      saveMockDraft();
    }
    if (mockSession.remainingSec === 0) submitMockExam();
  }, 250);
}

function resumeMockExam() {
  mockSession = loadMockDraft() ?? mockSession;
  if (!mockSession || mockSession.submitted) return;
  saveMockDraft(true);
  activeViewMode = "mock-exam";
  renderAll();
  startMockClock();
  window.scrollTo(0, 0);
}

function requestNewMock() {
  const start = () => {
    pauseMockClock();
    stopIoeAudio();
    mockSession = {
      id: Date.now() + "-" + Math.random().toString(36).slice(2),
      items: pickMockQuestions(), answers: {}, remainingSec: MOCK_TIME, submitted: false
    };
    saveMockDraft(true);
    resumeMockExam();
  };
  if (loadMockDraft() || (mockSession && !mockSession.submitted)) {
    askConfirm("Làm đề mới?", "Đề thi thử đang làm sẽ được thay bằng đề mới. Con có thể hủy để giữ bài cũ.", start, "Làm đề mới");
  } else start();
}

function mockAnswered() {
  return mockSession.items.filter(item => isQuestionAnsweredWithMap(item.section, item.q, mockSession.answers)).length;
}

function mockComposition() {
  return IOE_SECTIONS.map(section => {
    const name = section.shortTitle.replace(/^\d+\.\s*/, "");
    const count = mockSession?.items.filter(item => item.section.id === section.id).length ?? (MOCK_QUOTAS[section.id] ?? 1);
    return `<li>${name} <strong>${count}</strong></li>`;
  }).join("");
}

function renderMockLobby() {
  const hasDraft = Boolean(mockSession && !mockSession.submitted);
  const header = document.getElementById("section-header");
  header.innerHTML = `<div><h2>Thi thử IOE 30 phút</h2><p>${MOCK_SIZE} câu từ 16 dạng. Các câu cùng đoạn đọc nằm liền nhau.</p></div>
    <div class="section-actions">
      ${hasDraft ? '<button id="mock-continue-btn" class="success-btn">Tiếp tục bài thi</button>' : ""}
      <button id="mock-new-btn" class="primary-btn">Làm đề mới</button>
    </div>`;
  document.getElementById("questions-container").innerHTML = `
    <section class="mock-banner">
      ${hasDraft ? `<h3>Đề đang làm</h3><p>Đã trả lời ${mockAnswered()}/${mockSession.items.length} câu. Còn ${formatTime(Math.ceil(mockSession.remainingSec))}.</p>` : ""}
      <details open><summary>Cơ cấu ${MOCK_SIZE} câu</summary><ul class="mock-composition">${mockComposition()}</ul></details>
    </section>`;
  document.getElementById("section-footer").replaceChildren();
  document.getElementById("mock-continue-btn")?.addEventListener("click", resumeMockExam);
  document.getElementById("mock-new-btn").addEventListener("click", requestNewMock);
}

function requestMockSubmit() {
  if (!mockSession || mockSession.submitted) return;
  const total = mockSession.items.length;
  const remaining = total - mockAnswered();
  if (remaining) {
    askConfirm("Nộp khi còn câu trống?", `Còn ${remaining}/${total} câu trống, tính 0 điểm. Sau khi nộp, con có thể luyện tiếp các câu này riêng.`, submitMockExam, "Nộp bài");
  } else submitMockExam();
}

function submitMockExam() {
  if (!mockSession || mockSession.submitted) return;
  pauseMockClock();
  stopIoeAudio();
  closeConfirm();
  mockSession.submitted = true;
  mockSession.justSubmitted = true;
  mockSession.followupAnswers = Object.fromEntries(mockSession.items
    .filter(item => Object.hasOwn(mockSession.answers, item.key) &&
      !isQuestionAnsweredWithMap(item.section, item.q, mockSession.answers))
    .map(item => [item.key, mockSession.answers[item.key]]));
  mockSession.followupChecked = new Set();

  let correct = 0;
  mockSession.items.forEach(item => {
    if (isQuestionCorrectWithMap(item.section, item.q, mockSession.answers)) {
      correct++;
      window.Mastery?.recordReviewResult("en:" + item.key, true);
      window.HubV2?.recordMissionProgress("ioe", 1, "mock:" + item.key);
    } else if (isQuestionAnsweredWithMap(item.section, item.q, mockSession.answers)) {
      if (!state.wrongKeys.includes(item.key)) state.wrongKeys.push(item.key);
      pushEnWrongToSrs(item.section, item.group, item.q, mockSession.answers[item.key], item.optionOrder);
      if (window.HubV2) extractWeakWordCandidates(item.section, item.q).forEach(w => window.HubV2.addWeakWord(w, "ioe"));
    }
  });
  saveState();
  try {
    const saved = JSON.parse(localStorage.getItem(MOCK_DRAFT_KEY));
    if (saved?.id === mockSession.id && saved.writer === MOCK_WRITER) localStorage.removeItem(MOCK_DRAFT_KEY);
  } catch {
    showToast("Trình duyệt đang chặn cập nhật nháp.");
  }

  const total = mockSession.items.length;
  const percent = Math.round((correct / total) * 100);
  mockSession.result = { correct, total, percent };
  window.Mastery?.recordSession({
    subject: "en",
    title: "Thi thử IOE 30 phút",
    correct,
    total,
    pct: percent
  });
  window.HubV2?.addCoins(15, "Hoàn thành đề thi thử IOE 30 phút", "ioe-mock-done:" + mockSession.id);
  const mockWon = correct * 100 >= 80 * total;
  if (mockWon) {
    window.HubV2?.addCoins(25, "Thi thử IOE ≥ 80%", "ioe-mock-high:" + mockSession.id, { silentRankUp: true });
  }
  const ioeScore10 = Number((percent / 10).toFixed(1));
  window.Leaderboard?.recordExamActivity?.({
    examId: "ioe:mock:" + (mockSession.id || "1"),
    baseCoins: 15 + (mockWon ? 25 : 0),
    score10: ioeScore10
  });
  if (activeIoeDuel && window.DuelCard && typeof window.DuelCard.notifyDuelSubmitted === "function") {
    window.DuelCard.notifyDuelSubmitted(activeIoeDuel, {
      score: correct,
      maxScore: total,
      sec: Math.max(1, Math.round(MOCK_TIME - mockSession.remainingSec)),
      examLabel: "IOE Thi thử 30 phút"
    });
  }
  if (window.HubV2 && typeof window.HubV2.showScoreReaction === "function") {
    window.HubV2.showScoreReaction(ioeScore10, {
      subj: "ioe",
      examKey: "ioe:mock:" + (mockSession.id || "1"),
      examLabel: "IOE Thi thử"
    });
  }

  if (typeof window.sendReport === "function") {
    window.sendReport({
      app: "IOE-Mock-30m",
      studentName: state.studentName,
      studentClass: state.studentClass,
      score: correct, total, percent,
      durationUsedSec: Math.round(MOCK_TIME - mockSession.remainingSec),
      finishedAt: new Date().toISOString()
    });
  }
  renderAll();
  window.scrollTo(0, 0);
}

function mockGroupHeading(group) {
  const heading = document.createElement("div");
  heading.className = "group-block-header";
  const title = document.createElement("h3");
  title.textContent = group.title;
  heading.appendChild(title);
  if (group.image) {
    const image = document.createElement("img");
    image.src = group.image;
    image.alt = group.title;
    image.className = "scene-img";
    image.addEventListener("click", () => openImageModal(group.image));
    heading.appendChild(image);
  }
  if (group.passage) {
    const passage = document.createElement("div");
    passage.className = "passage-box";
    passage.textContent = group.passage;
    heading.appendChild(passage);
  }
  return heading;
}

function renderMockExamView() {
  const { items, submitted, result } = mockSession;
  const header = document.getElementById("section-header");
  const container = document.getElementById("questions-container");
  const footer = document.getElementById("section-footer");

  header.innerHTML = `<div>
    <h2>Thi thử IOE 30 phút (${items.length} câu)</h2>
    <p>Đã trả lời <strong id="mock-answered-count">${mockAnswered()}/${items.length}</strong> câu</p>
    <details><summary>Cơ cấu đề</summary><ul class="mock-composition">${mockComposition()}</ul></details>
  </div><div class="section-actions">
    <span class="mock-timer-pill">⏱️ <span id="mock-countdown-text">${formatTime(Math.ceil(mockSession.remainingSec))}</span></span>
    ${submitted ? "" : '<button id="mock-submit-btn" class="success-btn">Nộp bài thi thử</button>'}
    <button id="mock-restart-btn" class="primary-btn">Làm đề mới</button>
  </div>`;
  document.getElementById("mock-submit-btn")?.addEventListener("click", requestMockSubmit);
  document.getElementById("mock-restart-btn").addEventListener("click", requestNewMock);

  container.replaceChildren();
  if (window.HubV2) {
    const boss = window.HubV2.createBossArena({
      bossKey: "boss-dragon", monsterKey: "dragon", bossName: "Boss Rồng Từ Vựng",
      bossSub: "Đạt ít nhất 80% tổng số câu để hạ gục Rồng Từ Vựng!",
      fallbackImg: "assets/v4/monsters/dragon-healthy.png", hearts: 5
    });
    container.appendChild(boss.el);
    if (submitted) {
      const { correct, total, percent } = result;
      const won = correct * 100 >= 80 * total;
      const heartsLeft = Math.max(0, 5 - Math.floor((total - correct) / 2));
      if (won && mockSession.justSubmitted) {
        boss.triggerDefeat({
          title: "Đã hạ gục Rồng Từ Vựng!",
          subtitle: `Con đạt ${correct}/${total} câu (${percent}%)!`,
          badgeText: "CHIẾN THẮNG BOSS IOE"
        });
      } else {
        boss.setProgress({ hpPercent: won ? 0 : Math.max(10, 100 - percent), heartsLeft });
      }
      mockSession.justSubmitted = false;
    }
  }

  if (window.DuelCard && activeIoeDuel) {
    const usedSec = Math.max(0, Math.round(MOCK_TIME - mockSession.remainingSec));
    container.appendChild(window.DuelCard.createDuelBanner({
      ghost: activeIoeDuel,
      startedAt: ioeDuelStartedAt,
      submitted: Boolean(submitted && result),
      myScore: submitted && result ? result.correct : 0,
      myMaxScore: items.length,
      mySec: usedSec,
      onDismiss: () => { activeIoeDuel = null; }
    }));
  }

  if (submitted) {
    const { correct, total, percent } = result;
    const banner = document.createElement("div");
    banner.id = "mock-result-banner";
    banner.className = `mock-banner ${correct * 100 >= 80 * total ? "good" : ""}`;
    banner.innerHTML = `<h3>Kết quả đã nộp</h3><p><strong>${correct}/${total} câu đúng (${percent}%)</strong></p>
      ${mockAnswered() < items.length ? "<p>Câu trống tính 0 điểm. Con có thể luyện tiếp ở bên dưới, điểm bài thi đã nộp giữ nguyên.</p>" : ""}`;
    if (window.DuelCard && typeof window.DuelCard.createPostSubmitActions === "function") {
      const usedSec = Math.max(1, Math.round(MOCK_TIME - mockSession.remainingSec));
      const duelOutcome = activeIoeDuel ? window.DuelCard.evaluateOutcome(activeIoeDuel, correct, total, usedSec) : null;
      banner.appendChild(window.DuelCard.createPostSubmitActions({
        subj: "ioe",
        examId: "mock",
        examLabel: `Thi thử IOE ${total} câu`,
        score: correct,
        maxScore: total,
        sec: usedSec,
        bossDefeated: correct * 100 >= 80 * total,
        duelOutcome
      }));
    }
    container.appendChild(banner);
  }

  let previousGroup = null;
  let groupBlock = null;
  items.forEach((item, idx) => {
    if (item.group && item.group !== previousGroup) {
      groupBlock = document.createElement("section");
      groupBlock.className = "group-block";
      groupBlock.appendChild(mockGroupHeading(item.group));
      container.appendChild(groupBlock);
    }
    previousGroup = item.group;
    const completedOnSubmit = submitted && isQuestionAnsweredWithMap(item.section, item.q, mockSession.answers);
    const followup = submitted && !completedOnSubmit;
    const checked = completedOnSubmit || (followup && mockSession.followupChecked.has(item.key));
    const card = renderStandaloneQuestionCard(item, {
      answerMap: followup ? mockSession.followupAnswers : mockSession.answers,
      isChecked: checked,
      lockOnChecked: completedOnSubmit,
      allowHints: false,
      showContext: !item.group,
      pendingLabel: followup ? "Chưa làm trong bài thi" : "",
      onAnswerChange: shouldReRender => {
        if (followup) {
          mockSession.followupChecked.delete(item.key);
          if (shouldReRender) renderMockExamView();
          else card.querySelector(".answer-feedback")?.remove();
          return;
        }
        document.getElementById("mock-answered-count").textContent = `${mockAnswered()}/${items.length}`;
        saveMockDraft();
        if (shouldReRender) renderMockExamView();
      },
      extraFooter: followup ? () => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "secondary-btn";
        button.textContent = "Kiểm tra câu này";
        button.addEventListener("click", () => {
          if (!isQuestionAnsweredWithMap(item.section, item.q, mockSession.followupAnswers)) {
            showToast("Con làm câu này trước nhé.");
            return;
          }
          mockSession.followupChecked.add(item.key);
          renderMockExamView();
        });
        return button;
      } : null
    });
    card.dataset.questionKey = item.key;
    card.querySelector(".q-num").textContent = `Câu ${idx + 1}`;
    (item.group ? groupBlock : container).appendChild(card);
  });

  footer.innerHTML = `<button id="mock-exit-btn" class="secondary-btn">${submitted ? "Quay lại 16 dạng bài" : "Tạm dừng và quay lại"}</button>
    ${submitted ? "" : '<button id="mock-submit-btn-2" class="success-btn">Nộp bài thi thử</button>'}`;
  document.getElementById("mock-exit-btn").addEventListener("click", () => {
    stopIoeAudio();
    activeViewMode = "section";
    renderAll();
    window.scrollTo(0, 0);
  });
  document.getElementById("mock-submit-btn-2")?.addEventListener("click", requestMockSubmit);
}

document.addEventListener("DOMContentLoaded", init);
