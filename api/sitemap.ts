// /sitemap.xml: every page we want search engines to find (vercel.json
// rewrites it here). Player pages come from the same cached roster request
// the site already makes, so this costs no extra API calls beyond that cache.

import { getPlayers, ORIGIN, TEAMS } from "./_site.js";

interface Res {
  status(code: number): Res;
  setHeader(name: string, value: string): unknown;
  send(body: string): void;
}

const STATIC_PAGES = ["/", "/scoreboard", "/standings", "/2k-rankings", "/compare-players", "/compare-teams", "/about"];
const TEAM_PAGES = ["", "/schedule", "/team-stats", "/depth-chart"];

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export default async function handler(_req: unknown, res: Res) {
  const paths = [...STATIC_PAGES];
  for (const abbrev of Object.keys(TEAMS)) {
    for (const sub of TEAM_PAGES) paths.push(`/${abbrev.toLowerCase()}${sub}`);
  }
  const players = await getPlayers(8000);
  if (players) paths.push(...[...players.keys()].sort());

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    paths.map((p) => `  <url><loc>${escape(ORIGIN + encodeURI(p))}</loc></url>`).join("\n") +
    `\n</urlset>\n`;

  res.status(200);
  res.setHeader("content-type", "application/xml; charset=utf-8");
  // A day; just ten minutes if the player list couldn't be loaded this time.
  res.setHeader("cache-control", `public, max-age=0, s-maxage=${players ? 86400 : 600}`);
  res.send(body);
}
