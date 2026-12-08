import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import Utah_Jazz from "../assets/Utah_Jazz.png";
import nbaTeams from "../data/nbateams";
import useTeamColor from "../hooks/useTeamColor";
import useTeamRoster from "../hooks/useTeamRoster";
import { panel } from "./Home/panel";
import TeamHeading from "./TeamHeading";
import TeamHeadingSkeleton from "./skeletons/TeamHeadSkeleton";
import PlayerStatsTable from "./TeamStats/PlayerStatsTable";
import TeamLeaders from "./TeamStats/TeamLeaders";
import TeamSummary, { TeamRow } from "./TeamStats/TeamSummary";
import { num } from "./TeamStats/teamStats";

/** The team page's Team Stats tab: team summary, leaders and every player's numbers. */
const TeamStatsPage = () => {
  const { teamAbv = "" } = useParams<{ teamAbv: string }>();
  const teamId = nbaTeams.find((t) => t.info.abbrev.toLowerCase() === teamAbv.toLowerCase())?.teamId ?? null;
  const teamColor = useTeamColor(teamId);
  // Same cached request as the Roster tab, so this works when opened directly.
  const { team, teams, players, isLoading, isError } = useTeamRoster(teamId);

  const espnLogo1 = team?.teamID === "29" ? Utah_Jazz : team?.espnLogo1;
  const games = num(team?.wins) + num(team?.loss);

  return (
    <>
      {isLoading ? (
        <TeamHeadingSkeleton />
      ) : (
        team && (
          <TeamHeading
            teamCity={team.teamCity}
            teamName={team.teamName}
            conference={team.conference}
            espnLogo1={espnLogo1}
            wins={team.wins}
            loss={team.loss}
            firstColor={teamColor || "#000000"}
            teamAbv={teamAbv}
          />
        )
      )}

      {isLoading ? (
        <Flex direction="column" gap={{ base: 4, md: "22px" }}>
          <Grid {...panel} h={{ base: "150px", lg: "96px" }} />
          <Grid templateColumns={{ base: "repeat(2, 1fr)", xl: "repeat(6, 1fr)" }} gap="14px">
            {Array.from({ length: 6 }, (_, i) => (
              <Box key={i} {...panel} h={{ base: "64px", xl: "120px" }} />
            ))}
          </Grid>
          <Box {...panel} h="520px" />
        </Flex>
      ) : team && players.length ? (
        <Flex direction="column" gap={{ base: 4, md: "22px" }} pb={{ base: 6, md: 12 }}>
          <TeamSummary team={team as TeamRow} teams={teams as TeamRow[]} players={players} />
          <TeamLeaders players={players} />
          <PlayerStatsTable players={players} games={games} ppg={team.ppg} />
        </Flex>
      ) : (
        <Text color="gray.400" py={10} textAlign="center">
          {isError ? "Couldn't load team stats. Try again in a moment." : "No stats for this team yet."}
        </Text>
      )}
    </>
  );
};

export default TeamStatsPage;
