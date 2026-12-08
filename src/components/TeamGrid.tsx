import { Box, Flex, Text } from "@chakra-ui/react";
import { useEffect } from "react";
import nbaTeams from "../data/nbateams";
import TeamGridProps from "../entities/TeamGriptProps";
import Player from "../entities/Player";
import usePlayerRatingsMap from "../hooks/usePlayerRatingsMap";
import useSortedPlayers from "../hooks/useSortedPlayers";
import useTeamColor from "../hooks/useTeamColor";
import useTeamInfo from "../hooks/useTeamInfo";
import { useTeamStore } from "../useTeamStore";
import { injuredPlayers } from "../utils/injury";
import Utah_Jazz from "../assets/Utah_Jazz.png";
import TeamHeading from "./TeamHeading";
import TeamHeadingSkeleton from "./skeletons/TeamHeadSkeleton";
import RosterTable from "./Team/RosterTable";
import InjuryReport from "./Team/InjuryReport";
import UpNext from "./Team/UpNext";

const defaultColor = "#000000";

/** The team page's Roster tab: header, roster table, injuries and next games. */
const TeamGrid = ({ teamAbv }: TeamGridProps) => {
  const slug = teamAbv.toLowerCase();
  const teamId = nbaTeams.find((team) => team.info.abbrev.toLowerCase() === slug)?.teamId ?? null;
  const teamColor = useTeamColor(teamId);
  const { data: teamInfo, isLoading } = useTeamInfo(teamId, {
    rosters: "true",
    statsToGet: "averages",
    schedules: "true",
  });

  const setTeamData = useTeamStore((state) => state.setTeamData);
  const setPlayersWithRatings = useTeamStore((state) => state.setPlayersWithRatings);

  // tank01 returns every team; pick ours.
  const selectedTeam = Array.isArray(teamInfo?.body)
    ? teamInfo.body.find((team) => team.teamID === teamId)
    : teamInfo?.body && typeof teamInfo.body === "object"
      ? teamInfo.body
      : null;

  const roster = selectedTeam?.Roster ? (Object.values(selectedTeam.Roster) as Player[]) : [];
  const playersWithRatings = usePlayerRatingsMap(roster);
  const players = useSortedPlayers(playersWithRatings);
  const hurt = injuredPlayers(players);

  const espnLogo1 = selectedTeam?.teamID === "29" ? Utah_Jazz : selectedTeam?.espnLogo1;

  useEffect(() => {
    if (selectedTeam) {
      setTeamData({
        firstColor: teamColor || defaultColor,
        teamID: selectedTeam.teamID,
        espnLogo1: espnLogo1,
        teamCity: selectedTeam.teamCity,
        teamName: `${selectedTeam.teamCity} ${selectedTeam.teamName}`,
        conference: selectedTeam.conference,
        wins: selectedTeam.wins,
        loss: selectedTeam.loss,
      });
    }
    if (playersWithRatings) setPlayersWithRatings(playersWithRatings);
  }, [selectedTeam, setTeamData, teamColor, espnLogo1, playersWithRatings, setPlayersWithRatings]);

  return (
    <>
      {isLoading ? (
        <TeamHeadingSkeleton />
      ) : (
        selectedTeam && (
          <TeamHeading
            teamCity={selectedTeam.teamCity}
            teamName={selectedTeam.teamName}
            conference={selectedTeam.conference}
            espnLogo1={espnLogo1}
            wins={selectedTeam.wins}
            loss={selectedTeam.loss}
            firstColor={teamColor || defaultColor}
            teamAbv={teamAbv}
          />
        )
      )}

      {/* Phone: injuries as one line above the roster */}
      {hurt.length > 0 && (
        <Box
          display={{ base: "block", lg: "none" }}
          mb={4}
          px={4}
          py={2.5}
          borderRadius="10px"
          bg="rgba(229,62,62,0.12)"
          border="1px solid rgba(229,62,62,0.3)"
          fontSize="13px"
          color="#fed7d7"
        >
          <Text as="strong">{hurt.length} out: </Text>
          {hurt
            .map(({ player, injury }) => {
              const last = player.espnName.split(" ").slice(1).join(" ") || player.espnName;
              const part = injury.note.split(" · ")[0];
              return part && !part.startsWith("est.") ? `${last} (${part.toLowerCase()})` : last;
            })
            .join(", ")}
        </Box>
      )}

      <Flex gap={6} align="flex-start" direction={{ base: "column", lg: "row" }}>
        <Box flex="1" minW={0} w="100%">
          <RosterTable players={players} isLoading={isLoading} />
        </Box>
        <Flex as="aside" direction="column" gap={6} w="340px" flex="none" display={{ base: "none", lg: "flex" }}>
          {!isLoading && <InjuryReport players={players} />}
          <UpNext teamSlug={slug} />
        </Flex>
      </Flex>
    </>
  );
};

export default TeamGrid;
