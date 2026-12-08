import { Box, Button, ButtonGroup, Flex, Heading, Select, Skeleton, Table, Tbody, Td, Text, Th, Thead, Tr } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { FlowTeam, Shot, ShotChartData } from "../../entities/GameV2";
import useGameV2 from "../../hooks/useGameV2";
import { panelProps, periodName } from "./teamColors";

interface Props {
  gameId: string;
  home: FlowTeam;
  away: FlowTeam;
  colors: { home: string; away: string };
  /** ESPN athlete id -> name, from the box score. */
  playerNames: Record<string, string>;
}

// API coordinates are feet with the basket at (25.25, 0.75); the baseline is
// 5.25 ft behind the basket, so add 4.5 to put the baseline at the top (y=0).
const BASKET = { x: 25.25, y: 5.25 };
const toSvg = (s: Shot) => ({ x: s.x, y: Math.min(s.y + 4.5, 46.5) });

const ZONES = ["restricted area", "paint (non-RA)", "mid-range", "corner 3", "above the break 3"];
const ZONE_LABELS: Record<string, string> = {
  "restricted area": "Restricted area",
  "paint (non-RA)": "Paint",
  "mid-range": "Mid-range",
  "corner 3": "Corner 3",
  "above the break 3": "Above the break 3",
};

/** Half court, NBA dimensions in feet, baseline at the top. */
const Court = () => {
  const cornerY = BASKET.y + Math.sqrt(23.75 ** 2 - 22 ** 2); // where the 3pt arc meets the corner lines
  return (
    <g fill="none" stroke="#5a5a5a" strokeWidth={0.2}>
      <rect x={0} y={0} width={50} height={47} />
      {/* lane, free-throw circle */}
      <rect x={BASKET.x - 8} y={0} width={16} height={19} />
      <circle cx={BASKET.x} cy={19} r={6} />
      {/* backboard, rim, restricted area */}
      <line x1={BASKET.x - 3} y1={4} x2={BASKET.x + 3} y2={4} strokeWidth={0.35} />
      <circle cx={BASKET.x} cy={BASKET.y} r={0.75} stroke="#f8991d" strokeWidth={0.25} />
      <path d={`M ${BASKET.x - 4} ${BASKET.y} A 4 4 0 0 0 ${BASKET.x + 4} ${BASKET.y}`} />
      {/* three-point line */}
      <path
        d={`M ${BASKET.x - 22} 0 L ${BASKET.x - 22} ${cornerY} A 23.75 23.75 0 0 0 ${BASKET.x + 22} ${cornerY} L ${BASKET.x + 22} 0`}
      />
      {/* half-court circle */}
      <path d={`M 19 47 A 6 6 0 0 1 31 47`} />
    </g>
  );
};

const pct = (made: number, att: number) => (att ? `${((made / att) * 100).toFixed(0)}%` : "-");

const ShotChart = ({ gameId, home, away, colors, playerNames }: Props) => {
  const { data, isLoading } = useGameV2<ShotChartData>(gameId, "shotchart");
  const [team, setTeam] = useState<"both" | "away" | "home">("both");
  const [player, setPlayer] = useState("");
  const [result, setResult] = useState<"all" | "made" | "missed">("all");

  const shots = useMemo(() => data?.data.shots ?? [], [data]);
  const teamIds = { home: home.id, away: away.id };
  const sideOf = (s: Shot) => (s.teamId === home.id ? "home" : "away");

  const shooters = useMemo(() => {
    const ids = new Map<string, { id: string; name: string; side: string; attempts: number }>();
    for (const s of shots) {
      const entry = ids.get(s.playerId) ?? {
        id: s.playerId,
        name: playerNames[s.playerId] ?? s.text.split(" makes ")[0].split(" misses ")[0],
        side: sideOf(s),
        attempts: 0,
      };
      entry.attempts++;
      ids.set(s.playerId, entry);
    }
    return [...ids.values()].sort((a, b) => b.attempts - a.attempts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shots, playerNames]);

  if (isLoading) return <Skeleton h="500px" mt={5} borderRadius="md" />;
  if (!shots.length) return null;

  const visible = shots.filter(
    (s) =>
      (team === "both" || s.teamId === teamIds[team]) &&
      (!player || s.playerId === player) &&
      (result === "all" || (result === "made") === s.made)
  );
  // Zone splits ignore the made/missed filter.
  const forSplits = shots.filter(
    (s) => (team === "both" || s.teamId === teamIds[team]) && (!player || s.playerId === player)
  );
  const columns: { key: string; label: string; color: string; shots: Shot[] }[] = player
    ? [{ key: player, label: shooters.find((p) => p.id === player)?.name ?? "Player", color: colors[sideOf(forSplits[0] ?? shots[0])], shots: forSplits }]
    : (["away", "home"] as const)
        .filter((side) => team === "both" || team === side)
        .map((side) => ({
          key: side,
          label: (side === "home" ? home : away).abbreviation,
          color: colors[side],
          shots: forSplits.filter((s) => sideOf(s) === side),
        }));

  const split = (list: Shot[], zone?: string) => {
    const z = zone ? list.filter((s) => s.zone === zone) : list;
    return { made: z.filter((s) => s.made).length, att: z.length };
  };
  const threes = (list: Shot[]) => split(list.filter((s) => s.pointsAttempted === 3));

  return (
    <Box {...panelProps}>
      <Flex justify="space-between" align="center" wrap="wrap" gap={3} mb={4}>
        <Heading as="h3" fontSize={{ base: "lg", md: "xl" }}>
          Shot Chart
        </Heading>
        <Flex gap={2} wrap="wrap">
          <ButtonGroup size="sm" isAttached variant="outline">
            {(["both", "away", "home"] as const).map((t) => (
              <Button
                key={t}
                onClick={() => {
                  setTeam(t);
                  setPlayer("");
                }}
                bg={team === t ? "#f8991d" : "transparent"}
                color={team === t ? "black" : "white"}
                _hover={{ bg: team === t ? "#f8991d" : "whiteAlpha.200" }}
              >
                {t === "both" ? "Both" : (t === "home" ? home : away).abbreviation}
              </Button>
            ))}
          </ButtonGroup>
          <ButtonGroup size="sm" isAttached variant="outline">
            {(["all", "made", "missed"] as const).map((r) => (
              <Button
                key={r}
                onClick={() => setResult(r)}
                bg={result === r ? "#f8991d" : "transparent"}
                color={result === r ? "black" : "white"}
                _hover={{ bg: result === r ? "#f8991d" : "whiteAlpha.200" }}
                textTransform="capitalize"
              >
                {r}
              </Button>
            ))}
          </ButtonGroup>
          <Select
            size="sm"
            w="190px"
            value={player}
            onChange={(e) => setPlayer(e.target.value)}
            bg="#1f1f1f"
            borderColor="whiteAlpha.300"
          >
            <option value="">All players</option>
            {shooters
              .filter((p) => team === "both" || p.side === team)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.attempts})
                </option>
              ))}
          </Select>
        </Flex>
      </Flex>

      <Flex direction={{ base: "column", lg: "row" }} gap={6} align={{ base: "stretch", lg: "flex-start" }}>
        <Box flex="1" maxW={{ lg: "560px" }} mx="auto" w="full">
          <svg viewBox="-0.5 -0.5 51 48" width="100%" role="img" aria-label="Shot chart" style={{ background: "#1c1c1c", borderRadius: 6 }}>
            <Court />
            {visible.map((s) => {
              const { x, y } = toSvg(s);
              const c = colors[sideOf(s)];
              const label = `${periodName(s.period)} ${s.clock} · ${s.text} (${s.distanceFt.toFixed(0)} ft)`;
              return s.made ? (
                <circle key={s.playId} cx={x} cy={y} r={0.75} fill={c} fillOpacity={0.9} stroke="#000" strokeWidth={0.1}>
                  <title>{label}</title>
                </circle>
              ) : (
                <g key={s.playId} stroke={c} strokeWidth={0.28} opacity={0.75}>
                  <title>{label}</title>
                  <line x1={x - 0.55} y1={y - 0.55} x2={x + 0.55} y2={y + 0.55} />
                  <line x1={x - 0.55} y1={y + 0.55} x2={x + 0.55} y2={y - 0.55} />
                  <circle cx={x} cy={y} r={0.8} fill="transparent" stroke="none" />
                </g>
              );
            })}
          </svg>
          <Flex justify="center" gap={5} mt={2} fontSize="xs" color="gray.400">
            <Text>● Made</Text>
            <Text>✕ Missed</Text>
            <Text>Free throws not shown</Text>
          </Flex>
        </Box>

        <Box flex="1" overflowX="auto">
          <Table size="sm" variant="simple">
            <Thead>
              <Tr>
                <Th color="gray.400">Zone</Th>
                {columns.map((c) => (
                  <Th key={c.key} color={c.color} isNumeric>
                    {c.label}
                  </Th>
                ))}
              </Tr>
            </Thead>
            <Tbody>
              {ZONES.map((zone) => (
                <Tr key={zone}>
                  <Td>{ZONE_LABELS[zone]}</Td>
                  {columns.map((c) => {
                    const { made, att } = split(c.shots, zone);
                    return (
                      <Td key={c.key} isNumeric whiteSpace="nowrap">
                        {made}/{att}{" "}
                        <Text as="span" color="gray.400" fontSize="xs">
                          {pct(made, att)}
                        </Text>
                      </Td>
                    );
                  })}
                </Tr>
              ))}
              {[
                { label: "3PT", fn: threes },
                { label: "FG", fn: (l: Shot[]) => split(l) },
              ].map((row) => (
                <Tr key={row.label} fontWeight="bold">
                  <Td>{row.label}</Td>
                  {columns.map((c) => {
                    const { made, att } = row.fn(c.shots);
                    return (
                      <Td key={c.key} isNumeric whiteSpace="nowrap">
                        {made}/{att}{" "}
                        <Text as="span" color="gray.400" fontSize="xs">
                          {pct(made, att)}
                        </Text>
                      </Td>
                    );
                  })}
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Box>
      </Flex>
    </Box>
  );
};

export default ShotChart;
