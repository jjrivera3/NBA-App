import { Box, Skeleton, Text } from "@chakra-ui/react";
import { lazy, Suspense, useMemo } from "react";
import { BoxScoreData } from "../../entities/BoxScoreTypes";
import { GameFlowData } from "../../entities/GameV2";
import useGameV2 from "../../hooks/useGameV2";
import GameFlowSummary from "./GameFlowSummary";
import ShotChart from "./ShotChart";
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

  if (isLoading) return <Skeleton h="400px" mt={5} borderRadius="md" />;
  if (isError || !flow?.home || !flow?.away)
    return (
      <Box mt={5} p={6} textAlign="center" bg="#2a2a2a" borderRadius="md">
        <Text color="gray.300">This isn't available for this game yet.</Text>
      </Box>
    );

  const colors = teamColors(flow.home, flow.away);
  return view === "flow" ? (
    <>
      <Suspense fallback={<Skeleton h="360px" mt={5} borderRadius="md" />}>
        <WinProbabilityChart gameId={gameId} home={flow.home} away={flow.away} colors={colors} />
      </Suspense>
      <GameFlowSummary flow={flow} colors={colors} />
    </>
  ) : (
    <ShotChart gameId={gameId} home={flow.home} away={flow.away} colors={colors} playerNames={playerNames} />
  );
};

export default GameAnalysis;
