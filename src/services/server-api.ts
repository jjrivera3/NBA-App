// REST calls to our own server (server/, on Railway): the account (/api/me)
// and Run It (/api/runs).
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
  if (!res.ok) {
    // The server explains refusals in `message` ("That username is taken").
    const body = (await res.json().catch(() => null)) as { message?: unknown } | null;
    const message = typeof body?.message === "string" ? body.message : `${init.method ?? "GET"} ${path}: ${res.status}`;
    throw new ServerApiError(res.status, message);
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

export interface Me {
  id: string;
  /** Shown to other people. Chosen on the welcome screen. */
  username: string | null;
  /** Optional: what Run It shows instead of the username. */
  nickname: string | null;
  /** From Google: private. */
  displayName: string | null;
  imageUrl: string | null;
  /** Our abbreviation ("GSW"), or null. */
  favoriteTeam: string | null;
  /** Finished the welcome screen (username, 13 or older). */
  onboarded: boolean;
  createdAt: string;
}

/** A refusal's message for people, or a general one when the server couldn't be reached. */
export const errorText = (err: unknown) =>
  err instanceof ServerApiError && err.status > 0 && err.status < 500 ? err.message : "Something went wrong. Try again in a moment.";
