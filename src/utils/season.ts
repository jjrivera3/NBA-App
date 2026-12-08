// The NBA season that's current (or just finished) on a given date. Seasons
// tip off in October; from September on we treat the new season as current.

/** Ending year of the current season, e.g. 2027 for 2026-27. APIs use this as "season". */
export const currentSeasonYear = (date = new Date()) =>
  date.getMonth() >= 8 ? date.getFullYear() + 1 : date.getFullYear();

/** "2026-27" (short) or "2026-2027" (long). */
export const seasonLabel = (endYear = currentSeasonYear(), long = false) =>
  `${endYear - 1}-${long ? endYear : String(endYear).slice(2)}`;
