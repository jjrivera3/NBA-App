import { useMemo } from "react";
import { TeamSide } from "../components/Compare/TeamMatchupHeader";
import nbaTeams from "../data/nbateams";
import Player from "../entities/Player";
import {
  conferenceRank,
  leagueRank,
  meetings,
  ScheduleGame,
  scheduleForm,
  scoringStat,
  teamRating,
  TeamRow,
  teamStats,
} from "../utils/teamCompare";
import { espnTeamCode } from "../utils/teamLogo";
import { toTank01Abv } from "../utils/teams";
import useFindRating from "./useFindRating";
import useTeamInfo from "./useTeamInfo";
import useTeamScheduleScores from "./useTeamScheduleScores";

/** Our abbreviation ("GSW") for any feed's spelling ("GS", "gsw"). */
export const ourAbv = (abv: string | null | undefined) =>
  abv ? (nbaTeams.find((t) => espnTeamCode(t.info.abbrev) === espnTeamCode(abv))?.info.abbrev ?? null) : null;

const schedule = (data: unknown): ScheduleGame[] => {
  const list = (data as { body?: { schedule?: unknown } } | undefined)?.body?.schedule;
  return Array.isArray(list) ? (list as ScheduleGame[]) : [];
};

/**
 * Everything Compare Teams and the game preview show about two teams: each
 * side's season row and 2K roster rating, per-game stats with NBA ranks,
 * schedules, home/road/last-10 form and this season's meetings.
 */
const useTeamMatchup = (a: string | null, b: string | null) => {
  const findRating = useFindRating();
  const { data, isLoading, isError } = useTeamInfo(); // every team, with rosters (shared cache)
  const rows = useMemo(() => (Array.isArray(data?.body) ? (data.body as unknown as TeamRow[]) : []), [data]);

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

  const both = left && right ? ([left, right] as const) : null;
  const stats = both ? ([teamStats(both[0].row), teamStats(both[1].row)] as const) : null;
  const ranks = both
    ? (both.map((t) =>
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
  const form = [schedA.length ? scheduleForm(schedA, tankA) : null, schedB.length ? scheduleForm(schedB, tankB) : null] as const;

  return { rows, isLoading, isError, left, right, tankA, tankB, schedA, schedB, stats, ranks, games, form };
};

export default useTeamMatchup;
