import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";
import Player from "../entities/Player";
import useDepthChart, { DepthChartPlayer } from "../hooks/useDepthChart";
import useTeamColor from "../hooks/useTeamColor";
import useTeamRoster from "../hooks/useTeamRoster";
import { forWhiteText } from "../utils/color";
import { parseInjury } from "../utils/injury";
import { headshot, playerAvatar, playerPath } from "../utils/players";
import { teamsByAbv } from "../utils/teams";
import { ORANGE, panel } from "./Home/panel";
import RatingPill from "./Team/RatingPill";
import TeamHeading from "./TeamHeading";
import TeamHeadingSkeleton from "./skeletons/TeamHeadSkeleton";

const POSITIONS = [
  ["PG", "Point guard"],
  ["SG", "Shooting guard"],
  ["SF", "Small forward"],
  ["PF", "Power forward"],
  ["C", "Center"],
] as const;

interface Slot {
  name: string;
  player?: Player;
  out: boolean;
  /** "29.5 PPG", or the injury when the player is out. */
  line: string;
}

const toSlot = (entry: DepthChartPlayer, byId: Map<string, Player>): Slot => {
  const player = byId.get(entry.playerID);
  const injury = parseInjury(player?.injury);
  const out = injury?.status === "out";
  const pts = Number(player?.stats?.pts);
  return {
    name: player?.espnName || entry.longName,
    player,
    out,
    line: out ? injury?.note.split(" · ")[0] || "Injured" : pts || pts === 0 ? `${pts.toFixed(1)} PPG` : "",
  };
};

/** Links to the player page when we know who it is. */
const PlayerLink = ({ slot, children, ...rest }: { slot: Slot; children: ReactNode } & Record<string, unknown>) =>
  slot.player ? (
    <Box as={Link} to={playerPath(slot.player)} display="block" _hover={{ bg: "#2c2d33" }} {...rest}>
      {children}
    </Box>
  ) : (
    <Box {...rest}>{children}</Box>
  );

const Shot = ({ slot, w, h }: { slot: Slot; w: string; h: string }) => (
  <Box w={w} h={h} flex="none" borderRadius="6px" overflow="hidden" bg="#1b1c20">
    <Image src={slot.player ? headshot(slot.player) : playerAvatar} fallbackSrc={playerAvatar} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" />
  </Box>
);

const OutTag = () => (
  <Text as="span" fontWeight={700} color="#feb2b2">
    OUT
  </Text>
);

/** One position: the starter's card, then the order off the bench. */
const PositionCard = ({ pos, label, slots, tint }: { pos: string; label: string; slots: Slot[]; tint: string }) => {
  const [starter, ...bench] = slots;
  if (!starter) return null;
  const s = starter.player;
  return (
    <Box as="section" aria-label={label} {...panel} overflow="hidden">
      {/* Desktop: position header, starter card, bench rows */}
      <Box display={{ base: "none", lg: "block" }}>
        <Flex align="baseline" gap={2} px={4} py={3} borderBottom="1px solid #33343a">
          <Text fontSize="18px" fontWeight={700} color={ORANGE}>
            {pos}
          </Text>
          <Text fontSize="13px" color="gray.400">
            {label}
          </Text>
        </Flex>
        <PlayerLink slot={starter} p={4} borderBottom="1px solid #33343a" bg={`linear-gradient(180deg, ${tint}59, ${tint}00)`} opacity={starter.out ? 0.6 : 1}>
          <Flex justify="space-between" align="flex-start">
            <Text fontSize="11px" fontWeight={700} color="gray.400" letterSpacing="0.06em">
              STARTER
            </Text>
            <RatingPill rating={s?.rating?.overallAttribute} small />
          </Flex>
          <Image
            src={s ? headshot(s) : playerAvatar}
            fallbackSrc={playerAvatar}
            alt=""
            display="block"
            w="120px"
            h="88px"
            objectFit="cover"
            objectPosition="top"
            mx="auto"
            mt={1.5}
            mb={2}
          />
          <Text fontSize="16px" fontWeight={700} textAlign="center" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
            {starter.name}
          </Text>
          <Text fontSize="13px" color="gray.400" textAlign="center" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
            {starter.out ? (
              <>
                <OutTag /> · {starter.line}
              </>
            ) : (
              [s?.jerseyNum ? `#${s.jerseyNum}` : "", starter.line, s?.stats?.mins ? `${Number(s.stats.mins).toFixed(1)} MIN` : ""].filter(Boolean).join(" · ")
            )}
          </Text>
        </PlayerLink>
        {bench.map((b, i) => (
          <PlayerLink key={i} slot={b} borderTop={i ? "1px solid #303137" : "0"} opacity={b.out ? 0.55 : 1}>
            <Flex align="center" gap={2.5} px={3.5} py={2.5}>
              <Text w="12px" fontSize="12px" fontWeight={700} color="gray.500" flex="none">
                {i + 2}
              </Text>
              <Shot slot={b} w="38px" h="28px" />
              <Box flex="1" minW={0}>
                <Text fontSize="13px" fontWeight={600} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                  {b.name}
                </Text>
                <Text fontSize="11px" color="gray.400" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                  {b.out ? (
                    <>
                      <OutTag /> · {b.line}
                    </>
                  ) : (
                    b.line
                  )}
                </Text>
              </Box>
              <RatingPill rating={b.player?.rating?.overallAttribute} small />
            </Flex>
          </PlayerLink>
        ))}
      </Box>

      {/* Phone: starter row, bench as one wrapped line */}
      <Box display={{ base: "block", lg: "none" }}>
        <PlayerLink slot={starter} borderBottom="1px solid #33343a" opacity={starter.out ? 0.6 : 1}>
          <Flex align="center" gap={3} p={3}>
            <Text w="30px" fontSize="16px" fontWeight={700} color={ORANGE} flex="none">
              {pos}
            </Text>
            <Shot slot={starter} w="48px" h="35px" />
            <Box flex="1" minW={0}>
              <Text fontSize="15px" fontWeight={700} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                {starter.name}
              </Text>
              <Text fontSize="12px" color="gray.400">
                {starter.out ? (
                  <>
                    <OutTag /> · {starter.line}
                  </>
                ) : (
                  ["Starter", starter.line].filter(Boolean).join(" · ")
                )}
              </Text>
            </Box>
            <RatingPill rating={s?.rating?.overallAttribute} small />
          </Flex>
        </PlayerLink>
        <Flex wrap="wrap" gap="4px 12px" pl="54px" pr={3} pt={2} pb={2.5} fontSize="12px" color="gray.300">
          {bench.map((b, i) => {
            const body = (
              <>
                <Text as="span" color="gray.500" fontWeight={700}>
                  {i + 2}
                </Text>{" "}
                {b.name}
                {b.out && (
                  <>
                    {" "}
                    <OutTag />
                  </>
                )}
              </>
            );
            return b.player ? (
              <Text as={Link} key={i} to={playerPath(b.player)} whiteSpace="nowrap" opacity={b.out ? 0.55 : 1} _hover={{ color: "white" }}>
                {body}
              </Text>
            ) : (
              <Text as="span" key={i} whiteSpace="nowrap" opacity={b.out ? 0.55 : 1}>
                {body}
              </Text>
            );
          })}
        </Flex>
      </Box>
    </Box>
  );
};

/** The team page's Depth Chart tab: each position's starter and backups. */
const DepthChart = () => {
  const { teamAbv = "" } = useParams<{ teamAbv: string }>();
  const teamId = teamsByAbv.get(teamAbv.toUpperCase())?.teamId ?? null;
  const teamColor = useTeamColor(teamId);
  const { team, players, isLoading: teamLoading } = useTeamRoster(teamId);
  const { data, isLoading: depthLoading, isError } = useDepthChart(teamId ?? "");

  const chart = data?.body?.find((t) => t.teamID === teamId)?.depthChart;
  const byId = new Map(players.map((p) => [p.playerID, p]));
  const tint = forWhiteText(teamColor || "#1d428a");

  return (
    <>
      {teamLoading ? (
        <TeamHeadingSkeleton />
      ) : (
        team && (
          <TeamHeading
            teamCity={team.teamCity}
            teamName={team.teamName}
            conference={team.conference}
            espnLogo1={team.espnLogo1}
            wins={team.wins}
            loss={team.loss}
            firstColor={teamColor || "#000000"}
            teamAbv={teamAbv}
          />
        )
      )}

      {teamLoading || depthLoading ? (
        <Grid templateColumns={{ base: "1fr", lg: "repeat(5, minmax(0, 1fr))" }} gap={{ base: 3, lg: "14px" }}>
          {POSITIONS.map(([pos]) => (
            <Box key={pos} {...panel} h={{ base: "110px", lg: "460px" }} />
          ))}
        </Grid>
      ) : chart ? (
        <Box pb={{ base: 6, md: 12 }}>
          <Flex align="baseline" justify="space-between" gap={4} mb={{ base: 3, lg: "14px" }}>
            <Text as="h2" fontSize={{ base: "16px", md: "20px" }} fontWeight={700}>
              Depth chart{" "}
              <Text as="span" display={{ base: "none", md: "inline" }} fontSize="15px" color="gray.400" fontWeight={500}>
                · starters on top, then the order off the bench
              </Text>
            </Text>
            <Text display={{ base: "none", md: "block" }} fontSize="13px" color="gray.400">
              A player can be listed at more than one position
            </Text>
          </Flex>
          <Grid templateColumns={{ base: "1fr", lg: "repeat(5, minmax(0, 1fr))" }} gap={{ base: 3, lg: "14px" }} alignItems="start">
            {POSITIONS.map(([pos, label]) => (
              <PositionCard key={pos} pos={pos} label={label} slots={(chart[pos] ?? []).map((e) => toSlot(e, byId))} tint={tint} />
            ))}
          </Grid>
        </Box>
      ) : (
        <Text color="gray.400" py={10} textAlign="center">
          {isError ? "Couldn't load the depth chart. Try again in a moment." : "No depth chart for this team yet."}
        </Text>
      )}
    </>
  );
};

export default DepthChart;
