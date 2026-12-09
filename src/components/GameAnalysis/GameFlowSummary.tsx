import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { GameFlowData } from "../../entities/GameV2";
import { analysisHeading, analysisPanel, periodName, table, td, th } from "./teamColors";

interface Props {
  flow: GameFlowData;
  colors: { home: string; away: string };
}

const Stat = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="rounded-md bg-[#1f1f1f] px-4 py-3">
    <p className="text-[12px] tracking-[0.025em] text-gray-400 uppercase">{label}</p>
    <p className="text-[20px] font-bold">{children}</p>
  </div>
);

const minutes = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/** Lead changes, largest leads, time leading, scoring runs and quarter scores. */
const GameFlowSummary = ({ flow, colors }: Props) => {
  const { home, away, timeLeadingSeconds: t } = flow;
  const total = t.home + t.away + t.tied || 1;
  const quarters = {
    away: flow.quarterScores.find((q) => q.homeAway === "away")?.linescores ?? [],
    home: flow.quarterScores.find((q) => q.homeAway === "home")?.linescores ?? [],
  };
  const periods = Math.max(quarters.away.length, quarters.home.length);

  return (
    <div className={analysisPanel}>
      <h3 className={cn(analysisHeading, "mb-4")}>Game Flow</h3>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Lead changes">{flow.leadChanges}</Stat>
        <Stat label="Times tied">{flow.timesTied}</Stat>
        <Stat label={`${away.abbreviation} largest lead`}>{flow.largestLead.away}</Stat>
        <Stat label={`${home.abbreviation} largest lead`}>{flow.largestLead.home}</Stat>
      </div>

      <div className="mt-5">
        <p className="mb-2 font-bold">Time leading</p>
        <div className="flex h-[26px] overflow-hidden rounded-md text-[12px] font-bold">
          {[
            { key: "away", s: t.away, bg: colors.away, label: away.abbreviation },
            { key: "tied", s: t.tied, bg: "#555", label: "Tied" },
            { key: "home", s: t.home, bg: colors.home, label: home.abbreviation },
          ]
            .filter((x) => x.s > 0)
            .map((x) => (
              <div
                key={x.key}
                className="flex items-center justify-center overflow-hidden whitespace-nowrap text-white [text-shadow:0_0_3px_rgba(0,0,0,0.8)]"
                style={{ width: `${(x.s / total) * 100}%`, background: x.bg }}
                title={`${x.label}: ${minutes(x.s)}`}
              >
                {x.s / total > 0.12 ? `${x.label} ${minutes(x.s)}` : ""}
              </div>
            ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        {periods > 0 && (
          <div className="overflow-x-auto">
            <p className="mb-2 font-bold">Scoring by quarter</p>
            <table className={table}>
              <thead>
                <tr>
                  <th className={th} />
                  {Array.from({ length: periods }, (_, i) => (
                    <th key={i} className={cn(th, "text-end")}>
                      {periodName(i + 1)}
                    </th>
                  ))}
                  <th className={cn(th, "text-end")}>T</th>
                </tr>
              </thead>
              <tbody>
                {(["away", "home"] as const).map((side) => (
                  <tr key={side}>
                    <td className={cn(td, "font-bold")} style={{ color: colors[side] }}>
                      {flow[side].abbreviation}
                    </td>
                    {Array.from({ length: periods }, (_, i) => {
                      const mine = quarters[side][i];
                      const theirs = quarters[side === "home" ? "away" : "home"][i];
                      return (
                        <td key={i} className={cn(td, "text-end", mine > theirs ? "font-bold" : "font-normal")}>
                          {mine ?? "-"}
                        </td>
                      );
                    })}
                    <td className={cn(td, "text-end font-bold")}>{quarters[side].reduce((a, b) => a + b, 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {flow.scoringRuns.length > 0 && (
          <div>
            <p className="mb-2 font-bold">Scoring runs</p>
            <div className="flex flex-col gap-2">
              {flow.scoringRuns.map((r, i) => (
                <div key={i} className="flex items-center gap-3 rounded-md border-l-4 bg-[#1f1f1f] px-3 py-2" style={{ borderLeftColor: colors[r.team] }}>
                  <p className="min-w-[90px] font-bold">
                    {r.teamAbbreviation} {r.points}-0
                  </p>
                  <p className="text-[14px] text-gray-400">
                    {periodName(r.start.period)} {r.start.clock} → {periodName(r.end.period)} {r.end.clock}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameFlowSummary;
