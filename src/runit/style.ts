import { cn } from "@/lib/utils";

// The two sides of a run. Not orange: that's the site's own color, used everywhere.
export const YOU_COLOR = "#6aa8f0";
export const OPP_COLOR = "#b8c1cc";
/** A won category's cell, whichever side won it (Yahoo's navy). */
export const WIN_FILL = "#1d3554";
/** Players whose game is on right now (Yahoo's green). */
export const LIVE_TINT = "bg-[#1d4d33]/55";

const btn = "inline-flex h-10 items-center justify-center rounded-lg px-4 text-[14px] font-semibold whitespace-nowrap transition-colors";
export const primaryBtn = cn(btn, "bg-orange text-header hover:bg-orange-light disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-orange");
export const ghostBtn = cn(btn, "border border-line-strong text-gray-100 hover:bg-raised");
