import { cn } from "@/lib/utils";
import { teamLogo } from "../../utils/teamLogo";
import { fromTank01Abv } from "../../utils/teams";
import { GameRow } from "./playerData";
import { SortHeader } from "@/components/ui/sort-header";
import { sortRows, useSort } from "@/lib/sort";
import { Select } from "@/components/ui/select";

const made = (v: string) => Number(v.split("-")[0]);
/** The sortable columns: heading and the number to sort a game by (FG and 3PT by makes). */
const SORTS = {
  MIN: (g: GameRow) => Number(g.mins),
  PTS: (g: GameRow) => g.pts,
  REB: (g: GameRow) => Number(g.reb),
  AST: (g: GameRow) => Number(g.ast),
  FG: (g: GameRow) => made(g.fg),
  "3PT": (g: GameRow) => made(g.tp),
  "+/-": (g: GameRow) => Number(g.plusMinus),
};
type SortKey = keyof typeof SORTS;
/** The phone's "Sort by" choices (it has no column headings). */
const PHONE_SORTS: [string, SortKey | null][] = [
  ["Most recent", null],
  ["Most points", "PTS"],
  ["Most rebounds", "REB"],
  ["Most assists", "AST"],
  ["Most threes", "3PT"],
  ["Best +/-", "+/-"],
];

const COLS = "grid grid-cols-[110px_1fr_104px_46px_46px_46px_46px_64px_64px_48px] gap-x-1.5";
const dateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });

const resultColor = (r?: string) => (r === "W" ? "text-[#68d391]" : r === "L" ? "text-red-300" : "text-gray-400");
const ptsColor = (pts: number) => (pts >= 40 ? "text-orange" : "text-white");
const opp = (g: GameRow) => `${g.home ? "vs" : "@"} ${fromTank01Abv(g.opponent)}`;

/**
 * Game-by-game lines: a table on desktop, compact rows on phones. Sortable by any stat
 * (column headings on desktop; a "Sort by" menu on phones when `phoneSort` is set).
 */
const GameLog = ({ rows: games, phoneSort }: { rows: GameRow[]; phoneSort?: boolean }) => {
  const { sort, toggle, set, reset } = useSort<SortKey>();
  if (!games.length) return <p className="py-3 text-gray-400">No games this season yet.</p>;
  const rows = sort.key ? sortRows(games, SORTS[sort.key], sort.worst) : games;
  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block">
        <div className={cn(COLS, "border-b border-line px-1.5 py-2 text-[12px] font-semibold text-gray-400")}>
          <span>
            <SortHeader label="Date" active={!sort.key} onClick={reset} title="Most recent first" className="[&>span]:hidden" />
          </span>
          <span>OPP</span>
          <span>RESULT</span>
          {(Object.keys(SORTS) as SortKey[]).map((h) => (
            <p key={h} className="text-right" aria-sort={sort.key === h ? (sort.worst ? "ascending" : "descending") : undefined}>
              <SortHeader label={h} active={sort.key === h} worst={sort.worst} onClick={() => toggle(h)} className="-mr-3" />
            </p>
          ))}
        </div>
        {rows.map((g, i) => (
          <div key={g.gameID} className={cn(COLS, "items-center px-1.5 py-2.5 text-[14px]", i > 0 && "border-t border-[#303137]")}>
            <p className="text-gray-300">{dateFmt.format(g.date)}</p>
            <div className="flex items-center gap-2 font-semibold">
              <img src={teamLogo(g.opponent)} alt="" className="size-6" />
              {opp(g)}
            </div>
            <p>
              <span className={cn("font-bold", resultColor(g.result))}>{g.result ?? ""}</span>{" "}
              <span className="text-[13px] text-gray-400">{g.score ?? ""}</span>
            </p>
            <p className="text-right text-gray-300">{g.mins}</p>
            <p className={cn("text-right font-bold", ptsColor(g.pts))}>{g.pts}</p>
            <p className="text-right">{g.reb}</p>
            <p className="text-right">{g.ast}</p>
            <p className="text-right text-gray-300">{g.fg}</p>
            <p className="text-right text-gray-300">{g.tp}</p>
            <p className={cn("text-right", g.plusMinus.startsWith("-") ? "text-red-300" : "text-gray-300")}>{g.plusMinus}</p>
          </div>
        ))}
      </div>

      {/* Phone */}
      <div className="md:hidden">
        {phoneSort && (
          <label className="mb-1.5 flex items-center justify-end gap-2 text-[12px] text-gray-400">
            Sort by
            <Select
              className="h-8 w-[150px]"
              selectClassName="text-[13px]"
              value={PHONE_SORTS.findIndex(([, k]) => k === sort.key)}
              onChange={(e) => {
                const key = PHONE_SORTS[Number(e.target.value)][1];
                if (key) set({ key, worst: false });
                else reset();
              }}
            >
              {PHONE_SORTS.map(([label], i) => (
                <option key={label} value={i}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
        )}
        {rows.map((g, i) => (
          <div key={g.gameID} className={cn("grid grid-cols-[28px_1fr_auto] items-center gap-2.5 py-2.5", i > 0 && "border-t border-[#303137]")}>
            <img src={teamLogo(g.opponent)} alt="" className="size-[26px]" />
            <div className="min-w-0">
              <p className="line-clamp-1 text-[14px] font-semibold">
                {opp(g)} <span className="text-[12px] font-normal text-gray-400">{dateFmt.format(g.date)}</span>
              </p>
              <p className="line-clamp-1 text-[12px] text-gray-400">
                <span className={cn("font-bold", resultColor(g.result))}>{g.result ?? ""}</span>{" "}
                {[g.score, `${g.mins} min`, `${g.fg} FG`].filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="text-right text-[13px] text-gray-300">
              <p>
                <span className={cn("text-[18px] font-bold", ptsColor(g.pts))}>{g.pts}</span> pts
              </p>
              <p>
                {g.reb} reb · {g.ast} ast
              </p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default GameLog;
