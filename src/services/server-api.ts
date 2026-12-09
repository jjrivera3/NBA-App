// REST calls to our own server (server/, on Railway): GET /api/me and, later,
// anything tied to a signed-in user.
//
// Base URL: VITE_API_URL, else taken from VITE_LIVE_URL (the same server:
// wss://host/live -> https://host/api). In dev, the server on localhost:8787.

function resolveBase(): string | null {
  const configured = import.meta.env.VITE_API_URL;
  if (configured) return configured.replace(/\/$/, "");
  const live = import.meta.env.VITE_LIVE_URL;
  if (live) {
    try {
      const u = new URL(live);
      u.protocol = u.protocol === "ws:" ? "http:" : "https:";
      u.pathname = "/api";
      return u.toString().replace(/\/$/, "");
    } catch {
      return null;
    }
  }
  return import.meta.env.DEV ? "http://localhost:8787/api" : null;
}

export const serverApiBase = resolveBase();

export class ServerApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** A JSON request to our server, sent with the Clerk session token when there is one. */
export async function serverFetch<T>(path: string, token: string | null, init: RequestInit = {}): Promise<T> {
  if (!serverApiBase) throw new ServerApiError(0, "Server URL not configured");
  const headers = new Headers(init.headers);
  if (token) headers.set("authorization", `Bearer ${token}`);
  if (init.body) headers.set("content-type", "application/json");
  const res = await fetch(serverApiBase + path, { ...init, headers });
  if (!res.ok) throw new ServerApiError(res.status, `${init.method ?? "GET"} ${path}: ${res.status}`);
  return (await res.json()) as T;
}

export interface Me {
  id: string;
  username: string | null;
  displayName: string | null;
  imageUrl: string | null;
  createdAt: string;
}
