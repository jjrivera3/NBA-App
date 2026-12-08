import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/fantasy-stats-api-client";
import { currentSeasonYear } from "../utils/season";

const useTeamScheduleScores = (teamAbv1: string) => {
  const apiClient = new APIClient("/getNBATeamSchedule");
  const season = String(currentSeasonYear());

  return useQuery({
    queryKey: ["teamScheduleResults", teamAbv1, season],
    queryFn: async () => {
      if (!teamAbv1) {
        throw new Error("No teamID provided"); // Handle case when teamId is null
      }
      const params = {
        teamAbv: teamAbv1,
        season,
      };
      const data = await apiClient.getAll({ params });
      return data;
    },
    enabled: !!teamAbv1, // Ensure the query only runs if teamId is available
    staleTime: 15 * 60 * 1000, // matches the edge cache; results change after games
    refetchOnWindowFocus: false,
  });
};

export default useTeamScheduleScores;
