import { Skeleton } from "../ui/skeleton";

const bar: [string, string] = ["#3a3b42", "#4a4b52"];

/** The team header's shape (logo, name, record, next game, tabs) while team data loads. */
const TeamHeadingSkeleton = () => (
  <div
    className="mb-4 rounded-[14px] border border-[#2c2d33] bg-[linear-gradient(100deg,#34353b_0%,#2a2b30_35%,#1b1c20_100%)] px-4 pt-5 md:mb-6 md:px-7 md:pt-6"
    aria-hidden="true"
  >
    <div className="flex items-center gap-3.5 md:gap-5">
      <Skeleton colors={bar} className="size-14 rounded-full md:size-[84px]" />
      <div className="flex-1">
        <Skeleton colors={bar} className="mb-3 h-[22px] w-[min(360px,70%)] md:h-[34px]" />
        <Skeleton colors={bar} className="h-[15px] w-[min(240px,55%)]" />
      </div>
      <Skeleton colors={["#2a2b30", "#34353b"]} className="hidden h-[70px] w-[230px] rounded-xl md:block" />
    </div>
    <div className="mt-4 flex gap-5 pb-3.5 md:mt-5 md:gap-7">
      {[54, 70, 82, 92].map((w) => (
        <Skeleton key={w} colors={bar} className="h-[15px]" style={{ width: w }} />
      ))}
    </div>
  </div>
);

export default TeamHeadingSkeleton;
