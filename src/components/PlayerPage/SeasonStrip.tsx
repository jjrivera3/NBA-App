import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import Stats from "../../entities/Stats";
import { seasonLabel } from "../../utils/season";
import { pct1 } from "./playerData";

/** This season's averages in one row (two on phones). */
const SeasonStrip = ({ stats }: { stats?: Stats }) => {
  const gp = Number(stats?.gamesPlayed) || 0;
  const items: [string, string][] = [
    ["PTS", stats?.pts ?? ""],
    ["REB", stats?.reb ?? ""],
    ["AST", stats?.ast ?? ""],
    ["FG%", pct1(stats?.fgp)],
    ["3P%", pct1(stats?.tptfgp)],
    ["FT%", pct1(stats?.ftp)],
    ["TS%", pct1(stats?.trueShootingPercentage)],
  ];

  return (
    <div className={cn(panel, "px-3.5 py-3 md:px-[22px] md:py-4")}>
      <div className="grid grid-cols-4 items-center gap-y-2.5 md:grid-cols-[170px_repeat(7,1fr)]">
        <div className="col-span-full flex items-baseline justify-between md:col-auto md:flex-col">
          <p className="text-[11px] font-bold tracking-[0.06em] text-gray-300 uppercase md:text-[12px]">{seasonLabel()}</p>
          <p className="text-[12px] text-gray-400 md:text-[13px]">
            {gp ? `${gp} game${gp === 1 ? "" : "s"} · ${stats?.mins} min` : "No games yet"}
          </p>
        </div>
        {items.map(([k, v]) => (
          <div key={k} className="text-center md:border-l md:border-line">
            <p className="text-[21px] leading-[1.15] font-semibold md:text-[28px]">{gp ? v || "—" : "—"}</p>
            <p className="text-[11px] font-semibold text-gray-400 md:text-[12px]">{k}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SeasonStrip;
