import { GREEN } from "../StatStrip";

/** "+6.4": how far ahead the leader is. */
const DiffChip = ({ diff, decimals = 0 }: { diff: number; decimals?: number }) => (
  <span
    className="inline-block flex-none rounded-full bg-[rgba(104,211,145,0.14)] px-1.5 text-[11px] leading-[18px] font-bold whitespace-nowrap md:px-2"
    style={{ color: GREEN }}
  >
    +{Math.abs(diff).toFixed(decimals)}
  </span>
);

export default DiffChip;
