import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import useTeamSummary from "../hooks/useTeamSummary";
import { forWhiteText } from "../utils/color";
import { teamLogo } from "../utils/teamLogo";
import { nickname, ordinal, teamsByAbv } from "../utils/teams";

interface Props {
  teamCity: string;
  teamName: string;
  conference: string;
  espnLogo1: string;
  wins: number;
  loss: number;
  firstColor: string;
  teamAbv: string;
}

const dateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });

/**
 * Team page header: logo, name, record, conference rank, last five, the next
 * game, and the Roster / Schedule / Team Stats / Depth Chart tabs.
 */
const TeamHeading = ({ teamCity, teamName, wins, loss, firstColor, teamAbv }: Props) => {
  const { pathname } = useLocation();
  const slug = teamAbv.toLowerCase();
  const { rank, conference, lastFive, upcoming } = useTeamSummary(slug);
  const next = upcoming[0];
  const bg = forWhiteText(firstColor);
  const nextTeam = next ? teamsByAbv.get(next.opponent) : undefined;

  const tabs = [
    { label: "Roster", to: `/${slug}` },
    { label: "Schedule", to: `/${slug}/schedule` },
    { label: "Team Stats", to: `/${slug}/team-stats` },
    { label: "Depth Chart", to: `/${slug}/depth-chart` },
  ];

  const facts = [
    rank && conference ? `${ordinal(rank)} in the ${conference}` : null,
    lastFive ? `${lastFive} in last 5` : null,
  ].filter(Boolean);

  return (
    <section
      className="mb-4 rounded-[14px] border border-[#2c2d33] px-4 pt-5 md:mb-6 md:px-7 md:pt-6"
      style={{ background: `linear-gradient(100deg, ${bg} 0%, ${bg}cc 35%, #1b1c20 100%)` }}
    >
      <div className="flex flex-wrap items-center gap-3.5 md:gap-5">
        <img src={teamLogo(teamAbv, 160)} alt={`${teamName} logo`} className="size-14 object-contain md:size-[84px]" />
        <div className="min-w-[200px] flex-1">
          <h1 className="text-[22px] leading-[1.1] font-bold md:text-[34px]">
            {teamCity} <span className="font-medium text-white/80">{teamName}</span>
          </h1>
          <p className="mt-1.5 text-[13px] text-white/80 md:text-[15px]">
            <strong className="text-white">
              {wins}-{loss}
            </strong>
            {facts.map((f) => ` · ${f}`)}
          </p>
        </div>
        {next && nextTeam && (
          <div className="flex w-full items-center gap-3.5 rounded-xl border border-white/8 bg-[rgba(17,18,20,0.55)] px-4 py-3 md:w-auto">
            <div className="flex-1">
              <p className="text-[12px] font-bold tracking-[0.06em] text-orange uppercase">Next game</p>
              <p className="text-[15px] font-semibold">
                {next.home ? "vs" : "@"} {nickname(nextTeam.name)}
              </p>
              <p className="text-[13px] text-gray-300">
                {dateFmt.format(next.start)} · {timeFmt.format(next.start)}
              </p>
            </div>
            <img src={teamLogo(next.opponent)} alt="" className="size-11 object-contain" />
          </div>
        )}
      </div>

      <nav aria-label="Team" className="mt-4 flex gap-5 overflow-x-auto whitespace-nowrap md:mt-6 md:gap-7">
        {tabs.map((tab) => {
          const active = pathname.replace(/\/$/, "") === tab.to;
          return (
            <Link
              to={tab.to}
              key={tab.label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "border-b-[3px] pb-3 text-[14px] hover:text-white md:text-[15px]",
                active ? "border-orange font-semibold text-white" : "border-transparent font-medium text-white/90 hover:text-white",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </section>
  );
};

export default TeamHeading;
