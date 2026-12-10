import { useState } from "react";
import Player from "../../entities/Player";
import { GROUP_NAMES, RATING_GROUPS, groupAverage, sideColor } from "../../utils/compare";
import { ratingTier } from "../../utils/ratingTier";
import { cn } from "@/lib/utils";
import { panel } from "../ui/panel";
import { cardHeading } from "./buttons";
import MirrorRow from "./MirrorRow";
import SideValue from "./SideValue";

const TABS = ["Overview", ...GROUP_NAMES];

const Badge = ({ v }: { v: number }) => {
  const [ink, bg] = ratingTier(v);
  return (
    <span className="inline-block w-[34px] rounded-md text-center text-[13px] font-bold md:w-10 md:text-[14px]" style={{ color: ink, background: bg }}>
      {v}
    </span>
  );
};

/** 2K ratings by group, with tabs: Overview (group averages) or one group's ratings. */
const RatingsCard = ({ left, right }: { left: Player; right: Player }) => {
  const [tab, setTab] = useState("Overview");
  const a = left.rating, b = right.rating;

  const rows: [string, number, number][] =
    !a || !b
      ? []
      : tab === "Overview"
        ? GROUP_NAMES.map((g) => [g, groupAverage(a, g), groupAverage(b, g)])
        : RATING_GROUPS[tab].map(([k, label]) => [label, Number(a[k]) || 0, Number(b[k]) || 0]);

  return (
    <div className={cn(panel, "px-3.5 pt-3 pb-3 md:px-6 md:pt-4")}>
      <div className="flex flex-col items-stretch justify-between gap-0 md:flex-row md:items-end md:gap-4 md:border-b md:border-line">
        <h2 className={cn(cardHeading, "mb-3 hidden md:block")}>2K ratings</h2>
        {/* Underline tabs on desktop, chips on phones */}
        <nav aria-label="Rating group" className="flex items-center gap-1.5 overflow-x-auto overflow-y-hidden pb-2.5 md:gap-6 md:pb-0">
          {TABS.map((t) => {
            const on = t === tab;
            return (
              <button
                type="button"
                key={t}
                onClick={() => setTab(t)}
                aria-pressed={on}
                className={cn(
                  "flex-none rounded-full px-3 pt-1.5 pb-0 text-[13px] md:-mb-px md:rounded-none md:border-b-[3px] md:bg-transparent md:px-0 md:py-0 md:pb-3 md:text-[14px] md:hover:text-white",
                  on ? "bg-orange font-semibold text-[#111] md:border-orange md:text-white" : "bg-inset font-medium text-gray-300 md:border-transparent md:text-gray-400",
                )}
              >
                {t}
              </button>
            );
          })}
        </nav>
      </div>
      {rows.length === 0 ? (
        <p className="py-5 text-[14px] text-gray-400">2K ratings aren't available for {!a ? left.espnName : right.espnName}.</p>
      ) : (
        <div className="grid grid-cols-1 gap-x-10 lg:grid-cols-2">
          {rows.map(([label, l, r]) => (
            <MirrorRow
              key={label}
              label={label}
              left={
                <SideValue diff={l > r ? l - r : null}>
                  <Badge v={l} />
                </SideValue>
              }
              right={
                <SideValue diff={r > l ? r - l : null} right>
                  <Badge v={r} />
                </SideValue>
              }
              leftPct={l}
              rightPct={r}
              leftColor={sideColor(0, l >= r)}
              rightColor={sideColor(1, r >= l)}
              labelWidth={{ base: "92px", md: "130px" }}
              valueWidth={{ base: "38px", md: "88px" }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RatingsCard;
