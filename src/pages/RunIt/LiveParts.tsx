// The played-run page's parts: the category grid and each side's five with
// its stat lines. Built for phones first: no wide tables to scroll sideways.
import { useRef, useState, type TouchEvent } from "react";
import { Link } from "react-router-dom";
import { IoBasketball } from "react-icons/io5";
import { cn } from "@/lib/utils";
import { CategoryResult, formatStat, scoreRun, tiedText } from "../../runit/lineup";
import { LIVE_TINT, OPP_COLOR, WIN_FILL, YOU_COLOR } from "../../runit/style";
import { GameScore, LineupSpot, PlayerLine, Run, RunSide, StatLine } from "../../runit/types";
import { Avatar, Headshot, InjuryTag, SlotTag } from "../../runit/ui";
import useInjuries from "../../runit/useInjuries";

/** Counts the times `value` has changed, so a change can light up (see Glow). */
function useChanged(value: unknown) {
  const [seen, setSeen] = useState(value);
  const [n, setN] = useState(0);
  if (seen !== value) {
    setSeen(value);
    setN(n + 1);
  }
  return n;
}

/** Lights up its (relative) parent for a moment; give it key={n} so each change replays it. */
const Glow = ({ className }: { className?: string }) => (
  <span aria-hidden="true" className={cn("stat-flash pointer-events-none absolute inset-0 bg-[#d6cfc7]/35", className)} />
);

/** A number that lights up when it changes, like Yahoo's StatTracker. */
export function Flash({ value, className, glow }: { value: string | number; className?: string; glow?: string }) {
  const n = useChanged(value);
  return (
    <span className={cn("relative inline-block", className)}>
      {n > 0 && <Glow key={n} className={cn("-inset-x-1.5 -inset-y-0.5 rounded", glow)} />}
      <span className="relative">{value}</span>
    </span>
  );
}

/** On the floor right now. */
const Ball = () => <IoBasketball aria-label="On the floor" title="On the floor" className="size-3 flex-none text-[#f8991d]" />;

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

/** "38-36" live, "W 110-93" final; `full` adds the opponent: "38-36 vs DEN". */
function scoreText(score: GameScore | undefined, status: string | undefined, full = false) {
  const g = gameState(status);
  if (!score || g.kind === "pre") return null;
  const result = g.kind === "final" ? (score.us > score.them ? "W " : "L ") : "";
  return `${result}${score.us}-${score.them}${full ? ` ${score.home ? "vs" : "@"} ${score.opp}` : ""}`;
}

function GameStatus({ status, score, onCourt }: { status?: string; score?: GameScore; onCourt?: boolean }) {
  const g = gameState(status);
  const text = scoreText(score, status, true);
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 whitespace-nowrap">
      {g.kind === "live" && <span className="size-1.5 flex-none rounded-full bg-[#fc8181]" />}
      <span className={g.kind === "live" ? "text-gray-200" : "text-gray-400"}>{g.text}</span>
      {text && <span className="truncate text-gray-400">· {text}</span>}
      {onCourt && <Ball />}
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
                {/* Wraps on narrow phones: the score, then the clock under it. */}
                <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 text-[12px] text-gray-400">
                  <InjuryTag injury={injury} />
                  <span className="flex-none whitespace-nowrap">
                    {player.team}
                    {scoreText(l?.score, l?.status) && <span className="text-gray-300"> {scoreText(l?.score, l?.status)}</span>}
                    <span className="text-gray-600"> ·</span>
                  </span>
                  <GameStatus status={l?.status} onCourt={l?.onCourt} />
                </p>
                {l && <p className="mt-0.5 text-[11px] leading-snug text-gray-500"><Rest l={l.line} /></p>}
              </div>
              {(l ? main(l.line) : [null, null, null]).map((v, i) => (
                <span key={i} className={cn(num, "text-[17px]", v ? "font-medium text-white" : "font-light text-gray-500")}><Flash value={v ?? "–"} /></span>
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

/** Each category as a table column, in the order the category grid uses. */
/** Shooting percentage under made-attempted ("33%", whole so it fits under "1-3"), nothing before a shot. */
const fgPct = (l: StatLine) => (l.fga ? `${Math.round((l.fgm / l.fga) * 100)}%` : "");

const COLS: { label: string; v: (l: StatLine) => string | number; wide?: boolean }[] = [
  { label: "PTS", v: (l) => l.pts },
  { label: "REB", v: (l) => l.reb },
  { label: "AST", v: (l) => l.ast },
  { label: "STL", v: (l) => l.stl },
  { label: "BLK", v: (l) => l.blk },
  { label: "3PM", v: (l) => l.fg3m },
  { label: "FG", v: (l) => `${l.fgm}-${l.fga}`, wide: true },
  { label: "TO", v: (l) => l.tov },
];

/** A table cell whose number lights up when it changes. */
function StatTd({ value, className, style }: { value: string | number; className?: string; style?: React.CSSProperties }) {
  const n = useChanged(value);
  return (
    <td className={cn("relative", className)} style={style}>
      {n > 0 && <Glow key={n} />}
      <span className="relative">{value}</span>
    </td>
  );
}

/** His game is on right now (and he's playing in it). */
const isLive = (l?: PlayerLine) => !!l && gameState(l.status).kind === "live" && !/DNP/.test(l.status);

/** A player's name, team and game, his headshot on the outside edge. */
function PlayerCell({ spot, line, right, shared }: { spot: LineupSpot; line?: PlayerLine; right?: boolean; shared: boolean }) {
  const injuries = useInjuries();
  const { player } = spot;
  const injury = injuries?.get(String(player.espnID));
  return (
    <div className={cn("flex min-w-0 items-center gap-2.5", right && "flex-row-reverse text-right")}>
      <Headshot p={player} className="h-[30px] w-10 flex-none" />
      <div className="min-w-0 flex-1">
        <p className={cn("flex min-w-0 items-center gap-1.5", right && "flex-row-reverse")}>
          <span className="truncate text-[14px] font-medium text-white">{player.name}</span>
          {shared && <span className="flex-none rounded bg-raised-2 px-1 text-[10px] font-semibold text-gray-300">Both</span>}
          {/DNP/.test(line?.status ?? "") && <span className="flex-none rounded bg-raised-2 px-1 text-[10px] font-bold tracking-[0.04em] text-gray-300">DNP</span>}
        </p>
        <p className={cn("mt-0.5 flex min-w-0 items-center gap-1.5 overflow-hidden text-[12px] text-gray-400", right && "flex-row-reverse")}>
          <InjuryTag injury={injury} />
          <span className="flex-none">{player.team}</span>
          <span className="text-gray-600">·</span>
          <GameStatus status={line?.status} score={line?.score} onCourt={line?.onCourt} />
        </p>
      </div>
    </div>
  );
}

/**
 * Desktop: both fives in one table, slot by slot, every category for each
 * player, and the totals with each category's leader in their color.
 */
export function HeadToHead({ run, results, shared }: { run: { you: RunSide; opponent: RunSide }; results: CategoryResult[]; shared: Set<string> }) {
  const mine = run.you.lineup ?? [];
  const theirs = run.opponent.lineup ?? [];
  const lineOf = (side: RunSide) => new Map((side.lines ?? []).map((l) => [l.key, l]));
  const myLines = lineOf(run.you);
  const theirLines = lineOf(run.opponent);
  const stat = (wide?: boolean) => cn("px-1 text-right tabular-nums", wide ? "w-[46px]" : "w-[34px]");
  const head = "pt-3 pb-2 text-[10px] font-bold tracking-[0.06em] text-gray-400";
  const cells = (l: PlayerLine | undefined) =>
    COLS.map((c) => (
      <StatTd key={c.label} value={l ? c.v(l.line) : "–"} className={cn(stat(c.wide), "text-[15px]", l ? "text-white" : "text-gray-500", isLive(l) && LIVE_TINT)} />
    ));
  const totals = (who: "you" | "opp", color: string) =>
    results.map((r) => {
      const v = who === "you" ? r.you : r.opp;
      const won = r.winner === who;
      return (
        <StatTd key={r.label} value={formatStat(v, r.pct)} className={cn(stat(r.pct), "text-[15px]", won ? "font-semibold" : "text-gray-400")} style={won ? { color } : undefined} />
      );
    });
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-card">
      <table className="w-full table-fixed border-collapse">
        <colgroup>
          <col />
          {COLS.map((c) => <col key={c.label} className={c.wide ? "w-[46px]" : "w-[34px]"} />)}
          <col className="w-[56px]" />
          {COLS.map((c) => <col key={c.label} className={c.wide ? "w-[46px]" : "w-[34px]"} />)}
          <col />
        </colgroup>
        <thead>
          <tr className="border-b border-line bg-page/60">
            <th className={cn(head, "pl-4 text-left text-[13px] tracking-normal")} style={{ color: YOU_COLOR, boxShadow: `inset 3px 0 0 ${YOU_COLOR}` }}>Your five</th>
            {COLS.map((c) => <th key={c.label} className={cn(head, stat(c.wide))}>{c.label}</th>)}
            <th className={cn(head, "text-center")}>POS</th>
            {COLS.map((c) => <th key={c.label} className={cn(head, stat(c.wide))}>{c.label}</th>)}
            <th className={cn(head, "pr-4 text-right text-[13px] tracking-normal")} style={{ color: OPP_COLOR, boxShadow: `inset -3px 0 0 ${OPP_COLOR}` }}>{run.opponent.name}'s five</th>
          </tr>
        </thead>
        <tbody>
          {mine.map((spot, i) => {
            const other = theirs[i];
            return (
              <tr key={i} className="border-b border-line">
                <td className={cn("py-2.5 pr-2 pl-4", isLive(myLines.get(spot.player.key)) && LIVE_TINT)}><PlayerCell spot={spot} line={myLines.get(spot.player.key)} shared={shared.has(spot.player.key)} /></td>
                {cells(myLines.get(spot.player.key))}
                <td className="bg-page/60 text-center"><SlotTag slot={spot.slot} className="mx-auto block w-11 py-0.5 text-[10px] leading-[16px]" /></td>
                {other ? cells(theirLines.get(other.player.key)) : COLS.map((c) => <td key={c.label} />)}
                <td className={cn("py-2.5 pr-4 pl-2", other && isLive(theirLines.get(other.player.key)) && LIVE_TINT)}>{other && <PlayerCell spot={other} line={theirLines.get(other.player.key)} right shared={shared.has(other.player.key)} />}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr className="bg-page/50">
            <td className="py-3 pl-4 text-[12px] font-bold tracking-[0.06em] text-gray-300">TOTAL</td>
            {totals("you", YOU_COLOR)}
            <td />
            {totals("opp", OPP_COLOR)}
            <td className="py-3 pr-4 text-right text-[12px] font-bold tracking-[0.06em] text-gray-300">TOTAL</td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}

/**
 * Desktop: the categories as Yahoo shows them, one row per side, each
 * category's winner filled in their color, and the categories won.
 */
export function CategoryTable({ results, you, opp, youCats, oppCats }: { results: CategoryResult[]; you: string; opp: string; youCats: number; oppCats: number }) {
  // Lines between the rows only; the columns line up without vertical lines.
  const cell = "border-y border-line-strong";
  const row = (who: "you" | "opp", name: string, color: string, won: number) => (
    <tr>
      <th scope="row" className={cn(cell, "py-3.5 pl-5 text-left text-[14px] font-medium")} style={{ color }}>{name}</th>
      {results.map((r) => {
        const lead = r.winner === who;
        return (
          <StatTd
            key={r.label}
            value={formatStat(who === "you" ? r.you : r.opp, r.pct)}
            className={cn(cell, "py-3.5 text-center text-[15px] tabular-nums", lead ? "font-semibold text-white" : "text-gray-400")}
            style={lead ? { background: WIN_FILL } : undefined}
          />
        );
      })}
      <td className={cn(cell, "bg-page/60 py-3.5 text-center text-[18px] font-semibold tabular-nums")} style={{ color: won >= (who === "you" ? oppCats : youCats) ? color : undefined }}>{won}</td>
    </tr>
  );
  return (
    // The wrapper keeps the rounded corners (a collapsed table can't round them).
    <div className="overflow-hidden rounded-lg border border-line-strong">
      <table className="-m-px w-[calc(100%+2px)] table-fixed border-collapse">
        <colgroup>
          <col className="w-[20%]" />
          {results.map((r) => <col key={r.label} />)}
          <col className="w-[76px]" />
        </colgroup>
        <thead className="bg-page/60">
          <tr className="text-[10px] font-bold tracking-[0.06em] text-gray-400">
            <th className={cn(cell, "py-3 pl-5 text-left")}>TEAM</th>
            {results.map((r) => (
              <th key={r.label} className={cn(cell, "py-3 text-center")}>
                {r.label}
                {r.lowerWins && <span className="font-medium tracking-normal normal-case"> (fewer)</span>}
              </th>
            ))}
            <th className={cn(cell, "py-3 text-center")}>WON</th>
          </tr>
        </thead>
        <tbody>
          {row("you", you, YOU_COLOR, youCats)}
          {row("opp", opp, OPP_COLOR, oppCats)}
        </tbody>
      </table>
    </div>
  );
}

/** "Stephen Curry" → "S. Curry", for narrow phones. */
const shortName = (name: string) => name.replace(/^(\S)\S*\s+(?=\S)/, "$1. ");

/** One side of a phone row: the player, and his number in the chosen category. */
function Half({ spot, line, col, right }: { spot?: LineupSpot; line?: PlayerLine; col: (typeof COLS)[number]; right?: boolean }) {
  const injuries = useInjuries();
  if (!spot) return <div className="flex-1" />;
  const { player } = spot;
  const injury = injuries?.get(String(player.espnID));
  const score = scoreText(line?.score, line?.status, true);
  const dnp = /DNP/.test(line?.status ?? "");
  return (
    <div className={cn("flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2", right && "flex-row-reverse", isLive(line) && LIVE_TINT)}>
      <div className={cn("min-w-0 flex-1", right && "text-right")}>
        <p className={cn("flex min-w-0 items-center gap-1", right && "flex-row-reverse")}>
          <span className="truncate text-[13px] font-semibold text-white">
            <span className="sm:hidden">{shortName(player.name)}</span>
            <span className="hidden sm:inline">{player.name}</span>
          </span>
          {dnp && <span className="flex-none rounded bg-raised-2 px-1 text-[9px] font-bold text-gray-300">DNP</span>}
        </p>
        <p className={cn("mt-0.5 flex min-w-0 items-center gap-1 text-[11px] text-gray-400", right && "flex-row-reverse")}>
          <InjuryTag injury={injury} />
          <span className="flex-none">{player.team}</span>
          <span className="text-gray-600">·</span>
          <GameStatus status={line?.status} />
        </p>
        {(score || line?.onCourt) && (
          <p className={cn("mt-0.5 flex min-w-0 items-center gap-1 text-[11px] text-gray-500", right && "flex-row-reverse")}>
            {score && <span className="truncate">{score}</span>}
            {line?.onCourt && <Ball />}
          </p>
        )}
      </div>
      <span className={cn("flex-none text-right tabular-nums", col.wide ? "text-[15px]" : "text-[18px]", line ? "font-semibold text-white" : "font-light text-gray-500", right && "text-left")}>
        <Flash value={line ? col.v(line.line) : "–"} />
        {col.wide && line && fgPct(line.line) && <span className="block text-[11px] font-normal text-gray-400">{fgPct(line.line)}</span>}
      </span>
    </div>
  );
}

/** The category nearest to flipping: tied first, then the smallest gap for its size. */
function closest(results: CategoryResult[]) {
  const gap = (r: CategoryResult) => Math.abs(r.you - r.opp) / Math.max(Math.abs(r.you), Math.abs(r.opp), 1);
  return results.reduce((best, r, i) => (gap(r) < gap(results[best]) ? i : best), 0);
}

/**
 * Phones: both fives head to head, slot by slot, like a fantasy matchup.
 * One category at a time; tap another to switch.
 */
export function MobileMatchup({ run, results, opp, at: picked, onAt }: { run: { you: RunSide; opponent: RunSide }; results: CategoryResult[]; opp: string; at?: number; onAt: (i: number) => void }) {
  // Opens on the closest category: that's where the run is being decided.
  const [first] = useState(() => closest(results));
  const at = picked ?? first;
  // Which way the last switch went, so the list slides in from that side.
  const [dir, setDir] = useState<"next" | "prev">("next");
  const touch = useRef<{ x: number; y: number } | null>(null);
  const go = (i: number) => {
    if (i < 0 || i >= results.length || i === at) return;
    setDir(i > at ? "next" : "prev");
    onAt(i);
  };
  // A sideways swipe on the list moves one category; up and down still scroll.
  const onTouchEnd = (e: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? at + 1 : at - 1);
  };
  const col = COLS[at];
  const r = results[at];
  const mine = run.you.lineup ?? [];
  const theirs = run.opponent.lineup ?? [];
  const lineOf = (side: RunSide) => new Map((side.lines ?? []).map((l) => [l.key, l]));
  const myLines = lineOf(run.you);
  const theirLines = lineOf(run.opponent);
  const total = (who: "you" | "opp", color: string) => (
    <span className={cn("text-[18px] tabular-nums", r.winner === who ? "font-semibold" : "text-gray-400")} style={r.winner === who ? { color } : undefined}>
      <Flash value={formatStat(who === "you" ? r.you : r.opp, r.pct)} />
    </span>
  );
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-card">
      <div className="grid grid-cols-8 gap-1 border-b border-line p-2" role="group" aria-label="Category">
        {results.map((c, i) => (
          <button
            key={c.label}
            type="button"
            aria-pressed={i === at}
            onClick={() => go(i)}
            className={cn("rounded-md py-1.5 text-[11px] font-bold tracking-[0.02em]", i === at ? "bg-white text-page" : "bg-raised-2 text-gray-300")}
          >
            {c.label === "FG%" ? "FG" : c.label === "TOV" ? "TO" : c.label}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between px-3 pt-3 pb-1 text-[12px] font-semibold">
        <span style={{ color: YOU_COLOR }}>You</span>
        <span style={{ color: OPP_COLOR }}>{opp}</span>
      </div>
      <ul
        key={at}
        className={cn("touch-pan-y space-y-1 px-1.5 pb-1.5", dir === "next" ? "slide-from-right" : "slide-from-left")}
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={onTouchEnd}
      >
        {mine.map((spot, i) => (
          <li key={i} className="flex items-center gap-1">
            <Half spot={spot} line={myLines.get(spot.player.key)} col={col} />
            <SlotTag slot={spot.slot} className="block w-10 py-1 text-[10px]" />
            <Half spot={theirs[i]} line={theirs[i] && theirLines.get(theirs[i].player.key)} col={col} right />
          </li>
        ))}
      </ul>
      <footer className="flex items-center justify-between border-t border-line bg-page/50 px-3.5 py-3">
        {total("you", YOU_COLOR)}
        <span className="text-[11px] font-bold tracking-[0.06em] text-gray-400">
          {r.label} TOTAL{r.lowerWins && <span className="font-medium tracking-normal normal-case"> (fewer wins)</span>}
        </span>
        {total("opp", OPP_COLOR)}
      </footer>
    </section>
  );
}

/**
 * Tonight's runs as one scoreboard bar (Yahoo's matchup list, laid across the
 * top so the stat table keeps its width): a segment per run with its status,
 * opponent, score and a bar for the split; the one you're on is lit and
 * underlined. Scrolls sideways when they don't fit.
 */
export function RunStrip({ runs, current }: { runs: Run[]; current: string }) {
  return (
    <nav aria-label="Tonight's runs" className="flex overflow-x-auto rounded-xl border border-line bg-card [scrollbar-width:none]">
      {runs.map((r) => {
        const { youCats, oppCats, tied, ahead } = scoreRun(r);
        const on = r.id === current;
        const live = r.status === "live";
        const how = live ? (ahead === "you" ? "You're up" : ahead === "opp" ? "You're down" : "Tied") : ahead === "you" ? "You won" : "You lost";
        return (
          <Link
            key={r.id}
            to={`/run-it/${r.id}`}
            aria-current={on ? "page" : undefined}
            className={cn(
              "relative flex w-[232px] flex-none flex-col gap-2 md:w-auto md:min-w-[232px] md:flex-1 border-r border-line px-4 pt-3 pb-3.5 transition-colors last:border-r-0",
              on ? "bg-raised" : "hover:bg-raised/50",
            )}
          >
            <span className="flex items-center justify-between text-[10px] font-bold tracking-[0.08em] uppercase">
              {live ? (
                <span className="flex items-center gap-1.5 text-[#fc8181]"><span className="size-1.5 rounded-full bg-[#fc8181]" />Live</span>
              ) : (
                <span className="text-gray-400">Final</span>
              )}
              <span className={cn("tracking-[0.04em] normal-case text-[11px] font-medium", ahead === "you" ? "" : "text-gray-400")} style={ahead === "you" ? { color: YOU_COLOR } : undefined}>{how}</span>
            </span>
            <span className="flex items-center gap-2.5">
              <Avatar name={r.opponent.name} src={r.opponent.imageUrl} color={OPP_COLOR} className="size-8 text-[13px]" />
              <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-white">
                <span className="font-normal text-gray-400">vs </span>{r.opponent.name}
              </span>
              <span className="flex-none text-[20px] leading-none tabular-nums">
                <span className={ahead === "you" ? "font-medium" : "font-light text-gray-300"} style={ahead === "you" ? { color: YOU_COLOR } : undefined}><Flash value={youCats} /></span>
                <span className="px-1 text-[14px] text-gray-500">–</span>
                <span className={ahead === "opp" ? "font-medium" : "font-light text-gray-300"} style={ahead === "opp" ? { color: OPP_COLOR } : undefined}><Flash value={oppCats} /></span>
              </span>
            </span>
            <span className="flex h-1 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
              {youCats > 0 && <span style={{ flex: youCats, background: YOU_COLOR }} />}
              {tied > 0 && <span style={{ flex: tied, background: "#4a4f58" }} />}
              {oppCats > 0 && <span style={{ flex: oppCats, background: OPP_COLOR }} />}
            </span>
            {on && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[#f8991d]" />}
          </Link>
        );
      })}
    </nav>
  );
}

// ─── Phones (Yahoo's app as the model) ───────────────────────

/**
 * The score card: each side in its own column (avatar, name, line under it),
 * so a long name truncates in its column instead of crowding the score; the
 * score and how it stands between them; a bar for the split.
 */
export function PhoneScore({ run, youCats, oppCats, tied, leader, ahead, onPoints }: { run: Run; youCats: number; oppCats: number; tied: number; leader: string; ahead: string; onPoints: boolean }) {
  const opp = run.opponent.name;
  const live = run.status === "live";
  // From your side, so it never repeats a long name.
  const standing = live
    ? onPoints ? "Tied" : leader === "you" ? "You're up" : leader === "opp" ? "You're down" : "All square"
    : leader === "you" ? "You won" : "You lost";
  const num = (n: number, lead: boolean, color: string) => (
    <span className={cn("tabular-nums", lead ? "font-medium" : "font-light text-gray-300")} style={lead ? { color } : undefined}>
      <Flash value={n} glow="-inset-x-1.5 rounded-md" />
    </span>
  );
  const side = (you: boolean) => {
    const s = you ? run.you : run.opponent;
    const color = you ? YOU_COLOR : OPP_COLOR;
    const name = you ? "You" : opp;
    const sub = you ? (run.record ? `${run.record} head to head` : "") : s.handle ? `@${s.handle}` : "";
    return (
      <div className="flex min-w-0 flex-col items-center text-center">
        <Avatar name={name} src={s.imageUrl} color={color} className="size-12 text-[18px]" />
        <p className="mt-2 max-w-full truncate text-[14px] font-medium" style={{ color }}>{name}</p>
        <p className="max-w-full truncate text-[11px] text-gray-400">{sub || "\u00a0"}</p>
      </div>
    );
  };
  return (
    <div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-2">
        {side(true)}
        <div className="flex flex-col items-center pt-1">
          <div className="flex items-center gap-2.5 text-[40px] leading-none" aria-label={`Categories: you ${youCats}, ${opp} ${oppCats}`}>
            {num(youCats, ahead === "you", YOU_COLOR)}
            <span className="text-[20px] font-light text-gray-500">–</span>
            {num(oppCats, ahead === "opp", OPP_COLOR)}
          </div>
          <p className="mt-2 text-[12px] font-semibold whitespace-nowrap text-white">{standing}</p>
          {onPoints && <p className="text-[11px] whitespace-nowrap text-gray-400">{leader === "you" ? "Up" : "Down"} on points</p>}
        </div>
        {side(false)}
      </div>
      <div className="mt-4 flex h-1.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {youCats > 0 && <div style={{ flex: youCats, background: YOU_COLOR }} />}
        {tied > 0 && <div style={{ flex: tied, background: "#4a4f58" }} />}
        {oppCats > 0 && <div style={{ flex: oppCats, background: OPP_COLOR }} />}
      </div>
      <div className="mt-1.5 flex justify-between text-[12px] text-gray-400">
        <span>{youCats} won</span>
        <span>{tied > 0 ? tiedText(tied) : ""}</span>
        <span>{oppCats} won</span>
      </div>
    </div>
  );
}

/** The categories side by side, the winner's number filled in (Yahoo's matchup list). */
export function CategoryList({ results, onPick }: { results: CategoryResult[]; onPick: (i: number) => void }) {
  return (
    <ol className="space-y-1.5" aria-label="Categories">
      {results.map((r, i) => {
        const cell = (who: "you" | "opp") => {
          const won = r.winner === who;
          return (
            <span className={cn("grid h-9 place-items-center rounded-md text-[16px] tabular-nums", won ? "font-semibold text-white" : "text-gray-400")} style={won ? { background: WIN_FILL } : undefined}>
              <Flash value={formatStat(who === "you" ? r.you : r.opp, r.pct)} />
            </span>
          );
        };
        return (
          <li key={r.label}>
            <button
              type="button"
              onClick={() => onPick(i)}
              className="grid w-full grid-cols-[1fr_64px_1fr] items-center gap-2 rounded-md text-left"
              aria-label={`${r.label}: you ${formatStat(r.you, r.pct)}, them ${formatStat(r.opp, r.pct)}${r.winner === "tie" ? ", tied" : ""}. Show player by player`}
            >
              {cell("you")}
              <span className="grid h-9 place-items-center rounded-md bg-raised-2 text-[11px] font-bold tracking-[0.06em] text-gray-200">{r.label === "TOV" ? "TO" : r.label}</span>
              {cell("opp")}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** One five with every player's full stat line (Yahoo's Team view). */
export function FiveList({ side, you, shared, results }: { side: RunSide; you: boolean; shared: Set<string>; results: CategoryResult[] }) {
  const injuries = useInjuries();
  const byKey = new Map((side.lines ?? []).map((l) => [l.key, l]));
  const color = you ? YOU_COLOR : OPP_COLOR;
  const grid = "grid grid-cols-[repeat(6,1fr)_1.5fr_1fr] text-center tabular-nums";
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-card">
      <div className={cn(grid, "border-b border-line bg-page/60 px-2 py-2 text-[10px] font-bold tracking-[0.06em] text-gray-400")}>
        {COLS.map((c) => <span key={c.label}>{c.label}</span>)}
      </div>
      <ul>
        {(side.lineup ?? []).map(({ slot, player }) => {
          const l = byKey.get(player.key);
          return (
            <li key={player.key} className={cn("border-b border-line px-2 pt-2.5 pb-2", isLive(l) && LIVE_TINT)}>
              <div className="flex items-center gap-2.5 px-1">
                <SlotTag slot={slot} className="block w-10 py-0.5 text-[10px]" />
                <Headshot p={player} className="h-[30px] w-10 flex-none" />
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-[14px] font-semibold text-white">{player.name}</span>
                    {shared.has(player.key) && <span className="flex-none rounded bg-raised-2 px-1 text-[10px] font-semibold text-gray-300">Both</span>}
                    {/DNP/.test(l?.status ?? "") && <span className="flex-none rounded bg-raised-2 px-1 text-[10px] font-bold text-gray-300">DNP</span>}
                  </p>
                  <p className="flex min-w-0 items-center gap-1.5 overflow-hidden text-[12px] text-gray-400">
                    <InjuryTag injury={injuries?.get(String(player.espnID))} />
                    <span className="flex-none">{player.team}</span>
                    <span className="text-gray-600">·</span>
                    <GameStatus status={l?.status} score={l?.score} onCourt={l?.onCourt} />
                  </p>
                </div>
              </div>
              <div className={cn(grid, "mt-2 text-[14px]", l ? "text-white" : "text-gray-500")}>
                {COLS.map((c) => (
                  <span key={c.label}>
                    <Flash value={l ? c.v(l.line) : "–"} />
                    {c.wide && l && fgPct(l.line) && <span className="block text-[10px] text-gray-400">{fgPct(l.line)}</span>}
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
      <footer className="bg-page/50 px-2 pt-2 pb-2.5">
        <p className="px-1 text-[11px] font-bold tracking-[0.06em] text-gray-300">TOTAL</p>
        <div className={cn(grid, "mt-1 text-[14px]")}>
          {results.map((r) => {
            const won = r.winner === (you ? "you" : "opp");
            return (
              <span key={r.label} className={won ? "font-semibold" : "text-gray-400"} style={won ? { color } : undefined}>
                <Flash value={formatStat(you ? r.you : r.opp, r.pct)} />
              </span>
            );
          })}
        </div>
      </footer>
    </section>
  );
}
