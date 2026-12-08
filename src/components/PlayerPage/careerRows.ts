import { Stat } from "../../entities/Stats";

export interface Season {
  season: string; // "2015-16"
  team: string;
  gp: number;
  mins: string;
  pts: number;
  reb: string;
  ast: string;
  fg: string;
  tp: string;
  ft: string;
  /** A per-team line inside a traded season (the TOT line carries the season). */
  partial: boolean;
}

const short = (s: string) => (/^\d{4}-\d{4}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(7)}` : s);
const fixed = (v: unknown, d = 1) => (v === undefined || v === null || v === "" ? "—" : Number(v).toFixed(d));
// The feed already writes percentages as ".462".
const three = (v: unknown) => (v === undefined || v === null || v === "" ? "—" : String(v));

/** basketball-head per-game rows → seasons (oldest first) and the career line. */
export const careerRows = (stats: Stat[]) => {
  const rows = stats.filter((s) => /^\d{4}-\d{4}$/.test(String(s.season)));
  const traded = new Set(rows.filter((s) => s.team === "TOT").map((s) => s.season));
  const seasons: Season[] = rows.map((s) => ({
    season: short(String(s.season)),
    team: s.team,
    gp: Number(s.gamesPlayed) || 0,
    mins: fixed(s.minutesPerGame),
    pts: Number(s.pointsPerGame) || 0,
    reb: fixed(s.totalReboundsPerGame),
    ast: fixed(s.assistsPerGame),
    fg: three(s.fieldGoalPercentage),
    tp: three(s.threePointFieldGoalPercentage),
    ft: three(s.freeThrowPercentage),
    partial: traded.has(s.season) && s.team !== "TOT",
  }));
  const career = stats.find((s) => String(s.season) === "Career");
  // Best season: most points per game with at least 20 games.
  const full = seasons.filter((s) => !s.partial);
  const eligible = full.filter((s) => s.gp >= 20);
  const best = (eligible.length ? eligible : full).reduce<Season | null>((b, s) => (!b || s.pts > b.pts ? s : b), null);
  return { seasons, full, career, best };
};
