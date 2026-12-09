import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import { Stat } from "../../entities/Stats";
import { careerRows } from "./careerRows";

/** Points per game for every season; best in orange, this season in blue. */
const PpgBars = ({ stats }: { stats: Stat[] }) => {
  const { full, career, best } = careerRows(stats);
  if (full.length < 2) return null;
  const max = Math.max(...full.map((s) => s.pts), 1);
  const last = full[full.length - 1];

  return (
    <div className={cn(panel, "px-3.5 py-3.5 md:px-[22px] md:py-[18px]")}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[17px] leading-[1.33] font-bold md:text-[20px] md:leading-[1.2]">
          Points per game<span className="hidden md:inline"> by season</span>
        </h2>
        {career && (
          <p className="text-[13px] whitespace-nowrap text-gray-400">
            Career <strong className="text-white">{String(career.pointsPerGame)}</strong>
            <span className="hidden md:inline"> · {String(career.gamesPlayed)} games</span>
          </p>
        )}
      </div>
      <div className="mt-3.5 flex h-[130px] items-end gap-[3px] md:h-[170px] md:gap-[6px]" role="img" aria-label="Points per game by season">
        {full.map((s) => (
          <div key={s.season} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <p className="hidden text-[11px] text-gray-300 md:block">{s.pts.toFixed(1)}</p>
            <div
              style={{ height: `${(s.pts / max) * 78}%` }}
              className={cn("min-h-[2px] w-full rounded-t", s === best ? "bg-orange" : s === last ? "bg-[#6ea8ff]" : "bg-[#4a4b52]")}
              title={`${s.season}: ${s.pts.toFixed(1)}`}
            />
            <p className="hidden text-[10px] whitespace-nowrap text-gray-400 md:block">{s.season.slice(2)}</p>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-gray-400 md:hidden">
        <span>{full[0].season}</span>
        {best && (
          <p className="text-orange">
            Best {best.pts.toFixed(1)} ({best.season})
          </p>
        )}
        <span>{last.season}</span>
      </div>
    </div>
  );
};

export default PpgBars;
