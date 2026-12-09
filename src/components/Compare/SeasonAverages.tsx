import { cn } from "@/lib/utils";
import Player from "../../entities/Player";
import { STAT_ROWS, leader, sideColor, statValue } from "../../utils/compare";
import { panel } from "../ui/panel";
import { cardHeading } from "./buttons";
import MirrorRow from "./MirrorRow";
import SideValue from "./SideValue";

const Value = ({ v, lead }: { v: number | null; lead: boolean }) => (
  <p className={cn("text-[15px] text-white md:text-[17px]", lead ? "font-bold" : "font-medium")}>{v === null ? "—" : v.toFixed(1)}</p>
);

/** Season averages as mirrored bars, with the leader's margin in a chip. */
const SeasonAverages = ({ left, right }: { left: Player; right: Player }) => (
  <div className={cn(panel, "h-full px-3.5 pt-2 pb-3 md:px-6 md:pt-4")}>
    <div className="mb-1 hidden items-baseline justify-between md:flex">
      <h2 className={cardHeading}>Season averages</h2>
      <p className="text-[13px] text-gray-400">
        {left.stats?.gamesPlayed ?? 0} games · {right.stats?.gamesPlayed ?? 0} games
      </p>
    </div>
    {STAT_ROWS.map((s) => {
      const l = statValue(left, s.key),
        r = statValue(right, s.key);
      const max = Math.max(l ?? 0, r ?? 0) || 1;
      const w = leader(l, r, s.lowerIsBetter);
      const diff = l !== null && r !== null ? Math.abs(l - r) : 0;
      return (
        <MirrorRow
          key={s.key}
          label={s.label}
          left={
            <SideValue diff={w < 0 ? diff : null} decimals={1}>
              <Value v={l} lead={w < 0} />
            </SideValue>
          }
          right={
            <SideValue diff={w > 0 ? diff : null} decimals={1} right>
              <Value v={r} lead={w > 0} />
            </SideValue>
          }
          leftPct={((l ?? 0) / max) * 100}
          rightPct={((r ?? 0) / max) * 100}
          leftColor={sideColor(0, w <= 0)}
          rightColor={sideColor(1, w >= 0)}
          labelWidth={{ base: "74px", md: "110px" }}
          valueWidth={{ base: "50px", md: "112px" }}
        />
      );
    })}
    <p className="mt-2 text-[12px] text-gray-500">The green chip is how far ahead the leader is. For turnovers, fewer is better.</p>
  </div>
);

export default SeasonAverages;
