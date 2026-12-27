# jvstus

> **Warning:** This language is complete bullshit. DONT USE IT

A minimal, line-based esoteric programming language implemented in **Blood 0.0.25** and built inside a reproducible **Vsection** workspace.

## Syntax

- One statement per line (`\n` or `\r\n`). Blank lines and full-line comments starting with `#` or `//` are ignored.
- Space separates the command from its arguments; commas separate multiple arguments (commas inside quotes, parentheses, or brackets are preserved).
- Expressions: double-quoted `"..."` or single-quoted `'...'` strings (escapes: `\n`, `\t`, `\r`, `\"`, `\'`, `\\`), signed 64-bit integers (`0`, `42`, `-7`), booleans (`true`, `false`), list literals (`[...]`), and variable identifiers (`[A-Za-z_][A-Za-z0-9_]*`).
- Comparison operators in `fall` / `veganos`: `==`, `!=`, `<`, `<=`, `>`, `>=`.

### Keywords (v0.4)

| Command | Description |
|---|---|
| `bob <expr>[, <expr>...]` | Print one or more expressions joined by spaces with a trailing newline. |
| `eli <name>[: <type>], <expr>` | Define or update a variable. Optional types: `str`, `int`, `bool`, `list`, `any`. |
| `eli <list>[<i>]..., <expr>` | Write to a 1-based layer/column slot (e.g. `regal[23]`, `welt[23][4]`; auto-grows up to `100_000`). |
| `mas <var>, <rhs>` / `mas <dst>, <a>, <b>` | Add integers (use negative values to subtract; overflow-checked), concatenate strings, or append/concatenate lists. |
| `veg [<expr>]` | Return / exit. An integer in `0..=255` sets the process exit code; the REPL prints `=> <val>`. |
| `prod <var>, <rhs>` / `prod <dst>, <a>, <b>` | Multiply integers (overflow-checked). |
| `fall <cond>` ... `efraumas` | Conditional block (`bool` expression or `<left>, <op>, <right>`). |
| `veganos [<cond>]` ... `efraumas` | Scratch-style loop: forever (`veganos`), repeat-N (`veganos 100`), or while (`bool` / comparison). Exit with `veg`. |
| `efraumas` | Close the innermost `fall`, `veganos`, or `neuerfall` block. |
| `tom <name>[, <prompt>]` | Read one line from stdin into a variable (optional prompt printed without a newline). |
| `neuerfall <name>[, <param>[: <type>]...]` ... `efraumas` | Define a function (call as `name(a, b)` or `name a, b`; return with `veg`). |
| `bait rage[, <msg>...]` | Crash immediately with a `RuntimeError` (exit code `1`; REPL stays open). |
| `ui <action>[, <expr>...]` | Build and run a pure-Blood native Wayland UI (or live web preview via `--web-json`). |

### Lists, 1-Based Layers & Builtins

- Lists use `[...]` literals (`eli regal: list, []`, `eli xs: list, [10, 20, 30]`).
- Indexing is **1-based** like Scratch (`regal[23]`, `welt[23][4]`, `"Äpfel"[1]`): unwritten slots return `""`, indexes `< 1` fail, and writes auto-grow up to `100_000` (auto-promoting empty intermediate slots to nested lists).
- Builtin Scratch reporter functions (shadowable by `neuerfall`): `len(x)`, `has(list, v)`, `find(list, v)`, `insert(list, i, v)`, `remove(list, i)`, `pick(a, b)`, `int(x)`, `str(x)`, `ui_val(id)`.

### Native UI (`ui`) Actions (Pure Blood + Wayland)

Zero `.c` files: uses a pure-Blood software framebuffer + bitmap font + native Linux Wayland SHM client.

- Window & layout: `ui window, title, w, h[, "dark"|"light"]`, `ui show`, `ui close`
- Widgets: `ui title, id, text`, `ui text, id, expr`, `ui button, id, label, handler`, `ui input, id, label, initial, handler`, `ui toggle, id, label, checked, handler`, `ui slider, id, label, val, min, max, handler`, `ui progress, id, val, max`, `ui badge, id, text[, tone]`, `ui list, id, list_expr`
- Canvas stage: `ui stage, id, w, h`, `ui draw_rect, stage_id, x, y, w, h, hex`, `ui draw_circle, stage_id, cx, cy, r, hex`, `ui draw_line, stage_id, x1, y1, x2, y2, hex`, `ui clear_stage, stage_id`
- Updates: `ui set, id, value_expr`

Examples:
- [examples/hello.jvstus](examples/hello.jvstus) — variables, types, comments, and `bob`.
- [examples/countdown.jvstus](examples/countdown.jvstus) — `mas`, `veg`, `prod`, `fall`, `veganos`, and `efraumas`.
- [examples/layers.jvstus](examples/layers.jvstus) — lists, 1-based layers/columns (`regal[23]`, `welt[23][4]`), and Scratch builtins.
- [examples/ui_demo.jvstus](examples/ui_demo.jvstus) — interactive native UI + canvas stage demo.

## CLI Usage

```sh
./jvstus examples/hello.jvstus      # Run a file
./examples/hello.jvstus             # Run directly via shebang (with jvstus on PATH)
./examples/countdown.jvstus         # Run the loop/math example
./examples/layers.jvstus            # Run the lists/layers example
./examples/ui_demo.jvstus           # Run the native Wayland UI demo
./jvstus -e 'bob "hello world"'     # Run inline code
./jvstus -                          # Read and run a program from stdin
./jvstus --web-json                 # Read JSON request on stdin, emit JSON result + UI tree
./jvstus --repl                     # Interactive REPL (also default with no args)
./jvstus -h                         # Help (--help)
./jvstus -v                         # Version (--version)
```

In the REPL, type `exit`, `quit`, or send EOF to quit. Multi-line `fall`/`veganos`/`neuerfall` blocks show a `... ` continuation prompt until closed with `efraumas`. Parse and runtime errors are printed to stderr without exiting the session.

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
