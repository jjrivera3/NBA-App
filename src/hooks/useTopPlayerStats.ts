import { useMemo } from "react";
import useTeamInfo from "../hooks/useTeamInfo";

interface Player {
  longName?: string;
  espnName?: string;
  stats?: {
    pts?: string;
    reb?: string;
    ast?: string;
  };
  espnID?: string;
  team?: string;
}

type StatsKeys = "pts" | "reb" | "ast";

/** The top 10 in points, rebounds and assists, from the shared all-teams data. */
function useTopPlayerStats() {
  const { data: allTeamsData, isLoading, isError } = useTeamInfo();

  const top = useMemo(() => {
    const players: Player[] = Array.isArray(allTeamsData?.body)
      ? allTeamsData.body.flatMap((team) => (team?.Roster ? (Object.values(team.Roster) as Player[]) : []))
      : [];
    const top10 = (stat: StatsKeys) =>
      players
        .filter((p) => p.stats?.[stat] !== undefined)
        .sort((a, b) => parseFloat(b.stats?.[stat] || "0") - parseFloat(a.stats?.[stat] || "0"))
        .slice(0, 10);
    return { top10Pts: top10("pts"), top10Reb: top10("reb"), top10Ast: top10("ast") };
  }, [allTeamsData]);

  return { ...top, isLoading, isError };
}

export default useTopPlayerStats;
