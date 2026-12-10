// Turns box scores into each picked player's stat line.
import { ZERO, type LineupSpot, type PlayerLine, type StatLine } from "./rules.js";
import { fromEspnAbv } from "./teams.js";

/** What the box-score topic pushes (server/src/live/rapidapi.ts fetchBoxScore). */
export interface BoxData {
  players?: {
    team?: { abbreviation?: string };
    statistics?: { keys?: string[]; athletes?: { athlete?: { id?: string; displayName?: string }; stats?: string[] }[] }[];
  }[];
  game?: { status?: { state?: string; shortDetail?: string } };
}

/** One run's games: set when it locks. */
export interface RunGame {
  id: string;
  start: string;
  teams: string[];
}

/** Loose name match (same as the site's ratingKey): case, accents, periods, suffixes ignored. */
export const nameKey = (name: string | undefined) =>
  (name ?? "")
    .normalize("NFD")
    .toLowerCase()
    .replace(/[̀-ͯ]/g, "")
    .replace(/[.'’]/g, "")
    .replace(/-/g, " ")
    .replace(/\b(jr|sr|ii|iii|iv)\b/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");

const n = (v: string | undefined) => Number(v) || 0;
const pair = (v: string | undefined) => (v ?? "").split("-").map(n);

function statLine(keys: string[], stats: string[]): StatLine {
  const at = (k: string) => stats[keys.indexOf(k)];
  const [fgm, fga] = pair(at("fieldGoalsMade-fieldGoalsAttempted"));
  const [fg3m] = pair(at("threePointFieldGoalsMade-threePointFieldGoalsAttempted"));
  return { pts: n(at("points")), reb: n(at("rebounds")), ast: n(at("assists")), stl: n(at("steals")), blk: n(at("blocks")), fg3m, fgm, fga, tov: n(at("turnovers")) };
}

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }) + " ET";

/**
 * Each player's line from his team's game. A player is matched by name on the
 * team he was picked from, so a wrong id or team just scores nothing.
 */
export function linesFor(lineup: LineupSpot[], games: RunGame[], boxes: Map<string, BoxData>): PlayerLine[] {
  return lineup.map(({ player }) => {
    const game = games.find((g) => g.teams.includes(player.team));
    if (!game) return { key: player.key, line: ZERO, status: "No game" };
    const box = boxes.get(game.id);
    if (!box) return { key: player.key, line: ZERO, status: Date.parse(game.start) > Date.now() ? time(game.start) : "Starting" };
    const status = box.game?.status?.shortDetail ?? "";
    const want = nameKey(player.name);
    for (const team of box.players ?? []) {
      if (fromEspnAbv(team.team?.abbreviation ?? "") !== player.team) continue;
      for (const group of team.statistics ?? []) {
        const a = group.athletes?.find((x) => nameKey(x.athlete?.displayName) === want);
        if (a) return { key: player.key, line: a.stats?.length ? statLine(group.keys ?? [], a.stats) : ZERO, status };
      }
    }
    return { key: player.key, line: ZERO, status: status ? `${status} · DNP` : "DNP" };
  });
}

/** Every game has a final box score. */
export const allFinal = (games: RunGame[], boxes: Map<string, BoxData>) => games.every((g) => boxes.get(g.id)?.game?.status?.state === "post");
