import { useState } from "react";
import { cn } from "@/lib/utils";
import { cardTitle, panel } from "@/components/ui/panel";
import { Stat } from "../../entities/Stats";
import { careerRows } from "./careerRows";

/** The stats the chart can show, with the per-season and career values. */
const METRICS = [
  { key: "PTS", title: "Points per game", field: "pointsPerGame" },
  { key: "REB", title: "Rebounds per game", field: "totalReboundsPerGame" },
  { key: "AST", title: "Assists per game", field: "assistsPerGame" },
  { key: "STL", title: "Steals per game", field: "stealsPerGame" },
  { key: "BLK", title: "Blocks per game", field: "blocksPerGame" },
  { key: "FG%", title: "Field goal %", field: "fieldGoalPercentage", pct: true },
  { key: "3P%", title: "Three-point %", field: "threePointFieldGoalPercentage", pct: true },
] as const satisfies readonly { key: string; title: string; field: keyof Stat; pct?: boolean }[];
type Metric = (typeof METRICS)[number];

/** A stat as a number (the feed writes percentages as ".462"), percentages out of 100. */
const valueOf = (s: Stat | undefined, m: Metric) => {
  const v = Number(s?.[m.field]);
  if (!Number.isFinite(v)) return 0;
  return "pct" in m && m.pct ? v * 100 : v;
};

/** A stat for every season, picked from a row of buttons; best in orange, this season in blue. */
const PpgBars = ({ stats }: { stats: Stat[] }) => {
  const [metric, setMetric] = useState<Metric>(METRICS[0]);
  const { full, career } = careerRows(stats);
  if (full.length < 2) return null;

  // The feed's rows for the seasons shown, matched on season (traded seasons use the TOT line).
  const raw = new Map(
    stats.filter((s) => /^\d{4}-\d{4}$/.test(String(s.season))).map((s) => [`${String(s.season).slice(0, 4)}-${String(s.season).slice(7)}|${s.team}`, s]),
  );
  const bars = full.map((s) => ({ season: s.season, gp: s.gp, value: valueOf(raw.get(`${s.season}|${s.team}`), metric) }));
  const max = Math.max(...bars.map((b) => b.value), 0.1);
  const last = bars[bars.length - 1];
  // Best season: the highest value with at least 20 games.
  const eligible = bars.filter((b) => b.gp >= 20);
  const best = (eligible.length ? eligible : bars).reduce<(typeof bars)[number] | null>((b, s) => (!b || s.value > b.value ? s : b), null);
  const careerValue = career ? valueOf(career, metric) : null;

  return (
    <div className={cn(panel, "flex flex-1 flex-col px-3.5 py-3.5 md:px-[22px] md:py-[18px]")}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className={cardTitle}>
          {metric.title}
          <span className="hidden md:inline"> by season</span>
        </h2>
        {careerValue !== null && (
          <p className="text-[13px] whitespace-nowrap text-gray-400">
            Career <strong className="text-white">{careerValue.toFixed(1)}</strong>
            <span className="hidden md:inline"> · {String(career!.gamesPlayed)} games</span>
          </p>
        )}
      </div>
      <div className="mt-2.5 -mx-1 flex gap-1.5 overflow-x-auto overflow-y-hidden px-1 pb-0.5" role="group" aria-label="Stat">
        {METRICS.map((m) => (
          <button
            key={m.key}
            type="button"
            aria-pressed={m === metric}
            onClick={() => setMetric(m)}
            className={cn(
              "h-7 flex-none rounded-full px-2 text-[12px] font-semibold transition-colors sm:px-3",
              m === metric ? "bg-orange text-[#111]" : "bg-inset text-gray-300 hover:text-white",
            )}
          >
            {m.key}
          </button>
        ))}
      </div>
      <div className="mt-3 flex h-[130px] items-end gap-[3px] md:h-[170px] md:gap-[6px] lg:h-auto lg:min-h-[170px] lg:flex-1" role="img" aria-label={`${metric.title} by season`}>
        {bars.map((s) => (
          <div key={s.season} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <p className="hidden text-[11px] text-gray-300 md:block">{s.value.toFixed(1)}</p>
            <div
              style={{ height: `${(s.value / max) * 78}%` }}
              className={cn("min-h-[2px] w-full rounded-t", s === best ? "bg-orange" : s === last ? "bg-[#6ea8ff]" : "bg-[#4a4b52]")}
              title={`${s.season}: ${s.value.toFixed(1)}`}
            />
            <p className="hidden text-[10px] whitespace-nowrap text-gray-400 md:block">{s.season.slice(2)}</p>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-gray-400 md:hidden">
        <span>{bars[0].season}</span>
        {best && (
          <p className="text-orange">
            Best {best.value.toFixed(1)} ({best.season})
          </p>
        )}
        <span>{last.season}</span>
      </div>
    </div>
  );
};

export default PpgBars;
