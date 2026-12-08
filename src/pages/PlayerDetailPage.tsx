import { Box, Flex, Grid, Heading, Tab, TabList, TabPanel, TabPanels, Tabs, Text } from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ORANGE, panel } from "../components/Home/panel";
import CareerTab from "../components/PlayerPage/CareerTab";
import GameLog from "../components/PlayerPage/GameLog";
import PlayerHero from "../components/PlayerPage/PlayerHero";
import PpgBars from "../components/PlayerPage/PpgBars";
import RatingSnapshot from "../components/PlayerPage/RatingSnapshot";
import RatingsTab from "../components/PlayerPage/RatingsTab";
import SeasonStrip from "../components/PlayerPage/SeasonStrip";
import ShootingCard from "../components/PlayerPage/ShootingCard";
import { TeamGame, availabilityNote, gameRows } from "../components/PlayerPage/playerData";
import PlayerSkeleton from "../components/skeletons/PlayerSkeleton";
import { underlineTab } from "../components/underlineTab";
import Player from "../entities/Player";
import { Stat } from "../entities/Stats";
import useFindPlayerId from "../hooks/useFindPlayerId";
import useFindRating from "../hooks/useFindRating";
import usePlayer2k from "../hooks/usePlayer2k";
import usePlayerGameLog from "../hooks/usePlayerGameLog";
import usePlayerStats from "../hooks/usePlayerStats";
import useRatingProfile from "../hooks/useRatingProfile";
import useTeamScheduleScores from "../hooks/useTeamScheduleScores";
import useTeamSummary from "../hooks/useTeamSummary";
import { getMappedPlayerName } from "../utils/playerNameMap";
import { fromTank01Abv } from "../utils/teams";
import useDocumentTitle from "../hooks/useDocumentTitle";

const TABS = ["Overview", "2K ratings", "Game log", "Career"];

/** /:teamAbv/:playerName — one player's season, games, career and 2K ratings. */
const PlayerDetailPage = () => {
  const { teamAbv = "", playerName = "" } = useParams();
  const [tab, setTab] = useState(0);
  const findRating = useFindRating();

  const { data: info, isLoading, isError } = useFindPlayerId(getMappedPlayerName(playerName));
  // Two players can share a name; prefer the one on the team in the URL.
  const player = useMemo(() => {
    const list: Player[] = Array.isArray(info?.body) ? info.body : [];
    return list.find((p) => fromTank01Abv(p.team).toLowerCase() === teamAbv.toLowerCase()) ?? list[0];
  }, [info, teamAbv]);

  const rating = findRating(player?.espnName);
  const { data: p2k } = usePlayer2k(rating?.slug);
  const profile = useRatingProfile(rating, player?.pos);
  const { data: career } = usePlayerStats(player?.bRefID || "");
  const { data: games = [] } = usePlayerGameLog(player?.playerID);
  const { data: schedule } = useTeamScheduleScores(player?.team ?? "");
  const { upcoming } = useTeamSummary(player ? fromTank01Abv(player.team).toLowerCase() : "");

  useEffect(() => {
    window.scrollTo(0, 0);
    setTab(0);
  }, [playerName]);

  useDocumentTitle(player ? `${player.espnName} stats & 2K ratings` : undefined);

  const teamGames = useMemo<TeamGame[]>(
    () => (Array.isArray(schedule?.body?.schedule) ? (schedule.body.schedule as TeamGame[]) : []),
    [schedule]
  );
  const rows = useMemo(() => gameRows(games, teamGames), [games, teamGames]);
  const note = availabilityNote(games, teamGames);
  const careerStats: Stat[] = career?.playerStats?.body ?? [];
  const careerLine = careerStats.find((s) => String(s.season) === "Career");

  if (isLoading) return <PlayerSkeleton />;

  if (isError || !player)
    return (
      <Box {...panel} p={8} textAlign="center">
        <Text fontSize="lg" mb={2}>
          We couldn't find that player.
        </Text>
        <Text as={Link} to="/" color={ORANGE} fontWeight={600}>
          Back to home
        </Text>
      </Box>
    );

  const lastFive = (
    <Box {...panel} px={{ base: 3.5, md: "22px" }} pt={{ base: 3.5, md: "18px" }} pb={2}>
      <Flex justify="space-between" align="baseline">
        <Heading as="h2" fontSize={{ base: "17px", md: "20px" }} fontWeight={700}>
          Last 5 games
        </Heading>
        {rows.length > 5 && (
          <Text as="button" onClick={() => setTab(2)} color={ORANGE} fontSize="13px" fontWeight={600}>
            Full game log →
          </Text>
        )}
      </Flex>
      {note && (
        <Text fontSize="13px" color="gray.400" mt={1}>
          {note}
        </Text>
      )}
      <Box mt={2}>
        <GameLog rows={rows.slice(0, 5)} />
      </Box>
    </Box>
  );

  return (
    <Flex direction="column" gap={{ base: 3.5, md: 5 }}>
      <PlayerHero player={player} rating={rating?.overallAttribute} archetype={p2k?.archetype} wingspan={p2k?.wingspan} next={upcoming[0]} />
      <SeasonStrip stats={player.stats} />

      <Tabs index={tab} onChange={setTab} isLazy variant="unstyled">
        <TabList borderBottom="1px solid #2c2d33" overflowX="auto" overflowY="hidden">
          {TABS.map((t) => (
            <Tab key={t} {...underlineTab} isDisabled={t === "2K ratings" && !rating}>
              {t}
            </Tab>
          ))}
        </TabList>
        <TabPanels>
          <TabPanel px={0} pt={{ base: 3.5, md: 5 }}>
            <Grid templateColumns={{ base: "1fr", lg: "1fr 360px" }} gap={{ base: 3.5, md: 6 }} alignItems="start">
              <Flex direction="column" gap={{ base: 3.5, md: 6 }} minW={0}>
                {lastFive}
                <Box display={{ base: "none", lg: "block" }}>
                  <PpgBars stats={careerStats} />
                </Box>
              </Flex>
              <Flex direction="column" gap={{ base: 3.5, md: 6 }}>
                {rating && <RatingSnapshot rating={rating} p2k={p2k} profile={profile} onMore={() => setTab(1)} />}
                <Box display={{ base: "block", lg: "none" }}>
                  <PpgBars stats={careerStats} />
                </Box>
                <ShootingCard stats={player.stats} career={careerLine} />
              </Flex>
            </Grid>
          </TabPanel>
          <TabPanel px={0} pt={{ base: 3.5, md: 5 }}>
            {rating && profile && <RatingsTab name={player.espnName.split(" ").slice(-1)[0]} rating={rating} p2k={p2k} profile={profile} />}
          </TabPanel>
          <TabPanel px={0} pt={{ base: 3.5, md: 5 }}>
            <Box {...panel} px={{ base: 3.5, md: "22px" }} pt={{ base: 3.5, md: "18px" }} pb={2}>
              <Heading as="h2" fontSize={{ base: "17px", md: "20px" }} fontWeight={700} mb={2}>
                Game log
              </Heading>
              <GameLog rows={rows} />
            </Box>
          </TabPanel>
          <TabPanel px={0} pt={{ base: 3.5, md: 5 }}>
            <CareerTab stats={careerStats} />
          </TabPanel>
        </TabPanels>
      </Tabs>
    </Flex>
  );
};

export default PlayerDetailPage;
