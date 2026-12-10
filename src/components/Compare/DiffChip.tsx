/** "+6.4": how far ahead the leader is, in the leader's side color (as their bar). */
const DiffChip = ({ diff, decimals = 0, color }: { diff: number; decimals?: number; color: string }) => (
  <span
    className="inline-block flex-none rounded-full px-1.5 text-[11px] leading-[18px] font-bold whitespace-nowrap md:px-2"
    style={{ color, background: `${color}24` }}
  >
    +{Math.abs(diff).toFixed(decimals)}
  </span>
);

export default DiffChip;
