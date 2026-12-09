import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import useTeamSummary from "../../hooks/useTeamSummary";
import { teamLogo } from "../../utils/teamLogo";
import { nickname, teamsByAbv } from "../../utils/teams";
import { panel } from "../ui/panel";

const fmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** The team's next three games. */
const UpNext = ({ teamSlug }: { teamSlug: string }) => {
  const { upcoming } = useTeamSummary(teamSlug);
  if (upcoming.length === 0) return null;
  return (
    <div className={cn(panel, "px-5 py-4")}>
      <p className="mb-2 text-[17px] font-bold">Up next</p>
      {upcoming.map((g) => {
        const team = teamsByAbv.get(g.opponent);
        return (
          <div key={g.start.getTime()} className="flex items-center gap-3 py-2">
            <img src={teamLogo(g.opponent)} alt="" className="size-[30px] object-contain" />
            <div>
              <p className="text-[14px] font-semibold">
                {g.home ? "vs" : "@"} {team ? nickname(team.name) : g.opponent}
              </p>
              <p className="text-[12px] text-gray-400">{fmt.format(g.start)}</p>
            </div>
          </div>
        );
      })}
      <Link to={`/${teamSlug}/schedule`} className="mt-2 inline-block text-[14px] font-semibold text-orange">
        Full schedule →
      </Link>
    </div>
  );
};

export default UpNext;
