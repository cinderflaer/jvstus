(() => {
  "use strict";

  const STORAGE_NAME = "jvstus_collab_name";
  const STORAGE_CLIENT = "jvstus_collab_client";
  const ROOM_ID_RE = /^[a-zA-Z0-9_-]{2,32}$/;

  function randomDigits(n) {
    let out = "";
    for (let i = 0; i < n; i++) out += String(Math.floor(Math.random() * 10));
    return out;
  }

  function loadOrCreateClientId() {
    try {
      const saved = sessionStorage.getItem(STORAGE_CLIENT);
      if (saved && /^[a-zA-Z0-9_-]{4,48}$/.test(saved)) return saved;
    } catch {}
    const id = `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    try {
      sessionStorage.setItem(STORAGE_CLIENT, id);
    } catch {}
    return id;
  }

  function loadOrCreateName() {
    try {
      const saved = localStorage.getItem(STORAGE_NAME);
      if (saved && saved.trim()) return saved.trim().slice(0, 24);
    } catch {}
    const fallback = `Peter-${randomDigits(2)}`;
    try {
      localStorage.setItem(STORAGE_NAME, fallback);
    } catch {}
    return fallback;
  }

  function generateRoomId() {
    return `peter-${randomDigits(4)}`;
  }

  // Remap local caret position across a remote full-text update using common prefix/suffix
  function remapCursor(oldText, newText, oldPos) {
    if (oldText === newText) return oldPos;
    let prefix = 0;
    const minLen = Math.min(oldText.length, newText.length);
    while (prefix < minLen && oldText[prefix] === newText[prefix]) prefix++;

    let suffix = 0;
    while (
      suffix < minLen - prefix &&
      oldText[oldText.length - 1 - suffix] === newText[newText.length - 1 - suffix]
    ) {
      suffix++;
    }

    const oldChangeEnd = oldText.length - suffix;
    const newChangeEnd = newText.length - suffix;
    if (oldPos <= prefix) return oldPos;
    if (oldPos >= oldChangeEnd) return newChangeEnd + (oldPos - oldChangeEnd);
    return Math.min(newChangeEnd, prefix + (oldPos - prefix));
  }

  function getLineCol(text, pos) {
    const before = text.slice(0, Math.max(0, pos));
    const lines = before.split("\n");
    return { line: lines.length, col: lines[lines.length - 1].length + 1 };
  }

  function createCollabClient(callbacks) {
    let clientId = loadOrCreateClientId();
    let name = loadOrCreateName();
    let roomId = null;
    let rev = 0;
    let peers = [];
    let es = null;
    let updateInFlight = false;
    let pendingUpdate = null;
    let cursorInFlight = false;
    let pendingCursor = null;
    let status = "offline"; // offline | connecting | connected | error

    function setStatus(next, errMsg) {
      status = next;
      if (callbacks.onStatus) callbacks.onStatus(status, errMsg || null);
    }

    function setName(raw) {
      const cleaned = String(raw || "").trim().replace(/\s+/g, " ").slice(0, 24);
      name = cleaned || `Peter-${randomDigits(2)}`;
      try {
        localStorage.setItem(STORAGE_NAME, name);
      } catch {}
      if (roomId && status === "connected") {
        sendCursor(callbacks.getCursor ? callbacks.getCursor() : { line: 1, col: 1 });
      }
      return name;
    }

    function leave() {
      pendingUpdate = null;
      pendingCursor = null;
      if (es) {
        es.close();
        es = null;
      }
      roomId = null;
      rev = 0;
      peers = [];
      setStatus("offline");
      if (callbacks.onPeers) callbacks.onPeers([], clientId);

      const url = new URL(window.location.href);
      if (url.searchParams.has("room")) {
        url.searchParams.delete("room");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      }
    }

    function join(rawRoomId) {
      const clean = String(rawRoomId || "").trim();
      if (!ROOM_ID_RE.test(clean)) {
        setStatus("error", "Invalid room code");
        return false;
      }

      if (es) {
        es.close();
        es = null;
      }

      roomId = clean;
      setStatus("connecting");

      const url = new URL(window.location.href);
      url.searchParams.set("room", roomId);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);

      const streamUrl =
        `/api/room/${encodeURIComponent(roomId)}/stream` +
        `?client=${encodeURIComponent(clientId)}&name=${encodeURIComponent(name)}`;
      const source = new EventSource(streamUrl);
      es = source;

      source.addEventListener("init", (e) => {
        try {
          const data = JSON.parse(e.data);
          rev = Number(data.rev) || 0;
          peers = Array.isArray(data.peers) ? data.peers : [];
          setStatus("connected");
          if (callbacks.onInit) callbacks.onInit(data, clientId);
          if (callbacks.onPeers) callbacks.onPeers(peers, clientId);
        } catch {}
      });

      source.addEventListener("presence", (e) => {
        try {
          const data = JSON.parse(e.data);
          peers = Array.isArray(data.peers) ? data.peers : [];
          if (callbacks.onPeers) callbacks.onPeers(peers, clientId);
        } catch {}
      });

      source.addEventListener("code", (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data.by === clientId) return;
          if (typeof data.rev === "number" && data.rev >= rev) {
            rev = data.rev;
          }
          if (callbacks.onRemoteCode) callbacks.onRemoteCode(data);
        } catch {}
      });

      source.addEventListener("run", (e) => {
        try {
          const data = JSON.parse(e.data);
          if (typeof data.rev === "number" && data.rev >= rev) {
            rev = data.rev;
          }
          if (callbacks.onRemoteRun) callbacks.onRemoteRun(data, clientId);
        } catch {}
      });

      source.addEventListener("fs", (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data.by === clientId) return;
          if (typeof data.rev === "number" && data.rev >= rev) {
            rev = data.rev;
          }
          if (callbacks.onRemoteFs) callbacks.onRemoteFs(data);
        } catch {}
      });

      source.addEventListener("chat", (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (callbacks.onChat) callbacks.onChat(msg);
        } catch {}
      });

      source.onerror = () => {
        if (es !== source) return;
        setStatus("connecting");
      };

      return true;
    }

    async function flushUpdate() {
      if (!roomId || updateInFlight || !pendingUpdate) return;
      const payload = pendingUpdate;
      pendingUpdate = null;
      updateInFlight = true;
      try {
        const res = await fetch(`/api/room/${encodeURIComponent(roomId)}/update`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            client: clientId,
            name,
            baseRev: rev,
            code: payload.code,
            stdin: payload.stdin,
            line: payload.line,
            col: payload.col,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.rev === "number" && data.rev > rev) rev = data.rev;
        }
      } catch {
        // Ignore transient network hiccup; next edit retries
      } finally {
        updateInFlight = false;
        if (pendingUpdate && roomId) flushUpdate();
      }
    }

    function pushUpdate(payload) {
      if (!roomId) return;
      pendingUpdate = payload;
      flushUpdate();
    }

    async function flushCursor() {
      if (!roomId || cursorInFlight || !pendingCursor) return;
      const pos = pendingCursor;
      pendingCursor = null;
      cursorInFlight = true;
      try {
        await fetch(`/api/room/${encodeURIComponent(roomId)}/cursor`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            client: clientId,
            name,
            line: pos.line,
            col: pos.col,
          }),
        });
      } catch {
        // Ignore transient network hiccup
      } finally {
        cursorInFlight = false;
        if (pendingCursor && roomId) flushCursor();
      }
    }

    function sendCursor(pos) {
      if (!roomId) return;
      pendingCursor = pos;
      flushCursor();
    }

    async function pushFs(fsObj) {
      if (!roomId) return;
      try {
        const res = await fetch(`/api/room/${encodeURIComponent(roomId)}/fs`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            client: clientId,
            name,
            fs: fsObj,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.rev === "number" && data.rev > rev) rev = data.rev;
        }
      } catch {}
    }

    async function sendChat(text) {
      if (!roomId) return null;
      const clean = String(text || "").trim();
      if (!clean) return null;
      const res = await fetch(`/api/room/${encodeURIComponent(roomId)}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: clientId,
          name,
          text: clean,
        }),
      });
      return res.json();
    }

    async function runInRoom(payload) {
      if (!roomId) return null;
      const res = await fetch(`/api/room/${encodeURIComponent(roomId)}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client: clientId,
          name,
          ...payload,
        }),
      });
      return res.json();
    }

    function getShareUrl() {
      if (!roomId) return window.location.href;
      const url = new URL(window.location.href);
      url.searchParams.set("room", roomId);
      return url.toString();
    }

    return {
      getClientId: () => clientId,
      getName: () => name,
      getRoomId: () => roomId,
      getPeers: () => peers,
      isConnected: () => Boolean(roomId),
      setName,
      join,
      leave,
      generateRoomId,
      pushUpdate,
      pushFs,
      sendChat,
      sendCursor,
      runInRoom,
      getShareUrl,
      remapCursor,
      getLineCol,
    };
  }

  window.JVSTUS_COLLAB = { createCollabClient, generateRoomId };
})();
