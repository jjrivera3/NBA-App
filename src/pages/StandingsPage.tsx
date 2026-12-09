import { cn } from "@/lib/utils";
import { ConferenceTable, StandingsSkeleton } from "../components/Home/StandingsTable";
import { panel } from "../components/ui/panel";
import usePageMeta from "../hooks/usePageMeta";
import useStandings from "../hooks/useStandings";

const StandingsPage = () => {
  usePageMeta("NBA Standings", "NBA standings for the Eastern and Western Conference: records, win percentage, games back and streaks.");
  const { teams, isLoading, isError } = useStandings();

  return (
    <div>
      <h1 className="mb-4 text-[22px] font-bold md:text-[26px]">Standings</h1>
      {isError ? (
        <p className="text-red-300">Couldn't load standings.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {(["East", "West"] as const).map((conference) => (
            <section key={conference} className={cn(panel, "p-4 md:p-5")}>
              <h2 className="mb-2 text-[20px] font-bold">{conference}ern Conference</h2>
              {isLoading ? <StandingsSkeleton rows={15} /> : <ConferenceTable teams={teams} conference={conference} />}
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default StandingsPage;
