import nbaTeams from "../data/nbateams";
import { teamsByAbv, toTank01Abv } from "../utils/teams";
import useTeamInfo from "./useTeamInfo";
import useTeamScheduleScores from "./useTeamScheduleScores";

interface TeamRow {
  teamAbv: string;
  conferenceAbv: string;
  wins: string;
  loss: string;
}

interface ScheduleGame {
  away: string;
  home: string;
  gameStatus?: string;
  gameTime_epoch?: string;
  homeResult?: string;
  awayResult?: string;
}

export interface UpcomingGame {
  opponent: string; // our abbreviation, e.g. "DEN"
  home: boolean;
  start: Date;
}

const toOurAbv = (tank: string) =>
  nbaTeams.find((t) => toTank01Abv(t.info.abbrev) === tank)?.info.abbrev ?? tank;

/**
 * The team header's numbers: conference rank, last-5 record and the next
 * games. Uses the all-teams and schedule queries other pages already make.
 */
const useTeamSummary = (teamSlug: string) => {
  const team = teamsByAbv.get(teamSlug.toUpperCase());
  const tankAbv = team ? toTank01Abv(team.info.abbrev) : "";

  const { data: teamInfo } = useTeamInfo();
  const { data: schedule } = useTeamScheduleScores(tankAbv);

  const teams: TeamRow[] = Array.isArray(teamInfo?.body) ? (teamInfo.body as TeamRow[]) : [];
  const me = teams.find((t) => t.teamAbv === tankAbv);
  let rank: number | null = null;
  if (me) {
    const pct = (t: TeamRow) => Number(t.wins) / (Number(t.wins) + Number(t.loss) || 1);
    const conf = teams.filter((t) => t.conferenceAbv === me.conferenceAbv).sort((a, b) => pct(b) - pct(a));
    rank = conf.findIndex((t) => t.teamAbv === tankAbv) + 1 || null;
  }

  const games: ScheduleGame[] = Array.isArray(schedule?.body?.schedule) ? schedule.body.schedule : [];
  const completed = games.filter((g) => g.gameStatus === "Completed");
  const lastFive = completed.slice(-5).map((g) => (g.home === tankAbv ? g.homeResult : g.awayResult));
  const now = Date.now() / 1000;
  const upcoming: UpcomingGame[] = games
    .filter((g) => g.gameStatus !== "Completed" && Number(g.gameTime_epoch) > now)
    .slice(0, 3)
    .map((g) => ({
      opponent: toOurAbv(g.home === tankAbv ? g.away : g.home),
      home: g.home === tankAbv,
      start: new Date(Number(g.gameTime_epoch) * 1000),
    }));

  return {
    rank,
    conference: me?.conferenceAbv as "East" | "West" | undefined,
    lastFive: lastFive.length === 5 ? `${lastFive.filter((r) => r === "W").length}-${lastFive.filter((r) => r === "L").length}` : null,
    upcoming,
    /** True until the schedule (and so `upcoming`) has loaded. */
    loading: !!tankAbv && !schedule,
  };
};

export default useTeamSummary;
