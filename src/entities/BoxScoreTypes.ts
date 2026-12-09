// boxScoreTypes.ts

export interface Team {
  team: {
    displayName: string;
    logo: string;
    abbreviation: string;
    color: string;
    id: string;
  };
  homeAway: "home" | "away";
  statistics: { displayValue: string; label: string }[];
}

export interface Player {
  team: {
    color: string;
    abbreviation: string;
    logo: string | undefined;
    displayName: string;
  };
  statistics: {
    names: string[];
    athletes: {
      athlete: {
        shortName: string;
        id: string;
        displayName: string;
        headshot?: { href: string };
        position?: { abbreviation?: string };
      };
      stats: string[];
      didNotPlay: boolean;
      reason?: string;
      starter?: boolean;
    }[];
    totals: string[];
  }[];
}

export interface BoxScoreData {
  teams: Team[];
  players: Player[];
  id: string;
  /** Date and status, so the page doesn't depend on how it was opened. */
  game?: BoxScoreGameInfo;
}

export interface BoxScoreGameInfo {
  date: string; // ISO
  status: {
    name: string; // STATUS_FINAL, STATUS_IN_PROGRESS, STATUS_HALFTIME...
    state: "pre" | "in" | "post";
    shortDetail: string; // "Final", "Q3 4:12", "Halftime"
    period?: number;
    displayClock?: string; // "4:12", "45.3"
  };
  competitors?: BoxScoreCompetitor[];
  venue?: { name?: string; city?: string };
  attendance?: number;
  officials?: string[];
}

export interface BoxScoreCompetitor {
  homeAway: "home" | "away";
  abbreviation: string;
  name: string; // "Warriors"
  color?: string;
  score?: string;
  record?: string; // "12-10"
  linescores: string[];
}
