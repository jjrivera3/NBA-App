import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/nba-api-client";
import GameData from "../entities/GameData";
import { keepNewerGames } from "../utils/gameProgress";
import { scoreboardTopic, useLiveTopic } from "./useLiveTopic";

interface TodaysGameParams {
  year: string;
  month: string;
  day: string;
  limit: string;
}

const useYesterdaysTodaysGame = (
  params: TodaysGameParams,
  p0: { refetchOnWindowFocus: boolean; staleTime: number }
) => {
  const apiClient = new APIClient("/nbascoreboard");
  const queryKey = ["yesterdaysGame", params]; // Include params in queryKey for uniqueness

  // Late games can still be live after midnight, so keep this one live too.
  useLiveTopic(scoreboardTopic(params), queryKey);

  return useQuery({
    queryKey,
    queryFn: async () => {
      const queryParams = {
        ...params,
      };

      // Fetch the data using the API client with the provided query parameters
      const data = await apiClient.getAll<GameData>({ params: queryParams });

      return data;
    },
    // Past midnight local time, tonight's late games are on this board: never let an older copy replace a newer one.
    structuralSharing: keepNewerGames,
    staleTime: p0.staleTime, // Use the provided staleTime parameter
    refetchOnWindowFocus: p0.refetchOnWindowFocus, // Use the provided refetchOnWindowFocus parameter
    refetchOnReconnect: false, // Disable refetch on reconnect
  });
};

export default useYesterdaysTodaysGame;
