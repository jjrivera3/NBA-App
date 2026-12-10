import { Fragment, useState } from "react";
import { Link } from "react-router-dom";
import Player from "../../entities/Player";
import { SIDE_COLORS, ageFrom, edges } from "../../utils/compare";
import { formatHeight, headshot, playerAvatar, playerPath } from "../../utils/players";
import { ratingTier } from "../../utils/ratingTier";
import { teamLogo } from "../../utils/teamLogo";
import { fromTank01Abv, nickname, teamsByAbv } from "../../utils/teams";
import { cn } from "@/lib/utils";
import { Img } from "../ui/img";
import { panel } from "../ui/panel";
import { linkButton, pillButton } from "./buttons";
import PlayerPicker from "./PlayerPicker";

interface SideProps {
  player: Player | null;
  side: 0 | 1;
  players: Player[];
  onPick: (p: Player) => void;
}

const OverallBadge = ({ rating, size }: { rating?: number; size: "lg" | "sm" }) => {
  const [ink, bg] = rating ? ratingTier(rating) : ["#a3a3ab", "#33343a"];
  return (
    <div className="flex-none text-center">
      {size === "lg" && <p className="text-[11px] font-semibold tracking-[0.06em] text-gray-400">2K</p>}
      <p
        className={cn(size === "lg" ? "font-medium" : "font-bold", size === "lg" ? "rounded-[10px] px-3 text-[34px] leading-[1.3]" : "rounded-lg px-2.5 text-[18px] leading-normal")}
        style={{ color: ink, background: bg }}
        title="NBA 2K overall"
      >
        {rating ?? "—"}
      </p>
    </div>
  );
};

const longestWord = (name: string) => Math.max(...name.split(" ").map((w) => w.length));

/** One player's half of the header, or a search box while empty. */
const Side = ({ player, side, players, onPick }: SideProps) => {
  const [changing, setChanging] = useState(false);
  const right = side === 1;
  const team = player ? teamsByAbv.get(fromTank01Abv(player.team)) : undefined;
  const color = team?.info.colors[0] ?? "#33343a";
  const age = player ? ageFrom(player.bDay) : null;

  if (!player || changing) {
    return (
      <div className="flex flex-col justify-center gap-3 px-3 py-4 md:min-h-[170px] md:px-7 md:py-7">
        <p className="text-[13px] font-semibold" style={{ color: SIDE_COLORS[side] }}>
          {right ? "Player 2" : "Player 1"}
        </p>
        <PlayerPicker
          players={players}
          autoFocus={changing}
          onPick={(p) => {
            setChanging(false);
            onPick(p);
          }}
        />
        {changing && (
          <button type="button" className={cn(linkButton, "self-start text-gray-400")} onClick={() => setChanging(false)}>
            Cancel
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Desktop */}
      <div
        className={cn(
          "hidden h-full items-end pt-6 md:flex md:gap-3 md:px-5 xl:gap-5 xl:px-7",
          right ? "flex-row-reverse text-right" : "flex-row text-left",
        )}
        style={{ background: `linear-gradient(${right ? 260 : 100}deg, ${color}66 0%, #26272c 85%)` }}
      >
        <Img
          src={headshot(player, "full")}
          fallback={playerAvatar}
          loading="eager"
          className="flex-none object-cover object-top md:h-[94px] md:w-[130px] xl:h-[145px] xl:w-[200px]"
        />
        <div className="min-w-0 flex-1 pb-5">
          <div className={cn("flex items-center gap-2 text-[14px] text-gray-300", right ? "flex-row-reverse justify-end" : "flex-row justify-start")}>
            {team && <img src={teamLogo(team.info.abbrev)} alt="" className="size-[22px]" />}
            <p>
              {team ? nickname(team.name) : player.team}
              {player.jerseyNum ? ` · #${player.jerseyNum}` : ""}
            </p>
          </div>
          <Link
            to={playerPath(player)}
            className={cn(
              "mt-1 block leading-[1.15] font-bold [overflow-wrap:normal] [word-break:normal] hover:underline md:text-[22px]",
              longestWord(player.espnName) > 9 ? "xl:text-[24px]" : "xl:text-[28px]",
            )}
          >
            {player.espnName}
          </Link>
          <p className="mt-0.5 text-[14px] text-gray-400">{[player.pos, formatHeight(player.height), age ? `Age ${age}` : ""].filter(Boolean).join(" · ")}</p>
          <button type="button" className={cn(pillButton, "mt-3 text-gray-200")} onClick={() => setChanging(true)}>
            Change player
          </button>
        </div>
        <div className="pb-5">
          <OverallBadge rating={player.rating?.overallAttribute} size="lg" />
        </div>
      </div>

      {/* Phone */}
      <div
        className="flex h-full flex-col items-center px-3 pt-3.5 pb-3 text-center md:hidden"
        style={{ background: `linear-gradient(180deg, ${color}88 0%, #26272c 70%)` }}
      >
        <Img src={headshot(player)} fallback={playerAvatar} className="h-[87px] w-[120px] object-cover object-top" />
        <p className="mt-1.5 line-clamp-2 text-[15px] font-bold text-ellipsis">{player.espnName}</p>
        <div className="flex items-center gap-1.5 text-[12px] text-gray-400">
          {team && <img src={teamLogo(team.info.abbrev)} alt="" className="size-4" />}
          {[player.pos, formatHeight(player.height)].filter(Boolean).join(" · ")}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <OverallBadge rating={player.rating?.overallAttribute} size="sm" />
          <button type="button" className={cn(linkButton, "text-gray-300")} onClick={() => setChanging(true)}>
            Change
          </button>
        </div>
      </div>
    </>
  );
};

interface Props {
  left: Player | null;
  right: Player | null;
  players: Player[];
  onPick: (side: 0 | 1, p: Player) => void;
}

/** "Who leads": each side's count, per measure. */
export const Tally = ({ rows }: { rows: [string, number[]][] }) => (
  <div className="grid grid-cols-[36px_74px_36px] items-center gap-y-1 text-center">
    {rows.map(([label, [a, b]]) => (
      <Fragment key={label}>
        <p className="text-[20px] font-bold" style={{ color: SIDE_COLORS[0] }}>
          {a}
        </p>
        <p className="text-[12px] text-gray-400">{label}</p>
        <p className="text-[20px] font-bold" style={{ color: SIDE_COLORS[1] }}>
          {b}
        </p>
      </Fragment>
    ))}
  </div>
);

export const VsBadge = () => (
  <div className="flex size-[52px] items-center justify-center rounded-full border border-line-strong bg-inset font-bold text-orange">VS</div>
);

/** Both players facing each other, with a tally of who leads in between. */
const MatchupHeader = ({ left, right, players, onPick }: Props) => {
  const tally = left && right ? edges(left, right) : null;
  return (
    <div className={cn(panel, "grid grid-cols-2 overflow-visible rounded-[14px] *:min-w-0 md:grid-cols-[1fr_200px_1fr]")}>
      <div className={cn("h-full rounded-l-[14px]", left ? "overflow-hidden" : "overflow-visible")}>
        <Side player={left} side={0} players={players} onPick={(p) => onPick(0, p)} />
      </div>
      <div className="hidden flex-col items-center justify-center gap-2.5 border-x border-line p-4 md:flex">
        <VsBadge />
        {tally && (
          <>
            <p className="text-[11px] font-semibold tracking-[0.06em] text-gray-400 uppercase">Who leads</p>
            <Tally
              rows={[
                ["stats", tally.stats],
                ["2K ratings", tally.ratings],
              ]}
            />
          </>
        )}
      </div>
      <div className={cn("h-full rounded-r-[14px] border-l border-line md:border-l-0", right ? "overflow-hidden" : "overflow-visible")}>
        <Side player={right} side={1} players={players} onPick={(p) => onPick(1, p)} />
      </div>
    </div>
  );
};

export default MatchupHeader;
