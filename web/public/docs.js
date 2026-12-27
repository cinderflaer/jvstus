(() => {
  "use strict";

  const DOCS_CONTENT = {
    en: {
      eyebrow: "jvstus v0.4.0 Reference",
      title: "Yes, it’s bullshit — and that’s the point.",
      lead:
        "jvstus is a minimal, line-based esoteric scripting language written in pure Blood 0.0.25. It combines slightly cursed keywords, Scratch-style 1-based layers, and a real native Wayland/framebuffer UI library — running right here in your browser or natively on Linux.",
      tocTitle: "On this page",
      tryBtn: "Try in Playground",
      openPlayground: "Open Playground",
      colKeyword: "Keyword",
      colSyntax: "Syntax",
      colDesc: "What it does",
      sections: [
        {
          id: "syntax-rules",
          nav: "2 Syntax Rules",
          title: "The only 2 syntax rules",
          intro:
            "Every statement lives on its own line. Blank lines and comments starting with # or // are ignored. You only need to remember two rules:",
          bullets: [
            "Space separates the command from its arguments (e.g. bob \"hello\").",
            "Comma separates multiple arguments (e.g. eli x: int, 42 or mas x, 1).",
          ],
          note:
            "Strings use \"double\" or 'single' quotes (supporting \\n, \\t, \\r, \\\", \\', \\\\). Integers are signed 64-bit. Booleans are true / false. Lists use [...].",
        },
        {
          id: "quickstart",
          nav: "Quickstart",
          title: "Quickstart in 10 seconds",
          intro:
            "Define a typed variable, do some math, loop a bit, and yell into stdout with bob.",
          code: `#!/usr/bin/env jvstus
eli name: str, "World"
eli score: int, 20
mas score, 22
bob "Hello", name, "— score is", score
fall score, ==, 42
  bob "Nice."
efraumas
veg 0`,
        },
        {
          id: "keywords",
          nav: "Keywords",
          title: "All Keywords (v0.4)",
          intro: "Every command in the language, no hidden magic:",
          table: [
            ["bob", "bob <expr>[, <expr>...]", "Prints values separated by spaces with a trailing newline."],
            ["eli", "eli <name>[: <type>], <expr>", "Defines or updates a variable. Types: str, int, bool, list, any."],
            ["eli [i]", "eli <list>[<i>]..., <expr>", "Writes to a 1-based layer/column slot (auto-grows up to 100,000)."],
            ["mas", "mas <var>, <rhs> | mas <dst>, <a>, <b>", "Adds ints (negative subtracts), joins strings, or appends/concats lists."],
            ["prod", "prod <var>, <rhs> | prod <dst>, <a>, <b>", "Multiplies 64-bit integers (overflow-checked)."],
            ["fall", "fall <cond> ... efraumas", "Conditional block. Takes a bool or <left>, <op>, <right>."],
            ["veganos", "veganos [<cond>] ... efraumas", "Scratch-style loop: forever, repeat-N, or while. Exit with veg."],
            ["efraumas", "efraumas", "Closes the innermost fall, veganos, or neuerfall block."],
            ["neuerfall", "neuerfall <name>[, <p>[: <t>]...] ... efraumas", "Defines a function. Call as name(a, b) or name a, b."],
            ["veg", "veg [<expr>]", "Returns from a function or exits the script (0..=255 sets exit code)."],
            ["tom", "tom <name>[, <prompt>]", "Reads one line from stdin into a variable."],
            ["bait rage", "bait rage[, <msg>...]", "Crashes immediately with a RuntimeError (exit code 1)."],
            ["ui", "ui <action>[, <expr>...]", "Builds and controls native Wayland / Web Preview windows & widgets."],
          ],
          note: "Comparison operators inside fall and veganos: ==, !=, <, <=, >, >=.",
        },
        {
          id: "loops",
          nav: "Scratch Loops",
          title: "Scratch-style veganos loops",
          intro:
            "veganos covers all three classic Scratch loop blocks: repeat N times, repeat until/while a condition is false, or loop forever until you break out with veg.",
          code: `eli sum: int, 0
veganos 10
  mas sum, 1
efraumas
bob "repeat 10:", sum

eli tries: int, 0
veganos
  mas tries, 1
  fall tries, ==, 3
    bob "stopped forever loop at", tries
    veg 0
  efraumas
efraumas`,
        },
        {
          id: "lists",
          nav: "Lists & Layers",
          title: "1-based Scratch lists, layers & builtins",
          intro:
            "Just like Scratch, indexing starts at 1 — never 0. Writing to slot 23 auto-grows the list, empty slots read back as \"\", and nested indexing (welt[23][4]) auto-promotes slots into 2D tables.",
          code: `eli regal: list, []
eli regal[23], "Hallo Ebene 23"
bob "Layer 23:", regal[23], "| empty [1]:", regal[1], "| len:", len(regal)

eli welt: list, []
eli welt[23][4], "Diamant"
bob "23x4:", welt[23][4]

eli bag: list, ["Bread", "Apple"]
mas bag, "Compass"
bob "has Apple:", has(bag, "Apple"), "| find Compass:", find(bag, "Compass")
eli with_map: list, insert(bag, 1, "Map")
bob "after insert:", with_map
bob "after remove:", remove(with_map, 2)
bob "dice 1..6:", pick(1, 6)`,
          bullets: [
            "len(x) — length of a list or UTF-8 character count of a string",
            "has(list, v) — true if v exists in list",
            "find(list, v) — 1-based index of v, or 0 if missing",
            "insert(list, i, v) — returns a copy with v inserted at 1-based index i",
            "remove(list, i) — returns a copy with item at 1-based index i removed",
            "pick(a, b) — random integer between a and b (inclusive)",
            "int(x) / str(x) — type conversions",
            "ui_val(id) — reads current value of a UI widget (input, slider, toggle, text, etc.)",
          ],
        },
        {
          id: "native-ui",
          nav: "Native UI & Stage",
          title: "Native UI widgets & Stage canvas",
          intro:
            "jvstus ships a pure-Blood Wayland + 2D software framebuffer library (zero .c files!). Locally it opens a real native Linux window; online it renders live in the preview pane and replays button, input, toggle, and slider events through --web-json.",
          bullets: [
            "ui window, title, w, h[, \"dark\"|\"light\"] — configure window size and theme",
            "ui title, id, text  |  ui text, id, expr  |  ui badge, id, text[, tone]",
            "ui button, id, label, \"handler\"  |  ui input, id, label, init, \"handler\"",
            "ui toggle, id, label, checked, \"handler\"  |  ui slider, id, label, val, min, max, \"handler\"",
            "ui progress, id, val, max  |  ui list, id, list_expr",
            "ui stage, id, w, h  |  ui draw_rect / draw_circle / draw_line / clear_stage",
            "ui set, id, value_expr — update any widget dynamically inside a neuerfall handler",
            "ui show / ui close — open the window event loop or close it",
          ],
          code: `neuerfall on_ping
  ui set, "status", "PINGED"
  ui draw_circle, "stage", 120, 50, 22, "#D97757"
  bob "button clicked!"
efraumas

ui window, "Mini Studio", 420, 280, "dark"
ui title, "hdr", "Hello Native UI"
ui badge, "status", "READY", "ok"
ui button, "btn", "Draw Circle", "on_ping"
ui stage, "stage", 240, 100
ui draw_rect, "stage", 10, 10, 220, 80, "#2C2B28"
ui show`,
        },
        {
          id: "cli",
          nav: "CLI & Wayland",
          title: "CLI, Shebang & local Wayland usage",
          intro:
            "Want to run scripts directly on your Linux box or pop open a real Wayland window? Compile or download the pure-Blood jvstus binary and run it straight from your terminal:",
          code: `./jvstus examples/hello.jvstus        # Run a script file
./examples/ui_demo.jvstus            # Native Wayland window (via shebang)
./jvstus -e 'bob "hello world"'      # Inline one-liner
./jvstus -                           # Read program from stdin
./jvstus --repl                      # Interactive REPL
./jvstus --web-json                  # JSON sandbox mode used by this site
./jvstus -v                          # Print version (jvstus 0.4.0)`,
          note:
            "On the web interpreter, execution is capped at 200,000 steps and a 2-second timeout so infinite veganos loops can’t stall the server. Go ahead and try breaking it with bait rage.",
          rawCode: true,
        },
      ],
    },

    de: {
      eyebrow: "jvstus v0.4.0 Referenz",
      title: "Ja, es ist kompletter Blödsinn — und genau das ist der Punkt.",
      lead:
        "jvstus ist eine minimale, zeilenbasierte esoterische Skriptsprache, komplett in reinem Blood 0.0.25 geschrieben. Sie kombiniert leicht verfluchte Keywords, Scratch-artige 1-basierte Ebenen und eine echte native Wayland/Framebuffer-UI-Library — direkt hier im Browser oder nativ unter Linux.",
      tocTitle: "Auf dieser Seite",
      tryBtn: "In Playground testen",
      openPlayground: "Zum Playground",
      colKeyword: "Keyword",
      colSyntax: "Syntax",
      colDesc: "Was es tut",
      sections: [
        {
          id: "syntax-rules",
          nav: "2 Syntax-Regeln",
          title: "Die einzigen 2 Syntax-Regeln",
          intro:
            "Jede Anweisung steht in ihrer eigenen Zeile. Leerzeilen und Kommentare mit # oder // werden ignoriert. Du musst dir genau zwei Regeln merken:",
          bullets: [
            "Leerzeichen trennt den Befehl von seinen Argumenten (z. B. bob \"hallo\").",
            "Komma trennt mehrere Argumente voneinander (z. B. eli x: int, 42 oder mas x, 1).",
          ],
          note:
            "Strings nutzen \"doppelte\" oder 'einfache' Anführungszeichen (mit \\n, \\t, \\r, \\\", \\', \\\\). Ganzzahlen sind 64-Bit signed. Booleans sind true / false. Listen nutzen [...].",
        },
        {
          id: "quickstart",
          nav: "Schnellstart",
          title: "Schnellstart in 10 Sekunden",
          intro:
            "Variable mit Typ anlegen, kurz rechnen, abfragen und mit bob in die Konsole brüllen.",
          code: `#!/usr/bin/env jvstus
eli name: str, "Welt"
eli score: int, 20
mas score, 22
bob "Hallo", name, "— Score ist", score
fall score, ==, 42
  bob "Läuft."
efraumas
veg 0`,
        },
        {
          id: "keywords",
          nav: "Keywords",
          title: "Alle Keywords (v0.4)",
          intro: "Jeder Befehl der Sprache — keine versteckte Magie:",
          table: [
            ["bob", "bob <expr>[, <expr>...]", "Gibt Werte mit Leerzeichen getrennt inkl. Zeilenumbruch aus."],
            ["eli", "eli <name>[: <type>], <expr>", "Erstellt oder ändert eine Variable. Typen: str, int, bool, list, any."],
            ["eli [i]", "eli <list>[<i>]..., <expr>", "Schreibt in eine 1-basierte Ebene/Spalte (wächst automatisch bis 100.000)."],
            ["mas", "mas <var>, <rhs> | mas <dst>, <a>, <b>", "Addiert Ints (negativ subtrahiert), klebt Strings oder hängt Listen an."],
            ["prod", "prod <var>, <rhs> | prod <dst>, <a>, <b>", "Multipliziert 64-Bit-Integers (mit Overflow-Check)."],
            ["fall", "fall <cond> ... efraumas", "Bedingung. Nimmt einen Bool oder <links>, <op>, <rechts>."],
            ["veganos", "veganos [<cond>] ... efraumas", "Scratch-Schleife: für immer, N-mal oder solange wahr. Beenden mit veg."],
            ["efraumas", "efraumas", "Schließt den innersten fall-, veganos- oder neuerfall-Block."],
            ["neuerfall", "neuerfall <name>[, <p>[: <t>]...] ... efraumas", "Definiert eine Funktion. Aufruf als name(a, b) oder name a, b."],
            ["veg", "veg [<expr>]", "Gibt einen Wert zurück oder beendet das Skript (0..=255 = Exit-Code)."],
            ["tom", "tom <name>[, <prompt>]", "Liest eine Zeile aus stdin in eine Variable ein."],
            ["bait rage", "bait rage[, <msg>...]", "Stürzt sofort mit einem RuntimeError ab (Exit-Code 1)."],
            ["ui", "ui <action>[, <expr>...]", "Baut und steuert native Wayland- / Web-Preview-Fenster & Widgets."],
          ],
          note: "Vergleichsoperatoren in fall und veganos: ==, !=, <, <=, >, >=.",
        },
        {
          id: "loops",
          nav: "Scratch-Schleifen",
          title: "Scratch-artige veganos-Schleifen",
          intro:
            "veganos deckt alle drei klassischen Scratch-Blöcke ab: N-mal wiederholen, solange Bedingung wahr ist, oder Endlosschleife bis zum Ausstieg mit veg.",
          code: `eli summe: int, 0
veganos 10
  mas summe, 1
efraumas
bob "10x wiederholt:", summe

eli versuche: int, 0
veganos
  mas versuche, 1
  fall versuche, ==, 3
    bob "Endlosschleife gestoppt bei", versuche
    veg 0
  efraumas
efraumas`,
        },
        {
          id: "lists",
          nav: "Listen & Ebenen",
          title: "1-basierte Scratch-Listen, Ebenen & Builtins",
          intro:
            "Genau wie bei Scratch beginnt das Zählen bei 1 — niemals bei 0. Ein Schreibzugriff auf Slot 23 vergrößert die Liste automatisch, leere Slots liefern \"\" zurück und verschachtelte Zugriffe (welt[23][4]) bauen direkt 2D-Tabellen.",
          code: `eli regal: list, []
eli regal[23], "Hallo Ebene 23"
bob "Ebene 23:", regal[23], "| leer [1]:", regal[1], "| len:", len(regal)

eli welt: list, []
eli welt[23][4], "Diamant"
bob "23x4:", welt[23][4]

eli rucksack: list, ["Brot", "Apfel"]
mas rucksack, "Kompass"
bob "hat Apfel:", has(rucksack, "Apfel"), "| Position Kompass:", find(rucksack, "Kompass")
eli mit_karte: list, insert(rucksack, 1, "Karte")
bob "nach insert:", mit_karte
bob "nach remove:", remove(mit_karte, 2)
bob "Würfel 1..6:", pick(1, 6)`,
          bullets: [
            "len(x) — Länge einer Liste oder UTF-8-Zeichenanzahl eines Strings",
            "has(list, v) — true, wenn v in der Liste vorkommt",
            "find(list, v) — 1-basierter Index von v, oder 0 wenn nicht gefunden",
            "insert(list, i, v) — gibt eine Kopie mit v an 1-basierter Position i zurück",
            "remove(list, i) — gibt eine Kopie ohne Element i zurück",
            "pick(a, b) — Zufallszahl zwischen a und b (inklusive)",
            "int(x) / str(x) — Typumwandlung",
            "ui_val(id) — liest den aktuellen Wert eines UI-Widgets (Input, Slider, Toggle, Text ...)",
          ],
        },
        {
          id: "native-ui",
          nav: "Native UI & Stage",
          title: "Native UI-Widgets & Stage-Zeichenfläche",
          intro:
            "jvstus bringt eine reine Blood Wayland- und 2D-Software-Framebuffer-Library mit (null .c-Dateien!). Lokal öffnet sich ein echtes natives Linux-Fenster; online rendert alles live in der Preview und spielt Klicks, Eingaben, Toggles und Slider über --web-json ab.",
          bullets: [
            "ui window, title, w, h[, \"dark\"|\"light\"] — Fenstergröße und Theme setzen",
            "ui title, id, text  |  ui text, id, expr  |  ui badge, id, text[, tone]",
            "ui button, id, label, \"handler\"  |  ui input, id, label, init, \"handler\"",
            "ui toggle, id, label, checked, \"handler\"  |  ui slider, id, label, val, min, max, \"handler\"",
            "ui progress, id, val, max  |  ui list, id, list_expr",
            "ui stage, id, w, h  |  ui draw_rect / draw_circle / draw_line / clear_stage",
            "ui set, id, value_expr — aktualisiert Widgets dynamisch im neuerfall-Handler",
            "ui show / ui close — öffnet die Event-Loop oder schließt das Fenster",
          ],
          code: `neuerfall on_ping
  ui set, "status", "GEKLICKT"
  ui draw_circle, "stage", 120, 50, 22, "#D97757"
  bob "Button geklickt!"
efraumas

ui window, "Mini Studio", 420, 280, "dark"
ui title, "hdr", "Hallo Native UI"
ui badge, "status", "BEREIT", "ok"
ui button, "btn", "Kreis zeichnen", "on_ping"
ui stage, "stage", 240, 100
ui draw_rect, "stage", 10, 10, 220, 80, "#2C2B28"
ui show`,
        },
        {
          id: "cli",
          nav: "CLI & Wayland",
          title: "CLI, Shebang & lokales Wayland",
          intro:
            "Du willst Skripte direkt auf deinem Linux-Rechner ausführen oder ein echtes Wayland-Fenster öffnen? Bau das reine Blood-Binary und starte es direkt im Terminal:",
          code: `./jvstus examples/hello.jvstus        # Skriptdatei ausführen
./examples/ui_demo.jvstus            # Natives Wayland-Fenster (via Shebang)
./jvstus -e 'bob "hallo welt"'       # Inline-Einzeiler
./jvstus -                           # Programm von stdin lesen
./jvstus --repl                      # Interaktive REPL
./jvstus --web-json                  # JSON-Sandbox-Modus für diese Website
./jvstus -v                          # Version anzeigen (jvstus 0.4.0)`,
          note:
            "Im Web-Interpreter ist jede Ausführung auf 200.000 Schritte und 2 Sekunden Timeout begrenzt, damit endlose veganos-Schleifen den Server nicht einfrieren. Probier ruhig mal bait rage aus.",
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
    const tocHeading = createEl("p", "docs-toc-title", content.tocTitle);
    sidebar.appendChild(tocHeading);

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
