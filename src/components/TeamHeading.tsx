import { Box, Flex, Heading, Image, Text } from "@chakra-ui/react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import useTeamSummary from "../hooks/useTeamSummary";
import { forWhiteText } from "../utils/color";
import { teamLogo } from "../utils/teamLogo";
import { nickname, ordinal, teamsByAbv } from "../utils/teams";

interface Props {
  teamCity: string;
  teamName: string;
  conference: string;
  espnLogo1: string;
  wins: number;
  loss: number;
  firstColor: string;
  teamAbv: string;
}

const dateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });

/**
 * Team page header: logo, name, record, conference rank, last five, the next
 * game, and the Roster / Schedule / Team Stats / Depth Chart tabs.
 */
const TeamHeading = ({ teamCity, teamName, wins, loss, firstColor, teamAbv }: Props) => {
  const { pathname } = useLocation();
  const slug = teamAbv.toLowerCase();
  const { rank, conference, lastFive, upcoming } = useTeamSummary(slug);
  const next = upcoming[0];
  const bg = forWhiteText(firstColor);
  const nextTeam = next ? teamsByAbv.get(next.opponent) : undefined;

  const tabs = [
    { label: "Roster", to: `/${slug}` },
    { label: "Schedule", to: `/${slug}/schedule` },
    { label: "Team Stats", to: `/${slug}/team-stats` },
    { label: "Depth Chart", to: `/${slug}/depth-chart` },
  ];

  const facts = [
    rank && conference ? `${ordinal(rank)} in the ${conference}` : null,
    lastFive ? `${lastFive} in last 5` : null,
  ].filter(Boolean);

  return (
    <Box
      as="section"
      mb={{ base: 4, md: 6 }}
      px={{ base: 4, md: 7 }}
      pt={{ base: 5, md: 6 }}
      borderRadius="14px"
      border="1px solid #2c2d33"
      bg={`linear-gradient(100deg, ${bg} 0%, ${bg}cc 35%, #1b1c20 100%)`}
    >
      <Flex align="center" gap={{ base: 3.5, md: 5 }} wrap="wrap">
        <Image src={teamLogo(teamAbv, 160)} alt={`${teamName} logo`} boxSize={{ base: "56px", md: "84px" }} objectFit="contain" />
        <Box flex="1" minW="200px">
          <Heading as="h1" fontSize={{ base: "22px", md: "34px" }} fontWeight={700} lineHeight={1.1}>
            {teamCity}{" "}
            <Text as="span" fontWeight={500} color="whiteAlpha.800">
              {teamName}
            </Text>
          </Heading>
          <Text mt={1.5} fontSize={{ base: "13px", md: "15px" }} color="whiteAlpha.800">
            <Text as="strong" color="white">
              {wins}-{loss}
            </Text>
            {facts.map((f) => ` · ${f}`)}
          </Text>
        </Box>
        {next && nextTeam && (
          <Flex
            align="center"
            gap={3.5}
            bg="rgba(17,18,20,0.55)"
            border="1px solid"
            borderColor="whiteAlpha.200"
            borderRadius="12px"
            px={4}
            py={3}
            w={{ base: "100%", md: "auto" }}
          >
            <Box flex="1">
              <Text fontSize="12px" fontWeight={700} color="#f8991d" textTransform="uppercase" letterSpacing="0.06em">
                Next game
              </Text>
              <Text fontSize="15px" fontWeight={600}>
                {next.home ? "vs" : "@"} {nickname(nextTeam.name)}
              </Text>
              <Text fontSize="13px" color="gray.300">
                {dateFmt.format(next.start)} · {timeFmt.format(next.start)}
              </Text>
            </Box>
            <Image src={teamLogo(next.opponent)} alt="" boxSize="44px" objectFit="contain" />
          </Flex>
        )}
      </Flex>

      <Flex as="nav" aria-label="Team" gap={{ base: 5, md: 7 }} mt={{ base: 4, md: 6 }} overflowX="auto" whiteSpace="nowrap">
        {tabs.map((tab) => {
          const active = pathname.replace(/\/$/, "") === tab.to;
          return (
            <Text
              as={RouterLink}
              to={tab.to}
              key={tab.label}
              aria-current={active ? "page" : undefined}
              pb={3}
              fontSize={{ base: "14px", md: "15px" }}
              fontWeight={active ? 600 : 500}
              color={active ? "white" : "gray.300"}
              borderBottom="3px solid"
              borderColor={active ? "#f8991d" : "transparent"}
              _hover={{ color: "white" }}
            >
              {tab.label}
            </Text>
          );
        })}
      </Flex>
    </Box>
  );
};

export default TeamHeading;
