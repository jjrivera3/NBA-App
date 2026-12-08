/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public URL of the live-updates WebSocket, e.g. wss://your-server.onrender.com/live */
  readonly VITE_LIVE_URL?: string;
}
