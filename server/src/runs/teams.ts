/** Our 30 team abbreviations (the same as the site's, src/data/nbateams). */
export const TEAMS = [
  "ATL", "BKN", "BOS", "CHA", "CHI", "CLE", "DAL", "DEN", "DET", "GSW", "HOU", "IND", "LAC", "LAL", "MEM",
  "MIA", "MIL", "MIN", "NOP", "NYK", "OKC", "ORL", "PHI", "PHX", "POR", "SAC", "SAS", "TOR", "UTA", "WAS",
] as const;

const TEAM_SET = new Set<string>(TEAMS);
export const isTeam = (abv: unknown): abv is string => typeof abv === "string" && TEAM_SET.has(abv);

// ESPN (scoreboard, box scores) spells seven teams differently from us.
const FROM_ESPN: Record<string, string> = { GS: "GSW", NO: "NOP", NY: "NYK", SA: "SAS", UTAH: "UTA", WSH: "WAS", PHO: "PHX" };

/** Our abbreviation for ESPN's ("GS" -> "GSW"). */
export const fromEspnAbv = (abv: string) => FROM_ESPN[abv.toUpperCase()] ?? abv.toUpperCase();
