import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/fantasy-stats-api-client";
import { currentSeasonYear } from "../utils/season";

/** One game from tank01's getNBAGamesForPlayer, keyed by gameID ("20261207_GS@NO"). */
export interface PlayerGame {
  gameID: string;
  team: string;
  mins: string;
  pts: string;
  reb: string;
  ast: string;
  stl: string;
  blk: string;
  TOV: string;
  PF?: string;
  fgm: string;
  fga: string;
  tptfgm: string;
  tptfga: string;
  ftm: string;
  fta: string;
  plusMinus?: string;
}

/** This season's games for one player (tank01 playerID), newest first. */
const usePlayerGameLog = (playerID: string | undefined) =>
  useQuery({
    queryKey: ["playerGameLog", playerID, currentSeasonYear()],
    queryFn: async () => {
      const data = await new APIClient("/getNBAGamesForPlayer").getAs<{ body?: Record<string, PlayerGame> }>({
        params: { playerID, season: String(currentSeasonYear()), fantasyPoints: "false" },
      });
      const games = data.body && typeof data.body === "object" ? Object.values(data.body) : [];
      return games
        .filter((g) => g?.gameID)
        .sort((a, b) => b.gameID.localeCompare(a.gameID));
    },
    enabled: !!playerID,
    staleTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

export default usePlayerGameLog;
