import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SIDE_COLORS } from "../../utils/compare";
import DiffChip from "./DiffChip";

/**
 * A value at one end of a MirrorRow, with the leader's difference chip:
 * beside it on desktop (toward the bar), under it on phones.
 */
const SideValue = ({ children, diff, decimals, right }: { children: ReactNode; diff: number | null; decimals?: number; right?: boolean }) => (
  <div className={cn("flex flex-col gap-1 md:items-center md:gap-2", right ? "items-end md:flex-row-reverse" : "items-start md:flex-row")}>
    {children}
    {diff !== null && <DiffChip diff={diff} decimals={decimals} color={SIDE_COLORS[right ? 1 : 0]} />}
  </div>
);

export default SideValue;
