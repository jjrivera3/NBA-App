import { cn } from "@/lib/utils";

/** Small segmented control used on phones to pick one leaders list. */
export const StatTabs = <K extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: readonly { key: K; unit: string }[];
  value: K;
  onChange: (key: K) => void;
  label: string;
  className?: string;
}) => (
  <div className={cn("flex rounded-lg bg-inset p-1", className)} role="group" aria-label={label}>
    {options.map((c) => (
      <button
        key={c.key}
        type="button"
        aria-pressed={value === c.key}
        onClick={() => onChange(c.key)}
        className={cn(
          "h-6 min-w-6 rounded-md px-3 text-[12px] leading-[1.2] font-semibold transition-colors",
          value === c.key ? "bg-orange text-[#111]" : "text-gray-300 hover:bg-white/[0.06]",
        )}
      >
        {c.unit}
      </button>
    ))}
  </div>
);

/** "Show top 10" / "Show top 5" under a leaders list. */
export const MoreToggle = ({ expanded, onToggle }: { expanded: boolean; onToggle: () => void }) => (
  <button type="button" onClick={onToggle} className="mt-2 text-[13px] font-semibold text-orange hover:underline">
    {expanded ? "Show top 5" : "Show top 10"}
  </button>
);
