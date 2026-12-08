import { Box, Button, Flex, Image, Tab, TabList, TabPanel, TabPanels, Tabs, Text } from "@chakra-ui/react";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useBoxScore from "../hooks/useBoxScore";
import { teamLogo } from "../utils/teamLogo";
import GameHeader from "./BoxScoreView/GameHeader";
import GameLeaders from "./BoxScoreView/GameLeaders";
import PlayerTable from "./BoxScoreView/PlayerTable";
import { sides } from "./BoxScoreView/stats";
import TeamStats from "./BoxScoreView/TeamStats";
import GameAnalysis from "./GameAnalysis/GameAnalysis";
import { ORANGE } from "./Home/panel";
import BoxScoreSkeleton from "./skeletons/BoxScoreSkeleton";

const tab = {
  px: 0,
  pb: 3,
  mr: { base: 5, md: 7 },
  fontSize: { base: "14px", md: "15px" },
  fontWeight: 500,
  color: "gray.300",
  borderBottom: "3px solid transparent",
  whiteSpace: "nowrap" as const,
  _selected: { color: "white", fontWeight: 600, borderColor: ORANGE },
  _hover: { color: "white" },
};

/** A game's page: header, leaders, then box score / team stats / flow / shots. */
const BoxScore = () => {
  const { gameId = "" } = useParams<{ gameId: string }>();
  const [teamIdx, setTeamIdx] = useState(0);
  const { data, isLoading, isError, isFetching, refetch } = useBoxScore(gameId, {
    refetchOnWindowFocus: true,
    staleTime: 10 * 60 * 1000,
  });

  useEffect(() => window.scrollTo(0, 0), [gameId]);

  if (isLoading) return <BoxScoreSkeleton />;
  if (isError || !data)
    return (
      <Box p={{ base: 4, md: 8 }} textAlign="center">
        <Text color="gray.200" fontSize="lg" mb={2}>
          Box score isn't available yet.
        </Text>
        <Text color="gray.400" mb={4}>
          It shows up once the game tips off. Check back in a bit.
        </Text>
        <Button size="sm" colorScheme="orange" onClick={() => refetch()} isLoading={isFetching}>
          Try again
        </Button>
      </Box>
    );

  const [away, home] = sides(data);
  const date = data.game?.date ? new Date(data.game.date) : null;
  const picked = [away, home][teamIdx];
  const info = data.game;
  const footer = [
    info?.venue?.name ? `${info.venue.name}${info.venue.city ? `, ${info.venue.city}` : ""}` : "",
    info?.attendance ? `Attendance ${info.attendance.toLocaleString()}` : "",
    info?.officials?.length ? `Officials: ${info.officials.join(", ")}` : "",
  ].filter(Boolean);

  return (
    <Flex direction="column" gap={{ base: 4, md: 5 }}>
      <Text
        as={Link}
        to={date ? `/scoreboard/${format(date, "MM-dd-yy")}` : "/scoreboard"}
        fontSize="14px"
        color="gray.300"
        _hover={{ color: "white" }}
        w="fit-content"
      >
        ‹ Scores{date ? ` · ${format(date, "EEE, MMM d")}` : ""}
      </Text>

      <GameHeader away={away} home={home} game={data.game} />
      <GameLeaders away={away} home={home} />

      <Tabs isLazy variant="unstyled" mt={1}>
        <TabList borderBottom="1px solid #2c2d33" overflowX="auto" overflowY="hidden">
          <Tab {...tab}>Box Score</Tab>
          <Tab {...tab}>Team Stats</Tab>
          <Tab {...tab}>Game Flow</Tab>
          <Tab {...tab}>Shot Chart</Tab>
        </TabList>
        <TabPanels>
          <TabPanel px={0} pt={{ base: 4, md: 5 }}>
            <Flex
              role="tablist"
              aria-label="Team"
              bg="#1b1c20"
              border="1px solid #2c2d33"
              borderRadius="12px"
              p={1}
              mb={4}
              w={{ base: "100%", md: "fit-content" }}
            >
              {[away, home].map((s, i) => (
                <Flex
                  as="button"
                  role="tab"
                  aria-selected={teamIdx === i}
                  key={s.abv}
                  onClick={() => setTeamIdx(i)}
                  flex={{ base: 1, md: "none" }}
                  align="center"
                  justify="center"
                  gap={2.5}
                  px={{ base: 3, md: 5 }}
                  py={2}
                  borderRadius="9px"
                  bg={teamIdx === i ? "#2f3037" : "transparent"}
                  color={teamIdx === i ? "white" : "gray.400"}
                  fontWeight={600}
                  fontSize="15px"
                >
                  <Image src={teamLogo(s.abv)} alt="" boxSize="24px" />
                  {s.name}
                  <Text as="span" color={teamIdx === i ? "white" : "gray.500"} fontWeight={700}>
                    {s.score}
                  </Text>
                </Flex>
              ))}
            </Flex>
            {picked.players && <PlayerTable players={picked.players} />}
            <Text display={{ base: "block", md: "none" }} mt={2} fontSize="12px" color="gray.500">
              Swipe the table for more stats →
            </Text>
          </TabPanel>
          <TabPanel px={0} pt={{ base: 4, md: 5 }}>
            <TeamStats away={away} home={home} />
          </TabPanel>
          <TabPanel p={0}>
            <GameAnalysis gameId={gameId} view="flow" boxScore={data} />
          </TabPanel>
          <TabPanel p={0}>
            <GameAnalysis gameId={gameId} view="shots" boxScore={data} />
          </TabPanel>
        </TabPanels>
      </Tabs>

      {footer.length > 0 && (
        <Text fontSize="13px" color="gray.400">
          {footer.join(" · ")}
        </Text>
      )}
    </Flex>
  );
};

export default BoxScore;
