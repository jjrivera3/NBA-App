// Serverless proxy for RapidAPI.
//
// The browser never sees the RapidAPI key. It calls /api/rapidapi/<path...>
// with an `x-rapidapi-host` header naming which upstream it wants. A rewrite in
// vercel.json maps that (any depth) to this function as /api/proxy?path=<path...>,
// and here we inject the secret key (RAPIDAPI_KEY) and forward the request.
//
// Set RAPIDAPI_KEY in Vercel: Project Settings -> Environment Variables.
// Do NOT prefix it with VITE_ — that would bundle it back into the client.

// Only these upstreams may be proxied, so this can't be used as an open relay.
const ALLOWED_HOSTS = new Set([
  "api-basketball-nba.p.rapidapi.com",
  "basketball-head.p.rapidapi.com",
  "tank01-fantasy-stats.p.rapidapi.com",
]);

// The parts of Vercel's request/response objects this handler uses.
interface Req {
  headers: Record<string, string | string[] | undefined>;
  method?: string;
  url?: string;
}
interface Res {
  status(code: number): Res;
  setHeader(name: string, value: string): unknown;
  json(body: unknown): void;
  send(body: string): void;
}

export default async function handler(req: Req, res: Res) {
  // The site only reads; anything else would just spend the key's quota.
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("allow", "GET, HEAD");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const host = req.headers["x-rapidapi-host"];

  if (typeof host !== "string" || !ALLOWED_HOSTS.has(host)) {
    res.status(400).json({ error: "Invalid or missing x-rapidapi-host header" });
    return;
  }

  const key = process.env.RAPIDAPI_KEY;
  if (!key) {
    res.status(500).json({ error: "Server misconfigured: RAPIDAPI_KEY is not set" });
    return;
  }

  // The upstream path arrives in the `path` query param (from the vercel.json
  // rewrite); every other query param is the real upstream query string.
  const parsed = new URL(req.url ?? "/", "http://internal");
  let path = parsed.searchParams.getAll("path").join("/");
  parsed.searchParams.delete("path");

  // Fallback for any direct hit that still carries the path in the URL.
  if (!path) {
    path = parsed.pathname.replace(/^\/api\/(rapidapi|proxy)\/?/, "");
  }

  const qs = parsed.searchParams.toString();
  const upstreamUrl = `https://${host}/${path}${qs ? "?" + qs : ""}`;

  const callUpstream = async () => {
    const upstream = await fetch(upstreamUrl, {
      method: req.method,
      headers: {
        "x-rapidapi-key": key,
        "x-rapidapi-host": host,
      },
    });
    return { upstream, body: await upstream.text() };
  };

  try {
    let { upstream, body } = await callUpstream();

    // The provider answers "202, empty body" when data isn't ready yet (e.g. a
    // box score before tip-off); RapidAPI's gateway reports that as a 500.
    // Retry once in case it's just being prepared, then say "not ready".
    if (isNotReady(upstream.status, body)) {
      await new Promise((r) => setTimeout(r, 1500));
      ({ upstream, body } = await callUpstream());
      if (isNotReady(upstream.status, body)) {
        res.setHeader("retry-after", "30");
        res.setHeader("cache-control", "no-store");
        res.status(503).json({ error: "not_ready", message: "Data isn't available yet" });
        return;
      }
    }

    res.status(upstream.status);
    res.setHeader(
      "content-type",
      upstream.headers.get("content-type") || "application/json"
    );
    // Let Vercel's edge cache successful responses so repeat requests (from
    // any visitor) don't hit RapidAPI. Browsers always revalidate (max-age=0);
    // React Query handles freshness on the client.
    const ttl = upstream.ok ? cacheSeconds(path, parsed.searchParams, body) : 0;
    res.setHeader(
      "cache-control",
      ttl > 0
        ? `public, max-age=0, s-maxage=${ttl}, stale-while-revalidate=${ttl}`
        : "no-store"
    );
    res.setHeader("vary", "x-rapidapi-host");
    forwardQuotaHeaders(upstream, res);
    res.send(body);
  } catch {
    res.setHeader("cache-control", "no-store");
    res.status(502).json({ error: "Upstream request failed" });
  }
}

// RapidAPI's daily quota, passed on so it can be read in the browser's Network
// tab (usage numbers only, never the key). x-quota-resets-at turns "seconds
// until reset" into a UTC time, so it stays right when Vercel serves a cached
// copy of this response later.
const QUOTA_HEADERS = [
  "x-ratelimit-requests-limit",
  "x-ratelimit-requests-remaining",
  "x-ratelimit-requests-reset",
];

function forwardQuotaHeaders(upstream: Response, res: Res) {
  for (const name of QUOTA_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) res.setHeader(name, value);
  }
  const resetIn = Number(upstream.headers.get("x-ratelimit-requests-reset"));
  if (resetIn > 0) {
    res.setHeader("x-quota-resets-at", new Date(Date.now() + resetIn * 1000).toISOString());
  }
}

function isNotReady(status: number, body: string) {
  return (status === 202 && body.trim() === "") || (status >= 500 && body.includes("empty 202"));
}

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const LIVE = 15; // seconds: scoreboards / box scores of games in progress

/**
 * How long Vercel's edge may serve a cached copy of this response, based on
 * how quickly the data changes. 0 = don't cache.
 */
export function cacheSeconds(path: string, params: URLSearchParams, body: string): number {
  const endpoint = path.split("/")[0];

  switch (endpoint) {
    case "nbascoreboard": {
      // A day more than ~2 days old can't change; today/yesterday may be live.
      const y = Number(params.get("year"));
      const m = Number(params.get("month"));
      const d = Number(params.get("day"));
      if (!y || !m || !d) return 5 * MINUTE;
      const ageMs = Date.now() - Date.UTC(y, m - 1, d);
      return ageMs > 2 * DAY * 1000 ? DAY : LIVE;
    }
    case "nbasummary": {
      // Box score: finished games never change; live ones change constantly.
      try {
        const status = JSON.parse(body)?.header?.competitions?.[0]?.status?.type;
        if (status?.completed) return DAY;
        if (status?.state === "pre") return 5 * MINUTE;
      } catch {
        /* fall through */
      }
      return LIVE;
    }
    case "v2": {
      // v2 game data (win probability, shot chart, flow) says how long it
      // stays valid: about a minute while live, a day once the game is final.
      try {
        const ttl = Number(JSON.parse(body)?.meta?.cacheTtlSeconds);
        if (ttl > 0) return Math.min(Math.max(ttl, LIVE), DAY);
      } catch {
        /* fall through */
      }
      return LIVE;
    }
    case "nba-news":
      return 30 * MINUTE;
    case "nba-schedule-team":
    case "getNBATeamSchedule":
      return 15 * MINUTE; // includes recent results
    case "getNBATeams": // standings, records, rosters, team stats
      return 30 * MINUTE;
    case "getNBATeamRoster":
      return HOUR;
    case "getNBAPlayerInfo":
      return 6 * HOUR;
    case "getNBAGamesForPlayer": // a player's game log; changes after each game
      return 15 * MINUTE;
    case "players": // career / season stats (basketball-head)
      return 6 * HOUR;
    default:
      return 5 * MINUTE;
  }
}
