import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { teamLogo } from "../../utils/teamLogo";
import MirrorRow from "../Compare/MirrorRow";
import { panel } from "../Home/panel";
import { Side, onDark } from "./stats";

const ROWS = [
  { label: "Field goal %", key: "Field Goal %" },
  { label: "3-point %", key: "Three Point %" },
  { label: "Free throw %", key: "Free Throw %" },
  { label: "Rebounds", key: "Rebounds" },
  { label: "Off. rebounds", key: "Offensive Rebounds" },
  { label: "Assists", key: "Assists" },
  { label: "Steals", key: "Steals" },
  { label: "Blocks", key: "Blocks" },
  { label: "Turnovers", key: "Total Turnovers", lowerIsBetter: true },
  { label: "Points in paint", key: "Points in Paint" },
  { label: "Fast break pts", key: "Fast Break Points" },
  { label: "Largest lead", key: "Largest Lead" },
];

const value = (s: Side, key: string) => {
  const v = s.team?.statistics.find((x) => x.label === key)?.displayValue;
  return v === undefined || v === "" ? null : Number(v);
};

/** The two teams' totals as mirrored bars; the better side gets its color. */
const TeamStats = ({ away, home }: { away: Side; home: Side }) => {
  const rows = ROWS.map((r) => ({ ...r, l: value(away, r.key), r: value(home, r.key) })).filter((r) => r.l !== null || r.r !== null);
  if (!rows.length) return <Text color="gray.400">No team stats for this game yet.</Text>;

  return (
    <Box {...panel} px={{ base: 3.5, md: 8 }} py={{ base: 3, md: 5 }} maxW="860px" mx="auto">
      <Flex justify="space-between" mb={2}>
        {[away, home].map((s, i) => (
          <Flex key={s.abv} align="center" gap={2} direction={i ? "row-reverse" : "row"}>
            <Image src={teamLogo(s.abv)} alt="" boxSize="28px" />
            <Text fontWeight={700}>{s.name}</Text>
          </Flex>
        ))}
      </Flex>
      {rows.map((row) => {
        const l = row.l ?? 0, r = row.r ?? 0;
        const max = Math.max(l, r) || 1;
        const lWins = row.lowerIsBetter ? l < r : l > r;
        const rWins = row.lowerIsBetter ? r < l : r > l;
        const fmt = (v: number | null, win: boolean) => (
          <Text fontSize={{ base: "14px", md: "16px" }} fontWeight={win ? 700 : 500} color={win ? "white" : "gray.400"}>
            {v ?? "—"}
          </Text>
        );
        return (
          <MirrorRow
            key={row.key}
            label={row.label}
            left={fmt(row.l, lWins)}
            right={fmt(row.r, rWins)}
            leftPct={(l / max) * 100}
            rightPct={(r / max) * 100}
            leftColor={lWins ? onDark(away.color) : null}
            rightColor={rWins ? onDark(home.color) : null}
            labelWidth={{ base: "96px", md: "140px" }}
            valueWidth={{ base: "38px", md: "52px" }}
          />
        );
      })}
    </Box>
  );
};

export default TeamStats;
