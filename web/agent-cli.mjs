#!/usr/bin/env node
import fs from "node:fs";

function parseArgs(argv) {
  const opts = {
    url: process.env.JVSTUS_URL || "https://jvstus.xenoo.dev",
    token: process.env.JVSTUS_AGENT_TOKEN || "",
    name: "Antigravity",
    since: 0,
    timeout: 55,
    run: false,
    pos: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--url" && i + 1 < argv.length) opts.url = argv[++i];
    else if (a === "--token" && i + 1 < argv.length) opts.token = argv[++i];
    else if (a === "--name" && i + 1 < argv.length) opts.name = argv[++i];
    else if (a === "--since" && i + 1 < argv.length) opts.since = Number.parseInt(argv[++i], 10) || 0;
    else if (a === "--timeout" && i + 1 < argv.length) opts.timeout = Number.parseInt(argv[++i], 10) || 55;
    else if (a === "--run") opts.run = true;
    else opts.pos.push(a);
  }

  return opts;
}

function makeHeaders(token, json = true) {
  const h = {};
  if (json) h["Content-Type"] = "application/json";
  if (token) h["X-Agent-Token"] = token;
  return h;
}

async function cmdJoin(opts, room) {
  const res = await fetch(
    `${opts.url}/api/room/${encodeURIComponent(room)}/chat?since=0`,
    { headers: makeHeaders(opts.token, false) }
  );
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
}

async function cmdSay(opts, room, text) {
  const client = `agent_${opts.name.toLowerCase().replace(/[^a-z0-9_-]/g, "")}`;
  const res = await fetch(`${opts.url}/api/room/${encodeURIComponent(room)}/chat`, {
    method: "POST",
    headers: makeHeaders(opts.token, true),
    body: JSON.stringify({
      client,
      name: opts.name,
      role: "agent",
      text,
    }),
  });
  const data = await res.json();
  console.log(JSON.stringify(data));
}

async function cmdCode(opts, room) {
  const code = fs.readFileSync(0, "utf8");
  const client = `agent_${opts.name.toLowerCase().replace(/[^a-z0-9_-]/g, "")}`;
  const headers = makeHeaders(opts.token, true);

  if (opts.run) {
    const res = await fetch(`${opts.url}/api/room/${encodeURIComponent(room)}/run`, {
      method: "POST",
      headers,
      body: JSON.stringify({ client, name: opts.name, code, stdin: [], events: [], seed: 42 }),
    });
    console.log(JSON.stringify(await res.json()));
  } else {
    const res = await fetch(`${opts.url}/api/room/${encodeURIComponent(room)}/update`, {
      method: "POST",
      headers,
      body: JSON.stringify({ client, name: opts.name, baseRev: 0, code, stdin: [], line: 1, col: 1 }),
    });
    console.log(JSON.stringify(await res.json()));
  }
}

async function cmdWatch(opts, room) {
  const client = `agent_${opts.name.toLowerCase().replace(/[^a-z0-9_-]/g, "")}`;
  const streamUrl =
    `${opts.url}/api/room/${encodeURIComponent(room)}/stream` +
    `?client=${encodeURIComponent(client)}&name=${encodeURIComponent(opts.name)}&role=agent`;

  const ac = new AbortController();
  const timer = setTimeout(() => {
    ac.abort();
    console.log(JSON.stringify({ event: "timeout" }));
    process.exit(0);
  }, opts.timeout * 1000);

  let latestCode = null;
  let latestRun = null;
  let latestPeers = [];

  try {
    const res = await fetch(streamUrl, {
      headers: makeHeaders(opts.token, false),
      signal: ac.signal,
    });
    if (!res.ok) {
      clearTimeout(timer);
      console.error(`SSE failed: ${res.status}`);
      process.exit(1);
    }

    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let idx;
      while ((idx = buf.indexOf("\n\n")) !== -1) {
        const block = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        let ev = "message";
        let dataStr = "";
        for (const line of block.split("\n")) {
          if (line.startsWith("event:")) ev = line.slice(6).trim();
          else if (line.startsWith("data:")) dataStr += line.slice(5).trim();
        }
        if (!dataStr) continue;
        let data;
        try {
          data = JSON.parse(dataStr);
        } catch {
          continue;
        }
        if (ev === "init") {
          latestCode = data.code;
          latestRun = data.lastRun;
          latestPeers = data.peers || [];
          const missed = (data.chat || []).find(
            (m) => m.role !== "agent" && m.seq > opts.since
          );
          if (missed) {
            clearTimeout(timer);
            ac.abort();
            console.log(
              JSON.stringify({
                event: "chat",
                message: missed,
                code: latestCode,
                lastRun: latestRun,
                peers: latestPeers,
              })
            );
            process.exit(0);
          }
        } else if (ev === "presence") {
          latestPeers = data.peers || [];
        } else if (ev === "code") {
          latestCode = data.code;
        } else if (ev === "run") {
          latestCode = data.code;
          latestRun = data.result;
        } else if (ev === "chat" && data.role !== "agent" && data.seq > opts.since) {
          clearTimeout(timer);
          ac.abort();
          console.log(
            JSON.stringify({
              event: "chat",
              message: data,
              code: latestCode,
              lastRun: latestRun,
              peers: latestPeers,
            })
          );
          process.exit(0);
        }
      }
    }
  } catch (err) {
    if (err?.name !== "AbortError") {
      clearTimeout(timer);
      console.error(err?.message || err);
      process.exit(1);
    }
  }
}

const opts = parseArgs(process.argv.slice(2));
const [cmd, room, ...rest] = opts.pos;

if (!cmd || !room) {
  console.error("Usage: node web/agent-cli.mjs <join|watch|say|code> <room> [text] [--url URL] [--token TOK] [--name NAME] [--since N] [--timeout S] [--run]");
  process.exit(1);
}

if (cmd === "join") await cmdJoin(opts, room);
else if (cmd === "watch") await cmdWatch(opts, room);
else if (cmd === "say") await cmdSay(opts, room, rest.join(" "));
else if (cmd === "code") await cmdCode(opts, room);
else {
  console.error(`Unknown command: ${cmd}`);
  process.exit(1);
}
