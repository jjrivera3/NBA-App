import { cn } from "@/lib/utils";
import nbaTeams from "../data/nbateams";
import TeamGridProps from "../entities/TeamGriptProps";
import useSortedPlayers from "../hooks/useSortedPlayers";
import useTeamColor from "../hooks/useTeamColor";
import useTeamRoster from "../hooks/useTeamRoster";
import { injuredPlayers } from "../utils/injury";
import Utah_Jazz from "../assets/Utah_Jazz.png";
import TeamHeading from "./TeamHeading";
import { panel } from "./ui/panel";
import TeamHeadingSkeleton from "./skeletons/TeamHeadSkeleton";
import RosterTable from "./Team/RosterTable";
import InjuryReport from "./Team/InjuryReport";
import UpNext from "./Team/UpNext";
import usePageMeta from "../hooks/usePageMeta";

const defaultColor = "#000000";

/** The team page's Roster tab: header, roster table, injuries and next games. */
const TeamGrid = ({ teamAbv }: TeamGridProps) => {
  const slug = teamAbv.toLowerCase();
  const info = nbaTeams.find((team) => team.info.abbrev.toLowerCase() === slug);
  const teamId = info?.teamId ?? null;
  usePageMeta(info ? `${info.name} Roster` : undefined, info ? `${info.name} roster with player stats, NBA 2K ratings, injuries and upcoming games.` : undefined);
  const teamColor = useTeamColor(teamId);
  const { team: selectedTeam, players: playersWithRatings, isLoading } = useTeamRoster(teamId);
  const players = useSortedPlayers(playersWithRatings);
  const hurt = injuredPlayers(players);

  const espnLogo1 = selectedTeam?.teamID === "29" ? Utah_Jazz : selectedTeam?.espnLogo1;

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
        <div className="mb-4 rounded-[10px] border border-[rgba(229,62,62,0.3)] bg-[rgba(229,62,62,0.12)] px-4 py-2.5 text-[13px] text-[#fed7d7] lg:hidden">
          <strong>{hurt.length} out: </strong>
          {hurt
            .map(({ player, injury }) => {
              const last = player.espnName.split(" ").slice(1).join(" ") || player.espnName;
              const part = injury.note.split(" · ")[0];
              return part && !part.startsWith("est.") ? `${last} (${part.toLowerCase()})` : last;
            })
            .join(", ")}
        </div>
      )}

      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="w-full min-w-0 flex-1">
          <RosterTable players={players} isLoading={isLoading} />
        </div>
        <aside className="hidden w-[340px] flex-none flex-col gap-6 lg:flex">
          {isLoading ? <div className={cn(panel, "h-[250px]")} /> : <InjuryReport players={players} />}
          <UpNext teamSlug={slug} />
        </aside>
      </div>
    </>
  );
};

export default TeamGrid;
