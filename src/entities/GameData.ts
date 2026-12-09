import { GameOdds } from "./GameEvent";

export interface ScoreboardLeader {
  name: string; // "points", "rebounds", "assists", "rating"
  leaders: {
    displayValue: string;
    value?: number;
    athlete?: { id?: string; displayName?: string; shortName?: string; headshot?: string };
  }[];
}

export interface ScoreboardCompetitor {
  homeAway: string;
  team: {
    abbreviation: string;
    logo: string;
    displayName?: string;
    shortDisplayName?: string;
    color?: string;
  };
  score?: string;
  linescores?: { value: number; displayValue?: string }[];
  winner?: boolean;
  records?: { name?: string; type?: string; summary: string }[];
  leaders?: ScoreboardLeader[];
}

export default interface GameData {
  events: {
    id: string;
    date?: string;
    odds?: GameOdds[];
    competitions?: {
      odds?: GameOdds[];
      date: string;
      competitors: ScoreboardCompetitor[];
      broadcasts?: { market?: string; names?: string[] }[];
    }[];
    status: {
      period?: number;
      displayClock?: string; // "5:12", "45.3"
      type: {
        shortDetail: string;
        name: string;
        state?: "pre" | "in" | "post";
      };
    };
  }[];
}
