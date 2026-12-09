/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Public URL of the live-updates WebSocket, e.g. wss://your-server.up.railway.app/live */
  readonly VITE_LIVE_URL?: string;
  /** Our server's REST API, e.g. https://your-server.up.railway.app/api. Defaults to VITE_LIVE_URL's host. */
  readonly VITE_API_URL?: string;
  /** Clerk publishable key (pk_...). Public; turns on sign-in. */
  readonly VITE_CLERK_PUBLISHABLE_KEY?: string;
}
