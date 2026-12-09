import { useParams } from "react-router-dom";
import Utah_Jazz from "../assets/Utah_Jazz.png";
import nbaTeams from "../data/nbateams";
import useTeamColor from "../hooks/useTeamColor";
import useTeamRoster from "../hooks/useTeamRoster";
import { cn } from "@/lib/utils";
import { panel } from "./ui/panel";
import TeamHeading from "./TeamHeading";
import TeamHeadingSkeleton from "./skeletons/TeamHeadSkeleton";
import PlayerStatsTable from "./TeamStats/PlayerStatsTable";
import TeamLeaders from "./TeamStats/TeamLeaders";
import TeamSummary, { TeamRow } from "./TeamStats/TeamSummary";
import { num } from "./TeamStats/teamStats";
import usePageMeta from "../hooks/usePageMeta";

/** The team page's Team Stats tab: team summary, leaders and every player's numbers. */
const TeamStatsPage = () => {
  const { teamAbv = "" } = useParams<{ teamAbv: string }>();
  const info = nbaTeams.find((t) => t.info.abbrev.toLowerCase() === teamAbv.toLowerCase());
  const teamId = info?.teamId ?? null;
  usePageMeta(info ? `${info.name} Team Stats` : undefined, info ? `${info.name} team stats, league ranks and player stats for the season.` : undefined);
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
        <div className="flex flex-col gap-4 md:gap-[22px]">
          <div className={cn(panel, "grid h-[150px] lg:h-24")} />
          <div className="grid grid-cols-[repeat(2,1fr)] gap-[14px] xl:grid-cols-[repeat(6,1fr)]">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className={cn(panel, "h-16 xl:h-[120px]")} />
            ))}
          </div>
          <div className={cn(panel, "h-[520px]")} />
        </div>
      ) : team && players.length ? (
        <div className="flex flex-col gap-4 pb-6 md:gap-[22px] md:pb-12">
          <TeamSummary team={team as TeamRow} teams={teams as TeamRow[]} players={players} />
          <TeamLeaders players={players} />
          <PlayerStatsTable players={players} games={games} ppg={team.ppg} />
        </div>
      ) : (
        <p className="py-10 text-center text-gray-400">
          {isError ? "Couldn't load team stats. Try again in a moment." : "No stats for this team yet."}
        </p>
      )}
    </>
  );
};

export default TeamStatsPage;
