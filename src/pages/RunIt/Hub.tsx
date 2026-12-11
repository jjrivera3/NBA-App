import { Link } from "react-router-dom";
import { panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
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
    return { pill: <StatusPill kind="wait">{run.status === "expired" ? "Expired" : "Canceled"}</StatusPill>, detail: "Nobody answered before tip-off", cta: "View", primary: false };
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
    detail: <>{score} <span className="text-gray-400">categories · {new Date(run.date + "T12:00").toLocaleDateString([], { month: "short", day: "numeric" })}</span></>,
    cta: "Recap",
    primary: false,
  };
}

function RunRow({ run }: { run: Run }) {
  const d = describe(run);
  return (
    <li className="flex items-center gap-3 border-t border-line px-4 py-3.5 first:border-t-0 md:px-5">
      <Avatar name={run.opponent.name} src={run.opponent.imageUrl} color={OPP_COLOR} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="text-[15px] font-semibold text-white">vs {run.opponent.name}</span>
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
          <h2 id="your-runs" className="border-b border-line px-4 py-3.5 text-[16px] font-semibold text-white md:px-5">Your runs</h2>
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
            <ul>{sorted.map((r) => <RunRow key={r.id} run={r} />)}</ul>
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
