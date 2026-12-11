// The played-run page's parts: the category grid and each side's five with
// its stat lines. Built for phones first: no wide tables to scroll sideways.
import { cn } from "@/lib/utils";
import { CategoryResult, formatStat } from "../../runit/lineup";
import { OPP_COLOR, YOU_COLOR } from "../../runit/style";
import { PlayerLine, RunSide, StatLine } from "../../runit/types";
import { Headshot, InjuryTag, SlotTag } from "../../runit/ui";
import useInjuries from "../../runit/useInjuries";

/** One tile per category: both values, the leader's in their color, a bar for the split. */
export function CategoryGrid({ results, opp }: { results: CategoryResult[]; opp: string }) {
  return (
    <ol className="grid grid-cols-4 gap-2 lg:grid-cols-8" aria-label="Categories">
      {results.map((r) => {
        const total = r.you + r.opp;
        // TOV: fewer is better, so the bar shows the other side's count.
        const share = total ? (r.lowerWins ? r.opp : r.you) / total : 0.5;
        const lead = r.winner === "you" ? YOU_COLOR : r.winner === "opp" ? OPP_COLOR : null;
        return (
          <li
            key={r.label}
            aria-label={`${r.label}: you ${formatStat(r.you, r.pct)}, ${opp} ${formatStat(r.opp, r.pct)}${r.winner === "tie" ? ", tied" : ""}`}
            className="rounded-lg border bg-page/60 px-1 pt-2 pb-2.5 text-center md:px-2"
            style={{ borderColor: lead ? `${lead}55` : "rgba(255,255,255,0.08)" }}
          >
            <p className="text-[10px] font-bold tracking-[0.08em] text-gray-400">
              {r.label}
              {r.lowerWins && <span className="hidden font-medium tracking-normal normal-case lg:inline"> (fewer)</span>}
            </p>
            <p className={cn("mt-1 flex items-baseline justify-center gap-1 leading-none tabular-nums md:gap-1.5 md:text-[19px]", r.pct ? "text-[13px]" : "text-[17px]")}>
              <span className={r.winner === "you" ? "font-semibold" : "font-light text-gray-400"} style={r.winner === "you" ? { color: YOU_COLOR } : undefined}>
                {formatStat(r.you, r.pct)}
              </span>
              <span className="text-[11px] text-gray-600">·</span>
              <span className={r.winner === "opp" ? "font-semibold" : "font-light text-gray-400"} style={r.winner === "opp" ? { color: OPP_COLOR } : undefined}>
                {formatStat(r.opp, r.pct)}
              </span>
            </p>
            <div className="mt-2 flex h-1 overflow-hidden rounded-full bg-raised-2">
              <div style={{ width: `${share * 100}%`, background: YOU_COLOR, opacity: r.winner === "you" ? 1 : 0.3 }} />
              <div style={{ width: `${(1 - share) * 100}%`, background: OPP_COLOR, opacity: r.winner === "opp" ? 1 : 0.3 }} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** "10:40 - 2nd" → live "Q2 10:40"; "Final"; "10:30 PM ET" → upcoming; " · DNP" → didn't play. */
function gameState(status: string | undefined) {
  const s = status ?? "";
  const dnp = /DNP/.test(s);
  const base = s.replace(/\s*·\s*DNP$/, "").replace(/^DNP$/, "");
  if (/^final/i.test(base)) return { kind: "final" as const, text: base.replace(/^Final/i, "Final"), dnp };
  if (/\d:\d\d\s*[AP]M/i.test(base)) return { kind: "pre" as const, text: base.replace(/^\d+\/\d+ - /, "").replace(/ E[SD]?T$/, " ET"), dnp };
  const clock = base.match(/^([\d:.]+) - (\d)(?:st|nd|rd|th)$/);
  const ot = base.match(/^([\d:.]+) - (\d*)OT$/);
  const text = clock ? `Q${clock[2]} ${clock[1]}` : ot ? `${ot[2] || ""}OT ${ot[1]}` : base.replace(/End of (\d)(?:st|nd|rd|th)/, "End Q$1") || "–";
  return { kind: base ? ("live" as const) : ("pre" as const), text, dnp };
}

function GameStatus({ status }: { status?: string }) {
  const g = gameState(status);
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      {g.kind === "live" && <span className="size-1.5 flex-none rounded-full bg-[#fc8181]" />}
      <span className={g.kind === "live" ? "text-gray-200" : "text-gray-400"}>{g.text}</span>
    </span>
  );
}

const MAIN = ["PTS", "REB", "AST"] as const;
const main = (l: StatLine) => [l.pts, l.reb, l.ast];
/** The other categories, each kept on one line when the row wraps. */
const Rest = ({ l }: { l: StatLine }) => (
  <>
    {[`${l.stl} STL`, `${l.blk} BLK`, `${l.fg3m} 3PM`, `${l.fgm}-${l.fga} FG`, `${l.tov} TO`].map((t, i) => (
      <span key={t}><span className="whitespace-nowrap">{t}</span>{i < 4 && " · "}</span>
    ))}
  </>
);
const sum = (lines: PlayerLine[]): StatLine =>
  lines.reduce((t, { line }) => ({ pts: t.pts + line.pts, reb: t.reb + line.reb, ast: t.ast + line.ast, stl: t.stl + line.stl, blk: t.blk + line.blk, fg3m: t.fg3m + line.fg3m, fgm: t.fgm + line.fgm, fga: t.fga + line.fga, tov: t.tov + line.tov }), {
    pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, fg3m: 0, fgm: 0, fga: 0, tov: 0,
  });

/**
 * One side's five: each player's game (live, final, to come), points, rebounds
 * and assists up front, the other categories under his name, and the totals.
 * `shared`: players both fives have, marked "Both".
 */
export function FiveCard({ side, title, you, shared }: { side: RunSide; title: string; you: boolean; shared: Set<string> }) {
  const injuries = useInjuries();
  const color = you ? YOU_COLOR : OPP_COLOR;
  const byKey = new Map((side.lines ?? []).map((l) => [l.key, l]));
  const total = sum(side.lines ?? []);
  const num = "w-7 flex-none text-right tabular-nums sm:w-9 md:w-10";
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-line bg-card">
      <header className="flex items-center gap-2.5 border-b border-line px-3 py-3 sm:gap-3 sm:px-4" style={{ boxShadow: `inset 3px 0 0 ${color}` }}>
        <h2 className="min-w-0 flex-1 truncate text-[15px] font-semibold" style={{ color }}>{title}</h2>
        {MAIN.map((c) => <span key={c} className={cn(num, "text-[10px] font-bold tracking-[0.06em] text-gray-400")}>{c}</span>)}
      </header>
      <ul>
        {(side.lineup ?? []).map(({ slot, player }) => {
          const l = byKey.get(player.key);
          const injury = injuries?.get(String(player.espnID));
          return (
            <li key={player.key} className="flex items-center gap-2.5 border-b border-line px-3 py-3 last:border-b-0 sm:gap-3 sm:px-4">
              <div className="relative flex-none">
                <Headshot p={player} className="h-[33px] w-11 sm:h-[42px] sm:w-14" />
                <SlotTag slot={slot} className="absolute -bottom-1.5 left-1/2 w-10 -translate-x-1/2 py-0 text-[9px] leading-[14px] ring-2 ring-card" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-[14px] font-medium text-white">{player.name}</span>
                  {shared.has(player.key) && <span className="hidden flex-none rounded bg-raised-2 px-1 text-[10px] font-semibold text-gray-300 sm:inline">Both</span>}
                  {/DNP/.test(l?.status ?? "") && <span className="flex-none rounded bg-raised-2 px-1 text-[10px] font-bold tracking-[0.04em] text-gray-300">DNP</span>}
                </p>
                <p className="mt-0.5 flex min-w-0 items-center gap-1.5 overflow-hidden text-[12px] text-gray-400">
                  <InjuryTag injury={injury} />
                  <span className="flex-none">{player.team}</span>
                  <span className="text-gray-600">·</span>
                  <GameStatus status={l?.status} />
                </p>
                {l && <p className="mt-0.5 text-[11px] leading-snug text-gray-500"><Rest l={l.line} /></p>}
              </div>
              {(l ? main(l.line) : [null, null, null]).map((v, i) => (
                <span key={i} className={cn(num, "text-[17px]", v ? "font-medium text-white" : "font-light text-gray-500")}>{v ?? "–"}</span>
              ))}
            </li>
          );
        })}
      </ul>
      <footer className="flex items-center gap-2.5 border-t border-line bg-page/50 px-3 py-2.5 sm:gap-3 sm:px-4">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-bold tracking-[0.06em] text-gray-300">TOTAL</p>
          <p className="text-[11px] leading-snug text-gray-500"><Rest l={total} /></p>
        </div>
        {main(total).map((v, i) => <span key={i} className={cn(num, "text-[17px] font-semibold")} style={{ color }}>{v}</span>)}
      </footer>
    </section>
  );
}
