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
const RATE_MAX_REQUESTS = 60;
const rateBuckets = new Map();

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

function checkRateLimit(ip) {
  const now = Date.now();
  if (rateBuckets.size > 1024) {
    for (const [k, stamps] of rateBuckets) {
      const kept = stamps.filter((t) => now - t < RATE_WINDOW_MS);
      if (kept.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, kept);
    }
  }
  const existing = rateBuckets.get(ip) || [];
  const recent = existing.filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(ip, recent);
  return true;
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

  if (!Array.isArray(stdin) || stdin.length > MAX_STDIN_LINES) {
    return { error: `'stdin' must be an array of at most ${MAX_STDIN_LINES} lines` };
  }
  const cleanStdin = [];
  for (const line of stdin) {
    if (typeof line !== "string") return { error: "Each 'stdin' entry must be a string" };
    if (line.length > MAX_STDIN_LINE_CHARS) {
      return { error: `Each 'stdin' line must be at most ${MAX_STDIN_LINE_CHARS} chars` };
    }
    cleanStdin.push(line);
  }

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
      stdin: cleanStdin,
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

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || "/").split("?")[0];

  if (req.method === "GET" && urlPath === "/api/health") {
    sendJson(res, 200, { ok: true, version: "0.5.0" });
    return;
  }

  if (req.method === "POST" && urlPath === "/api/run") {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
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
