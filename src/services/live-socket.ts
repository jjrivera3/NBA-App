// One shared WebSocket to the live-updates server (server/), used by every
// component. Handles subscribe/unsubscribe ref-counting and reconnects with
// backoff, re-subscribing to everything once the socket is back.
//
// URL: VITE_LIVE_URL (e.g. wss://your-server.onrender.com/live). In dev it
// defaults to /live on the Vite server, which proxies to localhost:8787.
// If no URL is configured in production, live updates are simply disabled and
// the hooks fall back to normal React Query fetching/polling.

type Handler = (data: unknown) => void;
type StatusListener = (connected: boolean) => void;

function resolveUrl(): string | null {
  const configured = import.meta.env.VITE_LIVE_URL;
  if (configured) return configured;
  if (import.meta.env.DEV) {
    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${proto}//${window.location.host}/live`;
  }
  return null;
}

const MAX_BACKOFF_MS = 30_000;
const IDLE_CLOSE_MS = 10_000;

class LiveSocket {
  readonly url = resolveUrl();
  private ws: WebSocket | null = null;
  private handlers = new Map<string, Set<Handler>>();
  private statusListeners = new Set<StatusListener>();
  private connected = false;
  private attempt = 0;
  private reconnectTimer?: ReturnType<typeof setTimeout>;
  private idleTimer?: ReturnType<typeof setTimeout>;

  get enabled() {
    return this.url !== null;
  }

  isConnected() {
    return this.connected;
  }

  onStatus(listener: StatusListener) {
    this.statusListeners.add(listener);
    return () => {
      this.statusListeners.delete(listener);
    };
  }

  subscribe(topic: string, handler: Handler): () => void {
    if (!this.enabled) return () => {};

    clearTimeout(this.idleTimer);
    let set = this.handlers.get(topic);
    if (!set) {
      set = new Set();
      this.handlers.set(topic, set);
      this.send({ type: "subscribe", topic });
    }
    set.add(handler);
    this.ensureSocket();

    return () => {
      const current = this.handlers.get(topic);
      if (!current) return;
      current.delete(handler);
      if (current.size === 0) {
        this.handlers.delete(topic);
        this.send({ type: "unsubscribe", topic });
      }
      if (this.handlers.size === 0) {
        // Nothing to watch: close after a grace period (route changes resubscribe quickly).
        this.idleTimer = setTimeout(() => this.close(), IDLE_CLOSE_MS);
      }
    };
  }

  private ensureSocket() {
    if (this.ws || this.reconnectTimer || !this.url) return;

    const ws = new WebSocket(this.url);
    this.ws = ws;

    ws.onopen = () => {
      this.attempt = 0;
      for (const topic of this.handlers.keys()) this.send({ type: "subscribe", topic });
      this.setConnected(true);
    };

    ws.onmessage = (event) => {
      let msg: { type?: string; topic?: string; data?: unknown };
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }
      if (msg.type !== "update" || !msg.topic) return;
      this.handlers.get(msg.topic)?.forEach((h) => h(msg.data));
    };

    ws.onclose = () => {
      this.ws = null;
      this.setConnected(false);
      if (this.handlers.size > 0) this.scheduleReconnect();
    };
  }

  private scheduleReconnect() {
    const delay = Math.min(MAX_BACKOFF_MS, 1000 * 2 ** this.attempt) + Math.random() * 1000;
    this.attempt++;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = undefined;
      if (this.handlers.size > 0) this.ensureSocket();
    }, delay);
  }

  private close() {
    if (this.handlers.size > 0) return;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = undefined;
    this.ws?.close();
  }

  private send(msg: object) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg));
  }

  private setConnected(value: boolean) {
    if (this.connected === value) return;
    this.connected = value;
    this.statusListeners.forEach((l) => l(value));
  }
}

export const liveSocket = new LiveSocket();
