// Shared by api/ratings.ts and api/player2k.ts. Files in api/ starting with "_"
// are not deployed as functions.
//
// nba2kapi.com's API lives on Convex; api.nba2kapi.com is its custom domain.
// In December 2026 that domain broke for everyone (Cloudflare error 1014,
// "CNAME Cross-User Banned") while the Convex address kept working. The site's
// own code names both, so try the domain first and fall back to Convex.
const BASES = ["https://api.nba2kapi.com", "https://canny-kingfisher-472.convex.site"];

/**
 * GET `path` from the 2K API with our key, from the first host that answers.
 * A host "answers" unless the request fails, or comes back 403 (the Cloudflare
 * block) or 5xx; its other answers (200, 404, 401...) are returned as they are.
 */
export async function fetch2k(path: string, key: string): Promise<Response> {
  let last: Response | undefined;
  let error: unknown;
  for (const base of BASES) {
    try {
      const res = await fetch(base + path, { headers: { "X-API-Key": key }, signal: AbortSignal.timeout(15_000) });
      if (res.status !== 403 && res.status < 500) return res;
      last = res;
    } catch (err) {
      error = err;
    }
  }
  if (last) return last;
  throw error;
}
