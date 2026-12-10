// Shared by api/page.ts (each page's HTML with its own title, description and
// link-preview tags) and api/sitemap.ts. Files in api/ starting with "_" are
// not deployed as functions.
//
// Nothing here calls RapidAPI directly. Player names come from the same
// getNBATeams request the site makes, fetched through our own proxy URL, so
// it is served from Vercel's shared cache like any visitor's request.

export const SITE = "Heat Check Hub";
export const ORIGIN = "https://www.heatcheckhub.com";
export const SITE_DESCRIPTION =
  "Live NBA scores, standings, player stats and NBA 2K ratings, plus side-by-side player and team comparisons.";
export const DEFAULT_IMAGE = `${ORIGIN}/og-image.jpg`;

/** Our abbreviation → team name. Same as src/data/nbateams.ts (which can't be imported here: it imports an image). */
export const TEAMS: Record<string, string> = {
  ATL: "Atlanta Hawks", BOS: "Boston Celtics", BKN: "Brooklyn Nets", CHA: "Charlotte Hornets",
  CHI: "Chicago Bulls", CLE: "Cleveland Cavaliers", DAL: "Dallas Mavericks", DEN: "Denver Nuggets",
  DET: "Detroit Pistons", GSW: "Golden State Warriors", HOU: "Houston Rockets", IND: "Indiana Pacers",
  LAC: "LA Clippers", LAL: "Los Angeles Lakers", MEM: "Memphis Grizzlies", MIA: "Miami Heat",
  MIL: "Milwaukee Bucks", MIN: "Minnesota Timberwolves", NOP: "New Orleans Pelicans", NYK: "New York Knicks",
  OKC: "Oklahoma City Thunder", ORL: "Orlando Magic", PHI: "Philadelphia 76ers", PHX: "Phoenix Suns",
  POR: "Portland Trail Blazers", SAC: "Sacramento Kings", SAS: "San Antonio Spurs", TOR: "Toronto Raptors",
  UTA: "Utah Jazz", WAS: "Washington Wizards",
};

// Same spellings as src/utils/teams.ts and src/utils/teamLogo.ts.
const TANK01_TO_ABBREV: Record<string, string> = { GS: "GSW", NO: "NOP", NY: "NYK", SA: "SAS", PHO: "PHX" };
const ESPN_CODE: Record<string, string> = { GSW: "gs", NOP: "no", NYK: "ny", SAS: "sa", UTA: "utah", WAS: "wsh" };

const fromTank01Abv = (abv: string) => TANK01_TO_ABBREV[abv.toUpperCase()] ?? abv.toUpperCase();
export const teamLogoImage = (abbrev: string) =>
  `https://a.espncdn.com/i/teamlogos/nba/500/${ESPN_CODE[abbrev] ?? abbrev.toLowerCase()}.png`;

/** The player page URL path, as src/utils/players.ts builds it. */
export const playerPath = (team: string, espnName: string) =>
  `/${fromTank01Abv(team).toLowerCase()}/${espnName.toLowerCase().replace(/\s+/g, "-")}`;

export interface SitePlayer {
  name: string;
  team: string; // our abbreviation
  path: string;
  image?: string;
}

// ---------------------------------------------------------------- players

const ROSTERS_PATH = "/api/rapidapi/getNBATeams?rosters=true&statsToGet=averages&teamStats=true";
const ROSTERS_TTL_MS = 30 * 60 * 1000;
let rosters: { at: number; players: Map<string, SitePlayer> } | null = null;

interface RosterPlayer {
  espnName?: string;
  team?: string;
  espnHeadshot?: string;
}

/**
 * Every rostered player, keyed by page path. Fetched through our own proxy
 * (Vercel caches that response for 30 minutes, shared with every visitor)
 * and kept in memory as long. Null if it can't be had within the time limit.
 */
export async function getPlayers(timeoutMs = 2500): Promise<Map<string, SitePlayer> | null> {
  if (rosters && Date.now() - rosters.at < ROSTERS_TTL_MS) return rosters.players;
  try {
    const res = await fetch(ORIGIN + ROSTERS_PATH, {
      headers: { "x-rapidapi-host": "tank01-fantasy-stats.p.rapidapi.com" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return rosters?.players ?? null;
    const teams = ((await res.json()) as { body?: { Roster?: Record<string, RosterPlayer> }[] }).body ?? [];
    const players = new Map<string, SitePlayer>();
    for (const t of teams) {
      for (const p of Object.values(t.Roster ?? {})) {
        if (!p.espnName || !p.team) continue;
        const path = playerPath(p.team, p.espnName);
        players.set(path, { name: p.espnName, team: fromTank01Abv(p.team), path, image: p.espnHeadshot });
      }
    }
    if (players.size === 0) return rosters?.players ?? null;
    rosters = { at: Date.now(), players };
    return players;
  } catch {
    return rosters?.players ?? null; // timeout or network: use what we had
  }
}

// ---------------------------------------------------------------- page meta

export interface PageMeta {
  title: string; // without the " | Heat Check Hub" suffix; "" for the home page
  description: string;
  image: string;
  /** Square images (logos, headshots) get the small card; the site image the large one. */
  largeImage: boolean;
  /** Path without query; null for a page that isn't one (404). */
  canonical: string | null;
  status: 200 | 404;
}

const page = (title: string, description: string, canonical: string): PageMeta => ({
  title, description, image: DEFAULT_IMAGE, largeImage: true, canonical, status: 200,
});

const NOT_FOUND: PageMeta = {
  title: "Page not found", description: SITE_DESCRIPTION, image: DEFAULT_IMAGE, largeImage: true, canonical: null, status: 404,
};

const STATIC: Record<string, [string, string]> = {
  "": ["", SITE_DESCRIPTION],
  scoreboard: ["NBA Scores", "NBA scores for every game, live and final, with box scores, game flow and shot charts."],
  standings: ["NBA Standings", "NBA standings for the Eastern and Western Conference: records, win percentage, games back and streaks."],
  "compare-players": ["Compare Players", "Compare two NBA players side by side: season averages, shooting and NBA 2K ratings."],
  "compare-teams": ["Compare Teams", "Compare two NBA teams side by side: team stats, recent form, head-to-head games and NBA 2K roster ratings."],
  "2k-rankings": ["NBA 2K Rankings", "Every NBA player's NBA 2K ratings, ranked by overall or by shooting, inside scoring, playmaking, defense, athleticism and rebounding."],
  about: ["About", "What Heat Check Hub is: NBA scores, stats, standings and NBA 2K ratings in one place."],
  privacypolicy: ["Privacy Policy", "What Heat Check Hub collects, why, and the choices you have."],
};

const TEAM_PAGES: Record<string, (name: string) => [string, string]> = {
  "": (n) => [`${n} Roster`, `${n} roster with player stats, NBA 2K ratings, injuries and upcoming games.`],
  schedule: (n) => [`${n} Schedule`, `${n} schedule: results, scores and upcoming games.`],
  "team-stats": (n) => [`${n} Team Stats`, `${n} team stats, league ranks and player stats for the season.`],
  "depth-chart": (n) => [`${n} Depth Chart`, `${n} depth chart: starters and bench at every position.`],
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "stephen-curry" → "Stephen Curry", for a player not on a current roster. */
const nameFromSlug = (slug: string) =>
  slug.split("-").filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

/**
 * Title, description, image and status for a URL path, matching the app's
 * routes (src/routes.tsx) and the titles the pages set (usePageMeta).
 */
export async function metaFor(pathname: string): Promise<PageMeta> {
  const decode = (p: string) => {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  };
  const parts = pathname.split("/").filter(Boolean).map((p) => decode(p).toLowerCase());
  const [first = "", second, ...rest] = parts;
  const canonical = "/" + parts.join("/"); // the app's links are all lowercase

  if (parts.length <= 1 && first in STATIC) return page(...STATIC[first], canonical);

  if (first === "scoreboard" && parts.length === 2) {
    const m = /^(\d{2})-(\d{2})-(\d{2})$/.exec(second ?? "");
    const month = m ? MONTHS[Number(m[1]) - 1] : undefined;
    if (!m || !month || Number(m[2]) < 1 || Number(m[2]) > 31) return NOT_FOUND;
    const date = `${month} ${Number(m[2])}, 20${m[3]}`;
    return page(`NBA Scores for ${date}`, `NBA scores for ${date}, with box scores, game flow and shot charts.`, canonical);
  }

  // Run It is in preview: served, but kept out of search (no canonical = noindex).
  if (first === "run-it" && parts.length <= 2) {
    // A challenge link (/run-it/<id>) previews as an invitation in Messages, WhatsApp...
    const challenge = parts.length === 2 && second !== "new";
    return {
      ...(challenge
        ? page("You've been challenged on Run It", "Your friend built a five under the 2K cap. Build yours and see who wins tonight, scored live from the NBA games.", canonical)
        : page("Run It", "Build a five under the 2K cap and run it against a friend's five, scored live from tonight's NBA games.", canonical)),
      canonical: null,
    };
  }

  if (first === "boxscore" && parts.length === 2) {
    return /^\d+$/.test(second ?? "")
      ? page("NBA Box Score", "Box score, team stats, game flow and shot chart for this NBA game.", canonical)
      : NOT_FOUND;
  }

  const abbrev = first.toUpperCase();
  const teamName = TEAMS[abbrev];
  if (!teamName || rest.length > 0) return NOT_FOUND;

  const teamPage = TEAM_PAGES[second ?? ""];
  if (teamPage) {
    return { ...page(...teamPage(teamName), canonical), image: teamLogoImage(abbrev), largeImage: false };
  }

  // /:team/:player. A player we can't find (traded, waived, or the roster
  // couldn't be loaded) still gets a page: the app looks players up by name.
  const players = await getPlayers();
  const player = players?.get(canonical);
  const name = player?.name ?? nameFromSlug(parts[1]);
  return {
    ...page(`${name} stats & 2K ratings`, `${name} season and career stats, game log and NBA 2K ratings.`, canonical),
    image: player?.image ?? DEFAULT_IMAGE,
    largeImage: !player?.image,
  };
}
