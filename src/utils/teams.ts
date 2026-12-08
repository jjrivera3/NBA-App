import nbaTeams from "../data/nbateams";

export const teamsByAbv = new Map(nbaTeams.map((t) => [t.info.abbrev, t]));

/** First path segment of every team page (/gsw, /gsw/schedule, …). */
export const teamSlugs = new Set(nbaTeams.map((t) => t.info.abbrev.toLowerCase()));

/** "Portland Trail Blazers" → "Trail Blazers", "Miami Heat" → "Heat". */
export const nickname = (name: string) =>
  name.endsWith("Trail Blazers") ? "Trail Blazers" : name.split(" ").pop() ?? name;

// tank01 spells five teams differently from our team data.
const TANK01_TO_ABBREV: Record<string, string> = { GS: "GSW", NO: "NOP", NY: "NYK", SA: "SAS", PHO: "PHX" };

/** Our abbreviation for tank01's ("GS" → "GSW"). */
export const fromTank01Abv = (abv: string) => TANK01_TO_ABBREV[abv.toUpperCase()] ?? abv.toUpperCase();

/** Team page path for any feed's abbreviation ("GS" → "/gsw"). */
export const teamPath = (abv: string) => `/${fromTank01Abv(abv).toLowerCase()}`;

// Our abbreviation → tank01's spelling (the inverse of TANK01_TO_ABBREV).
const ABBREV_TO_TANK01: Record<string, string> = { GSW: "GS", NOP: "NO", NYK: "NY", SAS: "SA", PHX: "PHO" };

/** tank01's abbreviation for one of ours ("GSW" → "GS"). */
export const toTank01Abv = (abv: string) => ABBREV_TO_TANK01[abv.toUpperCase()] ?? abv.toUpperCase();

/** "1st", "2nd", "3rd", "11th"… */
export const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};
