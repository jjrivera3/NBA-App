// The six divisions, in the order the Teams menu shows them. Abbreviations
// match `info.abbrev` in nbateams.ts, which team page URLs are built from.
const divisions: { name: string; conference: "East" | "West"; teams: string[] }[] = [
  { name: "Atlantic", conference: "East", teams: ["BOS", "BKN", "NYK", "PHI", "TOR"] },
  { name: "Central", conference: "East", teams: ["CHI", "CLE", "DET", "IND", "MIL"] },
  { name: "Southeast", conference: "East", teams: ["ATL", "CHA", "MIA", "ORL", "WAS"] },
  { name: "Northwest", conference: "West", teams: ["DEN", "MIN", "OKC", "POR", "UTA"] },
  { name: "Pacific", conference: "West", teams: ["GSW", "LAC", "LAL", "PHX", "SAC"] },
  { name: "Southwest", conference: "West", teams: ["DAL", "HOU", "MEM", "NOP", "SAS"] },
];

export default divisions;
