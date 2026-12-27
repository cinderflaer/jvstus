# jvstus Online Interpreter (`web/`)

Zero-npm Node.js HTTP server and Warm Charcoal & Terracotta IDE frontend for `jvstus v0.4.0`.

## Running Locally

```sh
PORT=8096 JVSTUS_BIN=/path/to/jvstus node web/server.mjs
```

Defaults:
- Bind address: `127.0.0.1`
- `PORT`: `8096`
- `JVSTUS_BIN`: `../jvstus`

## API

- `GET /api/health` — returns `{ "ok": true, "version": "0.4.0" }`.
- `POST /api/run` — accepts `{ code, stdin, events, seed }` (64 KiB body limit, 60 req/min per IP, 2s execution timeout), executes `jvstus --web-json`, and returns interpreter JSON plus `duration_ms`.

## Systemd User Service (`thinkbox`)

Unit path: `~/.config/systemd/user/jvstus-web.service`

```ini
[Unit]
Description=jvstus Online Interpreter (127.0.0.1:8096)
After=network.target

[Service]
Type=simple
WorkingDirectory=/home/juniper/Projects/jvstus-web/web
ExecStart=/run/current-system/sw/bin/node /home/juniper/Projects/jvstus-web/web/server.mjs
Environment=PORT=8096
Environment=JVSTUS_BIN=/home/juniper/Projects/jvstus-web/jvstus
Restart=always
RestartSec=2

[Install]
WantedBy=default.target
```
