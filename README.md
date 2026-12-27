# jvstus

> **Warning:** This language is complete bullshit — and that's the whole point.

A minimal, line-based esoteric programming language implemented in **Blood 0.0.25** and built inside a reproducible **Vsection** workspace.

## Strict PascalCase Syntax (v0.8)

- **Automatic types:** No manual `: Int` / `: Str` annotations! Every variable, layer slot, and function parameter figures out its own type (`TypeOf(x)` returns `"Str"`, `"Int"`, `"Bool"`, `"List"`, or `"Map"`).
- **First-class Maps:** `{}` and `{"k": v}` literals with `m["k"]` read/write (`Eli m["a"]["b"], 1`, auto-promoting empty intermediate slots to `Map` or `List`), plus `Len(m)`, `Has(m, k)`, `Remove(m, k)`, `Keys(m)`, `Values(m)`.
- **Strict PascalCase** for all 14 keywords, booleans, `Bait` kinds, `Peter`/`Aley` subcommands, builtins, and standard libraries. Lowercase forms are rejected with `ParseError`/`RuntimeError`.
- One statement per line (`\n` or `\r\n`). Blank lines and full-line comments starting with `#` or `//` are ignored.
- Space separates the command from its arguments; commas separate multiple arguments (commas inside quotes, parentheses, or brackets are preserved).
- Expressions: double-quoted `"..."` or single-quoted `'...'` strings (escapes: `\n`, `\t`, `\r`, `\"`, `\'`, `\\`), signed 64-bit integers (`0`, `42`, `-7`), booleans (`True`, `False`), list literals (`[...]`), and variable identifiers (`[A-Za-z_][A-Za-z0-9_]*`).
- Comparison operators in `Fall` / `Veganos`: `==`, `!=`, `<`, `<=`, `>`, `>=`.

### Keywords (v0.6)

| Command | Description |
|---|---|
| `Bob <expr>[, <expr>...]` | Print one or more expressions joined by spaces with a trailing newline. |
| `Eli <name>, <expr>` | Define or update a variable (types are automatic). |
| `Eli <list>[<i>]..., <expr>` | Write to a 1-based layer/column slot (e.g. `regal[23]`, `welt[23][4]`; auto-grows up to `100_000`). |
| `Mas <var>, <rhs>` / `Mas <dst>, <a>, <b>` | Add integers (use negative values to subtract; overflow-checked), concatenate strings, or append/concatenate lists. |
| `Veg [<expr>]` | Return / exit. An integer in `0..=255` sets the process exit code; the REPL prints `=> <val>`. |
| `Prod <var>, <rhs>` / `Prod <dst>, <a>, <b>` | Multiply integers (overflow-checked). |
| `Fall <cond>` ... `Efraumas` | Conditional block (`Bool` expression or `<left>, <op>, <right>`). |
| `Veganos [<cond>]` ... `Efraumas` | Scratch-style loop: forever (`Veganos`), repeat-N (`Veganos 100`), or while (`Bool` / comparison). Exit with `Veg`. |
| `Efraumas` | Close the innermost `Fall`, `Veganos`, or `NeuerFall` block. |
| `Tom <name>[, <prompt>]` | Read one line from stdin into a variable (optional prompt printed without a newline). |
| `NeuerFall <name>[, <param>...]` ... `Efraumas` | Define a function (call as `name(a, b)` or `name a, b`; return with `Veg`). |
| `Bait Rage[, <msg>...]` | Crash immediately with a `RuntimeError` (exit code `1`; REPL stays open). |
| `Peter <Action>[, <expr>...]` | Build and run a pure-Blood native Wayland/Win32 UI (or live web preview via `--web-json`). |
| `Aley <Action>[, <expr>...]` | Scratch-style pen & turtle extension (`Down`, `Up`, `Clear`, `Color`, `Size`, `Move`, `Turn`, `Angle`, `GoTo`, `Stamp`, `Home`, `Bg`). Auto-opens a `480x320` stage if none exists. |
| `Import <Lib>` / `Import "<file>"` | Import a built-in standard library or a local `.jvstus` script (file imports are disabled in `--web-json`). |

### Standard Libraries (`Import <Lib>`)

- **`Math`**: `MathAbs`, `MathMin`, `MathMax`, `MathClamp`, `MathPow`, `MathSqrt`, `MathDiv`, `MathMod`, `MathSign`, `MathSin` (×1000), `MathCos` (×1000), `MathAtan2` (degrees)
- **`Text`**: `TextUpper`, `TextLower`, `TextTrim`, `TextSplit`, `TextJoin`, `TextReplace`, `TextContains`, `TextStartsWith`, `TextEndsWith`, `TextReverse`, `TextRepeat`
- **`Lists`**: `ListsReverse`, `ListsSlice`, `ListsRange`, `ListsSum`, `ListsMin`, `ListsMax`, `ListsSort`, `ListsUnique`, `ListsCount`, `ListsFlat`
- **`Random`**: `RandomInt`, `RandomBool`, `RandomChoice`, `RandomShuffle`, `RandomSeed`
- **`Time`**: `TimeUnix`, `TimeMillis`, `TimeFormat`
- **`Color`**: `ColorRgb`, `ColorMix`, `ColorInvert`, `ColorRandom`
- **`Hash`**: `HashFnv`, `HashHex`, `HashRot13`, `HashBase64Encode`, `HashBase64Decode`
- **`Json`**: `JsonEncode`, `JsonDecode` (including JSON objects `<->` `Map`)
- **`Fs`**: `FsRead`, `FsWrite`, `FsAppend`, `FsExists`, `FsList`, `FsDelete`, `FsMkdir` (real host FS on CLI; sandboxed 64-file / 64 KiB Virtual Linux FS in `--web-json`!)
- **`Sys`**: `SysArgs`, `SysOs`, `SysVersion`, `SysCwd`

### Lists, 1-Based Layers & Builtins

- Lists use `[...]` literals (`Eli regal, []`, `Eli xs, [10, 20, 30]`).
- Indexing is **1-based** like Scratch (`regal[23]`, `welt[23][4]`, `"Äpfel"[1]`): unwritten slots return `""`, indexes `< 1` fail, and writes auto-grow up to `100_000` (auto-promoting empty intermediate slots to nested lists).
- Builtin reporters (shadowable by `NeuerFall`): `Len(x)`, `Has(col, v)`, `Find(list, v)`, `Insert(list, i, v)`, `Remove(col, key_or_i)`, `Keys(map)`, `Values(map)`, `Pick(a, b)`, `Int(x)`, `Str(x)`, `PeterVal(id)`, `TypeOf(x)`, `AleyX()`, `AleyY()`, `AleyAngle()`, `LastKey()`, `MouseX()`, `MouseY()`, `MouseDown()`, `MouseDx()`, `MouseDy()`.

### Native UI (`Peter`) Actions (Pure Blood + Wayland / Win32)

Zero `.c` files: uses a pure-Blood software framebuffer + bitmap font + native Linux Wayland SHM / Windows Win32 GDI client.

- Window & layout: `Peter Window, title, w, h[, "Dark"|"Light"]`, `Peter Show`, `Peter Close`
- Widgets: `Peter Title, id, text`, `Peter Text, id, expr`, `Peter Button, id, label, handler`, `Peter Input, id, label, initial, handler`, `Peter Toggle, id, label, checked, handler`, `Peter Slider, id, label, val, min, max, handler`, `Peter Progress, id, val, max`, `Peter Badge, id, text[, tone]`, `Peter List, id, list_expr`
- Canvas stage: `Peter Stage, id, w, h`, `Peter DrawRect, stage_id, x, y, w, h, hex`, `Peter DrawCircle, stage_id, cx, cy, r, hex`, `Peter DrawLine, stage_id, x1, y1, x2, y2, hex`, `Peter ClearStage, stage_id`
- Updates, keyboard & mouse: `Peter Set, id, value_expr`, `Peter OnKey, key, handler` (`LastKey()`), `Peter OnMouse, handler`, `Peter OnClick, handler`, `Peter OnMouseUp, handler` (`MouseX()`, `MouseY()`, `MouseDown()`, `MouseDx()`, `MouseDy()`, optional 2-arg `(X, Y)` handler). `Aley PointTo, x, y` rotates the turtle toward `(x, y)`.

Examples:
- [examples/hello.jvstus](examples/hello.jvstus) — variables, automatic types, `TypeOf`, comments, and `Bob`.
- [examples/countdown.jvstus](examples/countdown.jvstus) — `Mas`, `Veg`, `Prod`, `Fall`, `Veganos`, and `Efraumas`.
- [examples/layers.jvstus](examples/layers.jvstus) — lists, 1-based layers/columns (`regal[23]`, `welt[23][4]`), and Scratch builtins.
- [examples/ui_demo.jvstus](examples/ui_demo.jvstus) — interactive native UI + canvas stage demo.
- [examples/stdlib.jvstus](examples/stdlib.jvstus) — all standard libraries via `Import`.
- [examples/selfhost_mini.jvstus](examples/selfhost_mini.jvstus) — compact mini `jvstus`-in-`jvstus` interpreter using `Map`, `Fs`, `Text`, and `Sys`.
- [examples/aley_art.jvstus](examples/aley_art.jvstus) — vibrant Scratch-style geometric spiral & star using `Aley` and `Import Color`.
- [examples/aley_draw.jvstus](examples/aley_draw.jvstus) — interactive WASD / Arrow-key + Space `Aley` Etch-a-Sketch using `Peter OnKey` and `LastKey()`.
- [examples/aley_paint.jvstus](examples/aley_paint.jvstus) — interactive mouse freehand painter using `Peter OnClick`/`OnMouse`/`OnMouseUp`.
- [examples/aley_cube3d.jvstus](examples/aley_cube3d.jvstus) — interactive 3D wireframe cube rotated live by dragging the mouse (`MouseDx`/`MouseDy`, `MathSin`/`MathCos`, `Aley`).

## Arch Linux (AUR)

```sh
yay -S jvstus
# or
paru -S jvstus
```

## Windows

- **Setup Installer (recommended):** [jvstus-0.5.0-windows-x86_64-setup.exe](https://github.com/cinderflaer/jvstus/releases/download/v0.5.0/jvstus-0.5.0-windows-x86_64-setup.exe) (per-user install, adds `PATH`, registers `.jvstus`, Start Menu shortcuts, uninstaller).
- **Portable ZIP:** [jvstus-0.5.0-windows-x86_64.zip](https://github.com/cinderflaer/jvstus/releases/download/v0.5.0/jvstus-0.5.0-windows-x86_64.zip)
- **PowerShell one-liner (SHA-256 verified):**

```powershell
irm https://raw.githubusercontent.com/cinderflaer/jvstus/main/installer/windows/install.ps1 | iex
```

## CLI Usage

```sh
./jvstus examples/hello.jvstus      # Run a file
./examples/hello.jvstus             # Run directly via shebang (with jvstus on PATH)
./examples/countdown.jvstus         # Run the loop/math example
./examples/layers.jvstus            # Run the lists/layers example
./examples/ui_demo.jvstus           # Run the native UI demo
./examples/stdlib.jvstus            # Run the standard library showcase
./jvstus -e 'Bob "hello world"'     # Run inline code
./jvstus -                          # Read and run a program from stdin
./jvstus --web-json                 # Read JSON request on stdin, emit JSON result + UI tree
./jvstus --repl                     # Interactive REPL (also default with no args)
./jvstus -h                         # Help (--help)
./jvstus -v                         # Version (--version)
```

In the REPL, type `exit`, `quit`, or send EOF to quit. Multi-line `Fall`/`Veganos`/`NeuerFall` blocks show a `... ` continuation prompt until closed with `Efraumas`. Parse and runtime errors are printed to stderr without exiting the session.

## Development (Vsection + Blood 0.0.25)

```sh
WORK=$(vsection up --name jvstus-dev --print-path)
vsection exec jvstus-dev --cwd /work -- blood test
vsection exec jvstus-dev --cwd /work -- blood check
vsection exec jvstus-dev --cwd /work -- blood lint
vsection exec jvstus-dev --cwd /work -- blood build -o /work/jvstus
vsection down jvstus-dev
```

One-shot check with `--copy .`:

```sh
vsection run -c system.conf --copy . -- sh -c 'cd /work/jvstus && blood test && blood build -o /work/jvstus-bin'
```
