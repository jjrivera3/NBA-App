import { Flex } from "@chakra-ui/react";
import { useParams } from "react-router-dom";
import Headlines from "../components/Home/Headlines";
import LeagueLeaders from "../components/Home/LeagueLeaders";
import ScoreCards from "../components/Home/ScoreCards";
import StandingsCard from "../components/Home/StandingsTable";
import TwoKLeaders from "../components/Home/TwoKLeaders";
import TopPerformance from "../components/Home/TopPerformance";
import { panel } from "../components/Home/panel";
import TeamGrid from "../components/TeamGrid";
import TeamSchedule from "../components/TeamSchedule";

function Homepage() {
  const { teamAbv, schedule } = useParams<{ teamAbv?: string; schedule?: string }>();

  if (schedule) return <TeamSchedule />;
  if (teamAbv) return <TeamGrid teamAbv={teamAbv.toLowerCase()} />;

  return (
    <Flex direction="column" gap={{ base: 7, md: 8 }}>
      <ScoreCards />

      {/* Standings and the side column stretch to the same height. */}
      <Flex wrap="wrap" gap={6} align="stretch">
        <Flex {...panel} as="section" direction="column" flex="2 1 560px" minW={0} p={{ base: 4, md: 5 }}>
          <StandingsCard />
        </Flex>
        <Flex as="aside" direction="column" gap={6} flex="1 1 340px" minW={0}>
          <TopPerformance />
          <Headlines />
        </Flex>
      </Flex>

      <LeagueLeaders />
      <TwoKLeaders />
    </Flex>
  );
}

export default Homepage;
