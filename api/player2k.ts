// One player's NBA 2K profile from nba2kapi.com: archetype, wingspan, badges,
// rating history across 2K editions, and this season's rating movement.
//
// GET /api/player2k?slug=stephen-curry   (slug comes from /api/ratings)
//
// Server-side key (NBA2K_API_KEY), cached at Vercel's edge for 6 hours, so
// each player costs at most one upstream request per 6 hours.

interface Req {
  url?: string;
}
interface Res {
  status(code: number): Res;
  setHeader(name: string, value: string): unknown;
  json(body: unknown): void;
}

interface Badge {
  name: string;
  category: string;
  tier: string;
  description: string;
  imageUrl: string;
}

interface ApiDetail {
  slug: string;
  overall: number;
  archetype?: string;
  wingspan?: string;
  ratingHistory?: { gameVersion: string; overall: number; delta: number | null }[];
  seasonMovement?: { label: string; overall: number }[];
  badges?: {
    legendary?: number;
    hallOfFame?: number;
    gold?: number;
    silver?: number;
    bronze?: number;
    list?: Badge[];
  };
}

export default async function handler(req: Req, res: Res) {
  const slug = new URL(req.url ?? "/", "http://internal").searchParams.get("slug") ?? "";
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) {
    res.status(400).json({ error: "Invalid or missing slug" });
    return;
  }

  const key = process.env.NBA2K_API_KEY;
  if (!key) {
    res.status(500).json({ error: "Server misconfigured: NBA2K_API_KEY is not set" });
    return;
  }

  try {
    const upstream = await fetch(
      `https://api.nba2kapi.com/api/players/slug/${slug}?teamType=curr`,
      { headers: { "X-API-Key": key } }
    );
    if (upstream.status === 404) {
      res.setHeader("cache-control", "public, max-age=0, s-maxage=3600");
      res.status(404).json({ error: "Player not found" });
      return;
    }
    if (!upstream.ok) {
      res.setHeader("cache-control", "no-store");
      res.status(502).json({ error: `2K API responded ${upstream.status}` });
      return;
    }

    const body = (await upstream.json()) as { data?: ApiDetail | ApiDetail[] };
    // A slug shared by several rosters comes back as an array; take the first.
    const p = Array.isArray(body.data) ? body.data[0] : body.data;
    if (!p) {
      res.setHeader("cache-control", "no-store");
      res.status(404).json({ error: "Player not found" });
      return;
    }
    const badges = p.badges ?? {};

    res.setHeader(
      "cache-control",
      "public, max-age=0, s-maxage=21600, stale-while-revalidate=86400"
    );
    res.status(200).json({
      slug: p.slug,
      archetype: p.archetype ?? null,
      wingspan: p.wingspan ?? null,
      overall: p.overall,
      // Newest edition first, e.g. [{ gameVersion: "2K27", overall: 95, delta: 1 }]
      ratingHistory: p.ratingHistory ?? [],
      // This season, e.g. [{ label: "NBA 2K27 Launch Rating", overall: 93 }, ...]
      seasonMovement: p.seasonMovement ?? [],
      badgeCounts: {
        legendary: badges.legendary ?? 0,
        hallOfFame: badges.hallOfFame ?? 0,
        gold: badges.gold ?? 0,
        silver: badges.silver ?? 0,
        bronze: badges.bronze ?? 0,
      },
      badges: (badges.list ?? []).map((b) => ({
        name: b.name,
        category: b.category,
        tier: b.tier,
        description: b.description,
        imageUrl: b.imageUrl,
      })),
    });
  } catch {
    res.setHeader("cache-control", "no-store");
    res.status(502).json({ error: "2K API request failed" });
  }
}
