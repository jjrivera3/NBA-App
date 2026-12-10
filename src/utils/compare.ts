import Player from "../entities/Player";
import Ratings from "../entities/Ratings";

/**
 * Colors for the left and right side: blue and pink, far apart in hue (blue and purple
 * blurred together, above all for red-green color blindness). Not orange (the site's
 * accent), green/red (good/bad) or yellow/teal (the 2K rating tiers).
 */
export const SIDE_COLORS = ["#6ea8ff", "#f472b6"] as const;

/** The same two colors, quieter, for the side that's behind: solid, so they stay distinct on the dark bar track. */
export const SIDE_TRAILING = ["#46669a", "#9a4f75"] as const;

/** A side's bar color: the player's color, or its quieter shade when trailing. */
export const sideColor = (side: 0 | 1, ahead: boolean) => (ahead ? SIDE_COLORS[side] : SIDE_TRAILING[side]);

export const STAT_ROWS: { key: keyof Player["stats"]; label: string; short: string; lowerIsBetter?: boolean }[] = [
  { key: "pts", label: "Points", short: "PTS" },
  { key: "reb", label: "Rebounds", short: "REB" },
  { key: "ast", label: "Assists", short: "AST" },
  { key: "stl", label: "Steals", short: "STL" },
  { key: "blk", label: "Blocks", short: "BLK" },
  { key: "TOV", label: "Turnovers", short: "TOV", lowerIsBetter: true },
  { key: "fgp", label: "FG%", short: "FG%" },
  { key: "tptfgp", label: "3P%", short: "3P%" },
  { key: "ftp", label: "FT%", short: "FT%" },
  { key: "mins", label: "Minutes", short: "MIN" },
];

type RatingKey = Exclude<keyof Ratings, "name" | "slug" | "team" | "overallAttribute">;

export const RATING_GROUPS: Record<string, [RatingKey, string][]> = {
  Shooting: [["closeShot", "Close Shot"], ["midRangeShot", "Mid-Range"], ["threePointShot", "Three-Point"], ["freeThrow", "Free Throw"], ["shotIQ", "Shot IQ"], ["offensiveConsistency", "Off. Consistency"]],
  Inside: [["layup", "Layup"], ["drivingDunk", "Driving Dunk"], ["standingDunk", "Standing Dunk"], ["postHook", "Post Hook"], ["postFade", "Post Fade"], ["postControl", "Post Control"], ["drawFoul", "Draw Foul"], ["hands", "Hands"]],
  Playmaking: [["passAccuracy", "Pass Accuracy"], ["ballHandle", "Ball Handle"], ["speedWithBall", "Speed w/ Ball"], ["passIQ", "Pass IQ"], ["passVision", "Pass Vision"]],
  Defense: [["interiorDefense", "Interior D"], ["perimeterDefense", "Perimeter D"], ["steal", "Steal"], ["block", "Block"], ["helpDefenseIQ", "Help D IQ"], ["passPerception", "Pass Perception"], ["defensiveConsistency", "Def. Consistency"]],
  Athleticism: [["speed", "Speed"], ["agility", "Agility"], ["strength", "Strength"], ["vertical", "Vertical"], ["stamina", "Stamina"], ["hustle", "Hustle"], ["overallDurability", "Durability"]],
  Rebounding: [["offensiveRebound", "Off. Rebound"], ["defensiveRebound", "Def. Rebound"]],
};
export const GROUP_NAMES = Object.keys(RATING_GROUPS);

export const groupAverage = (r: Ratings, group: string) => {
  const keys = RATING_GROUPS[group];
  return Math.round(keys.reduce((sum, [k]) => sum + (Number(r[k]) || 0), 0) / keys.length);
};

/** A stat as a number, or null when the player has none. */
export const statValue = (p: Player, key: keyof Player["stats"]) => {
  const v = p.stats?.[key];
  const n = v === null || v === undefined || v === "" ? NaN : Number(v);
  return Number.isFinite(n) ? n : null;
};

/** -1 left leads, 1 right leads, 0 tie or not comparable. */
export const leader = (l: number | null, r: number | null, lowerIsBetter = false) => {
  if (l === null || r === null || l === r) return 0;
  return (l > r) !== lowerIsBetter ? -1 : 1;
};

/** How many stats and 2K ratings each side leads. */
export const edges = (a: Player, b: Player) => {
  const count = { stats: [0, 0], ratings: [0, 0] };
  for (const s of STAT_ROWS) {
    const w = leader(statValue(a, s.key), statValue(b, s.key), s.lowerIsBetter);
    if (w) count.stats[w < 0 ? 0 : 1]++;
  }
  if (a.rating && b.rating) {
    for (const [k] of Object.values(RATING_GROUPS).flat()) {
      const w = leader(Number(a.rating[k]), Number(b.rating[k]));
      if (w) count.ratings[w < 0 ? 0 : 1]++;
    }
  }
  return count;
};

/** tank01 bDay "3/14/1988" → age today. */
export const ageFrom = (bDay: unknown) => {
  const m = String(bDay ?? "").match(/^(\d+)\/(\d+)\/(\d{4})$/);
  if (!m) return null;
  const now = new Date();
  const [mo, d, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  return now.getFullYear() - y - (now.getMonth() + 1 < mo || (now.getMonth() + 1 === mo && now.getDate() < d) ? 1 : 0);
};
