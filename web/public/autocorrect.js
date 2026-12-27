(() => {
  "use strict";

  const KEYWORDS = [
    "bob",
    "eli",
    "mas",
    "prod",
    "fall",
    "veganos",
    "neuerfall",
    "veg",
    "tom",
    "efraumas",
    "bait",
    "ui",
  ];
  const KEYWORD_SET = new Set(KEYWORDS);

  const UI_ACTIONS = [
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
  ];
  const UI_ACTION_SET = new Set(UI_ACTIONS);

  const TYPES = ["str", "int", "bool", "list", "any"];
  const TYPE_SET = new Set(TYPES);

  const BUILTINS = [
    "len",
    "has",
    "find",
    "insert",
    "remove",
    "pick",
    "int",
    "str",
    "ui_val",
  ];
  const BUILTIN_SET = new Set(BUILTINS);

  const BLOCK_OPENERS = new Set(["fall", "veganos", "neuerfall"]);

  const UI_TEMPLATES = {
    window: 'window, "App", 640, 480, "dark"',
    title: 'title, "hdr", "Title"',
    text: 'text, "lbl", "Hello"',
    button: 'button, "btn", "Click", "on_click"',
    input: 'input, "inp", "Label", "", "on_input"',
    toggle: 'toggle, "tog", "Option", false, "on_toggle"',
    slider: 'slider, "sld", "Value", 0, 0, 10, "on_slider"',
    progress: 'progress, "prog", 0, 10',
    badge: 'badge, "bdg", "READY", "ok"',
    list: 'list, "lst", items',
    stage: 'stage, "canvas", 320, 160',
    draw_rect: 'draw_rect, "canvas", 16, 16, 80, 60, "#2C2B28"',
    draw_circle: 'draw_circle, "canvas", 100, 80, 24, "#D97757"',
    draw_line: 'draw_line, "canvas", 16, 130, 220, 130, "#6CA97F"',
    clear_stage: 'clear_stage, "canvas"',
    set: 'set, "id", value',
    show: "show",
    close: "close",
  };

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

  // Optimal string alignment (Damerau-Levenshtein) distance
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
        if (
          i > 1 &&
          j > 1 &&
          a[i - 1] === b[j - 2] &&
          a[i - 2] === b[j - 1]
        ) {
          best = Math.min(best, d[i - 2][j - 2] + 1);
        }
        d[i][j] = best;
      }
    }
    return d[m][n];
  }

  function findClosestMatch(word, candidates, forcedMax) {
    const lower = word.toLowerCase();
    if (lower.length < 3) return null;
    for (const c of candidates) {
      if (c === word || c.toLowerCase() === lower) return null;
    }

    const maxDist = forcedMax ?? (lower.length <= 4 ? 1 : 2);
    let bestWord = null;
    let bestDist = maxDist + 1;
    let tied = false;

    for (const cand of candidates) {
      const dist = editDistance(lower, cand.toLowerCase());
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

      const eliMatch = /^eli\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
      if (eliMatch) vars.add(eliMatch[1]);

      const tomMatch = /^tom\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
      if (tomMatch) vars.add(tomMatch[1]);

      const masMatch = /^mas\s+([A-Za-z_][A-Za-z0-9_]*)\s*,[^,]+,/.exec(trimmed);
      if (masMatch) vars.add(masMatch[1]);

      const prodMatch = /^prod\s+([A-Za-z_][A-Za-z0-9_]*)\s*,[^,]+,/.exec(trimmed);
      if (prodMatch) vars.add(prodMatch[1]);

      const fnMatch = /^neuerfall\s+([A-Za-z_][A-Za-z0-9_]*)(.*)$/.exec(trimmed);
      if (fnMatch) {
        funcs.add(fnMatch[1]);
        const rest = fnMatch[2];
        const params = rest.split(",");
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
    if (/^ui\s+([A-Za-z_]*)$/.test(content)) {
      const m = /^ui\s+([A-Za-z_]*)$/.exec(content);
      return { kind: "ui", prefix: m[1] };
    }
    if (/^bait\s+([A-Za-z_]*)$/.test(content)) {
      const m = /^bait\s+([A-Za-z_]*)$/.exec(content);
      return { kind: "bait", prefix: m[1] };
    }
    if (/:\s*([A-Za-z_]*)$/.test(content)) {
      const m = /:\s*([A-Za-z_]*)$/.exec(content);
      return { kind: "type", prefix: m[1] };
    }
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

    // Identify word ending right at cursorPos
    let wordEnd = col;
    let wordStart = col;
    while (wordStart > 0 && isIdentPart(line[wordStart - 1])) {
      wordStart--;
    }
    const word = line.slice(wordStart, wordEnd);
    if (word.length < 3) return null;

    // Skip if it's a valid declared function/var name when at expr position
    const ctx = getLineContext(line, wordEnd);
    let replacement = null;

    if (ctx.kind === "command") {
      if (KEYWORD_SET.has(word) || symbols.funcs.has(word)) return null;
      replacement = findClosestMatch(word, KEYWORDS);
    } else if (ctx.kind === "ui") {
      if (UI_ACTION_SET.has(word)) return null;
      replacement = findClosestMatch(word, UI_ACTIONS);
    } else if (ctx.kind === "bait") {
      if (word === "rage") return null;
      replacement = findClosestMatch(word, ["rage"], 2);
    } else if (ctx.kind === "type") {
      if (TYPE_SET.has(word)) return null;
      replacement = findClosestMatch(word, TYPES, 1);
    }

    if (!replacement || replacement === word) return null;

    const absStart = lineStart + wordStart;
    const absEnd = lineStart + wordEnd;
    return {
      start: absStart,
      end: absEnd,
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

      if (
        !trimmed ||
        trimmed.startsWith("#") ||
        trimmed.startsWith("//")
      ) {
        offset += line.length + 1;
        continue;
      }

      // First token
      const cmdMatch = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
      if (cmdMatch) {
        const cmd = cmdMatch[1];
        const cmdStart = offset + lead;
        const cmdEnd = cmdStart + cmd.length;

        if (BLOCK_OPENERS.has(cmd)) {
          blockStack.push({ cmd, lineNum });
        } else if (cmd === "efraumas") {
          if (blockStack.length > 0) blockStack.pop();
        } else if (cmd === "ui") {
          const uiSub = /^ui\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
          if (uiSub && !UI_ACTION_SET.has(uiSub[1])) {
            const sub = uiSub[1];
            const suggestion = findClosestMatch(sub, UI_ACTIONS);
            if (suggestion) {
              const sStart = offset + lead + uiSub[0].lastIndexOf(sub);
              diagnostics.push({
                kind: "typo",
                line: lineNum,
                start: sStart,
                end: sStart + sub.length,
                from: sub,
                to: suggestion,
                label: `L${lineNum}: ui ${sub} → ${suggestion}`,
              });
            }
          }
        } else if (cmd === "bait") {
          const baitSub = /^bait\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(trimmed);
          if (baitSub && baitSub[1] !== "rage") {
            const sub = baitSub[1];
            const suggestion = findClosestMatch(sub, ["rage"], 2);
            if (suggestion) {
              const sStart = offset + lead + baitSub[0].lastIndexOf(sub);
              diagnostics.push({
                kind: "typo",
                line: lineNum,
                start: sStart,
                end: sStart + sub.length,
                from: sub,
                to: suggestion,
                label: `L${lineNum}: bait ${sub} → ${suggestion}`,
              });
            }
          }
        } else if (!KEYWORD_SET.has(cmd) && !symbols.funcs.has(cmd)) {
          const suggestion = findClosestMatch(cmd, KEYWORDS);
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
          }
        }
      }

      // Check `:type` typos (outside strings)
      let quote = null;
      for (let i = lead; i < line.length; i++) {
        const ch = line[i];
        if (quote) {
          if (ch === "\\" && i + 1 < line.length) i++;
          else if (ch === quote) quote = null;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          continue;
        }
        if (ch === ":") {
          const tm = /^\s*([A-Za-z_][A-Za-z0-9_]*)/.exec(line.slice(i + 1));
          if (tm && !TYPE_SET.has(tm[1])) {
            const typ = tm[1];
            const suggestion = findClosestMatch(typ, TYPES, 1);
            if (suggestion) {
              const tStart = offset + i + 1 + tm[0].lastIndexOf(typ);
              diagnostics.push({
                kind: "typo",
                line: lineNum,
                start: tStart,
                end: tStart + typ.length,
                from: typ,
                to: suggestion,
                label: `L${lineNum}: :${typ} → :${suggestion}`,
              });
            }
          }
        }
      }

      // Check unknown identifier typos in expressions (skip eli/tom/neuerfall declaration lines' target name)
      const knownIds = [...symbols.vars, ...symbols.funcs, ...BUILTINS];
      if (knownIds.length > 0 && !/^(eli|tom|neuerfall)\s/.test(trimmed)) {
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
            if (!inFirst) {
              const isKnown =
                KEYWORD_SET.has(word) ||
                UI_ACTION_SET.has(word) ||
                TYPE_SET.has(word) ||
                BUILTIN_SET.has(word) ||
                symbols.vars.has(word) ||
                symbols.funcs.has(word) ||
                word === "true" ||
                word === "false" ||
                word === "rage";
              if (!isKnown && word.length >= 4) {
                const suggestion = findClosestMatch(word, knownIds, 1);
                if (suggestion) {
                  diagnostics.push({
                    kind: "var_typo",
                    line: lineNum,
                    start: offset + i,
                    end: offset + j,
                    from: word,
                    to: suggestion,
                    label: isDe
                      ? `L${lineNum}: ${word} → ${suggestion}?`
                      : `L${lineNum}: ${word} → ${suggestion}?`,
                  });
                }
              }
            }
            inFirst = false;
            i = j - 1;
          }
        }
      }

      offset += line.length + 1;
    }

    if (blockStack.length > 0) {
      const missing = blockStack.length;
      const tail = "\n" + Array(missing).fill("efraumas").join("\n");
      diagnostics.push({
        kind: "unclosed",
        line: blockStack[blockStack.length - 1].lineNum,
        missingCount: missing,
        appendText: tail,
        label: isDe
          ? `${missing}× fehlendes efraumas ergänzen`
          : `Append ${missing} missing efraumas`,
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
    const symbols = collectSymbols(text);
    const items = [];

    if (ctx.kind === "command") {
      if (prefix.length < 1) return null;
      for (const kw of KEYWORDS) {
        if (kw.startsWith(lowerPrefix) && kw !== prefix) {
          items.push({ label: kw, insert: kw, detail: "keyword" });
        }
      }
      for (const fn of symbols.funcs) {
        if (fn.toLowerCase().startsWith(lowerPrefix) && fn !== prefix) {
          items.push({ label: fn, insert: fn, detail: "fn" });
        }
      }
    } else if (ctx.kind === "ui") {
      for (const act of UI_ACTIONS) {
        if (act.startsWith(lowerPrefix) && act !== prefix) {
          items.push({
            label: act,
            insert: UI_TEMPLATES[act] || act,
            detail: "ui action",
          });
        }
      }
    } else if (ctx.kind === "bait") {
      if ("rage".startsWith(lowerPrefix) && prefix !== "rage") {
        items.push({ label: "rage", insert: 'rage, "why?"', detail: "crash" });
      }
    } else if (ctx.kind === "type") {
      for (const t of TYPES) {
        if (t.startsWith(lowerPrefix) && t !== prefix) {
          items.push({ label: t, insert: t, detail: "type" });
        }
      }
    } else if (ctx.kind === "expr" && prefix.length >= 2) {
      for (const b of BUILTINS) {
        if (b.startsWith(lowerPrefix) && b !== prefix) {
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
      for (const boolLit of ["true", "false"]) {
        if (boolLit.startsWith(lowerPrefix) && boolLit !== prefix) {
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
    const m = /^(  +)(efraumas)$/.exec(before);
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
