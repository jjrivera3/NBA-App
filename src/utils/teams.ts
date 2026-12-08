import nbaTeams from "../data/nbateams";

export const teamsByAbv = new Map(nbaTeams.map((t) => [t.info.abbrev, t]));

/** First path segment of every team page (/gsw, /gsw/schedule, …). */
export const teamSlugs = new Set(nbaTeams.map((t) => t.info.abbrev.toLowerCase()));

/** "Portland Trail Blazers" → "Trail Blazers", "Miami Heat" → "Heat". */
export const nickname = (name: string) =>
  name.endsWith("Trail Blazers") ? "Trail Blazers" : name.split(" ").pop() ?? name;

// tank01 spells five teams differently from our team data.
const TANK01_TO_ABBREV: Record<string, string> = { GS: "GSW", NO: "NOP", NY: "NYK", SA: "SAS", PHO: "PHX" };

/** Team page path for any feed's abbreviation ("GS" → "/gsw"). */
export const teamPath = (abv: string) =>
  `/${(TANK01_TO_ABBREV[abv.toUpperCase()] ?? abv).toLowerCase()}`;
