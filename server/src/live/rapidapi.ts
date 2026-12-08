// Thin server-side wrapper around the RapidAPI NBA endpoints the live
// updates need. The key comes from the environment and never leaves the server.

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

/**
 * Box score for one game. /nbabox is broken upstream (empty 202 even for live
 * games), so this uses /nbasummary's `boxScore`, which has the same shape.
 * Before tip-off it has no players: treat that as not ready.
 */
export async function fetchBoxScore(gameId: string) {
  const summary = (await get("nbasummary", { id: gameId })) as {
    boxScore?: { players?: unknown[] };
    header?: {
      competitions?: {
        date: string;
        status: { type: { name: string; state: string; shortDetail: string } };
      }[];
    };
  };
  if (!summary.boxScore?.players?.length) {
    throw new Error(`Box score ${gameId}: not available yet`);
  }
  // Same shape as the frontend's useBoxScore (src/hooks/useBoxScore.ts).
  const competition = summary.header?.competitions?.[0];
  const game = competition && {
    date: competition.date,
    status: {
      name: competition.status.type.name,
      state: competition.status.type.state,
      shortDetail: competition.status.type.shortDetail,
    },
  };
  return { ...summary.boxScore, id: gameId, game };
}
