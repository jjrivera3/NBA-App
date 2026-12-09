import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Img } from "@/components/ui/img";
import { headshot, playerAvatar } from "../utils/players";
import { ratingTier } from "../utils/ratingTier";
import { CAP } from "./lineup";
import { RunPlayer, SlotKey } from "./types";
import { YOU_COLOR } from "./style";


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

export const Avatar = ({ name, color, className }: { name: string; color: string; className?: string }) => (
  <span aria-hidden="true" style={{ background: color }} className={cn("grid size-10 flex-none place-items-center rounded-full text-[16px] font-bold text-header", className)}>
    {name.charAt(0).toUpperCase()}
  </span>
);

export function CapMeter({ used, count, compact }: { used: number; count: number; compact?: boolean }) {
  const left = CAP - used;
  const color = left < 0 ? "#fc8181" : left <= 10 ? "#fbd38d" : YOU_COLOR;
  const text =
    count === 5 ? (left >= 0 ? `${left} under the cap` : `${-left} over the cap`) : `${5 - count} to pick · ${left} left to spend`;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] font-bold tracking-[0.06em] text-gray-400 uppercase">2K salary cap</span>
        <span className={cn("font-medium", compact ? "text-[14px]" : "text-[15px]")}>
          <span style={{ color }}>{used}</span>
          <span className="text-gray-500"> / {CAP}</span>
        </span>
      </div>
      <div role="meter" aria-label="2K cap used" aria-valuemin={0} aria-valuemax={CAP} aria-valuenow={used} className="mt-2 h-2.5 overflow-hidden rounded-full bg-page">
        <div className="h-full rounded-full transition-[width]" style={{ width: `${Math.min(100, (used / CAP) * 100)}%`, background: color }} />
      </div>
      <div className="mt-1.5 flex justify-between text-[12px] text-gray-300">
        <span>{text}</span>
        {!compact && <span>{count < 5 ? `Next pick up to ${Math.max(0, left)} OVR` : "Lineup complete"}</span>}
      </div>
    </div>
  );
}

/** The "this is a preview" notice on every Run It page until launch. */
export const PreviewNote = () => (
  <p className="mb-4 rounded-lg border border-orange/30 bg-orange/10 px-3.5 py-2 text-[13px] text-gray-200">
    <strong className="font-semibold text-orange">Preview.</strong> Run It isn't live yet: runs here are sample data, and runs you start are saved only in this browser.
  </p>
);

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
