import { useMemo } from "react";
import Player from "../entities/Player";
import TeamStore from "../entities/TeamStore";
import { normalizeName } from "../utils/normalizeName";
import { teamPath } from "../utils/teams";
import useTeamInfo from "./useTeamInfo";

/**
 * Every rostered player (for search and pickers), and `handleSelectPlayer`,
 * which opens a player's page. The page loads its own data from the URL.
 */
const usePlayerSearch = () => {
  const { data: teamsData, isError } = useTeamInfo();

  const players = useMemo<Player[]>(() => {
    if (!Array.isArray(teamsData?.body)) return [];
    return (teamsData.body as TeamStore[]).flatMap((team) =>
      Object.values(team.Roster).map((player) => ({
        ...player,
        espnHeadshot: `https://a.espncdn.com/i/headshots/nba/players/full/${player.espnID}.png`,
      }))
    );
  }, [teamsData]);

  /** Go to /:team/:player-name, e.g. "Stephen Curry", "GS" → /gsw/stephen-curry. */
  const handleSelectPlayer = (playerName: string, teamAbbreviation: string, navigate: (path: string) => void) =>
    navigate(`${teamPath(teamAbbreviation)}/${normalizeName(playerName).replace(/\s+/g, "-")}`);

  return { players, handleSelectPlayer, isError };
};

export default usePlayerSearch;
