import { Box, Flex, Heading, SimpleGrid, Stack, Table, Tbody, Td, Text, Th, Thead, Tr } from "@chakra-ui/react";
import { GameFlowData } from "../../entities/GameV2";
import { panelProps, periodName } from "./teamColors";

interface Props {
  flow: GameFlowData;
  colors: { home: string; away: string };
}

const Stat = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Box bg="#1f1f1f" borderRadius="md" px={4} py={3}>
    <Text fontSize="xs" color="gray.400" textTransform="uppercase" letterSpacing="wide">
      {label}
    </Text>
    <Text fontSize="xl" fontWeight="bold">
      {children}
    </Text>
  </Box>
);

const minutes = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/** Lead changes, largest leads, time leading, scoring runs and quarter scores. */
const GameFlowSummary = ({ flow, colors }: Props) => {
  const { home, away, timeLeadingSeconds: t } = flow;
  const total = t.home + t.away + t.tied || 1;
  const quarters = {
    away: flow.quarterScores.find((q) => q.homeAway === "away")?.linescores ?? [],
    home: flow.quarterScores.find((q) => q.homeAway === "home")?.linescores ?? [],
  };
  const periods = Math.max(quarters.away.length, quarters.home.length);

  return (
    <Box {...panelProps}>
      <Heading as="h3" fontSize={{ base: "lg", md: "xl" }} mb={4}>
        Game Flow
      </Heading>

      <SimpleGrid columns={{ base: 2, md: 4 }} spacing={3}>
        <Stat label="Lead changes">{flow.leadChanges}</Stat>
        <Stat label="Times tied">{flow.timesTied}</Stat>
        <Stat label={`${away.abbreviation} largest lead`}>{flow.largestLead.away}</Stat>
        <Stat label={`${home.abbreviation} largest lead`}>{flow.largestLead.home}</Stat>
      </SimpleGrid>

      <Box mt={5}>
        <Text fontWeight="bold" mb={2}>
          Time leading
        </Text>
        <Flex h="26px" borderRadius="md" overflow="hidden" fontSize="xs" fontWeight="bold">
          {[
            { key: "away", s: t.away, bg: colors.away, label: away.abbreviation },
            { key: "tied", s: t.tied, bg: "#555", label: "Tied" },
            { key: "home", s: t.home, bg: colors.home, label: home.abbreviation },
          ]
            .filter((x) => x.s > 0)
            .map((x) => (
              <Flex
                key={x.key}
                w={`${(x.s / total) * 100}%`}
                bg={x.bg}
                align="center"
                justify="center"
                color="white"
                textShadow="0 0 3px rgba(0,0,0,0.8)"
                overflow="hidden"
                whiteSpace="nowrap"
                title={`${x.label}: ${minutes(x.s)}`}
              >
                {x.s / total > 0.12 ? `${x.label} ${minutes(x.s)}` : ""}
              </Flex>
            ))}
        </Flex>
      </Box>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5} mt={5}>
        {periods > 0 && (
          <Box overflowX="auto">
            <Text fontWeight="bold" mb={2}>
              Scoring by quarter
            </Text>
            <Table size="sm" variant="simple">
              <Thead>
                <Tr>
                  <Th color="gray.400" />
                  {Array.from({ length: periods }, (_, i) => (
                    <Th key={i} color="gray.400" isNumeric>
                      {periodName(i + 1)}
                    </Th>
                  ))}
                  <Th color="gray.400" isNumeric>
                    T
                  </Th>
                </Tr>
              </Thead>
              <Tbody>
                {(["away", "home"] as const).map((side) => (
                  <Tr key={side}>
                    <Td fontWeight="bold" color={colors[side]}>
                      {flow[side].abbreviation}
                    </Td>
                    {Array.from({ length: periods }, (_, i) => {
                      const mine = quarters[side][i];
                      const theirs = quarters[side === "home" ? "away" : "home"][i];
                      return (
                        <Td key={i} isNumeric fontWeight={mine > theirs ? "bold" : "normal"}>
                          {mine ?? "-"}
                        </Td>
                      );
                    })}
                    <Td isNumeric fontWeight="bold">
                      {quarters[side].reduce((a, b) => a + b, 0)}
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Box>
        )}

        {flow.scoringRuns.length > 0 && (
          <Box>
            <Text fontWeight="bold" mb={2}>
              Scoring runs
            </Text>
            <Stack spacing={2}>
              {flow.scoringRuns.map((r, i) => (
                <Flex
                  key={i}
                  align="center"
                  gap={3}
                  bg="#1f1f1f"
                  borderRadius="md"
                  px={3}
                  py={2}
                  borderLeft={`4px solid ${colors[r.team]}`}
                >
                  <Text fontWeight="bold" minW="90px">
                    {r.teamAbbreviation} {r.points}-0
                  </Text>
                  <Text fontSize="sm" color="gray.400">
                    {periodName(r.start.period)} {r.start.clock} → {periodName(r.end.period)} {r.end.clock}
                  </Text>
                </Flex>
              ))}
            </Stack>
          </Box>
        )}
      </SimpleGrid>
    </Box>
  );
};

export default GameFlowSummary;
