import { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { MdContentCopy, MdIosShare, MdLock } from "react-icons/md";
import { BackLink } from "@/components/ui/back-link";
import { panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import usePageMeta from "../../hooks/usePageMeta";
import { DECIDED_BY, tiedText, DEFAULT_CAP, SLOTS, capName, capUsed, scoreRun } from "../../runit/lineup";
import { OPP_COLOR, YOU_COLOR, ghostBtn, primaryBtn } from "../../runit/style";
import { LineupSpot, Run } from "../../runit/types";
import { useCancelRun, useMyRuns, useRun } from "../../runit/useRuns";
import { nightName, shortDate, tipTime } from "../../runit/useSlate";
import { CategoryList, CategoryTable, FiveCard, FiveList, Flash, HeadToHead, MobileMatchup, PhoneScore, RunStrip } from "./LiveParts";
import { TabBar, TabPanel } from "@/components/ui/tabs";
import NicknamePrompt from "./NicknamePrompt";
import { Avatar, Headshot, InjuryTag, OvrChip, SlotTag, StatusPill } from "../../runit/ui";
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
/** The runs worth switching between from a run page: tonight's live and finished ones, this one included. */
const tonightRuns = (current: Run, mine: Run[]) => {
  const list = mine.filter((r) => r.id !== current.id && (r.status === "live" || (r.status === "final" && r.date === current.date)));
  return list.length ? [current, ...list].sort((a, b) => Number(b.status === "live") - Number(a.status === "live")) : [];
};

const PHONE_TABS = ["Head to head", "Your five", "Their five"] as const;

function PlayedRun({ run }: { run: Run }) {
  const { results, youCats, oppCats, tied, leader, ahead, decidedBy, youPts, oppPts } = scoreRun(run);
  // Tonight's other runs, to switch between (Yahoo's matchup list).
  const others = tonightRuns(run, useMyRuns().runs);
  const live = run.status === "live";
  const opp = run.opponent.name;
  // Level on categories while live: points would break the tie, so say who leads on them.
  const onPoints = live && decidedBy === "points";
  const headline = live
    ? onPoints ? "Tied on categories" : leader === "you" ? "You're up" : leader === "opp" ? `${opp} is up` : "All square"
    : leader === "you" ? "You won the run" : `${opp} won the run`;
  // Yahoo's header: each side's name, avatar and line under it, the score between.
  const side = (you: boolean) => {
    const color = you ? YOU_COLOR : OPP_COLOR;
    const s = you ? run.you : run.opponent;
    const name = you ? "You" : opp;
    const sub = you ? (run.record ? `${run.record} vs ${opp}` : "") : s.handle ? `@${s.handle}` : "";
    return (
      <div className={cn("flex min-w-0 items-center gap-5", you ? "flex-row" : "flex-row-reverse")}>
        <Avatar name={name} src={s.imageUrl} color={color} className="size-14 flex-none text-[22px]" />
        <div className={cn("min-w-0", you ? "text-left" : "text-right")}>
          <p className="truncate text-[18px] font-medium leading-tight" style={{ color }}>{name}</p>
          {sub && <p className="mt-0.5 truncate text-[13px] text-gray-400">{sub}</p>}
        </div>
      </div>
    );
  };
  const big = (n: number, lead: boolean, color: string) => (
    <span className={cn("tabular-nums", lead ? "font-medium" : "font-light text-gray-300")} style={lead ? { color } : undefined}>
      <Flash value={n} glow="-inset-x-2 rounded-lg" />
    </span>
  );
  // Players both fives have.
  const theirs = new Set((run.opponent.lineup ?? []).map((s) => s.player.key));
  const shared = new Set((run.you.lineup ?? []).map((s) => s.player.key).filter((k) => theirs.has(k)));
  // Phones: Yahoo's tabs under the score card.
  const [tab, setTab] = useState<(typeof PHONE_TABS)[number]>("Head to head");
  // The category Head to head shows, once picked (for this run).
  const [cat, setCat] = useState<{ run: string; i: number } | null>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  // A tap on the score card's category: that category, player by player.
  const pickCategory = (i: number) => {
    setCat({ run: run.id, i });
    setTab("Head to head");
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-5">
      {others.length > 0 && <RunStrip runs={others} current={run.id} />}
    <div key={run.id} className="space-y-5">
      <section className={cn(panel, "px-4 pt-5 pb-6 md:px-10 md:pt-8 md:pb-8 lg:px-12 lg:pb-10")}>
        <div className="flex justify-center">
          {live ? <StatusPill kind="live">{liveSummary(run)}</StatusPill> : <StatusPill kind={leader === "you" ? "win" : "loss"}>Final</StatusPill>}
        </div>

        <div className="mt-4 lg:hidden">
          <PhoneScore run={run} youCats={youCats} oppCats={oppCats} tied={tied} leader={leader} ahead={ahead} onPoints={onPoints} />
          <div className="mt-5">
            <CategoryList key={run.id} results={results} onPick={pickCategory} />
          </div>
        </div>

        {/* You (avatar)  6 vs 2  (avatar) Hannah */}
        <div className="mt-8 hidden grid-cols-[1fr_auto_1fr] items-center gap-12 lg:grid">
          {side(true)}
          <div className="flex flex-col items-center" aria-label={`Categories: you ${youCats}, ${opp} ${oppCats}${tied ? `, ${tied} tied` : ""}`}>
            <div className="flex items-center gap-7 text-[60px] leading-none">
              {big(youCats, ahead === "you", YOU_COLOR)}
              <span className="grid size-8 place-items-center rounded-full bg-raised-2 text-[12px] font-medium text-gray-400">vs</span>
              {big(oppCats, ahead === "opp", OPP_COLOR)}
            </div>
            <p className="mt-4 text-center text-[15px] font-semibold text-white">
              {headline}
              {onPoints ? (
                <span className="font-normal text-gray-400">
                  {" "}· {leader === "you" ? "you lead" : `${opp} leads`} on points, {Math.max(youPts, oppPts)}–{Math.min(youPts, oppPts)}
                </span>
              ) : (
                tied > 0 && <span className="font-normal text-gray-400"> · {tiedText(tied)}</span>
              )}
            </p>
          </div>
          {side(false)}
        </div>

        <div className="mt-10 hidden lg:block">
          <CategoryTable key={run.id} results={results} you="You" opp={opp} youCats={youCats} oppCats={oppCats} />
        </div>

        {!live && decidedBy && decidedBy !== "categories" && (
          <p className="mt-4 text-center text-[13px] text-gray-200">
            {DECIDED_BY[decidedBy].replace("Won", leader === "you" ? "You won" : `${opp} won`)}
            {decidedBy === "guess" &&
              ` (you called ${run.you.tiebreak?.guess} and scored ${youPts}; ${opp} called ${run.opponent.tiebreak?.guess} and scored ${oppPts})`}
          </p>
        )}

        {!live && (
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/run-it/new" className={primaryBtn}>Run It Back</Link>
            <Link to="/run-it" className={ghostBtn}>All runs</Link>
          </div>
        )}
      </section>

      <div className="hidden xl:block">
        <HeadToHead key={run.id} run={run} results={results} shared={shared} />
      </div>
      <div ref={tabsRef} className="scroll-mt-24 lg:hidden">
        <TabBar
          id="run-tabs"
          label="Matchup views"
          tabs={PHONE_TABS}
          value={tab}
          onChange={setTab}
          className="mb-3"
        />
        <TabPanel id="run-tabs" tab={tab}>
          {tab === "Head to head" ? (
            <MobileMatchup key={run.id} run={run} results={results} opp={opp} at={cat?.run === run.id ? cat.i : undefined} onAt={(i) => setCat({ run: run.id, i })} />
          ) : (
            <FiveList key={run.id + tab} side={tab === "Your five" ? run.you : run.opponent} you={tab === "Your five"} shared={shared} results={results} />
          )}
        </TabPanel>
      </div>
      <div className="hidden grid-cols-2 gap-5 lg:grid xl:hidden">
        <FiveCard side={run.you} title="Your five" you shared={shared} />
        <FiveCard side={run.opponent} title={`${opp}'s five`} you={false} shared={shared} />
      </div>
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
    <div className={cn("mx-auto max-w-[1100px] px-4 pt-6 pb-16 md:px-6", (run?.status === "live" || run?.status === "final") && "xl:max-w-[1320px]")}>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <BackLink to="/run-it">Run It</BackLink>
        {run && (run.status === "live" || run.status === "final") && (
          <p className="text-[12px] text-gray-400 sm:text-[13px]">
            {shortDate(run.date)}
            <span className="hidden sm:inline"> · {run.length} · {run.scoring} · {capName(run.cap ?? DEFAULT_CAP)}</span> · Cap {run.cap ?? DEFAULT_CAP}
          </p>
        )}
      </div>
      <div className="mt-4">
        {/* Only where someone else sees your name: you're in this run. */}
        {run && (run.viewer === "challenger" || run.viewer === "opponent") && <NicknamePrompt />}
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
