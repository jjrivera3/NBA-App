import { cn } from "@/lib/utils";
import Player from "../../entities/Player";
import Ratings from "../../entities/Ratings";
import { GROUP_NAMES, SIDE_COLORS, groupAverage } from "../../utils/compare";
import RatingRadar from "../RatingRadar";
import { GREEN } from "../StatStrip";
import { panel } from "../ui/panel";
import { cardHeading } from "./buttons";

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

/** "Shooting · Curry 88 · Doncic 84 (+4 Curry)" under the radar. */
export const Readout = ({ group, names, values: [a, b] }: { group: string; names: [string, string]; values: [number, number] }) => (
  <>
    <strong className="text-orange">{group}</strong>{" "}
    ·{" "}
    <span className={a >= b ? "font-bold" : "font-normal"} style={{ color: SIDE_COLORS[0] }}>
      {names[0]} {a}
    </span>{" "}
    ·{" "}
    <span className={b >= a ? "font-bold" : "font-normal"} style={{ color: SIDE_COLORS[1] }}>
      {names[1]} {b}
    </span>{" "}
    <strong className="whitespace-nowrap" style={{ color: GREEN }}>
      {a === b ? "(even)" : `(+${Math.abs(a - b)} ${a > b ? names[0] : names[1]})`}
    </strong>
  </>
);

export default RadarCard;
