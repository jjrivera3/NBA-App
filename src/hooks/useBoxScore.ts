import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/nba-api-client";
import { useLiveTopic } from "./useLiveTopic";

interface Options {
  refetchOnWindowFocus: boolean;
  refetchInterval?: number | false;
  staleTime?: number;
}

const useBoxScore = (gameId: string, options: Options) => {
  const apiClient = new APIClient("/nbabox");
  const queryKey = ["boxScore", gameId];

  // Server pushes box score updates while the game is live.
  const isLive = useLiveTopic(gameId ? `boxscore:${gameId}` : null, queryKey);

  return useQuery({
    queryKey,
    queryFn: async () => {
      const queryParams = { id: gameId }; // Use gameId directly here
      const data = await apiClient.getAll({ params: queryParams });
      return data;
    },
    refetchOnWindowFocus: options.refetchOnWindowFocus,
    retry: 1,
    refetchInterval: isLive ? false : options.refetchInterval,
    staleTime: options.staleTime ?? 10 * 60 * 1000, // Adjust staleTime as needed
    //@ts-ignore
    keepPreviousData: true, // Keep the current data while fetching new data
  });
};

export default useBoxScore;
