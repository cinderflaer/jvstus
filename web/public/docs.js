(() => {
  "use strict";

  const DOCS_CONTENT = {
    en: {
      eyebrow: "jvstus v0.7.0 Reference",
      title: "Maps, Fake Linux FS, SysArgs & 10 stdlibs.",
      lead:
        "jvstus v0.7.0 adds first-class Maps ({}), Import Fs (real host FS on CLI, interactive 64-file Linux VFS in the browser), Import Sys (SysArgs/SysOs/SysVersion/SysCwd), and enough power to write a mini jvstus interpreter in jvstus itself.",
      tocTitle: "On this page",
      tryBtn: "Try in Playground",
      openPlayground: "Open Playground",
      colKeyword: "Keyword",
      colSyntax: "Syntax",
      colDesc: "What it does",
      sections: [
        {
          id: "syntax-rules",
          nav: "3 Syntax Rules",
          title: "The only 3 syntax rules",
          intro:
            "Every statement lives on its own line. Blank lines and comments starting with # or // are ignored:",
          bullets: [
            "Space separates the command from its arguments (e.g. Bob \"hello\").",
            "Comma separates multiple arguments (e.g. Eli x, 42 or Mas x, 1).",
            "Strict PascalCase & Automatic Types: Bob, Eli, Mas, Prod, Fall, Veganos, NeuerFall, Veg, Tom, Efraumas, Bait Rage, Peter <Action>, Import <Lib>, True/False. Never write : Int or : Str — inspect types at runtime with TypeOf(x)!",
          ],
          note:
            "Strings use \"double\" or 'single' quotes (supporting \\n, \\t, \\r, \\\", \\', \\\\). Integers are signed 64-bit. Booleans are True / False. Lists use [...].",
        },
        {
          id: "quickstart",
          nav: "Quickstart",
          title: "Quickstart in 10 seconds",
          intro:
            "No type annotations needed — just assign variables, do some math, check TypeOf, and yell into stdout with Bob.",
          code: `#!/usr/bin/env jvstus
Eli name, "World"
Eli score, 20
Mas score, 22
Bob "Hello", name, "— score is", score, "(" , TypeOf(score), ")"
Fall score, ==, 42
  Bob "Nice."
Efraumas
Veg 0`,
        },
        {
          id: "keywords",
          nav: "Keywords",
          title: "All 13 Keywords (v0.6)",
          intro: "Every command in the language, strict PascalCase:",
          table: [
            ["Bob", "Bob <expr>[, <expr>...]", "Prints values separated by spaces with a trailing newline."],
            ["Eli", "Eli <name>, <expr>", "Defines or updates a variable (type inferred automatically)."],
            ["Eli [i]", "Eli <list>[<i>]..., <expr>", "Writes to a 1-based layer/column slot (auto-grows up to 100,000)."],
            ["Mas", "Mas <var>, <rhs> | Mas <dst>, <a>, <b>", "Adds ints (negative subtracts), joins strings, or appends/concats lists."],
            ["Prod", "Prod <var>, <rhs> | Prod <dst>, <a>, <b>", "Multiplies 64-bit integers (overflow-checked)."],
            ["Fall", "Fall <cond> ... Efraumas", "Conditional block. Takes a Bool or <left>, <op>, <right>."],
            ["Veganos", "Veganos [<cond>] ... Efraumas", "Scratch-style loop: forever, repeat-N, or while. Exit with Veg."],
            ["Efraumas", "Efraumas", "Closes the innermost Fall, Veganos, or NeuerFall block."],
            ["NeuerFall", "NeuerFall <name>[, <p>...] ... Efraumas", "Defines a function. Call as name(a, b) or name a, b."],
            ["Veg", "Veg [<expr>]", "Returns from a function or exits the script (0..=255 sets exit code)."],
            ["Tom", "Tom <name>[, <prompt>]", "Reads one line from stdin into a variable."],
            ["Bait Rage", "Bait Rage[, <msg>...]", "Crashes immediately with a RuntimeError (exit code 1)."],
            ["Peter", "Peter <Action>[, <expr>...]", "Builds and controls native Wayland / Win32 / Web Preview windows & widgets."],
            ["Import", "Import <Lib> | Import \"file.jvstus\"", "Imports one of the 8 built-in stdlibs (or a local file outside the web sandbox)."],
          ],
          note: "Comparison operators inside Fall and Veganos: ==, !=, <, <=, >, >=.",
        },
        {
          id: "stdlib",
          nav: "Maps, Fs & Stdlibs",
          title: "Maps ({}), Virtual Linux FS & 10 Standard Libraries",
          intro:
            "v0.7.0 ships first-class Maps ({} / {\"k\": v}, Keys/Values, nested Eli M[\"a\"][\"b\"]), plus 10 pure-Blood standard libraries unlocked via Import <Lib>. Open the Linux FS tab in the right pane to inspect or edit /etc and /home/jvstus live!",
          table: [
            ["Math", "Import Math", "MathAbs, MathMin, MathMax, MathClamp, MathPow, MathSqrt, MathDiv, MathMod, MathSign"],
            ["Text", "Import Text", "TextUpper, TextLower, TextTrim, TextSplit, TextJoin, TextReplace, TextContains, TextStartsWith, TextEndsWith, TextReverse, TextRepeat"],
            ["Lists", "Import Lists", "ListsReverse, ListsSlice, ListsRange, ListsSum, ListsMin, ListsMax, ListsSort, ListsUnique, ListsCount, ListsFlat"],
            ["Random", "Import Random", "RandomInt, RandomBool, RandomChoice, RandomShuffle, RandomSeed"],
            ["Time", "Import Time", "TimeUnix, TimeMillis, TimeFormat"],
            ["Color", "Import Color", "ColorRgb, ColorMix, ColorInvert, ColorRandom"],
            ["Hash", "Import Hash", "HashFnv, HashHex, HashRot13, HashBase64Encode, HashBase64Decode"],
            ["Json", "Import Json", "JsonEncode, JsonDecode (supports Map <-> JSON objects!)"],
            ["Fs", "Import Fs", "FsRead, FsWrite, FsAppend, FsExists, FsList, FsDelete, FsMkdir (sandboxed Linux VFS online!)"],
            ["Sys", "Import Sys", "SysArgs, SysOs, SysVersion, SysCwd"],
          ],
          code: `Import Fs
Import Sys
Import Json

Eli cfg, {"os": SysOs(), "ver": SysVersion(), "args": SysArgs()}
Bob "Type:", TypeOf(cfg), "| Keys:", Keys(cfg)
Bob "/etc:", FsList("/etc")
FsWrite("/tmp/state.json", JsonEncode(cfg))
Bob "Saved:", FsRead("/tmp/state.json")
Veg 0`,
        },
        {
          id: "loops",
          nav: "Scratch Loops",
          title: "Scratch-style Veganos loops",
          intro:
            "Veganos covers all three classic Scratch loop blocks: repeat N times, while a condition is true, or loop forever until you break out with Veg.",
          code: `Eli sum, 0
Veganos 10
  Mas sum, 1
Efraumas
Bob "repeat 10:", sum

Eli tries, 0
Veganos
  Mas tries, 1
  Fall tries, ==, 3
    Bob "stopped forever loop at", tries
    Veg 0
  Efraumas
Efraumas`,
        },
        {
          id: "lists",
          nav: "Lists & Layers",
          title: "1-based Scratch lists, layers & builtins",
          intro:
            "Just like Scratch, indexing starts at 1 — never 0. Writing to slot 23 auto-grows the list, empty slots read back as \"\", and nested indexing (welt[23][4]) auto-promotes slots into 2D tables.",
          code: `Eli regal, []
Eli regal[23], "Hallo Ebene 23"
Bob "Layer 23:", regal[23], "| empty [1]:", regal[1], "| len:", Len(regal)

Eli welt, []
Eli welt[23][4], "Diamant"
Bob "23x4:", welt[23][4]

Eli bag, ["Bread", "Apple"]
Mas bag, "Compass"
Bob "has Apple:", Has(bag, "Apple"), "| find Compass:", Find(bag, "Compass")
Eli with_map, Insert(bag, 1, "Map")
Bob "after Insert:", with_map
Bob "after Remove:", Remove(with_map, 2)
Bob "dice 1..6:", Pick(1, 6), "| type:", TypeOf(bag)`,
          bullets: [
            "Len(x) — length of a list or UTF-8 character count of a string",
            "Has(list, v) — True if v exists in list",
            "Find(list, v) — 1-based index of v, or 0 if missing",
            "Insert(list, i, v) — returns a copy with v inserted at 1-based index i",
            "Remove(list, i) — returns a copy with item at 1-based index i removed",
            "Pick(a, b) — random integer between a and b (inclusive)",
            "Int(x) / Str(x) — type conversions",
            "TypeOf(x) — returns \"Str\", \"Int\", \"Bool\", or \"List\"",
            "PeterVal(id) — reads current value of a Peter UI widget",
          ],
        },
        {
          id: "native-ui",
          nav: "Peter UI & Stage",
          title: "Native Peter widgets & Stage canvas",
          intro:
            "jvstus ships a pure-Blood Wayland (Linux) + Win32 GDI (Windows) 2D software framebuffer library (zero .c files!). Locally it opens a real native window; online it renders live in the preview pane and shares state across collaborative rooms.",
          bullets: [
            "Peter Window, title, w, h[, \"Dark\"|\"Light\"] — configure window size and theme",
            "Peter Title, id, text  |  Peter Text, id, expr  |  Peter Badge, id, text[, tone]",
            "Peter Button, id, label, \"handler\"  |  Peter Input, id, label, init, \"handler\"",
            "Peter Toggle, id, label, checked, \"handler\"  |  Peter Slider, id, label, val, min, max, \"handler\"",
            "Peter Progress, id, val, max  |  Peter List, id, list_expr",
            "Peter Stage, id, w, h  |  Peter DrawRect / DrawCircle / DrawLine / ClearStage",
            "Peter Set, id, value_expr — update any widget dynamically inside a NeuerFall handler",
            "Peter Show / Peter Close — open the window event loop or close it",
          ],
          code: `NeuerFall on_ping
  Peter Set, "status", "PINGED"
  Peter DrawCircle, "stage", 120, 50, 22, "#D97757"
  Bob "button clicked!"
Efraumas

Peter Window, "Mini Studio", 420, 280, "Dark"
Peter Title, "hdr", "Hello Peter UI"
Peter Badge, "status", "READY", "Ok"
Peter Button, "btn", "Draw Circle", "on_ping"
Peter Stage, "stage", 240, 100
Peter DrawRect, "stage", 10, 10, 220, 80, "#2C2B28"
Peter Show`,
        },
        {
          id: "cli",
          nav: "CLI & Rooms",
          title: "CLI, Shebang & Live Collab Rooms",
          intro:
            "Run scripts directly on Linux (Wayland) or Windows (Win32 GDI), or share a live room right here in the browser via Create Room / Copy Link:",
          code: `./jvstus examples/stdlib.jvstus       # Run stdlib showcase
./examples/ui_demo.jvstus            # Native Wayland/Win32 window
./jvstus -e 'Bob "hello world"'      # Inline one-liner
./jvstus -                           # Read program from stdin
./jvstus --repl                      # Interactive REPL
./jvstus --web-json                  # JSON sandbox mode (file imports disabled)
./jvstus -v                          # Print version (jvstus 0.6.0)`,
          note:
            "On the web interpreter, execution is capped at 200,000 steps and a 2-second timeout. Local file imports (Import \"foo.jvstus\") are disabled online for safety.",
          rawCode: true,
        },
      ],
    },

    de: {
      eyebrow: "jvstus v0.7.0 Referenz",
      title: "Maps, Fake-Linux-FS, SysArgs & 10 Stdlibs.",
      lead:
        "jvstus v0.7.0 bringt echte Maps ({}), Import Fs (echtes Dateisystem in der CLI, interaktives 64-Datei-Linux-VFS im Browser), Import Sys (SysArgs/SysOs/SysVersion/SysCwd) und genug Power für einen Mini-jvstus-Interpreter in jvstus selbst.",
      tocTitle: "Auf dieser Seite",
      tryBtn: "In Playground testen",
      openPlayground: "Zum Playground",
      colKeyword: "Keyword",
      colSyntax: "Syntax",
      colDesc: "Was es tut",
      sections: [
        {
          id: "syntax-rules",
          nav: "3 Syntax-Regeln",
          title: "Die einzigen 3 Syntax-Regeln",
          intro:
            "Jede Anweisung steht in ihrer eigenen Zeile. Leerzeilen und Kommentare mit # oder // werden ignoriert:",
          bullets: [
            "Leerzeichen trennt den Befehl von seinen Argumenten (z. B. Bob \"hallo\").",
            "Komma trennt mehrere Argumente voneinander (z. B. Eli x, 42 oder Mas x, 1).",
            "Striktes PascalCase & automatische Typen: Bob, Eli, Mas, Prod, Fall, Veganos, NeuerFall, Veg, Tom, Efraumas, Bait Rage, Peter <Action>, Import <Lib>, True/False. Kein : Int oder : Str nötig — Typ abfragen geht mit TypeOf(x)!",
          ],
          note:
            "Strings nutzen \"doppelte\" oder 'einfache' Anführungszeichen (mit \\n, \\t, \\r, \\\", \\', \\\\). Ganzzahlen sind 64-Bit signed. Booleans sind True / False. Listen nutzen [...].",
        },
        {
          id: "quickstart",
          nav: "Schnellstart",
          title: "Schnellstart in 10 Sekunden",
          intro:
            "Keine Typannotationen mehr — einfach Variablen setzen, rechnen, TypeOf checken und mit Bob ausgeben.",
          code: `#!/usr/bin/env jvstus
Eli name, "Welt"
Eli score, 20
Mas score, 22
Bob "Hallo", name, "— Score ist", score, "(", TypeOf(score), ")"
Fall score, ==, 42
  Bob "Läuft."
Efraumas
Veg 0`,
        },
        {
          id: "keywords",
          nav: "Keywords",
          title: "Alle 13 Keywords (v0.6)",
          intro: "Jeder Befehl der Sprache — strikt in PascalCase:",
          table: [
            ["Bob", "Bob <expr>[, <expr>...]", "Gibt Werte mit Leerzeichen getrennt inkl. Zeilenumbruch aus."],
            ["Eli", "Eli <name>, <expr>", "Erstellt oder ändert eine Variable (Typ wird automatisch erkannt)."],
            ["Eli [i]", "Eli <list>[<i>]..., <expr>", "Schreibt in eine 1-basierte Ebene/Spalte (wächst automatisch bis 100.000)."],
            ["Mas", "Mas <var>, <rhs> | Mas <dst>, <a>, <b>", "Addiert Ints (negativ subtrahiert), klebt Strings oder hängt Listen an."],
            ["Prod", "Prod <var>, <rhs> | Prod <dst>, <a>, <b>", "Multipliziert 64-Bit-Integers (mit Overflow-Check)."],
            ["Fall", "Fall <cond> ... Efraumas", "Bedingung. Nimmt einen Bool oder <links>, <op>, <rechts>."],
            ["Veganos", "Veganos [<cond>] ... Efraumas", "Scratch-Schleife: für immer, N-mal oder solange wahr. Beenden mit Veg."],
            ["Efraumas", "Efraumas", "Schließt den innersten Fall-, Veganos- oder NeuerFall-Block."],
            ["NeuerFall", "NeuerFall <name>[, <p>...] ... Efraumas", "Definiert eine Funktion. Aufruf als name(a, b) oder name a, b."],
            ["Veg", "Veg [<expr>]", "Gibt einen Wert zurück oder beendet das Skript (0..=255 = Exit-Code)."],
            ["Tom", "Tom <name>[, <prompt>]", "Liest eine Zeile aus stdin in eine Variable ein."],
            ["Bait Rage", "Bait Rage[, <msg>...]", "Stürzt sofort mit einem RuntimeError ab (Exit-Code 1)."],
            ["Peter", "Peter <Action>[, <expr>...]", "Baut und steuert native Wayland- / Win32- / Web-Preview-Fenster & Widgets."],
            ["Import", "Import <Lib> | Import \"datei.jvstus\"", "Lädt eine der 8 Standardbibliotheken (oder lokal eine .jvstus-Datei)."],
          ],
          note: "Vergleichsoperatoren in Fall und Veganos: ==, !=, <, <=, >, >=.",
        },
        {
          id: "stdlib",
          nav: "Maps, Fs & Stdlibs",
          title: "Maps ({}), Virtuelles Linux-FS & 10 Standardbibliotheken",
          intro:
            "v0.7.0 bringt echte Maps ({} / {\"k\": v}, Keys/Values, verschachteltes Eli M[\"a\"][\"b\"]) sowie 10 reine Blood-Standardbibliotheken per Import <Lib>. Öffne rechts den Tab Linux FS, um /etc und /home/jvstus live anzusehen oder zu bearbeiten!",
          table: [
            ["Math", "Import Math", "MathAbs, MathMin, MathMax, MathClamp, MathPow, MathSqrt, MathDiv, MathMod, MathSign"],
            ["Text", "Import Text", "TextUpper, TextLower, TextTrim, TextSplit, TextJoin, TextReplace, TextContains, TextStartsWith, TextEndsWith, TextReverse, TextRepeat"],
            ["Lists", "Import Lists", "ListsReverse, ListsSlice, ListsRange, ListsSum, ListsMin, ListsMax, ListsSort, ListsUnique, ListsCount, ListsFlat"],
            ["Random", "Import Random", "RandomInt, RandomBool, RandomChoice, RandomShuffle, RandomSeed"],
            ["Time", "Import Time", "TimeUnix, TimeMillis, TimeFormat"],
            ["Color", "Import Color", "ColorRgb, ColorMix, ColorInvert, ColorRandom"],
            ["Hash", "Import Hash", "HashFnv, HashHex, HashRot13, HashBase64Encode, HashBase64Decode"],
            ["Json", "Import Json", "JsonEncode, JsonDecode (unterstützt Map <-> JSON-Objekte!)"],
            ["Fs", "Import Fs", "FsRead, FsWrite, FsAppend, FsExists, FsList, FsDelete, FsMkdir (Sandbox-Linux-VFS online!)"],
            ["Sys", "Import Sys", "SysArgs, SysOs, SysVersion, SysCwd"],
          ],
          code: `Import Fs
Import Sys
Import Json

Eli cfg, {"os": SysOs(), "ver": SysVersion(), "args": SysArgs()}
Bob "Typ:", TypeOf(cfg), "| Keys:", Keys(cfg)
Bob "/etc:", FsList("/etc")
FsWrite("/tmp/state.json", JsonEncode(cfg))
Bob "Gespeichert:", FsRead("/tmp/state.json")
Veg 0`,
        },
        {
          id: "loops",
          nav: "Scratch-Schleifen",
          title: "Scratch-artige Veganos-Schleifen",
          intro:
            "Veganos deckt alle drei klassischen Scratch-Blöcke ab: N-mal wiederholen, solange Bedingung wahr ist, oder Endlosschleife bis zum Ausstieg mit Veg.",
          code: `Eli summe, 0
Veganos 10
  Mas summe, 1
Efraumas
Bob "10x wiederholt:", summe

Eli versuche, 0
Veganos
  Mas versuche, 1
  Fall versuche, ==, 3
    Bob "Endlosschleife gestoppt bei", versuche
    Veg 0
  Efraumas
Efraumas`,
        },
        {
          id: "lists",
          nav: "Listen & Ebenen",
          title: "1-basierte Scratch-Listen, Ebenen & Builtins",
          intro:
            "Genau wie bei Scratch beginnt das Zählen bei 1 — niemals bei 0. Ein Schreibzugriff auf Slot 23 vergrößert die Liste automatisch, leere Slots liefern \"\" zurück und verschachtelte Zugriffe (welt[23][4]) bauen direkt 2D-Tabellen.",
          code: `Eli regal, []
Eli regal[23], "Hallo Ebene 23"
Bob "Ebene 23:", regal[23], "| leer [1]:", regal[1], "| len:", Len(regal)

Eli welt, []
Eli welt[23][4], "Diamant"
Bob "23x4:", welt[23][4]

Eli rucksack, ["Brot", "Apfel"]
Mas rucksack, "Kompass"
Bob "hat Apfel:", Has(rucksack, "Apfel"), "| Position Kompass:", Find(rucksack, "Kompass")
Eli mit_karte, Insert(rucksack, 1, "Karte")
Bob "nach Insert:", mit_karte
Bob "nach Remove:", Remove(mit_karte, 2)
Bob "Würfel 1..6:", Pick(1, 6), "| Typ:", TypeOf(rucksack)`,
          bullets: [
            "Len(x) — Länge einer Liste oder UTF-8-Zeichenanzahl eines Strings",
            "Has(list, v) — True, wenn v in der Liste vorkommt",
            "Find(list, v) — 1-basierter Index von v, oder 0 wenn nicht gefunden",
            "Insert(list, i, v) — gibt eine Kopie mit v an 1-basierter Position i zurück",
            "Remove(list, i) — gibt eine Kopie ohne Element i zurück",
            "Pick(a, b) — Zufallszahl zwischen a und b (inklusive)",
            "Int(x) / Str(x) — Typumwandlung",
            "TypeOf(x) — liefert \"Str\", \"Int\", \"Bool\" oder \"List\"",
            "PeterVal(id) — liest den aktuellen Wert eines Peter-UI-Widgets",
          ],
        },
        {
          id: "native-ui",
          nav: "Peter UI & Stage",
          title: "Native Peter-Widgets & Stage-Zeichenfläche",
          intro:
            "jvstus bringt eine reine Blood Wayland- (Linux) und Win32-GDI- (Windows) Software-Framebuffer-Library mit (null .c-Dateien!). Lokal öffnet sich ein echtes natives Fenster; online rendert alles live in der Preview und teilt sich den Zustand in Räumen.",
          bullets: [
            "Peter Window, title, w, h[, \"Dark\"|\"Light\"] — Fenstergröße und Theme setzen",
            "Peter Title, id, text  |  Peter Text, id, expr  |  Peter Badge, id, text[, tone]",
            "Peter Button, id, label, \"handler\"  |  Peter Input, id, label, init, \"handler\"",
            "Peter Toggle, id, label, checked, \"handler\"  |  Peter Slider, id, label, val, min, max, \"handler\"",
            "Peter Progress, id, val, max  |  Peter List, id, list_expr",
            "Peter Stage, id, w, h  |  Peter DrawRect / DrawCircle / DrawLine / ClearStage",
            "Peter Set, id, value_expr — aktualisiert Widgets dynamisch im NeuerFall-Handler",
            "Peter Show / Peter Close — öffnet die Event-Loop oder schließt das Fenster",
          ],
          code: `NeuerFall on_ping
  Peter Set, "status", "GEKLICKT"
  Peter DrawCircle, "stage", 120, 50, 22, "#D97757"
  Bob "Button geklickt!"
Efraumas

Peter Window, "Mini Studio", 420, 280, "Dark"
Peter Title, "hdr", "Hallo Peter UI"
Peter Badge, "status", "BEREIT", "Ok"
Peter Button, "btn", "Kreis zeichnen", "on_ping"
Peter Stage, "stage", 240, 100
Peter DrawRect, "stage", 10, 10, 220, 80, "#2C2B28"
Peter Show`,
        },
        {
          id: "cli",
          nav: "CLI & Räume",
          title: "CLI, Shebang & Live-Räume",
          intro:
            "Starte Skripte direkt unter Linux (Wayland) oder Windows (Win32 GDI) — oder teile live einen Raum im Browser über Raum erstellen / Link kopieren:",
          code: `./jvstus examples/stdlib.jvstus       # Stdlib-Showcase ausführen
./examples/ui_demo.jvstus            # Natives Wayland/Win32-Fenster
./jvstus -e 'Bob "hallo welt"'       # Inline-Einzeiler
./jvstus -                           # Programm von stdin lesen
./jvstus --repl                      # Interaktive REPL
./jvstus --web-json                  # JSON-Sandbox (Datei-Imports deaktiviert)
./jvstus -v                          # Version anzeigen (jvstus 0.6.0)`,
          note:
            "Im Web-Interpreter ist jede Ausführung auf 200.000 Schritte und 2 Sekunden Timeout begrenzt. Lokale Datei-Imports (Import \"foo.jvstus\") sind online aus Sicherheitsgründen deaktiviert.",
          rawCode: true,
        },
      ],
    },
  };

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function renderCodeBlock(sec, content, onTry) {
    const card = createEl("div", "doc-code-card");

    const bar = createEl("div", "doc-code-bar");
    const label = createEl("span", "doc-code-lang", "jvstus");
    bar.appendChild(label);

    if (!sec.rawCode && typeof onTry === "function") {
      const btn = createEl("button", "btn btn-primary doc-try-btn", content.tryBtn);
      btn.type = "button";
      btn.addEventListener("click", () => onTry(sec.code));
      bar.appendChild(btn);
    }

    const pre = createEl("pre", "doc-code-pre");
    const code = createEl("code", "");
    if (!sec.rawCode && window.JVSTUS_HL) {
      window.JVSTUS_HL.renderHighlightedJvstus(code, sec.code);
    } else {
      code.textContent = sec.code;
    }
    pre.appendChild(code);

    card.append(bar, pre);
    return card;
  }

  function renderDocs(container, lang, onTry, onOpenPlayground) {
    const content = DOCS_CONTENT[lang] || DOCS_CONTENT.en;
    container.replaceChildren();

    const layout = createEl("div", "docs-layout");

    const sidebar = createEl("aside", "docs-toc");
    sidebar.setAttribute("aria-label", content.tocTitle);
    sidebar.appendChild(createEl("p", "docs-toc-title", content.tocTitle));

    const navList = createEl("ul", "docs-toc-list");
    for (const sec of content.sections) {
      const li = createEl("li");
      const link = createEl("a", "docs-toc-link", sec.nav);
      link.href = `#doc-${sec.id}`;
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = container.querySelector(`#doc-${sec.id}`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      li.appendChild(link);
      navList.appendChild(li);
    }
    sidebar.appendChild(navList);

    const backBtn = createEl("button", "btn btn-ghost docs-back-btn", content.openPlayground);
    backBtn.type = "button";
    backBtn.addEventListener("click", () => {
      if (typeof onOpenPlayground === "function") onOpenPlayground();
    });
    sidebar.appendChild(backBtn);

    const article = createEl("article", "docs-article");

    const header = createEl("header", "docs-header");
    header.append(
      createEl("p", "docs-eyebrow", content.eyebrow),
      createEl("h1", "docs-title", content.title),
      createEl("p", "docs-lead", content.lead)
    );
    article.appendChild(header);

    for (const sec of content.sections) {
      const sectionEl = createEl("section", "docs-section");
      sectionEl.id = `doc-${sec.id}`;

      sectionEl.appendChild(createEl("h2", "docs-h2", sec.title));
      if (sec.intro) sectionEl.appendChild(createEl("p", "docs-p", sec.intro));

      if (Array.isArray(sec.table)) {
        const wrap = createEl("div", "docs-table-wrap");
        const table = createEl("table", "docs-table");
        const thead = createEl("thead");
        const hrow = createEl("tr");
        hrow.append(
          createEl("th", "", content.colKeyword),
          createEl("th", "", content.colSyntax),
          createEl("th", "", content.colDesc)
        );
        thead.appendChild(hrow);
        table.appendChild(thead);

        const tbody = createEl("tbody");
        for (const row of sec.table) {
          const tr = createEl("tr");
          const tdKw = createEl("td", "docs-kw");
          tdKw.appendChild(createEl("code", "", row[0]));
          const tdSyn = createEl("td", "docs-syn");
          tdSyn.appendChild(createEl("code", "", row[1]));
          const tdDesc = createEl("td", "", row[2]);
          tr.append(tdKw, tdSyn, tdDesc);
          tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        wrap.appendChild(table);
        sectionEl.appendChild(wrap);
      }

      if (Array.isArray(sec.bullets)) {
        const ul = createEl("ul", "docs-list");
        for (const item of sec.bullets) {
          ul.appendChild(createEl("li", "", item));
        }
        sectionEl.appendChild(ul);
      }

      if (sec.code) {
        sectionEl.appendChild(renderCodeBlock(sec, content, onTry));
      }

      if (sec.note) {
        sectionEl.appendChild(createEl("p", "docs-note", sec.note));
      }

      article.appendChild(sectionEl);
    }

    layout.append(sidebar, article);
    container.appendChild(layout);
  }

  window.JVSTUS_DOCS = { renderDocs };
})();
