import { cn } from "@/lib/utils";
import { teamLogo } from "../../utils/teamLogo";
import MirrorRow from "../Compare/MirrorRow";
import { panel } from "../ui/panel";
import { Side, onDark } from "./stats";

const ROWS = [
  { label: "Field goal %", key: "Field Goal %" },
  { label: "3-point %", key: "Three Point %" },
  { label: "Free throw %", key: "Free Throw %" },
  { label: "Rebounds", key: "Rebounds" },
  { label: "Off. rebounds", key: "Offensive Rebounds" },
  { label: "Assists", key: "Assists" },
  { label: "Steals", key: "Steals" },
  { label: "Blocks", key: "Blocks" },
  { label: "Turnovers", key: "Total Turnovers", lowerIsBetter: true },
  { label: "Points in paint", key: "Points in Paint" },
  { label: "Fast break pts", key: "Fast Break Points" },
  { label: "Largest lead", key: "Largest Lead" },
];

const value = (s: Side, key: string) => {
  const v = s.team?.statistics.find((x) => x.label === key)?.displayValue;
  return v === undefined || v === "" ? null : Number(v);
};

/** The two teams' totals as mirrored bars; the better side gets its color. */
const TeamStats = ({ away, home }: { away: Side; home: Side }) => {
  const rows = ROWS.map((r) => ({ ...r, l: value(away, r.key), r: value(home, r.key) })).filter((r) => r.l !== null || r.r !== null);
  if (!rows.length) return <p className="text-gray-400">No team stats for this game yet.</p>;

  return (
    <div className={cn(panel, "mx-auto max-w-[860px] px-3.5 py-3 md:px-8 md:py-5")}>
      <div className="mb-2 flex justify-between">
        {[away, home].map((s, i) => (
          <div key={s.abv} className={cn("flex items-center gap-2", i && "flex-row-reverse")}>
            <img src={teamLogo(s.abv)} alt="" className="size-7" />
            <p className="font-bold">{s.name}</p>
          </div>
        ))}
      </div>
      {rows.map((row) => {
        const l = row.l ?? 0, r = row.r ?? 0;
        const max = Math.max(l, r) || 1;
        const lWins = row.lowerIsBetter ? l < r : l > r;
        const rWins = row.lowerIsBetter ? r < l : r > l;
        const fmt = (v: number | null, win: boolean) => (
          <p className={cn("text-[14px] md:text-[16px]", win ? "font-bold text-white" : "font-medium text-gray-400")}>{v ?? "—"}</p>
        );
        return (
          <MirrorRow
            key={row.key}
            label={row.label}
            left={fmt(row.l, lWins)}
            right={fmt(row.r, rWins)}
            leftPct={(l / max) * 100}
            rightPct={(r / max) * 100}
            leftColor={lWins ? onDark(away.color) : null}
            rightColor={rWins ? onDark(home.color) : null}
            labelWidth={{ base: "96px", md: "140px" }}
            valueWidth={{ base: "38px", md: "52px" }}
          />
        );
      })}
    </div>
  );
};

export default TeamStats;
