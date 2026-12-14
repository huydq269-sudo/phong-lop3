const STORAGE_KEY = "ioe_grade3_practice_v1";

const state = {
  currentSectionId: 1,
  studentName: "",
  studentClass: "",
  answers: {},      // { "secId-qId": value }
  checked: {},      // { secId: boolean }
  showTranscripts: {}, // { qId: boolean }
  timerSeconds: 0,
  timerRunning: false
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

function isQuestionAnswered(section, q) {
  const val = state.answers[qKey(section.id, q.id)];
  if (val === undefined || val === null) return false;
  if (Array.isArray(val)) return val.length > 0;
  return String(val).trim() !== "";
}

function isQuestionCorrect(section, q) {
  const key = qKey(section.id, q.id);
  const val = state.answers[key];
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

  IOE_SECTIONS.forEach((sec) => {
    const qs = getAllQuestions(sec);
    const answeredCount = qs.filter((q) => isQuestionAnswered(sec, q)).length;
    const correctCount = state.checked[sec.id]
      ? qs.filter((q) => isQuestionCorrect(sec, q)).length
      : null;

    const btn = document.createElement("button");
    btn.className = `nav-item ${sec.id === state.currentSectionId ? "active" : ""}`;
    btn.innerHTML = `
      <span class="nav-title">${sec.shortTitle}</span>
      <span class="nav-badge ${answeredCount === qs.length ? "done" : ""}">
        ${correctCount !== null ? `${correctCount}/${qs.length} ✓` : `${answeredCount}/${qs.length}`}
      </span>
    `;
    btn.addEventListener("click", () => {
      stopIoeAudio();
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
    state.checked[section.id] = true;
    saveState();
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
    state.checked[section.id] = true;
    saveState();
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
    IOE_SECTIONS.forEach((sec) => {
      state.checked[sec.id] = true;
    });
    saveState();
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
  const section = IOE_SECTIONS.find((s) => s.id === state.currentSectionId) || IOE_SECTIONS[0];
  syncPrintHeader(section);
  renderSidebar();
  renderSectionHeader(section);
  renderQuestions(section);
  renderSectionFooter(section);
  updateStats();
}

function init() {
  loadState();

  const nameInput = document.getElementById("student-name");
  const classInput = document.getElementById("student-class");
  nameInput.value = state.studentName || "";
  classInput.value = state.studentClass || "";

  nameInput.addEventListener("input", (e) => {
    state.studentName = e.target.value;
    syncPrintHeader(IOE_SECTIONS.find((s) => s.id === state.currentSectionId));
    saveState();
  });
  classInput.addEventListener("input", (e) => {
    state.studentClass = e.target.value;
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

document.addEventListener("DOMContentLoaded", init);
