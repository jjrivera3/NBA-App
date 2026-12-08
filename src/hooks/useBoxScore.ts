import { useQuery } from "@tanstack/react-query";
import { BoxScoreData, BoxScoreGameInfo } from "../entities/BoxScoreTypes";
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
  boxScore?: Omit<BoxScoreData, "id" | "game">;
  header?: {
    competitions?: {
      date: string;
      status: { type: BoxScoreGameInfo["status"] };
      competitors?: {
        homeAway: "home" | "away";
        score?: string;
        team?: { abbreviation?: string; name?: string; color?: string };
        record?: { type?: string; summary?: string }[];
        linescores?: { displayValue?: string }[];
      }[];
    }[];
  };
  gameInfo?: {
    venue?: { fullName?: string; address?: { city?: string } };
    attendance?: number;
    officials?: { displayName?: string }[];
  };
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
      const competition = summary.header?.competitions?.[0];
      const game: BoxScoreGameInfo | undefined = competition && {
        date: competition.date,
        status: {
          name: competition.status.type.name,
          state: competition.status.type.state,
          shortDetail: competition.status.type.shortDetail,
        },
        competitors: competition.competitors?.map((c) => ({
          homeAway: c.homeAway,
          abbreviation: c.team?.abbreviation ?? "",
          name: c.team?.name ?? c.team?.abbreviation ?? "",
          color: c.team?.color,
          score: c.score,
          record: c.record?.find((r) => r.type === "total")?.summary,
          linescores: (c.linescores ?? []).map((l) => l.displayValue ?? ""),
        })),
        venue: summary.gameInfo?.venue && {
          name: summary.gameInfo.venue.fullName,
          city: summary.gameInfo.venue.address?.city,
        },
        attendance: summary.gameInfo?.attendance,
        officials: summary.gameInfo?.officials?.map((o) => o.displayName ?? "").filter(Boolean),
      };
      return { ...summary.boxScore, id: gameId, game } as BoxScoreData;
    },
    refetchOnWindowFocus: options.refetchOnWindowFocus,
    retry: 1,
    refetchInterval: isLive ? false : options.refetchInterval,
    staleTime: options.staleTime ?? 10 * 60 * 1000,
  });
};

export default useBoxScore;
