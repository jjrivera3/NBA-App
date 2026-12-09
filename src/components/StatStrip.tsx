import { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { panel } from "./ui/panel";

export interface StripItem {
  k: string;
  v: string;
  note?: string;
  ink?: string;
}

export const GREEN = "#68d391";
export const RED = "#fc8181";

/** Six headline numbers: one row on desktop, a 3×2 grid on phones. */
const StatStrip = ({ items, label }: { items: StripItem[]; label: string }) => (
  <section
    aria-label={label}
    className={cn(panel, "grid grid-cols-3 py-0 lg:grid-cols-(--cols) lg:py-4")}
    style={{ "--cols": `repeat(${items.length}, minmax(0, 1fr))` } as CSSProperties}
  >
    {items.map((it, i) => (
      <div
        key={it.k}
        className={cn(
          "min-w-0 border-line px-3 py-2.5 lg:px-[22px] lg:py-0",
          i % 3 ? "border-l" : "border-l-0",
          i > 2 && "border-t lg:border-t-0",
          i ? "lg:border-l" : "lg:border-l-0",
        )}
      >
        <div className="text-[11px] font-bold tracking-[0.06em] text-gray-400 uppercase lg:text-[12px]">{it.k}</div>
        <div className="text-[21px] leading-[1.25] font-light lg:text-[28px]" style={{ color: it.ink ?? "white" }}>
          {it.v}
        </div>
        <div className="overflow-hidden text-[11px] text-ellipsis whitespace-nowrap text-gray-400 lg:text-[13px]">{it.note || " "}</div>
      </div>
    ))}
  </section>
);

export default StatStrip;
