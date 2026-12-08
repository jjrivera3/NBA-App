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

export default async function handler(req: any, res: any) {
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
  const parsed = new URL(req.url, "http://internal");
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
        res.status(503).json({ error: "not_ready", message: "Data isn't available yet" });
        return;
      }
    }

    res.status(upstream.status);
    res.setHeader(
      "content-type",
      upstream.headers.get("content-type") || "application/json"
    );
    res.send(body);
  } catch (err) {
    res.status(502).json({ error: "Upstream request failed" });
  }
}

function isNotReady(status: number, body: string) {
  return (status === 202 && body.trim() === "") || (status >= 500 && body.includes("empty 202"));
}
