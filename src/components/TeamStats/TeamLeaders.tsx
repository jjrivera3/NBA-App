import { Link } from "react-router-dom";
import Player from "../../entities/Player";
import Stats from "../../entities/Stats";
import { headshot, playerAvatar, playerPath } from "../../utils/players";
import { cn } from "@/lib/utils";
import { Img } from "../ui/img";
import { panel } from "../ui/panel";
import { gp, MIN_GAMES, num } from "./teamStats";

const CATEGORIES: [keyof Stats, string][] = [
  ["pts", "Points"],
  ["reb", "Rebounds"],
  ["ast", "Assists"],
  ["stl", "Steals"],
  ["blk", "Blocks"],
  ["tptfgm", "3-pointers"],
];

/** The per-game leader in six categories, among players with enough games. */
const TeamLeaders = ({ players }: { players: Player[] }) => {
  const regulars = players.filter((p) => gp(p) >= MIN_GAMES);
  const leaders = CATEGORIES.flatMap(([key, label]) => {
    const best = [...regulars].sort((a, b) => num(b.stats?.[key]) - num(a.stats?.[key]))[0];
    return best ? [{ key, label, player: best, v: num(best.stats?.[key]).toFixed(1) }] : [];
  });
  if (!leaders.length) return null;

  return (
    <section aria-label="Team leaders">
      <h2 className="mb-2.5 text-[16px] font-bold md:mb-3 md:text-[20px]">
        Team leaders <span className="text-[12px] font-medium text-gray-400 md:text-[14px]">· per game, {MIN_GAMES}+ games</span>
      </h2>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-[14px] xl:grid-cols-6">
        {leaders.map(({ key, label, player, v }) => (
          <Link
            to={playerPath(player)}
            key={key}
            className={cn(panel, "flex min-w-0 flex-row items-center gap-2.5 p-2.5 hover:bg-[#2c2d33] md:p-[14px] xl:flex-col xl:items-stretch xl:gap-2")}
          >
            <div className="hidden text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase xl:block">{label}</div>
            <div className="flex flex-none items-center gap-2.5">
              <div className="h-8 w-11 flex-none overflow-hidden rounded-md bg-inset xl:h-[35px] xl:w-12">
                <Img src={headshot(player)} fallback={playerAvatar} className="size-full object-cover object-top" />
              </div>
              <div className="hidden text-[26px] leading-none font-light xl:block">{v}</div>
            </div>
            <div className="block min-w-0 xl:hidden">
              <div className="text-[11px] font-bold tracking-[0.06em] text-gray-400 uppercase">{label}</div>
              <div className="text-[19px] leading-[1.15] font-light">{v}</div>
              <div className="overflow-hidden text-[12px] font-semibold text-ellipsis whitespace-nowrap">{player.espnName}</div>
            </div>
            <div className="hidden overflow-hidden text-[14px] font-semibold text-ellipsis whitespace-nowrap xl:block">{player.espnName}</div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default TeamLeaders;
