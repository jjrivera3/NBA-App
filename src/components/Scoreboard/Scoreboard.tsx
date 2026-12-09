import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { fromUrlDate, isSameDay, longDate, toUrlDate } from "../../utils/dates";
import { useNavigate, useParams } from "react-router-dom";
import useTodaysGame from "../../hooks/useTodaysGame";
import { gamePhase, tipOff } from "../../utils/games";
import DateStrip, { TodayButton } from "./DateStrip";
import ScoreboardGame, { ScoreboardEvent } from "./ScoreboardGame";
import usePageMeta from "../../hooks/usePageMeta";

const ORDER = { live: 0, upcoming: 1, final: 2, other: 3 };

/** The Scores page: a date strip and that day's games, two per row. */
const Scoreboard = () => {
  usePageMeta("NBA Scores", "NBA scores for every game, live and final, with box scores, game flow and shot charts.");
  const navigate = useNavigate();
  const { dateParam } = useParams();
  const selected = (dateParam && fromUrlDate(dateParam)) || new Date();

  const { data, isLoading, error } = useTodaysGame(
    {
      year: String(selected.getFullYear()),
      month: String(selected.getMonth() + 1).padStart(2, "0"),
      day: String(selected.getDate()).padStart(2, "0"),
      limit: "0",
    },
  );

  const go = (d: Date) => navigate(`/scoreboard/${toUrlDate(d)}`, { replace: true });

  const events = ((data?.events ?? []) as unknown as ScoreboardEvent[])
    .filter((e) => e.status.type.name !== "STATUS_CANCELED")
    .sort((a, b) => ORDER[gamePhase(a.status.type)] - ORDER[gamePhase(b.status.type)]);
  const phases = events.map((e) => gamePhase(e.status.type));
  const live = phases.filter((p) => p === "live").length;
  const finals = phases.filter((p) => p === "final").length;
  const summary =
    events.length === 0
      ? ""
      : [
          `${events.length} game${events.length === 1 ? "" : "s"}`,
          live ? `${live} live` : "",
          finals === events.length ? "all final" : finals ? `${finals} final` : "",
          !live && !finals ? `first tip ${tipOff(events[0].competitions?.[0]?.date)}` : "",
        ]
          .filter(Boolean)
          .join(" · ");

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="flex items-center justify-between">
        <h1 className="text-[22px] leading-[1.33] font-bold md:text-[30px] md:leading-[1.2]">Scores</h1>
        {!isSameDay(selected, new Date()) && <TodayButton onClick={() => go(new Date())} />}
      </div>

      <DateStrip selected={selected} onChange={go} />

      <div className="mt-1 flex flex-wrap items-baseline gap-3">
        <h2 className="text-[16px] leading-[1.33] font-bold md:text-[20px] md:leading-[1.2]">
          {longDate(selected)}
          {isSameDay(selected, new Date()) ? " · Today" : ""}
        </h2>
        <p className="text-[14px] text-gray-400">{summary}</p>
      </div>

      {isLoading ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[230px] rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className={cn(panel, "p-6 text-gray-300")}>Couldn't load games for this day. Try again in a minute.</div>
      ) : events.length === 0 ? (
        <div className={cn(panel, "p-6 text-gray-300")}>No games on {longDate(selected)}.</div>
      ) : (
        <div className="grid gap-3 md:gap-5 lg:grid-cols-2">
          {events.map((e) => (
            <ScoreboardGame key={e.id} event={e} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Scoreboard;
