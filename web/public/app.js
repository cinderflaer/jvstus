(() => {
  "use strict";

  const PRESETS = {
    ui_stage: `#!/usr/bin/env jvstus
# Interactive Scratch + Native UI Demo (jvstus v0.4)

neuerfall draw_scene, n: int
  ui clear_stage, "canvas"
  ui draw_rect, "canvas", 20, 20, 220, 110, "#2C2B28"
  prod offset, n, 18
  mas cx, 60, offset
  ui draw_circle, "canvas", cx, 75, 24, "#D97757"
  ui draw_line, "canvas", 20, 130, 240, 130, "#6CA97F"
efraumas

neuerfall update_count, next: int
  fall next, >, 10
    eli next: int, 10
  efraumas
  fall next, <, 0
    eli next: int, 0
  efraumas
  mas lbl, "Count: ", str(next)
  ui set, "lbl_count", lbl
  ui set, "sld_count", next
  ui set, "prog", next
  draw_scene next
efraumas

neuerfall on_plus
  eli cur: int, ui_val("sld_count")
  mas next, cur, 1
  update_count next
efraumas

neuerfall on_reset
  update_count 0
efraumas

neuerfall on_name, val: str
  eli regal: list, []
  eli regal[23], val
  mas lbl, "Hero (Layer 23): ", val
  ui set, "lbl_hero", lbl
  ui set, "layers", regal
efraumas

neuerfall on_dark, state: bool
  fall state
    ui set, "mode_badge", "DARK"
  efraumas
  fall state, ==, false
    ui set, "mode_badge", "LIGHT"
  efraumas
efraumas

neuerfall on_slider, v: int
  update_count v
efraumas

neuerfall on_rage
  bait rage, "you clicked the rage button"
efraumas

eli init_layers: list, []
eli init_layers[23], "Diamond"

ui window, "jvstus v0.4 UI Demo", 640, 560, "dark"
ui title, "hdr", "jvstus Native UI + Stage"
ui badge, "mode_badge", "DARK", "ok"
ui text, "lbl_count", "Count: 0"
ui text, "lbl_hero", "Hero (Layer 23): Alice"
ui button, "btn_plus", "+1 Counter", "on_plus"
ui button, "btn_reset", "Reset", "on_reset"
ui button, "btn_rage", "Bait Rage", "on_rage"
ui input, "in_hero", "Hero Name", "Alice", "on_name"
ui toggle, "tog_dark", "Dark Badge", true, "on_dark"
ui slider, "sld_count", "Level", 0, 0, 10, "on_slider"
ui progress, "prog", 0, 10
ui list, "layers", init_layers
ui stage, "canvas", 280, 150
draw_scene 0
ui show`,

    layers: `#!/usr/bin/env jvstus
# Lists & 1-based Scratch layers/columns
eli regal: list, []
eli regal[23], "Hallo Ebene 23"
bob "Ebene 23:", regal[23]
bob "Leere Ebene 1:", regal[1]
bob "Laenge:", len(regal)

eli welt: list, []
eli welt[23][4], "Diamant"
bob "Ebene 23, Spalte 4:", welt[23][4]

eli rucksack: list, ["Brot", "Apfel"]
mas rucksack, "Kompass"
bob "Rucksack:", rucksack
bob "Hat Apfel:", has(rucksack, "Apfel")
bob "Position Kompass:", find(rucksack, "Kompass")

eli sortiert: list, insert(rucksack, 1, "Karte")
bob "Nach insert:", sortiert
eli ohne_brot: list, remove(sortiert, 2)
bob "Nach remove:", ohne_brot

bob "Wuerfel (1..6):", pick(1, 6)
bob "Zeichen 1 von Äpfel:", "Äpfel"[1], "Laenge:", len("Äpfel")
veg 0`,

    countdown: `#!/usr/bin/env jvstus
# Countdown, math, functions & Scratch loops
neuerfall greet, who: str
  bob "Servus,", who
efraumas

greet "jvstus"

eli n: int, 5
eli total: int, 0
veganos n, >, 0
  bob "Countdown:", n
  mas total, n
  mas n, -1
efraumas

prod doubled, total, 2
fall doubled, >=, 30
  bob "Summe:", total, "Doppelt:", doubled
efraumas

eli sum100: int, 0
veganos 100
  mas sum100, 1
efraumas
bob "100x:", sum100
veg 0`,

    bait_rage: `#!/usr/bin/env jvstus
# Deliberate crash with bait rage
bob "Before rage..."
bait rage, "Keyboard flipped across the room"
bob "Unreachable"`,
  };

  const editor = document.getElementById("code-editor");
  const codeHighlight = document.getElementById("code-highlight");
  const gutter = document.getElementById("line-gutter");
  const editorMeta = document.getElementById("editor-meta");
  const stdinInput = document.getElementById("stdin-input");
  const stdinCount = document.getElementById("stdin-count");
  const presetSelect = document.getElementById("preset-select");
  const runBtn = document.getElementById("run-btn");
  const resetUiBtn = document.getElementById("reset-ui-btn");
  const loadUiPresetBtn = document.getElementById("load-ui-preset-btn");
  const navPlayground = document.getElementById("nav-playground");
  const navDocs = document.getElementById("nav-docs");
  const langDeBtn = document.getElementById("lang-de");
  const langEnBtn = document.getElementById("lang-en");
  const playgroundView = document.getElementById("playground-view");
  const docsView = document.getElementById("docs-view");
  const topbarTagline = document.getElementById("topbar-tagline");
  const presetLabel = document.getElementById("preset-label");
  const playgroundOnlyEls = document.querySelectorAll(".playground-only");
  const previewBody = document.getElementById("preview-body");
  const previewMeta = document.getElementById("preview-meta");
  const consoleBody = document.getElementById("console-body");
  const exitPill = document.getElementById("exit-pill");
  const durationEl = document.getElementById("duration-ms");
  const eventCountEl = document.getElementById("event-count");

  let events = [];
  let runSeq = 0;
  let inputDebounceTimer = null;
  let sliderDebounceTimer = null;
  const seed = 421337;

  const UI_STRINGS = {
    en: {
      tagline: "esoteric bullshit scripting language",
      docsNav: "Docs",
      preset: "Preset",
      resetUi: "Reset UI",
      runTitle: "Run program (Ctrl+Enter)",
      resetTitle: "Clear replayed UI events and re-run",
    },
    de: {
      tagline: "esoterische Blödsinn-Skriptsprache",
      docsNav: "Doku",
      preset: "Vorlage",
      resetUi: "UI zurücksetzen",
      runTitle: "Programm ausführen (Strg+Enter)",
      resetTitle: "UI-Events leeren und neu starten",
    },
  };

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem("jvstus_lang");
      if (saved === "de" || saved === "en") return saved;
    } catch {}
    const navLang = (navigator.language || "en").toLowerCase();
    return navLang.startsWith("de") ? "de" : "en";
  }

  let currentLang = detectInitialLang();
  let currentView =
    window.location.hash === "#docs" ||
    window.location.pathname === "/docs" ||
    window.location.pathname === "/docs/"
      ? "docs"
      : "playground";

  function applyLang(lang) {
    currentLang = lang === "de" ? "de" : "en";
    try {
      localStorage.setItem("jvstus_lang", currentLang);
    } catch {}
    document.documentElement.lang = currentLang;

    const s = UI_STRINGS[currentLang];
    if (topbarTagline) topbarTagline.textContent = s.tagline;
    if (navDocs) navDocs.textContent = s.docsNav;
    if (presetLabel) presetLabel.textContent = s.preset;
    if (resetUiBtn) {
      resetUiBtn.textContent = s.resetUi;
      resetUiBtn.title = s.resetTitle;
    }
    if (runBtn) runBtn.title = s.runTitle;

    langDeBtn?.classList.toggle("active", currentLang === "de");
    langEnBtn?.classList.toggle("active", currentLang === "en");

    if (window.JVSTUS_DOCS && docsView) {
      window.JVSTUS_DOCS.renderDocs(
        docsView,
        currentLang,
        tryInPlayground,
        () => setView("playground", true)
      );
    }
  }

  function setView(view, updateUrl) {
    currentView = view === "docs" ? "docs" : "playground";
    const isDocs = currentView === "docs";

    if (playgroundView) playgroundView.hidden = isDocs;
    if (docsView) docsView.hidden = !isDocs;
    navPlayground?.classList.toggle("active", !isDocs);
    navDocs?.classList.toggle("active", isDocs);
    for (const el of playgroundOnlyEls) {
      el.classList.toggle("is-hidden", isDocs);
    }

    if (isDocs && docsView) {
      docsView.scrollTop = 0;
    }

    if (updateUrl) {
      const nextUrl = isDocs ? "/#docs" : "/";
      if (window.location.pathname + window.location.hash !== nextUrl) {
        window.history.pushState(null, "", nextUrl);
      }
    }
  }

  function tryInPlayground(code) {
    events = [];
    updateEventBadge();
    editor.value = code;
    updateGutter();
    setView("playground", true);
    executeProgram();
  }

  function syncEditorHighlight() {
    if (window.JVSTUS_HL && codeHighlight) {
      window.JVSTUS_HL.renderHighlightedJvstus(codeHighlight, editor.value);
      codeHighlight.scrollTop = editor.scrollTop;
      codeHighlight.scrollLeft = editor.scrollLeft;
    }
  }

  function updateGutter() {
    const lineCount = Math.max(1, editor.value.split("\n").length);
    const nums = [];
    for (let i = 1; i <= lineCount; i++) nums.push(i);
    gutter.textContent = nums.join("\n");
    editorMeta.textContent = `${lineCount} line${lineCount === 1 ? "" : "s"}`;
    syncEditorHighlight();
  }

  function updateStdinMeta() {
    const raw = stdinInput.value;
    const lines = raw === "" ? [] : raw.split(/\r?\n/);
    stdinCount.textContent = `${lines.length} line${lines.length === 1 ? "" : "s"}`;
  }

  function updateEventBadge() {
    if (events.length === 0) {
      eventCountEl.hidden = true;
      return;
    }
    eventCountEl.hidden = false;
    eventCountEl.textContent = `${events.length} event${events.length === 1 ? "" : "s"}`;
  }

  function getStdinLines() {
    if (!stdinInput.value) return [];
    return stdinInput.value.split(/\r?\n/).slice(0, 64);
  }

  function setRunningState(running) {
    runBtn.disabled = running;
    resetUiBtn.disabled = running;
    if (running) {
      exitPill.className = "metric-pill";
      exitPill.textContent = "running…";
    }
  }

  function renderConsole(result) {
    consoleBody.replaceChildren();

    const stdout = Array.isArray(result.stdout) ? result.stdout : [];
    for (const line of stdout) {
      const pre = document.createElement("pre");
      pre.className = "stdout-line";
      pre.textContent = String(line);
      consoleBody.appendChild(pre);
    }

    if (result.error) {
      const errBox = document.createElement("div");
      errBox.className = "error-box";
      errBox.textContent = String(result.error);
      consoleBody.appendChild(errBox);
    }

    if (stdout.length === 0 && !result.error) {
      const empty = document.createElement("div");
      empty.className = "console-placeholder";
      empty.textContent = "(no output)";
      consoleBody.appendChild(empty);
    }

    const ok = Boolean(result.ok) && !result.error;
    const exitCode = result.exit_code ?? (ok ? 0 : 1);
    exitPill.className = ok ? "metric-pill ok" : "metric-pill err";
    exitPill.textContent = `exit ${exitCode}`;
    durationEl.textContent =
      typeof result.duration_ms === "number" ? `${result.duration_ms} ms` : "—";
  }

  function renderEmptyPreview() {
    previewMeta.textContent = "idle";
    previewBody.replaceChildren();

    const empty = document.createElement("div");
    empty.className = "empty-state";

    const title = document.createElement("p");
    title.className = "empty-title";
    title.textContent = "No UI window open";

    const hint = document.createElement("p");
    hint.className = "empty-hint";
    hint.append("Add ");
    const c1 = document.createElement("code");
    c1.textContent = "ui window";
    hint.append(c1, " and ");
    const c2 = document.createElement("code");
    c2.textContent = "ui show";
    hint.append(c2, " to render an interactive native window preview.");

    const btn = document.createElement("button");
    btn.className = "btn btn-ghost";
    btn.type = "button";
    btn.textContent = "Load Native UI + Stage";
    btn.addEventListener("click", () => {
      presetSelect.value = "ui_stage";
      loadPreset("ui_stage");
    });

    empty.append(title, hint, btn);
    previewBody.appendChild(empty);
  }

  function pushEventAndRun(ev) {
    events.push(ev);
    if (events.length > 256) events = events.slice(events.length - 256);
    updateEventBadge();
    executeProgram();
  }

  function drawStageCanvas(canvas, widget) {
    const w = Math.max(1, Number(widget.width) || 320);
    const h = Math.max(1, Number(widget.height) || 160);
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    const shapes = Array.isArray(widget.shapes) ? widget.shapes : [];
    for (const s of shapes) {
      const kind = s.kind || s.type;
      const color = typeof s.color === "string" && s.color ? s.color : "#D97757";
      ctx.fillStyle = color;
      ctx.strokeStyle = color;

      if (kind === "rect") {
        ctx.fillRect(Number(s.x) || 0, Number(s.y) || 0, Number(s.w) || 0, Number(s.h) || 0);
      } else if (kind === "circle") {
        ctx.beginPath();
        ctx.arc(
          Number(s.cx) || 0,
          Number(s.cy) || 0,
          Math.max(0, Number(s.r) || 0),
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else if (kind === "line") {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(Number(s.x1) || 0, Number(s.y1) || 0);
        ctx.lineTo(Number(s.x2) || 0, Number(s.y2) || 0);
        ctx.stroke();
      }
    }
  }

  function renderWidget(w) {
    const kind = String(w.kind || w.type || "").toLowerCase();

    if (kind === "title") {
      const el = document.createElement("h2");
      el.className = "w-title";
      el.textContent = String(w.text ?? "");
      return el;
    }

    if (kind === "text") {
      const el = document.createElement("p");
      el.className = "w-text";
      el.textContent = String(w.text ?? "");
      return el;
    }

    if (kind === "button") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "w-button";
      btn.textContent = String(w.label ?? w.text ?? w.id);
      btn.addEventListener("click", () => {
        pushEventAndRun({ type: "click", id: String(w.id) });
      });
      return btn;
    }

    if (kind === "input") {
      const wrap = document.createElement("div");
      wrap.className = "w-field";

      const label = document.createElement("label");
      label.className = "w-label";
      label.textContent = String(w.label ?? w.id);

      const input = document.createElement("input");
      input.type = "text";
      input.className = "w-input";
      input.value = String(w.value ?? "");
      input.setAttribute("aria-label", label.textContent);

      let lastSent = input.value;
      const emit = () => {
        if (input.value === lastSent) return;
        lastSent = input.value;
        pushEventAndRun({ type: "input", id: String(w.id), value: input.value });
      };

      input.addEventListener("input", () => {
        clearTimeout(inputDebounceTimer);
        inputDebounceTimer = setTimeout(emit, 220);
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          clearTimeout(inputDebounceTimer);
          emit();
        }
      });
      input.addEventListener("blur", () => {
        clearTimeout(inputDebounceTimer);
        emit();
      });

      wrap.append(label, input);
      return wrap;
    }

    if (kind === "toggle") {
      const checked = Boolean(w.checked);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "w-toggle";
      btn.setAttribute("role", "switch");
      btn.setAttribute("aria-checked", checked ? "true" : "false");

      const track = document.createElement("span");
      track.className = "w-toggle-track";
      const thumb = document.createElement("span");
      thumb.className = "w-toggle-thumb";
      track.appendChild(thumb);

      const label = document.createElement("span");
      label.textContent = String(w.label ?? w.id);

      btn.append(track, label);
      btn.addEventListener("click", () => {
        pushEventAndRun({ type: "toggle", id: String(w.id) });
      });
      return btn;
    }

    if (kind === "slider") {
      const wrap = document.createElement("div");
      wrap.className = "w-field";

      const label = document.createElement("label");
      label.className = "w-label";
      label.textContent = String(w.label ?? w.id);

      const row = document.createElement("div");
      row.className = "w-slider-row";

      const slider = document.createElement("input");
      slider.type = "range";
      slider.className = "w-slider";
      slider.min = String(w.min ?? 0);
      slider.max = String(w.max ?? 100);
      slider.value = String(w.value ?? slider.min);
      slider.setAttribute("aria-label", label.textContent);

      const valEl = document.createElement("span");
      valEl.className = "w-slider-val";
      valEl.textContent = slider.value;

      slider.addEventListener("input", () => {
        valEl.textContent = slider.value;
        clearTimeout(sliderDebounceTimer);
        sliderDebounceTimer = setTimeout(() => {
          pushEventAndRun({ type: "slider", id: String(w.id), value: Number(slider.value) });
        }, 120);
      });

      slider.addEventListener("change", () => {
        clearTimeout(sliderDebounceTimer);
        pushEventAndRun({ type: "slider", id: String(w.id), value: Number(slider.value) });
      });

      row.append(slider, valEl);
      wrap.append(label, row);
      return wrap;
    }

    if (kind === "progress") {
      const value = Number(w.value) || 0;
      const max = Math.max(1, Number(w.max) || 100);
      const pct = Math.max(0, Math.min(100, (value / max) * 100));

      const wrap = document.createElement("div");
      wrap.className = "w-progress-wrap";

      const track = document.createElement("div");
      track.className = "w-progress-track";
      const fill = document.createElement("div");
      fill.className = "w-progress-fill";
      fill.style.width = `${pct}%`;
      track.appendChild(fill);

      const label = document.createElement("span");
      label.className = "w-progress-label";
      label.textContent = `${value} / ${max}`;

      wrap.append(track, label);
      return wrap;
    }

    if (kind === "badge") {
      const tone = String(w.tone || "neutral").toLowerCase();
      const span = document.createElement("span");
      span.className = `w-badge tone-${tone}`;
      span.textContent = String(w.text ?? w.id);
      return span;
    }

    if (kind === "list" || kind === "listview") {
      const table = document.createElement("table");
      table.className = "w-list";

      const thead = document.createElement("thead");
      const hrow = document.createElement("tr");
      const th1 = document.createElement("th");
      th1.textContent = "Layer";
      const th2 = document.createElement("th");
      th2.textContent = `Value (len ${w.total_len ?? 0})`;
      hrow.append(th1, th2);
      thead.appendChild(hrow);
      table.appendChild(thead);

      const tbody = document.createElement("tbody");
      const rows = Array.isArray(w.rows) ? w.rows : [];
      if (rows.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 2;
        td.textContent = "(empty list)";
        tr.appendChild(td);
        tbody.appendChild(tr);
      } else {
        for (const r of rows) {
          const tr = document.createElement("tr");
          const tdIdx = document.createElement("td");
          tdIdx.className = "w-list-idx";
          tdIdx.textContent = `[${r.index}]`;
          const tdVal = document.createElement("td");
          tdVal.textContent = String(r.text ?? "");
          tr.append(tdIdx, tdVal);
          tbody.appendChild(tr);
        }
      }
      table.appendChild(tbody);
      return table;
    }

    if (kind === "stage") {
      const wrap = document.createElement("div");
      wrap.className = "w-stage-wrap";
      const canvas = document.createElement("canvas");
      canvas.className = "w-stage-canvas";
      drawStageCanvas(canvas, w);
      wrap.appendChild(canvas);
      return wrap;
    }

    return null;
  }

  function renderUiPreview(ui) {
    if (!ui || !ui.open) {
      renderEmptyPreview();
      return;
    }

    const activeId = document.activeElement?.className === "w-input"
      ? document.activeElement.getAttribute("aria-label")
      : null;

    previewMeta.textContent = `${ui.width}×${ui.height} · ${ui.dark ? "dark" : "light"}`;
    previewBody.replaceChildren();

    const win = document.createElement("div");
    win.className = ui.dark ? "native-window dark" : "native-window light";

    const bar = document.createElement("div");
    bar.className = "native-titlebar";

    const title = document.createElement("span");
    title.className = "native-title";
    title.textContent = String(ui.title || "jvstus");

    const dims = document.createElement("span");
    dims.className = "native-dims";
    dims.textContent = `${ui.width} × ${ui.height}`;

    bar.append(title, dims);

    const content = document.createElement("div");
    content.className = "native-content";

    const widgets = Array.isArray(ui.widgets) ? ui.widgets : [];
    for (const w of widgets) {
      const node = renderWidget(w);
      if (node) content.appendChild(node);
    }

    win.append(bar, content);
    previewBody.appendChild(win);

    if (activeId) {
      const match = previewBody.querySelector(`input.w-input[aria-label="${CSS.escape(activeId)}"]`);
      if (match) match.focus();
    }
  }

  async function executeProgram() {
    const seq = ++runSeq;
    setRunningState(true);

    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: editor.value,
          stdin: getStdinLines(),
          events,
          seed,
        }),
      });

      const data = await res.json();
      if (seq !== runSeq) return;

      renderConsole(data);
      renderUiPreview(data.ui || null);
    } catch (err) {
      if (seq !== runSeq) return;
      renderConsole({
        ok: false,
        exit_code: 1,
        stdout: [],
        error: `Network error: ${err instanceof Error ? err.message : String(err)}`,
        ui: null,
        duration_ms: 0,
      });
    } finally {
      if (seq === runSeq) setRunningState(false);
    }
  }

  function loadPreset(key) {
    const src = PRESETS[key];
    if (!src) return;
    events = [];
    updateEventBadge();
    editor.value = src;
    updateGutter();
    executeProgram();
  }

  editor.addEventListener("input", updateGutter);
  editor.addEventListener("scroll", () => {
    gutter.scrollTop = editor.scrollTop;
    if (codeHighlight) {
      codeHighlight.scrollTop = editor.scrollTop;
      codeHighlight.scrollLeft = editor.scrollLeft;
    }
  });
  editor.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      executeProgram();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const start = editor.selectionStart;
      const end = editor.selectionEnd;
      editor.setRangeText("  ", start, end, "end");
      updateGutter();
    }
  });

  stdinInput.addEventListener("input", updateStdinMeta);

  presetSelect.addEventListener("change", () => {
    loadPreset(presetSelect.value);
  });

  runBtn.addEventListener("click", () => {
    executeProgram();
  });

  resetUiBtn.addEventListener("click", () => {
    events = [];
    updateEventBadge();
    executeProgram();
  });

  if (loadUiPresetBtn) {
    loadUiPresetBtn.addEventListener("click", () => {
      presetSelect.value = "ui_stage";
      loadPreset("ui_stage");
    });
  }

  navPlayground?.addEventListener("click", () => setView("playground", true));
  navDocs?.addEventListener("click", () => setView("docs", true));
  langDeBtn?.addEventListener("click", () => applyLang("de"));
  langEnBtn?.addEventListener("click", () => applyLang("en"));

  window.addEventListener("popstate", () => {
    const isDocs =
      window.location.hash === "#docs" ||
      window.location.pathname === "/docs" ||
      window.location.pathname === "/docs/";
    setView(isDocs ? "docs" : "playground", false);
  });

  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#docs") setView("docs", false);
    else if (window.location.pathname !== "/docs" && window.location.pathname !== "/docs/") {
      setView("playground", false);
    }
  });

  updateStdinMeta();
  applyLang(currentLang);
  setView(currentView, false);
  loadPreset("ui_stage");
})();
