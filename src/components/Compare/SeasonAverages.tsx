import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import Player from "../../entities/Player";
import { SIDE_COLORS, STAT_ROWS, leader, statValue } from "../../utils/compare";
import { panel } from "../Home/panel";
import MirrorRow from "./MirrorRow";

const Value = ({ v, lead }: { v: number | null; lead: boolean }) => (
  <Text fontSize={{ base: "15px", md: "17px" }} fontWeight={lead ? 700 : 500} color={lead ? "white" : "gray.500"}>
    {v === null ? "—" : v.toFixed(1)}
  </Text>
);

/** Season averages as mirrored bars; the leader's side is in color. */
const SeasonAverages = ({ left, right }: { left: Player; right: Player }) => (
  <Box {...panel} px={{ base: 3.5, md: 6 }} pt={{ base: 2, md: 4 }} pb={3} h="100%">
    <Flex justify="space-between" align="baseline" display={{ base: "none", md: "flex" }} mb={1}>
      <Heading as="h2" fontSize="20px" fontWeight={700}>
        Season averages
      </Heading>
      <Text fontSize="13px" color="gray.400">
        {left.stats?.gamesPlayed ?? 0} games · {right.stats?.gamesPlayed ?? 0} games
      </Text>
    </Flex>
    {STAT_ROWS.map((s) => {
      const l = statValue(left, s.key), r = statValue(right, s.key);
      const max = Math.max(l ?? 0, r ?? 0) || 1;
      const w = leader(l, r, s.lowerIsBetter);
      return (
        <MirrorRow
          key={s.key}
          label={s.label}
          left={<Value v={l} lead={w < 0} />}
          right={<Value v={r} lead={w > 0} />}
          leftPct={((l ?? 0) / max) * 100}
          rightPct={((r ?? 0) / max) * 100}
          leftColor={w < 0 ? SIDE_COLORS[0] : null}
          rightColor={w > 0 ? SIDE_COLORS[1] : null}
          labelWidth={{ base: "74px", md: "110px" }}
          valueWidth={{ base: "42px", md: "64px" }}
        />
      );
    })}
    <Text mt={2} fontSize="12px" color="gray.500">
      The leader's side is in color. For turnovers, fewer is better.
    </Text>
  </Box>
);

export default SeasonAverages;
