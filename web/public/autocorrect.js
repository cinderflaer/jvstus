(() => {
  "use strict";

  const KEYWORDS = [
    "Bob",
    "Eli",
    "Mas",
    "Prod",
    "Fall",
    "Veganos",
    "NeuerFall",
    "Veg",
    "Tom",
    "Efraumas",
    "Bait",
    "Peter",
    "Aley",
    "Import",
  ];
  const KEYWORD_SET = new Set(KEYWORDS);

  const STDLIBS = [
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
  ];
  const STDLIB_SET = new Set(STDLIBS);

  const ALEY_ACTIONS = [
    "Down", "Up", "Clear", "Color", "Size", "Move", "Turn", "Angle", "GoTo", "PointTo", "Stamp", "Home", "Bg",
  ];
  const ALEY_ACTION_SET = new Set(ALEY_ACTIONS);
  const ALEY_TEMPLATES = {
    Down: "Down",
    Up: "Up",
    Clear: "Clear",
    Color: 'Color, "#D97757"',
    Size: "Size, 3",
    Move: "Move, 40",
    Turn: "Turn, 90",
    Angle: "Angle, 0",
    GoTo: "GoTo, 240, 160",
    PointTo: "PointTo, 240, 160",
    Stamp: "Stamp",
    Home: "Home",
    Bg: 'Bg, "#181715"',
  };

  const UI_ACTIONS = [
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
  ];
  const UI_ACTION_SET = new Set(UI_ACTIONS);

  const BOOLS = ["True", "False"];
  const BOOL_SET = new Set(BOOLS);

  const BUILTINS = [
    "Len", "Has", "Find", "Insert", "Remove", "Pick", "Int", "Str", "PeterVal", "TypeOf", "Keys", "Values",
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
  ];
  const BUILTIN_SET = new Set(BUILTINS);

  const BLOCK_OPENERS = new Set(["Fall", "Veganos", "NeuerFall"]);

  const SNAKE_MAP = {
    draw_rect: "DrawRect",
    draw_circle: "DrawCircle",
    draw_line: "DrawLine",
    clear_stage: "ClearStage",
    ui_val: "PeterVal",
    uival: "PeterVal",
    peter_val: "PeterVal",
    type_of: "TypeOf",
    typeof: "TypeOf",
    goto: "GoTo",
    point_to: "PointTo",
    pointto: "PointTo",
    aley_x: "AleyX",
    aley_y: "AleyY",
    aley_angle: "AleyAngle",
    last_key: "LastKey",
    on_key: "OnKey",
    on_mouse: "OnMouse",
    on_click: "OnClick",
    on_mouse_up: "OnMouseUp",
    mouse_x: "MouseX",
    mouse_y: "MouseY",
    mouse_down: "MouseDown",
    mouse_dx: "MouseDx",
    mouse_dy: "MouseDy",
    math_sin: "MathSin",
    math_cos: "MathCos",
    math_atan2: "MathAtan2",
    ui: "Peter",
  };

  const UI_TEMPLATES = {
    Window: 'Window, "App", 640, 480, "Dark"',
    Title: 'Title, "hdr", "Title"',
    Text: 'Text, "lbl", "Hello"',
    Button: 'Button, "btn", "Click", "on_click"',
    Input: 'Input, "inp", "Label", "", "on_input"',
    Toggle: 'Toggle, "tog", "Option", False, "on_toggle"',
    Slider: 'Slider, "sld", "Value", 0, 0, 10, "on_slider"',
    Progress: 'Progress, "prog", 0, 10',
    Badge: 'Badge, "bdg", "READY", "Ok"',
    List: 'List, "lst", items',
    Stage: 'Stage, "canvas", 320, 160',
    DrawRect: 'DrawRect, "canvas", 16, 16, 80, 60, "#2C2B28"',
    DrawCircle: 'DrawCircle, "canvas", 100, 80, 24, "#D97757"',
    DrawLine: 'DrawLine, "canvas", 16, 130, 220, 130, "#6CA97F"',
    ClearStage: 'ClearStage, "canvas"',
    Set: 'Set, "id", value',
    OnKey: 'OnKey, "Up", "on_up"',
    OnMouse: 'OnMouse, "MoveDraw"',
    OnClick: 'OnClick, "StartDraw"',
    OnMouseUp: 'OnMouseUp, "StopDraw"',
    Show: "Show",
    Close: "Close",
  };

  function isIdentStart(ch) {
    return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_";
  }

  function isIdentPart(ch) {
    return isIdentStart(ch) || (ch >= "0" && ch <= "9");
  }

  function editDistance(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;
    const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) d[i][0] = i;
    for (let j = 0; j <= n; j++) d[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        let best = Math.min(
          d[i - 1][j] + 1,
          d[i][j - 1] + 1,
          d[i - 1][j - 1] + cost
        );
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          best = Math.min(best, d[i - 2][j - 2] + 1);
        }
        d[i][j] = best;
      }
    }
    return d[m][n];
  }

  function findPascalMatch(word, candidates, forcedMax) {
    const lower = word.toLowerCase();
    const compact = lower.replace(/_/g, "");

    if (SNAKE_MAP[lower] && candidates.includes(SNAKE_MAP[lower])) {
      return SNAKE_MAP[lower] === word ? null : SNAKE_MAP[lower];
    }

    for (const c of candidates) {
      if (c === word) return null;
      if (c.toLowerCase() === lower || c.toLowerCase() === compact) return c;
    }

    if (lower.length < 3) return null;
    const maxDist = forcedMax ?? (lower.length <= 4 ? 1 : 2);
    let bestWord = null;
    let bestDist = maxDist + 1;
    let tied = false;

    for (const cand of candidates) {
      const dist = editDistance(compact, cand.toLowerCase());
      if (dist > 0 && dist < bestDist) {
        bestDist = dist;
        bestWord = cand;
        tied = false;
      } else if (dist === bestDist && cand !== bestWord) {
        tied = true;
      }
    }

    if (!bestWord || tied || bestDist > maxDist) return null;
    return bestWord;
  }

  function isInsideStringOrComment(line, col) {
    let i = 0;
    while (i < line.length && (line[i] === " " || line[i] === "\t")) i++;
    if (i < line.length && (line[i] === "#" || (line[i] === "/" && line[i + 1] === "/"))) {
      return true;
    }
    let quote = null;
    for (let k = i; k < col && k < line.length; k++) {
      const ch = line[k];
      if (quote) {
        if (ch === "\\" && k + 1 < line.length) {
          k++;
          continue;
        }
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      }
    }
    return quote !== null;
  }

  function collectSymbols(code) {
    const vars = new Set();
    const funcs = new Set();
    const lines = code.split("\n");

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")) continue;

      const eliMatch = /^(?:Eli|eli)\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
      if (eliMatch) vars.add(eliMatch[1]);

      const tomMatch = /^(?:Tom|tom)\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
      if (tomMatch) vars.add(tomMatch[1]);

      const masMatch = /^(?:Mas|mas)\s+([A-Za-z_][A-Za-z0-9_]*)\s*,[^,]+,/.exec(trimmed);
      if (masMatch) vars.add(masMatch[1]);

      const prodMatch = /^(?:Prod|prod)\s+([A-Za-z_][A-Za-z0-9_]*)\s*,[^,]+,/.exec(trimmed);
      if (prodMatch) vars.add(prodMatch[1]);

      const fnMatch = /^(?:NeuerFall|neuerfall)\s+([A-Za-z_][A-Za-z0-9_]*)(.*)$/.exec(trimmed);
      if (fnMatch) {
        funcs.add(fnMatch[1]);
        const params = fnMatch[2].split(",");
        for (const p of params) {
          const pm = /^\s*([A-Za-z_][A-Za-z0-9_]*)/.exec(p);
          if (pm) vars.add(pm[1]);
        }
      }
    }

    return { vars, funcs };
  }

  function getLineContext(line, col) {
    const before = line.slice(0, col);
    let i = 0;
    while (i < before.length && (before[i] === " " || before[i] === "\t")) i++;
    const content = before.slice(i);

    if (/^[A-Za-z_]*$/.test(content)) {
      return { kind: "command", prefix: content };
    }
    const uiM = /^(?:Peter|peter|Ui|ui)\s+([A-Za-z_]*)$/.exec(content);
    if (uiM) return { kind: "ui", prefix: uiM[1] };

    const aleyM = /^(?:Aley|aley)\s+([A-Za-z_]*)$/.exec(content);
    if (aleyM) return { kind: "aley", prefix: aleyM[1] };

    const impM = /^(?:Import|import)\s+([A-Za-z_]*)$/.exec(content);
    if (impM) return { kind: "import", prefix: impM[1] };

    const baitM = /^(?:Bait|bait)\s+([A-Za-z_]*)$/.exec(content);
    if (baitM) return { kind: "bait", prefix: baitM[1] };

    const wordMatch = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(content);
    return { kind: "expr", prefix: wordMatch ? wordMatch[1] : "" };
  }

  function tryAutoFixBeforeCursor(text, cursorPos, symbols) {
    const lineStart = text.lastIndexOf("\n", cursorPos - 1) + 1;
    const lineEndIdx = text.indexOf("\n", cursorPos);
    const lineEnd = lineEndIdx === -1 ? text.length : lineEndIdx;
    const line = text.slice(lineStart, lineEnd);
    const col = cursorPos - lineStart;

    if (col <= 0) return null;
    if (isInsideStringOrComment(line, col)) return null;

    let wordEnd = col;
    let wordStart = col;
    while (wordStart > 0 && isIdentPart(line[wordStart - 1])) wordStart--;
    const word = line.slice(wordStart, wordEnd);
    if (word.length < 2) return null;

    const ctx = getLineContext(line, wordEnd);
    let replacement = null;

    if (ctx.kind === "command") {
      if (KEYWORD_SET.has(word) || symbols.funcs.has(word)) return null;
      replacement = findPascalMatch(word, KEYWORDS);
    } else if (ctx.kind === "ui") {
      if (UI_ACTION_SET.has(word)) return null;
      replacement = findPascalMatch(word, UI_ACTIONS);
    } else if (ctx.kind === "aley") {
      if (ALEY_ACTION_SET.has(word)) return null;
      replacement = findPascalMatch(word, ALEY_ACTIONS, 2);
    } else if (ctx.kind === "import") {
      if (STDLIB_SET.has(word)) return null;
      replacement = findPascalMatch(word, STDLIBS, 2);
    } else if (ctx.kind === "aley") {
      for (const act of ALEY_ACTIONS) {
        if (act.toLowerCase().startsWith(lowerPrefix) && act !== prefix) {
          items.push({
            label: act,
            insert: ALEY_TEMPLATES[act] || act,
            detail: "Aley pen",
          });
        }
      }
    } else if (ctx.kind === "bait") {
      if (word === "Rage") return null;
      replacement = findPascalMatch(word, ["Rage"], 2);
    } else if (ctx.kind === "expr") {
      if (word.toLowerCase() === "true" && word !== "True") replacement = "True";
      else if (word.toLowerCase() === "false" && word !== "False") replacement = "False";
      else if (
        line[wordEnd] === "(" ||
        SNAKE_MAP[word.toLowerCase()] === "PeterVal" ||
        SNAKE_MAP[word.toLowerCase()] === "TypeOf"
      ) {
        if (!BUILTIN_SET.has(word) && !symbols.funcs.has(word)) {
          replacement = findPascalMatch(word, BUILTINS, 1);
        }
      }
    }

    if (!replacement || replacement === word) return null;

    return {
      start: lineStart + wordStart,
      end: lineStart + wordEnd,
      from: word,
      to: replacement,
    };
  }

  function analyzeCode(code, lang) {
    const isDe = lang === "de";
    const diagnostics = [];
    const symbols = collectSymbols(code);
    const lines = code.split("\n");
    const blockStack = [];
    let offset = 0;

    for (let li = 0; li < lines.length; li++) {
      const line = lines[li];
      const lineNum = li + 1;

      let lead = 0;
      while (lead < line.length && (line[lead] === " " || line[lead] === "\t")) lead++;
      const trimmed = line.slice(lead);

      if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("//")) {
        offset += line.length + 1;
        continue;
      }

      const cmdMatch = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
      if (cmdMatch) {
        const cmd = cmdMatch[1];
        const cmdStart = offset + lead;
        const cmdEnd = cmdStart + cmd.length;

        if (BLOCK_OPENERS.has(cmd)) {
          blockStack.push({ cmd, lineNum });
        } else if (cmd === "Efraumas") {
          if (blockStack.length > 0) blockStack.pop();
        } else if (cmd === "Import" || cmd === "import") {
          if (cmd === "import") {
            diagnostics.push({
              kind: "case",
              line: lineNum,
              start: cmdStart,
              end: cmdEnd,
              from: "import",
              to: "Import",
              label: `L${lineNum}: import → Import`,
            });
          }
          const libM = /^(?:Import|import)\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
          if (libM && !STDLIB_SET.has(libM[1])) {
            const sub = libM[1];
            const suggestion = findPascalMatch(sub, STDLIBS, 2);
            if (suggestion) {
              const sStart = offset + lead + libM[0].lastIndexOf(sub);
              diagnostics.push({
                kind: "typo",
                line: lineNum,
                start: sStart,
                end: sStart + sub.length,
                from: sub,
                to: suggestion,
                label: `L${lineNum}: Import ${sub} → ${suggestion}`,
              });
            }
          }
        } else if (cmd === "Peter" || cmd === "peter" || cmd === "Ui" || cmd === "ui") {
          if (cmd !== "Peter") {
            diagnostics.push({
              kind: "case",
              line: lineNum,
              start: cmdStart,
              end: cmdEnd,
              from: cmd,
              to: "Peter",
              label: `L${lineNum}: ${cmd} → Peter`,
            });
          }
          const uiSub = /^(?:Peter|peter|Ui|ui)\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
          if (uiSub && !UI_ACTION_SET.has(uiSub[1])) {
            const sub = uiSub[1];
            const suggestion = findPascalMatch(sub, UI_ACTIONS);
            if (suggestion) {
              const sStart = offset + lead + uiSub[0].lastIndexOf(sub);
              diagnostics.push({
                kind: "typo",
                line: lineNum,
                start: sStart,
                end: sStart + sub.length,
                from: sub,
                to: suggestion,
                label: `L${lineNum}: ${sub} → ${suggestion}`,
              });
            }
          }
        } else if (cmd === "Aley" || cmd === "aley") {
          if (cmd !== "Aley") {
            diagnostics.push({
              kind: "case",
              line: lineNum,
              start: cmdStart,
              end: cmdEnd,
              from: cmd,
              to: "Aley",
              label: `L${lineNum}: ${cmd} → Aley`,
            });
          }
          const aSub = /^(?:Aley|aley)\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
          if (aSub && !ALEY_ACTION_SET.has(aSub[1])) {
            const sub = aSub[1];
            const suggestion = findPascalMatch(sub, ALEY_ACTIONS, 2);
            if (suggestion) {
              const sStart = offset + lead + aSub[0].lastIndexOf(sub);
              diagnostics.push({
                kind: "typo",
                line: lineNum,
                start: sStart,
                end: sStart + sub.length,
                from: sub,
                to: suggestion,
                label: `L${lineNum}: ${sub} → ${suggestion}`,
              });
            }
          }
        } else if (cmd === "Bait" || cmd === "bait") {
          if (cmd === "bait") {
            diagnostics.push({
              kind: "case",
              line: lineNum,
              start: cmdStart,
              end: cmdEnd,
              from: "bait",
              to: "Bait",
              label: `L${lineNum}: bait → Bait`,
            });
          }
          const baitSub = /^(?:Bait|bait)\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
          if (baitSub && baitSub[1] !== "Rage") {
            const sub = baitSub[1];
            const suggestion = findPascalMatch(sub, ["Rage"], 2);
            if (suggestion) {
              const sStart = offset + lead + baitSub[0].lastIndexOf(sub);
              diagnostics.push({
                kind: "typo",
                line: lineNum,
                start: sStart,
                end: sStart + sub.length,
                from: sub,
                to: suggestion,
                label: `L${lineNum}: ${sub} → ${suggestion}`,
              });
            }
          }
        } else if (!KEYWORD_SET.has(cmd) && !symbols.funcs.has(cmd)) {
          const suggestion = findPascalMatch(cmd, KEYWORDS);
          if (suggestion) {
            diagnostics.push({
              kind: "typo",
              line: lineNum,
              start: cmdStart,
              end: cmdEnd,
              from: cmd,
              to: suggestion,
              label: `L${lineNum}: ${cmd} → ${suggestion}`,
            });
            if (BLOCK_OPENERS.has(suggestion)) blockStack.push({ cmd: suggestion, lineNum });
            else if (suggestion === "Efraumas" && blockStack.length > 0) blockStack.pop();
          }
        }
      }

      // Detect removed manual `: Type` annotations on Eli / NeuerFall (offer 1-click strip!)
      if (/^(?:Eli|eli|NeuerFall|neuerfall)\s/.test(trimmed)) {
        const annotRe = /:\s*(?:Str|Int|Bool|List|Any|str|int|bool|list|any)\b/g;
        let am;
        while ((am = annotRe.exec(line)) !== null) {
          diagnostics.push({
            kind: "strip_type",
            line: lineNum,
            start: offset + am.index,
            end: offset + am.index + am[0].length,
            from: am[0],
            to: "",
            label: isDe
              ? `L${lineNum}: ${am[0]} entfernen (Typen automatisch)`
              : `L${lineNum}: remove ${am[0]} (auto types)`,
          });
        }
      }

      // Check lowercase booleans, lowercase builtins, and var typos in expressions
      const knownIds = [...symbols.vars, ...symbols.funcs, ...BUILTINS];
      let q = null;
      let inFirst = true;
      for (let i = lead; i < line.length; i++) {
        const ch = line[i];
        if (q) {
          if (ch === "\\" && i + 1 < line.length) i++;
          else if (ch === q) q = null;
          continue;
        }
        if (ch === '"' || ch === "'") {
          q = ch;
          inFirst = false;
          continue;
        }
        if (isIdentStart(ch)) {
          let j = i + 1;
          while (j < line.length && isIdentPart(line[j])) j++;
          const word = line.slice(i, j);
          const nextCh = line[j];
          if (!inFirst) {
            if (word === "true" || word === "false") {
              const target = word === "true" ? "True" : "False";
              diagnostics.push({
                kind: "case",
                line: lineNum,
                start: offset + i,
                end: offset + j,
                from: word,
                to: target,
                label: `L${lineNum}: ${word} → ${target}`,
              });
            } else if (nextCh === "(" && !BUILTIN_SET.has(word) && !symbols.funcs.has(word)) {
              const bMatch = findPascalMatch(word, BUILTINS, 1);
              if (bMatch) {
                diagnostics.push({
                  kind: "typo",
                  line: lineNum,
                  start: offset + i,
                  end: offset + j,
                  from: word,
                  to: bMatch,
                  label: `L${lineNum}: ${word}() → ${bMatch}()`,
                });
              }
            } else if (!/^(?:Eli|eli|Tom|tom|NeuerFall|neuerfall|Import|import)\s/.test(trimmed)) {
              const isKnown =
                KEYWORD_SET.has(word) ||
                UI_ACTION_SET.has(word) ||
                STDLIB_SET.has(word) ||
                BOOL_SET.has(word) ||
                BUILTIN_SET.has(word) ||
                symbols.vars.has(word) ||
                symbols.funcs.has(word) ||
                word === "Rage";
              if (!isKnown && word.length >= 4 && knownIds.length > 0) {
                const suggestion = findPascalMatch(word, knownIds, 1);
                if (suggestion) {
                  diagnostics.push({
                    kind: "var_typo",
                    line: lineNum,
                    start: offset + i,
                    end: offset + j,
                    from: word,
                    to: suggestion,
                    label: `L${lineNum}: ${word} → ${suggestion}?`,
                  });
                }
              }
            }
          }
          inFirst = false;
          i = j - 1;
        }
      }

      offset += line.length + 1;
    }

    if (blockStack.length > 0) {
      const missing = blockStack.length;
      const tail = "\n" + Array(missing).fill("Efraumas").join("\n");
      diagnostics.push({
        kind: "unclosed",
        line: blockStack[blockStack.length - 1].lineNum,
        missingCount: missing,
        appendText: tail,
        label: isDe
          ? `${missing}× fehlendes Efraumas ergänzen`
          : `Append ${missing} missing Efraumas`,
      });
    }

    return diagnostics;
  }

  function getCompletions(text, cursorPos) {
    const lineStart = text.lastIndexOf("\n", cursorPos - 1) + 1;
    const lineEndIdx = text.indexOf("\n", cursorPos);
    const lineEnd = lineEndIdx === -1 ? text.length : lineEndIdx;
    const line = text.slice(lineStart, lineEnd);
    const col = cursorPos - lineStart;

    if (isInsideStringOrComment(line, col)) return null;

    const ctx = getLineContext(line, col);
    const prefix = ctx.prefix || "";
    const lowerPrefix = prefix.toLowerCase();
    const compactPrefix = lowerPrefix.replace(/_/g, "");
    const symbols = collectSymbols(text);
    const items = [];

    if (ctx.kind === "command") {
      if (prefix.length < 1) return null;
      for (const kw of KEYWORDS) {
        if (kw.toLowerCase().startsWith(lowerPrefix) && kw !== prefix) {
          items.push({ label: kw, insert: kw, detail: "keyword" });
        }
      }
      for (const fn of symbols.funcs) {
        if (fn.toLowerCase().startsWith(lowerPrefix) && fn !== prefix) {
          items.push({ label: fn, insert: fn, detail: "fn" });
        }
      }
    } else if (ctx.kind === "import") {
      for (const lib of STDLIBS) {
        if (lib.toLowerCase().startsWith(lowerPrefix) && lib !== prefix) {
          items.push({ label: lib, insert: lib, detail: "stdlib" });
        }
      }
    } else if (ctx.kind === "ui") {
      for (const act of UI_ACTIONS) {
        if (
          (act.toLowerCase().startsWith(lowerPrefix) ||
            act.toLowerCase().startsWith(compactPrefix)) &&
          act !== prefix
        ) {
          items.push({
            label: act,
            insert: UI_TEMPLATES[act] || act,
            detail: "Peter action",
          });
        }
      }
    } else if (ctx.kind === "aley") {
      for (const act of ALEY_ACTIONS) {
        if (act.toLowerCase().startsWith(lowerPrefix) && act !== prefix) {
          items.push({
            label: act,
            insert: ALEY_TEMPLATES[act] || act,
            detail: "Aley pen",
          });
        }
      }
    } else if (ctx.kind === "bait") {
      if ("rage".startsWith(lowerPrefix) && prefix !== "Rage") {
        items.push({ label: "Rage", insert: 'Rage, "why?"', detail: "crash" });
      }
    } else if (ctx.kind === "expr" && prefix.length >= 2) {
      for (const b of BUILTINS) {
        if (
          (b.toLowerCase().startsWith(lowerPrefix) ||
            b.toLowerCase().startsWith(compactPrefix)) &&
          b !== prefix
        ) {
          items.push({ label: `${b}()`, insert: `${b}(`, detail: "builtin" });
        }
      }
      for (const v of symbols.vars) {
        if (v.toLowerCase().startsWith(lowerPrefix) && v !== prefix) {
          items.push({ label: v, insert: v, detail: "var" });
        }
      }
      for (const fn of symbols.funcs) {
        if (fn.toLowerCase().startsWith(lowerPrefix) && fn !== prefix) {
          items.push({ label: fn, insert: fn, detail: "fn" });
        }
      }
      for (const boolLit of BOOLS) {
        if (boolLit.toLowerCase().startsWith(lowerPrefix) && boolLit !== prefix) {
          items.push({ label: boolLit, insert: boolLit, detail: "bool" });
        }
      }
    }

    if (items.length === 0) return null;

    return {
      replaceStart: cursorPos - prefix.length,
      replaceEnd: cursorPos,
      items: items.slice(0, 8),
    };
  }

  function getSmartIndent(lineBeforeCursor) {
    const indentMatch = /^(\s*)/.exec(lineBeforeCursor);
    const baseIndent = indentMatch ? indentMatch[1] : "";
    const trimmed = lineBeforeCursor.trim();
    const opener = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
    if (opener && BLOCK_OPENERS.has(opener[1])) {
      return baseIndent + "  ";
    }
    return baseIndent;
  }

  function applyDedentIfEfraumas(text, cursorPos) {
    const lineStart = text.lastIndexOf("\n", cursorPos - 1) + 1;
    const before = text.slice(lineStart, cursorPos);
    const m = /^(  +)(Efraumas)$/.exec(before);
    if (!m) return null;
    const newIndent = m[1].slice(2);
    return {
      start: lineStart,
      end: cursorPos,
      replacement: newIndent + m[2],
      newCursor: lineStart + newIndent.length + m[2].length,
    };
  }

  window.JVSTUS_AC = {
    collectSymbols,
    tryAutoFixBeforeCursor,
    analyzeCode,
    getCompletions,
    getSmartIndent,
    applyDedentIfEfraumas,
  };
})();
