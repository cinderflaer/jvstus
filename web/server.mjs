import http from "node:http";
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "public");
const HOST = "127.0.0.1";
const PORT = Number.parseInt(process.env.PORT || "8096", 10);
const JVSTUS_BIN = process.env.JVSTUS_BIN || path.resolve(__dirname, "../jvstus");

const MAX_BODY_BYTES = 64 * 1024;
const MAX_CODE_CHARS = 32768;
const MAX_STDIN_LINES = 64;
const MAX_STDIN_LINE_CHARS = 1024;
const MAX_EVENTS = 256;
const EXEC_TIMEOUT_MS = 2000;
const EXEC_MAX_BUFFER = 512 * 1024;

const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_RUN = 60;
const RATE_MAX_SYNC = 2400;
const runRateBuckets = new Map();
const syncRateBuckets = new Map();

const ROOM_ID_RE = /^[a-zA-Z0-9_-]{2,32}$/;
const CLIENT_ID_RE = /^[a-zA-Z0-9_-]{4,48}$/;
const MAX_ROOMS = 64;
const MAX_PEERS_PER_ROOM = 16;
const EMPTY_ROOM_TTL_MS = 30 * 60 * 1000;
const SSE_HEARTBEAT_MS = 20 * 1000;

const PEER_COLORS = [
  "#D97757",
  "#6CA97F",
  "#7FB4CA",
  "#C699E0",
  "#E5B567",
  "#E06C75",
  "#76B5A0",
  "#D19A66",
];

const rooms = new Map();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
};

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function getClientIp(req) {
  const cfIp = req.headers["cf-connecting-ip"];
  if (typeof cfIp === "string" && cfIp.trim()) return cfIp.trim();
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim()) {
    const first = xff.split(",")[0].trim();
    if (first) return first;
  }
  return req.socket.remoteAddress || "unknown";
}

function checkRateLimit(buckets, maxRequests, ip) {
  const now = Date.now();
  if (buckets.size > 1024) {
    for (const [k, stamps] of buckets) {
      const kept = stamps.filter((t) => now - t < RATE_WINDOW_MS);
      if (kept.length === 0) buckets.delete(k);
      else buckets.set(k, kept);
    }
  }
  const existing = buckets.get(ip) || [];
  const recent = existing.filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= maxRequests) {
    buckets.set(ip, recent);
    return false;
  }
  recent.push(now);
  buckets.set(ip, recent);
  return true;
}

function sanitizeName(raw) {
  if (typeof raw !== "string") return "Guest";
  const trimmed = raw.trim().replace(/\s+/g, " ").slice(0, 24);
  return trimmed || "Guest";
}

function sanitizeLineCol(val) {
  if (typeof val !== "number" || !Number.isFinite(val)) return 1;
  return Math.max(1, Math.min(10000, Math.trunc(val)));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let aborted = false;

    req.on("data", (chunk) => {
      if (aborted) return;
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        aborted = true;
        reject(Object.assign(new Error("Request body exceeds 64 KiB limit"), { status: 413 }));
        req.resume();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (aborted) return;
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        const parsed = raw ? JSON.parse(raw) : {};
        resolve(parsed);
      } catch {
        reject(Object.assign(new Error("Invalid JSON body"), { status: 400 }));
      }
    });

    req.on("error", () => {
      if (aborted) return;
      reject(Object.assign(new Error("Request read error"), { status: 400 }));
    });
  });
}

function validateStdin(stdin) {
  if (stdin === undefined) return { value: [] };
  if (!Array.isArray(stdin) || stdin.length > MAX_STDIN_LINES) {
    return { error: `'stdin' must be an array of at most ${MAX_STDIN_LINES} lines` };
  }
  const clean = [];
  for (const line of stdin) {
    if (typeof line !== "string") return { error: "Each 'stdin' entry must be a string" };
    if (line.length > MAX_STDIN_LINE_CHARS) {
      return { error: `Each 'stdin' line must be at most ${MAX_STDIN_LINE_CHARS} chars` };
    }
    clean.push(line);
  }
  return { value: clean };
}

function validateRunPayload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Payload must be a JSON object" };
  }

  const { code, stdin = [], events = [], seed = 12345 } = body;

  if (typeof code !== "string") {
    return { error: "'code' must be a string" };
  }
  if (code.length > MAX_CODE_CHARS) {
    return { error: `'code' exceeds ${MAX_CODE_CHARS} character limit` };
  }

  const stdinRes = validateStdin(stdin);
  if (stdinRes.error) return stdinRes;

  if (!Array.isArray(events) || events.length > MAX_EVENTS) {
    return { error: `'events' must be an array of at most ${MAX_EVENTS} items` };
  }
  const cleanEvents = [];
  for (const ev of events) {
    if (!ev || typeof ev !== "object" || Array.isArray(ev)) {
      return { error: "Each event must be an object" };
    }
    if (typeof ev.type !== "string" || typeof ev.id !== "string") {
      return { error: "Each event requires string 'type' and 'id'" };
    }
    const entry = { type: ev.type, id: ev.id };
    if (ev.value !== undefined) {
      if (typeof ev.value === "string" || typeof ev.value === "number" || typeof ev.value === "boolean") {
        entry.value = ev.value;
      } else {
        return { error: "Event 'value' must be string, number, or boolean" };
      }
    }
    cleanEvents.push(entry);
  }

  const cleanSeed =
    typeof seed === "number" && Number.isFinite(seed) ? Math.trunc(seed) : 12345;

  return {
    value: {
      code,
      stdin: stdinRes.value,
      events: cleanEvents,
      seed: cleanSeed,
    },
  };
}

function runJvstus(payload) {
  return new Promise((resolve) => {
    const start = performance.now();
    const input = JSON.stringify(payload);

    const child = execFile(
      JVSTUS_BIN,
      ["--web-json"],
      {
        timeout: EXEC_TIMEOUT_MS,
        maxBuffer: EXEC_MAX_BUFFER,
        encoding: "utf8",
      },
      (err, stdout, stderr) => {
        const duration_ms = Math.max(0, Math.round(performance.now() - start));

        if (err && (err.killed || err.code === "ETIMEDOUT" || err.signal === "SIGTERM")) {
          resolve({
            ok: false,
            exit_code: 124,
            stdout: [],
            error: "Execution timed out (2s limit)",
            ui: null,
            duration_ms,
          });
          return;
        }

        const raw = (stdout || "").trim();
        if (!raw) {
          const msg = (stderr || "").trim() || (err ? err.message : "Empty output from jvstus");
          resolve({
            ok: false,
            exit_code: typeof err?.code === "number" ? err.code : 1,
            stdout: [],
            error: msg,
            ui: null,
            duration_ms,
          });
          return;
        }

        try {
          const parsed = JSON.parse(raw);
          resolve({
            ...parsed,
            duration_ms,
          });
        } catch {
          resolve({
            ok: false,
            exit_code: 1,
            stdout: [],
            error: `Invalid interpreter JSON: ${raw.slice(0, 200)}`,
            ui: null,
            duration_ms,
          });
        }
      }
    );

    if (child.stdin) {
      child.stdin.on("error", () => {});
      child.stdin.end(input);
    }
  });
}

function getOrCreateRoom(roomId) {
  let room = rooms.get(roomId);
  if (room) return room;
  if (rooms.size >= MAX_ROOMS) return null;
  room = {
    id: roomId,
    rev: 0,
    code: null,
    stdin: [],
    seed: 421337,
    events: [],
    lastRun: null,
    lastRanBy: null,
    nextColorIdx: 0,
    emptySince: null,
    peers: new Map(),
  };
  rooms.set(roomId, room);
  return room;
}

function serializePeers(room) {
  const list = [];
  for (const [id, p] of room.peers) {
    list.push({
      id,
      name: p.name,
      color: p.color,
      line: p.line,
      col: p.col,
    });
  }
  return list;
}

function sseSend(res, eventName, data) {
  try {
    res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
  } catch {
    // Socket closed; cleanup happens on req 'close'
  }
}

function broadcast(room, eventName, data, excludeClientId) {
  for (const [peerId, peer] of room.peers) {
    if (excludeClientId && peerId === excludeClientId) continue;
    sseSend(peer.res, eventName, data);
  }
}

// Garbage-collect rooms that have been empty for 30 minutes
const gcTimer = setInterval(() => {
  const now = Date.now();
  for (const [id, room] of rooms) {
    if (room.peers.size === 0 && room.emptySince && now - room.emptySince > EMPTY_ROOM_TTL_MS) {
      rooms.delete(id);
    }
  }
}, 5 * 60 * 1000);
gcTimer.unref();

const heartbeatTimer = setInterval(() => {
  for (const room of rooms.values()) {
    for (const peer of room.peers.values()) {
      try {
        peer.res.write(": ping\n\n");
      } catch {
        // Ignore broken sockets; closed handler removes peer
      }
    }
  }
}, SSE_HEARTBEAT_MS);
heartbeatTimer.unref();

function serveStatic(reqPath, res) {
  let cleanPath;
  try {
    cleanPath = decodeURIComponent(reqPath.split("?")[0]);
  } catch {
    sendJson(res, 400, { ok: false, error: "Malformed URL" });
    return;
  }

  if (cleanPath.includes("\0")) {
    sendJson(res, 400, { ok: false, error: "Invalid path" });
    return;
  }

  const relative =
    cleanPath === "/" || cleanPath === "/docs" || cleanPath === "/docs/"
      ? "index.html"
      : cleanPath === "/llm.txt"
        ? "llms.txt"
        : cleanPath.replace(/^\/+/, "");
  const resolved = path.resolve(PUBLIC_DIR, relative);

  if (!resolved.startsWith(PUBLIC_DIR + path.sep) && resolved !== PUBLIC_DIR) {
    sendJson(res, 403, { ok: false, error: "Forbidden" });
    return;
  }

  fs.stat(resolved, (statErr, stat) => {
    if (statErr || !stat.isFile()) {
      sendJson(res, 404, { ok: false, error: "Not found" });
      return;
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    fs.readFile(resolved, (readErr, data) => {
      if (readErr) {
        sendJson(res, 500, { ok: false, error: "Failed to read asset" });
        return;
      }
      req.socket?.setNoDelay(true);
    res.socket?.setNoDelay(true);

    res.writeHead(200, {
        ...SECURITY_HEADERS,
        "Content-Type": contentType,
        "Content-Length": data.length,
        "Cache-Control": "no-cache",
      });
      res.end(data);
    });
  });
}

async function handleRoomRoute(req, res, parsedUrl, match) {
  const roomId = match[1];
  const action = match[2];

  if (!ROOM_ID_RE.test(roomId)) {
    sendJson(res, 400, { ok: false, error: "Invalid room id (2-32 chars: a-z, 0-9, -, _)" });
    return;
  }

  const ip = getClientIp(req);

  if (req.method === "GET" && action === "stream") {
    const clientId = parsedUrl.searchParams.get("client") || "";
    const name = sanitizeName(parsedUrl.searchParams.get("name"));

    if (!CLIENT_ID_RE.test(clientId)) {
      sendJson(res, 400, { ok: false, error: "Invalid client id" });
      return;
    }

    const room = getOrCreateRoom(roomId);
    if (!room) {
      sendJson(res, 503, { ok: false, error: "Room limit reached (64 active rooms)" });
      return;
    }

    const existing = room.peers.get(clientId);
    if (!existing && room.peers.size >= MAX_PEERS_PER_ROOM) {
      sendJson(res, 409, { ok: false, error: "Room is full (max 16 peers)" });
      return;
    }

    if (existing) {
      try {
        existing.res.end();
      } catch {}
    }

    const color = existing
      ? existing.color
      : PEER_COLORS[room.nextColorIdx++ % PEER_COLORS.length];

    req.socket?.setNoDelay(true);
    res.socket?.setNoDelay(true);

    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.write(": connected\n\n");

    const peer = {
      name,
      color,
      line: existing ? existing.line : 1,
      col: existing ? existing.col : 1,
      res,
    };
    room.peers.set(clientId, peer);
    room.emptySince = null;

    sseSend(res, "init", {
      id: room.id,
      rev: room.rev,
      code: room.code,
      stdin: room.stdin,
      seed: room.seed,
      events: room.events,
      lastRun: room.lastRun,
      lastRanBy: room.lastRanBy,
      peers: serializePeers(room),
      you: { id: clientId, name, color },
    });

    broadcast(room, "presence", { peers: serializePeers(room) }, clientId);

    req.on("close", () => {
      const current = room.peers.get(clientId);
      if (current && current.res === res) {
        room.peers.delete(clientId);
        if (room.peers.size === 0) room.emptySince = Date.now();
        broadcast(room, "presence", { peers: serializePeers(room) });
      }
    });
    return;
  }

  if (req.method === "POST" && action === "update") {
    if (!checkRateLimit(syncRateBuckets, RATE_MAX_SYNC, ip)) {
      sendJson(res, 429, { ok: false, error: "Sync rate limit exceeded" });
      return;
    }

    const room = rooms.get(roomId);
    if (!room) {
      sendJson(res, 404, { ok: false, error: "Room not found" });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, err.status || 400, { ok: false, error: err.message });
      return;
    }

    const clientId = typeof body.client === "string" ? body.client : "";
    if (!CLIENT_ID_RE.test(clientId)) {
      sendJson(res, 400, { ok: false, error: "Invalid client id" });
      return;
    }

    if (typeof body.code !== "string" || body.code.length > MAX_CODE_CHARS) {
      sendJson(res, 400, { ok: false, error: `Invalid 'code' (max ${MAX_CODE_CHARS} chars)` });
      return;
    }

    const stdinRes = validateStdin(body.stdin);
    if (stdinRes.error) {
      sendJson(res, 400, { ok: false, error: stdinRes.error });
      return;
    }

    const name = sanitizeName(body.name);
    const line = sanitizeLineCol(body.line);
    const col = sanitizeLineCol(body.col);

    room.code = body.code;
    room.stdin = stdinRes.value;
    room.rev += 1;

    const peer = room.peers.get(clientId);
    if (peer) {
      peer.name = name;
      peer.line = line;
      peer.col = col;
    }

    broadcast(
      room,
      "code",
      {
        rev: room.rev,
        by: clientId,
        name,
        code: room.code,
        stdin: room.stdin,
        line,
        col,
      },
      clientId
    );
    broadcast(room, "presence", { peers: serializePeers(room) }, clientId);

    sendJson(res, 200, { ok: true, rev: room.rev });
    return;
  }

  if (req.method === "POST" && action === "cursor") {
    if (!checkRateLimit(syncRateBuckets, RATE_MAX_SYNC, ip)) {
      sendJson(res, 429, { ok: false, error: "Sync rate limit exceeded" });
      return;
    }

    const room = rooms.get(roomId);
    if (!room) {
      sendJson(res, 404, { ok: false, error: "Room not found" });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, err.status || 400, { ok: false, error: err.message });
      return;
    }

    const clientId = typeof body.client === "string" ? body.client : "";
    const peer = room.peers.get(clientId);
    if (!peer) {
      sendJson(res, 404, { ok: false, error: "Peer not in room" });
      return;
    }

    peer.name = sanitizeName(body.name);
    peer.line = sanitizeLineCol(body.line);
    peer.col = sanitizeLineCol(body.col);

    broadcast(room, "presence", { peers: serializePeers(room) }, clientId);
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === "POST" && action === "run") {
    if (!checkRateLimit(runRateBuckets, RATE_MAX_RUN, ip)) {
      sendJson(res, 429, {
        ok: false,
        exit_code: 1,
        stdout: [],
        error: "Rate limit exceeded (60 requests/min). Try again shortly.",
        ui: null,
      });
      return;
    }

    const room = rooms.get(roomId);
    if (!room) {
      sendJson(res, 404, { ok: false, error: "Room not found" });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, err.status || 400, {
        ok: false,
        exit_code: 1,
        stdout: [],
        error: err.message,
        ui: null,
      });
      return;
    }

    const validated = validateRunPayload(body);
    if (validated.error) {
      sendJson(res, 400, {
        ok: false,
        exit_code: 1,
        stdout: [],
        error: validated.error,
        ui: null,
      });
      return;
    }

    const clientId = typeof body.client === "string" ? body.client : "";
    const name = sanitizeName(body.name);
    const result = await runJvstus(validated.value);

    room.code = validated.value.code;
    room.stdin = validated.value.stdin;
    room.events = validated.value.events;
    room.seed = validated.value.seed;
    room.lastRun = result;
    room.lastRanBy = name;
    room.rev += 1;

    const payload = {
      by: clientId,
      name,
      rev: room.rev,
      code: room.code,
      stdin: room.stdin,
      events: room.events,
      seed: room.seed,
      result,
    };
    broadcast(room, "run", payload);

    sendJson(res, 200, { ...result, ranBy: name, rev: room.rev });
    return;
  }

  sendJson(res, 405, { ok: false, error: "Method not allowed" });
}

const server = http.createServer(async (req, res) => {
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  } catch {
    sendJson(res, 400, { ok: false, error: "Malformed URL" });
    return;
  }

  const urlPath = parsedUrl.pathname;

  if (req.method === "GET" && urlPath === "/api/health") {
    sendJson(res, 200, { ok: true, version: "0.6.0" });
    return;
  }

  const roomMatch = /^\/api\/room\/([^/]+)\/(stream|update|cursor|run)$/.exec(urlPath);
  if (roomMatch) {
    await handleRoomRoute(req, res, parsedUrl, roomMatch);
    return;
  }

  if (req.method === "POST" && urlPath === "/api/run") {
    const ip = getClientIp(req);
    if (!checkRateLimit(runRateBuckets, RATE_MAX_RUN, ip)) {
      sendJson(res, 429, {
        ok: false,
        exit_code: 1,
        stdout: [],
        error: "Rate limit exceeded (60 requests/min). Try again shortly.",
        ui: null,
      });
      return;
    }

    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      sendJson(res, err.status || 400, {
        ok: false,
        exit_code: 1,
        stdout: [],
        error: err.message,
        ui: null,
      });
      return;
    }

    const validated = validateRunPayload(body);
    if (validated.error) {
      sendJson(res, 400, {
        ok: false,
        exit_code: 1,
        stdout: [],
        error: validated.error,
        ui: null,
      });
      return;
    }

    const result = await runJvstus(validated.value);
    sendJson(res, 200, result);
    return;
  }

  if (req.method === "GET" || req.method === "HEAD") {
    serveStatic(req.url || "/", res);
    return;
  }

  sendJson(res, 405, { ok: false, error: "Method not allowed" });
});

server.listen(PORT, HOST, () => {
  console.log(`jvstus-web listening on http://${HOST}:${PORT} (bin: ${JVSTUS_BIN})`);
});
