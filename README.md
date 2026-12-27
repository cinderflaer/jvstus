# jvstus

A minimal, line-based esoteric programming language implemented in **Blood 0.0.25** and built inside a reproducible **Vsection** workspace.

## Syntax

- One statement per line (`\n` or `\r\n`). Blank lines and full-line comments starting with `#` or `//` are ignored.
- Space separates the command from its arguments; commas separate multiple arguments (commas inside quotes are preserved).
- Expressions: double-quoted `"..."` or single-quoted `'...'` strings (escapes: `\n`, `\t`, `\r`, `\"`, `\'`, `\\`), signed 64-bit integers (`0`, `42`, `-7`), booleans (`true`, `false`), and variable identifiers (`[A-Za-z_][A-Za-z0-9_]*`).
- Comparison operators in `fall` / `veganos`: `==`, `!=`, `<`, `<=`, `>`, `>=`.

### Keywords (v0.2)

| Command | Beschreibung / Description |
|---|---|
| `bob <expr>[, <expr>...]` | Gibt 1+ Argumente mit Leerzeichen getrennt aus (`print`). |
| `eli <name>[: <type>], <expr>` | Definiert oder aktualisiert eine Variable. Typen: `str`, `int`, `bool`, `any` (optional). |
| `mas <var>, <rhs>` / `mas <dst>, <a>, <b>` | Addiert Integer (negativ für Subtraktion, overflow-geprüft) oder verkettet Strings. |
| `veg [<expr>]` | Rückgabe / Beenden (`return`). Ein Integer `0..=255` setzt den Exit-Code; in der REPL wird `=> <val>` angezeigt. |
| `prod <var>, <rhs>` / `prod <dst>, <a>, <b>` | Multipliziert Integer (overflow-geprüft). |
| `fall <cond>` ... `efraumas` | Bedingter Block (`bool`-Ausdruck oder `<left>, <op>, <right>`). |
| `veganos [<cond>]` ... `efraumas` | Schleife im Scratch-Stil: Endlosschleife (`veganos`), repeat-N (`veganos 100`), oder while (`bool` / Vergleich). Mit `veg` verlassen. |
| `efraumas` | Schließt den innersten `fall`-, `veganos`- oder `neuerfall`-Block. |
| `tom <name>[, <prompt>]` | Liest eine Zeile von stdin (optional mit Prompt ohne Zeilenumbruch). |
| `neuerfall <name>[, <param>[: <type>]...]` ... `efraumas` | Definiert eine Funktion (Aufruf als `name(a, b)` oder `name a, b`; Rückgabe mit `veg`). |

Examples:
- [examples/hello.jvstus](examples/hello.jvstus) — variables, types, comments, and `bob`.
- [examples/countdown.jvstus](examples/countdown.jvstus) — `mas`, `veg`, `prod`, `fall`, `veganos`, and `efraumas`.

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
./jvstus -e 'bob "hallo welt"'      # Run inline code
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
