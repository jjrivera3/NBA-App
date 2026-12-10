import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import { Stat } from "../../entities/Stats";
import { careerRows, Season } from "./careerRows";
import { SortHeader } from "@/components/ui/sort-header";
import { sortRows, useSort } from "@/lib/sort";

/** The sortable columns: heading and the number to sort a season by. */
const SORTS = {
  GP: (s: Season) => s.gp,
  MIN: (s: Season) => Number(s.mins),
  PTS: (s: Season) => s.pts,
  REB: (s: Season) => Number(s.reb),
  AST: (s: Season) => Number(s.ast),
  "FG%": (s: Season) => Number(s.fg),
  "3P%": (s: Season) => Number(s.tp),
  "FT%": (s: Season) => Number(s.ft),
};
type SortKey = keyof typeof SORTS;

const COLS = "grid grid-cols-[64px_repeat(7,1fr)] px-3.5 md:grid-cols-[90px_70px_repeat(8,1fr)] md:px-2.5";
const cell = (v: string | number, className?: string) => <p className={cn("text-right", className)}>{v}</p>;

/** Every season's per-game line, the best one highlighted, and the career line. */
const CareerTab = ({ stats }: { stats: Stat[] }) => {
  const { seasons, career, best } = careerRows(stats);
  const { sort, toggle, reset } = useSort<SortKey>();
  if (!seasons.length) return <p className="text-gray-400">No career stats yet.</p>;

  const head = Object.keys(SORTS) as SortKey[];
  // A traded season's per-team lines stay under its season (TOT) line when sorting.
  const groups: Season[][] = [];
  for (const s of seasons) {
    if (s.partial && groups.length) groups[groups.length - 1].push(s);
    else groups.push([s]);
  }
  const ordered = sort.key ? sortRows(groups, (g) => SORTS[sort.key!](g[0]), sort.worst).flat() : seasons;
  return (
    <div className={cn(panel, "px-0 pt-2 pb-2 md:px-[22px] md:pt-[18px]")}>
      <div className="mb-2 hidden items-baseline justify-between md:flex">
        <h2 className="text-[20px] leading-[1.2] font-bold">
          Career <span className="text-[15px] font-medium text-gray-400">· per game, regular season</span>
        </h2>
        <p className="text-[13px] text-gray-400">
          <span className="mr-1.5 inline-block size-2.5 rounded-[2px] bg-[rgba(248,153,29,0.35)]" />
          Best season
        </p>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[560px] md:min-w-0">
          <div className={cn(COLS, "border-b border-line py-2.5 text-[12px] font-semibold text-gray-400")}>
            <span>
              <SortHeader label="Season" active={!sort.key} onClick={reset} title="Oldest season first" className="[&>span]:hidden" />
            </span>
            <span className="hidden md:block">TEAM</span>
            {head.map((h) => (
              <p key={h} className={cn("text-right", h === "MIN" && "hidden md:block")} aria-sort={sort.key === h ? (sort.worst ? "ascending" : "descending") : undefined}>
                <SortHeader label={h} active={sort.key === h} worst={sort.worst} onClick={() => toggle(h)} className="-mr-3" />
              </p>
            ))}
          </div>
          {ordered.map((s) => {
            const top = s === best;
            return (
              <div
                key={s.season + s.team}
                className={cn(
                  COLS,
                  "border-b border-[#303137] py-2 text-[13px] md:text-[14px]",
                  top && "bg-[rgba(248,153,29,0.14)]",
                  s.partial ? "text-gray-400" : "text-white",
                )}
              >
                <p className={cn("font-semibold", s.partial && "pl-3")}>{s.partial ? s.team : s.season}</p>
                <p className="hidden text-gray-400 md:block">{s.team}</p>
                {cell(s.gp)}
                {cell(s.mins, "hidden md:block")}
                {cell(s.pts.toFixed(1), cn("font-bold", top && "text-orange"))}
                {cell(s.reb)}
                {cell(s.ast)}
                {cell(s.fg)}
                {cell(s.tp)}
                {cell(s.ft)}
              </div>
            );
          })}
          {career && (
            <div className={cn(COLS, "py-3 text-[13px] font-bold md:text-[14px]")}>
              <span>Career</span>
              <span className="hidden md:block" />
              {cell(String(career.gamesPlayed))}
              {cell(String(career.minutesPerGame), "hidden md:block")}
              {cell(String(career.pointsPerGame))}
              {cell(String(career.totalReboundsPerGame))}
              {cell(String(career.assistsPerGame))}
              {cell(String(career.fieldGoalPercentage))}
              {cell(String(career.threePointFieldGoalPercentage))}
              {cell(String(career.freeThrowPercentage))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CareerTab;
