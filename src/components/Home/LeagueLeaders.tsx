import { Box, Button, Flex, Grid, Image, Skeleton, Text, useBreakpointValue } from "@chakra-ui/react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useTopPlayerStats from "../../hooks/useTopPlayerStats";
import usePlayerSearch from "../../hooks/usePlayerSearch";
import { headshot, playerAvatar } from "../../utils/players";
import { teamLogo } from "../../utils/teamLogo";
import { ORANGE, panel } from "./panel";

interface Leader {
  playerID?: string;
  longName?: string;
  espnName?: string;
  espnID?: string;
  team?: string;
  stats?: { pts?: string; reb?: string; ast?: string };
}

const CATEGORIES = [
  { key: "pts", title: "Points", unit: "PPG" },
  { key: "reb", title: "Rebounds", unit: "RPG" },
  { key: "ast", title: "Assists", unit: "APG" },
] as const;

type StatKey = (typeof CATEGORIES)[number]["key"];

const LeaderRows = ({ players, stat, count }: { players: Leader[]; stat: StatKey; count: number }) => {
  const navigate = useNavigate();
  const { handleSelectPlayer } = usePlayerSearch();

  return (
    <Box as="ol" listStyleType="none">
      {players.slice(0, count).map((p, i) => {
        const name = p.longName || p.espnName || "";
        return (
          <Box as="li" key={p.playerID ?? name} borderTop={i ? "1px solid #33343a" : undefined}>
            <Flex
              as="button"
              type="button"
              w="100%"
              align="center"
              gap={3}
              py={2.5}
              textAlign="left"
              _hover={{ color: ORANGE }}
              onClick={() => p.team && handleSelectPlayer(name, p.team, navigate)}
            >
              <Text w="16px" color="gray.400" fontSize="13px" textAlign="right" flex="none">
                {i + 1}
              </Text>
              <Image
                // Built from the ESPN id: tank01's espnHeadshot is a placeholder for some players.
                src={headshot(p)}
                fallbackSrc={playerAvatar}
                alt=""
                w="48px"
                h="35px"
                objectFit="cover"
                objectPosition="top"
                borderRadius="6px"
                bg="#1b1c20"
                flex="none"
              />
              <Flex direction="column" minW={0} flex="1">
                <Text fontSize="15px" fontWeight={i ? 500 : 700} noOfLines={1}>
                  {name}
                </Text>
                <Flex align="center" gap={1.5} color="gray.400" fontSize="12px">
                  <Image src={teamLogo(p.team, 48)} alt="" boxSize="16px" objectFit="contain" />
                  {p.team}
                </Flex>
              </Flex>
              <Text fontSize={i ? "16px" : "20px"} fontWeight={700} color={i ? "white" : ORANGE} flex="none">
                {p.stats?.[stat]}
              </Text>
            </Flex>
          </Box>
        );
      })}
    </Box>
  );
};

const LeagueLeaders = () => {
  const { top10Pts, top10Reb, top10Ast, isLoading, isError } = useTopPlayerStats();
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<StatKey>("pts");
  const stacked = useBreakpointValue({ base: true, md: false }) ?? false;

  const lists: Record<StatKey, Leader[]> = { pts: top10Pts, reb: top10Reb, ast: top10Ast };
  const count = expanded ? 10 : 5;
  const shown = stacked ? CATEGORIES.filter((c) => c.key === tab) : CATEGORIES;

  const toggle = (
    <Button variant="link" color={ORANGE} fontSize="13px" fontWeight={600} mt={2} onClick={() => setExpanded((v) => !v)}>
      {expanded ? "Show top 5" : "Show top 10"}
    </Button>
  );

  return (
    <Box as="section" aria-labelledby="leaders-heading">
      <Flex align="center" justify="space-between" gap={3} mb={3.5} wrap="wrap">
        <Text as="h2" id="leaders-heading" fontSize={{ base: "20px", md: "22px" }} fontWeight={700}>
          League leaders
        </Text>
        {stacked ? (
          <Flex bg="#1b1c20" borderRadius="lg" p={1} role="group" aria-label="Stat">
            {CATEGORIES.map((c) => (
              <Button
                key={c.key}
                size="xs"
                px={3}
                aria-pressed={tab === c.key}
                bg={tab === c.key ? ORANGE : "transparent"}
                color={tab === c.key ? "#111" : "gray.300"}
                _hover={{ bg: tab === c.key ? ORANGE : "whiteAlpha.100" }}
                onClick={() => setTab(c.key)}
              >
                {c.unit}
              </Button>
            ))}
          </Flex>
        ) : (
          <Text color="gray.400" fontSize="13px">
            Per game · this season
          </Text>
        )}
      </Flex>
      {isError ? (
        <Text color="red.300">Couldn't load league leaders.</Text>
      ) : (
        <Grid templateColumns={{ base: "1fr", md: "repeat(3, minmax(0, 1fr))" }} gap={4}>
          {shown.map((c) => (
            <Box key={c.key} {...panel} p={{ base: 4, md: 5 }}>
              <Flex justify="space-between" align="baseline" mb={1}>
                <Text as="h3" fontSize="16px" fontWeight={700}>
                  {c.title}
                </Text>
                <Text color={ORANGE} fontSize="13px" fontWeight={700}>
                  {c.unit}
                </Text>
              </Flex>
              {isLoading ? (
                Array.from({ length: 5 }, (_, i) => (
                  <Skeleton key={i} height="35px" my={2.5} startColor="#2a2b31" endColor="#33343a" />
                ))
              ) : (
                <LeaderRows players={lists[c.key]} stat={c.key} count={count} />
              )}
              {toggle}
            </Box>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default LeagueLeaders;
