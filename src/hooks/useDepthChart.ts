import { useQuery } from "@tanstack/react-query";
import FantasyStatsAPIClient from "../services/fantasy-stats-api-client";

export interface DepthChartPlayer {
  depthPosition: string; // "PG1", "C2"...
  longName: string;
  playerID: string;
}

export interface TeamDepthChart {
  teamID: string;
  teamAbv: string;
  depthChart: Partial<Record<"PG" | "SG" | "SF" | "PF" | "C", DepthChartPlayer[]>>;
}

/** Every team's depth chart (one request covers all teams). */
const useDepthChart = (teamId: string) => {
  const apiClient = new FantasyStatsAPIClient("/getNBADepthCharts");

  return useQuery({
    queryKey: teamId ? ["depthChart", teamId] : ["depthChart"],
    queryFn: () => apiClient.getAs<{ body: TeamDepthChart[] }>(),
    staleTime: 24 * 60 * 60 * 1000, // Cache the data for 24 hours
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};

export default useDepthChart;
