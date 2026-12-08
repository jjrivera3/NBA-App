// ESPN's team logos drawn for dark backgrounds (the plain set loses the
// Nets, Spurs and other dark logos against the app's dark gray).
// Feeds spell teams differently (tank01 "GS", ESPN "GS", our data "GSW"),
// so every spelling maps to ESPN's file name.
const ESPN_CODE: Record<string, string> = {
  GS: "gs", GSW: "gs",
  NO: "no", NOP: "no",
  NY: "ny", NYK: "ny",
  SA: "sa", SAS: "sa",
  UTA: "utah", UTAH: "utah",
  WAS: "wsh", WSH: "wsh",
  PHO: "phx", PHX: "phx",
};

export const espnTeamCode = (abv: string) =>
  ESPN_CODE[abv.toUpperCase()] ?? abv.toLowerCase();

/** Dark-background logo for a team abbreviation, sized for UI use (96px). */
export const teamLogo = (abv: string | undefined, size = 96) =>
  abv
    ? `https://a.espncdn.com/combiner/i?img=/i/teamlogos/nba/500-dark/${espnTeamCode(abv)}.png&h=${size}&w=${size}`
    : "";
