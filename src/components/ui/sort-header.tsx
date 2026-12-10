import { cn } from "@/lib/utils";

/** A column heading that sorts its table: ▼ best first, ▲ worst first. */
export function SortHeader({
  label,
  active,
  worst,
  onClick,
  title,
  className,
}: {
  label: string;
  active: boolean;
  worst?: boolean;
  onClick: () => void;
  title?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title ?? (active ? (worst ? "Lowest first: click for highest" : "Highest first: click for lowest") : "Sort, highest first")}
      aria-label={`${label}: ${active ? (worst ? "sorted lowest first" : "sorted highest first") : "sort"}`}
      className={cn(
        "inline-flex items-center gap-0.5 whitespace-nowrap uppercase transition-colors hover:text-white",
        active ? "text-white" : "text-gray-400",
        className,
      )}
    >
      {label}
      <span aria-hidden className={cn("w-2.5 text-[9px]", active ? "text-orange" : "opacity-0")}>
        {worst ? "▲" : "▼"}
      </span>
    </button>
  );
}
