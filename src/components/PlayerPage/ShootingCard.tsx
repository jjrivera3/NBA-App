import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import Stats, { Stat } from "../../entities/Stats";
import { pct1 } from "./playerData";

const cols = "grid grid-cols-[1fr_76px_70px]";

/** Made-attempted per game and efficiency, this season next to career. */
const ShootingCard = ({ stats, career }: { stats?: Stats; career?: Stat & { effectiveFieldGoalPercentage?: string } }) => {
  if (!stats || !Number(stats.gamesPlayed)) return null;
  const c = career;
  const rows: [string, string, string][] = [
    ["Field goals", `${stats.fgm}-${stats.fga}`, c ? `${c.fieldGoalsMadePerGame}-${c.fieldGoalAttemptsPerGame}` : "—"],
    ["Threes", `${stats.tptfgm}-${stats.tptfga}`, c ? `${c.threePointFieldGoalsMadePerGame}-${c.threePointFieldGoalAttemptsPerGame}` : "—"],
    ["Free throws", `${stats.ftm}-${stats.fta}`, c ? `${c.freeThrowsMadePerGame}-${c.freeThrowAttemptsPerGame}` : "—"],
    ["Effective FG%", pct1(stats.effectiveShootingPercentage) || "—", pct1(c?.effectiveFieldGoalPercentage) || "—"],
    ["True shooting %", pct1(stats.trueShootingPercentage) || "—", "—"],
  ];
  return (
    <div className={cn(panel, "px-3.5 py-3.5 md:px-5 md:py-[18px]")}>
      <h2 className="text-[17px] leading-[1.33] font-bold md:text-[18px] md:leading-[1.2]">Shooting</h2>
      <div className={cn(cols, "my-1 text-[12px] text-gray-400")}>
        <span>Per game</span>
        <p className="text-right">This season</p>
        <p className="text-right">Career</p>
      </div>
      {rows.map(([k, now, car]) => (
        <div key={k} className={cn(cols, "border-t border-line py-2 text-[13px] md:text-[14px]")}>
          <p className="text-gray-300">{k}</p>
          <p className="text-right font-bold">{now}</p>
          <p className="text-right text-gray-400">{car}</p>
        </div>
      ))}
    </div>
  );
};

export default ShootingCard;
