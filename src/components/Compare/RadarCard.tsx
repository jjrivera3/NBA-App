import { cn } from "@/lib/utils";
import Player from "../../entities/Player";
import Ratings from "../../entities/Ratings";
import { GROUP_NAMES, SIDE_COLORS, groupAverage } from "../../utils/compare";
import RatingRadar from "../RatingRadar";
import { panel } from "../ui/panel";
import { cardHeading } from "./buttons";
import DiffChip from "./DiffChip";

const lastName = (p: Player) => p.espnName.split(" ").slice(1).join(" ") || p.espnName;

/** Both players' 2K group averages on one radar; pick a category to compare. */
const RadarCard = ({ left, right }: { left: Player; right: Player }) => {
  const players = [left, right];
  const sides = players.map((p) => p.rating).filter(Boolean) as Ratings[];
  return (
    <div className={cn(panel, "h-full px-6 py-4")}>
      <h2 className={cardHeading}>2K profile</h2>
      <Legend names={players.map(lastName)} className="mt-1.5" />
      {sides.length < 2 ? (
        <p className="mt-6 text-[14px] text-gray-400">2K ratings aren't available for both players.</p>
      ) : (
        <div className="mt-2">
          <RatingRadar
            axes={GROUP_NAMES}
            min={40}
            series={sides.map((r, i) => ({ label: lastName(players[i]), values: GROUP_NAMES.map((g) => groupAverage(r, g)), color: SIDE_COLORS[i] }))}
            readout={(i) => {
              const [a, b] = sides.map((r) => groupAverage(r, GROUP_NAMES[i]));
              return <Readout group={GROUP_NAMES[i]} names={[lastName(left), lastName(right)]} values={[a, b]} />;
            }}
          />
        </div>
      )}
    </div>
  );
};

/** Each side's color swatch and name. */
export const Legend = ({ names, className }: { names: string[]; className?: string }) => (
  <div className={cn("flex gap-4 text-[13px] text-gray-300", className)}>
    {names.map((n, i) => (
      <div key={i} className="flex items-center gap-1.5">
        <div className="size-2.5 rounded-[2px]" style={{ background: SIDE_COLORS[i] }} />
        {n}
      </div>
    ))}
  </div>
);

/**
 * Under the radar: each side's rating in its color (the trailer's dimmed), and between
 * them the category with the leader's "+4" chip. Same chip and colors as the rows below.
 */
export const Readout = ({ group, names, values: [a, b] }: { group: string; names: [string, string]; values: [number, number] }) => {
  const side = (i: 0 | 1) => {
    const [mine, theirs] = i === 0 ? [a, b] : [b, a];
    return (
      <div className={cn("flex min-w-0 flex-col", i === 0 ? "items-end" : "items-start")}>
        <span className="max-w-full truncate text-[12px] text-gray-400">{names[i]}</span>
        <span className="text-[20px] leading-6 font-bold" style={{ color: mine >= theirs ? SIDE_COLORS[i] : `${SIDE_COLORS[i]}99` }}>
          {mine}
        </span>
      </div>
    );
  };
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-5">
      {side(0)}
      <div className="flex flex-col items-center">
        <span className="text-[12px] font-bold tracking-[0.06em] text-orange uppercase">{group}</span>
        {/* The lead, in the leader's color (the legend's): centered so both numbers balance. */}
        <span className="mt-1">
          {a === b ? (
            <span className="text-[11px] leading-[18px] text-gray-400">Even</span>
          ) : (
            <DiffChip diff={a - b} color={SIDE_COLORS[a > b ? 0 : 1]} />
          )}
        </span>
      </div>
      {side(1)}
    </div>
  );
};

export default RadarCard;
