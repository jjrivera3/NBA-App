import { Box, Flex, Text } from "@chakra-ui/react";
import { useMemo } from "react";
import { useParams } from "react-router-dom";
import nbaTeamBoxScoreId from "../data/nbaTeamBoxScoreId";
import useGetGameID from "../hooks/useGetGameId";
import useTeamColor from "../hooks/useTeamColor";
import useTeamRoster from "../hooks/useTeamRoster";
import useTeamScheduleScores from "../hooks/useTeamScheduleScores";
import useTeamSummary from "../hooks/useTeamSummary";
import { ordinal, teamsByAbv, toTank01Abv } from "../utils/teams";
import { panel } from "./Home/panel";
import { EspnEvent, buildSchedule, record, streak, TankGame } from "./Schedule/scheduleData";
import ScheduleList from "./Schedule/ScheduleList";
import StatStrip, { GREEN, RED } from "./StatStrip";
import TeamHeading from "./TeamHeading";
import TeamHeadingSkeleton from "./skeletons/TeamHeadSkeleton";

/** The team page's Schedule tab: season splits and every game by month. */
const TeamSchedule = () => {
  const { teamAbv = "" } = useParams<{ teamAbv: string }>();
  const info = teamsByAbv.get(teamAbv.toUpperCase());
  const teamId = info?.teamId ?? null;
  const tankAbv = info ? toTank01Abv(info.info.abbrev) : "";

  const teamColor = useTeamColor(teamId);
  const { team, isLoading: teamLoading } = useTeamRoster(teamId);
  const { data: scheduleData, isLoading: scheduleLoading, isError } = useTeamScheduleScores(tankAbv);
  // ESPN's schedule carries the event ids box score pages are keyed by.
  const espnTeamId = nbaTeamBoxScoreId.find((t) => t.abbreviation === info?.info.abbrev)?.teamId;
  const { data: espn } = useGetGameID(espnTeamId);
  const { rank, conference } = useTeamSummary(teamAbv);

  const games = useMemo(() => {
    const raw = scheduleData?.body?.schedule;
    const events: EspnEvent[] = Array.isArray(espn?.events) ? espn.events : [];
    return Array.isArray(raw) ? buildSchedule(raw as TankGame[], tankAbv, events) : [];
  }, [scheduleData, espn, tankAbv]);

  const played = games.filter((g) => g.done);
  const left = games.filter((g) => !g.done);
  const run = streak(played);
  const last10 = played.slice(-10);

  const items = [
    { k: "Record", v: played.length ? record(played) : "0-0", note: rank && conference ? `${ordinal(rank)} in the ${conference}` : "" },
    { k: "Home", v: record(played.filter((g) => g.home)), note: `${played.filter((g) => g.home).length} played` },
    { k: "Away", v: record(played.filter((g) => !g.home)), note: `${played.filter((g) => !g.home).length} played` },
    { k: "Last 10", v: record(last10), note: last10.map((g) => g.result).join("") },
    {
      k: "Streak",
      v: run ? `${run.result}${run.length}` : "—",
      note: run ? `${run.result === "W" ? "beat" : "lost to"} ${run.last.opponentName}` : "",
      ink: run?.result === "W" ? GREEN : run?.result === "L" ? RED : undefined,
    },
    {
      k: "Remaining",
      v: String(left.length),
      note: `${left.filter((g) => g.home).length} home · ${left.filter((g) => !g.home).length} away`,
    },
  ];

  const loading = teamLoading || scheduleLoading;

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

      {loading ? (
        <Flex direction="column" gap={{ base: 4, md: "22px" }}>
          <Box {...panel} h={{ base: "150px", lg: "96px" }} />
          <Box {...panel} h="640px" />
        </Flex>
      ) : games.length ? (
        <Flex direction="column" gap={{ base: 4, md: "22px" }} pb={{ base: 6, md: 12 }}>
          <StatStrip label="Season" items={items} />
          <ScheduleList games={games} />
        </Flex>
      ) : (
        <Text color="gray.400" py={10} textAlign="center">
          {isError ? "Couldn't load the schedule. Try again in a moment." : "No games scheduled yet."}
        </Text>
      )}
    </>
  );
};

export default TeamSchedule;
