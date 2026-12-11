import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { MdClose, MdEvent } from "react-icons/md";
import type { Slate } from "../../runit/useSlate";
import { panel } from "@/components/ui/panel";
import { SearchIcon } from "@/components/ui/search-icon";
import { Skeleton } from "@/components/ui/skeleton";
import { TabBar, TabPanel } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import usePageMeta from "../../hooks/usePageMeta";
import useVisualBottom from "../../hooks/useVisualBottom";
import { CAPS, DEFAULT_CAP, SLOTS, addBlocker, assignSlots, capName, capUsed } from "../../runit/lineup";
import PlayerSheet from "../../runit/PlayerSheet";
import { ghostBtn, primaryBtn } from "../../runit/style";
import { Position } from "../../runit/types";
import usePlayerPool, { PoolPlayer } from "../../runit/usePlayerPool";
import useSlate, { longDate, nightName, shortDate, tipTime } from "../../runit/useSlate";
import { useLockIn, useRun } from "../../runit/useRuns";
import { Breadcrumb, CapMeter, Headshot, HowToWin, InjuryTag, OvrChip, SlotTag } from "../../runit/ui";
import { authEnabled } from "../../auth/clerk";
import { openProfile } from "../../auth/profileStore";
import { useMe } from "../../auth/useMe";
import { useServerAuth } from "../../auth/useServerAuth";
import { errorText } from "../../services/server-api";

const LENGTHS = ["1 night", "3 days", "5 days"];
const SCORING = ["Categories", "One category", "Fantasy points"];
const POSITIONS: ("All" | Position)[] = ["All", "G", "F", "C"];
const PAGE = 40;
const VIEWS = ["Can add", "All players"] as const;
type View = (typeof VIEWS)[number];

// The five you're building, kept for this tab so signing in (which can leave the
// page for Google and come back) or a refresh doesn't lose it.
const DRAFT = "runit:draft";
/** Set when lock-in waits on signing in or a username: which draft to send once that's done. */
const LOCK_AFTER = "runit:lock-after-sign-in";
interface Draft {
  accept: string | null;
  /** The night it was for: a draft for a night that's gone is dropped. */
  date: string | null;
  cap: number;
  keys: string[];
  call: number | null;
  message: string;
}
const readDraft = (): Draft | null => {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT) ?? "null") as Draft | null;
  } catch {
    return null;
  }
};

const chip = (on: boolean) =>
  cn(
    "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium whitespace-nowrap transition-colors",
    on ? "border-orange bg-orange/15 text-orange" : "border-line-strong text-gray-200 hover:bg-raised",
  );

function FormatPicker({ cap, onCap }: { cap: number; onCap: (cap: number) => void }) {
  const row = (label: string, options: string[]) => (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-[68px] text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase">{label}</span>
      {options.map((o, i) => (
        <button key={o} type="button" disabled={i > 0} aria-pressed={i === 0} className={cn(chip(i === 0), i > 0 && "cursor-not-allowed! opacity-50 hover:bg-transparent")}>
          {o}
          {i > 0 && <span className="text-[10px] font-bold tracking-[0.05em] text-gray-400 uppercase">Soon</span>}
        </button>
      ))}
    </div>
  );
  return (
    <div className="space-y-2.5">
      {row("Length", LENGTHS)}
      {row("Scoring", SCORING)}
      <div className="flex flex-wrap items-center gap-2">
        <span className="w-[68px] text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase">Cap</span>
        {CAPS.map((c) => (
          <button key={c.value} type="button" aria-pressed={cap === c.value} onClick={() => onCap(c.value)} title={c.blurb} className={chip(cap === c.value)}>
            {c.name} <span className={cn("font-light", cap === c.value ? "text-orange" : "text-gray-400")}>{c.value}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** The tiebreaker: your call on your five's total points tonight, prefilled with their season scoring. */
function PointsCall({ value, projected, onChange }: { value: number; projected: number; onChange: (v: number | null) => void }) {
  return (
    <div className="rounded-lg border border-line-strong bg-raised px-3 py-2.5">
      <div className="flex items-center gap-3">
        <label htmlFor="points-call" className="flex-1 text-[13px] font-semibold text-white">
          Tiebreaker: your five's total points
        </label>
        <input
          id="points-call"
          type="number"
          inputMode="numeric"
          min={0}
          max={300}
          value={value}
          onChange={(e) => onChange(e.target.value === "" ? null : Math.max(0, Math.min(300, Math.round(Number(e.target.value)))))}
          className="h-9 w-[72px] rounded-md border border-line-strong bg-page px-2 text-center text-[16px] font-medium text-orange outline-none focus:border-[#63b3ed]"
        />
      </div>
      <p className="mt-1 text-[11px] text-gray-400">Only used if you're level on categories and points. Closest call wins. Season average: {projected}.</p>
    </div>
  );
}

/** The five slots: a list beside the pool on wide screens, a row of tiles on phones. */
function YourFive({ picked, onRemove, compact }: { picked: PoolPlayer[]; onRemove: (p: PoolPlayer) => void; compact?: boolean }) {
  const slots = assignSlots(picked) ?? SLOTS.map(() => null);
  if (compact)
    return (
      <ol className="grid grid-cols-5 gap-1.5">
        {SLOTS.map((s, i) => {
          const p = slots[i] as PoolPlayer | null;
          return (
            <li key={i} className={cn("relative flex flex-col items-center rounded-lg border px-1 pt-1.5 pb-2", p ? "border-line-strong bg-raised" : "border-dashed border-line-strong")}>
              <SlotTag slot={s.key} className="w-full max-w-[44px] text-[10px]" />
              {p ? (
                <>
                  <Headshot p={p} className="mt-1.5 h-[30px] w-10" />
                  <span className="mt-1 w-full truncate text-center text-[11px] font-medium text-white">{p.name.split(" ").slice(-1)[0]}</span>
                  <span className="text-[11px] font-light text-gray-300">{p.ovr}</span>
                  <button type="button" onClick={() => onRemove(p)} aria-label={`Remove ${p.name}`} className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-raised-2 text-gray-200">
                    <MdClose className="size-3.5" />
                  </button>
                </>
              ) : (
                <span className="mt-3 mb-2 text-[18px] leading-none font-light text-gray-500">+</span>
              )}
            </li>
          );
        })}
      </ol>
    );
  return (
    <ol className="space-y-2">
      {SLOTS.map((s, i) => {
        const p = slots[i] as PoolPlayer | null;
        return (
          <li key={i} className={cn("flex h-[52px] items-center gap-3 rounded-lg border px-2.5", p ? "border-line-strong bg-raised" : "border-dashed border-line-strong")}>
            <SlotTag slot={s.key} className="w-11" />
            {p ? (
              <>
                <Headshot p={p} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-medium text-white">{p.name}</p>
                  <p className="truncate text-[12px] text-gray-400"><InjuryTag injury={p.injury} className="mr-1.5" />{p.team} · {p.pos}</p>
                </div>
                <OvrChip ovr={p.ovr} />
                <button type="button" onClick={() => onRemove(p)} aria-label={`Remove ${p.name}`} className="grid size-7 place-items-center rounded-md text-gray-300 hover:bg-raised-2 hover:text-white">
                  <MdClose className="size-4" />
                </button>
              </>
            ) : (
              <span className="text-[13px] text-gray-400">{s.empty}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

const STAT_COLS = ["PTS", "REB", "AST"] as const;
const statCell = "w-11 flex-none text-right text-[14px] font-medium text-white";

/** Column labels over the pool (wide screens; phones show stats in the panel). */
const PoolHeader = () => (
  <div aria-hidden className="hidden items-center gap-3 px-4 pt-2.5 pb-1 text-[11px] font-bold tracking-[0.05em] text-gray-400 lg:flex">
    <span className="flex-1">PLAYER · TAP FOR STATS</span>
    {STAT_COLS.map((c) => <span key={c} className="w-11 text-right">{c}</span>)}
    <span className="w-[37px] text-center">OVR</span>
    <span className="w-[92px]" />
  </div>
);

function PlayerRow({ p, picked, blocker, onToggle, onOpen }: { p: PoolPlayer; picked: boolean; blocker: string | null; onToggle: () => void; onOpen: () => void }) {
  return (
    <li className={cn("flex items-center gap-3 border-t border-line px-3 py-2.5 first:border-t-0 md:px-4", picked && "bg-orange/[0.06]")}>
      <button type="button" onClick={onOpen} aria-label={`${p.name}: stats`} className="group flex min-w-0 flex-1 items-center gap-3 text-left">
        <Headshot p={p} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium text-white group-hover:text-orange">{p.name}</span>
          <span className="block truncate text-[12px] text-gray-400">
            <InjuryTag injury={p.injury} className="mr-1.5" />
            {p.team} · {p.pos ?? "—"}
            <span className="lg:hidden">{p.avg && ` · ${p.avg.pts.toFixed(1)} pts`}</span>
            <span className="hidden sm:inline"> · {p.game ? p.game.label : "No game"}</span>
          </span>
        </span>
        {[p.avg?.pts, p.avg?.reb, p.avg?.ast].map((v, i) => (
          <span key={i} className={cn(statCell, "hidden lg:block")}>{v === undefined ? "–" : v.toFixed(1)}</span>
        ))}
      </button>
      <OvrChip ovr={p.ovr} />
      <button
        type="button"
        onClick={!picked && blocker ? onOpen : onToggle}
        aria-label={picked ? `Remove ${p.name}` : blocker ? `${p.name}: can't add (${blocker}), see why` : `Add ${p.name}`}
        title={blocker === "No room left" ? "Adding him leaves too little cap to fill your other open spots" : blocker === "Out" ? "Listed as out on the injury report" : undefined}
        className={cn(
          "h-8 w-20 flex-none rounded-md sm:w-[92px] text-[12px] font-semibold whitespace-nowrap transition-colors",
          picked ? "border border-orange/60 text-orange hover:bg-orange/10"
          : blocker ? "bg-raised-2 text-[11px] font-medium text-gray-400"
          : "bg-orange/15 text-orange hover:bg-orange/25",
        )}
      >
        {picked ? "Remove" : (blocker ?? "Add")}
      </button>
    </li>
  );
}

type Night = Required<Pick<Slate, "date" | "games">> & { date: string; lockAt?: string | null };

const gamesText = (n: number) => `${n} game${n === 1 ? "" : "s"}`;
const upcomingGames = (night: Pick<Slate, "games">) => night.games.filter((g) => g.state === "pre" && Date.parse(g.start) > Date.now());

/** A calendar page: THU / 10 / DEC. */
function DateTile({ date, on }: { date: string; on: boolean }) {
  const d = new Date(`${date}T12:00:00`);
  return (
    <span
      aria-hidden
      className={cn(
        "flex w-[58px] flex-none flex-col items-center overflow-hidden rounded-lg border text-center md:w-16",
        on ? "border-orange bg-page" : "border-line-strong bg-page",
      )}
    >
      <span className={cn("w-full py-0.5 text-[11px] font-bold tracking-[0.08em] uppercase", on ? "bg-orange text-header" : "bg-raised-2 text-gray-200")}>
        {d.toLocaleDateString([], { weekday: "short" })}
      </span>
      <span className="pt-1 text-[26px] leading-none font-semibold text-white md:text-[30px]">{d.getDate()}</span>
      <span className="pb-1.5 text-[11px] font-semibold tracking-[0.08em] text-gray-300 uppercase">{d.toLocaleDateString([], { month: "short" })}</span>
    </span>
  );
}

/** The lock time without the weekday (the card already shows the night). */
const lockClock = (n: Night) => new Date(n.lockAt!).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** One night: its date, name, games and lock time. A button when there's a choice. */
function NightCard({ n, on, onPick }: { n: Night; on: boolean; onPick?: () => void }) {
  const body = (
    <>
      <DateTile date={n.date} on={on} />
      <span className="min-w-0">
        <span className={cn("block truncate text-[17px] font-semibold md:text-[18px]", on ? "text-orange" : "text-white")}>{nightName(n.date)}</span>
        {/* Phones: the calendar tile carries the date. */}
        <span className="hidden text-[14px] font-medium text-gray-100 md:block">{longDate(n.date)}</span>
        <span className="mt-0.5 block text-[13px] text-gray-300">
          {gamesText(upcomingGames(n).length)}
          {n.lockAt && <> · locks {lockClock(n)}</>}
        </span>
      </span>
    </>
  );
  const box = cn("flex items-center gap-3 rounded-xl border p-3 text-left transition-colors md:gap-4 md:p-3.5", on ? "border-orange bg-orange/10" : "border-line-strong bg-card");
  return onPick ? (
    <button type="button" role="radio" aria-checked={on} aria-label={`${nightName(n.date)}, ${longDate(n.date)}`} onClick={onPick} className={cn(box, !on && "hover:bg-raised")}>
      {body}
    </button>
  ) : (
    <div className={box}>{body}</div>
  );
}

/**
 * Which night the run is for and when lineups lock, above everything else. Starting
 * a run with games tonight and tomorrow: pick one (not further out: injuries and
 * rest days are announced the day of the game).
 */
function NightPicker({ nights, night, onPick, loading }: { nights: Night[]; night: string | null; onPick?: (date: string) => void; loading: boolean }) {
  if (loading) return <Skeleton className="mt-5 h-[92px] rounded-xl md:max-w-[640px]" />;
  const current = nights.find((n) => n.date === night);
  if (!current)
    return (
      <div className="mt-5 flex items-center gap-3.5 rounded-xl border border-orange/30 bg-orange/10 px-4 py-3">
        <MdEvent aria-hidden className="size-7 flex-none text-orange" />
        <p className="text-[14px] text-gray-200">There are no NBA games in the next week, so there's nothing to build for yet.</p>
      </div>
    );
  const choice = onPick && nights.length > 1;
  return (
    <div className="mt-5">
      <p className="mb-2 text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase">{choice ? "Which night?" : "Your run is for"}</p>
      <div className={cn("grid gap-2.5 md:max-w-[640px]", choice && "md:grid-cols-2")} role={choice ? "radiogroup" : undefined} aria-label={choice ? "Which night" : undefined}>
        {(choice ? nights : [current]).map((n) => (
          <NightCard key={n.date} n={n} on={n.date === night} onPick={choice ? () => onPick(n.date) : undefined} />
        ))}
      </div>
      {!choice && onPick && nightName(current.date) !== "Tonight" && (
        <p className="mt-2 text-[13px] text-gray-300">No games left to tip off tonight, so this run is for the next night with games.</p>
      )}
    </div>
  );
}

export default function RunItBuild() {
  const [params] = useSearchParams();
  const acceptId = params.get("accept") ?? undefined;
  const editId = acceptId ? undefined : (params.get("edit") ?? undefined);
  const runId = acceptId ?? editId;
  const { run: answering, loading: inviteLoading, error: inviteError } = useRun(runId);
  const lockBar = useVisualBottom<HTMLDivElement>();
  // Redraw every 30s: the lock countdown, and the page notices when the run locks.
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 30_000);
    return () => clearInterval(t);
  }, []);
  const beforeLock = !!answering && answering.status === "open" && Date.parse(answering.lockAt) > Date.now();
  // A challenge you can still answer. (Your own, a full one or a locked one: see the run page.)
  const invite = acceptId && beforeLock && answering?.viewer === "invited" ? answering : undefined;
  // Your five in a run, until tip-off: change it.
  const editing = editId && beforeLock && (answering?.viewer === "challenger" || answering?.viewer === "opponent") ? answering : undefined;
  // A run whose night and cap are already set.
  const fixed = invite ?? editing;
  const mode = acceptId ?? (editId ? `edit:${editId}` : null); // which draft is this page's
  usePageMeta(invite ? `Answer ${invite.opponent.name}'s run` : editing ? "Edit your five · Run It" : "Build your five · Run It");
  const navigate = useNavigate();
  // The night: a challenge's own night, or the next night with games for a new run.
  const slateQuery = useSlate(runId ? answering?.date : undefined, !runId || !!answering);
  const slate = slateQuery.data;
  // A new run: the nights it can be for (tonight and tomorrow), the first unless picked.
  const nights: Night[] = useMemo(
    () => (slate?.nights ?? (slate?.date ? [{ date: slate.date, games: slate.games, lockAt: slate.lockAt }] : [])) as Night[],
    [slate],
  );
  const [nightChoice, setNightChoice] = useState<string | null>(null);
  const chosen = nights.find((n) => n.date === nightChoice) ?? nights[0];
  const answeringNight: Night | undefined = fixed && slate ? { date: fixed.date, games: slate.games, lockAt: fixed.lockAt } : undefined;
  const night = fixed?.date ?? chosen?.date ?? null;
  const lockTime = fixed ? fixed.lockAt : (chosen?.lockAt ?? null);
  const { players: everyone, loading: poolLoading } = usePlayerPool(slate ? ((fixed ? slate.games : chosen?.games) ?? []) : undefined);
  // Only players whose game that night is still to tip off can be picked, so only they're listed.
  const players = useMemo(() => everyone.filter((p) => p.game?.upcoming), [everyone]);
  const loading = poolLoading || slateQuery.isLoading;
  const auth = useServerAuth();
  const me = useMe();
  const lock = useLockIn();

  const [picked, setPicked] = useState<PoolPlayer[]>([]);
  const [chosenCap, setCap] = useState(DEFAULT_CAP);
  const [message, setMessage] = useState("");
  const cap = fixed?.cap ?? chosenCap; // answering or editing: the run's cap
  const [open, setOpen] = useState<PoolPlayer | null>(null);
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState<"All" | Position>("All");
  const [view, setView] = useState<View>("Can add");
  const [shown, setShown] = useState(PAGE);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return players.filter(
      (p) => (!q || p.name.toLowerCase().includes(q) || p.team.toLowerCase() === q) && (pos === "All" || p.eligible.includes(pos)),
    );
  }, [players, query, pos]);

  const toggle = (p: PoolPlayer) => setPicked((now) => (now.some((x) => x.key === p.key) ? now.filter((x) => x.key !== p.key) : [...now, p]));
  const healthy = players.filter((p) => !p.injury?.out);
  const cheapest = healthy.length ? healthy[healthy.length - 1].ovr : 0; // lowest overall still addable
  const isPicked = (p: PoolPlayer) => picked.some((x) => x.key === p.key);
  // Out on the injury report: listed (under "All players") but can't be added.
  const blockerFor = (p: PoolPlayer) => (p.injury?.out && !isPicked(p) ? "Out" : addBlocker(picked, p, cap, cheapest));
  /** The cap blockers, in numbers: what adding him would leave, against the cheapest player tonight. */
  const reasonFor = (p: PoolPlayer) => {
    const b = blockerFor(p);
    const left = cap - capUsed(picked);
    if (b === "No room left") {
      const spots = SLOTS.length - picked.length - 1;
      const after = left - p.ovr;
      return `Adding him (${p.ovr}) leaves ${after} of your ${cap} cap for ${spots === 1 ? "your last spot" : `${spots} spots`}, and the cheapest player tonight is ${cheapest}${spots === 1 ? "" : " each"}. Swap out someone pricier first.`;
    }
    if (b?.endsWith("over cap")) return `He's ${p.ovr} and you have ${left} of your ${cap} cap left.`;
    return null;
  };
  // "Can add": players you could add right now, plus the ones you've picked.
  const canAdd = matches.filter((p) => isPicked(p) || !blockerFor(p));
  const list = view === "Can add" ? canAdd : matches;
  const hidden = matches.length - canAdd.length;
  const hiddenOut = matches.filter((p) => blockerFor(p) === "Out").length;
  const used = capUsed(picked);
  const ready = picked.length === 5 && used <= cap;
  // Can the open spots still be filled? (Only after switching to a lower cap.)
  const stuck = picked.length > 0 && picked.length < 5 && cap - used < cheapest * (5 - picked.length);
  const nextMax = cap - used - cheapest * (4 - picked.length);
  const stuckNote = stuck && (
    <p className="rounded-lg bg-[rgba(229,62,62,0.12)] px-3 py-2 text-[12px] text-[#feb2b2]">
      Not enough cap left to fill {5 - picked.length === 1 ? "the last spot" : `${5 - picked.length} spots`}: the cheapest player is {cheapest}. Drop someone.
    </p>
  );

  const projected = Math.round(picked.reduce((n, p) => n + (p.avg?.pts ?? 0), 0));
  const [call, setCall] = useState<number | null>(null); // null: use the projection
  const guess = call ?? projected;
  const pointsCall = picked.length === 5 && <PointsCall value={guess} projected={projected} onChange={setCall} />;

  /** Players whose team plays (and hasn't tipped off) that night. */
  const playsOn = (n: Night | undefined) => {
    const teams = new Set(n ? upcomingGames(n).flatMap((g) => g.teams) : []);
    return (p: PoolPlayer) => teams.has(p.team);
  };
  // Another night: keep the picks who play that night too.
  const pickNight = (date: string) => {
    setNightChoice(date);
    const plays = playsOn(nights.find((n) => n.date === date));
    setPicked((now) => now.filter(plays));
  };

  // Keep the draft as it changes; bring it back (its night too) once the players have loaded.
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current || !everyone.length || !slate || (runId && !answeringNight)) return;
    restored.current = true;
    const byKey = new Map(everyone.map((p) => [p.key, p]));
    const saved = readDraft();
    const d = saved?.accept === mode ? saved : null;
    // Editing with no draft: start from the five you locked in.
    if (!d && editing?.you.lineup) {
      setPicked(editing.you.lineup.flatMap(({ player }) => (byKey.has(player.key) ? [byKey.get(player.key)!] : [])));
      setCall(editing.you.tiebreak?.guess ?? null);
      return;
    }
    if (!d) return;
    const its = runId ? (d.date === answeringNight?.date ? answeringNight : undefined) : nights.find((n) => n.date === d.date);
    if (!its) return; // that night is gone
    if (!runId) setNightChoice(its.date);
    const plays = playsOn(its);
    setPicked(d.keys.flatMap((k) => (byKey.has(k) && plays(byKey.get(k)!) ? [byKey.get(k)!] : [])));
    setCap(d.cap);
    setCall(d.call);
    setMessage(d.message ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [everyone, slate, runId, answeringNight]);
  useEffect(() => {
    if (!restored.current) return;
    const d: Draft = { accept: mode, date: night, cap: chosenCap, keys: picked.map((p) => p.key), call, message };
    sessionStorage.setItem(DRAFT, JSON.stringify(d));
  }, [mode, night, chosenCap, picked, call, message]);

  // Build first, sign in at lock-in: signed out opens sign-in (the five waits in
  // the draft); no username yet opens the welcome screen; then it's sent.
  const lockIn = () => {
    // Signing in or choosing a username first: lock in on its own once that's done.
    if (!auth.isSignedIn || !me.data?.onboarded) sessionStorage.setItem(LOCK_AFTER, mode ?? "new");
    // Answering a challenge: most people are new here, so sign-up first (it links to sign-in).
    if (!auth.isSignedIn) return invite ? auth.openSignUp() : auth.openSignIn();
    if (!me.data) return;
    if (!me.data.onboarded) return openProfile();
    sessionStorage.removeItem(LOCK_AFTER);
    const five = picked;
    lock.mutate(editing ? { five, guess, edit: editing.id } : invite ? { five, guess, accept: invite.id } : { five, guess, cap, date: night ?? undefined, message: message.trim() || undefined }, {
      onSuccess: (run) => {
        sessionStorage.removeItem(DRAFT);
        navigate(`/run-it/${run.id}`);
      },
    });
  };
  // Minutes until the lock, to warn when it's close (the whole run locks at the first tip-off).
  const minsLeft = lockTime ? Math.floor((Date.parse(lockTime) - Date.now()) / 60_000) : null;
  const lockSoon = minsLeft !== null && minsLeft <= 30;
  const lockText = !authEnabled
    ? "Accounts aren't switched on here, so runs can't be saved."
    : lockTime
      ? `${night ? `${nightName(night)}'s games. ` : ""}Locks at the first tip-off, ${tipTime(lockTime)}${lockSoon ? `: ${minsLeft < 1 ? "under a minute" : `${minsLeft} min`} left` : ""}.`
      : "";
  const canLock = ready && authEnabled && !!lockTime && !lock.isPending && !(auth.isSignedIn && me.isLoading);
  // Back from signing up (or from choosing a username) with the five restored: send it.
  useEffect(() => {
    if (!canLock || !auth.isSignedIn || !me.data?.onboarded || sessionStorage.getItem(LOCK_AFTER) !== (mode ?? "new")) return;
    lockIn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canLock, auth.isSignedIn, me.data?.onboarded, mode]);

  const lockButton = (
    <div>
      <button type="button" onClick={lockIn} disabled={!canLock} className={cn(primaryBtn, "h-11 w-full")}>
        {lock.isPending ? (editing ? "Saving…" : "Locking in…") : !auth.isSignedIn ? (invite ? "Sign up & lock in" : "Sign in to lock in") : editing ? "Save your five" : invite ? "Lock in & Run It" : "Lock in & get challenge link"}
      </button>
      {lock.error && <p role="alert" className="mt-2 rounded-lg bg-[rgba(229,62,62,0.12)] px-3 py-2 text-[12px] text-[#feb2b2]">{errorText(lock.error)}</p>}
    </div>
  );
  // Trash talk for the link (starting a run only).
  const messageField = picked.length === 5 && !fixed && (
    <input
      value={message}
      onChange={(e) => setMessage(e.target.value)}
      maxLength={140}
      placeholder="Add a message (optional)"
      aria-label="Message for your opponent"
      className="h-10 w-full rounded-lg border border-line-strong bg-page px-3 text-[14px] text-white outline-none focus:border-[#63b3ed]"
    />
  );

  if (runId && !fixed && inviteLoading)
    return (
      <div className="mx-auto max-w-[1200px] space-y-4 px-4 pt-6 md:px-6">
        <Skeleton className="h-10 w-72 rounded-lg" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  // Already in it (just answered, or opened the link again): that's the run page.
  if (acceptId && answering?.viewer === "opponent") return <Navigate to={`/run-it/${answering.id}`} replace />;
  // Answering a link that can't be answered (yours, full, locked, or gone): say which.
  if (runId && !fixed) {
    const locked = !!answering && !beforeLock;
    const tip = answering ? tipTime(answering.lockAt) : "";
    const hadFive = picked.length > 0;
    const [title, body] = inviteError
      ? ["Run not found", "Check the link: it may have been mistyped."]
      : editId
        ? locked
          ? ["Lineups are locked", `Lineups lock when the night's first game tips off, and that was ${tip}.`]
          : ["This five can't be changed", "You're not in this run."]
        : answering?.viewer === "challenger"
          ? ["This is your own run", "Send the link to a friend so they can answer it."]
          : locked
            ? ["This run has locked", `Lineups lock when the night's first game tips off, and this run's first game started at ${tip}.${hadFive ? " Your five wasn't sent." : ""} Start your own run for another night instead.`]
            : ["Someone already answered", "Each run is one-on-one, and another player answered this challenge first."];
    return (
      <div className="mx-auto max-w-[560px] px-4 pt-10 pb-16 text-center">
        <h1 className="text-[22px] font-semibold text-white">{title}</h1>
        <p className="mt-2 text-[14px] text-gray-300">{body}</p>
        <div className="mt-5 flex justify-center gap-3">
          {answering && <Link to={`/run-it/${answering.id}`} className={primaryBtn}>See the run</Link>}
          <Link to="/run-it/new" className={answering ? ghostBtn : primaryBtn}>Start your own</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-6 pb-28 md:px-6 md:pb-16">
      <Breadcrumb>
        <Link to="/run-it" className="hover:text-white">Run It</Link> / {invite ? `${invite.opponent.name}'s challenge` : editing ? "Edit your five" : "New run"}
      </Breadcrumb>
      <h1 className="mt-1 text-[26px] font-semibold text-white md:text-[30px]">{invite ? `Answer ${invite.opponent.name}'s challenge` : editing ? "Edit your five" : "Build your five"}</h1>
      <p className="mt-1 text-[14px] text-gray-300">
        {invite
          ? `${capName(cap)} cap (${cap}). ${invite.opponent.name}'s five stays hidden until tip-off.`
          : editing
            ? `${capName(cap)} cap (${cap}). Swap anyone you like until lineups lock at the first tip-off. Your opponent won't see the change.`
            : "G, F, C and two flex spots, all under the 2K cap. Your friend won't see your five until tip-off."}
      </p>
      <NightPicker
        nights={fixed ? (answeringNight ? [answeringNight] : []) : nights}
        night={night}
        onPick={fixed ? undefined : pickNight}
        loading={slateQuery.isLoading}
      />

      {!fixed && (
        <div className={cn(panel, "mt-5 p-4")}>
          <FormatPicker cap={cap} onCap={setCap} />
          <HowToWin className="mt-2.5 border-t border-line pt-2.5" />
        </div>
      )}
      {fixed && (
        <div className={cn(panel, "mt-5 p-4")}>
          <HowToWin />
        </div>
      )}

      {/* Phones: your five at the top. */}
      <div className={cn(panel, "mt-5 p-3 md:hidden")}>
        <YourFive picked={picked} onRemove={toggle} compact />
        <div className="mt-3">
          <CapMeter used={used} count={picked.length} cap={cap} compact />
        </div>
        {stuckNote && <div className="mt-2">{stuckNote}</div>}
        {pointsCall && <div className="mt-3">{pointsCall}</div>}
        {messageField && <div className="mt-3">{messageField}</div>}
        <p className={cn("mt-2 text-[11px]", lockSoon ? "font-semibold text-orange" : "text-gray-400")}>{lockText}</p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-[1fr_340px] lg:grid-cols-[1fr_380px]">
        <section className={cn(panel, "min-w-0")} aria-label="Players">
          <div className="sticky top-16 z-10 space-y-3 rounded-t-xl border-b border-line bg-card px-3 pt-3 pb-3 md:px-4 md:pt-4 md:pb-4">
            <label className="flex h-12 items-center gap-3 rounded-lg border border-line-strong bg-page px-3.5 focus-within:border-[#63b3ed]">
              <SearchIcon />
              <input
                type="search"
                value={query}
                onChange={(e) => (setQuery(e.target.value), setShown(PAGE))}
                placeholder="Find a player, or a team (GSW)"
                aria-label="Search the player pool"
                enterKeyHint="search"
                className="min-w-0 flex-1 bg-transparent text-[16px] outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button type="button" onClick={() => (setQuery(""), setShown(PAGE))} aria-label="Clear search" className="grid size-7 place-items-center rounded-md text-gray-300 hover:bg-raised hover:text-white">
                  <MdClose className="size-4" />
                </button>
              )}
            </label>
            <TabBar
              id="pool"
              label="Players"
              tabs={VIEWS}
              value={view}
              onChange={(v) => (setView(v), setShown(PAGE))}
              className="-mx-3 px-3 md:-mx-4 md:px-4"
              renderTab={(t) => (
                <>
                  {t}
                  <span className="ml-1.5 font-light text-gray-400">{loading && !players.length ? "" : t === "Can add" ? canAdd.length : matches.length}</span>
                </>
              )}
            />
            <div className="flex flex-wrap items-center gap-2">
              {POSITIONS.map((p) => (
                <button key={p} type="button" aria-pressed={pos === p} onClick={() => (setPos(p), setShown(PAGE))} className={chip(pos === p)}>
                  {p === "All" ? "All" : (
                    <>
                      <span className="sm:hidden">{p}</span>
                      <span className="hidden sm:inline">{p === "G" ? "Guards" : p === "F" ? "Forwards" : "Centers"}</span>
                    </>
                  )}
                </button>
              ))}
            </div>
          </div>
          <TabPanel id="pool" tab={view}>
            {loading && !players.length ? (
              <div className="space-y-2 p-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} light className="h-11 rounded-lg" />)}</div>
            ) : list.length ? (
              <>
                <PoolHeader />
                <ul>
                  {list.slice(0, shown).map((p) => (
                    <PlayerRow key={p.key} p={p} picked={isPicked(p)} blocker={blockerFor(p)} onToggle={() => toggle(p)} onOpen={() => setOpen(p)} />
                  ))}
                </ul>
                {list.length > shown && (
                  <button type="button" onClick={() => setShown((n) => n + PAGE)} className="w-full border-t border-line py-3 text-[13px] font-semibold text-orange hover:bg-raised">
                    Show more ({list.length - shown})
                  </button>
                )}
                {view === "Can add" && hidden > 0 && list.length <= shown && (
                  <p className="border-t border-line px-4 py-3 text-center text-[12px] text-gray-400">
                    {picked.length === 5 ? "Your five is full: remove a player to add someone else." : hiddenOut === hidden ? `${hidden} more are listed as out injured.` : `${hidden} more can't be added right now (cap, position${hiddenOut ? " or out injured" : ""}).`}{" "}
                    <button type="button" onClick={() => setView("All players")} className="font-semibold text-orange hover:underline">See all players</button>
                  </p>
                )}
              </>
            ) : (
              <p className="px-4 py-8 text-[14px] text-gray-300">
                {view === "Can add" && matches.length ? (
                  <>
                    Nobody here can be added. Remove a player, or see{" "}
                    <button type="button" onClick={() => setView("All players")} className="font-semibold text-orange hover:underline">all players</button>.
                  </>
                ) : (
                  "No players match."
                )}
              </p>
            )}
          </TabPanel>
        </section>

        <aside className="hidden md:block">
          <div className={cn(panel, "sticky top-20 space-y-4 p-4")}>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-white">Your five</h2>
              {night && <span className="text-[13px] font-semibold text-orange">{nightName(night)} · {shortDate(night)}</span>}
            </div>
            <YourFive picked={picked} onRemove={toggle} />
            <CapMeter used={used} count={picked.length} cap={cap} nextMax={nextMax} />
            {stuckNote}
            {pointsCall}
            {messageField}
            <p className={cn("text-[12px]", lockSoon ? "font-semibold text-orange" : "text-gray-400")}>{lockText}</p>
            {lockButton}
          </div>
        </aside>
      </div>

      <PlayerSheet
        player={open}
        onClose={() => setOpen(null)}
        picked={!!open && picked.some((x) => x.key === open.key)}
        blocker={open ? blockerFor(open) : null}
        reason={open ? reasonFor(open) : null}
        onToggle={() => open && toggle(open)}
      />

      {/* Phones: the lock-in button stays on screen. */}
      <div ref={lockBar} className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-header/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        {lockSoon && authEnabled && (
          <p className="mb-1.5 text-center text-[12px] font-semibold text-orange">
            Locks at {tipTime(lockTime!)}: {minsLeft! < 1 ? "under a minute" : `${minsLeft} min`} left
          </p>
        )}
        <p className="mb-2 flex justify-between text-[12px] text-gray-300">
          <span>{picked.length}/5 picked</span>
          <span className={cn(used > cap && "text-red-300")}>
            <span className="font-medium text-orange">{used}</span> / {cap} cap
          </span>
        </p>
        {lockButton}
      </div>
    </div>
  );
}
