import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/nba-api-client";
import GameData from "../entities/GameData";
import { scoreboardTopic, useLiveTopic } from "./useLiveTopic";

interface TodaysGameParams {
  year: string;
  month: string;
  day: string;
  limit: string;
}

const useTodaysGame = (
  params: TodaysGameParams,
  options: {
    refetchOnWindowFocus: boolean;
    refetchInterval?: number | false;
    staleTime?: number;
  }
) => {
  const apiClient = new APIClient("/nbascoreboard");
  const queryKey = ["todaysGame", params];

  // Server pushes scoreboard updates; only poll ourselves if the socket is down.
  const isLive = useLiveTopic(scoreboardTopic(params), queryKey);

  return useQuery<GameData>({
    queryKey,
    queryFn: async () => {
      const queryParams = { ...params };
      const data = await apiClient.getAll<GameData>({ params: queryParams });

      return data;
    },
    refetchOnWindowFocus: options.refetchOnWindowFocus,
    refetchInterval: isLive ? false : options.refetchInterval,
    staleTime: options.staleTime ?? 10 * 60 * 1000, // Adjust staleTime as needed
    //@ts-ignore
    keepPreviousData: true, // Keep the current data while fetching new data
  });
};

export default useTodaysGame;
