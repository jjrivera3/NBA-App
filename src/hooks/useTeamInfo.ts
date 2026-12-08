import { useQuery } from "@tanstack/react-query";
import TeamResponse from "../entities/TeamResponse";
import FantasyStatsAPIClient from "../services/fantasy-stats-api-client";

/**
 * Every team from getNBATeams: records, ppg/oppg, streaks, and rosters with
 * per-player season averages. tank01 sends all 30 teams even when asked for
 * one, so the whole app shares this single request (Home, Standings, team
 * pages, Compare, player search, 2K rankings) and each caller picks its team.
 * Always ask with the same params, so whichever page loads first caches the
 * full answer.
 */
const useTeamInfo = () => {
  const apiClient = new FantasyStatsAPIClient<TeamResponse>("/getNBATeams");

  return useQuery({
    queryKey: ["allTeams"],
    queryFn: () =>
      apiClient.getAll({
        params: { rosters: "true", statsToGet: "averages", teamStats: "true" },
      }),
    staleTime: 30 * 60 * 1000, // the edge cache refreshes it every 30 minutes too
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};

export default useTeamInfo;
