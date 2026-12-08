import { useQuery } from "@tanstack/react-query";
import { getJSON } from "../services/http";

/** ESPN events for one team's season (only the fields we use). */
interface TeamScheduleResponse {
  events?: { id: string; date: string }[];
}
import { currentSeasonYear } from "../utils/season";

const useGetGameID = (teamId: string | undefined, season = String(currentSeasonYear())) => {
  return useQuery({
    queryKey: ["gameData", teamId, season],
    queryFn: async () => {
      if (!teamId) throw new Error("teamId is required");

      // Routes through our serverless proxy, which injects the key server-side.
      return getJSON<TeamScheduleResponse>("/api/rapidapi/nba-schedule-team", {
        params: { season, teamId },
        headers: { "x-rapidapi-host": "api-basketball-nba.p.rapidapi.com" },
      });
    },
    enabled: !!teamId, // Only run if teamId is provided
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};

export default useGetGameID;
