import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import Player from "../../entities/Player";
import { injuredPlayers } from "../../utils/injury";
import { headshot, playerAvatar, playerPath } from "../../utils/players";
import { Img } from "../ui/img";
import { panel } from "../ui/panel";

/** Side panel listing who is out or day-to-day. */
const InjuryReport = ({ players }: { players: Player[] }) => {
  const hurt = injuredPlayers(players);
  return (
    <div className={cn(panel, "px-5 py-4")}>
      <p className="mb-3 text-[17px] font-bold">Injury report</p>
      {hurt.length === 0 ? (
        <p className="text-[14px] text-gray-400">No injuries reported.</p>
      ) : (
        hurt.map(({ player, injury }) => (
          <Link to={playerPath(player)} key={player.playerID} className="flex items-center gap-3 py-2 hover:opacity-85">
            <div className="h-[30px] w-10 flex-none overflow-hidden rounded-md bg-line">
              <Img src={headshot(player)} fallback={playerAvatar} className="size-full object-cover object-top" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-ellipsis text-[14px] font-semibold">{player.espnName}</p>
              <p className="line-clamp-1 text-ellipsis text-[12px] text-gray-400">{injury.note}</p>
            </div>
            <p
              className={cn(
                "rounded-[4px] px-1.5 text-[10px] font-bold",
                injury.status === "out" ? "bg-[rgba(229,62,62,0.18)] text-[#feb2b2]" : "bg-[rgba(237,137,54,0.18)] text-[#fbd38d]",
              )}
            >
              {injury.label}
            </p>
          </Link>
        ))
      )}
    </div>
  );
};

export default InjuryReport;
