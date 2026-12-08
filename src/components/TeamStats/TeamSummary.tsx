import Player from "../../entities/Player";
import { ordinal } from "../../utils/teams";
import StatStrip, { GREEN, RED } from "../StatStrip";
import { num, teamShooting } from "./teamStats";

export interface TeamRow {
  teamID: string;
  ppg?: string;
  oppg?: string;
  wins?: string | number;
  loss?: string | number;
  currentStreak?: { length?: string | number; result?: string };
}

/** 1-based place of `team` when every team is ordered by `score`, best first. */
const rankOf = (teams: TeamRow[], team: TeamRow, score: (t: TeamRow) => number) =>
  teams.length > 1 ? teams.filter((t) => score(t) > score(team)).length + 1 : null;

/** Points for and against, point differential (with NBA ranks), team shooting and streak. */
const TeamSummary = ({ team, teams, players }: { team: TeamRow; teams: TeamRow[]; players: Player[] }) => {
  const ppg = num(team.ppg);
  const oppg = num(team.oppg);
  const diff = ppg - oppg;
  const rank = (score: (t: TeamRow) => number) => {
    const r = rankOf(teams, team, score);
    return r ? `${ordinal(r)} in NBA` : "";
  };
  const shooting = teamShooting(players);
  const streak = team.currentStreak?.result ? `${team.currentStreak.result}${team.currentStreak.length ?? ""}` : "—";

  const items = [
    { k: "Points", v: team.ppg || "—", note: rank((t) => num(t.ppg)) },
    { k: "Allowed", v: team.oppg || "—", note: rank((t) => -num(t.oppg)) },
    {
      k: "Point diff",
      v: `${diff > 0 ? "+" : ""}${diff.toFixed(1)}`,
      note: rank((t) => num(t.ppg) - num(t.oppg)),
      ink: diff > 0 ? GREEN : diff < 0 ? RED : undefined,
    },
    { k: "FG%", v: shooting.fgp, note: "player totals" },
    { k: "3P%", v: shooting.tpp, note: "player totals" },
    {
      k: "Streak",
      v: streak,
      note: team.wins !== undefined ? `${team.wins}-${team.loss} overall` : "",
      ink: team.currentStreak?.result === "W" ? GREEN : team.currentStreak?.result === "L" ? RED : undefined,
    },
  ];

  return <StatStrip label="Team summary" items={items} />;
};

export default TeamSummary;
