import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import Player from "../../entities/Player";
import { STAT_ROWS, leader, sideColor, statValue } from "../../utils/compare";
import { panel } from "../Home/panel";
import MirrorRow from "./MirrorRow";
import SideValue from "./SideValue";

const Value = ({ v, lead }: { v: number | null; lead: boolean }) => (
  <Text fontSize={{ base: "15px", md: "17px" }} fontWeight={lead ? 700 : 500} color="white">
    {v === null ? "—" : v.toFixed(1)}
  </Text>
);

/** Season averages as mirrored bars, with the leader's margin in a chip. */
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
      const diff = l !== null && r !== null ? Math.abs(l - r) : 0;
      return (
        <MirrorRow
          key={s.key}
          label={s.label}
          left={
            <SideValue diff={w < 0 ? diff : null} decimals={1}>
              <Value v={l} lead={w < 0} />
            </SideValue>
          }
          right={
            <SideValue diff={w > 0 ? diff : null} decimals={1} right>
              <Value v={r} lead={w > 0} />
            </SideValue>
          }
          leftPct={((l ?? 0) / max) * 100}
          rightPct={((r ?? 0) / max) * 100}
          leftColor={sideColor(0, w <= 0)}
          rightColor={sideColor(1, w >= 0)}
          labelWidth={{ base: "74px", md: "110px" }}
          valueWidth={{ base: "50px", md: "112px" }}
        />
      );
    })}
    <Text mt={2} fontSize="12px" color="gray.500">
      The green chip is how far ahead the leader is. For turnovers, fewer is better.
    </Text>
  </Box>
);

export default SeasonAverages;
