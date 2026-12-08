import { Box, Flex, Grid, Image, Skeleton, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import useHomeGames, { HomeGame, HomeGameTeam } from "../../hooks/useHomeGames";
import { teamLogo } from "../../utils/teamLogo";
import { ORANGE, panel } from "./panel";

const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });
const dayFmt = new Intl.DateTimeFormat("en-US", { weekday: "short" });

const status = (g: HomeGame) => {
  if (g.phase === "live") return { text: `Live · ${g.detail}`, color: "#ff5a5a" };
  if (g.phase === "upcoming") return { text: `${g.day === "today" ? "Tonight" : "Upcoming"} · ${timeFmt.format(g.start)}`, color: ORANGE };
  return { text: g.day === "today" ? g.detail : `${g.detail} · ${dayFmt.format(g.start)}`, color: "gray.400" };
};

const TeamRow = ({ team }: { team: HomeGameTeam }) => (
  <Flex align="center" gap={3}>
    <Image src={teamLogo(team.abv)} alt="" boxSize="34px" objectFit="contain" flex="none" />
    <Text fontWeight={600} fontSize="16px" opacity={team.lost ? 0.55 : 1} noOfLines={1}>
      {team.name}
    </Text>
    <Text color="gray.400" fontSize="13px" flex="none">
      {team.record}
    </Text>
    <Text ml="auto" fontSize="20px" fontWeight={700} opacity={team.lost ? 0.55 : 1}>
      {team.score}
    </Text>
  </Flex>
);

const ScoreCard = ({ game }: { game: HomeGame }) => {
  const s = status(game);
  return (
    <Flex
      as="article"
      {...panel}
      p={4}
      direction="column"
      gap={3}
      minW={{ base: "272px", md: 0 }}
      scrollSnapAlign="start"
    >
      <Text color={s.color} fontSize="13px" fontWeight={600} noOfLines={1}>
        {s.text}
      </Text>
      <TeamRow team={game.away} />
      <TeamRow team={game.home} />
      {game.phase === "upcoming" ? (
        game.odds && (
          <Text borderTop="1px solid #33343a" pt={2.5} mt="auto" color="gray.400" fontSize="13px" noOfLines={1}>
            {game.odds}
          </Text>
        )
      ) : (
        <Box borderTop="1px solid #33343a" pt={2.5} mt="auto">
          <Text as={Link} to={`/boxscore/${game.id}`} color={ORANGE} fontSize="13px" fontWeight={600} _hover={{ color: "#ffb84d" }}>
            {game.phase === "live" ? "Live box score →" : "Box score →"}
          </Text>
        </Box>
      )}
    </Flex>
  );
};

// Phones: one swipeable row. Wider screens: a grid, three or four across.
const rowProps = {
  display: { base: "flex", md: "grid" },
  gridTemplateColumns: { md: "repeat(auto-fill, minmax(300px, 1fr))" },
  gap: 4,
  overflowX: { base: "auto", md: "visible" },
  scrollSnapType: { base: "x mandatory", md: "none" },
  mx: { base: -4, md: 0 },
  px: { base: 4, md: 0 },
  pb: { base: 1, md: 0 },
} as const;

const ScoreCards = () => {
  const { todays, yesterdays, isLoading, isError } = useHomeGames();

  // Today's games, then yesterday's results to fill out a quiet day.
  const games = [...todays, ...yesterdays].slice(0, Math.max(todays.length, 6));

  return (
    <Box as="section" aria-labelledby="scores-heading">
      <Flex align="baseline" justify="space-between" gap={3} mb={3.5} wrap="wrap">
        <Text as="h1" id="scores-heading" fontSize={{ base: "22px", md: "26px" }} fontWeight={700}>
          Scores
        </Text>
        <Text as={Link} to="/scoreboard" color={ORANGE} fontSize="14px" fontWeight={600} _hover={{ color: "#ffb84d" }}>
          Full scoreboard →
        </Text>
      </Flex>
      {isLoading ? (
        <Grid {...rowProps}>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} height="150px" borderRadius="12px" minW={{ base: "272px", md: 0 }} startColor="#2a2b31" endColor="#33343a" />
          ))}
        </Grid>
      ) : isError ? (
        <Text color="red.300">Couldn't load games. Try again in a minute.</Text>
      ) : games.length === 0 ? (
        <Box {...panel} p={6} color="gray.400">
          No games today or yesterday.{" "}
          <Text as={Link} to="/scoreboard" color={ORANGE} fontWeight={600}>
            Browse the scoreboard →
          </Text>
        </Box>
      ) : (
        <Grid {...rowProps}>
          {games.map((g) => (
            <ScoreCard key={g.id} game={g} />
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default ScoreCards;
