(() => {
  "use strict";

  const BLOCK_KW = new Set(["fall", "veganos", "neuerfall", "efraumas", "veg"]);
  const CMD_KW = new Set(["bob", "eli", "mas", "prod", "tom", "ui"]);
  const RAGE_KW = new Set(["bait", "rage"]);
  const TYPE_KW = new Set(["str", "int", "bool", "list", "any"]);
  const BUILTINS = new Set([
    "len",
    "has",
    "find",
    "insert",
    "remove",
    "pick",
    "int",
    "str",
    "ui_val",
  ]);
  const UI_ACTIONS = new Set([
    "window",
    "title",
    "text",
    "button",
    "input",
    "toggle",
    "slider",
    "progress",
    "badge",
    "list",
    "stage",
    "draw_rect",
    "draw_circle",
    "draw_line",
    "clear_stage",
    "set",
    "show",
    "close",
  ]);

  function pushSpan(frag, cls, text) {
    if (!text) return;
    if (!cls) {
      frag.appendChild(document.createTextNode(text));
      return;
    }
    const span = document.createElement("span");
    span.className = cls;
    span.textContent = text;
    frag.appendChild(span);
  }

  function isIdentStart(ch) {
    return (
      (ch >= "a" && ch <= "z") ||
      (ch >= "A" && ch <= "Z") ||
      ch === "_"
    );
  }

  function isIdentPart(ch) {
    return isIdentStart(ch) || (ch >= "0" && ch <= "9");
  }

  function isDigit(ch) {
    return ch >= "0" && ch <= "9";
  }

  function tokenizeLine(frag, line) {
    let i = 0;
    const len = line.length;

    // Leading whitespace
    while (i < len && (line[i] === " " || line[i] === "\t")) i++;
    if (i > 0) pushSpan(frag, "", line.slice(0, i));

    // Full-line comment or shebang
    if (i < len && (line[i] === "#" || (line[i] === "/" && line[i + 1] === "/"))) {
      pushSpan(frag, "hl-comment", line.slice(i));
      return;
    }

    let isFirstToken = true;
    let expectUiAction = false;
    let expectRage = false;
    let expectType = false;

    while (i < len) {
      const ch = line[i];

      if (ch === " " || ch === "\t") {
        let j = i;
        while (j < len && (line[j] === " " || line[j] === "\t")) j++;
        pushSpan(frag, "", line.slice(i, j));
        i = j;
        continue;
      }

      // String literal ("..." or '...')
      if (ch === '"' || ch === "'") {
        const quote = ch;
        let j = i + 1;
        while (j < len) {
          if (line[j] === "\\" && j + 1 < len) {
            j += 2;
            continue;
          }
          if (line[j] === quote) {
            j++;
            break;
          }
          j++;
        }
        pushSpan(frag, "hl-str", line.slice(i, j));
        i = j;
        isFirstToken = false;
        expectUiAction = false;
        expectRage = false;
        expectType = false;
        continue;
      }

      // Numbers (including negative literal like -1)
      if (isDigit(ch) || (ch === "-" && i + 1 < len && isDigit(line[i + 1]))) {
        let j = i + 1;
        while (j < len && isDigit(line[j])) j++;
        pushSpan(frag, "hl-num", line.slice(i, j));
        i = j;
        isFirstToken = false;
        expectUiAction = false;
        expectRage = false;
        expectType = false;
        continue;
      }

      // Two-char comparison operators
      if (
        (ch === "=" || ch === "!" || ch === "<" || ch === ">") &&
        line[i + 1] === "="
      ) {
        pushSpan(frag, "hl-punct", line.slice(i, i + 2));
        i += 2;
        isFirstToken = false;
        expectType = false;
        continue;
      }

      // Single-char punctuation & operators
      if ("[],():<>=+-*/".includes(ch)) {
        pushSpan(frag, "hl-punct", ch);
        i++;
        isFirstToken = false;
        expectUiAction = false;
        expectRage = false;
        expectType = ch === ":";
        continue;
      }

      // Identifiers & keywords
      if (isIdentStart(ch)) {
        let j = i + 1;
        while (j < len && isIdentPart(line[j])) j++;
        const word = line.slice(i, j);
        const nextChar = line[j];

        let cls = "";
        if (expectType && TYPE_KW.has(word)) {
          cls = "hl-type";
        } else if (expectUiAction && UI_ACTIONS.has(word)) {
          cls = "hl-ui-sub";
        } else if (expectRage && word === "rage") {
          cls = "hl-kw-rage";
        } else if (isFirstToken) {
          if (word === "bait") {
            cls = "hl-kw-rage";
            expectRage = true;
          } else if (BLOCK_KW.has(word)) {
            cls = "hl-kw-block";
          } else if (CMD_KW.has(word)) {
            cls = "hl-kw-cmd";
            if (word === "ui") expectUiAction = true;
          } else if (nextChar === "(" || BUILTINS.has(word)) {
            cls = "hl-builtin";
          }
        } else if (word === "true" || word === "false") {
          cls = "hl-num";
        } else if (BUILTINS.has(word) || nextChar === "(") {
          cls = "hl-builtin";
        } else if (RAGE_KW.has(word) && expectRage) {
          cls = "hl-kw-rage";
        }

        pushSpan(frag, cls, word);
        i = j;
        if (isFirstToken) isFirstToken = false;
        if (word !== "ui") expectUiAction = false;
        if (word !== "bait") expectRage = false;
        expectType = false;
        continue;
      }

      // Any other character (UTF-8, symbols)
      pushSpan(frag, "", ch);
      i++;
      isFirstToken = false;
      expectUiAction = false;
      expectRage = false;
      expectType = false;
    }
  }

  function renderHighlightedJvstus(container, code) {
    if (!container) return;
    const text = String(code ?? "");
    const frag = document.createDocumentFragment();
    const lines = text.split("\n");

    for (let idx = 0; idx < lines.length; idx++) {
      if (idx > 0) frag.appendChild(document.createTextNode("\n"));
      tokenizeLine(frag, lines[idx]);
    }

    // Preserve height when the textarea ends with a trailing newline
    if (text.endsWith("\n")) {
      frag.appendChild(document.createTextNode("\n"));
    }

    container.replaceChildren(frag);
  }

  window.JVSTUS_HL = { renderHighlightedJvstus };
})();
