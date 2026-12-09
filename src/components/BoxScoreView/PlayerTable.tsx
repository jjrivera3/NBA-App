import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Player } from "../../entities/BoxScoreTypes";
import { espnHeadshot } from "../../utils/games";
import { teamPath } from "../../utils/teams";
import { panel } from "../ui/panel";
import { Athlete, COLUMNS, pct, statOf } from "./stats";

const HIGHS = ["PTS", "REB", "AST"];
// Cell size and the sticky name column (128px on phones, 220px from md up).
const cell = "border-b border-[#303137] px-2 py-2 text-center whitespace-nowrap md:px-2.5";
const size = "text-[13px] md:text-[14px]";
const sticky = "sticky left-0 z-[1] w-32 max-w-32 min-w-32 bg-card pl-3 text-left md:w-[220px] md:max-w-[220px] md:min-w-[220px] md:pl-5";

/** One team's players: starters, bench, totals and who didn't play. */
const PlayerTable = ({ players }: { players: Player }) => {
  const g = players.statistics[0];
  const abv = players.team.abbreviation;
  const val = (a: Athlete, col: string) => statOf(g.names, a.stats, col);
  const played = g.athletes.filter((a) => !a.didNotPlay && a.stats.length);
  const out = g.athletes.filter((a) => a.didNotPlay || !a.stats.length);
  const highs = Object.fromEntries(HIGHS.map((c) => [c, Math.max(...played.map((a) => Number(val(a, c)) || 0))]));
  const starters = played.filter((a) => a.starter);
  const bench = played.filter((a) => !a.starter);
  const groups = starters.length ? [{ title: "Starters", list: starters }, { title: "Bench", list: bench }] : [{ title: "Players", list: played }];

  // DNPs grouped by reason: "Coach's decision: A, B · Injured: C".
  const reasons = new Map<string, string[]>();
  for (const a of out) {
    const r = (a.reason ?? "Did not play").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
    reasons.set(r, [...(reasons.get(r) ?? []), a.athlete.shortName]);
  }

  const name = (a: Athlete) => (
    <Link to={`${teamPath(abv)}/${a.athlete.displayName.toLowerCase().replace(/\s+/g, "-")}`} className="group flex items-center gap-2.5">
      <div className="hidden h-[27px] w-9 flex-none overflow-hidden rounded-[5px] bg-inset md:block">
        <img src={espnHeadshot(a.athlete.id, 72, 54)} alt="" className="size-full object-cover object-top" loading="lazy" />
      </div>
      <p className="line-clamp-1 text-ellipsis text-[13px] font-semibold group-hover:underline md:text-[14px]">{a.athlete.shortName}</p>
      {a.athlete.position?.abbreviation && <p className="hidden flex-none text-[12px] text-gray-500 md:block">{a.athlete.position.abbreviation}</p>}
    </Link>
  );

  return (
    <div className={cn(panel, "overflow-hidden")}>
      <div className="relative">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            {groups.map(({ title, list }) =>
              list.length ? (
                <tbody key={title}>
                  <tr>
                    <th className={cn(cell, sticky, "pt-4 text-[11px] tracking-[0.06em] text-gray-400 uppercase")}>{title}</th>
                    {COLUMNS.map((c) => (
                      <th key={c} className={cn(cell, "pt-4 text-[11px] font-bold text-gray-400")}>
                        {c}
                      </th>
                    ))}
                  </tr>
                  {list.map((a) => (
                    <tr key={a.athlete.id} className="hover:*:bg-[#2c2d33]">
                      <td className={cn(cell, size, sticky)}>{name(a)}</td>
                      {COLUMNS.map((c) => {
                        const v = val(a, c);
                        const high = HIGHS.includes(c) && Number(v) > 0 && Number(v) === highs[c];
                        return (
                          <td
                            key={c}
                            className={cn(cell, size, high ? "font-bold text-orange" : c === "PTS" ? "font-bold text-white" : "text-gray-200")}
                          >
                            {v}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              ) : null,
            )}
            <tbody>
              <tr>
                <td className={cn(cell, size, sticky, "border-b-0 font-bold")}>Totals</td>
                {COLUMNS.map((c) => (
                  <td key={c} className={cn(cell, size, "border-b-0 pb-0 font-bold")}>
                    {statOf(g.names, g.totals, c)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className={cn(cell, size, sticky, "border-b-0")} />
                {COLUMNS.map((c) => (
                  <td key={c} className={cn(cell, "border-b-0 pt-0.5 text-[12px] text-gray-400")}>
                    {["FG", "3PT", "FT"].includes(c) ? pct(statOf(g.names, g.totals, c)) : ""}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-[linear-gradient(90deg,rgba(38,39,44,0),#26272c)] md:hidden" />
      </div>
      {reasons.size > 0 && (
        <p className="border-t border-[#303137] px-3 py-3 text-[13px] text-gray-400 md:px-5">
          {[...reasons].map(([r, names], i) => (
            <span key={r}>
              {i ? " · " : ""}
              <span className="font-semibold text-gray-300">Did not play ({r.toLowerCase()}):</span> {names.join(", ")}
            </span>
          ))}
        </p>
      )}
    </div>
  );
};

export default PlayerTable;
