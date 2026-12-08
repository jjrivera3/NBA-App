// NBA app server.
//
//   GET  /health   status + which topics are being polled
//   WS   /live     live-updates socket (see topics.ts)
//
// Client protocol (JSON text frames):
//   -> { "type": "subscribe",   "topic": "scoreboard:20261208" }
//   -> { "type": "unsubscribe", "topic": "boxscore:401704954" }
//   <- { "type": "update", "topic": "...", "data": {...}, "fetchedAt": 1765... }
//   <- { "type": "error",  "topic": "...", "message": "..." }
//
// Add new REST routes to `app` below as the app grows.

import express from "express";
import { createServer } from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import { getUpstreamCallCount } from "./rapidapi.js";
import { TopicManager, type ServerMessage } from "./topics.js";

// Local dev: load server/.env if present (production hosts inject env vars).
try {
  process.loadEnvFile(".env");
} catch {
  /* no .env file — fine */
}

const PORT = Number(process.env.PORT) || 8787;
const MAX_SUBSCRIPTIONS_PER_CLIENT = 20;
const HEARTBEAT_MS = 30_000;
const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

if (!process.env.RAPIDAPI_KEY) {
  console.warn("[startup] RAPIDAPI_KEY is not set — upstream requests will fail.");
}
if (allowedOrigins.length === 0) {
  console.warn("[startup] ALLOWED_ORIGINS is empty — accepting sockets from any origin.");
}

const topics = new TopicManager();
const app = express();

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    clients: wss.clients.size,
    upstreamCalls: getUpstreamCallCount(),
    ...topics.stats(),
  });
});

const server = createServer(app);
const wss = new WebSocketServer({ noServer: true, maxPayload: 4 * 1024 });

server.on("upgrade", (req, socket, head) => {
  const { pathname } = new URL(req.url ?? "/", "http://internal");
  const origin = req.headers.origin ?? "";

  if (pathname !== "/live") {
    socket.destroy();
    return;
  }
  if (allowedOrigins.length > 0 && !allowedOrigins.includes(origin)) {
    socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
});

type ClientMessage = { type?: unknown; topic?: unknown };

wss.on("connection", (ws: WebSocket & { isAlive?: boolean }) => {
  const subscriptions = new Map<string, () => void>();
  ws.isAlive = true;
  ws.on("pong", () => (ws.isAlive = true));

  const send = (msg: ServerMessage) => {
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
  };

  ws.on("message", (raw) => {
    let msg: ClientMessage;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }
    const topic = typeof msg.topic === "string" ? msg.topic : "";

    if (msg.type === "subscribe") {
      if (subscriptions.has(topic)) return;
      if (!topics.isValidTopic(topic)) {
        send({ type: "error", topic, message: "Invalid topic" });
        return;
      }
      if (subscriptions.size >= MAX_SUBSCRIPTIONS_PER_CLIENT) {
        send({ type: "error", topic, message: "Too many subscriptions" });
        return;
      }
      subscriptions.set(topic, topics.subscribe(topic, send));
    } else if (msg.type === "unsubscribe") {
      subscriptions.get(topic)?.();
      subscriptions.delete(topic);
    }
  });

  ws.on("close", () => {
    for (const unsubscribe of subscriptions.values()) unsubscribe();
    subscriptions.clear();
  });
});

// Drop connections that stopped answering pings (closed laptops, dead networks).
const heartbeat = setInterval(() => {
  for (const ws of wss.clients as Set<WebSocket & { isAlive?: boolean }>) {
    if (ws.isAlive === false) {
      ws.terminate();
      continue;
    }
    ws.isAlive = false;
    ws.ping();
  }
}, HEARTBEAT_MS);
wss.on("close", () => clearInterval(heartbeat));

server.listen(PORT, () => {
  console.log(`[startup] listening on http://localhost:${PORT} (ws path /live)`);
});
