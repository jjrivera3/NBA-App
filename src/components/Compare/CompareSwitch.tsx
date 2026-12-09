import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const OPTIONS = [
  ["players", "Players", "/compare-players"],
  ["teams", "Teams", "/compare-teams"],
] as const;

/** Players | Teams, at the top of both Compare pages. */
const CompareSwitch = ({ active }: { active: "players" | "teams" }) => (
  <nav aria-label="Compare" className="flex flex-none rounded-[10px] border border-line bg-card p-[3px]">
    {OPTIONS.map(([key, label, to]) => {
      const on = key === active;
      return (
        <Link
          key={key}
          to={to}
          aria-current={on ? "page" : undefined}
          className={cn(
            "rounded-lg px-3 py-1 text-[13px] md:px-4 md:py-1.5 md:text-[14px]",
            on ? "bg-orange font-semibold text-[#111]" : "font-medium text-gray-300 hover:text-white",
          )}
        >
          {label}
        </Link>
      );
    })}
  </nav>
);

export default CompareSwitch;
