import { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  /** A string, or a string with small print under it. */
  label: ReactNode;
  left: ReactNode;
  right: ReactNode;
  /** Bar lengths, 0–100. */
  leftPct: number;
  rightPct: number;
  /** Bar color per side, or null for a gray bar. */
  leftColor: string | null;
  rightColor: string | null;
  /** Column widths on phones and desktop. */
  labelWidth: { base: string; md: string };
  valueWidth: { base: string; md: string };
}

const Bar = ({ pct, color, alignRight }: { pct: number; color: string | null; alignRight?: boolean }) => (
  <div className={cn("flex h-1.5 rounded-[3px] bg-[#1f2025]", alignRight ? "justify-end" : "justify-start")}>
    <div className="rounded-[3px]" style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color ?? "#4a4b52" }} />
  </div>
);

/** Two bars growing out from a center label: the left player's and the right's. */
const MirrorRow = ({ label, left, right, leftPct, rightPct, leftColor, rightColor, labelWidth, valueWidth }: Props) => (
  <div
    className="grid grid-cols-(--cols) items-center gap-1.5 border-b border-[#2f3036] py-2.5 last-of-type:border-b-0 md:grid-cols-(--cols-md) md:gap-2.5 md:py-2"
    style={
      {
        "--cols": `${valueWidth.base} 1fr ${labelWidth.base} 1fr ${valueWidth.base}`,
        "--cols-md": `${valueWidth.md} 1fr ${labelWidth.md} 1fr ${valueWidth.md}`,
      } as CSSProperties
    }
  >
    <div>{left}</div>
    <Bar pct={leftPct} color={leftColor} alignRight />
    <p className={cn("text-center text-[12px] leading-[1.25] font-semibold text-gray-300 md:text-[13px]", typeof label === "string" && "line-clamp-1 text-ellipsis")}>
      {label}
    </p>
    <Bar pct={rightPct} color={rightColor} />
    <div className="flex justify-end">{right}</div>
  </div>
);

export default MirrorRow;
