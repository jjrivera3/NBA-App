import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Img } from "@/components/ui/img";
import { panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import useTopPlayerStats from "../../hooks/useTopPlayerStats";
import usePlayerSearch from "../../hooks/usePlayerSearch";
import { headshot, playerAvatar } from "../../utils/players";
import { teamLogo } from "../../utils/teamLogo";
import { MoreToggle, StatTabs } from "./StatTabs";

interface Leader {
  playerID?: string;
  longName?: string;
  espnName?: string;
  espnID?: string;
  team?: string;
  stats?: { pts?: string; reb?: string; ast?: string };
}

const CATEGORIES = [
  { key: "pts", title: "Points", unit: "PPG" },
  { key: "reb", title: "Rebounds", unit: "RPG" },
  { key: "ast", title: "Assists", unit: "APG" },
] as const;

type StatKey = (typeof CATEGORIES)[number]["key"];

const LeaderRows = ({ players, stat, count }: { players: Leader[]; stat: StatKey; count: number }) => {
  const navigate = useNavigate();
  const { handleSelectPlayer } = usePlayerSearch();

  return (
    <ol className="m-0 list-none p-0">
      {players.slice(0, count).map((p, i) => {
        const name = p.longName || p.espnName || "";
        return (
          <li key={p.playerID ?? name} className={cn(i > 0 && "border-t border-line")}>
            <button
              type="button"
              className="flex w-full items-center gap-3 py-2.5 text-left hover:text-orange"
              onClick={() => p.team && handleSelectPlayer(name, p.team, navigate)}
            >
              <span className="w-4 flex-none text-right text-[13px] text-gray-400">{i + 1}</span>
              <Img
                // Built from the ESPN id: tank01's espnHeadshot is a placeholder for some players.
                src={headshot(p)}
                fallback={playerAvatar}
                className="h-[35px] w-12 flex-none rounded-md bg-inset object-cover object-top"
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={cn("line-clamp-1 text-[15px]", i ? "font-medium" : "font-bold")}>{name}</span>
                <span className="flex items-center gap-1.5 text-[12px] text-gray-400">
                  <img src={teamLogo(p.team, 48)} alt="" className="size-4 object-contain" />
                  {p.team}
                </span>
              </span>
              <span className={cn("flex-none", i ? "text-[16px] font-normal text-white" : "text-[20px] font-medium text-orange")}>
                {p.stats?.[stat]}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
};

const LeagueLeaders = () => {
  const { top10Pts, top10Reb, top10Ast, isLoading, isError } = useTopPlayerStats();
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<StatKey>("pts");

  const lists: Record<StatKey, Leader[]> = { pts: top10Pts, reb: top10Reb, ast: top10Ast };
  const count = expanded ? 10 : 5;

  return (
    <section aria-labelledby="leaders-heading">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="leaders-heading" className="text-[20px] font-bold md:text-[22px]">
          League leaders
        </h2>
        {/* Phones show one list at a time; wider screens show all three. */}
        <StatTabs options={CATEGORIES} value={tab} onChange={setTab} label="Stat" className="md:hidden" />
        <p className="hidden text-[13px] text-gray-400 md:block">Per game · this season</p>
      </div>
      {isError ? (
        <p className="text-red-300">Couldn't load league leaders.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {CATEGORIES.map((c) => (
            <div key={c.key} className={cn(panel, "p-4 md:p-5", c.key !== tab && "hidden md:block")}>
              <div className="mb-1 flex items-baseline justify-between">
                <h3 className="text-[16px] font-bold">{c.title}</h3>
                <p className="text-[13px] font-bold text-orange">{c.unit}</p>
              </div>
              {isLoading ? (
                Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="my-2.5 h-[35px]" />)
              ) : (
                <LeaderRows players={lists[c.key]} stat={c.key} count={count} />
              )}
              <MoreToggle expanded={expanded} onToggle={() => setExpanded((v) => !v)} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default LeagueLeaders;
