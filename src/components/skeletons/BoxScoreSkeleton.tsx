import { cn } from "@/lib/utils";
import { panel } from "../ui/panel";
import { Skeleton } from "../ui/skeleton";

const Team = ({ right }: { right?: boolean }) => (
  <div className={cn("flex items-center gap-2.5 md:gap-4", right && "flex-row-reverse")}>
    <Skeleton light className="size-11 rounded-full md:size-[76px]" />
    <div className="hidden md:block">
      <Skeleton light className="mb-2 h-6 w-[130px]" />
      <Skeleton light className={cn("h-3.5 w-20", right && "ml-auto")} />
    </div>
  </div>
);

/** The box score page's shape (header, leaders, tabs, player table) while it loads. */
const BoxScoreSkeleton = () => (
  <div className="flex flex-col gap-4 md:gap-5" aria-hidden="true">
    <Skeleton className="h-4 w-[130px]" />

    {/* Header: teams, score, line score */}
    <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[#2c2d33] bg-[linear-gradient(90deg,#303137_0%,#1b1c20_50%,#303137_100%)] px-4 py-5 md:px-9 md:py-8">
      <Team />
      <div className="flex items-center gap-3 md:gap-8">
        <Skeleton light className="h-[30px] w-11 md:h-[46px] md:w-[84px]" />
        <div className="hidden md:block">
          <Skeleton light className="mx-auto mb-3 h-3 w-11" />
          <Skeleton light className="h-[34px] w-[120px]" />
        </div>
        <Skeleton light className="h-[30px] w-11 md:h-[46px] md:w-[84px]" />
      </div>
      <Team right />
    </div>

    {/* Game leaders */}
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className={cn(panel, "px-4 py-3.5", i ? "hidden md:block" : "block")}>
          <Skeleton light className="mb-3 h-[11px] w-16" />
          <div className="flex gap-8">
            {[0, 1].map((j) => (
              <div key={j} className="flex items-center gap-2.5">
                <Skeleton light className="size-[34px] rounded-lg" />
                <div>
                  <Skeleton light className="mb-1.5 h-[18px] w-7" />
                  <Skeleton light className="h-[11px] w-[70px]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>

    {/* Tabs */}
    <div className="mt-1 flex gap-7 border-b border-[#2c2d33] pb-3">
      {[78, 82, 76, 78].map((w, i) => (
        <Skeleton key={i} className="h-[15px]" style={{ width: w }} />
      ))}
    </div>

    {/* Team switcher and player table */}
    <Skeleton className="h-10 w-[260px] rounded-[10px]" />
    <div className={cn(panel, "overflow-hidden")}>
      {Array.from({ length: 11 }, (_, i) => (
        <div key={i} className={cn("flex items-center gap-4 px-4 py-2.5", i && "border-t border-[#303137]")}>
          <Skeleton light className="size-7 flex-none rounded-full" />
          <Skeleton light className="h-[13px] w-[110px] flex-none md:w-[150px]" />
          <div className="flex flex-1 justify-end gap-4 overflow-hidden md:gap-8">
            {Array.from({ length: 10 }, (_, j) => (
              <Skeleton key={j} light className="h-[13px] w-[26px] flex-none" />
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default BoxScoreSkeleton;
