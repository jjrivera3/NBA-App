import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { MdClose } from "react-icons/md";
import { panel } from "@/components/ui/panel";
import { SearchIcon } from "@/components/ui/search-icon";
import { Skeleton } from "@/components/ui/skeleton";
import { TabBar, TabPanel } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import usePageMeta from "../../hooks/usePageMeta";
import { CAPS, DEFAULT_CAP, SLOTS, addBlocker, assignSlots, capName, capUsed } from "../../runit/lineup";
import PlayerSheet from "../../runit/PlayerSheet";
import { primaryBtn } from "../../runit/style";
import { Position } from "../../runit/types";
import usePlayerPool, { PoolPlayer } from "../../runit/usePlayerPool";
import { acceptRun, createRun, useRun } from "../../runit/useRuns";
import { Breadcrumb, CapMeter, Headshot, OvrChip, PreviewNote, SlotTag } from "../../runit/ui";

const LENGTHS = ["1 night", "3 days", "5 days"];
const SCORING = ["Categories", "One category", "Fantasy points"];
const POSITIONS: ("All" | Position)[] = ["All", "G", "F", "C"];
const PAGE = 40;
const VIEWS = ["Can add", "All players"] as const;
type View = (typeof VIEWS)[number];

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
                  <p className="truncate text-[12px] text-gray-400">{p.team} · {p.pos}</p>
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
const statCell = "w-11 flex-none text-right text-[14px] font-light text-gray-100";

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
            {p.team} · {p.pos ?? "—"}
            <span className="lg:hidden">{p.avg && ` · ${p.avg.pts.toFixed(1)} pts`}</span>
            <span className="hidden sm:inline"> · {p.game ? p.game.label : "No game tonight"}</span>
          </span>
        </span>
        {[p.avg?.pts, p.avg?.reb, p.avg?.ast].map((v, i) => (
          <span key={i} className={cn(statCell, "hidden lg:block")}>{v === undefined ? "–" : v.toFixed(1)}</span>
        ))}
      </button>
      <OvrChip ovr={p.ovr} />
      <button
        type="button"
        onClick={onToggle}
        disabled={!picked && !!blocker}
        aria-label={picked ? `Remove ${p.name}` : `Add ${p.name}`}
        title={blocker === "No room left" ? "Adding him leaves too little cap to fill your other open spots" : undefined}
        className={cn(
          "h-8 w-20 flex-none rounded-md sm:w-[92px] text-[12px] font-semibold whitespace-nowrap transition-colors",
          picked ? "border border-orange/60 text-orange hover:bg-orange/10"
          : blocker ? "cursor-not-allowed! bg-raised-2 text-[11px] font-medium text-gray-400"
          : "bg-orange/15 text-orange hover:bg-orange/25",
        )}
      >
        {picked ? "Remove" : (blocker ?? "Add")}
      </button>
    </li>
  );
}

export default function RunItBuild() {
  const [params] = useSearchParams();
  const acceptId = params.get("accept") ?? undefined;
  const { run: invite } = useRun(acceptId);
  usePageMeta(invite ? `Answer ${invite.opponent.name}'s run` : "Build your five · Run It");
  const navigate = useNavigate();
  const { players, firstTip, loading } = usePlayerPool();

  const [picked, setPicked] = useState<PoolPlayer[]>([]);
  const [chosenCap, setCap] = useState(DEFAULT_CAP);
  const cap = invite?.cap ?? chosenCap; // answering a challenge: its cap
  const [open, setOpen] = useState<PoolPlayer | null>(null);
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState<"All" | Position>("All");
  const [tonightOnly, setTonightOnly] = useState(true);
  const [view, setView] = useState<View>("Can add");
  const [shown, setShown] = useState(PAGE);

  // When no game is still to tip off (an off night, or every game has started), the
  // preview lets you pick anyone; the real thing waits for the next slate.
  const slateOpen = !!firstTip;
  const playable = (p: PoolPlayer) => !slateOpen || p.game?.phase === "upcoming";

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return players.filter(
      (p) => (!q || p.name.toLowerCase().includes(q) || p.team.toLowerCase() === q) && (pos === "All" || p.eligible.includes(pos)) && (!tonightOnly || !slateOpen || playable(p)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [players, query, pos, tonightOnly, slateOpen]);

  const toggle = (p: PoolPlayer) => setPicked((now) => (now.some((x) => x.key === p.key) ? now.filter((x) => x.key !== p.key) : [...now, p]));
  const cheapest = players.length ? players[players.length - 1].ovr : 0;
  const blockerFor = (p: PoolPlayer) => (!playable(p) ? (p.game ? "Started" : "No game") : addBlocker(picked, p, cap, cheapest));
  // "Can add": players you could add right now, plus the ones you've picked.
  const isPicked = (p: PoolPlayer) => picked.some((x) => x.key === p.key);
  const canAdd = matches.filter((p) => isPicked(p) || !blockerFor(p));
  const list = view === "Can add" ? canAdd : matches;
  const hidden = matches.length - canAdd.length;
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

  const lockIn = () => {
    const id = invite ? acceptRun(invite, picked, guess) : createRun(picked, firstTip, cap, guess);
    navigate(`/run-it/${id}`);
  };
  const lockText = firstTip
    ? `Locks at first tip-off, ${firstTip.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`
    : "No games left to tip off tonight (preview: pick anyone)";

  const lockButton = (
    <button type="button" onClick={lockIn} disabled={!ready} className={cn(primaryBtn, "h-11 w-full")}>
      {invite ? "Lock in & Run It" : "Lock in & get challenge link"}
    </button>
  );

  return (
    <div className="mx-auto max-w-[1200px] px-4 pt-6 pb-28 md:px-6 md:pb-16">
      <PreviewNote />
      <Breadcrumb>
        <Link to="/run-it" className="hover:text-white">Run It</Link> / {invite ? `${invite.opponent.name}'s challenge` : "New run"}
      </Breadcrumb>
      <h1 className="mt-1 text-[26px] font-semibold text-white md:text-[30px]">{invite ? `Answer ${invite.opponent.name}'s challenge` : "Build your five"}</h1>
      <p className="mt-1 text-[14px] text-gray-300">
        {invite ? `${capName(cap)} cap (${cap}). ${invite.opponent.name}'s five stays hidden until tip-off.` : "G, F, C and two flex spots, all under the 2K cap. Your friend won't see your five until tip-off."}
      </p>

      {!invite && (
        <div className={cn(panel, "mt-5 p-4")}>
          <FormatPicker cap={cap} onCap={setCap} />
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
        <p className="mt-2 text-[11px] text-gray-400">{lockText}</p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-[1fr_340px] lg:grid-cols-[1fr_380px]">
        <section className={cn(panel, "min-w-0")} aria-label="Players">
          <div className="sticky top-16 z-10 space-y-3 rounded-t-xl border-b border-line bg-card px-3 pb-3 md:px-4 md:pb-4">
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
            <label className="flex h-10 items-center gap-2.5 rounded-lg border border-line-strong bg-page px-3 focus-within:border-[#63b3ed]">
              <SearchIcon />
              <input
                value={query}
                onChange={(e) => (setQuery(e.target.value), setShown(PAGE))}
                placeholder="Search players or a team (GSW)"
                aria-label="Search the player pool"
                className="min-w-0 flex-1 bg-transparent text-[14px] outline-none"
              />
            </label>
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
              {slateOpen && (
                <button type="button" aria-pressed={tonightOnly} onClick={() => setTonightOnly((v) => !v)} className={cn(chip(tonightOnly), "sm:ml-auto")}>
                  Plays tonight
                </button>
              )}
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
                    {picked.length === 5 ? "Your five is full: remove a player to add someone else." : `${hidden} more can't be added right now (cap or position).`}{" "}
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
            <h2 className="text-[16px] font-semibold text-white">Your five</h2>
            <YourFive picked={picked} onRemove={toggle} />
            <CapMeter used={used} count={picked.length} cap={cap} nextMax={nextMax} />
            {stuckNote}
            {pointsCall}
            <p className="text-[12px] text-gray-400">{lockText}</p>
            {lockButton}
          </div>
        </aside>
      </div>

      <PlayerSheet
        player={open}
        onClose={() => setOpen(null)}
        picked={!!open && picked.some((x) => x.key === open.key)}
        blocker={open ? blockerFor(open) : null}
        onToggle={() => open && toggle(open)}
      />

      {/* Phones: the lock-in button stays on screen. */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-header/95 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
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
