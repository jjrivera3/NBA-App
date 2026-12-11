import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MdContentCopy, MdIosShare, MdLock } from "react-icons/md";
import { panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import usePageMeta from "../../hooks/usePageMeta";
import { CategoryResult, DECIDED_BY, tiedText, DEFAULT_CAP, SLOTS, capName, capUsed, formatStat, scoreRun } from "../../runit/lineup";
import { OPP_COLOR, YOU_COLOR, ghostBtn, primaryBtn } from "../../runit/style";
import { LineupSpot, PlayerLine, Run, RunSide } from "../../runit/types";
import { useCancelRun, useRun } from "../../runit/useRuns";
import { nightName, shortDate, tipTime } from "../../runit/useSlate";
import { Avatar, Breadcrumb, Headshot, InjuryTag, OvrChip, SlotTag, StatusPill } from "../../runit/ui";
import useInjuries from "../../runit/useInjuries";
import { errorText, ServerApiError } from "../../services/server-api";

const time = tipTime;

function Lineup({ lineup, title, color, cap }: { lineup: LineupSpot[]; title: string; color: string; cap: number }) {
  const injuries = useInjuries();
  return (
    <section className={cn(panel, "p-4")}>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-[15px] font-semibold" style={{ color }}>{title}</h2>
        <span className="text-[13px] font-light text-gray-300">{capUsed(lineup.map((s) => s.player))} / {cap}</span>
      </div>
      <ul className="space-y-2">
        {lineup.map(({ slot, player }) => (
          <li key={player.key} className="flex items-center gap-3">
            <SlotTag slot={slot} className="w-11" />
            <Headshot p={player} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-medium text-white">{player.name}</p>
              <p className="text-[12px] text-gray-400">
                <InjuryTag injury={injuries?.get(String(player.espnID))} className="mr-1.5" />
                {player.team} · {player.pos}
              </p>
            </div>
            <OvrChip ovr={player.ovr} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function HiddenFive({ name, built }: { name: string; built: boolean }) {
  return (
    <section className={cn(panel, "p-4")}>
      <h2 className="mb-3 text-[15px] font-semibold" style={{ color: OPP_COLOR }}>{name}'s five</h2>
      <ul className="space-y-2">
        {SLOTS.map((s, i) => (
          <li key={i} className="flex h-[35px] items-center gap-3">
            <SlotTag slot={s.key} className="w-11" />
            <span className="h-[35px] w-12 flex-none rounded-md bg-raised-2" />
            <span className="h-3 w-32 rounded-full bg-raised-2" />
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-center gap-2 text-[13px] text-gray-300">
        <MdLock className="size-4 text-gray-400" />
        {built ? "Locked in. Revealed at tip-off." : `${name} hasn't built a five yet.`}
      </p>
    </section>
  );
}

function CopyLink({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/run-it/${id}`;
  // Phones: the share sheet (Messages, WhatsApp...). Elsewhere: copy.
  const canShare = typeof navigator !== "undefined" && "share" in navigator && window.matchMedia("(pointer: coarse)").matches;
  if (canShare)
    return (
      <button
        type="button"
        className={cn(primaryBtn, "h-11 w-full")}
        onClick={() => navigator.share({ title: "Run It", text: "I built my five. Think you can beat it tonight?", url }).catch(() => {})}
      >
        <MdIosShare className="mr-1.5 size-4" />
        Send the challenge
      </button>
    );
  return (
    <div className="flex gap-2">
      <input readOnly value={url} size={1} aria-label="Challenge link" onFocus={(e) => e.target.select()} className="h-10 min-w-0 flex-1 rounded-lg border border-line-strong bg-page px-3 text-[13px] text-gray-200 outline-none" />
      <button
        type="button"
        className={primaryBtn}
        onClick={() => navigator.clipboard?.writeText(url).then(() => (setCopied(true), setTimeout(() => setCopied(false), 2000)))}
      >
        <MdContentCopy className="mr-1.5 size-4" />
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

const RULES = ["One night: that night's games only", "Both fives are built under the same 2K cap", "8 categories: PTS, REB, AST, STL, BLK, 3PM, FG%, TOV (fewer wins)", "Win more categories to win. Level? Total points, then the closest points call, decide it: there are no ties", "Lineups lock at the first tip-off"];

function Rules() {
  return (
    <section className={cn(panel, "p-4")}>
      <h2 className="text-[13px] font-bold tracking-[0.06em] text-gray-400 uppercase">Rules</h2>
      <ul className="mt-2 space-y-1.5 text-[13px] text-gray-200">
        {RULES.map((r) => <li key={r} className="flex gap-2"><span className="text-orange">•</span>{r}</li>)}
      </ul>
    </section>
  );
}

/** Before the lock: anyone in your five who's out or a game-time decision, with the way to swap them. */
function InjuryWarning({ run }: { run: Run }) {
  const injuries = useInjuries();
  const hurt = (run.you.lineup ?? []).flatMap(({ player }) => {
    const i = injuries?.get(String(player.espnID));
    return i ? [{ player, i }] : [];
  });
  if (!hurt.length) return null;
  const anyOut = hurt.some((h) => h.i.out);
  return (
    <section role="alert" className={cn("rounded-xl px-4 py-3", anyOut ? "bg-[rgba(229,62,62,0.12)]" : "bg-[rgba(236,201,75,0.1)]")}>
      <ul className="space-y-1.5 text-[14px] text-white">
        {hurt.map(({ player, i }) => (
          <li key={player.key} className="flex items-baseline gap-2">
            <InjuryTag injury={i} />
            <span>
              <span className="font-semibold">{player.name}</span>
              <span className="text-gray-300"> {i.out ? "is listed as out" : "is a game-time decision"}{i.note ? `: ${i.note}` : "."}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[13px] text-gray-300">
        Lineups lock at {time(run.lockAt)}.{" "}
        <Link to={`/run-it/new?edit=${run.id}`} className="font-semibold text-orange hover:underline">Swap {hurt.length === 1 ? "him" : "them"} out</Link>
      </p>
    </section>
  );
}

/** Before tip-off: someone sent you the link, or you're in and waiting for the lock. */
function OpenRun({ run }: { run: Run }) {
  const opp = run.opponent.name;
  const cap = run.cap ?? DEFAULT_CAP;
  const cancel = useCancelRun();
  if (run.viewer === "invited")
    return (
      <div className="mx-auto max-w-[560px]">
        <section className={cn(panel, "p-6 text-center")}>
          <Avatar name={opp} src={run.opponent.imageUrl} color={OPP_COLOR} className="mx-auto size-14 text-[22px]" />
          <h1 className="mt-3 text-[24px] font-semibold text-white">{opp} wants to Run It</h1>
          {run.message && <p className="mt-2 text-[15px] text-gray-200 italic">“{run.message}”</p>}
          <p className="mt-3 text-[13px] text-gray-400">
            <span className="font-semibold text-gray-200">{nightName(run.date)}'s games · {shortDate(run.date)}</span>
            <br />
            {run.scoring} · {capName(cap)} cap {cap} · locks {time(run.lockAt)}
          </p>
          <Link to={`/run-it/new?accept=${run.id}`} className={cn(primaryBtn, "mt-5 h-11 w-full")}>Run It: build your five</Link>
        </section>
        <div className="mt-5 space-y-5">
          <HiddenFive name={opp} built />
          <Rules />
        </div>
      </div>
    );
  const started = run.viewer === "challenger";
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      <div className="min-w-0 space-y-5">
        <section className={cn(panel, "p-5")}>
          <p className="text-[12px] font-bold tracking-[0.08em] text-orange uppercase">{nightName(run.date)} · {shortDate(run.date)}</p>
          <h1 className="mt-1 text-[22px] font-semibold text-white">{run.opponent.built ? `You're on: you vs ${opp}` : "Your five is in"}</h1>
          <p className="mt-1 text-[14px] text-gray-300">
            {run.opponent.built
              ? `Both fives are locked in. They're revealed at tip-off, ${time(run.lockAt)}.`
              : `Send this link to a friend. ${capName(cap)} cap (${cap}). If nobody answers by tip-off (${time(run.lockAt)}), the run expires.`}
          </p>
          {started && !run.opponent.built && (
            <>
              <div className="mt-4"><CopyLink id={run.id} /></div>
              <button
                type="button"
                disabled={cancel.isPending}
                onClick={() => window.confirm("Cancel this run? The link will stop working.") && cancel.mutate(run.id)}
                className="mt-3 text-[13px] text-gray-400 underline-offset-2 hover:text-white hover:underline"
              >
                Cancel this run
              </button>
              {cancel.error && <p role="alert" className="mt-2 text-[13px] text-[#feb2b2]">{errorText(cancel.error)}</p>}
            </>
          )}
        </section>
        {run.you.lineup && Date.parse(run.lockAt) > Date.now() && <InjuryWarning run={run} />}
        {run.you.lineup && <Lineup lineup={run.you.lineup} title="Your five" color={YOU_COLOR} cap={cap} />}
        {run.you.lineup && Date.parse(run.lockAt) > Date.now() && (
          <Link to={`/run-it/new?edit=${run.id}`} className={cn(ghostBtn, "h-11 w-full")}>
            Edit your five
          </Link>
        )}
      </div>
      <div className="min-w-0 space-y-5">
        <HiddenFive name={started && !run.opponent.built ? "Your opponent" : opp} built={!!run.opponent.built} />
        <Rules />
      </div>
    </div>
  );
}

/** Nobody answered before tip-off, or the challenger called it off. */
function GoneRun({ run }: { run: Run }) {
  return (
    <section className={cn(panel, "mx-auto max-w-[560px] p-8 text-center")}>
      <h1 className="text-[22px] font-semibold text-white">{run.status === "canceled" ? "This run was canceled" : "This run expired"}</h1>
      <p className="mt-2 text-[14px] text-gray-300">
        {run.status === "canceled" ? "The challenge was called off before anyone answered." : "Nobody answered before tip-off."} Start a new one and send the link.
      </p>
      <Link to="/run-it/new" className={cn(primaryBtn, "mt-5")}>Start a run</Link>
    </section>
  );
}

/** Someone with the link, but not in the run (it already has two players). */
function FullRun({ run }: { run: Run }) {
  const [a, b] = run.players ?? [];
  return (
    <section className={cn(panel, "mx-auto max-w-[560px] p-8 text-center")}>
      <h1 className="text-[22px] font-semibold text-white">{a && b ? `${a} vs ${b}` : "This run is full"}</h1>
      <p className="mt-2 text-[14px] text-gray-300">Someone already answered this challenge. Start your own and send the link to a friend.</p>
      <Link to="/run-it/new" className={cn(primaryBtn, "mt-5")}>Start a run</Link>
    </section>
  );
}

function CategoryBar({ r }: { r: CategoryResult }) {
  const total = r.you + r.opp;
  // For TOV fewer is better, so the bar shows the other side's count.
  const share = total ? (r.lowerWins ? r.opp : r.you) / total : 0.5;
  return (
    <li className="grid grid-cols-[52px_1fr_52px] items-center gap-3">
      <span className={cn("text-right text-[18px]", r.winner === "you" ? "font-medium" : "font-light text-gray-300")} style={r.winner === "you" ? { color: YOU_COLOR } : undefined}>
        {formatStat(r.you, r.pct)}
      </span>
      <div>
        <p className="mb-1 text-center text-[11px] font-bold tracking-[0.06em] text-gray-400">{r.label}</p>
        <div className="flex h-2 overflow-hidden rounded-full bg-page">
          <div style={{ width: `${share * 100}%`, background: YOU_COLOR, opacity: r.winner === "you" ? 1 : 0.35 }} />
          <div style={{ width: `${(1 - share) * 100}%`, background: OPP_COLOR, opacity: r.winner === "opp" ? 1 : 0.35 }} />
        </div>
      </div>
      <span className={cn("text-[18px]", r.winner === "opp" ? "font-medium" : "font-light text-gray-300")} style={r.winner === "opp" ? { color: OPP_COLOR } : undefined}>
        {formatStat(r.opp, r.pct)}
      </span>
    </li>
  );
}

function Box({ side, color, title }: { side: RunSide; color: string; title: string }) {
  const injuries = useInjuries();
  const lines = new Map((side.lines ?? []).map((l) => [l.key, l]));
  const cols = ["PTS", "REB", "AST", "STL", "BLK", "3PM", "FG", "TO"];
  const cells = (l: PlayerLine | undefined) =>
    l ? [l.line.pts, l.line.reb, l.line.ast, l.line.stl, l.line.blk, l.line.fg3m, `${l.line.fgm}-${l.line.fga}`, l.line.tov] : cols.map(() => "–");
  return (
    <section className={cn(panel, "overflow-hidden")}>
      <h2 className="border-b border-line px-4 py-3 text-[15px] font-semibold" style={{ color }}>{title}</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-[13px]">
          <thead>
            <tr className="text-[11px] tracking-[0.05em] text-gray-400">
              <th className="py-2 pl-4 text-left font-bold">PLAYER</th>
              {cols.map((c) => <th key={c} className="px-1.5 py-2 text-right font-bold last:pr-4">{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {(side.lineup ?? []).map(({ slot, player }) => {
              const l = lines.get(player.key);
              return (
                <tr key={player.key} className="border-t border-line">
                  <td className="py-2 pl-4">
                    <div className="flex items-center gap-2.5">
                      <SlotTag slot={slot} className="hidden w-10 text-[10px] sm:block" />
                      <Headshot p={player} className="h-[30px] w-10" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-white">{player.name}</p>
                        <p className="text-[11px] whitespace-nowrap text-gray-400">
                          <InjuryTag injury={injuries?.get(String(player.espnID))} className="mr-1.5" />
                          {player.team} · {l?.status ?? "–"}
                        </p>
                      </div>
                    </div>
                  </td>
                  {cells(l).map((v, i) => <td key={i} className="px-1.5 py-2 text-right font-light text-gray-100 last:pr-4">{v}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/**
 * The live pill: how far along the night is across all ten players ("Live · 4 playing,
 * 3 done"), not one game's clock. Each player's own game clock is on his row.
 */
function liveSummary(run: Run) {
  const statuses = [...(run.you.lines ?? []), ...(run.opponent.lines ?? [])].map((l) => l.status ?? "");
  const done = statuses.filter((s) => /^final/i.test(s)).length;
  const toCome = statuses.filter((s) => /\d:\d\d\s*[AP]M/i.test(s)).length; // "10:00 PM ET": not tipped off
  const playing = statuses.length - done - toCome;
  const parts = [playing && `${playing} playing`, done && `${done} done`, toCome && `${toCome} to come`].filter(Boolean);
  return `Live${parts.length ? ` · ${parts.join(", ")}` : ""}`;
}

/** After tip-off: the score, each category, and both box scores. */
function PlayedRun({ run }: { run: Run }) {
  const { results, youCats, oppCats, tied, leader, decidedBy, youPts, oppPts } = scoreRun(run);
  const live = run.status === "live";
  const opp = run.opponent.name;
  const headline = live
    ? leader === "you" ? "You're up" : leader === "opp" ? `${opp} is up` : "All square"
    : leader === "you" ? "You won the run" : `${opp} won the run`;
  const cap = run.cap ?? DEFAULT_CAP;
  const side = (name: string, color: string, you: boolean, src?: string | null) => (
    <div className={cn("flex min-w-0 items-center gap-2.5", you ? "justify-end" : "flex-row-reverse justify-end")}>
      <span className={cn("truncate text-[14px] font-semibold md:text-[16px]", you ? "text-right" : "text-left")} style={{ color }}>{name}</span>
      <Avatar name={name} src={src} color={color} className="hidden size-10 text-[17px] sm:grid" />
    </div>
  );
  const metaChip = "rounded-full bg-raised-2 px-2.5 py-1 text-[12px] text-gray-300";

  return (
    <div className="space-y-5">
      <section className={cn(panel, "px-4 pt-5 pb-5 md:px-8 md:pt-6")}>
        <div className="flex justify-center">
          {live ? <StatusPill kind="live">{liveSummary(run)}</StatusPill> : <StatusPill kind={leader === "you" ? "win" : "loss"}>Final</StatusPill>}
        </div>

        {/* You  6 – 2  Mike */}
        <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 md:gap-6">
          {side("You", YOU_COLOR, true, run.you.imageUrl)}
          <div className="flex items-center gap-3 text-[52px] leading-none md:gap-5 md:text-[68px]" aria-label={`Categories: you ${youCats}, ${opp} ${oppCats}${tied ? `, ${tied} tied` : ""}`}>
            <span className={leader === "you" ? "font-medium" : "font-light text-gray-300"} style={leader === "you" ? { color: YOU_COLOR } : undefined}>{youCats}</span>
            <span className="text-[28px] font-light text-gray-500 md:text-[36px]">–</span>
            <span className={leader === "opp" ? "font-medium" : "font-light text-gray-300"} style={leader === "opp" ? { color: OPP_COLOR } : undefined}>{oppCats}</span>
          </div>
          {side(opp, OPP_COLOR, false, run.opponent.imageUrl)}
        </div>
        <p className="mt-2 text-center text-[15px] font-semibold text-white">
          {headline}
          {tied > 0 && <span className="font-normal text-gray-400"> · {tiedText(tied)}</span>}
        </p>

        {/* Who leads each category, at a glance. */}
        <ol className="mx-auto mt-5 grid max-w-[640px] grid-cols-4 gap-1.5 sm:grid-cols-8" aria-label="Category leaders">
          {results.map((r) => (
            <li
              key={r.label}
              title={`${r.label}: you ${formatStat(r.you, r.pct)}, ${opp} ${formatStat(r.opp, r.pct)}`}
              className={cn(
                "rounded-md py-1.5 text-center text-[11px] font-bold tracking-[0.05em]",
                r.winner === "you" ? "bg-orange/15 text-orange" : r.winner === "opp" ? "bg-[#63b3ed]/15 text-[#63b3ed]" : "bg-raised-2 text-gray-400",
              )}
            >
              {r.label}
            </li>
          ))}
        </ol>

        {!live && decidedBy && decidedBy !== "categories" && (
          <p className="mt-4 text-center text-[13px] text-gray-200">
            {DECIDED_BY[decidedBy].replace("Won", leader === "you" ? "You won" : `${opp} won`)}
            {decidedBy === "guess" &&
              ` (you called ${run.you.tiebreak?.guess} and scored ${youPts}; ${opp} called ${run.opponent.tiebreak?.guess} and scored ${oppPts})`}
          </p>
        )}

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <span className={metaChip}>{run.length} · {run.scoring}</span>
          <span className={metaChip}>{capName(cap)} cap {cap}</span>
          {run.record && <span className={metaChip}>You're {run.record} vs {opp}</span>}
        </div>
        {!live && (
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/run-it/new" className={primaryBtn}>Run It Back</Link>
            <Link to="/run-it" className={ghostBtn}>All runs</Link>
          </div>
        )}
      </section>

      <section className={cn(panel, "p-5")}>
        <div className="mb-4 flex justify-between text-[13px] font-semibold">
          <span style={{ color: YOU_COLOR }}>You</span>
          <span style={{ color: OPP_COLOR }}>{opp}</span>
        </div>
        <ol className="space-y-3.5">{results.map((r) => <CategoryBar key={r.label} r={r} />)}</ol>
      </section>

      <div className="space-y-5">
        <Box side={run.you} color={YOU_COLOR} title="Your five" />
        <Box side={run.opponent} color={OPP_COLOR} title={`${opp}'s five`} />
      </div>
    </div>
  );
}

export default function RunPage() {
  const { runId } = useParams();
  const { run, loading, error } = useRun(runId);
  usePageMeta(run && run.viewer !== "invited" && run.viewer !== "spectator" ? `Run vs ${run.opponent.name}` : "Run It");
  const notFound = error instanceof ServerApiError && error.status === 404;

  return (
    <div className="mx-auto max-w-[1100px] px-4 pt-6 pb-16 md:px-6">
      <Breadcrumb>
        <Link to="/run-it" className="hover:text-white">Run It</Link>
        {run && run.viewer !== "spectator" && run.viewer !== "invited" && ` / vs ${run.opponent.name}`}
      </Breadcrumb>
      <div className="mt-4">
        {run ? (
          run.status === "expired" || run.status === "canceled" ? <GoneRun run={run} />
          : run.viewer === "spectator" ? <FullRun run={run} />
          : run.status === "open" ? <OpenRun run={run} />
          : <PlayedRun run={run} />
        ) : loading ? (
          <div className="space-y-5"><Skeleton className="h-48 rounded-xl" /><Skeleton className="h-72 rounded-xl" /></div>
        ) : (
          <section className={cn(panel, "p-8 text-center")}>
            <h1 className="text-[20px] font-semibold text-white">{notFound || !error ? "Run not found" : "Couldn't load this run"}</h1>
            <p className="mt-2 text-[14px] text-gray-300">{notFound || !error ? "Check the link: it may have been mistyped." : errorText(error)}</p>
            <Link to="/run-it" className={cn(primaryBtn, "mt-5")}>Back to Run It</Link>
          </section>
        )}
      </div>
    </div>
  );
}
