import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BackLink } from "@/components/ui/back-link";
import { cn } from "@/lib/utils";
import useBoxScore from "../hooks/useBoxScore";
import { shortDate, toUrlDate } from "../utils/dates";
import { teamLogo } from "../utils/teamLogo";
import GameHeader from "./BoxScoreView/GameHeader";
import GameLeaders from "./BoxScoreView/GameLeaders";
import PlayerTable from "./BoxScoreView/PlayerTable";
import { sides } from "./BoxScoreView/stats";
import TeamStats from "./BoxScoreView/TeamStats";
import GameAnalysis from "./GameAnalysis/GameAnalysis";
import GamePreview from "./GamePreview/GamePreview";
import { usePreview } from "./GamePreview/previewData";
import BoxScoreSkeleton from "./skeletons/BoxScoreSkeleton";
import { TabBar, TabPanel } from "./ui/tabs";
import usePageMeta from "../hooks/usePageMeta";

const TABS = ["Box Score", "Team Stats", "Game Flow", "Shot Chart"] as const;
type Tab = (typeof TABS)[number];

/** A game's page: header, leaders, then box score / team stats / flow / shots. */
const BoxScore = () => {
  const { gameId = "" } = useParams<{ gameId: string }>();
  const [tab, setTab] = useState<Tab>("Box Score");
  const [teamIdx, setTeamIdx] = useState(0);
  const { data, isLoading, isError, isFetching, refetch } = useBoxScore(gameId, {
    refetchOnWindowFocus: true,
    staleTime: 10 * 60 * 1000,
  });
  // Before tip-off the box score is empty: show the matchup preview instead.
  const preview = usePreview(gameId);
  const names = data ? sides(data).map((s) => s.name) : null;
  usePageMeta(
    names ? `${names[0]} vs ${names[1]} Box Score` : undefined,
    names ? `${names[0]} vs ${names[1]}: box score, team stats, game flow and shot chart.` : undefined,
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [gameId]);

  if (!data && preview.data?.state === "pre") return <GamePreview gameId={gameId} game={preview.data} />;
  if (isLoading) return <BoxScoreSkeleton />;
  if (isError || !data)
    return (
      <div className="p-4 text-center md:p-8">
        <p className="mb-2 text-[18px] text-gray-200">Box score isn't available yet.</p>
        <p className="mb-4 text-gray-400">It shows up once the game tips off. Check back in a bit.</p>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="h-8 rounded-md bg-[#fbd38d] px-3 text-[14px] leading-[1.2] font-semibold text-[#1a202c] transition-colors hover:bg-[#f6ad55] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isFetching ? "Loading…" : "Try again"}
        </button>
      </div>
    );

  const [away, home] = sides(data);
  const date = data.game?.date ? new Date(data.game.date) : null;
  const picked = [away, home][teamIdx];
  const info = data.game;
  const footer = [
    info?.venue?.name ? `${info.venue.name}${info.venue.city ? `, ${info.venue.city}` : ""}` : "",
    info?.attendance ? `Attendance ${info.attendance.toLocaleString()}` : "",
    info?.officials?.length ? `Officials: ${info.officials.join(", ")}` : "",
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <BackLink to={date ? `/scoreboard/${toUrlDate(date)}` : "/scoreboard"}>
        Scores{date ? ` · ${shortDate(date)}` : ""}
      </BackLink>

      <GameHeader away={away} home={home} game={data.game} />
      <GameLeaders away={away} home={home} />

      <div className="mt-1">
        <TabBar id="boxscore" label="Game sections" tabs={TABS} value={tab} onChange={setTab} />
        {tab === "Box Score" && (
          <TabPanel id="boxscore" tab={tab} className="pt-4 pb-4 md:pt-5">
            <div role="tablist" aria-label="Team" className="mb-4 flex w-full rounded-xl border border-[#2c2d33] bg-inset p-1 md:w-fit">
              {[away, home].map((s, i) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={teamIdx === i}
                  key={s.abv}
                  onClick={() => setTeamIdx(i)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-2.5 rounded-[9px] px-3 py-2 text-[15px] font-semibold md:flex-none md:px-5",
                    teamIdx === i ? "bg-raised-2 text-white" : "text-gray-400",
                  )}
                >
                  <img src={teamLogo(s.abv)} alt="" className="size-6" />
                  {s.name}
                  <span className={cn("font-bold", teamIdx === i ? "text-white" : "text-gray-500")}>{s.score}</span>
                </button>
              ))}
            </div>
            {picked.players && <PlayerTable players={picked.players} />}
            <p className="mt-2 text-[12px] text-gray-500 md:hidden">Swipe the table for more stats →</p>
          </TabPanel>
        )}
        {tab === "Team Stats" && (
          <TabPanel id="boxscore" tab={tab} className="pt-4 pb-4 md:pt-5">
            <TeamStats away={away} home={home} />
          </TabPanel>
        )}
        {(tab === "Game Flow" || tab === "Shot Chart") && (
          <TabPanel id="boxscore" tab={tab}>
            <GameAnalysis gameId={gameId} view={tab === "Game Flow" ? "flow" : "shots"} boxScore={data} />
          </TabPanel>
        )}
      </div>

      {footer.length > 0 && <p className="text-[13px] text-gray-400">{footer.join(" · ")}</p>}
    </div>
  );
};

export default BoxScore;
