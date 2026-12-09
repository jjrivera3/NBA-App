import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import divisions from "../data/divisions";
import { nickname, teamsByAbv } from "../utils/teams";
import { teamLogo } from "../utils/teamLogo";

interface TeamDirectoryProps {
  /** Grid column classes; one division per column. */
  className?: string;
  onPick?: (teamId: string) => void;
}

/** All 30 teams grouped by division, each linking to its team page. */
const TeamDirectory = ({ className = "grid-cols-2 md:grid-cols-3 xl:grid-cols-6", onPick }: TeamDirectoryProps) => {
  const { pathname } = useLocation();
  const current = pathname.split("/")[1]?.toLowerCase();

  return (
    <div className={cn("grid gap-x-5 gap-y-4", className)}>
      {divisions.map((division) => (
        <div key={division.name}>
          <p className="mb-1 text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase">{division.name}</p>
          {division.teams.map((abv) => {
            const team = teamsByAbv.get(abv);
            if (!team) return null;
            const slug = abv.toLowerCase();
            const isCurrent = current === slug;
            return (
              <Link
                to={`/${slug}`}
                key={abv}
                className={cn(
                  "-mx-2 flex items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-white/[0.06]",
                  isCurrent && "bg-white/[0.06]",
                )}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => {
                  onPick?.(team.teamId);
                  window.scrollTo({ top: 0 });
                }}
              >
                <img src={teamLogo(abv)} alt="" className="size-[26px] object-contain" />
                <span className={cn("truncate text-[14px] text-gray-100", isCurrent ? "font-semibold" : "font-medium")}>
                  {nickname(team.name)}
                </span>
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default TeamDirectory;
