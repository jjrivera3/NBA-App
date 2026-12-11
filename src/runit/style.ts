import { cn } from "@/lib/utils";

// The two sides of a run. Not orange: that's the site's own color, used everywhere.
export const YOU_COLOR = "#60a5fa";
export const OPP_COLOR = "#f472b6";
/** Players whose game is on right now (Yahoo's green). */
export const LIVE_TINT = "bg-[#1d4d33]/55";

const btn = "inline-flex h-10 items-center justify-center rounded-lg px-4 text-[14px] font-semibold whitespace-nowrap transition-colors";
export const primaryBtn = cn(btn, "bg-orange text-header hover:bg-orange-light disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-orange");
export const ghostBtn = cn(btn, "border border-line-strong text-gray-100 hover:bg-raised");
