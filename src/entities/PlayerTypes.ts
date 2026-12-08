import { Stat } from "./Stats";

export interface PlayerStats {
  body: Stat[];
}

export interface UsePlayerStatsData {
  playerStats: PlayerStats;
}
