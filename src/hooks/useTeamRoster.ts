import { useMemo } from "react";
import Player from "../entities/Player";
import usePlayerRatingsMap from "./usePlayerRatingsMap";
import useTeamInfo from "./useTeamInfo";

/**
 * One team's row from getNBATeams and its roster with 2K ratings. The Roster
 * and Team Stats tabs share the same cached request.
 */
const useTeamRoster = (teamId: string | null) => {
  const query = useTeamInfo(teamId, { rosters: "true", statsToGet: "averages", schedules: "true" });
  const body = query.data?.body;

  // tank01 returns every team; pick ours.
  const team = Array.isArray(body) ? body.find((t) => t.teamID === teamId) : body && typeof body === "object" ? body : null;

  const roster = useMemo(() => (team?.Roster ? (Object.values(team.Roster) as Player[]) : []), [team]);
  const players = usePlayerRatingsMap(roster);

  // Every team's row (for league ranks), when tank01 sent them all.
  const teams = Array.isArray(body) ? body : team ? [team] : [];

  return { ...query, team, teams, players };
};

export default useTeamRoster;
