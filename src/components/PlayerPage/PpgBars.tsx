import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import { Stat } from "../../entities/Stats";
import { ORANGE, panel } from "../Home/panel";
import { careerRows } from "./careerRows";

/** Points per game for every season; best in orange, this season in blue. */
const PpgBars = ({ stats }: { stats: Stat[] }) => {
  const { full, career, best } = careerRows(stats);
  if (full.length < 2) return null;
  const max = Math.max(...full.map((s) => s.pts), 1);
  const last = full[full.length - 1];

  return (
    <Box {...panel} px={{ base: 3.5, md: "22px" }} py={{ base: 3.5, md: "18px" }}>
      <Flex justify="space-between" align="baseline" gap={3}>
        <Heading as="h2" fontSize={{ base: "17px", md: "20px" }} fontWeight={700}>
          Points per game<Box as="span" display={{ base: "none", md: "inline" }}> by season</Box>
        </Heading>
        {career && (
          <Text fontSize="13px" color="gray.400" whiteSpace="nowrap">
            Career{" "}
            <Text as="strong" color="white">
              {String(career.pointsPerGame)}
            </Text>
            <Box as="span" display={{ base: "none", md: "inline" }}> · {String(career.gamesPlayed)} games</Box>
          </Text>
        )}
      </Flex>
      <Flex align="flex-end" gap={{ base: "3px", md: "6px" }} h={{ base: "130px", md: "170px" }} mt={3.5} role="img" aria-label="Points per game by season">
        {full.map((s) => (
          <Flex key={s.season} flex="1" direction="column" align="center" justify="flex-end" gap={1} h="100%" minW={0}>
            <Text fontSize="11px" color="gray.300" display={{ base: "none", md: "block" }}>
              {s.pts.toFixed(1)}
            </Text>
            <Box
              w="100%"
              h={`${(s.pts / max) * 78}%`}
              minH="2px"
              bg={s === best ? ORANGE : s === last ? "#6ea8ff" : "#4a4b52"}
              borderRadius="4px 4px 0 0"
              title={`${s.season}: ${s.pts.toFixed(1)}`}
            />
            <Text fontSize="10px" color="gray.400" display={{ base: "none", md: "block" }} whiteSpace="nowrap">
              {s.season.slice(2)}
            </Text>
          </Flex>
        ))}
      </Flex>
      <Flex display={{ base: "flex", md: "none" }} justify="space-between" fontSize="11px" color="gray.400" mt={1}>
        <span>{full[0].season}</span>
        {best && <Text color={ORANGE}>Best {best.pts.toFixed(1)} ({best.season})</Text>}
        <span>{last.season}</span>
      </Flex>
    </Box>
  );
};

export default PpgBars;
