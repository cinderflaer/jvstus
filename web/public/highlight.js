(() => {
  "use strict";

  const BLOCK_KW = new Set(["Fall", "Veganos", "NeuerFall", "Efraumas", "Veg"]);
  const CMD_KW = new Set(["Bob", "Eli", "Mas", "Prod", "Tom", "Peter", "Aley", "Import"]);
  const RAGE_KW = new Set(["Bait", "Rage"]);
  const STDLIBS = new Set([
    "Math",
    "Text",
    "Lists",
    "Random",
    "Time",
    "Color",
    "Hash",
    "Json",
    "Fs",
    "Sys",
  ]);
  const BUILTINS = new Set([
    "Len",
    "Has",
    "Find",
    "Insert",
    "Remove",
    "Pick",
    "Int",
    "Str",
    "PeterVal",
    "TypeOf",
    "Keys",
    "Values",
    "MathAbs", "MathMin", "MathMax", "MathClamp", "MathPow", "MathSqrt", "MathDiv", "MathMod", "MathSign",
    "MathSin", "MathCos", "MathAtan2",
    "TextUpper", "TextLower", "TextTrim", "TextSplit", "TextJoin", "TextReplace",
    "TextContains", "TextStartsWith", "TextEndsWith", "TextReverse", "TextRepeat",
    "ListsReverse", "ListsSlice", "ListsRange", "ListsSum", "ListsMin", "ListsMax",
    "ListsSort", "ListsUnique", "ListsCount", "ListsFlat",
    "RandomInt", "RandomBool", "RandomChoice", "RandomShuffle", "RandomSeed",
    "TimeUnix", "TimeMillis", "TimeFormat",
    "ColorRgb", "ColorMix", "ColorInvert", "ColorRandom",
    "HashFnv", "HashHex", "HashRot13", "HashBase64Encode", "HashBase64Decode",
    "JsonEncode", "JsonDecode",
    "FsRead", "FsWrite", "FsAppend", "FsExists", "FsList", "FsDelete", "FsMkdir",
    "SysArgs", "SysOs", "SysVersion", "SysCwd",
    "AleyX", "AleyY", "AleyAngle",
    "LastKey",
    "MouseX", "MouseY", "MouseDown", "MouseDx", "MouseDy",
  ]);
  const ALEY_ACTIONS = new Set([
    "Down", "Up", "Clear", "Color", "Size", "Move", "Turn", "Angle", "GoTo", "PointTo", "Stamp", "Home", "Bg",
  ]);
  const UI_ACTIONS = new Set([
    "Window",
    "Title",
    "Text",
    "Button",
    "Input",
    "Toggle",
    "Slider",
    "Progress",
    "Badge",
    "List",
    "Stage",
    "DrawRect",
    "DrawCircle",
    "DrawLine",
    "ClearStage",
    "Set",
    "OnKey",
    "OnMouse",
    "OnClick",
    "OnMouseUp",
    "Show",
    "Close",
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
    return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_";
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

    while (i < len && (line[i] === " " || line[i] === "\t")) i++;
    if (i > 0) pushSpan(frag, "", line.slice(0, i));

    if (i < len && (line[i] === "#" || (line[i] === "/" && line[i + 1] === "/"))) {
      pushSpan(frag, "hl-comment", line.slice(i));
      return;
    }

    let isFirstToken = true;
    let expectUiAction = false;
    let expectAleyAction = false;
    let expectRage = false;
    let expectLib = false;

    while (i < len) {
      const ch = line[i];

      if (ch === " " || ch === "\t") {
        let j = i;
        while (j < len && (line[j] === " " || line[j] === "\t")) j++;
        pushSpan(frag, "", line.slice(i, j));
        i = j;
        continue;
      }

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
        expectLib = false;
        continue;
      }

      if (isDigit(ch) || (ch === "-" && i + 1 < len && isDigit(line[i + 1]))) {
        let j = i + 1;
        while (j < len && isDigit(line[j])) j++;
        pushSpan(frag, "hl-num", line.slice(i, j));
        i = j;
        isFirstToken = false;
        expectUiAction = false;
        expectRage = false;
        expectLib = false;
        continue;
      }

      if (
        (ch === "=" || ch === "!" || ch === "<" || ch === ">") &&
        line[i + 1] === "="
      ) {
        pushSpan(frag, "hl-punct", line.slice(i, i + 2));
        i += 2;
        isFirstToken = false;
        expectLib = false;
        continue;
      }

      if ("[],(){}:<>=+-*/".includes(ch)) {
        pushSpan(frag, "hl-punct", ch);
        i++;
        isFirstToken = false;
        expectUiAction = false;
        expectRage = false;
        expectLib = false;
        continue;
      }

      if (isIdentStart(ch)) {
        let j = i + 1;
        while (j < len && isIdentPart(line[j])) j++;
        const word = line.slice(i, j);
        const nextChar = line[j];

        let cls = "";
        if (expectLib && STDLIBS.has(word)) {
          cls = "hl-type";
        } else if (expectUiAction && UI_ACTIONS.has(word)) {
          cls = "hl-ui-sub";
        } else if (expectAleyAction && ALEY_ACTIONS.has(word)) {
          cls = "hl-ui-sub";
        } else if (expectRage && word === "Rage") {
          cls = "hl-kw-rage";
        } else if (isFirstToken) {
          if (word === "Bait") {
            cls = "hl-kw-rage";
            expectRage = true;
          } else if (BLOCK_KW.has(word)) {
            cls = "hl-kw-block";
          } else if (CMD_KW.has(word)) {
            cls = "hl-kw-cmd";
            if (word === "Peter") expectUiAction = true;
            else if (word === "Aley") expectAleyAction = true;
            else if (word === "Import") expectLib = true;
          } else if (nextChar === "(" || BUILTINS.has(word)) {
            cls = "hl-builtin";
          }
        } else if (word === "True" || word === "False") {
          cls = "hl-num";
        } else if (BUILTINS.has(word) || nextChar === "(") {
          cls = "hl-builtin";
        } else if (RAGE_KW.has(word) && expectRage) {
          cls = "hl-kw-rage";
        }

        pushSpan(frag, cls, word);
        i = j;
        if (isFirstToken) isFirstToken = false;
        if (word !== "Peter") expectUiAction = false;
        if (word !== "Aley") expectAleyAction = false;
        if (word !== "Bait") expectRage = false;
        if (word !== "Import") expectLib = false;
        continue;
      }

      pushSpan(frag, "", ch);
      i++;
      isFirstToken = false;
      expectUiAction = false;
      expectRage = false;
      expectLib = false;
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

    if (text.endsWith("\n")) {
      frag.appendChild(document.createTextNode("\n"));
    }

    container.replaceChildren(frag);
  }

  window.JVSTUS_HL = { renderHighlightedJvstus };
})();
