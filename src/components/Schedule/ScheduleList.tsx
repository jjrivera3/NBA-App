import { useState } from "react";
import { Link } from "react-router-dom";
import { seasonLabel } from "../../utils/season";
import { teamLogo } from "../../utils/teamLogo";
import { cn } from "@/lib/utils";
import { panel } from "../ui/panel";
import { GREEN, RED } from "../StatStrip";
import { monthTabs, ScheduleGame } from "./scheduleData";

const dateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });

const COLS = "grid-cols-[150px_minmax(0,1fr)_200px_100px_110px]";

const Tag = ({ children, solid }: { children: string; solid?: boolean }) => (
  <span
    className={cn(
      "flex-none rounded-[4px] px-1.5 text-[10px] font-bold tracking-[0.03em] md:text-[11px]",
      solid ? "bg-orange text-[#111]" : "border border-[rgba(248,153,29,0.4)] bg-transparent text-orange",
    )}
  >
    {children}
  </span>
);

const Result = ({ g }: { g: ScheduleGame }) => (
  <span className="flex items-center justify-end gap-1.5 text-[14px] md:justify-start md:gap-2.5 md:text-[15px]">
    <strong style={{ color: g.result === "W" ? GREEN : RED }}>{g.result}</strong>
    <span className="font-semibold tabular-nums">
      {g.us}-{g.them}
    </span>
  </span>
);

const BoxLink = ({ g }: { g: ScheduleGame }) =>
  g.boxScoreId ? (
    <Link to={`/boxscore/${g.boxScoreId}`} className="text-[12px] font-semibold text-orange hover:text-orange-light md:text-[14px]">
      Box score →
    </Link>
  ) : null;

/** The season by month: results with the running record, then upcoming tip-off times. */
const ScheduleList = ({ games }: { games: ScheduleGame[] }) => {
  const tabs = monthTabs(games);
  const next = games.find((g) => !g.done);
  // Open on the month of the next game (or the last month, once the season is over).
  const [month, setMonth] = useState(next?.month ?? games[games.length - 1]?.month);
  const rows = games.filter((g) => g.month === month);

  return (
    <section className={cn(panel, "overflow-hidden")}>
      <div className="flex items-center justify-between gap-4 px-3 pt-3 md:px-[22px] md:pt-[18px]">
        <h2 className="text-[16px] font-bold md:text-[20px]">
          Schedule{" "}
          <span className="text-[12px] font-medium text-gray-400 md:text-[15px]">
            · {seasonLabel()}
            <span className="hidden md:inline"> regular season</span>
          </span>
        </h2>
        <p className="hidden text-[13px] text-gray-400 md:block">
          Times in your time zone · <span className="font-semibold text-orange">NBA Cup</span> games tagged
        </p>
      </div>

      <nav aria-label="Month" className="flex gap-0 overflow-x-auto border-b border-line px-1.5 pt-1 md:gap-1.5 md:px-[22px] md:pt-3.5">
        {tabs.map((t) => {
          const active = t.key === month;
          return (
            <button
              type="button"
              key={t.key}
              onClick={() => setMonth(t.key)}
              aria-current={active ? "true" : undefined}
              aria-label={`${t.longLabel}, ${t.sub}`}
              className={cn(
                "flex-none rounded-t-lg border-b-[3px] px-2.5 pt-3 pb-2 hover:text-white md:flex-1 md:px-0 md:pt-2 md:pb-[7px]",
                active ? "border-orange text-white md:bg-line" : "border-transparent text-gray-400",
              )}
            >
              <div className="text-[14px] font-semibold md:text-[15px]">{t.label}</div>
              <div className="text-[11px] whitespace-nowrap text-gray-400 md:text-[12px]">{t.sub}</div>
            </button>
          );
        })}
      </nav>

      {/* Desktop header */}
      <div className={cn("hidden gap-x-4 border-b border-line px-[22px] py-2.5 text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase md:grid", COLS)}>
        <p>Date</p>
        <p>Opponent</p>
        <p>Result / time</p>
        <p>Record</p>
        <p />
      </div>

      {rows.map((g, i) => {
        const isNext = g === next;
        const opp = (
          <>
            <span className="overflow-hidden text-[14px] font-semibold text-ellipsis whitespace-nowrap md:text-[15px]">{g.opponentName}</span>
            {g.cup && <Tag>{"NBA CUP"}</Tag>}
            {isNext && <Tag solid>NEXT</Tag>}
          </>
        );
        return (
          <div
            key={g.id}
            className={cn("border-l-[3px]", i && "border-t border-t-[#303137]", isNext ? "border-l-orange bg-[rgba(248,153,29,0.07)]" : "border-l-transparent")}
          >
            {/* Desktop row */}
            <div className={cn("hidden items-center gap-x-4 py-2.5 pr-[22px] pl-[19px] md:grid", COLS)}>
              <p className="text-[15px] text-gray-200">{dateFmt.format(g.start)}</p>
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="w-[22px] flex-none text-[14px] text-gray-400">{g.home ? "vs" : "@"}</span>
                <img src={teamLogo(g.opponent)} alt="" className="size-8 flex-none object-contain" />
                {opp}
              </div>
              {g.done ? <Result g={g} /> : <p className="text-[15px] text-gray-200">{timeFmt.format(g.start)}</p>}
              <p className="text-[14px] text-gray-400">{g.after}</p>
              <div className="text-right">
                <BoxLink g={g} />
              </div>
            </div>

            {/* Phone row */}
            <div className="flex items-center gap-2.5 py-2.5 pr-3 pl-[9px] md:hidden">
              <img src={teamLogo(g.opponent)} alt="" className="size-[30px] flex-none object-contain" />
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="flex-none text-[14px] text-gray-400">{g.home ? "vs" : "@"}</span>
                  {opp}
                </div>
                <p className="text-[12px] text-gray-400">{dateFmt.format(g.start)}</p>
              </div>
              <div className="flex-none text-right">
                {g.done ? <Result g={g} /> : <p className="text-[13px] text-gray-200">{timeFmt.format(g.start)}</p>}
                <BoxLink g={g} />
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default ScheduleList;
