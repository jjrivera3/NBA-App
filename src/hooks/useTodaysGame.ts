import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/nba-api-client";
import GameData from "../entities/GameData";
import { gamePhase } from "../utils/games";
import { keepNewerGames } from "../utils/gameProgress";
import { scoreboardTopic, useLiveTopic } from "./useLiveTopic";

interface TodaysGameParams {
  year: string;
  month: string;
  day: string;
  limit: string;
}

const LIVE_POLL_MS = 30_000;
const IDLE_STALE_MS = 10 * 60 * 1000;

const hasLiveGame = (data?: GameData) => !!data?.events?.some((e) => gamePhase(e.status.type) === "live");

/**
 * One day's scoreboard. Shared by the home page and the Scores page (same
 * cache entry), so both always agree.
 *
 * - Live socket connected: the server pushes every change (and the latest
 *   snapshot as soon as we subscribe), so no polling.
 * - Socket down and a game is live: poll every 30s, and treat cached data as
 *   stale, so coming back to the page refetches at once instead of showing
 *   the score from when you left.
 * - Nothing live: cache for 10 minutes.
 *
 * An older copy of a game (a cached snapshot, a lagging fetch) never replaces
 * a newer one; the box score also writes its fresher score in (see gameProgress).
 */
const useTodaysGame = (params: TodaysGameParams) => {
  const apiClient = new APIClient("/nbascoreboard");
  const queryKey = ["todaysGame", params];

  const isLive = useLiveTopic(scoreboardTopic(params), queryKey);

  return useQuery<GameData>({
    queryKey,
    queryFn: () => apiClient.getAll<GameData>({ params: { ...params } }),
    structuralSharing: keepNewerGames,
    refetchOnWindowFocus: false,
    refetchInterval: (query) => (!isLive && hasLiveGame(query.state.data) ? LIVE_POLL_MS : false),
    staleTime: (query) => (!isLive && hasLiveGame(query.state.data) ? 0 : IDLE_STALE_MS),
  });
};

export default useTodaysGame;
