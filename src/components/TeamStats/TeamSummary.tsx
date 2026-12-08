import { Box, Grid, Text } from "@chakra-ui/react";
import Player from "../../entities/Player";
import { ordinal } from "../../utils/teams";
import { panel } from "../Home/panel";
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

const GREEN = "#68d391";
const RED = "#fc8181";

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

  return (
    <Grid
      as="section"
      aria-label="Team summary"
      {...panel}
      templateColumns={{ base: "repeat(3, minmax(0, 1fr))", lg: "repeat(6, minmax(0, 1fr))" }}
      py={{ base: 0, lg: 4 }}
    >
      {items.map((it, i) => (
        <Box
          key={it.k}
          px={{ base: 3, lg: "22px" }}
          py={{ base: 2.5, lg: 0 }}
          borderLeft={{ base: i % 3 ? "1px solid #33343a" : "0", lg: i ? "1px solid #33343a" : "0" }}
          borderTop={{ base: i > 2 ? "1px solid #33343a" : "0", lg: "0" }}
        >
          <Text fontSize={{ base: "11px", lg: "12px" }} fontWeight={700} color="gray.400" textTransform="uppercase" letterSpacing="0.06em">
            {it.k}
          </Text>
          <Text fontSize={{ base: "21px", lg: "28px" }} fontWeight={700} lineHeight={1.25} color={it.ink ?? "white"}>
            {it.v}
          </Text>
          <Text fontSize={{ base: "11px", lg: "13px" }} color="gray.400" noOfLines={1}>
            {it.note}
          </Text>
        </Box>
      ))}
    </Grid>
  );
};

export default TeamSummary;
