import { Box, Flex, IconButton, Image, Skeleton, Text } from "@chakra-ui/react";
import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { Link } from "react-router-dom";
import useHomeGames, { HomeGame, HomeGameTeam } from "../../hooks/useHomeGames";
import { teamLogo } from "../../utils/teamLogo";
import { ORANGE, panel } from "./panel";

const timeFmt = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});
const dateFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

const RED = "#ff5a5a";
const CARD_W = { base: "300px", md: "320px" };

/** "4:00 PM PST" → ["4:00 PM", "PST"] */
const tipOff = (d: Date) => {
  const parts = timeFmt.formatToParts(d);
  const zone = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
  const time = parts
    .filter((p) => p.type !== "timeZoneName")
    .map((p) => p.value)
    .join("")
    .trim();
  return [time, zone];
};

const Pill = ({ game }: { game: HomeGame }) => {
  const [text, color, bg, line] =
    game.phase === "live"
      ? [`● LIVE · ${game.detail}`, RED, "rgba(255,90,90,0.12)", "rgba(255,90,90,0.45)"]
      : game.phase === "upcoming"
        ? ["TONIGHT", ORANGE, "rgba(248,153,29,0.12)", "rgba(248,153,29,0.45)"]
        : [game.detail.toUpperCase(), "#c9c9cf", "#33343a", "#33343a"];
  return (
    <Text
      as="span"
      alignSelf="flex-start"
      fontSize="11px"
      fontWeight={700}
      letterSpacing="0.06em"
      borderRadius="full"
      px="9px"
      py="3px"
      color={color}
      bg={bg}
      border={`1px solid ${line}`}
      noOfLines={1}
    >
      {text}
    </Text>
  );
};

const TeamRow = ({ team }: { team: HomeGameTeam }) => (
  <Flex align="center" gap={3} minW={0}>
    <Image src={teamLogo(team.abv)} alt="" boxSize={{ base: "30px", md: "34px" }} objectFit="contain" flex="none" />
    <Text fontWeight={600} fontSize="16px" opacity={team.lost ? 0.55 : 1} noOfLines={1}>
      {team.name}
    </Text>
    <Text color="gray.400" fontSize="13px" flex="none" whiteSpace="nowrap">
      {team.record}
    </Text>
    {team.score !== null && (
      <Text ml="auto" fontSize="20px" fontWeight={700} opacity={team.lost ? 0.55 : 1}>
        {team.score}
      </Text>
    )}
  </Flex>
);

const ScoreCard = ({ game }: { game: HomeGame }) => {
  const upcoming = game.phase === "upcoming";
  const [time, zone] = tipOff(game.start);
  return (
    <Flex
      as="article"
      {...panel}
      borderColor={upcoming ? "rgba(248,153,29,0.35)" : "#33343a"}
      px={{ base: 4, md: "18px" }}
      py="14px"
      direction="column"
      gap={2.5}
      w={CARD_W}
      flex="none"
      scrollSnapAlign="start"
    >
      <Pill game={game} />
      <Flex align="center" gap={3}>
        <Flex direction="column" gap={2.5} flex="1" minW={0}>
          <TeamRow team={game.away} />
          <TeamRow team={game.home} />
        </Flex>
        {upcoming && (
          <Flex direction="column" align="flex-end" textAlign="right" pl={{ base: 3, md: 3.5 }} borderLeft="1px solid #33343a" alignSelf="stretch" justify="center" flex="none">
            <Text fontSize={{ base: "19px", md: "22px" }} fontWeight={700} lineHeight={1.1} whiteSpace="nowrap">
              {time}
            </Text>
            <Text fontSize="12px" color="gray.400" mt="3px">
              {zone}
            </Text>
            {game.tv && (
              <Text fontSize="12px" color="gray.300" mt="2px" noOfLines={1} maxW="110px">
                {game.tv}
              </Text>
            )}
          </Flex>
        )}
      </Flex>
      <Box borderTop="1px solid #33343a" pt={2.5} mt="auto" fontSize="13px" minH="30px">
        {upcoming ? (
          <Text color="gray.400" noOfLines={1}>
            {game.odds}
          </Text>
        ) : (
          <Text as={Link} to={`/boxscore/${game.id}`} color={ORANGE} fontWeight={600} _hover={{ color: "#ffb84d" }}>
            {game.phase === "live" ? "Live box score →" : "Box score →"}
          </Text>
        )}
      </Box>
    </Flex>
  );
};

/** A quiet marker between today's games and yesterday's finals. */
const Divider = ({ first }: { first: boolean }) => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return (
    <Flex direction="column" justify="center" gap={1} flex="none" pl={first ? 0 : 3.5} borderLeft={first ? "none" : "1px solid #3a3b42"} whiteSpace="nowrap">
      <Text fontSize="12px" fontWeight={700} letterSpacing="0.08em" color="gray.300">
        LAST NIGHT
      </Text>
      <Text fontSize="12px" color="gray.400">
        {dateFmt.format(date)}
      </Text>
    </Flex>
  );
};

const arrowProps = {
  position: "absolute",
  top: "50%",
  transform: "translateY(-50%)",
  isRound: true,
  size: "md",
  bg: "#2f3037",
  color: "white",
  border: "1px solid #3a3b42",
  boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
  _hover: { bg: "#3a3b42" },
  display: { base: "none", md: "inline-flex" },
} as const;

/** One scrolling row; on desktop, arrows at the ends page through it. */
const Slider = ({ children, count }: { children: ReactNode; count: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ prev: false, next: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEnds({
      prev: el.scrollLeft > 4,
      next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, count]);

  const page = (dir: number) => ref.current?.scrollBy({ left: dir * 668, behavior: "smooth" });

  return (
    <Box position="relative">
      <Flex
        ref={ref}
        onScroll={measure}
        gap={{ base: 3, md: "14px" }}
        overflowX="auto"
        scrollSnapType="x mandatory"
        mx={{ base: -4, md: 0 }}
        px={{ base: 4, md: 0 }}
        pb={1}
        sx={{
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
        }}
      >
        {children}
      </Flex>
      {ends.prev && <IconButton aria-label="Earlier games" icon={<FaChevronLeft />} left="-18px" onClick={() => page(-1)} {...arrowProps} />}
      {ends.next && <IconButton aria-label="More games" icon={<FaChevronRight />} right="-18px" onClick={() => page(1)} {...arrowProps} />}
    </Box>
  );
};

const ScoreCards = () => {
  const { todays, yesterdays, isLoading, isError } = useHomeGames();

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
        <Flex gap={{ base: 3, md: "14px" }} overflow="hidden" mx={{ base: -4, md: 0 }} px={{ base: 4, md: 0 }}>
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} h="168px" w={CARD_W} flex="none" borderRadius="12px" startColor="#2a2b31" endColor="#33343a" />
          ))}
        </Flex>
      ) : isError ? (
        <Text color="red.300">Couldn't load games. Try again in a minute.</Text>
      ) : todays.length + yesterdays.length === 0 ? (
        <Box {...panel} p={6} color="gray.400">
          No games today or yesterday.{" "}
          <Text as={Link} to="/scoreboard" color={ORANGE} fontWeight={600}>
            Browse the scoreboard →
          </Text>
        </Box>
      ) : (
        <Slider count={todays.length + yesterdays.length}>
          {todays.map((g) => (
            <ScoreCard key={g.id} game={g} />
          ))}
          {yesterdays.length > 0 && <Divider first={todays.length === 0} />}
          {yesterdays.map((g) => (
            <ScoreCard key={g.id} game={g} />
          ))}
        </Slider>
      )}
    </Box>
  );
};

export default ScoreCards;
