import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { MdChevronLeft } from "react-icons/md";
import { cn } from "@/lib/utils";

/**
 * "‹ Back to …" as a small pill with a chevron. `onColor` for one sitting on a
 * colored background (a team-color hero): frosted, so it reads on any team's color.
 */
function BackLink({ to, children, onColor, className }: { to: string; children: ReactNode; onColor?: boolean; className?: string }) {
  return (
    <Link
      to={to}
      className={cn(
        "group inline-flex h-8 w-fit items-center gap-1 rounded-full border pr-3.5 pl-2 text-[13px] font-medium transition-colors",
        "outline-none focus-visible:shadow-[0_0_0_2px_var(--color-orange)]",
        onColor
          ? "border-white/20 bg-black/20 text-white backdrop-blur-sm hover:border-white/35 hover:bg-black/35"
          : "border-line-strong bg-card text-gray-200 hover:border-white/25 hover:bg-raised hover:text-white",
        className,
      )}
    >
      <MdChevronLeft aria-hidden className="size-[18px] transition-transform group-hover:-translate-x-0.5" />
      {children}
    </Link>
  );
}

export { BackLink };
