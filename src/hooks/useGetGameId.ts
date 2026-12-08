import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { currentSeasonYear } from "../utils/season";

const useGetGameID = (teamId: string | undefined, season = String(currentSeasonYear())) => {
  return useQuery({
    queryKey: ["gameData", teamId, season],
    queryFn: async () => {
      if (!teamId) throw new Error("teamId is required");

      const response = await axios.request({
        method: "GET",
        // Routes through our serverless proxy, which injects the key server-side.
        url: "/api/rapidapi/nba-schedule-team",
        params: {
          season: season,
          teamId: teamId,
        },
        headers: {
          "x-rapidapi-host": "api-basketball-nba.p.rapidapi.com",
        },
      });

      return response.data;
    },
    enabled: !!teamId, // Only run if teamId is provided
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
};

export default useGetGameID;
