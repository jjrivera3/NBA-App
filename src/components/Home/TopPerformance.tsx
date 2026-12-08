import { Flex, Image, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import useHomeGames, { HomeGame } from "../../hooks/useHomeGames";
import { ORANGE, panel } from "./panel";

/** The highest scorer across a set of finished games. */
const bestScorer = (games: HomeGame[]) => {
  let best: { game: HomeGame; name: string; headshot?: string; pts: number; team: string } | null = null;
  for (const game of games) {
    for (const c of game.competitors) {
      const top = c.leaders?.find((l) => l.name === "points")?.leaders?.[0];
      const pts = Number(top?.value ?? top?.displayValue);
      if (top?.athlete && pts > (best?.pts ?? -1)) {
        best = { game, name: top.athlete.displayName ?? top.athlete.shortName ?? "", headshot: top.athlete.headshot, pts, team: c.team.abbreviation };
      }
    }
  }
  return best;
};

/** Biggest scoring night from the latest finished games. */
const TopPerformance = () => {
  const { todays, yesterdays } = useHomeGames();
  const finalsToday = todays.filter((g) => g.phase === "final");
  const games = finalsToday.length ? finalsToday : yesterdays.filter((g) => g.phase === "final");
  const best = bestScorer(games);
  if (!best) return null;

  const { away, home } = best.game;
  return (
    <Flex
      as={Link}
      to={`/boxscore/${best.game.id}`}
      {...panel}
      p={5}
      direction="column"
      gap={2.5}
      _hover={{ borderColor: "#4a4b52" }}
    >
      <Text color={ORANGE} fontSize="12px" fontWeight={700} textTransform="uppercase" letterSpacing="0.06em">
        Top performance · {finalsToday.length ? "today" : "last night"}
      </Text>
      <Flex align="center" gap={3.5}>
        {best.headshot && (
          <Image src={best.headshot} alt="" boxSize="56px" borderRadius="full" objectFit="cover" bg="#1b1c20" flex="none" />
        )}
        <Flex direction="column" minW={0}>
          <Text fontWeight={600} fontSize="17px" noOfLines={1}>
            {best.name}
          </Text>
          <Text color="gray.400" fontSize="13px" noOfLines={1}>
            {away.abv} {away.score}, {home.abv} {home.score}
          </Text>
        </Flex>
        <Text ml="auto" fontSize="30px" fontWeight={700} lineHeight={1} flex="none">
          {best.pts}
          <Text as="span" fontSize="13px" color="gray.400" fontWeight={500}>
            {" "}PTS
          </Text>
        </Text>
      </Flex>
    </Flex>
  );
};

export default TopPerformance;
