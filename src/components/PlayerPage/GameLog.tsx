import { cn } from "@/lib/utils";
import { teamLogo } from "../../utils/teamLogo";
import { fromTank01Abv } from "../../utils/teams";
import { GameRow } from "./playerData";

const COLS = "grid grid-cols-[110px_1fr_104px_46px_46px_46px_46px_64px_64px_48px] gap-x-1.5";
const dateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });

const resultColor = (r?: string) => (r === "W" ? "text-[#68d391]" : r === "L" ? "text-red-300" : "text-gray-400");
const ptsColor = (pts: number) => (pts >= 40 ? "text-orange" : "text-white");
const opp = (g: GameRow) => `${g.home ? "vs" : "@"} ${fromTank01Abv(g.opponent)}`;

/** Game-by-game lines: a table on desktop, compact rows on phones. */
const GameLog = ({ rows }: { rows: GameRow[] }) => {
  if (!rows.length) return <p className="py-3 text-gray-400">No games this season yet.</p>;
  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block">
        <div className={cn(COLS, "border-b border-line px-1.5 py-2 text-[12px] font-semibold text-gray-400")}>
          <span>DATE</span>
          <span>OPP</span>
          <span>RESULT</span>
          {["MIN", "PTS", "REB", "AST", "FG", "3PT", "+/-"].map((h) => (
            <p key={h} className="text-right">
              {h}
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
