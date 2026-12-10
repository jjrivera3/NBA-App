import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import CompareSwitch from "../components/Compare/CompareSwitch";
import { FormCard, MeetingsCard, TeamGroupsCard, TeamRadarCard, TeamStatsCard, TopPlayersCard } from "../components/Compare/TeamCompareCards";
import TeamMatchupHeader from "../components/Compare/TeamMatchupHeader";
import { pillButton, swapButton, viewTab } from "../components/Compare/buttons";
import { panel } from "../components/ui/panel";
import { cn } from "@/lib/utils";
import useHomeGames from "../hooks/useHomeGames";
import useTeamMatchup, { ourAbv } from "../hooks/useTeamMatchup";
import { GROUP_NAMES, leader } from "../utils/compare";
import { seasonLabel } from "../utils/season";
import { gamesPlayed, TEAM_STAT_ROWS } from "../utils/teamCompare";
import usePageMeta from "../hooks/usePageMeta";

const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });
const dayFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });

const nextText = (d: Date) => {
  const today = new Date().toDateString() === d.toDateString();
  return `${today ? "Play tonight" : `Next: ${dayFmt.format(d)}`} · ${timeFmt.format(d)}`;
};

/**
 * Compare two teams: per-game stats with NBA ranks, form, head-to-head and
 * their rosters' NBA 2K ratings. Teams live in the URL (?t1=bos&t2=atl).
 */
const CompareTeams = () => {
  usePageMeta("Compare Teams", "Compare two NBA teams side by side: team stats, recent form, head-to-head games and NBA 2K roster ratings.");
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<"stats" | "form" | "twok">("stats");
  const { todays } = useHomeGames();
  const a = ourAbv(params.get("t1")),
    b = ourAbv(params.get("t2"));
  const { isLoading, isError, left, right, stats, ranks, games, form } = useTeamMatchup(a, b);

  const setPair = (x: string | null, y: string | null) => {
    const next = new URLSearchParams();
    if (x) next.set("t1", x.toLowerCase());
    if (y) next.set("t2", y.toLowerCase());
    setParams(next, { replace: true });
  };

  // Tonight's games make good starting points.
  const tonight = todays.map((g) => [ourAbv(g.away.abv), ourAbv(g.home.abv)] as const).filter((p): p is readonly [string, string] => !!p[0] && !!p[1]);

  const both = left && right;
  const upcoming = games.find((g) => !g.done && g.date.getTime() > Date.now() - 3 * 60 * 60 * 1000);

  const tally = (() => {
    if (!both || !stats) return null;
    const count = (pairs: [number | null, number | null, boolean?][]) => {
      const c: [number, number] = [0, 0];
      for (const [l, r, low] of pairs) {
        const w = leader(l, r, low);
        if (w) c[w < 0 ? 0 : 1]++;
      }
      return c;
    };
    return {
      stats: count(TEAM_STAT_ROWS.map((s) => [stats[0][s.key], stats[1][s.key], s.lowerIsBetter])),
      groups: count(GROUP_NAMES.map((_, i) => [left.rating.groups[i] ?? null, right.rating.groups[i] ?? null])),
    };
  })();

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[1.33] font-bold md:text-[30px] md:leading-[1.2]">Compare teams</h1>
          <p className="mt-1 hidden text-[15px] text-gray-400 md:block">{seasonLabel(undefined, true)} team stats, form and NBA 2K roster ratings, side by side.</p>
        </div>
        <div className="flex items-center gap-3">
          <CompareSwitch active="teams" />
          {(a || b) && (
            <button type="button" onClick={() => setPair(b, a)} className={swapButton}>
              ⇄ Swap <span className="ml-1 hidden md:inline">sides</span>
            </button>
          )}
        </div>
      </div>

      <TeamMatchupHeader
        left={left}
        right={right}
        onPick={(s, abv) => (s === 0 ? setPair(abv, b) : setPair(a, abv))}
        next={upcoming ? nextText(upcoming.date) : null}
        tally={tally}
      />
      {upcoming && (
        <p className="-mt-2 block text-center text-[12px] font-bold tracking-[0.06em] text-orange uppercase md:hidden">{nextText(upcoming.date)}</p>
      )}

      {isError ? (
        <p className="text-red-300">Couldn't load teams. Try again in a minute.</p>
      ) : !both || !stats || !ranks ? (
        <div className={cn(panel, "px-4 py-5 md:px-6")}>
          <p className="text-[15px] text-gray-300">
            {isLoading ? "Loading teams…" : "Pick two teams to see their stats, form and 2K rosters side by side."}
          </p>
          {tonight.length > 0 && (
            <>
              <p className="mt-4 mb-2.5 text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase">
                Tonight's games
              </p>
              <div className="flex flex-wrap gap-2.5">
                {tonight.map(([x, y]) => (
                  <button type="button" key={x + y} onClick={() => setPair(x, y)} className={cn(pillButton, "text-gray-100")}>
                    {x} @ {y}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          {/* Phones: one section at a time */}
          <nav aria-label="Compare view" className="flex items-center gap-6 border-b border-line md:hidden">
            {(
              [
                ["stats", "Team stats"],
                ["form", "Form"],
                ["twok", "2K roster"],
              ] as const
            ).map(([k, label]) => (
              <button type="button" key={k} onClick={() => setView(k)} aria-pressed={view === k} className={viewTab(view === k)}>
                {label}
              </button>
            ))}
          </nav>

          <div className="grid grid-cols-1 items-start gap-4 md:gap-6 lg:grid-cols-[1fr_420px]">
            <div className="flex min-w-0 flex-col gap-4 md:gap-6">
              <div className={cn("md:block", view === "stats" ? "block" : "hidden")}>
                <TeamStatsCard stats={[stats[0], stats[1]]} ranks={ranks} games={[gamesPlayed(left.row), gamesPlayed(right.row)]} />
              </div>
              <div className={cn("flex-col gap-4 md:flex md:gap-6", view === "twok" ? "flex" : "hidden")}>
                <div className="block lg:hidden">
                  <TeamGroupsCard left={left} right={right} />
                </div>
                <TopPlayersCard left={left} right={right} />
              </div>
            </div>
            <div className="flex min-w-0 flex-col gap-4 md:gap-6">
              <div className="hidden lg:block">
                <TeamRadarCard left={left} right={right} />
              </div>
              <div className={cn("flex-col gap-4 md:flex md:gap-6", view === "form" ? "flex" : "hidden")}>
                <FormCard left={left} right={right} form={[form[0], form[1]]} />
                <MeetingsCard left={left} right={right} games={games} />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CompareTeams;
