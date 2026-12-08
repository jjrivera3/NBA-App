import { Box, Flex, Grid, Image, Select, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import nbaTeams from "../../data/nbateams";
import { SIDE_COLORS } from "../../utils/compare";
import { ratingTier } from "../../utils/ratingTier";
import { TeamRating, TeamRow } from "../../utils/teamCompare";
import { teamLogo } from "../../utils/teamLogo";
import { nickname, ordinal, teamsByAbv } from "../../utils/teams";
import { ORANGE, panel } from "../Home/panel";

export interface TeamSide {
  abv: string; // ours ("GSW")
  row: TeamRow;
  rating: TeamRating;
  confRank: number;
}

const TEAMS = [...nbaTeams].sort((a, b) => a.name.localeCompare(b.name));

const TeamSelect = ({ value, onPick, label }: { value?: string; onPick: (abv: string) => void; label: string }) => (
  <Select
    aria-label={label}
    value={value ?? ""}
    onChange={(e) => e.target.value && onPick(e.target.value)}
    size="sm"
    w={{ base: "100%", md: "190px" }}
    bg="#1b1c20"
    borderColor="#3a3b42"
    borderRadius="999px"
    fontWeight={600}
    fontSize="13px"
    sx={{ option: { bg: "#1b1c20" } }}
  >
    {!value && <option value="">Pick a team…</option>}
    {TEAMS.map((t) => (
      <option key={t.info.abbrev} value={t.info.abbrev}>
        {t.name}
      </option>
    ))}
  </Select>
);

const Team2K = ({ rating, size }: { rating: number | null; size: "lg" | "sm" }) => {
  const [ink, bg] = rating ? ratingTier(rating) : ["#a3a3ab", "#33343a"];
  return (
    <Box textAlign="center" flex="none" title="Average NBA 2K overall of the team's 8 best-rated players">
      {size === "lg" && (
        <Text fontSize="11px" fontWeight={600} color="gray.400" letterSpacing="0.06em">
          TEAM 2K
        </Text>
      )}
      <Text
        fontSize={size === "lg" ? "34px" : "18px"}
        fontWeight={700}
        lineHeight={size === "lg" ? 1.3 : 1.5}
        color={ink}
        bg={bg}
        borderRadius={size === "lg" ? "10px" : "8px"}
        px={size === "lg" ? 3 : 2.5}
      >
        {rating?.toFixed(1) ?? "—"}
      </Text>
      {size === "lg" && (
        <Text fontSize="11px" color="gray.500" mt={1}>
          top 8 avg
        </Text>
      )}
    </Box>
  );
};

const Side = ({ team, side, onPick }: { team: TeamSide | null; side: 0 | 1; onPick: (abv: string) => void }) => {
  const right = side === 1;
  const label = right ? "Team 2" : "Team 1";
  if (!team) {
    return (
      <Flex direction="column" justify="center" gap={3} px={{ base: 3, md: 7 }} py={{ base: 4, md: 7 }} minH={{ md: "150px" }}>
        <Text fontSize="13px" fontWeight={600} color={SIDE_COLORS[side]}>
          {label}
        </Text>
        <TeamSelect onPick={onPick} label={label} />
      </Flex>
    );
  }
  const info = teamsByAbv.get(team.abv);
  const color = info?.info.colors[0] ?? "#33343a";
  const record = `${team.row.wins}-${team.row.loss}`;
  const seed = team.confRank ? `${ordinal(team.confRank)} in ${team.row.conferenceAbv}` : "";
  const to = `/${team.abv.toLowerCase()}`;

  return (
    <>
      {/* Desktop */}
      <Flex
        display={{ base: "none", md: "flex" }}
        direction={right ? "row-reverse" : "row"}
        align="center"
        h="100%"
        gap={{ md: 3, xl: 5 }}
        px={{ md: 5, xl: 7 }}
        py={6}
        textAlign={right ? "right" : "left"}
        bg={`linear-gradient(${right ? 260 : 100}deg, ${color}55 0%, #26272c 85%)`}
      >
        <Image src={teamLogo(team.abv, 200)} alt="" boxSize={{ md: "72px", xl: "96px" }} objectFit="contain" flex="none" />
        <Box flex="1" minW={0}>
          <Text fontSize="14px" color="gray.300">
            {team.row.teamCity}
          </Text>
          <Text
            as={Link}
            to={to}
            display="block"
            fontSize={{ md: "24px", xl: "30px" }}
            fontWeight={700}
            lineHeight={1.15}
            _hover={{ textDecoration: "underline" }}
          >
            {info ? nickname(info.name) : team.row.teamName}
          </Text>
          <Text fontSize="14px" color="gray.400" mt={0.5}>
            {[record, seed].filter(Boolean).join(" · ")}
          </Text>
          <Box mt={3} ml={right ? "auto" : 0} w="fit-content">
            <TeamSelect value={team.abv} onPick={onPick} label={`Change ${label.toLowerCase()}`} />
          </Box>
        </Box>
        <Team2K rating={team.rating.overall} size="lg" />
      </Flex>

      {/* Phone */}
      <Flex
        display={{ base: "flex", md: "none" }}
        direction="column"
        align="center"
        textAlign="center"
        h="100%"
        px={3}
        pt={3.5}
        pb={3}
        gap={1}
        bg={`linear-gradient(180deg, ${color}77 0%, #26272c 70%)`}
      >
        <Image src={teamLogo(team.abv, 200)} alt="" boxSize="64px" objectFit="contain" />
        <Text as={Link} to={to} fontSize="15px" fontWeight={700} noOfLines={2}>
          {info?.name ?? team.row.teamName}
        </Text>
        <Text fontSize="12px" color="gray.400">
          {[record, seed].filter(Boolean).join(" · ")}
        </Text>
        <Team2K rating={team.rating.overall} size="sm" />
        <Box mt={1} w="100%">
          <TeamSelect value={team.abv} onPick={onPick} label={`Change ${label.toLowerCase()}`} />
        </Box>
      </Flex>
    </>
  );
};

interface Props {
  left: TeamSide | null;
  right: TeamSide | null;
  onPick: (side: 0 | 1, abv: string) => void;
  /** "Tonight · 4:00 PM PST" when they meet again this season. */
  next: string | null;
  tally: { stats: [number, number]; groups: [number, number] } | null;
}

/** Both teams facing each other, with when they meet and who leads in between. */
const TeamMatchupHeader = ({ left, right, onPick, next, tally }: Props) => (
  <Grid {...panel} borderRadius="14px" templateColumns={{ base: "1fr 1fr", md: "1fr 210px 1fr" }} sx={{ "& > *": { minW: 0 } }}>
    <Box borderLeftRadius="14px" overflow="hidden" h="100%">
      <Side team={left} side={0} onPick={(abv) => onPick(0, abv)} />
    </Box>
    <Flex
      display={{ base: "none", md: "flex" }}
      direction="column"
      align="center"
      justify="center"
      gap={2}
      borderX="1px solid #33343a"
      p={4}
      textAlign="center"
    >
      {next ? (
        <Text fontSize="11px" fontWeight={700} color={ORANGE} letterSpacing="0.06em" textTransform="uppercase">
          {next}
        </Text>
      ) : (
        <Flex boxSize="52px" borderRadius="50%" bg="#1b1c20" border="1px solid #3a3b42" align="center" justify="center" fontWeight={700} color={ORANGE}>
          VS
        </Flex>
      )}
      {tally && (
        <>
          <Text fontSize="11px" color="gray.400" textTransform="uppercase" letterSpacing="0.06em" fontWeight={600} mt={1}>
            Who leads
          </Text>
          <Grid templateColumns="36px 74px 36px" alignItems="center" rowGap={1}>
            {(
              [
                ["stats", tally.stats],
                ["2K groups", tally.groups],
              ] as const
            ).map(([label, [a, b]]) => (
              <Box key={label} display="contents">
                <Text fontSize="20px" fontWeight={700} color={SIDE_COLORS[0]}>
                  {a}
                </Text>
                <Text fontSize="12px" color="gray.400">
                  {label}
                </Text>
                <Text fontSize="20px" fontWeight={700} color={SIDE_COLORS[1]}>
                  {b}
                </Text>
              </Box>
            ))}
          </Grid>
        </>
      )}
    </Flex>
    <Box borderRightRadius="14px" overflow="hidden" h="100%" borderLeft={{ base: "1px solid #33343a", md: "none" }}>
      <Side team={right} side={1} onPick={(abv) => onPick(1, abv)} />
    </Box>
  </Grid>
);

export default TeamMatchupHeader;
