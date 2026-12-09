import { useParams } from "react-router-dom";
import { panel } from "@/components/ui/panel";
import { cn } from "@/lib/utils";
import Headlines from "../components/Home/Headlines";
import LeagueLeaders from "../components/Home/LeagueLeaders";
import ScoreCards from "../components/Home/ScoreCards";
import StandingsCard from "../components/Home/StandingsTable";
import TwoKLeaders from "../components/Home/TwoKLeaders";
import TopPerformance from "../components/Home/TopPerformance";
import TeamGrid from "../components/TeamGrid";
import TeamSchedule from "../components/TeamSchedule";

function Homepage() {
  const { teamAbv, schedule } = useParams<{ teamAbv?: string; schedule?: string }>();

  if (schedule) return <TeamSchedule />;
  if (teamAbv) return <TeamGrid teamAbv={teamAbv.toLowerCase()} />;

  return (
    <div className="flex flex-col gap-7 md:gap-8">
      <ScoreCards />

      {/* Standings and the side column stretch to the same height. */}
      <div className="flex flex-wrap items-stretch gap-6">
        <section className={cn(panel, "flex min-w-0 flex-[2_1_560px] flex-col p-4 md:p-5")}>
          <StandingsCard />
        </section>
        <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-6">
          <TopPerformance />
          <Headlines />
        </aside>
      </div>

      <LeagueLeaders />
      <TwoKLeaders />
    </div>
  );
}

export default Homepage;
