import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Img } from "@/components/ui/img";
import { headshot, playerAvatar } from "../utils/players";
import { ratingTier } from "../utils/ratingTier";
import { RunPlayer, SlotKey } from "./types";
import { YOU_COLOR } from "./style";
import { MdInfoOutline } from "react-icons/md";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CATEGORIES } from "./lineup";

const CATS = CATEGORIES.map((c) => c.label);


export const OvrChip = ({ ovr, className }: { ovr: number; className?: string }) => {
  const [ink, bg] = ratingTier(ovr);
  return (
    <span style={{ color: ink, background: bg }} className={cn("flex-none rounded-md px-[7px] text-[13px] leading-5 font-bold", className)} title="NBA 2K overall">
      {ovr}
    </span>
  );
};

export const Headshot = ({ p, className }: { p: Pick<RunPlayer, "espnID">; className?: string }) => (
  <Img src={headshot(p)} fallback={playerAvatar} className={cn("h-[35px] w-12 flex-none rounded-md bg-inset object-cover object-top", className)} />
);

export const SlotTag = ({ slot, className }: { slot: SlotKey; className?: string }) => (
  <span
    className={cn(
      "flex-none rounded-md py-0.5 text-center text-[11px] font-bold tracking-[0.04em]",
      slot === "FLEX" ? "bg-raised-2 text-gray-200" : "bg-orange/15 text-orange",
      className,
    )}
  >
    {slot}
  </span>
);

/** Their profile photo, or their initial on their side's color. */
export const Avatar = ({ name, color, src, className }: { name: string; color: string; src?: string | null; className?: string }) =>
  src ? (
    <img src={src} alt="" referrerPolicy="no-referrer" style={{ boxShadow: `0 0 0 2px ${color}` }} className={cn("size-10 flex-none rounded-full object-cover", className)} />
  ) : (
    <span aria-hidden="true" style={{ background: color }} className={cn("grid size-10 flex-none place-items-center rounded-full text-[16px] font-bold text-header", className)}>
      {name.charAt(0).toUpperCase()}
    </span>
  );

/** `nextMax`: the most the next pick can cost and still leave room to fill the rest. */
export function CapMeter({ used, count, cap, nextMax, compact }: { used: number; count: number; cap: number; nextMax?: number; compact?: boolean }) {
  const left = cap - used;
  const color = left < 0 ? "#fc8181" : left <= 10 ? "#fbd38d" : YOU_COLOR;
  const text =
    count === 5 ? (left >= 0 ? `${left} under the cap` : `${-left} over the cap`) : `${5 - count} to pick · ${left} left to spend`;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] font-bold tracking-[0.06em] text-gray-400 uppercase">2K salary cap</span>
        <span className={cn("font-medium", compact ? "text-[14px]" : "text-[15px]")}>
          <span style={{ color }}>{used}</span>
          <span className="text-gray-500"> / {cap}</span>
        </span>
      </div>
      <div role="meter" aria-label="2K cap used" aria-valuemin={0} aria-valuemax={cap} aria-valuenow={used} className="mt-2 h-2.5 overflow-hidden rounded-full bg-page">
        <div className="h-full rounded-full transition-[width]" style={{ width: `${Math.min(100, (used / cap) * 100)}%`, background: color }} />
      </div>
      <div className="mt-1.5 flex justify-between text-[12px] text-gray-300">
        <span>{text}</span>
        {!compact && count < 5 && nextMax !== undefined && nextMax > 0 && <span>Next pick up to {Math.min(99, nextMax)} OVR</span>}
      </div>
    </div>
  );
}

export const Breadcrumb = ({ children }: { children: ReactNode }) => <p className="text-[13px] text-gray-400">{children}</p>;

export const StatusPill = ({ kind, children }: { kind: "live" | "move" | "wait" | "win" | "loss"; children: ReactNode }) => (
  <span
    className={cn(
      "inline-flex flex-none items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[11px] font-bold tracking-[0.05em] whitespace-nowrap uppercase",
      kind === "live" && "bg-live/15 text-live",
      kind === "move" && "bg-orange/15 text-orange",
      kind === "wait" && "bg-raised-2 text-gray-300",
      kind === "win" && "bg-[rgba(72,187,120,0.16)] text-[#9ae6b4]",
      kind === "loss" && "bg-[rgba(229,62,62,0.16)] text-[#feb2b2]",
    )}
  >
    {kind === "live" && <span className="size-[7px] rounded-full bg-live" />}
    {children}
  </span>
);

const RULES: [string, string][] = [
  ["Pick a five", "A guard, a forward, a center and two flex spots (any position), with 2K ratings adding up to no more than the cap."],
  ["Win the most categories", "Your five's totals for the night against theirs in 8 categories. Most categories won takes the run; a tied category counts for neither side."],
  ["Turnovers: fewer wins", "TOV is the one category where the lower total wins."],
  ["If it's level", "Then more total points wins, then the points call closest to your five's actual points, then whoever locked in first."],
  ["Locks at the first tip-off", "You can edit your five until the night's first game starts. Neither side sees the other's five until then."],
];

/** The 8 categories in a row, and a "How it works" button that opens the rules. */
export function HowToWin({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="w-[68px] text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase">To win</span>
      <span className="text-[13px] text-gray-200">Most of 8 categories:</span>
      <ul className="flex flex-wrap gap-1.5" aria-label="Categories">
        {CATS.map((c) => (
          <li key={c} className="rounded-md bg-raised px-2 py-1 text-[12px] font-semibold text-white">
            {c}
            {c === "TOV" && <span className="ml-1 font-normal text-gray-400">fewest</span>}
          </li>
        ))}
      </ul>
      <Popover>
        <PopoverTrigger className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line-strong px-3 text-[13px] font-medium text-orange hover:bg-raised">
          <MdInfoOutline className="size-4" /> How it works
        </PopoverTrigger>
        <PopoverContent align="start" collisionPadding={12} className="max-h-(--radix-popover-content-available-height) w-[min(360px,calc(100vw-24px))] overflow-y-auto">
          <p className="text-[15px] font-bold">How Run It works</p>
          <ol className="mt-3 space-y-3">
            {RULES.map(([title, text], i) => (
              <li key={title} className="flex gap-2.5">
                <span className="grid size-6 flex-none place-items-center rounded-full bg-orange/15 text-[12px] font-bold text-orange">{i + 1}</span>
                <div>
                  <p className="text-[13px] font-semibold">{title}</p>
                  <p className="mt-0.5 text-[12px] text-gray-300">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </PopoverContent>
      </Popover>
    </div>
  );
}

/** "OUT" (red) or "GTD" (yellow: day-to-day, a game-time decision), from the injury report. */
export const InjuryTag = ({ injury, className }: { injury?: { out: boolean } | null; className?: string }) =>
  injury ? (
    <span
      title={injury.out ? "Out (injury report)" : "Game-time decision (injury report)"}
      className={cn(
        "inline-block flex-none rounded px-1.5 py-px align-[1px] text-[10px] leading-[14px] font-bold tracking-[0.04em]",
        injury.out ? "bg-[rgba(229,62,62,0.2)] text-[#ffb4b4]" : "bg-[rgba(236,201,75,0.16)] text-[#f6e05e]",
        className,
      )}
    >
      {injury.out ? "OUT" : "GTD"}
    </span>
  ) : null;
