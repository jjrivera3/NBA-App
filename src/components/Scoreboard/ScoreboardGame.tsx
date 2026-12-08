import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import useFindRating from "../../hooks/useFindRating";
import { espnHeadshot, gamePhase, tipOff } from "../../utils/games";
import { ratingTier } from "../../utils/ratingTier";
import { teamLogo } from "../../utils/teamLogo";
import { ORANGE, panel } from "../Home/panel";

interface Leader {
  name: string;
  leaders: { displayValue: string; athlete?: { id?: string; shortName?: string; fullName?: string; displayName?: string } }[];
}
interface Competitor {
  homeAway: string;
  score?: string;
  team: { abbreviation: string; shortDisplayName?: string; displayName?: string };
  records?: { type?: string; name?: string; summary: string }[];
  linescores?: { value: number }[];
  leaders?: Leader[];
}
export interface ScoreboardEvent {
  id: string;
  date?: string;
  status: { type: { name: string; state?: string; shortDetail: string } };
  competitions?: {
    date: string;
    competitors: Competitor[];
    broadcasts?: { names?: string[] }[];
    venue?: { fullName?: string; address?: { city?: string } };
    odds?: { details?: string; overUnder?: number | string }[];
    tickets?: { summary?: string; links?: { href: string }[] }[];
  }[];
}

const OvrBadge = ({ ovr }: { ovr: number }) => {
  const [ink, bg] = ratingTier(ovr);
  return (
    <Text as="span" flex="none" fontSize="12px" fontWeight={700} color={ink} bg={bg} borderRadius="6px" px="7px" lineHeight="20px" title="NBA 2K overall">
      {ovr}
    </Text>
  );
};

const record = (c: Competitor) => c.records?.find((r) => r.type === "total" || r.name === "overall")?.summary ?? c.records?.[0]?.summary ?? "";
const PERIODS = ["1", "2", "3", "4"];

/** One game on the Scores page: final, live or upcoming. */
const ScoreboardGame = ({ event }: { event: ScoreboardEvent }) => {
  const findRating = useFindRating();
  const comp = event.competitions?.[0];
  if (!comp) return null;
  const phase = gamePhase(event.status.type);
  const away = comp.competitors.find((c) => c.homeAway === "away")!;
  const home = comp.competitors.find((c) => c.homeAway === "home")!;
  const started = phase === "live" || phase === "final";
  const tv = (comp.broadcasts ?? []).flatMap((b) => b.names ?? []).join(" / ");
  const odds = comp.odds?.[0];
  const ticket = comp.tickets?.[0];
  const periods = Math.max(4, away.linescores?.length ?? 0);
  const heads = Array.from({ length: periods }, (_, i) => PERIODS[i] ?? `OT${periods > 5 ? i - 3 : ""}`);
  const cols = { base: "1fr 72px", md: `1fr ${started ? `repeat(${periods}, 30px) ` : ""}72px` };

  const status =
    phase === "final" ? event.status.type.shortDetail : phase === "upcoming" ? tipOff(comp.date) : event.status.type.shortDetail;
  const statusColor = phase === "live" ? "#fc8181" : phase === "upcoming" ? ORANGE : "gray.300";

  const leader = (c: Competitor) => {
    const l = c.leaders?.find((x) => x.name === "rating")?.leaders?.[0];
    if (!l) return null;
    const ovr = findRating(l.athlete?.fullName ?? l.athlete?.displayName)?.overallAttribute;
    return { name: l.athlete?.shortName ?? "", head: espnHeadshot(l.athlete?.id), line: l.displayValue, abv: c.team.abbreviation, ovr };
  };
  const leaders = [leader(away), leader(home)].filter(Boolean) as NonNullable<ReturnType<typeof leader>>[];

  const row = (c: Competitor, other: Competitor) => {
    const won = phase === "final" && Number(c.score) > Number(other.score);
    const lost = phase === "final" && !won;
    return (
      <Grid key={c.homeAway} templateColumns={cols} alignItems="center" py={{ base: 1.5, md: 1.5 }}>
        <Flex align="center" gap={2.5} minW={0}>
          <Image src={teamLogo(c.team.abbreviation)} alt="" boxSize={{ base: "28px", md: "32px" }} />
          <Text fontSize={{ base: "15px", md: "16px" }} fontWeight={600} color={lost ? "gray.400" : "white"} noOfLines={1}>
            {c.team.shortDisplayName ?? c.team.abbreviation}
          </Text>
          <Text fontSize="12px" color="gray.400" flex="none">
            {record(c)}
          </Text>
        </Flex>
        {started &&
          heads.map((_, i) => (
            <Text key={i} textAlign="center" fontSize="13px" color="gray.400" display={{ base: "none", md: "block" }}>
              {c.linescores?.[i]?.value ?? ""}
            </Text>
          ))}
        <Text textAlign="right" whiteSpace="nowrap" fontSize={{ base: "20px", md: "22px" }} fontWeight={won || phase === "live" ? 700 : 500} color={lost ? "gray.400" : "white"}>
          {started ? c.score : ""}
          {won && (
            <Text as="span" color={ORANGE} fontSize="11px" ml={1} verticalAlign="middle">
              ◀
            </Text>
          )}
        </Text>
      </Grid>
    );
  };

  return (
    <Flex as="article" direction="column" {...panel}>
      <Flex justify="space-between" align="center" px={{ base: 3.5, md: 5 }} pt={3}>
        <Flex align="center" gap={2}>
          {phase === "live" && <Box boxSize="7px" borderRadius="50%" bg="#fc8181" />}
          <Text fontSize="13px" fontWeight={700} letterSpacing="0.04em" textTransform="uppercase" color={statusColor}>
            {status}
          </Text>
        </Flex>
        <Text fontSize="12px" color="gray.400" noOfLines={1} maxW="60%" textAlign="right">
          {tv}
        </Text>
      </Flex>

      <Box px={{ base: 3.5, md: 5 }} pt={1} pb={2}>
        {started && (
          <Grid templateColumns={cols} fontSize="11px" fontWeight={600} color="gray.500" textAlign="center" display={{ base: "none", md: "grid" }}>
            <span />
            {heads.map((h) => (
              <span key={h}>{h}</span>
            ))}
            <Text textAlign="right">T</Text>
          </Grid>
        )}
        {row(away, home)}
        {row(home, away)}
      </Box>

      {leaders.length > 0 && (
        <Box borderTop="1px solid #33343a" px={{ base: 3.5, md: 5 }} py={3}>
          <Text fontSize="11px" fontWeight={700} color="gray.400" textTransform="uppercase" letterSpacing="0.06em" mb={2} display={{ base: "none", md: "block" }}>
            {started ? "Top performers" : "Players to watch"}
          </Text>
          <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={{ base: 2, md: 3 }}>
            {leaders.map((l, i) => (
              <Flex key={l.abv} align="center" gap={2.5} minW={0} display={{ base: i === 0 ? "flex" : "none", md: "flex" }}>
                <Box w="44px" h="32px" flex="none" borderRadius="6px" overflow="hidden" bg="#1b1c20">
                  {l.head && <Image src={l.head} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" />}
                </Box>
                <Box minW={0}>
                  <Flex align="center" gap={2} minW={0}>
                    <Text fontSize="14px" fontWeight={600} noOfLines={1}>
                      {l.name}{" "}
                      <Text as="span" fontSize="12px" color="gray.400" fontWeight={500}>
                        {l.abv}
                      </Text>
                    </Text>
                    {/* Before tip-off: his 2K overall instead of a season stat line. */}
                    {!started && l.ovr && <OvrBadge ovr={l.ovr} />}
                  </Flex>
                  {started && (
                    <Text fontSize="13px" color="gray.300" noOfLines={1}>
                      {l.line}
                    </Text>
                  )}
                </Box>
              </Flex>
            ))}
          </Grid>
        </Box>
      )}

      <Flex mt="auto" borderTop="1px solid #33343a" px={{ base: 3.5, md: 5 }} py={2.5} align="center" gap={4} fontSize="13px" wrap="wrap">
        {started ? (
          <>
            <Text as={Link} to={`/boxscore/${event.id}`} color={ORANGE} fontWeight={600}>
              {phase === "live" ? "Live box score →" : "Box score →"}
            </Text>
            {comp.venue?.fullName && (
              <Text color="gray.400" display={{ base: "none", md: "block" }}>
                {comp.venue.fullName}
                {comp.venue.address?.city ? `, ${comp.venue.address.city}` : ""}
              </Text>
            )}
          </>
        ) : (
          <>
            {odds?.details && (
              <Text color="gray.300">
                Spread <strong style={{ color: "white" }}>{odds.details}</strong>
                {odds.overUnder ? (
                  <>
                    {" · O/U "}
                    <strong style={{ color: "white" }}>{odds.overUnder}</strong>
                  </>
                ) : null}
              </Text>
            )}
            {comp.venue?.fullName && (
              <Text color="gray.400" display={{ base: "none", md: "block" }}>
                {comp.venue.fullName}
              </Text>
            )}
            {ticket?.links?.[0]?.href && (
              <Text as="a" href={ticket.links[0].href} target="_blank" rel="noopener noreferrer" color={ORANGE} fontWeight={600} ml="auto">
                Tickets{ticket.summary ? ` ${ticket.summary.replace(/^Tickets as low as /, "from ")}` : ""}
              </Text>
            )}
          </>
        )}
      </Flex>
    </Flex>
  );
};

export default ScoreboardGame;
