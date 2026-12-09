import { cn } from "@/lib/utils";

export const YOU_COLOR = "#f8991d";
export const OPP_COLOR = "#63b3ed";

const btn = "inline-flex h-10 items-center justify-center rounded-lg px-4 text-[14px] font-semibold whitespace-nowrap transition-colors";
export const primaryBtn = cn(btn, "bg-orange text-header hover:bg-orange-light disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-orange");
export const ghostBtn = cn(btn, "border border-line-strong text-gray-100 hover:bg-raised");
