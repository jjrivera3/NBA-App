import { Box, Flex, Heading, SimpleGrid, Skeleton, Text } from "@chakra-ui/react";
import { fromUrlDate, isSameDay, longDate, toUrlDate } from "../../utils/dates";
import { useNavigate, useParams } from "react-router-dom";
import useTodaysGame from "../../hooks/useTodaysGame";
import { gamePhase, tipOff } from "../../utils/games";
import { panel } from "../Home/panel";
import DateStrip, { TodayButton } from "./DateStrip";
import ScoreboardGame, { ScoreboardEvent } from "./ScoreboardGame";
import useDocumentTitle from "../../hooks/useDocumentTitle";

const ORDER = { live: 0, upcoming: 1, final: 2, other: 3 };

/** The Scores page: a date strip and that day's games, two per row. */
const Scoreboard = () => {
  useDocumentTitle("NBA Scores");
  const navigate = useNavigate();
  const { dateParam } = useParams();
  const selected = (dateParam && fromUrlDate(dateParam)) || new Date();

  const { data, isLoading, error } = useTodaysGame(
    {
      year: String(selected.getFullYear()),
      month: String(selected.getMonth() + 1).padStart(2, "0"),
      day: String(selected.getDate()).padStart(2, "0"),
      limit: "0",
    },
    { refetchOnWindowFocus: false, refetchInterval: false, staleTime: 10 * 60 * 1000 }
  );

  const go = (d: Date) => navigate(`/scoreboard/${toUrlDate(d)}`, { replace: true });

  const events = ((data?.events ?? []) as unknown as ScoreboardEvent[])
    .filter((e) => e.status.type.name !== "STATUS_CANCELED")
    .sort((a, b) => ORDER[gamePhase(a.status.type)] - ORDER[gamePhase(b.status.type)]);
  const phases = events.map((e) => gamePhase(e.status.type));
  const live = phases.filter((p) => p === "live").length;
  const finals = phases.filter((p) => p === "final").length;
  const summary =
    events.length === 0
      ? ""
      : [
          `${events.length} game${events.length === 1 ? "" : "s"}`,
          live ? `${live} live` : "",
          finals === events.length ? "all final" : finals ? `${finals} final` : "",
          !live && !finals ? `first tip ${tipOff(events[0].competitions?.[0]?.date)}` : "",
        ]
          .filter(Boolean)
          .join(" · ");

  return (
    <Flex direction="column" gap={{ base: 4, md: 5 }}>
      <Flex align="center" justify="space-between">
        <Heading as="h1" fontSize={{ base: "22px", md: "30px" }} fontWeight={700}>
          Scores
        </Heading>
        {!isSameDay(selected, new Date()) && <TodayButton onClick={() => go(new Date())} />}
      </Flex>

      <DateStrip selected={selected} onChange={go} />

      <Flex align="baseline" gap={3} wrap="wrap" mt={1}>
        <Heading as="h2" fontSize={{ base: "16px", md: "20px" }} fontWeight={700}>
          {longDate(selected)}
          {isSameDay(selected, new Date()) ? " · Today" : ""}
        </Heading>
        <Text color="gray.400" fontSize="14px">
          {summary}
        </Text>
      </Flex>

      {isLoading ? (
        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={5}>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} h="230px" borderRadius="12px" startColor="#26272c" endColor="#2f3037" />
          ))}
        </SimpleGrid>
      ) : error ? (
        <Box {...panel} p={6} color="gray.300">
          Couldn't load games for this day. Try again in a minute.
        </Box>
      ) : events.length === 0 ? (
        <Box {...panel} p={6} color="gray.300">
          No games on {longDate(selected)}.
        </Box>
      ) : (
        <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: 3, md: 5 }}>
          {events.map((e) => (
            <ScoreboardGame key={e.id} event={e} />
          ))}
        </SimpleGrid>
      )}
    </Flex>
  );
};

export default Scoreboard;
