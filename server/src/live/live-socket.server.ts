// The live-updates WebSocket, at /live on the same port as the REST API.
//
// Client protocol (JSON text frames):
//   -> { "type": "subscribe",   "topic": "scoreboard:20261208" }
//   -> { "type": "unsubscribe", "topic": "boxscore:401704954" }
//   <- { "type": "update", "topic": "...", "data": {...}, "fetchedAt": 1765... }
//   <- { "type": "error",  "topic": "...", "message": "..." }

import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HttpAdapterHost } from "@nestjs/core";
import type { IncomingMessage, Server } from "node:http";
import type { Duplex } from "node:stream";
import { WebSocket, WebSocketServer } from "ws";
import type { Env } from "../config/env.js";
import { TopicManager, type ServerMessage } from "./topics.js";

const MAX_SUBSCRIPTIONS_PER_CLIENT = 20;
const HEARTBEAT_MS = 30_000;

type ClientMessage = { type?: unknown; topic?: unknown };
type LiveSocket = WebSocket & { isAlive?: boolean };

@Injectable()
export class LiveSocketServer implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(LiveSocketServer.name);
  private readonly wss = new WebSocketServer({
    noServer: true,
    maxPayload: 4 * 1024,
    // Compress pushes (scoreboards are tens of KB of JSON, which shrinks ~10x).
    // Small messages aren't worth the CPU.
    perMessageDeflate: { threshold: 1024, zlibDeflateOptions: { level: 6 }, serverNoContextTakeover: true, clientNoContextTakeover: true },
  });
  private heartbeat?: NodeJS.Timeout;

  constructor(
    private readonly adapterHost: HttpAdapterHost,
    private readonly topics: TopicManager,
    private readonly config: ConfigService<Env, true>,
  ) {}

  get clientCount() {
    return this.wss.clients.size;
  }

  onApplicationBootstrap() {
    const server: Server = this.adapterHost.httpAdapter.getHttpServer();
    const origins = this.config.get("ALLOWED_ORIGINS", { infer: true });
    if (origins.length === 0) this.logger.warn("ALLOWED_ORIGINS is empty: accepting sockets from any origin");

    server.on("upgrade", (req: IncomingMessage, socket: Duplex, head: Buffer) => {
      const { pathname } = new URL(req.url ?? "/", "http://internal");
      if (pathname !== "/live") {
        socket.destroy();
        return;
      }
      if (origins.length > 0 && !origins.includes(req.headers.origin ?? "")) {
        socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
        socket.destroy();
        return;
      }
      this.wss.handleUpgrade(req, socket, head, (ws) => this.onConnection(ws));
    });

    // Drop connections that stopped answering pings (closed laptops, dead networks).
    this.heartbeat = setInterval(() => {
      for (const ws of this.wss.clients as Set<LiveSocket>) {
        if (ws.isAlive === false) {
          ws.terminate();
          continue;
        }
        ws.isAlive = false;
        ws.ping();
      }
    }, HEARTBEAT_MS);
  }

  onApplicationShutdown() {
    clearInterval(this.heartbeat);
    for (const ws of this.wss.clients) ws.terminate();
    this.wss.close();
  }

  private onConnection(ws: LiveSocket) {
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
        if (!this.topics.isValidTopic(topic)) {
          send({ type: "error", topic, message: "Invalid topic" });
          return;
        }
        if (subscriptions.size >= MAX_SUBSCRIPTIONS_PER_CLIENT) {
          send({ type: "error", topic, message: "Too many subscriptions" });
          return;
        }
        subscriptions.set(topic, this.topics.subscribe(topic, send));
      } else if (msg.type === "unsubscribe") {
        subscriptions.get(topic)?.();
        subscriptions.delete(topic);
      }
    });

    ws.on("close", () => {
      for (const unsubscribe of subscriptions.values()) unsubscribe();
      subscriptions.clear();
    });
  }
}
