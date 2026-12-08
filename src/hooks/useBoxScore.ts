import { useQuery } from "@tanstack/react-query";
import { BoxScoreData } from "../entities/BoxScoreTypes";
import APIClient from "../services/nba-api-client";
import { useLiveTopic } from "./useLiveTopic";

interface Options {
  refetchOnWindowFocus: boolean;
  refetchInterval?: number | false;
  staleTime?: number;
}

// RapidAPI's /nbabox stopped working (it answers "empty 202" even for live
// games), so the box score comes from /nbasummary, whose `boxScore` has the
// same shape. Before tip-off it has teams but no players.
interface SummaryResponse {
  boxScore?: Omit<BoxScoreData, "id">;
}

const useBoxScore = (gameId: string, options: Options) => {
  const apiClient = new APIClient("/nbasummary");
  const queryKey = ["boxScore", gameId];

  // Server pushes box score updates while the game is live.
  const isLive = useLiveTopic(gameId ? `boxscore:${gameId}` : null, queryKey);

  return useQuery({
    queryKey,
    queryFn: async () => {
      const summary = await apiClient.getAll<SummaryResponse>({
        params: { id: gameId },
      });
      if (!summary.boxScore?.players?.length) {
        throw new Error("Box score not available yet");
      }
      return { ...summary.boxScore, id: gameId } as BoxScoreData;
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
