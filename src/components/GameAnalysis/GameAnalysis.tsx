import { lazy, Suspense, useMemo } from "react";
import { BoxScoreData } from "../../entities/BoxScoreTypes";
import { GameFlowData } from "../../entities/GameV2";
import useGameV2 from "../../hooks/useGameV2";
import GameFlowSummary from "./GameFlowSummary";
import ShotChart from "./ShotChart";
import { Skeleton } from "../ui/skeleton";
import { teamColors } from "./teamColors";

// chart.js is most of the box score page's download; fetch it when Game Flow opens.
const WinProbabilityChart = lazy(() => import("./WinProbabilityChart"));

interface Props {
  gameId: string;
  view: "flow" | "shots";
  boxScore?: BoxScoreData;
}

/** The box score page's "Game Flow" and "Shot Chart" tabs. */
const GameAnalysis = ({ gameId, view, boxScore }: Props) => {
  const { data, isLoading, isError } = useGameV2<GameFlowData>(gameId, "flow");
  const flow = data?.data;

  const playerNames = useMemo(() => {
    const names: Record<string, string> = {};
    for (const team of boxScore?.players ?? [])
      for (const a of team.statistics[0]?.athletes ?? []) names[a.athlete.id] = a.athlete.displayName;
    return names;
  }, [boxScore]);

  if (isLoading) return <Skeleton className="mt-5 h-[400px]" />;
  if (isError || !flow?.home || !flow?.away)
    return (
      <div className="mt-5 rounded-md bg-[#2a2a2a] p-6 text-center">
        <p className="text-gray-300">This isn't available for this game yet.</p>
      </div>
    );

  const colors = teamColors(flow.home, flow.away);
  return view === "flow" ? (
    <>
      <Suspense fallback={<Skeleton className="mt-5 h-[360px]" />}>
        <WinProbabilityChart gameId={gameId} home={flow.home} away={flow.away} colors={colors} />
      </Suspense>
      <GameFlowSummary flow={flow} colors={colors} />
    </>
  ) : (
    <ShotChart gameId={gameId} home={flow.home} away={flow.away} colors={colors} playerNames={playerNames} />
  );
};

export default GameAnalysis;
