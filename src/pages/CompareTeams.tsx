import { Box, Button, Flex, Grid, Heading, HStack, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CompareSwitch from "../components/Compare/CompareSwitch";
import { FormCard, MeetingsCard, TeamGroupsCard, TeamRadarCard, TeamStatsCard, TopPlayersCard } from "../components/Compare/TeamCompareCards";
import TeamMatchupHeader, { TeamSide } from "../components/Compare/TeamMatchupHeader";
import { panel } from "../components/Home/panel";
import nbaTeams from "../data/nbateams";
import Player from "../entities/Player";
import useFindRating from "../hooks/useFindRating";
import useHomeGames from "../hooks/useHomeGames";
import useTeamInfo from "../hooks/useTeamInfo";
import useTeamScheduleScores from "../hooks/useTeamScheduleScores";
import { GROUP_NAMES, leader } from "../utils/compare";
import { seasonLabel } from "../utils/season";
import {
  conferenceRank,
  gamesPlayed,
  leagueRank,
  meetings,
  ScheduleGame,
  scheduleForm,
  scoringStat,
  TEAM_STAT_ROWS,
  teamRating,
  TeamRow,
  teamStats,
} from "../utils/teamCompare";
import { espnTeamCode } from "../utils/teamLogo";
import { toTank01Abv } from "../utils/teams";
import useDocumentTitle from "../hooks/useDocumentTitle";

/** Our abbreviation ("GSW") for any feed's spelling ("GS", "gsw"). */
const ourAbv = (abv: string | null) => (abv ? (nbaTeams.find((t) => espnTeamCode(t.info.abbrev) === espnTeamCode(abv))?.info.abbrev ?? null) : null);

const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });
const dayFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });

const nextText = (d: Date) => {
  const today = new Date().toDateString() === d.toDateString();
  return `${today ? "Play tonight" : `Next: ${dayFmt.format(d)}`} · ${timeFmt.format(d)}`;
};

const schedule = (data: unknown): ScheduleGame[] => {
  const list = (data as { body?: { schedule?: unknown } } | undefined)?.body?.schedule;
  return Array.isArray(list) ? (list as ScheduleGame[]) : [];
};

/**
 * Compare two teams: per-game stats with NBA ranks, form, head-to-head and
 * their rosters' NBA 2K ratings. Teams live in the URL (?t1=bos&t2=atl).
 */
const CompareTeams = () => {
  useDocumentTitle("Compare Teams");
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<"stats" | "form" | "twok">("stats");
  const findRating = useFindRating();
  const { data, isLoading, isError } = useTeamInfo(); // every team, with rosters (shared cache)
  const { todays } = useHomeGames();

  const rows = useMemo(() => (Array.isArray(data?.body) ? (data.body as unknown as TeamRow[]) : []), [data]);
  const a = ourAbv(params.get("t1")),
    b = ourAbv(params.get("t2"));

  const side = (abv: string | null): TeamSide | null => {
    if (!abv) return null;
    const row = rows.find((t) => t.teamAbv === toTank01Abv(abv));
    if (!row) return null;
    const players = Object.values(row.Roster ?? {}).map((p: Player) => ({ ...p, rating: findRating(p.espnName) ?? findRating(p.longName) }));
    return { abv, row, rating: teamRating(players), confRank: conferenceRank(rows, row) };
  };
  const left = side(a),
    right = side(b);

  const tankA = a ? toTank01Abv(a) : "",
    tankB = b ? toTank01Abv(b) : "";
  const schedA = schedule(useTeamScheduleScores(tankA).data);
  const schedB = schedule(useTeamScheduleScores(tankB).data);

  const setPair = (x: string | null, y: string | null) => {
    const next = new URLSearchParams();
    if (x) next.set("t1", x.toLowerCase());
    if (y) next.set("t2", y.toLowerCase());
    setParams(next, { replace: true });
  };

  // Tonight's games make good starting points.
  const tonight = todays.map((g) => [ourAbv(g.away.abv), ourAbv(g.home.abv)] as const).filter((p): p is readonly [string, string] => !!p[0] && !!p[1]);

  const both = left && right;
  const stats = both ? ([teamStats(left.row), teamStats(right.row)] as const) : null;
  const ranks = both
    ? ([left, right].map((t) =>
        Object.fromEntries(
          (["ppg", "oppg", "diff"] as const).map((k) => [
            k,
            leagueRank(rows, t.row, (r) => {
              const v = scoringStat(r, k);
              return v === null ? null : k === "oppg" ? -v : v; // fewest allowed ranks 1st
            }),
          ]),
        ),
      ) as [Record<string, number | null>, Record<string, number | null>])
    : null;
  const games = both ? meetings(schedA, tankA, tankB) : [];
  const upcoming = games.find((g) => !g.done && g.date.getTime() > Date.now() - 3 * 60 * 60 * 1000);

  const tally = (() => {
    if (!both || !stats) return null;
    const count = (pairs: [number | null, number | null, boolean?][]) => {
      const c: [number, number] = [0, 0];
      for (const [l, r, low] of pairs) {
        const w = leader(l, r, low);
        if (w) c[w < 0 ? 0 : 1]++;
      }
      return c;
    };
    return {
      stats: count(TEAM_STAT_ROWS.map((s) => [stats[0][s.key], stats[1][s.key], s.lowerIsBetter])),
      groups: count(GROUP_NAMES.map((_, i) => [left.rating.groups[i] ?? null, right.rating.groups[i] ?? null])),
    };
  })();

  return (
    <Flex direction="column" gap={{ base: 4, md: 6 }}>
      <Flex align="flex-end" justify="space-between" gap={4} wrap="wrap">
        <Box>
          <Heading as="h1" fontSize={{ base: "22px", md: "30px" }} fontWeight={700}>
            Compare teams
          </Heading>
          <Text mt={1} color="gray.400" fontSize="15px" display={{ base: "none", md: "block" }}>
            {seasonLabel(undefined, true)} team stats, form and NBA 2K roster ratings, side by side.
          </Text>
        </Box>
        <Flex gap={3} align="center">
          <CompareSwitch active="teams" />
          {(a || b) && (
            <Button
              size={{ base: "sm", md: "md" }}
              onClick={() => setPair(b, a)}
              bg="#26272c"
              border="1px solid #3a3b42"
              color="white"
              borderRadius="10px"
              fontWeight={600}
              _hover={{ bg: "#2f3037" }}
            >
              ⇄ Swap{" "}
              <Box as="span" display={{ base: "none", md: "inline" }} ml={1}>
                sides
              </Box>
            </Button>
          )}
        </Flex>
      </Flex>

      <TeamMatchupHeader
        left={left}
        right={right}
        onPick={(s, abv) => (s === 0 ? setPair(abv, b) : setPair(a, abv))}
        next={upcoming ? nextText(upcoming.date) : null}
        tally={tally}
      />
      {upcoming && (
        <Text
          display={{ base: "block", md: "none" }}
          mt={-2}
          textAlign="center"
          fontSize="12px"
          fontWeight={700}
          color="#f8991d"
          letterSpacing="0.06em"
          textTransform="uppercase"
        >
          {nextText(upcoming.date)}
        </Text>
      )}

      {isError ? (
        <Text color="red.300">Couldn't load teams. Try again in a minute.</Text>
      ) : !both || !stats || !ranks ? (
        <Box {...panel} px={{ base: 4, md: 6 }} py={5}>
          <Text fontSize="15px" color="gray.300">
            {isLoading ? "Loading teams…" : "Pick two teams to see their stats, form and 2K rosters side by side."}
          </Text>
          {tonight.length > 0 && (
            <>
              <Text mt={4} mb={2.5} fontSize="12px" fontWeight={700} color="gray.400" textTransform="uppercase" letterSpacing="0.06em">
                Tonight's games
              </Text>
              <Flex gap={2.5} wrap="wrap">
                {tonight.map(([x, y]) => (
                  <Button
                    key={x + y}
                    onClick={() => setPair(x, y)}
                    size="sm"
                    bg="#1b1c20"
                    border="1px solid #3a3b42"
                    color="gray.100"
                    borderRadius="999px"
                    fontWeight={600}
                    _hover={{ bg: "#2f3037" }}
                  >
                    {x} @ {y}
                  </Button>
                ))}
              </Flex>
            </>
          )}
        </Box>
      ) : (
        <>
          {/* Phones: one section at a time */}
          <HStack as="nav" aria-label="Compare view" spacing={6} borderBottom="1px solid #33343a" display={{ base: "flex", md: "none" }}>
            {(
              [
                ["stats", "Team stats"],
                ["form", "Form"],
                ["twok", "2K roster"],
              ] as const
            ).map(([k, label]) => (
              <Box
                as="button"
                key={k}
                onClick={() => setView(k)}
                aria-pressed={view === k}
                pb={2.5}
                mb="-1px"
                fontSize="15px"
                fontWeight={view === k ? 600 : 500}
                color={view === k ? "white" : "gray.400"}
                borderBottom="3px solid"
                borderColor={view === k ? "#f8991d" : "transparent"}
              >
                {label}
              </Box>
            ))}
          </HStack>

          <Grid templateColumns={{ base: "1fr", lg: "1fr 420px" }} gap={{ base: 4, md: 6 }} alignItems="start">
            <Flex direction="column" gap={{ base: 4, md: 6 }} minW={0}>
              <Box display={{ base: view === "stats" ? "block" : "none", md: "block" }}>
                <TeamStatsCard stats={[stats[0], stats[1]]} ranks={ranks} games={[gamesPlayed(left.row), gamesPlayed(right.row)]} />
              </Box>
              <Flex direction="column" gap={{ base: 4, md: 6 }} display={{ base: view === "twok" ? "flex" : "none", md: "flex" }}>
                <Box display={{ base: "block", lg: "none" }}>
                  <TeamGroupsCard left={left} right={right} />
                </Box>
                <TopPlayersCard left={left} right={right} />
              </Flex>
            </Flex>
            <Flex direction="column" gap={{ base: 4, md: 6 }} minW={0}>
              <Box display={{ base: "none", lg: "block" }}>
                <TeamRadarCard left={left} right={right} />
              </Box>
              <Flex direction="column" gap={{ base: 4, md: 6 }} display={{ base: view === "form" ? "flex" : "none", md: "flex" }}>
                <FormCard left={left} right={right} form={[schedA.length ? scheduleForm(schedA, tankA) : null, schedB.length ? scheduleForm(schedB, tankB) : null]} />
                <MeetingsCard left={left} right={right} games={games} />
              </Flex>
            </Flex>
          </Grid>
        </>
      )}
    </Flex>
  );
};

export default CompareTeams;
