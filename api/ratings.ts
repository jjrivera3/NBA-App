// NBA 2K ratings for every current-roster player, from nba2kapi.com.
//
// GET /api/ratings -> Ratings[] (same shape as src/entities/Ratings.ts)
//
// The API key stays on the server (NBA2K_API_KEY; set it in Vercel ->
// Settings -> Environment Variables, and in .env for local dev; never with a
// VITE_ prefix). The whole dataset is one upstream request, and Vercel's CDN
// caches the response for 6 hours, so the free tier's 500 requests/hour is
// never a concern no matter how many people visit. 2K ratings change weekly.

const UPSTREAM = "https://api.nba2kapi.com/api/players/bulk?teamType=curr";

interface ApiPlayer {
  name: string;
  slug: string;
  team: string;
  overall: number;
  attributes: Record<string, number>;
}

// The app matches ratings to ESPN player names (loosely: case, accents,
// periods and Jr./II suffixes are ignored, see src/utils/ratingKey.ts). These
// players go by a different first name on ESPN. Found by comparing the API
// with every ESPN roster (Dec 2026); add to it if a rated player shows none.
const ESPN_NAMES: Record<string, string> = {
  "Alexandre Sarr": "Alex Sarr",
  "Carlton Carrington": "Bub Carrington",
  "Mohamed Bamba": "Mo Bamba",
  "Nicolas Claxton": "Nic Claxton",
  "Robert Dillingham": "Rob Dillingham",
  "Ron Holland": "Ronald Holland II",
  "Sviatoslav Mykhailiuk": "Svi Mykhailiuk",
};

/** Map an API player to the app's Ratings shape (three fields are named differently). */
function toRating(p: ApiPlayer) {
  const { drivingLayup, durability, ...attributes } = p.attributes ?? {};
  return {
    name: ESPN_NAMES[p.name] ?? p.name,
    slug: p.slug, // id for /api/player2k (badges, rating history)
    team: p.team,
    ...attributes,
    overallAttribute: p.overall,
    layup: drivingLayup,
    overallDurability: durability,
  };
}

// The parts of Vercel's response object this handler uses.
interface Res {
  status(code: number): Res;
  setHeader(name: string, value: string): unknown;
  json(body: unknown): void;
}

export default async function handler(_req: unknown, res: Res) {
  const key = process.env.NBA2K_API_KEY;
  if (!key) {
    res.status(500).json({ error: "Server misconfigured: NBA2K_API_KEY is not set" });
    return;
  }

  try {
    const upstream = await fetch(UPSTREAM, { headers: { "X-API-Key": key } });
    if (!upstream.ok) {
      res.status(502).json({ error: `2K API responded ${upstream.status}` });
      return;
    }
    const body = (await upstream.json()) as { data?: ApiPlayer[] };
    const ratings = (body.data ?? []).map(toRating);

    // Cache at Vercel's edge for 6h, then serve stale for up to a day while
    // refreshing in the background.
    res.setHeader("cache-control", "public, s-maxage=21600, stale-while-revalidate=86400");
    res.status(200).json(ratings);
  } catch {
    res.status(502).json({ error: "2K API request failed" });
  }
}
