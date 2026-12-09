import { cn } from "@/lib/utils";
import { ratingTier as tier } from "../../utils/ratingTier";

const RatingPill = ({ rating, small }: { rating?: number | null; small?: boolean }) => {
  if (!rating) return <span className={cn("text-gray-500", small ? "text-[11px]" : "text-[14px]")}>—</span>;
  const [ink, bg] = tier(rating);
  return (
    <span
      className={cn(
        "inline-block px-1.5 text-center font-bold",
        small ? "rounded-[4px] text-[11px]" : "min-w-[38px] rounded-md py-0.5 text-[14px]",
      )}
      style={{ color: ink, background: bg }}
      title="NBA 2K rating"
    >
      {rating}
    </span>
  );
};

export default RatingPill;
