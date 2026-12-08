import { Box, Flex, Grid, Heading, SimpleGrid, Text, Tooltip } from "@chakra-ui/react";
import Player2K from "../../entities/Player2K";
import Ratings from "../../entities/Ratings";
import { GROUP_NAMES, RATING_GROUPS, groupAverage } from "../../utils/compare";
import { ORANGE, panel } from "../Home/panel";
import { badgeColor, badgeRank, ratingColor } from "./playerData";

/** The full 2K view: attribute groups, rating history and badges. */
const RatingsTab = ({ rating, p2k }: { rating: Ratings; p2k?: Player2K }) => {
  const history = [...(p2k?.ratingHistory ?? [])].reverse();
  const peak = history.length ? Math.max(...history.map((h) => h.overall)) : 0;
  const low = history.length ? Math.min(...history.map((h) => h.overall)) : 0;
  const badges = [...(p2k?.badges ?? [])].sort((a, b) => badgeRank(a.tier) - badgeRank(b.tier) || a.name.localeCompare(b.name));

  return (
    <Flex direction="column" gap={{ base: 3.5, md: 6 }}>
      <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={{ base: 3.5, md: 5 }}>
        {GROUP_NAMES.map((g) => {
          const avg = groupAverage(rating, g);
          return (
            <Box key={g} {...panel} px={{ base: 3.5, md: 5 }} py={{ base: 3, md: 4 }}>
              <Flex justify="space-between" align="baseline" mb={1.5}>
                <Heading as="h3" fontSize={{ base: "15px", md: "16px" }} fontWeight={700}>
                  {g}
                </Heading>
                <Text fontSize={{ base: "18px", md: "20px" }} fontWeight={700} color={ratingColor(avg)}>
                  {avg}
                </Text>
              </Flex>
              {RATING_GROUPS[g].map(([k, label]) => {
                const v = Number(rating[k]) || 0;
                return (
                  <Grid key={k} templateColumns="1fr 90px 28px" alignItems="center" gap={2.5} py={1} fontSize="13px">
                    <Text color="gray.300">{label}</Text>
                    <Box h="5px" bg="#1f2025" borderRadius="3px">
                      <Box h="100%" w={`${v}%`} bg={ratingColor(v)} borderRadius="3px" />
                    </Box>
                    <Text fontWeight={700} textAlign="right">
                      {v}
                    </Text>
                  </Grid>
                );
              })}
            </Box>
          );
        })}
      </SimpleGrid>

      {history.length > 1 && (
        <Box {...panel} px={{ base: 3.5, md: "22px" }} py={{ base: 3.5, md: "18px" }}>
          <Flex justify="space-between" align="baseline" gap={3} wrap="wrap">
            <Heading as="h2" fontSize={{ base: "17px", md: "20px" }} fontWeight={700}>
              Rating history
            </Heading>
            <Text fontSize="13px" color="gray.400">
              {history.length} editions · peak {peak}
            </Text>
          </Flex>
          <Box overflowX="auto">
            <Flex align="flex-end" gap={{ base: 1.5, md: 2 }} h="150px" mt={4} minW={`${history.length * 30}px`}>
              {history.map((h) => (
                <Flex key={h.gameVersion} flex="1" direction="column" align="center" justify="flex-end" gap={1} h="100%">
                  <Text fontSize="12px" fontWeight={700} color={h.overall === peak ? ORANGE : "white"}>
                    {h.overall}
                  </Text>
                  <Box
                    w="100%"
                    h={`${18 + ((h.overall - low) / Math.max(peak - low, 1)) * 62}%`}
                    bg={h.overall === peak ? ORANGE : "#6ea8ff"}
                    borderRadius="4px 4px 0 0"
                  />
                  <Text fontSize="11px" color="gray.400" whiteSpace="nowrap">
                    {h.gameVersion}
                  </Text>
                </Flex>
              ))}
            </Flex>
          </Box>
        </Box>
      )}

      {badges.length > 0 && (
        <Box {...panel} px={{ base: 3.5, md: "22px" }} py={{ base: 3.5, md: "18px" }}>
          <Heading as="h2" fontSize={{ base: "17px", md: "20px" }} fontWeight={700} mb={3}>
            Badges{" "}
            <Text as="span" fontSize="15px" fontWeight={500} color="gray.400">
              · {badges.length}
            </Text>
          </Heading>
          <Flex wrap="wrap" gap={2}>
            {badges.map((b) => (
              <Tooltip key={b.name} label={b.description} hasArrow openDelay={200} bg="#2f3037" color="white" maxW="280px">
                <Flex
                  align="center"
                  gap={2}
                  bg="#1f2025"
                  border="1px solid #33343a"
                  borderLeft={`3px solid ${badgeColor(b.tier)}`}
                  borderRadius="8px"
                  px={3}
                  py={1.5}
                  fontSize="13px"
                  tabIndex={0}
                >
                  <Text fontWeight={700}>{b.name}</Text>
                  <Text fontSize="12px" fontWeight={600} color={badgeColor(b.tier)}>
                    {b.tier}
                  </Text>
                  <Text fontSize="12px" color="gray.500" display={{ base: "none", md: "block" }}>
                    {b.category}
                  </Text>
                </Flex>
              </Tooltip>
            ))}
          </Flex>
        </Box>
      )}
    </Flex>
  );
};

export default RatingsTab;
