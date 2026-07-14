/* PacketPath — CCNA 200-301 course engine */
(function () {
  "use strict";

  const MANIFEST = window.CCNA_MANIFEST;
  const JITL_PLAN = window.CCNA_JITL_PLAN;
  const LESSONS = {}; // id -> full lesson content (lazy loaded)
  const STORE_KEY = "ccna_progress_v1";
  const PASS_MARK = 0.7;
  const DAY = 24 * 60 * 60 * 1000;
  const BOX_DAYS = [0, 1, 3, 7, 14, 30];

  /* ---------- state ---------- */
  let state = load();
  function load() {
    const base = { done: {}, cards: {}, exams: [], theme: "dark", subnetScore: { right: 0, total: 0 }, jitlDone: {} };
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        return {
          ...base,
          ...saved,
          done: saved.done || {},
          cards: saved.cards || {},
          exams: saved.exams || [],
          subnetScore: saved.subnetScore || base.subnetScore,
          jitlDone: saved.jitlDone || {},
        };
      }
    } catch (e) { /* fall through */ }
    return base;
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }

  /* ---------- helpers ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function allLessonMeta() {
    const out = [];
    MANIFEST.modules.forEach((m) => m.lessons.forEach((l) => out.push({ ...l, module: m })));
    return out;
  }
  function lessonMeta(id) { return allLessonMeta().find((l) => l.id === id); }
  function nextLesson() {
    const metas = allLessonMeta();
    return metas.find((l) => !state.done[l.id]) || metas[metas.length - 1];
  }
  function loadLesson(meta) {
    if (LESSONS[meta.id]) return Promise.resolve(LESSONS[meta.id]);
    return new Promise((resolve, reject) => {
      window.CCNA_REGISTER = (lesson) => { LESSONS[lesson.id] = lesson; };
      const s = document.createElement("script");
      s.src = "./content/" + meta.file;
      s.onload = () => LESSONS[meta.id] ? resolve(LESSONS[meta.id]) : reject(new Error("Lesson did not register: " + meta.id));
      s.onerror = () => reject(new Error("Could not load " + meta.file));
      document.head.appendChild(s);
    });
  }
  function loadAllLessons() {
    return Promise.all(allLessonMeta().map((m) => loadLesson(m)));
  }

  /* ---------- router ---------- */
  const views = ["home", "plan", "course", "lesson", "cards", "practice", "resources"];
  let current = "home";
  let historyStack = [];
  function show(route, opts, pushHistory) {
    if (pushHistory !== false && route !== current) historyStack.push(current);
    current = route;
    views.forEach((v) => { $("#" + v + "View").hidden = v !== route; });
    $$(".bottom-nav button").forEach((b) => {
      if (b.dataset.route === route) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0 });
    const titles = {
      home: "Your route to certified", plan: "90-day JITL route", course: "Course map", cards: "Flashcards",
      practice: "Practice drills", resources: "Best resources", lesson: opts && opts.title || "Lesson",
    };
    $("#topbarTitle").textContent = titles[route] || "PacketPath";
    if (route === "home") renderHome();
    if (route === "plan") renderPlan();
    if (route === "course") renderCourse();
    if (route === "cards") renderCards();
    if (route === "practice") renderPracticeHome();
    if (route === "resources") renderResources();
  }

  /* ---------- home ---------- */
  function dueCards() {
    const now = Date.now();
    const due = [];
    Object.keys(state.done).forEach((lid) => {
      const meta = allLessonMeta().find((m) => m.id === lid);
      if (!meta) return;
      // card count per lesson is in manifest so we don't need lesson loaded
      for (let i = 0; i < (meta.cards || 0); i++) {
        const key = lid + "#" + i;
        const c = state.cards[key];
        if (!c || c.due <= now) due.push(key);
      }
    });
    return due;
  }
  function renderHome() {
    const metas = allLessonMeta();
    const doneCount = metas.filter((l) => state.done[l.id]).length;
    const pct = Math.round((doneCount / metas.length) * 100);
    $("#lessonsDone").textContent = doneCount;
    $("#coursePercent").textContent = pct + "%";
    $("#cardsDue").textContent = dueCards().length;
    const best = state.exams.length ? Math.max(...state.exams.map((e) => e.pct)) : null;
    $("#bestExam").textContent = best == null ? "—" : best + "%";
    $("#topbarProgress").style.width = pct + "%";

    const jitlDone = JITL_PLAN.days.filter((d) => state.jitlDone[d.day]).length;
    const jitlNext = nextJitlDay();
    $("#jitlHomeEyebrow").textContent = jitlDone === JITL_PLAN.days.length ? "90-day JITL route complete" : "Day " + jitlNext.day + " · Month " + jitlNext.month;
    $("#jitlHomeTitle").textContent = jitlNext.title;
    $("#jitlHomeFocus").textContent = jitlNext.focus;
    $("#jitlHomeProgress").textContent = jitlDone + "/" + JITL_PLAN.days.length;
    $("#jitlHomeButton").textContent = jitlDone ? "Continue JITL plan →" : "Start JITL plan →";
    $("#jitlHomeButton").onclick = () => openPlanDay(jitlNext.day);
    $("#courseHomeButton").onclick = () => show("course");

    const nxt = nextLesson();
    const started = doneCount > 0;
    $("#continueEyebrow").textContent = "Module " + nxt.module.num + " · " + nxt.module.title;
    $("#continueTitle").textContent = nxt.title;
    $("#continueGoal").textContent = nxt.blurb;
    $("#continueButton").innerHTML = (started ? "Continue" : "Start lesson") + " <span>→</span>";
    $("#continueButton").onclick = () => openLesson(nxt);

    const bars = $("#domainBars");
    bars.innerHTML = "";
    MANIFEST.modules.forEach((m) => {
      const total = m.lessons.length;
      const done = m.lessons.filter((l) => state.done[l.id]).length;
      const examLabel = m.num <= 2 ? "shared 20% domain" : m.weight + "% of exam";
      const bar = el("div", "domain-bar",
        "<header><b>" + esc(m.num + ". " + m.title) + "</b><span>" + examLabel + " · " + done + "/" + total + "</span></header>" +
        '<div class="track"><i style="width:' + Math.round((done / total) * 100) + '%"></i></div>');
      bars.appendChild(bar);
    });
  }

  /* ---------- JITL 90-day route ---------- */
  let activePlanMonth = null;
  let activePlanDay = null;

  function nextJitlDay() {
    return JITL_PLAN.days.find((day) => !state.jitlDone[day.day]) || JITL_PLAN.days[JITL_PLAN.days.length - 1];
  }

  function openPlanDay(dayNumber) {
    const day = JITL_PLAN.days.find((item) => item.day === dayNumber) || nextJitlDay();
    activePlanMonth = day.month;
    activePlanDay = day.day;
    show("plan");
  }

  function renderPlan() {
    const completed = JITL_PLAN.days.filter((d) => state.jitlDone[d.day]).length;
    const pct = Math.round((completed / JITL_PLAN.days.length) * 100);
    const next = nextJitlDay();
    if (!JITL_PLAN.days.some((d) => d.day === activePlanDay && d.month === activePlanMonth)) {
      activePlanDay = next.day;
      activePlanMonth = next.month;
    }

    $("#planDaysDone").textContent = completed;
    $("#planPercent").textContent = pct + "%";
    $("#planCurrentDay").textContent = next.day;
    $("#topbarProgress").style.width = pct + "%";

    const tabs = $("#monthTabs");
    tabs.innerHTML = "";
    JITL_PLAN.phases.forEach((phase) => {
      const button = el("button", activePlanMonth === phase.month ? "active" : "", "Month " + phase.month);
      button.type = "button";
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(activePlanMonth === phase.month));
      button.onclick = () => {
        activePlanMonth = phase.month;
        const firstOpen = JITL_PLAN.days.find((d) => d.month === phase.month && !state.jitlDone[d.day]);
        activePlanDay = (firstOpen || JITL_PLAN.days.find((d) => d.month === phase.month)).day;
        renderPlan();
      };
      tabs.appendChild(button);
    });

    renderDayFocus();
    const list = $("#planDays");
    list.innerHTML = "";
    const phase = JITL_PLAN.phases.find((p) => p.month === activePlanMonth);
    list.appendChild(el("div", "phase-heading", "<span class='eyebrow'>Days " + phase.days + "</span><h2>" + esc(phase.title) + "</h2><p>" + esc(phase.goal) + "</p>"));
    JITL_PLAN.days.filter((day) => day.month === activePlanMonth).forEach((day) => {
      const done = Boolean(state.jitlDone[day.day]);
      const row = el("button", "plan-day-row" + (done ? " done" : "") + (day.day === activePlanDay ? " current" : ""));
      row.type = "button";
      row.innerHTML =
        "<span class='plan-day-number'>" + (done ? "✓" : day.day) + "</span>" +
        "<span class='plan-day-copy'><b>" + esc(day.title) + "</b><small>" + esc(day.focus) + "</small></span>" +
        "<span class='plan-day-type'>" + esc(dayTypeLabel(day.type)) + "</span>";
      row.onclick = () => {
        activePlanDay = day.day;
        renderPlan();
        $("#dayFocus").scrollIntoView({ behavior: "smooth", block: "start" });
      };
      list.appendChild(row);
    });
  }

  function dayTypeLabel(type) {
    if (type === "learn") return "Learn";
    if (type === "lab") return "Lab";
    if (type === "subnet") return "Drill";
    if (type === "cards") return "Recall";
    if (type.indexOf("exam") === 0) return "Exam";
    if (type === "readiness") return "Check";
    return "Review";
  }

  function renderDayFocus() {
    const day = JITL_PLAN.days.find((item) => item.day === activePlanDay) || nextJitlDay();
    const box = $("#dayFocus");
    const done = Boolean(state.jitlDone[day.day]);
    const lessonNames = day.lessonIds.map((id) => lessonMeta(id)).filter(Boolean).map((meta) => meta.title);
    const videoUrl = "https://www.youtube.com/results?search_query=" + encodeURIComponent("Jeremy's IT Lab CCNA " + day.title);
    box.innerHTML =
      "<div class='day-focus-head'><div><span class='eyebrow'>Day " + day.day + " · " + esc(dayTypeLabel(day.type)) + "</span><h2>" + esc(day.title) + "</h2></div><span class='day-state " + (done ? "done" : "") + "'>" + (done ? "Complete" : "In progress") + "</span></div>" +
      "<p class='day-goal'>" + esc(day.focus) + "</p>" +
      "<ol class='day-checklist'>" +
        "<li><span>1</span><div><b>Watch the JITL lesson</b><small>Use Jeremy's lesson for the full teaching and demonstrations.</small></div></li>" +
        "<li><span>2</span><div><b>Learn it in PacketPath</b><small>" + (lessonNames.length ? esc(lessonNames.join(" + ")) : "Use the linked review tool for today's work.") + "</small></div></li>" +
        "<li><span>3</span><div><b>Finish the practical work</b><small>Do the lab or drill, then answer questions without notes.</small></div></li>" +
      "</ol>" +
      "<div class='day-actions'><a class='secondary-button' href='" + videoUrl + "' target='_blank' rel='noopener'>Watch JITL ↗</a></div>";

    const actions = $(".day-actions", box);
    actions.appendChild(buildDayAction(day));
    const complete = el("button", done ? "complete-button done" : "complete-button", done ? "✓ Day complete" : "Mark day complete");
    complete.type = "button";
    complete.onclick = () => {
      if (done) delete state.jitlDone[day.day];
      else state.jitlDone[day.day] = Date.now();
      save();
      if (!done) {
        const next = nextJitlDay();
        activePlanDay = next.day;
        activePlanMonth = next.month;
      }
      renderPlan();
    };
    actions.appendChild(complete);
  }

  function buildDayAction(day) {
    const button = el("button", "primary-button", "Open PacketPath →");
    button.type = "button";
    button.onclick = () => {
      if (day.type === "subnet") {
        show("practice");
        subnetMode = day.day === 18 ? "design" : "analyze";
        renderSubnetDrill();
        return;
      }
      if (day.type === "cards" || (day.type === "review" && !day.lessonIds.length)) {
        show("cards");
        return;
      }
      if (day.type.indexOf("exam") === 0 || day.type === "readiness") {
        show("practice");
        const size = day.type === "exam60" ? 60 : day.type === "exam40" ? 40 : 20;
        startExam(size);
        return;
      }
      const meta = lessonMeta(day.lessonIds[0]);
      if (meta) openLesson(meta);
      else show("course");
    };
    if (day.type === "subnet") button.textContent = "Start subnet drill →";
    else if (day.type === "cards" || (day.type === "review" && !day.lessonIds.length)) button.textContent = "Review flashcards →";
    else if (day.type.indexOf("exam") === 0 || day.type === "readiness") button.textContent = "Start practice exam →";
    else if (day.type === "lab") button.textContent = "Open lab lesson →";
    return button;
  }

  /* ---------- course map ---------- */
  function renderCourse() {
    const wrap = $("#moduleList");
    wrap.innerHTML = "";
    MANIFEST.modules.forEach((m) => {
      const block = el("div", "module-block");
      const done = m.lessons.filter((l) => state.done[l.id]).length;
      const domainLabel = m.num <= 2 ? "Network Fundamentals domain · 20%" : "Exam domain · " + m.weight + "%";
      block.appendChild(el("div", "module-head",
        "<div><span class='module-weight'>" + domainLabel + "</span><h2>" + esc(m.num + ". " + m.title) + "</h2></div>" +
        "<span>" + done + "/" + m.lessons.length + " passed</span>"));
      m.lessons.forEach((l, idx) => {
        const rec = state.done[l.id];
        const row = el("button", "lesson-row" + (rec ? " done" : ""));
        row.type = "button";
        row.innerHTML =
          "<span class='dot'>" + (rec ? "✓" : (idx + 1)) + "</span>" +
          "<span class='lr-copy'><b>" + esc(l.title) + "</b><small>" + esc(l.blurb) + " · ~" + l.minutes + " min</small></span>" +
          (rec ? "<span class='lr-score'>" + rec.score + "%</span>" : "");
        row.onclick = () => openLesson({ ...l, module: m });
        block.appendChild(row);
      });
      wrap.appendChild(block);
    });
  }

  /* ---------- lesson ---------- */
  let activeLessonMeta = null;
  function openLesson(meta) {
    activeLessonMeta = meta;
    show("lesson", { title: meta.title });
    const box = $("#lessonContent");
    box.innerHTML = "";
    $("#lessonLoading").hidden = false;
    loadLesson(meta).then((lesson) => {
      $("#lessonLoading").hidden = true;
      renderLesson(lesson, meta);
    }).catch((err) => {
      $("#lessonLoading").hidden = true;
      box.innerHTML = "<p class='lede'>Could not load this lesson (" + esc(err.message) + "). If you opened index.html directly, try a different browser or serve the folder with a local server.</p>";
    });
  }
  function renderLesson(lesson, meta) {
    const box = $("#lessonContent");
    box.innerHTML = "";
    const hero = el("div", "lesson-hero",
      "<p class='eyebrow'>Module " + meta.module.num + " · " + esc(meta.module.title) + "</p>" +
      "<h1>" + esc(lesson.title) + "</h1>");
    box.appendChild(hero);
    box.appendChild(el("div", "objectives",
      "<b>After this lesson you can</b><ul>" + lesson.objectives.map((o) => "<li>" + esc(o) + "</li>").join("") + "</ul>"));

    lesson.sections.forEach((sec, i) => {
      const s = el("section", "lesson-section" + (i > 0 ? "" : ""));
      s.innerHTML = "<h2>" + esc(sec.title) + "</h2><div class='section-body'>" + sec.html + "</div>";
      s.querySelector("h2").onclick = () => s.classList.toggle("collapsed");
      box.appendChild(s);
    });

    if (lesson.lab) {
      const lab = el("div", "lab-box",
        "<h2>🧪 Packet Tracer lab — " + esc(lesson.lab.title) + "</h2>" +
        "<ol>" + lesson.lab.steps.map((st) => "<li>" + st + "</li>").join("") + "</ol>" +
        "<p class='lab-note'>Build it yourself in Cisco Packet Tracer (already installed on this Mac). Typing the commands is what makes them stick.</p>");
      box.appendChild(lab);
    }

    box.appendChild(buildQuiz(lesson, meta));
  }

  /* ---------- quiz ---------- */
  function buildQuiz(lesson, meta) {
    const wrap = el("div", "quiz-block");
    wrap.innerHTML = "<h2>Lesson check</h2><p class='lede'>Score " + Math.round(PASS_MARK * 100) + "%+ to pass this lesson and unlock its flashcards.</p>";
    const answers = new Array(lesson.quiz.length).fill(null);
    const qEls = [];
    lesson.quiz.forEach((q, qi) => {
      const qBox = el("div", "quiz-q");
      qBox.appendChild(el("p", "qtext", "<small>Q" + (qi + 1) + ".</small> " + q.q));
      q.choices.forEach((c, ci) => {
        const btn = el("button", "quiz-choice", "<span class='letter'>" + "ABCD"[ci] + "</span><span>" + c + "</span>");
        btn.type = "button";
        btn.onclick = () => {
          if (qBox.dataset.locked) return;
          answers[qi] = ci;
          $$(".quiz-choice", qBox).forEach((b, i) => b.classList.toggle("sel", i === ci));
        };
        qBox.appendChild(btn);
      });
      qEls.push(qBox);
      wrap.appendChild(qBox);
    });

    const actions = el("div", "quiz-actions");
    const submit = el("button", "primary-button", "Check my answers <span>→</span>");
    submit.type = "button";
    const result = el("span", "quiz-result", "");
    actions.appendChild(submit); actions.appendChild(result);
    wrap.appendChild(actions);

    submit.onclick = () => {
      if (answers.some((a) => a === null)) { result.className = "quiz-result fail"; result.textContent = "Answer every question first."; return; }
      let right = 0;
      lesson.quiz.forEach((q, qi) => {
        const qBox = qEls[qi];
        qBox.dataset.locked = "1";
        $$(".quiz-choice", qBox).forEach((b, ci) => {
          b.classList.remove("sel");
          if (ci === q.answer) b.classList.add("correct");
          else if (ci === answers[qi]) b.classList.add("wrong");
        });
        if (answers[qi] === q.answer) right++;
        else qBox.appendChild(el("p", "quiz-explain", q.explain));
      });
      const pct = Math.round((right / lesson.quiz.length) * 100);
      const passed = right / lesson.quiz.length >= PASS_MARK;
      result.className = "quiz-result " + (passed ? "pass" : "fail");
      result.textContent = right + "/" + lesson.quiz.length + " (" + pct + "%)" + (passed ? " — passed!" : " — review and retry");
      submit.hidden = true;
      const retry = el("button", "secondary-button", "Retry quiz");
      retry.type = "button";
      retry.onclick = () => renderLesson(lesson, meta);
      actions.appendChild(retry);
      if (passed) {
        const prev = state.done[meta.id];
        if (!prev || pct > prev.score) state.done[meta.id] = { score: pct, date: Date.now() };
        save();
        celebrate(meta, pct);
      }
    };
    return wrap;
  }

  function celebrate(meta, pct) {
    const c = $("#celebration");
    $("#celebrationCopy").textContent = meta.title + " passed with " + pct + "%. Its flashcards just joined your review deck.";
    c.hidden = false;
    const metas = allLessonMeta();
    const idx = metas.findIndex((m) => m.id === meta.id);
    const nxt = metas.slice(idx + 1).find((m) => !state.done[m.id]) || metas.find((m) => !state.done[m.id]);
    $("#celebrationNext").onclick = () => { c.hidden = true; nxt ? openLesson(nxt) : show("home"); };
    $("#celebrationHome").onclick = () => { c.hidden = true; show("course"); };
  }

  /* ---------- flashcards ---------- */
  let reviewQueue = [];
  let scope = "due";
  function unlockedCardKeys() {
    const keys = [];
    allLessonMeta().forEach((meta) => {
      if (!state.done[meta.id]) return;
      for (let i = 0; i < (meta.cards || 0); i++) keys.push(meta.id + "#" + i);
    });
    return keys;
  }
  function renderCards() {
    const keys = scope === "due" ? dueCards() : shuffle(unlockedCardKeys());
    reviewQueue = shuffle(keys);
    $("#cardsMeta").textContent = reviewQueue.length + " card" + (reviewQueue.length === 1 ? "" : "s") + (scope === "due" ? " due" : " in rotation");
    if (!reviewQueue.length) {
      $("#reviewEmpty").hidden = false; $("#reviewSession").hidden = true; return;
    }
    $("#reviewEmpty").hidden = true; $("#reviewSession").hidden = false;
    showCard();
  }
  function showCard() {
    if (!reviewQueue.length) { renderCards(); return; }
    const key = reviewQueue[0];
    const [lid, idxStr] = key.split("#");
    const meta = allLessonMeta().find((m) => m.id === lid);
    loadLesson(meta).then((lesson) => {
      const card = lesson.cards[Number(idxStr)];
      const rec = state.cards[key];
      $("#reviewStatus").textContent = rec ? "Box " + rec.box : "New";
      $("#reviewPrompt").innerHTML = card.f;
      $("#reviewAnswer").innerHTML = card.b;
      $("#reviewAnswer").hidden = true;
      $("#revealAnswer").hidden = false;
      $("#gradeButtons").hidden = true;
      $("#cardStats").textContent = reviewQueue.length + " remaining · from “" + meta.title + "”";
    });
  }
  function reveal() {
    $("#reviewAnswer").hidden = false;
    $("#revealAnswer").hidden = true;
    $("#gradeButtons").hidden = false;
  }
  function grade(g) {
    const key = reviewQueue.shift();
    const rec = state.cards[key] || { box: 0 };
    if (g === "again") { rec.box = 1; reviewQueue.push(key); }
    else if (g === "good") rec.box = Math.min(rec.box + 1, 5);
    else rec.box = Math.min(rec.box + 2, 5);
    rec.due = Date.now() + BOX_DAYS[rec.box] * DAY + (g === "again" ? 0 : rnd(0, 6) * 60 * 60 * 1000);
    state.cards[key] = rec;
    save();
    showCard();
  }

  /* ---------- practice: subnetting trainer ---------- */
  function maskFromPrefix(p) {
    const m = [];
    for (let i = 0; i < 4; i++) {
      const bits = Math.max(0, Math.min(8, p - i * 8));
      m.push(256 - Math.pow(2, 8 - bits));
    }
    return m.join(".");
  }
  function ipToInt(ip) { return ip.split(".").reduce((a, o) => a * 256 + Number(o), 0); }
  function intToIp(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join("."); }
  function randomIpPrefix() {
    const p = rnd(20, 30);
    const ip = [rnd(1, 223), rnd(0, 255), rnd(0, 255), rnd(1, 254)];
    if (ip[0] === 127) ip[0] = 128;
    return { ip: ip.join("."), p };
  }
  function subnetFacts(ip, p) {
    const size = Math.pow(2, 32 - p);
    const net = Math.floor(ipToInt(ip) / size) * size;
    const bcast = net + size - 1;
    return {
      network: intToIp(net), broadcast: intToIp(bcast),
      first: intToIp(net + 1), last: intToIp(bcast - 1),
      hosts: size - 2, mask: maskFromPrefix(p), size, netInt: net,
    };
  }
  let subnetMode = "analyze";
  function renderPracticeHome() {
    $("#practiceBody").innerHTML = "";
    $$("#subnetModes button").forEach((b) => {
      b.classList.remove("active");
      b.onclick = () => { subnetMode = b.dataset.mode; renderSubnetDrill(); };
    });
    $$("#examSizes button").forEach((b) => {
      b.onclick = () => startExam(Number(b.dataset.size));
    });
  }
  function renderSubnetDrill() {
    $$("#subnetModes button").forEach((b) => b.classList.toggle("active", b.dataset.mode === subnetMode));
    const body = $("#practiceBody");
    body.innerHTML = "";
    const card = el("div", "drill-card");
    body.appendChild(card);
    newSubnetQuestion(card);
    card.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function newSubnetQuestion(card) {
    const { ip, p } = randomIpPrefix();
    const f = subnetFacts(ip, p);
    let qHtml, fields, solution, checker;

    if (subnetMode === "analyze") {
      qHtml = "A host is configured as <code>" + ip + "/" + p + "</code>. Work out the subnet.";
      fields = [
        { id: "network", label: "Network address", answer: f.network },
        { id: "broadcast", label: "Broadcast address", answer: f.broadcast },
        { id: "hosts", label: "Usable hosts", answer: String(f.hosts) },
      ];
      solution = "<b>/" + p + "</b> → mask <b>" + f.mask + "</b>, block size <b>" + f.size + "</b> in the interesting octet.<br>Network <b>" + f.network + "</b> · broadcast <b>" + f.broadcast + "</b> · usable range <b>" + f.first + " – " + f.last + "</b> (" + f.hosts + " hosts).";
    } else if (subnetMode === "mask") {
      if (Math.random() < 0.5) {
        qHtml = "Write the dotted-decimal mask for <code>/" + p + "</code>.";
        fields = [{ id: "mask", label: "Subnet mask", answer: f.mask }];
      } else {
        qHtml = "Write the prefix length for mask <code>" + f.mask + "</code>. (Just the number.)";
        fields = [{ id: "prefix", label: "Prefix length", answer: String(p), alt: ["/" + p] }];
      }
      solution = "/" + p + " = " + p + " ones → <b>" + f.mask + "</b>. Memorise the ladder: 128, 192, 224, 240, 248, 252, 254, 255.";
    } else if (subnetMode === "design") {
      const need = pick([2, 6, 12, 25, 50, 100, 200, 400, 900, 2000]);
      let bits = 1; while (Math.pow(2, bits) - 2 < need) bits++;
      const pref = 32 - bits;
      qHtml = "You need a subnet with at least <b>" + need + "</b> usable hosts. What is the longest prefix (smallest subnet) that works?";
      fields = [{ id: "prefix", label: "Prefix (e.g. /26)", answer: "/" + pref, alt: [String(pref)] }];
      solution = "Need " + need + " hosts → 2<sup>h</sup> − 2 ≥ " + need + " → h = " + bits + " host bits → prefix <b>/" + pref + "</b> (" + (Math.pow(2, bits) - 2) + " usable).";
    } else { // member
      const other = Math.random() < 0.5
        ? intToIp(f.netInt + rnd(1, f.size - 2))                                 // same subnet
        : intToIp(Math.min(4294967295 - f.size, f.netInt + f.size + rnd(0, f.size - 1))); // neighbour subnet
      const same = subnetFacts(other, p).network === f.network;
      qHtml = "Hosts <code>" + ip + "/" + p + "</code> and <code>" + other + "/" + p + "</code> — same subnet? (yes/no)";
      fields = [{ id: "same", label: "yes or no", answer: same ? "yes" : "no", alt: same ? ["y"] : ["n"] }];
      solution = "Subnet of " + ip + "/" + p + " is <b>" + f.network + "</b>; subnet of " + other + "/" + p + " is <b>" + subnetFacts(other, p).network + "</b> → <b>" + (same ? "same" : "different") + "</b> subnet." + (same ? "" : " Traffic between them must go through a router.");
    }

    card.innerHTML = "<h3>" + { analyze: "Analyze a subnet", mask: "Prefix ↔ mask", design: "Design for N hosts", member: "Same subnet?" }[subnetMode] + "</h3>" +
      "<p class='drill-q'>" + qHtml + "</p>";
    const fwrap = el("div", "drill-fields");
    fields.forEach((fl) => {
      const lab = el("label", null, fl.label);
      const inp = document.createElement("input");
      inp.autocomplete = "off"; inp.spellcheck = false; inp.dataset.answer = fl.answer;
      inp.dataset.alt = JSON.stringify(fl.alt || []);
      lab.appendChild(inp);
      fwrap.appendChild(lab);
    });
    card.appendChild(fwrap);
    const actions = el("div", "quiz-actions");
    const check = el("button", "primary-button", "Check <span>→</span>"); check.type = "button";
    const next = el("button", "secondary-button", "New question"); next.type = "button";
    actions.appendChild(check); actions.appendChild(next);
    card.appendChild(actions);
    const score = el("p", "drill-score", "Session score: " + state.subnetScore.right + "/" + state.subnetScore.total);
    card.appendChild(score);

    const inputs = $$("input", fwrap);
    inputs[0].focus();
    checker = () => {
      let all = true;
      inputs.forEach((inp) => {
        const val = inp.value.trim().toLowerCase().replace(/\s+/g, "");
        const ok = val === inp.dataset.answer.toLowerCase() || JSON.parse(inp.dataset.alt).some((a) => val === String(a).toLowerCase());
        inp.className = ok ? "ok" : "no";
        if (!ok) all = false;
      });
      state.subnetScore.total++;
      if (all) state.subnetScore.right++;
      save();
      score.textContent = "Session score: " + state.subnetScore.right + "/" + state.subnetScore.total;
      if (!card.querySelector(".drill-solution")) card.insertBefore(el("div", "drill-solution", solution), actions);
      check.hidden = true;
    };
    check.onclick = checker;
    inputs.forEach((inp) => inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !check.hidden) checker(); }));
    next.onclick = () => newSubnetQuestion(card);
  }

  /* ---------- practice: exam simulator ---------- */
  let examTimer = null;
  function startExam(size) {
    const body = $("#practiceBody");
    body.innerHTML = "<div class='loading-state'>Loading question bank…</div>";
    loadAllLessons().then(() => {
      // build weighted pool
      const pool = [];
      MANIFEST.modules.forEach((m) => {
        const qs = [];
        m.lessons.forEach((l) => {
          (LESSONS[l.id].quiz || []).forEach((q) => qs.push({ ...q, module: m.num, mTitle: m.title }));
        });
        pool.push({ weight: m.examWeight || m.weight, qs: shuffle(qs) });
      });
      const totalW = pool.reduce((a, p) => a + p.weight, 0);
      let questions = [];
      pool.forEach((p) => {
        const n = Math.round((p.weight / totalW) * size);
        questions = questions.concat(p.qs.slice(0, n));
      });
      questions = shuffle(questions).slice(0, size);
      runExam(questions, size);
    }).catch(() => { body.innerHTML = "<p class='lede'>Could not load the question bank.</p>"; });
  }
  function runExam(questions, size) {
    const body = $("#practiceBody");
    body.innerHTML = "";
    const secondsTotal = size * 72; // ~1.2 min per question, like the real exam pace
    let remaining = secondsTotal;
    const head = el("div", "exam-head", "<span>" + questions.length + " questions · pass ≈ 82%</span><span class='exam-timer' id='examTimer'></span>");
    body.appendChild(head);
    const answers = new Array(questions.length).fill(null);
    const qEls = [];
    questions.forEach((q, qi) => {
      const qBox = el("div", "quiz-q");
      qBox.appendChild(el("p", "qtext", "<small>Q" + (qi + 1) + " · " + esc(q.mTitle) + "</small><br>" + q.q));
      q.choices.forEach((c, ci) => {
        const btn = el("button", "quiz-choice", "<span class='letter'>" + "ABCD"[ci] + "</span><span>" + c + "</span>");
        btn.type = "button";
        btn.onclick = () => {
          if (qBox.dataset.locked) return;
          answers[qi] = ci;
          $$(".quiz-choice", qBox).forEach((b, i) => b.classList.toggle("sel", i === ci));
        };
        qBox.appendChild(btn);
      });
      qEls.push(qBox); body.appendChild(qBox);
    });
    const actions = el("div", "quiz-actions");
    const submit = el("button", "primary-button", "Submit exam <span>→</span>"); submit.type = "button";
    actions.appendChild(submit);
    body.appendChild(actions);

    const timerEl = $("#examTimer");
    const tick = () => {
      const m = Math.floor(remaining / 60), s = remaining % 60;
      timerEl.textContent = m + ":" + String(s).padStart(2, "0");
      timerEl.classList.toggle("low", remaining < 120);
      if (remaining-- <= 0) finish();
    };
    tick();
    examTimer = setInterval(tick, 1000);

    function finish() {
      clearInterval(examTimer);
      let right = 0;
      const perModule = {};
      questions.forEach((q, qi) => {
        const qBox = qEls[qi];
        qBox.dataset.locked = "1";
        $$(".quiz-choice", qBox).forEach((b, ci) => {
          b.classList.remove("sel");
          if (ci === q.answer) b.classList.add("correct");
          else if (ci === answers[qi]) b.classList.add("wrong");
        });
        perModule[q.mTitle] = perModule[q.mTitle] || { r: 0, t: 0 };
        perModule[q.mTitle].t++;
        if (answers[qi] === q.answer) { right++; perModule[q.mTitle].r++; }
        else qBox.appendChild(el("p", "quiz-explain", q.explain));
      });
      const pct = Math.round((right / questions.length) * 100);
      state.exams.push({ pct, size: questions.length, date: Date.now() });
      save();
      const sum = el("div", "exam-summary",
        "<h2>" + (pct >= 82 ? "That's a pass 🎉" : "Not yet — keep drilling") + "</h2>" +
        "<div class='big'>" + pct + "%</div>" +
        "<p class='lede'>" + right + "/" + questions.length + " correct. The real exam pass mark hovers around 82%.</p>" +
        Object.keys(perModule).map((k) => {
          const v = perModule[k];
          return "<div class='domain-bar'><header><b>" + esc(k) + "</b><span>" + v.r + "/" + v.t + "</span></header><div class='track'><i style='width:" + Math.round((v.r / v.t) * 100) + "%'></i></div></div>";
        }).join(""));
      body.insertBefore(sum, head.nextSibling);
      submit.hidden = true;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    submit.onclick = () => {
      if (answers.some((a) => a === null) && !confirm("Some questions are unanswered. Submit anyway?")) return;
      finish();
    };
  }

  /* ---------- resources ---------- */
  function renderResources() {
    $("#resourcesBody").innerHTML = window.CCNA_RESOURCES_HTML;
  }

  /* ---------- theme & nav wiring ---------- */
  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    $("#themeButton").textContent = state.theme === "dark" ? "☼" : "☾";
  }
  $("#themeButton").onclick = () => { state.theme = state.theme === "dark" ? "light" : "dark"; save(); applyTheme(); };
  $("#resourcesButton").onclick = () => show("resources");
  $("#backButton").onclick = () => {
    if (examTimer) clearInterval(examTimer);
    const prev = historyStack.pop() || "home";
    show(prev, null, false);
  };
  $$(".bottom-nav button").forEach((b) => {
    b.onclick = () => { if (examTimer) clearInterval(examTimer); show(b.dataset.route); };
  });
  $("#revealAnswer").onclick = reveal;
  $("#reviewCard").onclick = () => { if ($("#revealAnswer").hidden === false) reveal(); };
  $$("#gradeButtons button").forEach((b) => { b.onclick = () => grade(b.dataset.grade); });
  $$("input[name=cardScope]").forEach((r) => {
    r.onchange = () => { scope = r.value; renderCards(); };
  });

  applyTheme();
  show("home", null, false);
})();
