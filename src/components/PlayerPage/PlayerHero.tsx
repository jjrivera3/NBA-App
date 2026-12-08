import { Box, Flex, Grid, Heading, Image, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import Player from "../../entities/Player";
import { UpcomingGame } from "../../hooks/useTeamSummary";
import { forWhiteText } from "../../utils/color";
import { ageFrom } from "../../utils/compare";
import { formatExp, formatHeight, headshot } from "../../utils/players";
import { ratingTier } from "../../utils/ratingTier";
import { teamLogo } from "../../utils/teamLogo";
import { nickname, teamPath, teamsByAbv, fromTank01Abv } from "../../utils/teams";
import { ORANGE } from "../Home/panel";
import { positionName } from "./playerData";

interface Props {
  player: Player;
  rating?: number;
  archetype?: string | null;
  wingspan?: string | null;
  next?: UpcomingGame;
}

const dateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });

interface Injury {
  description?: string;
  designation?: string;
  injReturnDate?: string;
}

/** Team-color header: headshot, name, 2K rating, bio facts and the next game. */
const PlayerHero = ({ player, rating, archetype, wingspan, next }: Props) => {
  const abv = fromTank01Abv(player.team);
  const team = teamsByAbv.get(abv);
  const color = forWhiteText(team?.info.colors[0] ?? "#2a2b31");
  const [first, ...rest] = player.espnName.split(" ");
  const age = ageFrom(player.bDay);
  const injury = player.injury as Injury | undefined;
  const nextTeam = next ? teamsByAbv.get(next.opponent) : undefined;

  const facts = [
    ["Age", age ? String(age) : ""],
    ["Height", formatHeight(player.height)],
    ["Weight", player.weight ? `${player.weight} lbs` : ""],
    ["Wingspan", wingspan ?? ""],
    ["Experience", formatExp(player.exp)],
    ["College", player.college && player.college !== "No College" ? player.college : ""],
  ].filter(([, v]) => v);

  return (
    <Box
      as="section"
      borderRadius="14px"
      border="1px solid #2c2d33"
      overflow="hidden"
      bg={{
        base: `linear-gradient(160deg, ${color} 0%, ${color}cc 45%, #1b1c20 100%)`,
        md: `linear-gradient(100deg, ${color} 0%, ${color}cc 40%, #1b1c20 100%)`,
      }}
      px={{ base: 4, md: 7 }}
      pt={{ base: 3.5, md: 5 }}
    >
      <Text as={Link} to={teamPath(abv)} fontSize={{ base: "13px", md: "14px" }} color="whiteAlpha.800" _hover={{ color: "white" }}>
        ‹ {team ? nickname(team.name) : abv} roster
      </Text>
      <Flex align="flex-end" gap={{ base: 3, md: 7 }} mt={{ base: 2, md: 1.5 }} wrap={{ base: "wrap", md: "nowrap" }}>
        <Image
          src={headshot(player)}
          alt={player.espnName}
          w={{ base: "130px", md: "300px" }}
          h={{ base: "95px", md: "219px" }}
          objectFit="cover"
          objectPosition="top"
          flex="none"
        />
        <Box flex="1" minW={0} pb={{ base: 1, md: 6 }}>
          <Flex align="center" gap={2} fontSize={{ base: "12px", md: "15px" }} color="whiteAlpha.800">
            <Image src={teamLogo(abv)} alt="" boxSize={{ base: "18px", md: "26px" }} />
            <Text noOfLines={1}>
              <Box as="span" display={{ base: "none", md: "inline" }}>{team?.name ?? abv}</Box>
              <Box as="span" display={{ base: "inline", md: "none" }}>{team ? nickname(team.name) : abv}</Box>
              {player.jerseyNum ? ` · #${player.jerseyNum}` : ""}
              {player.pos ? (
                <>
                  {" · "}
                  <Box as="span" display={{ base: "none", md: "inline" }}>{positionName(player.pos)}</Box>
                  <Box as="span" display={{ base: "inline", md: "none" }}>{player.pos}</Box>
                </>
              ) : null}
            </Text>
          </Flex>
          <Heading as="h1" fontSize={{ base: "26px", md: "44px" }} fontWeight={700} lineHeight={1.05} mt={1} mb={{ base: 1.5, md: 2.5 }}>
            {first}{" "}
            <Text as="span" fontWeight={500} color="whiteAlpha.900">
              {rest.join(" ")}
            </Text>
          </Heading>
          <Flex gap={2.5} wrap="wrap" align="center">
            {rating ? (
              <Text as="span" fontSize={{ base: "13px", md: "14px" }} fontWeight={700} color={ratingTier(rating)[0]} bg={ratingTier(rating)[1]} borderRadius="6px" px={2.5} py={1}>
                2K {rating}
              </Text>
            ) : null}
            {archetype && (
              <Text as="span" display={{ base: "none", md: "inline" }} fontSize="14px" fontWeight={600} color={ORANGE} bg="rgba(17,18,20,0.5)" borderRadius="6px" px={2.5} py={1}>
                {archetype}
              </Text>
            )}
            {injury?.designation && (
              <Text as="span" fontSize={{ base: "12px", md: "13px" }} fontWeight={700} color="#ffb4b4" bg="rgba(229,62,62,0.22)" borderRadius="6px" px={2.5} py={1}>
                {injury.designation}
                {injury.description ? ` · ${injury.description}` : ""}
              </Text>
            )}
          </Flex>
          <Grid
            display={{ base: "none", md: "flex" }}
            gap={7}
            mt={4}
            fontSize="13px"
            color="whiteAlpha.800"
          >
            {facts.map(([k, v]) => (
              <Box key={k}>
                {k}
                <Text fontSize="16px" fontWeight={700} color="white">
                  {v}
                </Text>
              </Box>
            ))}
          </Grid>
        </Box>
        {next && nextTeam && (
          <Flex
            display={{ base: "none", md: "flex" }}
            alignSelf="center"
            align="center"
            gap={3.5}
            bg="rgba(17,18,20,0.55)"
            border="1px solid"
            borderColor="whiteAlpha.200"
            borderRadius="12px"
            px={4}
            py={3}
            flex="none"
          >
            <Box>
              <Text fontSize="12px" fontWeight={700} color={ORANGE} textTransform="uppercase" letterSpacing="0.06em">
                Next game
              </Text>
              <Text fontSize="15px" fontWeight={600}>
                {next.home ? "vs" : "@"} {nickname(nextTeam.name)}
              </Text>
              <Text fontSize="13px" color="gray.300">
                {dateFmt.format(next.start)} · {timeFmt.format(next.start)}
              </Text>
            </Box>
            <Image src={teamLogo(next.opponent)} alt="" boxSize="44px" />
          </Flex>
        )}
      </Flex>

      {/* Phone: archetype, facts grid and next game under the name */}
      <Box display={{ base: "block", md: "none" }} pb={4}>
        {archetype && (
          <Text mt={2.5} fontSize="13px" fontWeight={600} color={ORANGE}>
            {archetype}
          </Text>
        )}
        <Grid templateColumns="repeat(3, 1fr)" gap="10px 8px" mt={3} fontSize="12px" color="whiteAlpha.800">
          {facts.map(([k, v]) => (
            <Box key={k} minW={0}>
              {k}
              <Text fontSize="15px" fontWeight={700} color="white" noOfLines={1}>
                {v}
              </Text>
            </Box>
          ))}
        </Grid>
        {next && nextTeam && (
          <Flex align="center" gap={3} mt={3.5} bg="rgba(17,18,20,0.55)" border="1px solid" borderColor="whiteAlpha.200" borderRadius="12px" px={3.5} py={2.5}>
            <Box flex="1">
              <Text fontSize="11px" fontWeight={700} color={ORANGE} textTransform="uppercase" letterSpacing="0.06em">
                Next game
              </Text>
              <Text fontSize="14px" fontWeight={600}>
                {next.home ? "vs" : "@"} {nickname(nextTeam.name)}{" "}
                <Text as="span" fontSize="12px" color="gray.300" fontWeight={400}>
                  · {dateFmt.format(next.start)}, {timeFmt.format(next.start)}
                </Text>
              </Text>
            </Box>
            <Image src={teamLogo(next.opponent)} alt="" boxSize="36px" />
          </Flex>
        )}
      </Box>
    </Box>
  );
};

export default PlayerHero;
