import { useEffect, useState } from "react";
import { MdOpenInNew } from "react-icons/md";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import usePlayerGameLog, { PlayerGame } from "../hooks/usePlayerGameLog";
import { fromTank01Abv } from "../utils/teams";
import { primaryBtn } from "./style";
import { PoolPlayer } from "./usePlayerPool";
import { Headshot, InjuryTag, OvrChip } from "./ui";

/** Wide screens get a panel from the right; phones a sheet from the bottom. */
function useWide() {
  const query = "(min-width: 860px)";
  const [wide, setWide] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setWide(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return wide;
}

const one = (v: number) => v.toFixed(1);

/** "20261207_GS@NO" from GS's side → { date: "Dec 7", opp: "@ NOP" }. */
function gameInfo(g: PlayerGame) {
  const [d, matchup = ""] = g.gameID.split("_");
  const [away, home] = matchup.split("@");
  const date = new Date(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}T12:00`);
  const atHome = g.team === home;
  return {
    date: date.toLocaleDateString([], { month: "short", day: "numeric" }),
    opp: `${atHome ? "vs" : "@"} ${fromTank01Abv(atHome ? away : home)}`,
  };
}

function LastFive({ playerID }: { playerID?: string }) {
  const { data: games, isLoading, isError } = usePlayerGameLog(playerID);
  const played = (games ?? []).filter((g) => Number(g.mins) > 0).slice(0, 5);
  if (isLoading) return <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} light className="h-7" />)}</div>;
  if (isError || !played.length) return <p className="text-[13px] text-gray-400">{isError ? "Couldn't load his recent games." : "No games yet this season."}</p>;
  const cols = ["MIN", "PTS", "REB", "AST", "3PM", "FG"];
  return (
    <table className="w-full text-[13px]">
      <thead>
        <tr className="text-[11px] tracking-[0.05em] text-gray-400">
          <th className="pb-1.5 text-left font-bold">GAME</th>
          {cols.map((c) => <th key={c} className="pb-1.5 text-right font-bold">{c}</th>)}
        </tr>
      </thead>
      <tbody>
        {played.map((g) => {
          const { date, opp } = gameInfo(g);
          return (
            <tr key={g.gameID} className="border-t border-line">
              <td className="py-1.5 whitespace-nowrap text-gray-300">{date} <span className="text-gray-400">{opp}</span></td>
              {[Math.round(Number(g.mins)), g.pts, g.reb, g.ast, g.tptfgm ?? "0", `${g.fgm}-${g.fga}`].map((v, i) => (
                <td key={i} className={cn("py-1.5 text-right font-light", i === 1 ? "text-white" : "text-gray-200")}>{v}</td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** "Dec 16" from tank01's "20261216". */
const returnDate = (d: string) => new Date(`${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}T12:00:00`).toLocaleDateString([], { month: "short", day: "numeric" });

const sectionTitle = "mb-2.5 text-[11px] font-bold tracking-[0.06em] text-gray-400 uppercase";

/** A player's numbers, to help pick: season averages in the categories, last 5 games, 2K ratings. */
export default function PlayerSheet({
  player,
  onClose,
  picked,
  blocker,
  reason,
  onToggle,
}: {
  player: PoolPlayer | null;
  onClose: () => void;
  picked: boolean;
  blocker: string | null;
  /** Why he can't be added, in numbers (the cap). */
  reason?: string | null;
  onToggle: () => void;
}) {
  const wide = useWide();
  // Keep showing the last player while the sheet slides out.
  const [shown, setShown] = useState(player);
  useEffect(() => {
    if (player) setShown(player);
  }, [player]);
  const p = player ?? shown;

  return (
    <Sheet open={!!player} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side={wide ? "right" : "bottom"}
        className={cn("bg-card", wide ? "max-w-[420px] border-l border-line" : "max-h-[88dvh] rounded-t-2xl border-t border-line")}
      >
        {p && (
          <>
            <div className="flex-1 overflow-y-auto px-5 pt-5 pb-4">
              <div className="flex items-center gap-3.5 pr-8">
                <Headshot p={p} className="h-[58px] w-20 rounded-lg" />
                <div className="min-w-0">
                  <SheetTitle className="truncate text-[19px] leading-tight">{p.name}</SheetTitle>
                  <SheetDescription className="mt-0.5 text-[13px]">{p.team} · {p.pos ?? "—"} · {p.game ? p.game.label : "No game"}</SheetDescription>
                </div>
                <OvrChip ovr={p.ovr} className="ml-auto text-[15px] leading-7" />
              </div>

              {p.injury && (
                <div className={cn("mt-4 rounded-lg px-3 py-2.5 text-[13px]", p.injury.out ? "bg-[rgba(229,62,62,0.12)]" : "bg-[rgba(236,201,75,0.1)]")}>
                  <p className="flex items-center gap-2 font-semibold text-white">
                    <InjuryTag injury={p.injury} />
                    {p.injury.returns ? `Expected back ${returnDate(p.injury.returns)}` : p.injury.out ? "Out" : "Game-time decision"}
                  </p>
                  {p.injury.note && <p className="mt-1 text-gray-300">{p.injury.note}</p>}
                </div>
              )}

              <section className="mt-5">
                <h3 className={sectionTitle}>Season averages{p.avg && ` · ${p.avg.gp} games · ${one(p.avg.min)} min`}</h3>
                {p.avg ? (
                  <div className="grid grid-cols-4 gap-2">
                    {(
                      [["PTS", p.avg.pts], ["REB", p.avg.reb], ["AST", p.avg.ast], ["3PM", p.avg.fg3m], ["STL", p.avg.stl], ["BLK", p.avg.blk], ["FG%", p.avg.fgPct], ["TOV", p.avg.tov]] as const
                    ).map(([label, v]) => (
                      <div key={label} className="rounded-lg bg-raised px-2 py-2 text-center">
                        <p className="text-[20px] leading-none font-light text-white">{one(v)}</p>
                        <p className="mt-1 text-[10px] font-bold tracking-[0.06em] text-gray-400">{label}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-gray-400">He hasn't played this season.</p>
                )}
              </section>

              <section className="mt-5">
                <h3 className={sectionTitle}>Last 5 games</h3>
                <LastFive playerID={p.playerID} />
              </section>

              <section className="mt-5">
                <h3 className={sectionTitle}>2K ratings</h3>
                <div className="grid grid-cols-3 gap-2">
                  {p.ratings.map((r) => (
                    <div key={r.short} title={r.label} className="flex items-center justify-between rounded-lg bg-raised px-2.5 py-1.5">
                      <span className="text-[11px] font-bold tracking-[0.05em] text-gray-400">{r.short}</span>
                      <span className="text-[14px] font-light text-white">{r.value}</span>
                    </div>
                  ))}
                </div>
              </section>

              <a href={p.path} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-1 text-[13px] font-medium text-orange hover:underline">
                Full player page <MdOpenInNew className="size-3.5" />
              </a>
            </div>

            <div className="border-t border-line p-4 pb-[max(16px,env(safe-area-inset-bottom))]">
              {!picked && blocker && reason && <p className="mb-3 text-[13px] text-gray-300">{reason}</p>}
              <button
                type="button"
                onClick={() => (onToggle(), onClose())}
                disabled={!picked && !!blocker}
                className={cn(primaryBtn, "h-11 w-full", picked && "border border-orange/60 bg-transparent text-orange hover:bg-orange/10")}
              >
                {picked ? "Remove from your five" : blocker === "No room left" ? "Can't add: not enough cap left" : blocker === "Out" ? "Can't add: listed as out" : blocker ? `Can't add: ${blocker.toLowerCase()}` : `Add to your five · ${p.ovr}`}
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
