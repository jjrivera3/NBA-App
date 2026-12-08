import { useQuery } from "@tanstack/react-query";
import { V2Response } from "../entities/GameV2";
import APIClient from "../services/nba-api-client";

const DAY = 24 * 60 * 60;

/**
 * One of the v2 game endpoints (winprobability, shotchart, flow). While the
 * game is live the API marks its data valid for about a minute, and this
 * refetches on that schedule; finished games are fetched once.
 */
const useGameV2 = <T>(gameId: string | undefined, endpoint: "winprobability" | "shotchart" | "flow") =>
  useQuery({
    queryKey: ["gameV2", endpoint, gameId],
    queryFn: () => new APIClient(`/v2/games/${gameId}/${endpoint}`).getAll<V2Response<T>>(),
    enabled: !!gameId,
    staleTime: 30 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
    refetchInterval: (query) => {
      const meta = query.state.data?.meta;
      // A day-long TTL means the game is final.
      if (!meta || meta.cacheTtlSeconds >= DAY) return false;
      return Math.max(meta.cacheTtlSeconds, 30) * 1000;
    },
  });

export default useGameV2;
