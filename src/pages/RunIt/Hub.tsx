import { Link } from "react-router-dom";
import { panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { TabBar, TabPanel } from "@/components/ui/tabs";
import { useState } from "react";
import { cn } from "@/lib/utils";
import usePageMeta from "../../hooks/usePageMeta";
import { scoreRun, tiedText } from "../../runit/lineup";
import { Run } from "../../runit/types";
import { useMyRuns } from "../../runit/useRuns";
import { Avatar, StatusPill } from "../../runit/ui";
import { useServerAuth } from "../../auth/useServerAuth";
import { errorText } from "../../services/server-api";
import { OPP_COLOR, YOU_COLOR, ghostBtn, primaryBtn } from "../../runit/style";

const STEPS = [
  ["Build your five", "One guard, one forward, one center and two flex spots, all under a 2K cap: Budget, Standard or Superteam."],
  ["Send the link", "Your friend builds a five of their own. Neither of you sees the other's until tip-off."],
  ["Win the night", "Eight categories, scored live from tonight's games. Win more of them to win the run."],
] as const;

const shortDay = (date: string) => new Date(date + "T12:00").toLocaleDateString([], { month: "short", day: "numeric" });

/** Where a run stands, for the list: the pill, a line of detail, and the button. */
function describe(run: Run) {
  const opp = run.opponent.name;
  if (run.status === "open" && !run.youStarted)
    return { pill: <StatusPill kind="move">Your move</StatusPill>, detail: `${opp} challenged you${run.message ? `: “${run.message}”` : ""}`, cta: "Build your five", primary: true };
  if (run.status === "open")
    return {
      pill: <StatusPill kind="wait">Waiting</StatusPill>,
      detail: run.opponent.built ? `${opp} is in. Locks at tip-off.` : "Nobody has answered yet. Send the link.",
      cta: run.opponent.built ? "View" : "Share link",
      primary: false,
    };
  if (run.status === "expired" || run.status === "canceled")
    return {
      // They have a tab of their own: only a canceled one needs saying.
      pill: run.status === "canceled" ? <StatusPill kind="wait">Canceled</StatusPill> : null,
      detail: `${run.status === "expired" ? (run.opponent.built ? "Expired before tip-off" : "Nobody joined") : "Called off"} · ${shortDay(run.date)}`,
      cta: "View",
      primary: false,
    };
  const { youCats, oppCats, tied, leader, ahead } = scoreRun(run);
  const score = (
    <span className="text-[15px] font-light">
      <span style={{ color: YOU_COLOR }} className={cn(ahead === "you" && "font-medium")}>{youCats}</span>
      <span className="text-gray-500"> – </span>
      <span style={{ color: OPP_COLOR }} className={cn(ahead === "opp" && "font-medium")}>{oppCats}</span>
      {tied > 0 && <span className="text-[12px] text-gray-400"> · {tiedText(tied)}</span>}
    </span>
  );
  if (run.status === "live")
    return { pill: <StatusPill kind="live">Live</StatusPill>, detail: <>{score} <span className="text-gray-400">categories · {run.you.lines?.[0]?.status}</span></>, cta: "Watch", primary: true };
  return {
    pill: <StatusPill kind={leader === "you" ? "win" : "loss"}>{leader === "you" ? "Won" : "Lost"}</StatusPill>,
    detail: <>{score} <span className="text-gray-400">categories · {shortDay(run.date)}</span></>,
    cta: "Recap",
    primary: false,
  };
}

function RunRow({ run }: { run: Run }) {
  const d = describe(run);
  const open = run.opponent.built === false && gone(run);
  return (
    <li className="flex items-center gap-3 border-t border-line px-4 py-3.5 first:border-t-0 md:px-5">
      <Avatar name={open ? "?" : run.opponent.name} src={run.opponent.imageUrl} color={OPP_COLOR} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          {/* Nobody took an expired challenge: there's no one to be "vs". */}
          <span className="text-[15px] font-semibold text-white">{open ? "Open challenge" : `vs ${run.opponent.name}`}</span>
          {d.pill}
        </div>
        <p className="mt-0.5 truncate text-[13px] text-gray-300">{d.detail}</p>
      </div>
      <Link
        to={run.status === "open" && !run.youStarted ? `/run-it/new?accept=${run.id}` : `/run-it/${run.id}`}
        className={cn(d.primary ? primaryBtn : ghostBtn, "h-9 px-3.5 text-[13px]")}
      >
        {d.cta}
      </Link>
    </li>
  );
}

const gone = (r: Run) => r.status === "expired" || r.status === "canceled";

/** The list's tabs: what still needs you or is on tonight, what's settled, and what never happened. */
const TABS = ["Active", "Finished", "Expired"] as const;
type Tab = (typeof TABS)[number];
const tabOf = (r: Run): Tab => (gone(r) ? "Expired" : r.status === "final" ? "Finished" : "Active");

const ORDER: Record<string, number> = { move: 0, live: 1, wait: 2, final: 3, gone: 4 };
const rank = (r: Run) =>
  ORDER[r.status === "open" && !r.youStarted ? "move" : r.status === "live" ? "live" : r.status === "final" ? "final" : r.status === "open" ? "wait" : "gone"];

export default function RunItHub() {
  usePageMeta("Run It", "Build a five under the 2K cap and run it against a friend's five, scored live from tonight's NBA games.");
  const { runs, record, loading, error, signedIn } = useMyRuns();
  const { openSignIn } = useServerAuth();
  // Sort is stable: within a group, newest first as the server sends them.
  const sorted = [...runs].sort((a, b) => rank(a) - rank(b));
  const won = record?.won ?? 0;
  const played = won + (record?.lost ?? 0);
  const count = (t: Tab) => sorted.filter((r) => tabOf(r) === t).length;
  // Open on what's going on; with nothing on, on the finished ones.
  const [picked, setPicked] = useState<Tab | null>(null);
  const tab = picked ?? (count("Active") || !count("Finished") ? "Active" : "Finished");
  const shown = sorted.filter((r) => tabOf(r) === tab);
  // Expired only shows up when there is one.
  const tabs = TABS.filter((t) => t !== "Expired" || count(t) > 0);

  return (
    <div className="mx-auto max-w-[1100px] px-4 pt-6 pb-16 md:px-6">
      <section className={cn(panel, "relative overflow-hidden px-5 py-8 md:px-10 md:py-12")}>
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-orange/10 blur-3xl" />
        <p className="text-[12px] font-bold tracking-[0.12em] text-orange uppercase">Run It</p>
        <h1 className="mt-2 max-w-[560px] text-[30px] leading-[1.15] font-semibold text-white md:text-[40px]">Build a five. Run it with a friend.</h1>
        <p className="mt-3 max-w-[520px] text-[15px] text-gray-300">Pick five players under the 2K cap. Tonight's real games decide who wins.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/run-it/new" className={primaryBtn}>Start a run</Link>
          <a href="#how" className={ghostBtn}>How it works</a>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <section className={cn(panel, "min-w-0")} aria-labelledby="your-runs">
          <div className="flex flex-wrap items-end justify-between gap-x-6 border-b border-line px-4 pt-3.5 md:px-5">
            <h2 id="your-runs" className="pb-3.5 text-[16px] font-semibold text-white">Your runs</h2>
            {signedIn && sorted.length > 0 && (
              <TabBar
                id="runs"
                label="Your runs"
                tabs={tabs}
                value={tab}
                onChange={setPicked}
                className="-mb-px border-b-0"
                renderTab={(t) => (
                  <>
                    {t}
                    <span className="ml-1.5 text-gray-500 tabular-nums">{count(t)}</span>
                  </>
                )}
              />
            )}
          </div>
          {!signedIn && !loading ? (
            <div className="px-5 py-8">
              <p className="text-[14px] text-gray-300">Sign in to see your runs. You can build a five first: you'll sign in when you lock it in.</p>
              <button type="button" onClick={() => openSignIn()} className={cn(ghostBtn, "mt-4")}>Sign in</button>
            </div>
          ) : error ? (
            <p className="px-5 py-8 text-[14px] text-gray-300">Couldn't load your runs. {errorText(error)}</p>
          ) : loading && !runs.length ? (
            <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <Skeleton key={i} light className="h-12 rounded-lg" />)}</div>
          ) : sorted.length ? (
            <TabPanel id="runs" tab={tab}>
              {shown.length ? (
                <ul>{shown.map((r) => <RunRow key={r.id} run={r} />)}</ul>
              ) : (
                <p className="px-5 py-8 text-[14px] text-gray-300">Nothing on right now. Start a run and send the link to a friend.</p>
              )}
            </TabPanel>
          ) : (
            <p className="px-5 py-8 text-[14px] text-gray-300">No runs yet. Start one and send the link to a friend.</p>
          )}
        </section>

        <aside className="space-y-6">
          <section className={cn(panel, "p-5")}>
            <h2 className="text-[13px] font-bold tracking-[0.06em] text-gray-400 uppercase">Your record</h2>
            <p className="mt-2 text-[34px] leading-none font-light text-white">
              <span className="font-medium text-orange">{won}</span>
              <span className="text-gray-500">–</span>
              {played - won}
            </p>
            <p className="mt-2 text-[13px] text-gray-400">
              {!signedIn ? "Sign in to keep your record" : played ? `${played} finished run${played === 1 ? "" : "s"}` : "No finished runs yet"}
            </p>
          </section>
          <section id="how" className={cn(panel, "scroll-mt-24 p-5")}>
            <h2 className="text-[13px] font-bold tracking-[0.06em] text-gray-400 uppercase">How it works</h2>
            <ol className="mt-3 space-y-4">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-7 flex-none place-items-center rounded-full bg-orange/15 text-[13px] font-bold text-orange">{i + 1}</span>
                  <div>
                    <p className="text-[14px] font-semibold text-white">{title}</p>
                    <p className="mt-0.5 text-[13px] text-gray-300">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}
