# jvstus

A minimal, line-based esoteric programming language implemented in **Blood 0.0.25** and built inside a reproducible **Vsection** workspace.

## Syntax

- One statement per line (`\n` or `\r\n`). Blank lines and full-line comments starting with `#` or `//` are ignored.
- Space separates the command from its arguments; commas separate multiple arguments (commas inside quotes are preserved).
- Expressions: double-quoted `"..."` or single-quoted `'...'` strings (escapes: `\n`, `\t`, `\r`, `\"`, `\'`, `\\`), signed 64-bit integers (`0`, `42`, `-7`), booleans (`true`, `false`), and variable identifiers (`[A-Za-z_][A-Za-z0-9_]*`).

### Commands

| Command | Beschreibung / Description |
|---|---|
| `bob <expr>[, <expr>...]` | Gibt 1+ Argumente mit Leerzeichen getrennt aus (`print`). |
| `eli <name>[: <type>], <expr>` | Definiert oder aktualisiert eine Variable. Typen: `str`, `int`, `bool`, `any` (optional). |

Example ([examples/hello.jvstus](examples/hello.jvstus)):

```jvstus
#!/usr/bin/env jvstus
# jvstus Beispielprogramm
eli name: str, "Welt"
eli count: int, 42
eli aktiv: bool, true
eli gruss, "Hallo"

bob gruss, name
bob "Zahl:", count, "Aktiv:", aktiv
```

## CLI Usage

```sh
./jvstus examples/hello.jvstus   # Run a file
./examples/hello.jvstus          # Run directly via shebang (with jvstus on PATH)
./jvstus -e 'bob "hallo welt"'   # Run inline code
./jvstus -                       # Read and run a program from stdin
./jvstus --repl                  # Interactive REPL (also default with no args)
./jvstus -h                      # Help (--help)
./jvstus -v                      # Version (--version)
```

In the REPL, type `exit`, `quit`, or send EOF to quit. Parse and runtime errors are printed to stderr without exiting the session.

## Development (Vsection + Blood 0.0.25)

```sh
WORK=$(vsection up --name jvstus-dev --print-path)
vsection exec jvstus-dev --cwd /work -- blood test
vsection exec jvstus-dev --cwd /work -- blood check
vsection exec jvstus-dev --cwd /work -- blood lint
vsection exec jvstus-dev --cwd /work -- blood build -o /work/jvstus
vsection down jvstus-dev
```
