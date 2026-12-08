import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import Player from "../../entities/Player";
import Stats from "../../entities/Stats";
import { headshot, playerAvatar, playerPath } from "../../utils/players";
import { panel } from "../Home/panel";
import { gp, MIN_GAMES, num } from "./teamStats";

const CATEGORIES: [keyof Stats, string][] = [
  ["pts", "Points"],
  ["reb", "Rebounds"],
  ["ast", "Assists"],
  ["stl", "Steals"],
  ["blk", "Blocks"],
  ["tptfgm", "3-pointers"],
];

/** The per-game leader in six categories, among players with enough games. */
const TeamLeaders = ({ players }: { players: Player[] }) => {
  const regulars = players.filter((p) => gp(p) >= MIN_GAMES);
  const leaders = CATEGORIES.flatMap(([key, label]) => {
    const best = [...regulars].sort((a, b) => num(b.stats?.[key]) - num(a.stats?.[key]))[0];
    return best ? [{ key, label, player: best, v: num(best.stats?.[key]).toFixed(1) }] : [];
  });
  if (!leaders.length) return null;

  return (
    <Box as="section" aria-label="Team leaders">
      <Text as="h2" fontSize={{ base: "16px", md: "20px" }} fontWeight={700} mb={{ base: 2.5, md: 3 }}>
        Team leaders{" "}
        <Text as="span" fontSize={{ base: "12px", md: "14px" }} color="gray.400" fontWeight={500}>
          · per game, {MIN_GAMES}+ games
        </Text>
      </Text>
      <Grid templateColumns={{ base: "repeat(2, minmax(0, 1fr))", md: "repeat(3, minmax(0, 1fr))", xl: "repeat(6, minmax(0, 1fr))" }} gap={{ base: 2.5, md: "14px" }}>
        {leaders.map(({ key, label, player, v }) => (
          <Flex
            as={Link}
            to={playerPath(player)}
            key={key}
            {...panel}
            direction={{ base: "row", xl: "column" }}
            align={{ base: "center", xl: "stretch" }}
            gap={{ base: 2.5, xl: 2 }}
            p={{ base: 2.5, md: "14px" }}
            minW={0}
            _hover={{ bg: "#2c2d33" }}
          >
            <Text as="div" display={{ base: "none", xl: "block" }} fontSize="12px" fontWeight={700} color="gray.400" textTransform="uppercase" letterSpacing="0.06em">
              {label}
            </Text>
            <Flex align="center" gap={2.5} flex="none">
              <Box w={{ base: "44px", xl: "48px" }} h={{ base: "32px", xl: "35px" }} borderRadius="6px" overflow="hidden" bg="#1b1c20" flex="none">
                <Image src={headshot(player)} fallbackSrc={playerAvatar} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" />
              </Box>
              <Text as="div" display={{ base: "none", xl: "block" }} fontSize="26px" fontWeight={700} lineHeight={1}>
                {v}
              </Text>
            </Flex>
            <Box minW={0} display={{ base: "block", xl: "none" }}>
              <Text as="div" fontSize="11px" fontWeight={700} color="gray.400" textTransform="uppercase" letterSpacing="0.06em">
                {label}
              </Text>
              <Text as="div" fontSize="19px" fontWeight={700} lineHeight={1.15}>
                {v}
              </Text>
              <Text as="div" fontSize="12px" fontWeight={600} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                {player.espnName}
              </Text>
            </Box>
            <Text as="div" display={{ base: "none", xl: "block" }} fontSize="14px" fontWeight={600} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
              {player.espnName}
            </Text>
          </Flex>
        ))}
      </Grid>
    </Box>
  );
};

export default TeamLeaders;
