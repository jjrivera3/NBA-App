import { GameOdds } from "./GameEvent";

export default interface GameData {
  events: {
    id: string;
    odds?: GameOdds[];
    competitions?: {
      odds?: GameOdds[];
      date: string;
      competitors: {
        homeAway: string;
        team: {
          abbreviation: string;
          logo: string;
        };
        score?: string;
      }[];
    }[];
    status: {
      type: {
        shortDetail: string;
        name: string;
      };
    };
  }[];
}
