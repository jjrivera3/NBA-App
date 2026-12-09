import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import Player2K from "../../entities/Player2K";
import Ratings from "../../entities/Ratings";
import { GROUP_NAMES, groupAverage } from "../../utils/compare";
import { RatingProfile } from "../../utils/ratingProfile";
import { ratingTier } from "../../utils/ratingTier";
import { ordinal } from "../../utils/teams";
import { BADGE_TIERS, GREEN, RED, ratingColor } from "./playerData";

const COUNT_KEYS: [keyof Player2K["badgeCounts"], string][] = [
  ["legendary", "Legend"],
  ["hallOfFame", "Hall of Fame"],
  ["gold", "Gold"],
  ["silver", "Silver"],
  ["bronze", "Bronze"],
];

/** 2K rating summary: overall, how it moved, group scores and badge counts. */
const RatingSnapshot = ({ rating, p2k, profile, onMore }: { rating: Ratings; p2k?: Player2K; profile: RatingProfile | null; onMore: () => void }) => {
  const overall = rating.overallAttribute;
  const [ink, bg] = ratingTier(overall);
  const moves = p2k?.seasonMovement ?? [];
  const change = moves.length > 1 ? moves[moves.length - 1].overall - moves[0].overall : 0;
  const peak = p2k?.ratingHistory.length ? Math.max(...p2k.ratingHistory.map((h) => h.overall)) : null;
  const note = [
    change ? `${change > 0 ? "Up" : "Down"} ${Math.abs(change)} since launch` : moves.length > 1 ? "Unchanged since launch" : "",
    peak ? `peak ${peak}` : "",
  ].filter(Boolean).join(" · ");
  const total = p2k ? Object.values(p2k.badgeCounts).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className={cn(panel, "px-3.5 py-3.5 md:px-5 md:py-[18px]")}>
      <div className="flex items-center gap-3.5">
        <p style={{ color: ink, background: bg }} className="rounded-[10px] px-3.5 text-[30px] leading-[1.2] font-medium md:text-[40px]">
          {overall}
        </p>
        <div>
          <p className="text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase">2K rating</p>
          {note && <p className="text-[13px] text-gray-300 md:text-[14px]">{note}</p>}
        </div>
      </div>
      {GROUP_NAMES.map((g) => {
        const v = groupAverage(rating, g);
        return (
          <div key={g} className="mt-3 grid grid-cols-[96px_1fr_28px] items-center gap-2.5 text-[13px] md:grid-cols-[104px_1fr_30px] md:text-[14px]">
            <p className="text-gray-300">{g}</p>
            <div className="h-1.5 rounded-[3px] bg-[#1f2025]">
              <div style={{ width: `${v}%`, background: ratingColor(v) }} className="h-full rounded-[3px]" />
            </div>
            <p className="text-right font-bold">{v}</p>
          </div>
        );
      })}
      {profile && (
        <div className="mt-4 text-[13px]">
          {[
            { a: profile.strengths[0], good: true },
            { a: profile.weaknesses[0], good: false },
          ].map(({ a, good }) => (
            <div key={a.key} className="flex items-baseline gap-2 border-t border-[#303137] py-1">
              <span style={{ color: good ? GREEN : RED }} className="w-2.5 font-bold">
                {good ? "+" : "–"}
              </span>
              <p className="text-gray-300">
                <strong className="text-white">
                  {a.label} {a.value}
                </strong>{" "}
                · {ordinal(a.pct)} pctl among {profile.peerLabel}
              </p>
            </div>
          ))}
        </div>
      )}
      {p2k && total > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {COUNT_KEYS.filter(([k]) => p2k.badgeCounts[k]).map(([k, label]) => {
            const color = BADGE_TIERS.find(([t]) => t === label)?.[1] ?? "#c9c9cf";
            return (
              <p key={k} style={{ color, background: `${color}26` }} className="rounded-[5px] px-2 py-0.5 text-[12px] font-bold">
                {p2k.badgeCounts[k]} {label}
              </p>
            );
          })}
        </div>
      )}
      <button
        type="button"
        onClick={onMore}
        className="mt-3.5 inline-flex items-center align-baseline text-[13px] leading-[normal] font-semibold text-orange hover:underline"
      >
        {total ? `All ratings and ${total} badges →` : "All ratings →"}
      </button>
    </div>
  );
};

export default RatingSnapshot;
