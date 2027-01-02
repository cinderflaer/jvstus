(() => {
  "use strict";

  const PRESETS = {
    aley_cube3d: `#!/usr/bin/env jvstus
# Interactive 3D Wireframe Cube — Drag mouse to rotate! (v0.8.3)
Import Math

NeuerFall DrawCube, Ax, Ay
  Eli Verts, [[-60, -60, -60], [60, -60, -60], [60, 60, -60], [-60, 60, -60], [-60, -60, 60], [60, -60, 60], [60, 60, 60], [-60, 60, 60]]
  Eli Edges, [[1, 2], [2, 3], [3, 4], [4, 1], [5, 6], [6, 7], [7, 8], [8, 5], [1, 5], [2, 6], [3, 7], [4, 8]]

  Eli Sx, MathSin(Ax)
  Eli Cx, MathCos(Ax)
  Eli Sy, MathSin(Ay)
  Eli Cy, MathCos(Ay)

  Eli Px, []
  Eli Py, []
  Eli I, 1
  Veganos I, <=, Len(Verts)
    Eli V, Verts[I]
    Eli X0, V[1]
    Eli Y0, V[2]
    Eli Z0, V[3]

    # Rotate around Y axis
    Prod A, X0, Cy
    Prod B, Z0, Sy
    Mas A, B
    Eli X1, MathDiv(A, 1000)

    Prod C, Z0, Cy
    Prod D, X0, Sy
    Prod D, -1
    Mas C, D
    Eli Z1, MathDiv(C, 1000)

    # Rotate around X axis
    Prod E, Y0, Cx
    Prod F, Z1, Sx
    Prod F, -1
    Mas E, F
    Eli Y2, MathDiv(E, 1000)

    Prod G, Y0, Sx
    Prod H, Z1, Cx
    Mas G, H
    Eli Z2, MathDiv(G, 1000)

    # Perspective projection onto 480x320 center (240, 160)
    Eli Den, 320
    Mas Den, Z2
    Prod NumX, X1, 280
    Prod NumY, Y2, 280
    Eli ScreenX, MathDiv(NumX, Den)
    Mas ScreenX, 240
    Eli ScreenY, MathDiv(NumY, Den)
    Mas ScreenY, 160

    Eli Px[I], ScreenX
    Eli Py[I], ScreenY
    Mas I, 1
  Efraumas

  Aley Clear
  Aley Color, "#D97757"
  Aley Size, 2
  Eli J, 1
  Veganos J, <=, Len(Edges)
    Eli Ed, Edges[J]
    Eli I1, Ed[1]
    Eli I2, Ed[2]
    Aley Up
    Aley GoTo, Px[I1], Py[I1]
    Aley Down
    Aley GoTo, Px[I2], Py[I2]
    Mas J, 1
  Efraumas
  Aley Up
Efraumas

NeuerFall OnDrag
  Fall MouseDown(), ==, True
    Eli Rx, PeterVal("rx")
    Eli Ry, PeterVal("ry")
    Mas Ry, MouseDx()
    Mas Rx, MouseDy()
    Peter Set, "rx", Rx
    Peter Set, "ry", Ry
    DrawCube(Rx, Ry)
  Efraumas
Efraumas

NeuerFall OnSlider
  DrawCube(PeterVal("rx"), PeterVal("ry"))
Efraumas

NeuerFall ResetRot
  Peter Set, "rx", 25
  Peter Set, "ry", 35
  DrawCube(25, 35)
Efraumas

Peter Window, "Aley 3D Cube", 540, 500, "Dark"
Peter Title, "t", "Drag mouse on canvas or move sliders to rotate 3D cube"
Peter Slider, "rx", "Pitch", 25, -180, 180, "OnSlider"
Peter Slider, "ry", "Yaw", 35, -180, 180, "OnSlider"
Peter Button, "br", "Reset", "ResetRot"
Peter Stage, "cube", 480, 320

Aley Bg, "#141413"
DrawCube(25, 35)

Peter OnMouse, "OnDrag"
Peter Show`,

    aley_paint: `#!/usr/bin/env jvstus
# Freehand Mouse Painting with Aley + Peter OnMouse (jvstus v0.8.3)

NeuerFall StartDraw, X, Y
  Aley Up
  Aley GoTo, X, Y
  Aley Down
  Aley Stamp
  Mas lbl, "Drawing at ", Str(X), ", ", Str(Y)
  Peter Set, "hud", lbl
Efraumas

NeuerFall MoveDraw, X, Y
  Fall MouseDown()
    Aley GoTo, X, Y
    Mas lbl, "Mouse ", Str(X), ", ", Str(Y)
    Peter Set, "hud", lbl
  Efraumas
Efraumas

NeuerFall StopDraw
  Aley Up
Efraumas

NeuerFall ColorCoral
  Aley Color, "#D97757"
Efraumas
NeuerFall ColorMint
  Aley Color, "#6CA97F"
Efraumas
NeuerFall ColorSky
  Aley Color, "#7FB4CA"
Efraumas
NeuerFall ClearAll
  Aley Clear
Efraumas

Peter Window, "Aley Mouse Paint", 520, 440, "Dark"
Peter Title, "hdr", "Drag on canvas to paint!"
Peter Text, "hud", "Click & drag to draw freehand"
Peter Button, "c1", "Coral", "ColorCoral"
Peter Button, "c2", "Mint", "ColorMint"
Peter Button, "c3", "Sky", "ColorSky"
Peter Button, "clr", "Clear", "ClearAll"
Peter Stage, "canvas", 460, 260
Aley Bg, "#141312"
Aley Size, 4
Aley Color, "#D97757"
Peter OnClick, "StartDraw"
Peter OnMouse, "MoveDraw"
Peter OnMouseUp, "StopDraw"
Peter Show`,

    aley_draw: `#!/usr/bin/env jvstus
# Interactive WASD / Arrow Keys Aley Etch-a-Sketch (jvstus v0.8.1)

NeuerFall MoveBy, dx, dy
  Mas nx, AleyX(), dx
  Mas ny, AleyY(), dy
  Aley GoTo, nx, ny
  Mas lbl, "Key: ", LastKey(), " | (", Str(AleyX()), ", ", Str(AleyY()), ")"
  Peter Set, "hud", lbl
Efraumas

NeuerFall OnUp
  MoveBy 0, -14
Efraumas
NeuerFall OnDown
  MoveBy 0, 14
Efraumas
NeuerFall OnLeft
  MoveBy -14, 0
Efraumas
NeuerFall OnRight
  MoveBy 14, 0
Efraumas
NeuerFall OnStamp
  Aley Stamp
  Peter Set, "hud", "Stamped!"
Efraumas
NeuerFall OnClear
  Aley Clear
  Aley Home
  Peter Set, "hud", "Cleared!"
Efraumas
NeuerFall OnColor1
  Aley Color, "#D97757"
Efraumas
NeuerFall OnColor2
  Aley Color, "#6CA97F"
Efraumas
NeuerFall OnColor3
  Aley Color, "#7FB4CA"
Efraumas

Peter Window, "Aley WASD Sketch", 520, 420, "Dark"
Peter Title, "hdr", "Aley WASD / Arrow Sketch"
Peter Text, "hud", "Press Arrows / WASD, Space = Stamp, c = Clear, 1/2/3 = Color"
Peter Stage, "sketch", 460, 260
Aley Bg, "#141312"
Aley Home
Aley Size, 4
Aley Color, "#D97757"
Aley Down

Peter OnKey, "Up", "OnUp"
Peter OnKey, "Down", "OnDown"
Peter OnKey, "Left", "OnLeft"
Peter OnKey, "Right", "OnRight"
Peter OnKey, "w", "OnUp"
Peter OnKey, "s", "OnDown"
Peter OnKey, "a", "OnLeft"
Peter OnKey, "d", "OnRight"
Peter OnKey, "Space", "OnStamp"
Peter OnKey, "c", "OnClear"
Peter OnKey, "1", "OnColor1"
Peter OnKey, "2", "OnColor2"
Peter OnKey, "3", "OnColor3"
Peter Show`,

    aley_art: `#!/usr/bin/env jvstus
# Scratch-style Aley Pen Art Spiral (jvstus v0.8)
Import Color

Aley Bg, "#141312"
Aley Clear
Aley Home
Aley Size, 3
Aley Down

Eli dist, 8
Eli step, 0
Veganos 36
  Fall step, <, 12
    Aley Color, "#D97757"
  Efraumas
  Fall step, >=, 12
    Prod pct, step, 2
    Aley Color, ColorMix("#D97757", "#7FB4CA", pct)
  Efraumas
  Aley Move, dist
  Aley Turn, 95
  Mas dist, 5
  Mas step, 1
Efraumas

Aley Up
Aley GoTo, 48, 28
Aley Down
Aley Color, "#6CA97F"
Aley Size, 6
Aley Stamp
Bob "Turtle at:", AleyX(), AleyY(), "Angle:", AleyAngle()
Peter Show`,

    ui_stage: `#!/usr/bin/env jvstus
# Interactive Scratch + Native Peter UI Demo (jvstus v0.6)

NeuerFall draw_scene, n
  Peter ClearStage, "canvas"
  Peter DrawRect, "canvas", 20, 20, 220, 110, "#2C2B28"
  Prod offset, n, 18
  Mas cx, 60, offset
  Peter DrawCircle, "canvas", cx, 75, 24, "#D97757"
  Peter DrawLine, "canvas", 20, 130, 240, 130, "#6CA97F"
Efraumas

NeuerFall update_count, next
  Fall next, >, 10
    Eli next, 10
  Efraumas
  Fall next, <, 0
    Eli next, 0
  Efraumas
  Mas lbl, "Count: ", Str(next)
  Peter Set, "lbl_count", lbl
  Peter Set, "sld_count", next
  Peter Set, "prog", next
  draw_scene next
Efraumas

NeuerFall on_plus
  Eli cur, PeterVal("sld_count")
  Mas next, cur, 1
  update_count next
Efraumas

NeuerFall on_reset
  update_count 0
Efraumas

NeuerFall on_name, val
  Eli regal, []
  Eli regal[23], val
  Mas lbl, "Hero (Layer 23): ", val
  Peter Set, "lbl_hero", lbl
  Peter Set, "layers", regal
Efraumas

NeuerFall on_dark, state
  Fall state
    Peter Set, "mode_badge", "DARK"
  Efraumas
  Fall state, ==, False
    Peter Set, "mode_badge", "LIGHT"
  Efraumas
Efraumas

NeuerFall on_slider, v
  update_count v
Efraumas

NeuerFall on_rage
  Bait Rage, "you clicked the rage button"
Efraumas

Eli init_layers, []
Eli init_layers[23], "Diamond"

Peter Window, "jvstus v0.6 Peter Demo", 640, 560, "Dark"
Peter Title, "hdr", "jvstus Peter UI + Stage"
Peter Badge, "mode_badge", "DARK", "Ok"
Peter Text, "lbl_count", "Count: 0"
Peter Text, "lbl_hero", "Hero (Layer 23): Alice"
Peter Button, "btn_plus", "+1 Counter", "on_plus"
Peter Button, "btn_reset", "Reset", "on_reset"
Peter Button, "btn_rage", "Bait Rage", "on_rage"
Peter Input, "in_hero", "Hero Name", "Alice", "on_name"
Peter Toggle, "tog_dark", "Dark Badge", True, "on_dark"
Peter Slider, "sld_count", "Level", 0, 0, 10, "on_slider"
Peter Progress, "prog", 0, 10
Peter List, "layers", init_layers
Peter Stage, "canvas", 280, 150
draw_scene 0
Peter Show`,

    selfhost: `#!/usr/bin/env jvstus
# Fake Linux FS + Map + SysArgs + Self-Hosting Mini Interpreter (jvstus v0.7)
Import Fs
Import Sys
Import Json
Import Text

Eli cfg, {"os": SysOs(), "ver": SysVersion(), "cwd": SysCwd(), "args": SysArgs()}
Bob "OS:", cfg["os"], "| Ver:", cfg["ver"], "| Cwd:", cfg["cwd"]
Bob "Map Type:", TypeOf(cfg), "| Keys:", Keys(cfg)
Bob "Files in /etc:", FsList("/etc")

FsWrite("/tmp/state.json", JsonEncode(cfg))
Bob "Saved /tmp/state.json ->", FsRead("/tmp/state.json")

# Mini jvstus-in-jvstus runner reading /home/jvstus/hello.jvstus
Eli target, "/home/jvstus/hello.jvstus"
Fall Len(SysArgs()), >=, 1
  Eli target, SysArgs()[1]
Efraumas
Bob "--- Running", target, "---"
Eli lines, TextSplit(FsRead(target), "\\n")
Bob "Lines:", Len(lines), "| Line 1:", lines[1]
Veg 0`,

    stdlib: `#!/usr/bin/env jvstus
# Built-in Standard Libraries Showcase (jvstus v0.6)
Import Math
Import Text
Import Lists
Import Color
Import Hash
Import Random
Import Time
Import Json

Eli nums, ListsRange(1, 6)
Bob "Nums:", nums, "| Type:", TypeOf(nums)
Bob "Sum:", ListsSum(nums), "| 2^8:", MathPow(2, 8), "| sqrt(81):", MathSqrt(81)
Bob "Text:", TextUpper("jvstus v0.6"), "| rev:", TextReverse("Peter")
Bob "Color mix:", ColorMix("#D97757", "#181715", 45), "| inv:", ColorInvert("#D97757")
Bob "Hash:", HashHex("jvstus"), "| b64:", HashBase64Encode("Peter")
Bob "Time:", TimeFormat(TimeUnix())
Bob "JSON:", JsonEncode(nums)
RandomSeed 42
Bob "Random choice:", RandomChoice(nums)
Veg 0`,

    layers: `#!/usr/bin/env jvstus
# Lists & 1-based Scratch layers/columns
Eli regal, []
Eli regal[23], "Hallo Ebene 23"
Bob "Ebene 23:", regal[23]
Bob "Leere Ebene 1:", regal[1]
Bob "Laenge:", Len(regal)

Eli welt, []
Eli welt[23][4], "Diamant"
Bob "Ebene 23, Spalte 4:", welt[23][4]

Eli rucksack, ["Brot", "Apfel"]
Mas rucksack, "Kompass"
Bob "Rucksack:", rucksack
Bob "Hat Apfel:", Has(rucksack, "Apfel")
Bob "Position Kompass:", Find(rucksack, "Kompass")

Eli sortiert, Insert(rucksack, 1, "Karte")
Bob "Nach Insert:", sortiert
Eli ohne_brot, Remove(sortiert, 2)
Bob "Nach Remove:", ohne_brot

Bob "Wuerfel (1..6):", Pick(1, 6)
Bob "Zeichen 1 von Äpfel:", "Äpfel"[1], "Laenge:", Len("Äpfel")
Veg 0`,

    countdown: `#!/usr/bin/env jvstus
# Countdown, math, functions & Scratch loops
NeuerFall greet, who
  Bob "Servus,", who
Efraumas

greet "jvstus"

Eli n, 5
Eli total, 0
Veganos n, >, 0
  Bob "Countdown:", n
  Mas total, n
  Mas n, -1
Efraumas

Prod doubled, total, 2
Fall doubled, >=, 30
  Bob "Summe:", total, "Doppelt:", doubled
Efraumas

Eli sum100, 0
Veganos 100
  Mas sum100, 1
Efraumas
Bob "100x:", sum100
Veg 0`,

    bait_rage: `#!/usr/bin/env jvstus
# Deliberate crash with Bait Rage
Bob "Before rage..."
Bait Rage, "Keyboard flipped across the room"
Bob "Unreachable"`,
  };

  const editor = document.getElementById("code-editor");
  const codeHighlight = document.getElementById("code-highlight");
  const gutter = document.getElementById("line-gutter");
  const editorMeta = document.getElementById("editor-meta");
  const autofixToggle = document.getElementById("autofix-toggle");
  const acToast = document.getElementById("ac-toast");
  const diagBar = document.getElementById("diag-bar");
  const acPopup = document.getElementById("ac-popup");
  const stdinInput = document.getElementById("stdin-input");
  const cliArgsInput = document.getElementById("cli-args-input");
  const stdinCount = document.getElementById("stdin-count");
  const tabUiBtn = document.getElementById("tab-ui");
  const tabFsBtn = document.getElementById("tab-fs");
  const fsPanel = document.getElementById("fs-panel");
  const fsBadge = document.getElementById("fs-badge");
  const fsQuotaText = document.getElementById("fs-quota-text");
  const fsQuotaFill = document.getElementById("fs-quota-fill");
  const fsFileList = document.getElementById("fs-file-list");
  const fsActivePath = document.getElementById("fs-active-path");
  const fsEditor = document.getElementById("fs-editor");
  const fsNewBtn = document.getElementById("fs-new-btn");
  const fsResetBtn = document.getElementById("fs-reset-btn");
  const fsDeleteBtn = document.getElementById("fs-delete-btn");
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
  const tabConsoleBtn = document.getElementById("tab-console");
  const tabChatBtn = document.getElementById("tab-chat");
  const chatBadge = document.getElementById("chat-badge");
  const chatPanel = document.getElementById("chat-panel");
  const chatMessagesEl = document.getElementById("chat-messages");
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");
  const chatSendBtn = document.getElementById("chat-send-btn");
  const exitPill = document.getElementById("exit-pill");
  const ranByPill = document.getElementById("ran-by-pill");
  const durationEl = document.getElementById("duration-ms");
  const eventCountEl = document.getElementById("event-count");
  const collabNameInput = document.getElementById("collab-name");
  const collabNameLabel = document.getElementById("collab-name-label");
  const collabCreateBtn = document.getElementById("collab-create-btn");
  const collabRoomInput = document.getElementById("collab-room-input");
  const collabJoinBtn = document.getElementById("collab-join-btn");
  const collabCopyBtn = document.getElementById("collab-copy-btn");
  const collabLeaveBtn = document.getElementById("collab-leave-btn");
  const collabOfflineGroup = document.getElementById("collab-offline-group");
  const collabOnlineGroup = document.getElementById("collab-online-group");
  const collabRoomPill = document.getElementById("collab-room-pill");
  const collabPeersEl = document.getElementById("collab-peers");
  const peerCursorsEl = document.getElementById("peer-cursors");

  let events = [];
  let runSeq = 0;
  let inputDebounceTimer = null;
  let sliderDebounceTimer = null;
  let diagTimer = null;
  let toastTimer = null;
  let acState = null;
  let acSelectedIdx = 0;
  let autoFixEnabled = true;
  try {
    const savedFix = localStorage.getItem("jvstus_autofix");
    if (savedFix === "0") autoFixEnabled = false;
  } catch {}
  const seed = 421337;

  const UI_STRINGS = {
    en: {
      tagline: "esoteric bullshit scripting language",
      docsNav: "Docs",
      preset: "Preset",
      resetUi: "Reset UI",
      runTitle: "Run program (Ctrl+Enter)",
      resetTitle: "Clear replayed UI events and re-run",
      autoFix: "Auto-Fix",
      autoFixTitle: "Toggle live typo autocorrect on Space/Enter",
      fixAll: "Fix All",
      nameLabel: "Name",
      createRoom: "Create Room",
      join: "Join",
      copyLink: "Copy Link",
      copied: "Copied!",
      leave: "Leave",
      ranBy: "Ran by",
      chatPlaceholder: "Message room...",
      chatSolo: "Create or join a room to chat live with friends (and AI).",
      chatEmpty: "No messages yet. Say hi!",
      send: "Send",
      keyHint: "Focus preview & press keys (or click):",
    },
    de: {
      tagline: "esoterische Blödsinn-Skriptsprache",
      docsNav: "Doku",
      preset: "Vorlage",
      resetUi: "UI zurücksetzen",
      runTitle: "Programm ausführen (Strg+Enter)",
      resetTitle: "UI-Events leeren und neu starten",
      autoFix: "Auto-Fix",
      autoFixTitle: "Live-Autokorrektur bei Leertaste/Enter umschalten",
      fixAll: "Alle fixen",
      nameLabel: "Name",
      createRoom: "Raum erstellen",
      join: "Beitreten",
      copyLink: "Link kopieren",
      copied: "Kopiert!",
      leave: "Verlassen",
      ranBy: "Ausgeführt von",
      chatPlaceholder: "Nachricht an Raum...",
      chatSolo: "Erstelle oder betritt einen Raum, um live zu chatten (auch mit AI).",
      chatEmpty: "Noch keine Nachrichten. Sag hallo!",
      send: "Senden",
      keyHint: "Preview fokussieren & Tasten drücken (oder klicken):",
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
    if (autofixToggle) {
      autofixToggle.textContent = s.autoFix;
      autofixToggle.title = s.autoFixTitle;
    }
    if (collabNameLabel) collabNameLabel.textContent = s.nameLabel;
    if (collabCreateBtn) collabCreateBtn.textContent = s.createRoom;
    if (collabJoinBtn) collabJoinBtn.textContent = s.join;
    if (collabCopyBtn) collabCopyBtn.textContent = s.copyLink;
    if (collabLeaveBtn) collabLeaveBtn.textContent = s.leave;
    if (chatInput) chatInput.placeholder = s.chatPlaceholder;
    if (chatSendBtn) chatSendBtn.textContent = s.send;
    renderChatMessages();
    scheduleDiagnostics();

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

  const DEFAULT_VFS = {
    "/etc/os-release":
      'NAME="jvstusOS"\nVERSION="0.7.0 (Bullshit Edition)"\nID=jvstus\n',
    "/etc/hostname": "jvstus-box\n",
    "/etc/motd":
      "Welcome to jvstusOS — Space separates command & args, comma separates args.\n",
    "/home/jvstus/hello.jvstus":
      'Bob "Hallo aus /home/jvstus/hello.jvstus!"\n',
    "/home/jvstus/notes.txt": "Layer 23 nicht vergessen!\n",
  };
  const STORAGE_VFS = "jvstus_vfs_v07";
  const MAX_VFS_FILES = 64;
  const MAX_VFS_BYTES = 65536;

  function loadLocalVfs() {
    try {
      const raw = localStorage.getItem(STORAGE_VFS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {}
    return { ...DEFAULT_VFS };
  }

  function saveLocalVfs() {
    try {
      localStorage.setItem(STORAGE_VFS, JSON.stringify(vfs));
    } catch {}
  }

  let vfs = loadLocalVfs();
  let activeFsPath = Object.keys(vfs).sort()[0] || null;

  function computeVfsBytes(obj) {
    let total = 0;
    const enc = new TextEncoder();
    for (const v of Object.values(obj)) {
      total += enc.encode(String(v)).length;
    }
    return total;
  }

  function renderFsExplorer() {
    const paths = Object.keys(vfs).sort();
    const bytes = computeVfsBytes(vfs);
    const kb = (bytes / 1024).toFixed(1);
    const pct = Math.max(0, Math.min(100, (bytes / MAX_VFS_BYTES) * 100));

    if (fsBadge) fsBadge.textContent = String(paths.length);
    if (fsQuotaText) {
      fsQuotaText.textContent = `${paths.length} / ${MAX_VFS_FILES} files · ${kb} KB / 64 KB`;
    }
    if (fsQuotaFill) fsQuotaFill.style.width = `${pct}%`;

    if (activeFsPath && !Object.prototype.hasOwnProperty.call(vfs, activeFsPath)) {
      activeFsPath = paths[0] || null;
    }

    if (fsFileList) {
      fsFileList.replaceChildren();
      for (const p of paths) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = p === activeFsPath ? "fs-file-item active" : "fs-file-item";
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", p === activeFsPath ? "true" : "false");
        btn.textContent = p;
        btn.title = p;
        btn.addEventListener("click", () => {
          activeFsPath = p;
          renderFsExplorer();
        });
        fsFileList.appendChild(btn);
      }
    }

    if (fsActivePath) {
      fsActivePath.textContent = activeFsPath || "(no file selected)";
    }
    if (fsDeleteBtn) {
      fsDeleteBtn.disabled = !activeFsPath;
    }
    if (fsEditor) {
      fsEditor.disabled = !activeFsPath;
      const nextVal = activeFsPath ? String(vfs[activeFsPath] ?? "") : "";
      if (document.activeElement !== fsEditor || fsEditor.value !== nextVal) {
        fsEditor.value = nextVal;
      }
    }
  }

  function setRightTab(tab) {
    const isFs = tab === "fs";
    if (previewBody) previewBody.hidden = isFs;
    if (fsPanel) fsPanel.hidden = !isFs;
    tabUiBtn?.classList.toggle("active", !isFs);
    tabFsBtn?.classList.toggle("active", isFs);
    tabUiBtn?.setAttribute("aria-selected", !isFs ? "true" : "false");
    tabFsBtn?.setAttribute("aria-selected", isFs ? "true" : "false");
    if (isFs) renderFsExplorer();
  }

  function getCliArgs() {
    if (!cliArgsInput || !cliArgsInput.value.trim()) return [];
    return cliArgsInput.value.trim().split(/\s+/).slice(0, 32);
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

  function renderConsole(result, ranByName) {
    consoleBody.replaceChildren();

    if (ranByPill) {
      if (ranByName) {
        ranByPill.hidden = false;
        ranByPill.textContent = `${UI_STRINGS[currentLang].ranBy} ${ranByName}`;
      } else {
        ranByPill.hidden = true;
      }
    }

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
    c1.textContent = "Peter Window";
    hint.append(c1, " and ");
    const c2 = document.createElement("code");
    c2.textContent = "Peter Show";
    hint.append(c2, " to render an interactive native window preview.");

    const btn = document.createElement("button");
    btn.className = "btn btn-ghost";
    btn.type = "button";
    btn.textContent = "Load Native UI + Stage";
    btn.addEventListener("click", () => {
      presetSelect.value = "ui_stage";
      window.addEventListener("keydown", (e) => {
    if (currentView !== "playground" || activeKeyBindings.length === 0) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;

    const k = normalizeBrowserKey(e.key);
    if (!k) return;
    const hasBinding =
      activeKeyBindings.includes(k) || activeKeyBindings.includes("Any");
    if (!hasBinding) return;

    e.preventDefault();
    pushEventAndRun({ type: "key", id: "", value: k });
  });

  loadPreset("aley_cube3d");
    });

    empty.append(title, hint, btn);
    previewBody.appendChild(empty);
  }

  function pushEventAndRun(ev) {
    events.push(ev);
    if (events.length > 1024) events = events.slice(events.length - 1024);
    updateEventBadge();
    executeProgram();
  }

  function drawStageCanvas(canvas, widget, pen) {
    const w = Math.max(1, Number(widget.width) || 320);
    const h = Math.max(1, Number(widget.height) || 160);
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (typeof widget.bg === "string" && widget.bg) {
      ctx.fillStyle = widget.bg;
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.clearRect(0, 0, w, h);
    }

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
        ctx.lineCap = "butt";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(Number(s.x1) || 0, Number(s.y1) || 0);
        ctx.lineTo(Number(s.x2) || 0, Number(s.y2) || 0);
        ctx.stroke();
      } else if (kind === "stroke") {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = Math.max(1, Number(s.width) || 2);
        ctx.beginPath();
        ctx.moveTo(Number(s.x1) || 0, Number(s.y1) || 0);
        ctx.lineTo(Number(s.x2) || 0, Number(s.y2) || 0);
        ctx.stroke();
      }
    }

    if (pen && pen.visible && pen.stage_id === widget.id) {
      const px = Number(pen.x) || 0;
      const py = Number(pen.y) || 0;
      const rad = ((Number(pen.angle) || 0) * Math.PI) / 180;
      const pcolor = typeof pen.color === "string" && pen.color ? pen.color : "#D97757";

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rad);
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-7, -6);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, 6);
      ctx.closePath();
      if (pen.down) {
        ctx.fillStyle = pcolor;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "#EAE6DD";
        ctx.stroke();
      } else {
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = pcolor;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function renderWidget(w, pen, mouse) {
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
      drawStageCanvas(canvas, w, pen);
      wrap.appendChild(canvas);

      const hasMouse =
        mouse && (mouse.on_move || mouse.on_click || mouse.on_up);
      if (hasMouse) {
        canvas.classList.add("mouse-active");
        const hud = document.createElement("div");
        hud.className = "mouse-hud";
        hud.textContent = `Mouse: ${Number(mouse.x) || 0}, ${Number(mouse.y) || 0}${mouse.down ? " · down" : ""}`;
        wrap.appendChild(hud);

        const toCanvasXY = (e) => {
          const rect = canvas.getBoundingClientRect();
          const sx = rect.width > 0 ? canvas.width / rect.width : 1;
          const sy = rect.height > 0 ? canvas.height / rect.height : 1;
          return {
            x: Math.max(0, Math.min(canvas.width, Math.round((e.clientX - rect.left) * sx))),
            y: Math.max(0, Math.min(canvas.height, Math.round((e.clientY - rect.top) * sy))),
          };
        };

        let lastMoveAt = 0;
        let lastMoveX = -999;
        let lastMoveY = -999;
        let localDown = Boolean(mouse.down);

        canvas.addEventListener("pointerdown", (e) => {
          const pt = toCanvasXY(e);
          localDown = true;
          lastMoveAt = Date.now();
          lastMoveX = pt.x;
          lastMoveY = pt.y;
          hud.textContent = `Mouse: ${pt.x}, ${pt.y} · down`;
          pushEventAndRun({ type: "mouse_down", id: String(w.id), value: `${pt.x},${pt.y}` });
        });

        canvas.addEventListener("pointermove", (e) => {
          const pt = toCanvasXY(e);
          hud.textContent = `Mouse: ${pt.x}, ${pt.y}${localDown ? " · down" : ""}`;
          if (!mouse.on_move) return;
          if (!localDown && !mouse.on_click) return;
          const now = Date.now();
          const dist = Math.hypot(pt.x - lastMoveX, pt.y - lastMoveY);
          if (dist < 6 && now - lastMoveAt < 50) return;
          lastMoveAt = now;
          lastMoveX = pt.x;
          lastMoveY = pt.y;
          pushEventAndRun({ type: "mouse_move", id: String(w.id), value: `${pt.x},${pt.y}` });
        });

        canvas.addEventListener("pointerup", (e) => {
          const pt = toCanvasXY(e);
          localDown = false;
          hud.textContent = `Mouse: ${pt.x}, ${pt.y}`;
          pushEventAndRun({ type: "mouse_up", id: String(w.id), value: `${pt.x},${pt.y}` });
        });
      }

      return wrap;
    }

    return null;
  }

  let activeKeyBindings = [];
  let activeLastKey = "";

  function normalizeBrowserKey(raw) {
    if (raw === "ArrowUp" || raw === "Up") return "Up";
    if (raw === "ArrowDown" || raw === "Down") return "Down";
    if (raw === "ArrowLeft" || raw === "Left") return "Left";
    if (raw === "ArrowRight" || raw === "Right") return "Right";
    if (raw === " " || raw === "Spacebar" || raw === "Space") return "Space";
    if (raw === "Enter" || raw === "Return") return "Enter";
    if (raw === "Escape" || raw === "Esc") return "Escape";
    if (raw === "Backspace") return "Backspace";
    if (raw === "Tab") return "Tab";
    if (raw.length === 1) {
      const code = raw.charCodeAt(0);
      if (code >= 65 && code <= 90) return raw.toLowerCase();
      if (code >= 33 && code <= 126) return raw;
    }
    return null;
  }

  function renderUiPreview(ui) {
    if (!ui || !ui.open) {
      activeKeyBindings = [];
      activeLastKey = "";
      renderEmptyPreview();
      return;
    }

    activeKeyBindings = Array.isArray(ui.key_bindings) ? ui.key_bindings : [];
    activeLastKey = typeof ui.last_key === "string" ? ui.last_key : "";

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
      const node = renderWidget(w, ui.pen || null, ui.mouse || null);
      if (node) content.appendChild(node);
    }

    win.append(bar, content);

    if (activeKeyBindings.length > 0) {
      const keyBar = document.createElement("div");
      keyBar.className = "key-bar";

      const hint = document.createElement("span");
      hint.className = "key-bar-hint";
      hint.textContent = UI_STRINGS[currentLang].keyHint;

      const chips = document.createElement("div");
      chips.className = "key-chips";
      for (const k of activeKeyBindings) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = k === activeLastKey ? "key-chip active" : "key-chip";
        chip.textContent = k;
        chip.addEventListener("click", () => {
          pushEventAndRun({ type: "key", id: "", value: k });
        });
        chips.appendChild(chip);
      }

      keyBar.append(hint, chips);
      win.appendChild(keyBar);
    }

    previewBody.appendChild(win);

    if (activeId) {
      const match = previewBody.querySelector(`input.w-input[aria-label="${CSS.escape(activeId)}"]`);
      if (match) match.focus();
    }
  }

  let isApplyingRemote = false;
  let lastPeers = [];
  let myPeerId = null;

  let editorMetrics = null;

  function measureEditorMetrics() {
    if (editorMetrics) return editorMetrics;
    const probe = document.createElement("span");
    probe.className = "cursor-measure";
    probe.textContent = "MMMMMMMMMM";
    document.body.appendChild(probe);
    const charW = probe.getBoundingClientRect().width / 10;
    probe.textContent = "M\nM";
    const lineH = probe.getBoundingClientRect().height / 2;
    probe.remove();

    const cs = window.getComputedStyle(editor);
    editorMetrics = {
      charW: charW > 0 ? charW : 7.52,
      lineH: lineH > 0 ? lineH : 19.375,
      padTop: Number.parseFloat(cs.paddingTop) || 12,
      padLeft: Number.parseFloat(cs.paddingLeft) || 14,
    };
    return editorMetrics;
  }

  const PEER_TAG_TTL_MS = 3000;
  const peerActivity = new Map();
  let peerTagTimer = null;

  function recordPeerActivity(peers, clientId, forcePeerId) {
    if (!Array.isArray(peers)) return;
    const now = Date.now();
    const alive = new Set();
    for (const p of peers) {
      if (!p || !p.id || p.id === clientId) continue;
      alive.add(p.id);
      const line = Number(p.line) || 1;
      const col = Number(p.col) || 1;
      const name = p.name || "Peer";
      const prev = peerActivity.get(p.id);
      if (
        !prev ||
        prev.line !== line ||
        prev.col !== col ||
        prev.name !== name ||
        (forcePeerId && p.id === forcePeerId)
      ) {
        peerActivity.set(p.id, { line, col, name, lastActive: now });
      }
    }
    for (const id of peerActivity.keys()) {
      if (!alive.has(id)) peerActivity.delete(id);
    }
  }

  function rectsOverlap(a, b) {
    return a.left < b.right + 4 && a.right + 4 > b.left && a.top < b.bottom + 2 && a.bottom + 2 > b.top;
  }

  function renderPeerMarkers(peers, clientId) {
    if (!peerCursorsEl) return;
    clearTimeout(peerTagTimer);
    peerTagTimer = null;
    peerCursorsEl.replaceChildren();
    if (!Array.isArray(peers) || peers.length === 0) return;

    const { charW, lineH, padTop, padLeft } = measureEditorMetrics();
    const viewW = editor.clientWidth;
    const viewH = editor.clientHeight;
    const now = Date.now();

    const remote = peers
      .filter((p) => p && p.id !== clientId)
      .slice()
      .sort((a, b) => {
        const la = Number(a.line) || 1;
        const lb = Number(b.line) || 1;
        if (la !== lb) return la - lb;
        const ca = Number(a.col) || 1;
        const cb = Number(b.col) || 1;
        if (ca !== cb) return ca - cb;
        return String(a.id || "").localeCompare(String(b.id || ""));
      });

    const activeEntries = [];
    let earliestExpire = Infinity;

    for (const p of remote) {
      const lineNum = Math.max(1, Number(p.line) || 1);
      const colNum = Math.max(1, Number(p.col) || 1);
      const top = padTop + (lineNum - 1) * lineH - editor.scrollTop;
      const left = padLeft + (colNum - 1) * charW - editor.scrollLeft;

      if (top < -lineH * 2 || top > viewH + lineH) continue;

      const color = p.color || "#D97757";
      const label = p.name || "Peer";
      const act = peerActivity.get(p.id);
      const age = act ? now - act.lastActive : PEER_TAG_TTL_MS;
      const isActive = age < PEER_TAG_TTL_MS;

      if (isActive) {
        const expiresIn = PEER_TAG_TTL_MS - age;
        if (expiresIn < earliestExpire) earliestExpire = expiresIn;
      }

      const lineHighlight = document.createElement("div");
      lineHighlight.className = "peer-line-marker";
      lineHighlight.style.top = `${top}px`;
      lineHighlight.style.height = `${lineH}px`;
      lineHighlight.style.background = `${color}${isActive ? "16" : "0a"}`;
      peerCursorsEl.appendChild(lineHighlight);

      if (left < -4 || left > viewW + 4) continue;

      const caret = document.createElement("div");
      caret.className = isActive ? "peer-caret" : "peer-caret idle";
      caret.style.top = `${top}px`;
      caret.style.left = `${left}px`;
      caret.style.height = `${lineH}px`;
      caret.style.background = color;
      peerCursorsEl.appendChild(caret);

      if (!isActive) continue;

      // Append tag first so offsetWidth/offsetHeight reflect exact rendered bold monospace width
      const tag = document.createElement("span");
      tag.className = "peer-caret-tag";
      tag.style.left = "0px";
      tag.style.top = "0px";
      tag.style.background = color;
      tag.textContent = label;
      peerCursorsEl.appendChild(tag);

      activeEntries.push({
        lineNum,
        top,
        left,
        color,
        tag,
        tagW: tag.offsetWidth,
        tagH: tag.offsetHeight || 14,
      });
    }

    const placed = [];

    for (const entry of activeEntries) {
      const { lineNum, top, left, color, tag, tagW, tagH } = entry;
      const step = tagH + 2;
      const maxTagLeft = Math.max(2, viewW - tagW - 2);
      const tagLeft = Math.max(2, Math.min(left, maxTagLeft));

      const belowBase = top + lineH;
      const aboveBase = top - tagH;
      const preferBelow = lineNum === 1 || aboveBase < 2;

      const candidates = [];
      if (preferBelow) {
        candidates.push(belowBase);
        if (aboveBase >= 2) candidates.push(aboveBase);
        for (let k = 1; k <= 8; k++) candidates.push(belowBase + k * step);
      } else {
        candidates.push(aboveBase);
        candidates.push(belowBase);
        for (let k = 1; k <= 8; k++) {
          if (aboveBase - k * step >= 2) candidates.push(aboveBase - k * step);
          candidates.push(belowBase + k * step);
        }
      }

      let chosenTop = candidates[0];
      for (const y of candidates) {
        const rect = { left: tagLeft, right: tagLeft + tagW, top: y, bottom: y + tagH };
        if (!placed.some((r) => rectsOverlap(rect, r))) {
          chosenTop = y;
          break;
        }
      }

      placed.push({
        left: tagLeft,
        right: tagLeft + tagW,
        top: chosenTop,
        bottom: chosenTop + tagH,
      });

      if (chosenTop > belowBase) {
        const stem = document.createElement("div");
        stem.className = "peer-caret-stem";
        stem.style.left = `${left}px`;
        stem.style.top = `${belowBase}px`;
        stem.style.height = `${chosenTop - belowBase}px`;
        stem.style.background = color;
        peerCursorsEl.appendChild(stem);
      } else if (chosenTop + tagH < top) {
        const stem = document.createElement("div");
        stem.className = "peer-caret-stem";
        stem.style.left = `${left}px`;
        stem.style.top = `${chosenTop + tagH}px`;
        stem.style.height = `${top - (chosenTop + tagH)}px`;
        stem.style.background = color;
        peerCursorsEl.appendChild(stem);
      }

      tag.style.left = `${tagLeft}px`;
      tag.style.top = `${chosenTop}px`;
    }

    if (earliestExpire < Infinity) {
      peerTagTimer = setTimeout(() => {
        renderPeerMarkers(lastPeers, myPeerId);
      }, Math.max(40, earliestExpire + 20));
    }
  }

  let chatMessages = [];
  let unreadChat = 0;
  let activeBottomTab = "console";

  function formatChatTime(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function renderChatBadge() {
    if (!chatBadge) return;
    if (unreadChat <= 0) {
      chatBadge.hidden = true;
      return;
    }
    chatBadge.hidden = false;
    chatBadge.textContent = String(unreadChat);
  }

  function renderChatMessages() {
    if (!chatMessagesEl) return;
    const inRoom = Boolean(collab && collab.isConnected());
    if (chatInput) chatInput.disabled = !inRoom;
    if (chatSendBtn) chatSendBtn.disabled = !inRoom;

    chatMessagesEl.replaceChildren();
    if (!inRoom) {
      const p = document.createElement("div");
      p.className = "chat-empty";
      p.textContent = UI_STRINGS[currentLang].chatSolo;
      chatMessagesEl.appendChild(p);
      return;
    }

    if (chatMessages.length === 0) {
      const p = document.createElement("div");
      p.className = "chat-empty";
      p.textContent = UI_STRINGS[currentLang].chatEmpty;
      chatMessagesEl.appendChild(p);
      return;
    }

    for (const m of chatMessages) {
      const box = document.createElement("div");
      box.className = "chat-msg";
      box.style.borderLeftColor = m.color || "#D97757";

      const meta = document.createElement("div");
      meta.className = "chat-meta";

      const sender = document.createElement("span");
      sender.className = "chat-sender";
      sender.textContent = String(m.sender || "Guest");
      meta.appendChild(sender);

      if (m.role === "agent") {
        const ai = document.createElement("span");
        ai.className = "ai-badge";
        ai.textContent = "AI";
        meta.appendChild(ai);
      }

      const time = document.createElement("span");
      time.className = "chat-time";
      time.textContent = formatChatTime(m.ts);
      meta.appendChild(time);

      const text = document.createElement("p");
      text.className = "chat-text";
      text.textContent = String(m.text || "");

      box.append(meta, text);
      chatMessagesEl.appendChild(box);
    }

    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
  }

  function setBottomTab(tab) {
    activeBottomTab = tab === "chat" ? "chat" : "console";
    const isChat = activeBottomTab === "chat";
    if (consoleBody) consoleBody.hidden = isChat;
    if (chatPanel) chatPanel.hidden = !isChat;
    tabConsoleBtn?.classList.toggle("active", !isChat);
    tabChatBtn?.classList.toggle("active", isChat);
    tabConsoleBtn?.setAttribute("aria-selected", !isChat ? "true" : "false");
    tabChatBtn?.setAttribute("aria-selected", isChat ? "true" : "false");
    if (isChat) {
      unreadChat = 0;
      renderChatBadge();
      renderChatMessages();
      chatInput?.focus();
    }
  }

  function renderPeerBadges(peers, clientId, forcePeerId) {
    lastPeers = Array.isArray(peers) ? peers : [];
    myPeerId = clientId || myPeerId;
    recordPeerActivity(lastPeers, myPeerId, forcePeerId);
    if (collabPeersEl) {
      collabPeersEl.replaceChildren();
      for (const p of lastPeers) {
        const chip = document.createElement("span");
        chip.className = "peer-chip";
        chip.style.borderLeftColor = p.color || "#D97757";
        const suffix = p.id === clientId ? " (you)" : "";
        chip.append(`${p.name}${suffix} · L${p.line || 1}`);
        if (p.isAgent) {
          const ai = document.createElement("span");
          ai.className = "ai-badge";
          ai.style.marginLeft = "4px";
          ai.textContent = "AI";
          chip.appendChild(ai);
        }
        collabPeersEl.appendChild(chip);
      }
    }
    renderPeerMarkers(lastPeers, myPeerId);
  }

  const collab = window.JVSTUS_COLLAB
    ? window.JVSTUS_COLLAB.createCollabClient({
        getCursor: () =>
          collab.getLineCol(editor.value, editor.selectionStart || 0),
        onStatus: (status, errMsg) => {
          const online = status === "connected" || status === "connecting";
          if (collabOfflineGroup) collabOfflineGroup.hidden = online;
          if (collabOnlineGroup) collabOnlineGroup.hidden = !online;
          if (collabRoomPill && collab.getRoomId()) {
            const state = status === "connected" ? "" : " …";
            collabRoomPill.textContent = `#${collab.getRoomId()}${state}`;
          }
          if (status === "error" && errMsg && acToast) {
            acToast.textContent = errMsg;
            acToast.hidden = false;
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
              acToast.hidden = true;
            }, 2400);
          }
        },
        onInit: (data) => {
          isApplyingRemote = true;
          try {
            if (typeof data.code === "string") {
              editor.value = data.code;
              updateGutter();
              scheduleDiagnostics();
            }
            if (Array.isArray(data.stdin)) {
              stdinInput.value = data.stdin.join("\n");
              updateStdinMeta();
            }
            if (Array.isArray(data.args) && cliArgsInput) {
              cliArgsInput.value = data.args.join(" ");
            }
            if (data.fs && typeof data.fs === "object" && !Array.isArray(data.fs)) {
              vfs = data.fs;
              saveLocalVfs();
              renderFsExplorer();
            }
            if (Array.isArray(data.chat)) {
              chatMessages = data.chat;
              unreadChat = 0;
              renderChatBadge();
              renderChatMessages();
            }
            if (Array.isArray(data.events)) {
              events = data.events;
              updateEventBadge();
            }
            if (data.lastRun) {
              renderConsole(data.lastRun, data.lastRanBy || null);
              renderUiPreview(data.lastRun.ui || null);
            } else {
              // Seed empty room with current editor content
              const pos = collab.getLineCol(editor.value, editor.selectionStart || 0);
              collab.pushUpdate({
                code: editor.value,
                stdin: getStdinLines(),
                line: pos.line,
                col: pos.col,
              });
            }
          } finally {
            isApplyingRemote = false;
          }
        },
        onPeers: (peers, clientId) => {
          renderPeerBadges(peers, clientId);
        },
        onRemoteCode: (data) => {
          isApplyingRemote = true;
          try {
            if (data.by) {
              recordPeerActivity(lastPeers, myPeerId, data.by);
            }
            if (typeof data.code === "string" && data.code !== editor.value) {
              const oldPos = editor.selectionStart || 0;
              const nextPos = collab.remapCursor(editor.value, data.code, oldPos);
              editor.value = data.code;
              editor.setSelectionRange(nextPos, nextPos);
              updateGutter();
              scheduleDiagnostics();
            }
            if (Array.isArray(data.stdin)) {
              const joined = data.stdin.join("\n");
              if (stdinInput.value !== joined) {
                stdinInput.value = joined;
                updateStdinMeta();
              }
            }
          } finally {
            isApplyingRemote = false;
          }
          renderPeerMarkers(lastPeers, myPeerId);
        },
        onRemoteFs: (data) => {
          if (data && data.fs && typeof data.fs === "object" && !Array.isArray(data.fs)) {
            vfs = data.fs;
            saveLocalVfs();
            renderFsExplorer();
          }
        },
        onChat: (msg) => {
          if (!msg || typeof msg !== "object") return;
          if (!chatMessages.some((m) => m.seq === msg.seq)) {
            chatMessages.push(msg);
            if (chatMessages.length > 100) chatMessages = chatMessages.slice(-100);
          }
          if (activeBottomTab !== "chat") {
            unreadChat += 1;
            renderChatBadge();
          } else {
            renderChatMessages();
          }
        },
        onRemoteRun: (data) => {
          if (!data || !data.result) return;
          isApplyingRemote = true;
          try {
            if (Array.isArray(data.events)) {
              events = data.events;
              updateEventBadge();
            }
            if (data.fs && typeof data.fs === "object" && !Array.isArray(data.fs)) {
              vfs = data.fs;
              saveLocalVfs();
              renderFsExplorer();
            }
            if (Array.isArray(data.chat)) {
              chatMessages = data.chat;
              unreadChat = 0;
              renderChatBadge();
              renderChatMessages();
            }
            if (typeof data.code === "string" && data.code !== editor.value) {
              const oldPos = editor.selectionStart || 0;
              const nextPos = collab.remapCursor(editor.value, data.code, oldPos);
              editor.value = data.code;
              editor.setSelectionRange(nextPos, nextPos);
              updateGutter();
            }
          } finally {
            isApplyingRemote = false;
          }
          renderConsole(data.result, data.name || null);
          renderUiPreview(data.result.ui || null);
        },
      })
    : null;

  function notifyCollabEdit() {
    if (isApplyingRemote || !collab || !collab.isConnected()) return;
    const pos = collab.getLineCol(editor.value, editor.selectionStart || 0);
    collab.pushUpdate({
      code: editor.value,
      stdin: getStdinLines(),
      line: pos.line,
      col: pos.col,
    });
  }

  function notifyCollabCursor() {
    if (isApplyingRemote || !collab || !collab.isConnected()) return;
    const pos = collab.getLineCol(editor.value, editor.selectionStart || 0);
    collab.sendCursor(pos);
  }

  async function executeProgram() {
    const seq = ++runSeq;
    setRunningState(true);

    const payload = {
      code: editor.value,
      stdin: getStdinLines(),
      args: getCliArgs(),
      fs: vfs,
      events,
      seed,
    };

    try {
      let data;
      if (collab && collab.isConnected()) {
        data = await collab.runInRoom(payload);
      } else {
        const res = await fetch("/api/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        data = await res.json();
      }
      if (seq !== runSeq || !data) return;

      if (data.fs && typeof data.fs === "object" && !Array.isArray(data.fs)) {
        vfs = data.fs;
        saveLocalVfs();
        renderFsExplorer();
      }

      renderConsole(data, data.ranBy || null);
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

  function flashToast(from, to) {
    if (!acToast) return;
    acToast.textContent = `${from} → ${to}`;
    acToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      acToast.hidden = true;
    }, 2200);
  }

  function applySingleDiagnostic(diag) {
    if (diag.kind === "unclosed") {
      const next = editor.value.replace(/\s*$/, "") + diag.appendText;
      editor.value = next;
      updateGutter();
      scheduleDiagnostics();
      return;
    }
    editor.setRangeText(diag.to, diag.start, diag.end, "preserve");
    flashToast(diag.from, diag.to);
    updateGutter();
    scheduleDiagnostics();
  }

  function applyAllDiagnostics(diags) {
    const replacements = diags
      .filter((d) => d.kind !== "unclosed")
      .sort((a, b) => b.start - a.start);
    let text = editor.value;
    let count = 0;
    for (const d of replacements) {
      text = text.slice(0, d.start) + d.to + text.slice(d.end);
      count++;
    }
    const unclosed = diags.find((d) => d.kind === "unclosed");
    if (unclosed) {
      text = text.replace(/\s*$/, "") + unclosed.appendText;
      count++;
    }
    if (count > 0) {
      editor.value = text;
      updateGutter();
      scheduleDiagnostics();
      if (acToast) {
        acToast.textContent =
          currentLang === "de" ? `${count} korrigiert` : `Fixed ${count}`;
        acToast.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          acToast.hidden = true;
        }, 2200);
      }
    }
  }

  function renderDiagnostics() {
    if (!diagBar || !window.JVSTUS_AC) return;
    const diags = window.JVSTUS_AC.analyzeCode(editor.value, currentLang);
    if (diags.length === 0) {
      diagBar.hidden = true;
      diagBar.replaceChildren();
      return;
    }

    diagBar.replaceChildren();
    diagBar.hidden = false;

    const shown = diags.slice(0, 4);
    for (const d of shown) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "diag-chip";
      chip.textContent = d.label;
      chip.addEventListener("click", () => applySingleDiagnostic(d));
      diagBar.appendChild(chip);
    }

    if (diags.length >= 2) {
      const fixAllBtn = document.createElement("button");
      fixAllBtn.type = "button";
      fixAllBtn.className = "diag-fix-all";
      fixAllBtn.textContent = UI_STRINGS[currentLang].fixAll;
      fixAllBtn.addEventListener("click", () => applyAllDiagnostics(diags));
      diagBar.appendChild(fixAllBtn);
    }
  }

  function scheduleDiagnostics() {
    clearTimeout(diagTimer);
    diagTimer = setTimeout(renderDiagnostics, 120);
  }

  function hideAutocomplete() {
    acState = null;
    acSelectedIdx = 0;
    if (acPopup) {
      acPopup.hidden = true;
      acPopup.replaceChildren();
    }
  }

  function acceptAutocomplete(idx) {
    if (!acState || !acState.items[idx]) return;
    const item = acState.items[idx];
    editor.setRangeText(item.insert, acState.replaceStart, acState.replaceEnd, "end");
    hideAutocomplete();
    updateGutter();
    scheduleDiagnostics();
  }

  function positionAutocomplete() {
    if (!acPopup) return;
    const pos = editor.selectionStart;
    const before = editor.value.slice(0, pos);
    const lines = before.split("\n");
    const lineIdx = lines.length - 1;
    const col = lines[lineIdx].length;
    const lineHeight = 19.375;
    const charWidth = 7.52;
    const top = Math.max(4, (lineIdx + 1) * lineHeight + 12 - editor.scrollTop);
    const left = Math.max(6, col * charWidth + 14 - editor.scrollLeft);
    const maxTop = Math.max(4, editor.clientHeight - 160);
    const maxLeft = Math.max(6, editor.clientWidth - 260);
    acPopup.style.top = `${Math.min(top, maxTop)}px`;
    acPopup.style.left = `${Math.min(left, maxLeft)}px`;
  }

  function refreshAutocomplete() {
    if (!acPopup || !window.JVSTUS_AC) return;
    if (editor.selectionStart !== editor.selectionEnd) {
      hideAutocomplete();
      return;
    }
    const next = window.JVSTUS_AC.getCompletions(editor.value, editor.selectionStart);
    if (!next) {
      hideAutocomplete();
      return;
    }
    acState = next;
    acSelectedIdx = Math.min(acSelectedIdx, next.items.length - 1);
    acPopup.replaceChildren();

    next.items.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = idx === acSelectedIdx ? "ac-item active" : "ac-item";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", idx === acSelectedIdx ? "true" : "false");

      const lbl = document.createElement("span");
      lbl.className = "ac-item-label";
      lbl.textContent = item.label;

      const det = document.createElement("span");
      det.className = "ac-item-detail";
      det.textContent = item.detail;

      btn.append(lbl, det);
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        acceptAutocomplete(idx);
      });
      acPopup.appendChild(btn);
    });

    positionAutocomplete();
    acPopup.hidden = false;
  }

  function syncAutofixButton() {
    if (!autofixToggle) return;
    autofixToggle.classList.toggle("active", autoFixEnabled);
    autofixToggle.setAttribute("aria-pressed", autoFixEnabled ? "true" : "false");
  }

  editor.addEventListener("input", () => {
    if (window.JVSTUS_AC && editor.selectionStart === editor.selectionEnd) {
      const dedent = window.JVSTUS_AC.applyDedentIfEfraumas(
        editor.value,
        editor.selectionStart
      );
      if (dedent) {
        editor.setRangeText(dedent.replacement, dedent.start, dedent.end, "end");
      }
    }
    updateGutter();
    scheduleDiagnostics();
    refreshAutocomplete();
    notifyCollabEdit();
  });
  editor.addEventListener("click", notifyCollabCursor);
  editor.addEventListener("mouseup", notifyCollabCursor);
  editor.addEventListener("keyup", notifyCollabCursor);
  editor.addEventListener("blur", () => {
    setTimeout(hideAutocomplete, 120);
  });
  editor.addEventListener("scroll", () => {
    gutter.scrollTop = editor.scrollTop;
    if (codeHighlight) {
      codeHighlight.scrollTop = editor.scrollTop;
      codeHighlight.scrollLeft = editor.scrollLeft;
    }
    if (acState) positionAutocomplete();
    renderPeerMarkers(lastPeers, myPeerId);
  });
  editor.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      hideAutocomplete();
      executeProgram();
      return;
    }

    if (acState && !acPopup.hidden) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        acSelectedIdx = (acSelectedIdx + 1) % acState.items.length;
        refreshAutocomplete();
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        acSelectedIdx =
          (acSelectedIdx - 1 + acState.items.length) % acState.items.length;
        refreshAutocomplete();
        return;
      }
      if (e.key === "Tab" || e.key === "Enter") {
        e.preventDefault();
        acceptAutocomplete(acSelectedIdx);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        hideAutocomplete();
        return;
      }
    }

    if (e.key === " " && autoFixEnabled && window.JVSTUS_AC) {
      if (editor.selectionStart === editor.selectionEnd) {
        const symbols = window.JVSTUS_AC.collectSymbols(editor.value);
        const fix = window.JVSTUS_AC.tryAutoFixBeforeCursor(
          editor.value,
          editor.selectionStart,
          symbols
        );
        if (fix) {
          editor.setRangeText(fix.to, fix.start, fix.end, "end");
          flashToast(fix.from, fix.to);
          updateGutter();
        }
      }
      return;
    }

    if (e.key === "Enter" && window.JVSTUS_AC) {
      if (editor.selectionStart === editor.selectionEnd) {
        if (autoFixEnabled) {
          const symbols = window.JVSTUS_AC.collectSymbols(editor.value);
          const fix = window.JVSTUS_AC.tryAutoFixBeforeCursor(
            editor.value,
            editor.selectionStart,
            symbols
          );
          if (fix) {
            editor.setRangeText(fix.to, fix.start, fix.end, "end");
            flashToast(fix.from, fix.to);
          }
        }
        const pos = editor.selectionStart;
        const lineStart = editor.value.lastIndexOf("\n", pos - 1) + 1;
        const lineBefore = editor.value.slice(lineStart, pos);
        const indent = window.JVSTUS_AC.getSmartIndent(lineBefore);
        e.preventDefault();
        editor.setRangeText("\n" + indent, pos, pos, "end");
        updateGutter();
        scheduleDiagnostics();
        hideAutocomplete();
      }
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

  autofixToggle?.addEventListener("click", () => {
    autoFixEnabled = !autoFixEnabled;
    try {
      localStorage.setItem("jvstus_autofix", autoFixEnabled ? "1" : "0");
    } catch {}
    syncAutofixButton();
  });

  stdinInput.addEventListener("input", () => {
    updateStdinMeta();
    notifyCollabEdit();
  });

  if (collab && collabNameInput) {
    collabNameInput.value = collab.getName();
    collabNameInput.addEventListener("change", () => {
      collabNameInput.value = collab.setName(collabNameInput.value);
    });
    collabNameInput.addEventListener("blur", () => {
      collabNameInput.value = collab.setName(collabNameInput.value);
    });
  }

  collabCreateBtn?.addEventListener("click", () => {
    if (!collab) return;
    if (collabNameInput) collab.setName(collabNameInput.value);
    const id = collab.generateRoomId();
    if (collabRoomInput) collabRoomInput.value = id;
    collab.join(id);
  });

  collabJoinBtn?.addEventListener("click", () => {
    if (!collab || !collabRoomInput) return;
    if (collabNameInput) collab.setName(collabNameInput.value);
    collab.join(collabRoomInput.value);
  });

  collabRoomInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && collab) {
      e.preventDefault();
      if (collabNameInput) collab.setName(collabNameInput.value);
      collab.join(collabRoomInput.value);
    }
  });

  collabCopyBtn?.addEventListener("click", async () => {
    if (!collab) return;
    try {
      await navigator.clipboard.writeText(collab.getShareUrl());
      const prev = collabCopyBtn.textContent;
      collabCopyBtn.textContent = UI_STRINGS[currentLang].copied;
      setTimeout(() => {
        collabCopyBtn.textContent = prev;
      }, 1500);
    } catch {}
  });

  collabLeaveBtn?.addEventListener("click", () => {
    if (!collab) return;
    collab.leave();
    chatMessages = [];
    unreadChat = 0;
    renderChatBadge();
    renderChatMessages();
    if (ranByPill) ranByPill.hidden = true;
  });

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
      window.addEventListener("keydown", (e) => {
    if (currentView !== "playground" || activeKeyBindings.length === 0) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;

    const k = normalizeBrowserKey(e.key);
    if (!k) return;
    const hasBinding =
      activeKeyBindings.includes(k) || activeKeyBindings.includes("Any");
    if (!hasBinding) return;

    e.preventDefault();
    pushEventAndRun({ type: "key", id: "", value: k });
  });

  loadPreset("aley_cube3d");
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

  tabUiBtn?.addEventListener("click", () => setRightTab("ui"));
  tabFsBtn?.addEventListener("click", () => setRightTab("fs"));
  tabConsoleBtn?.addEventListener("click", () => setBottomTab("console"));
  tabChatBtn?.addEventListener("click", () => setBottomTab("chat"));

  chatForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!collab || !collab.isConnected() || !chatInput) return;
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = "";
    try {
      await collab.sendChat(text);
    } catch {}
  });

  fsEditor?.addEventListener("input", () => {
    if (!activeFsPath) return;
    vfs[activeFsPath] = fsEditor.value;
    saveLocalVfs();
    renderFsExplorer();
    if (collab && collab.isConnected()) collab.pushFs(vfs);
  });

  fsNewBtn?.addEventListener("click", () => {
    const raw = window.prompt("New virtual Linux file path:", "/home/jvstus/new.txt");
    if (!raw) return;
    const clean = raw.trim().startsWith("/") ? raw.trim() : `/home/jvstus/${raw.trim()}`;
    if (Object.keys(vfs).length >= MAX_VFS_FILES && !Object.prototype.hasOwnProperty.call(vfs, clean)) {
      window.alert("Virtual filesystem full (max 64 files).");
      return;
    }
    if (!Object.prototype.hasOwnProperty.call(vfs, clean)) {
      vfs[clean] = "";
    }
    activeFsPath = clean;
    saveLocalVfs();
    renderFsExplorer();
    if (collab && collab.isConnected()) collab.pushFs(vfs);
  });

  fsDeleteBtn?.addEventListener("click", () => {
    if (!activeFsPath) return;
    delete vfs[activeFsPath];
    activeFsPath = Object.keys(vfs).sort()[0] || null;
    saveLocalVfs();
    renderFsExplorer();
    if (collab && collab.isConnected()) collab.pushFs(vfs);
  });

  fsResetBtn?.addEventListener("click", () => {
    vfs = { ...DEFAULT_VFS };
    activeFsPath = Object.keys(vfs).sort()[0] || null;
    saveLocalVfs();
    renderFsExplorer();
    if (collab && collab.isConnected()) collab.pushFs(vfs);
  });

  updateStdinMeta();
  renderFsExplorer();
  syncAutofixButton();
  applyLang(currentLang);
  setView(currentView, false);
  window.addEventListener("keydown", (e) => {
    if (currentView !== "playground" || activeKeyBindings.length === 0) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;

    const k = normalizeBrowserKey(e.key);
    if (!k) return;
    const hasBinding =
      activeKeyBindings.includes(k) || activeKeyBindings.includes("Any");
    if (!hasBinding) return;

    e.preventDefault();
    pushEventAndRun({ type: "key", id: "", value: k });
  });

  loadPreset("aley_cube3d");
  scheduleDiagnostics();

  const initialRoom = new URLSearchParams(window.location.search).get("room");
  if (initialRoom && collab) {
    if (collabRoomInput) collabRoomInput.value = initialRoom;
    collab.join(initialRoom);
  }
})();
