import type React from "react";
import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";

const S = ({ className, style }: { className: string; style?: React.CSSProperties }) => (
  <Skeleton light style={style} className={cn("rounded-[2px]", className)} />
);

/** The player page's shape (hero, season strip, tabs, overview) while it loads. */
const PlayerSkeleton = () => (
  <div className="flex flex-col gap-3.5 md:gap-5" aria-hidden="true">
    {/* Hero: headshot, name, rating, bio, next game */}
    <div
      className={cn(
        "rounded-[14px] border border-[#2c2d33] px-4 pt-3.5 pb-4 md:px-7 md:pt-5 md:pb-0",
        "bg-[linear-gradient(160deg,#34353b_0%,#2a2b30_45%,#1b1c20_100%)] md:bg-[linear-gradient(100deg,#34353b_0%,#2a2b30_40%,#1b1c20_100%)]",
      )}
    >
      <S className="h-[13px] w-[120px]" />
      <div className="mt-3 flex items-end gap-3 md:mt-2 md:gap-7">
        <S className="h-[90px] w-[110px] flex-none rounded-t-xl md:h-[200px] md:w-[260px]" />
        <div className="flex-1 pb-1 md:pb-6">
          <S className="mb-3 h-3.5 w-[min(260px,80%)]" />
          <S className="mb-3 h-[26px] w-[min(340px,90%)] md:h-[42px]" />
          <S className="h-6 w-16 rounded-md" />
          <div className="mt-5 hidden gap-7 md:flex">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i}>
                <S className="mb-2 h-[11px] w-[46px]" />
                <S className="h-[15px] w-10" />
              </div>
            ))}
          </div>
        </div>
        <Skeleton className="hidden h-[70px] w-[230px] self-center rounded-xl lg:block" />
      </div>
    </div>

    {/* Season strip */}
    <div className={cn(panel, "grid grid-cols-4 gap-y-3 px-3.5 py-4 md:grid-cols-[170px_repeat(7,1fr)] md:px-[22px]")}>
      <div className="hidden md:block">
        <S className="mb-2 h-3 w-[60px]" />
        <S className="h-3 w-[100px]" />
      </div>
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} className="flex flex-col items-center gap-2">
          <S className="h-6 w-11" />
          <S className="h-2.5 w-[26px]" />
        </div>
      ))}
    </div>

    {/* Tabs */}
    <div className="flex gap-7 border-b border-[#2c2d33] pb-3">
      {[70, 66, 50, 74].map((w, i) => (
        <Skeleton key={i} style={{ width: w }} className="h-[15px] rounded-[2px]" />
      ))}
    </div>

    {/* Overview: last five games, 2K card */}
    <div className="grid items-start gap-3.5 md:gap-6 lg:grid-cols-[1fr_360px]">
      <div className={cn(panel, "px-3.5 py-4 md:px-[22px]")}>
        <S className="mb-5 h-5 w-[130px]" />
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className={cn("flex items-center gap-4 py-3", i > 0 && "border-t border-[#303137]")}>
            <S className="h-[13px] w-[70px]" />
            <S className="h-[13px] w-[90px]" />
            <S className="ml-auto h-[13px] max-w-[300px] flex-1" />
          </div>
        ))}
      </div>
      <div className={cn(panel, "hidden px-5 py-4 lg:block")}>
        <div className="mb-4 flex items-center gap-3.5">
          <S className="size-14 rounded-[10px]" />
          <div className="flex-1">
            <S className="mb-2 h-[11px] w-[70px]" />
            <S className="h-[13px] w-[150px]" />
          </div>
        </div>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <S key={i} className="mt-4 h-2" />
        ))}
      </div>
    </div>
  </div>
);

export default PlayerSkeleton;

// Placeholders for the overview cards whose data arrives after the page shows,
// sized like the finished cards so nothing below them moves when they fill in.

/** Rows of the "Last 5 games" table (heading excluded). */
export const GameRowsSkeleton = () => (
  <div aria-hidden="true" className="h-[328px] md:h-[256px]">
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <div key={i} className={cn("flex items-center gap-4 py-[15px] md:py-3", i > 0 && "border-t border-[#303137]")}>
        <S className="h-[13px] w-[70px]" />
        <S className="h-[13px] w-[60px]" />
        <S className="ml-auto h-[13px] max-w-[300px] flex-1" />
      </div>
    ))}
  </div>
);

/** The by-season stat chart (stat buttons, then bars). */
export const PpgSkeleton = () => (
  <div aria-hidden="true" className={cn(panel, "h-[255px] px-3.5 py-3.5 md:h-[285px] md:px-[22px] md:py-[18px]")}>
    <S className="h-5 w-[210px]" />
    <div className="mt-3 flex gap-1.5">
      {[44, 44, 44, 40, 40, 50, 50].map((w, i) => (
        <S key={i} className="h-7 rounded-full" style={{ width: w }} />
      ))}
    </div>
    <div className="mt-5 flex h-[120px] items-end gap-2 md:h-[150px]">
      {[45, 60, 70, 85, 75, 90, 80, 65].map((h, i) => (
        <S key={i} className="flex-1" style={{ height: `${h}%` }} />
      ))}
    </div>
  </div>
);

/** The 2K rating card. */
export const RatingCardSkeleton = () => (
  <div aria-hidden="true" className={cn(panel, "h-[403px] px-3.5 py-3.5 md:h-[430px] md:px-5 md:py-[18px]")}>
    <div className="mb-4 flex items-center gap-3.5">
      <S className="size-14 rounded-[10px]" />
      <div className="flex-1">
        <S className="mb-2 h-[11px] w-[70px]" />
        <S className="h-[13px] w-[150px]" />
      </div>
    </div>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <div key={i} className="mt-[22px] flex items-center gap-2.5">
        <S className="h-3 w-[80px]" />
        <S className="h-2 flex-1" />
      </div>
    ))}
  </div>
);
