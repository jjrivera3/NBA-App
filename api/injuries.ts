// The league's injury report, from ESPN's public site API.
//
// GET /api/injuries -> { id, out, note?, returns? }[] (id: ESPN player id;
// out: false means day-to-day, a game-time decision; returns: YYYYMMDD)
//
// ESPN's feed is updated within minutes (late scratches included), unlike the
// roster data's injury field, but browsers can't read it from our site (no
// CORS header), so it's fetched here. Vercel's CDN keeps a copy for 2 minutes.

const UPSTREAM = "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/injuries";

interface Feed {
  injuries?: {
    injuries?: {
      status?: string; // "Out", "Day-To-Day", "Suspension"
      shortComment?: string;
      athlete?: { links?: { href?: string }[] };
      details?: { returnDate?: string; fantasyStatus?: { abbreviation?: string } };
    }[];
  }[];
}

/** The injury report, slimmed to what the site shows. */
export function slimInjuries(feed: Feed) {
  const out: { id: string; out: boolean; note?: string; returns?: string }[] = [];
  for (const team of feed.injuries ?? [])
    for (const i of team.injuries ?? []) {
      // "https://www.espn.com/nba/player/_/id/4397020/luguentz-dort"
      const id = i.athlete?.links?.[0]?.href?.match(/\/id\/(\d+)/)?.[1];
      if (!id || !i.status) continue;
      const dtd = /day/i.test(i.status) || i.details?.fantasyStatus?.abbreviation === "GTD";
      out.push({ id, out: !dtd, note: i.shortComment || undefined, returns: i.details?.returnDate?.replace(/-/g, "") || undefined });
    }
  return out;
}

// The parts of Vercel's response object this handler uses.
interface Res {
  status(code: number): Res;
  json(body: unknown): unknown;
  setHeader(name: string, value: string): unknown;
}

export default async function handler(_req: unknown, res: Res) {
  try {
    const upstream = await fetch(UPSTREAM);
    if (!upstream.ok) {
      res.status(502).json({ error: `ESPN responded ${upstream.status}` });
      return;
    }
    const list = slimInjuries((await upstream.json()) as Feed);
    res.setHeader("cache-control", "public, s-maxage=120, stale-while-revalidate=600");
    res.status(200).json(list);
  } catch {
    res.status(502).json({ error: "Injury report request failed" });
  }
}
