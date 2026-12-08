// Thin server-side wrapper around the RapidAPI NBA endpoints the live
// server needs. The key comes from the environment and never leaves the server.

const NBA_HOST = "api-basketball-nba.p.rapidapi.com";
const TIMEOUT_MS = 10_000;

let upstreamCalls = 0;
export const getUpstreamCallCount = () => upstreamCalls;

async function get(path: string, params: Record<string, string>): Promise<unknown> {
  const key = process.env.RAPIDAPI_KEY;
  if (!key) throw new Error("RAPIDAPI_KEY is not set");

  const url = `https://${NBA_HOST}/${path}?${new URLSearchParams(params)}`;
  upstreamCalls++;

  const res = await fetch(url, {
    headers: { "x-rapidapi-key": key, "x-rapidapi-host": NBA_HOST },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const body = await res.text();
  // The provider answers "202, empty body" when data isn't ready yet (e.g. a
  // box score before tip-off); RapidAPI's gateway may report that as a 500.
  if ((res.status === 202 && !body.trim()) || (!res.ok && body.includes("empty 202"))) {
    throw new Error(`Upstream ${path}: data not ready yet`);
  }
  if (!res.ok) throw new Error(`Upstream ${path} responded ${res.status}`);
  return JSON.parse(body);
}

/** Scoreboard for one day. `date` is YYYYMMDD. */
export function fetchScoreboard(date: string) {
  return get("nbascoreboard", {
    year: date.slice(0, 4),
    month: date.slice(4, 6),
    day: date.slice(6, 8),
    limit: "0",
  });
}

/** Box score for one game. */
export function fetchBoxScore(gameId: string) {
  return get("nbabox", { id: gameId });
}
