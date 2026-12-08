import Ratings from "./Ratings";
import Stats from "./Stats";

export default interface Player {
  injury?: unknown;
  statistics?: unknown;
  longName: string;
  exp: string;
  college: string;
  bDay: number;
  stats: Stats;
  teamId: string;
  team: string;
  playerID: string;
  name: string;
  pos?: string;
  height?: string;
  weight?: string;
  espnHeadshot: string;
  nbaComHeadshot?: string;
  shortName?: string;
  jerseyNum?: string;
  espnName: string;
  /** undefined until looked up; null when the player has no 2K rating. */
  rating?: Ratings | null;
  espnID: string;
  bRefID: string;
  teamID: string;
}
