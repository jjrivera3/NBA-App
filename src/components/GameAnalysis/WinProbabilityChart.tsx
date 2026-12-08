import { Box, Flex, Heading, Skeleton, Stack, Text } from "@chakra-ui/react";
import {
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { rgba } from "polished";
import { Line } from "react-chartjs-2";
import { FlowTeam, WinProbability } from "../../entities/GameV2";
import useGameV2 from "../../hooks/useGameV2";
import { elapsedSeconds, panelProps, periodName } from "./teamColors";

ChartJS.register(LinearScale, PointElement, LineElement, Filler, Tooltip);

interface Props {
  gameId: string;
  home: FlowTeam;
  away: FlowTeam;
  colors: { home: string; away: string };
}

const WinProbabilityChart = ({ gameId, home, away, colors }: Props) => {
  const { data, isLoading } = useGameV2<WinProbability>(gameId, "winprobability");
  const timeline = data?.data.timeline ?? [];

  if (isLoading) return <Skeleton h="360px" mt={5} borderRadius="md" />;
  if (timeline.length < 2) return null;

  // The feed has the odd play logged with a wrong clock; sort so the line
  // always moves forward in time.
  const points = timeline
    .map((p) => ({
      x: elapsedSeconds(p.period, p.clock),
      y: Math.round(p.homeWinPercentage * 1000) / 10,
      p,
    }))
    .sort((a, b) => a.x - b.x);
  const lastPeriod = timeline[timeline.length - 1].period;
  const end = elapsedSeconds(lastPeriod, "0:00");
  const ticks = [0, 720, 1440, 2160, 2880];
  for (let p = 5; p <= lastPeriod; p++) ticks.push(2880 + (p - 4) * 300);
  const tickLabel = (v: number) => {
    if (v >= end) return "End";
    return v < 2880 ? periodName(v / 720 + 1) : periodName((v - 2880) / 300 + 5);
  };

  const last = timeline[timeline.length - 1];
  const isFinal = last.text === "End of Game";
  const homePct = last.homeWinPercentage * 100;
  const leader = homePct >= 50 ? home : away;
  const leaderPct = Math.max(homePct, 100 - homePct);

  const swings = (data?.data.biggestSwings ?? []).slice(0, 3);

  return (
    <Box {...panelProps}>
      <Flex justify="space-between" align="baseline" wrap="wrap" gap={2} mb={4}>
        <Heading as="h3" fontSize={{ base: "lg", md: "xl" }}>
          Win Probability
        </Heading>
        <Text fontSize="sm" color="gray.300">
          {isFinal
            ? `${leader.abbreviation} wins ${Math.max(last.homeScore, last.awayScore)}-${Math.min(last.homeScore, last.awayScore)}`
            : `${leader.abbreviation} ${leaderPct.toFixed(1)}% to win`}
        </Text>
      </Flex>
      <Box h={{ base: "240px", md: "340px" }}>
        <Line
          data={{
            datasets: [
              {
                data: points,
                parsing: false,
                borderColor: "#e8e8e8",
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4,
                stepped: false,
                fill: {
                  target: { value: 50 },
                  above: rgba(colors.home, 0.45),
                  below: rgba(colors.away, 0.45),
                },
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            interaction: { mode: "index", intersect: false },
            scales: {
              x: {
                type: "linear",
                min: 0,
                max: end,
                afterBuildTicks: (axis) => {
                  axis.ticks = ticks.map((value) => ({ value }));
                },
                ticks: { color: "#ccc", callback: (v) => tickLabel(Number(v)) },
                grid: { color: "rgba(255,255,255,0.12)" },
              },
              y: {
                min: 0,
                max: 100,
                afterBuildTicks: (axis) => {
                  axis.ticks = [0, 50, 100].map((value) => ({ value }));
                },
                ticks: {
                  color: "#ccc",
                  callback: (v) =>
                    v === 100 ? home.abbreviation : v === 0 ? away.abbreviation : "50%",
                },
                grid: { color: (ctx) => (ctx.tick.value === 50 ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.08)") },
              },
            },
            plugins: {
              legend: { display: false },
              datalabels: { display: false },
              tooltip: {
                displayColors: false,
                callbacks: {
                  title: (items) => {
                    const p = (items[0].raw as (typeof points)[number]).p;
                    return `${periodName(p.period)} ${p.clock} · ${away.abbreviation} ${p.awayScore} - ${home.abbreviation} ${p.homeScore}`;
                  },
                  label: (item) => {
                    const p = (item.raw as (typeof points)[number]).p;
                    const h = p.homeWinPercentage * 100;
                    return h >= 50
                      ? `${home.abbreviation} ${h.toFixed(1)}% to win`
                      : `${away.abbreviation} ${(100 - h).toFixed(1)}% to win`;
                  },
                  afterLabel: (item) => {
                    const text = (item.raw as (typeof points)[number]).p.text;
                    return text.length > 70 ? `${text.slice(0, 70)}…` : text;
                  },
                },
              },
            },
          }}
        />
      </Box>

      {swings.length > 0 && (
        <Box mt={5}>
          <Text fontWeight="bold" mb={2}>
            Biggest swings
          </Text>
          <Stack spacing={2}>
            {swings.map((s) => (
              <Flex key={s.playId} gap={3} align="baseline" bg="#1f1f1f" borderRadius="md" px={3} py={2}>
                <Text fontSize="sm" color="#f8991d" fontWeight="bold" minW="70px" whiteSpace="nowrap">
                  {periodName(s.period)} {s.clock}
                </Text>
                <Text fontSize="sm" flex="1">
                  {s.text.replace(/^\(\d+:\d+\)\s*/, "")}
                </Text>
                <Text fontSize="sm" color="gray.400" whiteSpace="nowrap">
                  {(Math.abs(s.delta) * 100).toFixed(1)}%
                </Text>
              </Flex>
            ))}
          </Stack>
        </Box>
      )}
    </Box>
  );
};

export default WinProbabilityChart;
