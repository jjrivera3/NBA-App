// Turns box scores into each picked player's stat line.
import { ZERO, type GameScore, type LineupSpot, type PlayerLine, type StatLine } from "./rules.js";
import { fromEspnAbv } from "./teams.js";

/** What the box-score topic pushes (server/src/live/rapidapi.ts fetchBoxScore). */
export interface BoxData {
  players?: {
    team?: { abbreviation?: string };
    statistics?: { keys?: string[]; athletes?: { athlete?: { id?: string; displayName?: string }; stats?: string[]; active?: boolean }[] }[];
  }[];
  game?: {
    status?: { state?: string; shortDetail?: string };
    competitors?: { homeAway?: string; abbreviation?: string; score?: string | number }[];
  };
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

/** His team's score in this game, from his side; none before tip-off. */
export function scoreFor(team: string, box: BoxData): GameScore | undefined {
  if (!box.game?.status?.state || box.game.status.state === "pre") return undefined;
  const teams = box.game.competitors ?? [];
  const us = teams.find((c) => fromEspnAbv(c.abbreviation ?? "") === team);
  const them = teams.find((c) => c !== us);
  if (!us || !them) return undefined;
  return { us: Number(us.score) || 0, them: Number(them.score) || 0, opp: fromEspnAbv(them.abbreviation ?? ""), home: us.homeAway === "home" };
}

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
    const score = scoreFor(player.team, box);
    const want = nameKey(player.name);
    for (const team of box.players ?? []) {
      if (fromEspnAbv(team.team?.abbreviation ?? "") !== player.team) continue;
      for (const group of team.statistics ?? []) {
        const a = group.athletes?.find((x) => nameKey(x.athlete?.displayName) === want);
        if (!a) continue;
        const onCourt = a.active === true && box.game?.status?.state === "in";
        return { key: player.key, line: a.stats?.length ? statLine(group.keys ?? [], a.stats) : ZERO, status, score, ...(onCourt ? { onCourt } : {}) };
      }
    }
    return { key: player.key, line: ZERO, status: status ? `${status} · DNP` : "DNP", score };
  });
}

/** Every game has a final box score. */
export const allFinal = (games: RunGame[], boxes: Map<string, BoxData>) => games.every((g) => boxes.get(g.id)?.game?.status?.state === "post");
