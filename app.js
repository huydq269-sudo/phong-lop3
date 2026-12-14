const STORAGE_KEY = "ioe_grade3_practice_v1";

const state = {
  currentSectionId: 1,
  studentName: "",
  studentClass: "",
  answers: {},      // { "secId-qId": value }
  checked: {},      // { secId: boolean }
  wrongKeys: [],    // [ "secId-qId" ]
  showTranscripts: {}, // { qId: boolean }
  timerSeconds: 0,
  timerRunning: false
};

let activeViewMode = "section"; // 'section' | 'wrong-hunter' | 'mock-exam'
let wrongHunterChecked = {};
let mockSession = {
  active: false,
  submitted: false,
  justSubmitted: false,
  remainingSec: 1800,
  items: [],
  answers: {},
  timerId: null
};

let timerInterval = null;
let activeIoeAudio = null;
let activeRepeatTimer = null;
let pendingConfirmCb = null;
let toastTimer = null;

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
  if ("speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
}

function askConfirm(title, msg, onOk) {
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
  if (Array.isArray(val)) return val.length > 0;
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

function getCorrectAnswerDisplay(section, q) {
  const letters = ["A", "B", "C", "D"];
  switch (section.type) {
    case "mcq":
    case "odd":
    case "grouped-mcq":
      return section.type === "odd"
        ? q.options[q.answer]
        : `${letters[q.answer]}. ${q.options[q.answer]}`;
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
      if (q.kind === "mcq") return `${letters[q.answer]}. ${q.options[q.answer]}`;
      if (q.kind === "tf") return q.answer === "T" ? "T (True)" : "F (False)";
      return q.answers[0];
    default:
      return "";
  }
}

function updateStats() {
  let totalAnswered = 0;
  let totalCorrect = 0;
  let totalQuestions = 0;

  IOE_SECTIONS.forEach((sec) => {
    const qs = getAllQuestions(sec);
    totalQuestions += qs.length;
    qs.forEach((q) => {
      if (isQuestionAnswered(sec, q)) totalAnswered++;
      if (state.checked[sec.id] && isQuestionCorrect(sec, q)) totalCorrect++;
    });
  });

  document.getElementById("overall-progress-text").textContent = `${totalAnswered} / ${totalQuestions} câu`;
  document.getElementById("overall-score-text").textContent = `Đúng: ${totalCorrect}`;
  const pct = totalQuestions ? Math.round((totalAnswered / totalQuestions) * 100) : 0;
  document.getElementById("overall-bar").style.width = `${pct}%`;
}

function renderSidebar() {
  const nav = document.getElementById("section-nav");
  nav.innerHTML = "";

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

  // 2. Pinned: ⏱️ Thi thử 30 phút
  const mockBtn = document.createElement("button");
  mockBtn.type = "button";
  mockBtn.id = "nav-mock-exam";
  mockBtn.className = `nav-item nav-item-mock ${activeViewMode === "mock-exam" ? "active" : ""}`;
  mockBtn.innerHTML = `
    <span class="nav-title">⏱️ Thi thử 30 phút</span>
    <span class="nav-badge">${mockSession.active ? (mockSession.submitted ? "Xong" : formatTime(mockSession.remainingSec)) : "25 câu"}</span>
  `;
  mockBtn.addEventListener("click", () => {
    stopIoeAudio();
    if (!mockSession.active) startNewMockSession();
    activeViewMode = "mock-exam";
    document.getElementById("sidebar").classList.remove("open");
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  nav.appendChild(mockBtn);

  IOE_SECTIONS.forEach((sec) => {
    const qs = getAllQuestions(sec);
    const answeredCount = qs.filter((q) => isQuestionAnswered(sec, q)).length;
    const correctCount = state.checked[sec.id]
      ? qs.filter((q) => isQuestionCorrect(sec, q)).length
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

function renderSectionHeader(section) {
  const header = document.getElementById("section-header");
  const qs = getAllQuestions(section);
  const isChecked = !!state.checked[section.id];
  const correctCount = isChecked ? qs.filter((q) => isQuestionCorrect(section, q)).length : 0;

  header.innerHTML = `
    <div>
      <h2>${section.title}</h2>
      <p>${section.instruction}${isChecked ? ` — <strong>Kết quả: ${correctCount}/${qs.length} câu đúng</strong>` : ""}</p>
    </div>
    <div class="section-actions">
      <button id="check-section-btn" class="success-btn">✓ Chấm điểm phần này</button>
      <button id="reset-section-btn" class="secondary-btn">↺ Làm lại phần này</button>
    </div>
  `;

  document.getElementById("check-section-btn").addEventListener("click", () => {
    gradeAndSyncSections([section]);
    renderAll();
  });

  document.getElementById("reset-section-btn").addEventListener("click", () => {
    qs.forEach((q) => delete state.answers[qKey(section.id, q.id)]);
    delete state.checked[section.id];
    saveState();
    renderAll();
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
  document.getElementById("check-section-btn-2").addEventListener("click", () => {
    gradeAndSyncSections([section]);
    renderAll();
  });
}

function createFeedbackEl(section, q) {
  if (!state.checked[section.id]) return null;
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
  const isChecked = !!state.checked[section.id];
  const ok = isChecked ? isQuestionCorrect(section, q) : null;
  card.className = `q-card ${isChecked ? (ok ? "correct" : "incorrect") : ""}`;
  card._hintMeta = { section, q };

  const top = document.createElement("div");
  top.className = "q-top";
  top.innerHTML = `
    <div class="q-prompt"><span class="q-num">Câu ${q.id}</span>${promptHtml}</div>
    ${isChecked ? `<span class="q-status ${ok ? "ok" : "bad"}">${ok ? "✓ Đúng" : "✗ Sai"}</span>` : ""}
  `;
  card.appendChild(top);
  return card;
}

function renderMcqOptions(section, q, container, showLetters = true) {
  const key = qKey(section.id, q.id);
  const selected = state.answers[key];
  const isChecked = !!state.checked[section.id];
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
      state.answers[key] = idx;
      saveState();
      renderAll();
    });
    grid.appendChild(btn);
  });

  container.appendChild(grid);
}

function renderTfOptions(section, q, container) {
  const key = qKey(section.id, q.id);
  const selected = state.answers[key];
  const isChecked = !!state.checked[section.id];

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
      state.answers[key] = item.val;
      saveState();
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
        state.answers[key] = e.target.value;
        saveState();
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
        state.answers[key] = e.target.value;
        saveState();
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
        state.answers[key] = e.target.value;
        saveState();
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
            state.answers[key] = next;
            saveState();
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
          state.answers[key] = [...pickedIndices, idx];
          saveState();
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
          state.answers[key] = [];
          saveState();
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
        state.answers[key] = e.target.value;
        saveState();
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
          state.answers[key] = next;
          saveState();
          renderAll();
        });
        item.querySelector(".down-btn").addEventListener("click", () => {
          if (pos === order.length - 1) return;
          const next = [...order];
          [next[pos + 1], next[pos]] = [next[pos], next[pos + 1]];
          state.answers[key] = next;
          saveState();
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
          state.answers[key] = e.target.value;
          saveState();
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
    const cor = qs.filter((q) => isQuestionCorrect(sec, q)).length;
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
    <div style="margin-bottom:12px;">
      <button id="check-all-btn" class="success-btn">✓ Chấm điểm tất cả 16 dạng ngay</button>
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
    gradeAndSyncSections(IOE_SECTIONS);
    renderAll();
    renderSummaryModal();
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
  const payload = JSON.stringify({
    version: 1,
    exportedAt: new Date().toISOString(),
    data: state
  }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ioe-lop3-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast("💾 Đã tải xuống file sao lưu IOE (.json).");
}

function handleImportFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || ""));
      const src = parsed.data && typeof parsed.data === "object" ? parsed.data : parsed;
      if (!src || typeof src.answers !== "object") throw new Error("Invalid format");
      stopIoeAudio();
      Object.assign(state, {
        currentSectionId: Number(src.currentSectionId) || 1,
        studentName: String(src.studentName || ""),
        studentClass: String(src.studentClass || ""),
        answers: src.answers || {},
        checked: src.checked || {},
        wrongKeys: Array.isArray(src.wrongKeys) ? src.wrongKeys : [],
        showTranscripts: src.showTranscripts || {},
        timerSeconds: Number(src.timerSeconds) || 0,
        timerRunning: false
      });
      document.getElementById("student-name").value = state.studentName;
      document.getElementById("student-class").value = state.studentClass;
      saveState();
      syncTimerUI();
      renderAll();
      showToast("📂 Khôi phục bài làm IOE thành công!");
    } catch (e) {
      showToast("⚠️ File sao lưu không hợp lệ.");
    }
  };
  reader.readAsText(file);
}

function renderAll() {
  renderSidebar();
  if (activeViewMode === "wrong-hunter") {
    const huntSec = { title: "🔥 Săn lại câu sai", shortTitle: "Săn câu sai", questions: [] };
    syncPrintHeader(huntSec);
    renderWrongHunterView();
    updateStats();
    return;
  }
  if (activeViewMode === "mock-exam") {
    const mockSec = { title: "⏱️ Thi thử 30 phút IOE", shortTitle: "Thi thử", questions: [] };
    syncPrintHeader(mockSec);
    renderMockExamView();
    updateStats();
    return;
  }
  const section = IOE_SECTIONS.find((s) => s.id === state.currentSectionId) || IOE_SECTIONS[0];
  syncPrintHeader(section);
  renderSectionHeader(section);
  renderQuestions(section);
  document.querySelectorAll("#questions-container .q-card").forEach((card) => {
    if (card._hintMeta) attachIoeHintUI(card._hintMeta.section, card._hintMeta.q, card);
  });
  renderSectionFooter(section);
  updateStats();
}

function init() {
  loadState();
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
        state.wrongKeys = [];
        wrongHunterChecked = {};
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
    if (document.hidden) stopIoeAudio();
  });
  window.addEventListener("beforeunload", stopIoeAudio);

  syncTimerUI();
  startTimerLoop();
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

function gradeAndSyncSections(sections) {
  let coinsGained = 0;
  let newWrongCount = 0;
  let streak = 0;
  let maxCombo = 0;
  sections.forEach((sec) => {
    state.checked[sec.id] = true;
    const qs = getAllQuestions(sec);
    qs.forEach((q) => {
      const key = qKey(sec.id, q.id);
      if (!isQuestionAnswered(sec, q)) return;
      if (isQuestionCorrect(sec, q)) {
        streak++;
        if (streak > maxCombo) maxCombo = streak;
        const idx = state.wrongKeys.indexOf(key);
        if (idx !== -1) state.wrongKeys.splice(idx, 1);
        if (window.HubV2) {
          const r = window.HubV2.addCoins(2, "Đúng câu IOE", "ioe-q:" + key);
          coinsGained += r.added;
          window.HubV2.recordMissionProgress("ioe", 1, "ioe-" + key);
        }
      } else {
        streak = 0;
        if (!state.wrongKeys.includes(key)) {
          state.wrongKeys.push(key);
          newWrongCount++;
        }
        if (window.HubV2) {
          extractWeakWordCandidates(sec, q).forEach((w) => window.HubV2.addWeakWord(w, "ioe"));
        }
      }
    });
  });
  saveState();
  if (maxCombo >= 3 && window.HubV2) {
    window.HubV2.showCombo(maxCombo);
  }
  if (coinsGained > 0) {
    showToast(`🪙 Tuyệt vời! Con nhận thêm +${coinsGained} Xu từ các câu làm đúng!`);
  } else if (newWrongCount > 0) {
    showToast(`🔥 Đã đưa ${newWrongCount} câu chưa đúng vào mục "Săn lại câu sai"!`);
  }
}

function renderStandaloneQuestionCard(item, { answerMap, isChecked, onAnswerChange, lockOnChecked, extraFooter }) {
  const { section, group, q } = item;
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
    ${isChecked ? `<span class="q-status ${ok ? "ok" : "bad"}">${ok ? "✓ Đúng" : "✗ Sai"}</span>` : ""}
  `;
  card.appendChild(top);

  // Inline image / passage context for grouped or image-text items
  if ((group && (group.image || group.passage)) || section.image) {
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
    q.options.forEach((optText, idx) => {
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
      btn.innerHTML = `${showLetters ? `<span class="opt-letter">${letters[idx]}</span>` : ""}<span>${optText}</span>`;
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
      : `❌ Chưa đúng. Đáp án đúng: <strong>${getCorrectAnswerDisplay(section, q)}</strong>`;
    card.appendChild(fb);
  }

  if (typeof extraFooter === "function") {
    const ef = extraFooter();
    if (ef) card.appendChild(ef);
  }
  attachIoeHintUI(section, q, card);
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
      <button id="hunt-check-all-btn" class="success-btn" ${state.wrongKeys.length ? "" : "disabled"}>✓ Kiểm tra lại tất cả</button>
    </div>
  `;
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

function pickMockQuestions(count = 25) {
  const standalone = [];
  const contextual = [];
  IOE_SECTIONS.forEach((sec) => {
    if (sec.questions) {
      sec.questions.forEach((q) => {
        const entry = { section: sec, group: null, q, key: qKey(sec.id, q.id) };
        if (sec.type === "mcq" || sec.type === "odd" || sec.type === "fill" || sec.type === "mistake" || sec.type === "reorder-words") {
          standalone.push(entry);
        } else {
          contextual.push(entry);
        }
      });
    } else if (sec.groups) {
      sec.groups.forEach((g) => {
        g.questions.forEach((q) => {
          contextual.push({ section: sec, group: g, q, key: qKey(sec.id, q.id) });
        });
      });
    }
  });
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  return [...shuffle(standalone), ...shuffle(contextual)].slice(0, count);
}

function stopMockTimer() {
  if (mockSession.timerId) {
    clearInterval(mockSession.timerId);
    mockSession.timerId = null;
  }
}

function startNewMockSession() {
  stopMockTimer();
  mockSession = {
    active: true,
    submitted: false,
    justSubmitted: false,
    remainingSec: 1800,
    items: pickMockQuestions(25),
    answers: {},
    timerId: setInterval(() => {
      if (!mockSession.active || mockSession.submitted) return;
      mockSession.remainingSec = Math.max(0, mockSession.remainingSec - 1);
      const pill = document.getElementById("mock-countdown-text");
      if (pill) pill.textContent = formatTime(mockSession.remainingSec);
      const navBadge = document.querySelector("#nav-mock-exam .nav-badge");
      if (navBadge) navBadge.textContent = formatTime(mockSession.remainingSec);
      if (mockSession.remainingSec === 0) {
        submitMockExam();
      }
    }, 1000)
  };
}

function submitMockExam() {
  if (!mockSession.active || mockSession.submitted) return;
  mockSession.submitted = true;
  mockSession.justSubmitted = true;
  stopMockTimer();

  let correct = 0;
  mockSession.items.forEach((item) => {
    if (isQuestionCorrectWithMap(item.section, item.q, mockSession.answers)) {
      correct++;
      if (window.HubV2) window.HubV2.recordMissionProgress("ioe", 1, "mock:" + item.key);
    } else if (isQuestionAnsweredWithMap(item.section, item.q, mockSession.answers)) {
      if (!state.wrongKeys.includes(item.key)) state.wrongKeys.push(item.key);
      if (window.HubV2) {
        extractWeakWordCandidates(item.section, item.q).forEach((w) => window.HubV2.addWeakWord(w, "ioe"));
      }
    }
  });
  saveState();

  const total = mockSession.items.length || 25;
  const percent = Math.round((correct / total) * 100);
  if (window.HubV2) {
    window.HubV2.addCoins(15, "Hoàn thành đề thi thử IOE 30 phút", "ioe-mock-done:" + Date.now());
    if (percent >= 80) {
      window.HubV2.addCoins(25, "Thi thử IOE >= 80%", "ioe-mock-high:" + Date.now(), { silentRankUp: true });
    }
  }
  if (typeof window.sendReport === "function") {
    window.sendReport({
      app: "IOE-Mock-30m",
      studentName: state.studentName,
      studentClass: state.studentClass,
      score: correct,
      total,
      percent,
      durationUsedSec: 1800 - mockSession.remainingSec,
      finishedAt: new Date().toISOString()
    });
  }
  renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderMockExamView() {
  if (!mockSession.active) startNewMockSession();
  const header = document.getElementById("section-header");
  const container = document.getElementById("questions-container");
  const footer = document.getElementById("section-footer");

  const answeredCount = mockSession.items.filter((it) => isQuestionAnsweredWithMap(it.section, it.q, mockSession.answers)).length;

  header.innerHTML = `
    <div>
      <h2>⏱️ Thi thử IOE 30 phút (${mockSession.items.length} câu ngẫu nhiên)</h2>
      <p>Làm bài độc lập trên bộ câu hỏi tổng hợp · Đã trả lời: <strong id="mock-answered-count">${answeredCount}/${mockSession.items.length}</strong> câu</p>
    </div>
    <div class="section-actions">
      <span class="mock-timer-pill">⏱️ <span id="mock-countdown-text">${formatTime(mockSession.remainingSec)}</span></span>
      ${mockSession.submitted ? "" : `<button id="mock-submit-btn" class="success-btn">✅ Nộp bài thi thử</button>`}
      <button id="mock-restart-btn" class="primary-btn">🔄 Đề thi thử mới</button>
    </div>
  `;

  if (!mockSession.submitted) {
    document.getElementById("mock-submit-btn").addEventListener("click", submitMockExam);
  }
  document.getElementById("mock-restart-btn").addEventListener("click", () => {
    startNewMockSession();
    renderAll();
  });

  container.innerHTML = "";

  // Mount V3 Boss Arena in 30-min Mock Exam
  if (window.HubV2) {
    const boss = window.HubV2.createBossArena({
      bossKey: "boss-dragon",
      bossName: "🐉 Boss Rồng Từ Vựng",
      bossSub: "Đạt >= 80% bài Thi thử để hạ gục Rồng Từ Vựng!",
      fallbackImg: "assets/v3/img/boss-dragon.webp",
      hearts: 5
    });
    container.appendChild(boss.el);

    if (mockSession.submitted) {
      const correct = mockSession.items.filter((it) => isQuestionCorrectWithMap(it.section, it.q, mockSession.answers)).length;
      const total = mockSession.items.length || 25;
      const pct = Math.round((correct / total) * 100);
      const heartsLeft = Math.max(0, 5 - Math.floor((total - correct) / 2));
      if (pct >= 80) {
        if (mockSession.justSubmitted) {
          mockSession.justSubmitted = false;
          boss.triggerDefeat({
            title: "🎉 Đã Hạ Gục Boss Rồng Từ Vựng!",
            subtitle: `Bé đạt ${correct}/${total} câu (${pct}%)! Nhận ngay mưa Xu thưởng!`,
            badgeText: "🐉 CHIẾN THẮNG BOSS IOE"
          });
        } else {
          boss.setProgress({ hpPercent: 0, heartsLeft });
        }
      } else {
        boss.setProgress({
          hpPercent: Math.max(10, 100 - pct),
          heartsLeft,
          damageText: mockSession.justSubmitted ? `-${pct} HP!` : ""
        });
        mockSession.justSubmitted = false;
      }
    }
  }

  if (mockSession.submitted) {
    const correct = mockSession.items.filter((it) => isQuestionCorrectWithMap(it.section, it.q, mockSession.answers)).length;
    const total = mockSession.items.length || 25;
    const pct = Math.round((correct / total) * 100);
    const banner = document.createElement("div");
    banner.id = "mock-result-banner";
    banner.className = `mock-banner ${pct >= 80 ? "good" : ""}`;
    banner.innerHTML = `
      <h3 style="margin:0;">${pct >= 80 ? "🏆 Xuất sắc!" : "📘 Đã hoàn thành đề thi thử!"}</h3>
      <p style="margin:0;font-size:1.05rem;">Kết quả: <strong>${correct} / ${total} câu đúng (${pct}%)</strong> · Đã cộng Xu thưởng vào ví!</p>
    `;
    container.appendChild(banner);
  }

  mockSession.items.forEach((item, idx) => {
    const card = renderStandaloneQuestionCard(item, {
      answerMap: mockSession.answers,
      isChecked: mockSession.submitted,
      lockOnChecked: true,
      onAnswerChange: (shouldReRender) => {
        const cntEl = document.getElementById("mock-answered-count");
        if (cntEl) {
          const cnt = mockSession.items.filter((it) => isQuestionAnsweredWithMap(it.section, it.q, mockSession.answers)).length;
          cntEl.textContent = `${cnt}/${mockSession.items.length}`;
        }
        if (shouldReRender) renderMockExamView();
      }
    });
    const numSpan = card.querySelector(".q-num");
    if (numSpan) numSpan.textContent = `Đề ${idx + 1}`;
    container.appendChild(card);
  });

  footer.innerHTML = `
    <button id="mock-exit-btn" class="secondary-btn">← Quay lại 16 dạng bài</button>
    ${mockSession.submitted ? "" : `<button id="mock-submit-btn-2" class="success-btn">✅ Nộp bài thi thử</button>`}
  `;
  document.getElementById("mock-exit-btn").addEventListener("click", () => {
    activeViewMode = "section";
    renderAll();
  });
  if (!mockSession.submitted) {
    document.getElementById("mock-submit-btn-2").addEventListener("click", submitMockExam);
  }
}

document.addEventListener("DOMContentLoaded", init);
