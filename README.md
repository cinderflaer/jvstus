# jvstus

> **Warning:** This language is complete bullshit — and that's the whole point.

A minimal, line-based esoteric programming language implemented in **Blood 0.0.25** and built inside a reproducible **Vsection** workspace.

## Syntax

- One statement per line (`\n` or `\r\n`). Blank lines and full-line comments starting with `#` or `//` are ignored.
- Space separates the command from its arguments; commas separate multiple arguments (commas inside quotes, parentheses, or brackets are preserved).
- Expressions: double-quoted `"..."` or single-quoted `'...'` strings (escapes: `\n`, `\t`, `\r`, `\"`, `\'`, `\\`), signed 64-bit integers (`0`, `42`, `-7`), booleans (`true`, `false`), list literals (`[...]`), and variable identifiers (`[A-Za-z_][A-Za-z0-9_]*`).
- Comparison operators in `fall` / `veganos`: `==`, `!=`, `<`, `<=`, `>`, `>=`.

### Keywords (v0.3)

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

### Lists, 1-Based Layers & Builtins

- Lists use `[...]` literals (`eli regal: list, []`, `eli xs: list, [10, 20, 30]`).
- Indexing is **1-based** like Scratch (`regal[23]`, `welt[23][4]`, `"Äpfel"[1]`): unwritten slots return `""`, indexes `< 1` fail, and writes auto-grow up to `100_000` (auto-promoting empty intermediate slots to nested lists).
- Builtin Scratch reporter functions (shadowable by `neuerfall`): `len(x)`, `has(list, v)`, `find(list, v)`, `insert(list, i, v)`, `remove(list, i)`, `pick(a, b)`, `int(x)`, `str(x)`.

Examples:
- [examples/hello.jvstus](examples/hello.jvstus) — variables, types, comments, and `bob`.
- [examples/countdown.jvstus](examples/countdown.jvstus) — `mas`, `veg`, `prod`, `fall`, `veganos`, and `efraumas`.
- [examples/layers.jvstus](examples/layers.jvstus) — lists, 1-based layers/columns (`regal[23]`, `welt[23][4]`), and Scratch builtins.

```jvstus
#!/usr/bin/env jvstus
eli n: int, 5
veganos n, >, 0
  bob "Countdown:", n
  mas n, -1
efraumas
veg 0
```

## CLI Usage

```sh
./jvstus examples/hello.jvstus      # Run a file
./examples/hello.jvstus             # Run directly via shebang (with jvstus on PATH)
./examples/countdown.jvstus         # Run the v0.2 loop/math example
./examples/layers.jvstus            # Run the v0.3 lists/layers example
./jvstus -e 'bob "hello world"'     # Run inline code
./jvstus -                          # Read and run a program from stdin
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
