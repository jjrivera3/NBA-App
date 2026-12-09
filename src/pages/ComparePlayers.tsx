import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CompareSwitch from "../components/Compare/CompareSwitch";
import MatchupHeader from "../components/Compare/MatchupHeader";
import RadarCard from "../components/Compare/RadarCard";
import RatingsCard from "../components/Compare/RatingsCard";
import SeasonAverages from "../components/Compare/SeasonAverages";
import { pillButton, swapButton, viewTab } from "../components/Compare/buttons";
import { panel } from "../components/ui/panel";
import { cn } from "@/lib/utils";
import Player from "../entities/Player";
import useFindRating from "../hooks/useFindRating";
import usePlayerSearch from "../hooks/usePlayerSearch";
import { ratingKey } from "../utils/ratingKey";
import { seasonLabel } from "../utils/season";
import usePageMeta from "../hooks/usePageMeta";

const POPULAR: [string, string][] = [
  ["Stephen Curry", "Luka Doncic"],
  ["Nikola Jokic", "Victor Wembanyama"],
  ["Shai Gilgeous-Alexander", "Anthony Edwards"],
  ["Giannis Antetokounmpo", "Jayson Tatum"],
];

/**
 * Compare two players: season averages and NBA 2K ratings side by side.
 * The players live in the URL (?p1=&p2= tank01 player ids) so a comparison
 * can be shared or bookmarked.
 */
const ComparePlayers = () => {
  usePageMeta("Compare Players", "Compare two NBA players side by side: season averages, shooting and NBA 2K ratings.");
  const { players: roster } = usePlayerSearch();
  const findRating = useFindRating();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<"stats" | "ratings">("stats");

  // Every rostered player, with their 2K rating attached.
  const players = useMemo(() => roster.map((p) => ({ ...p, rating: findRating(p.espnName) ?? findRating(p.longName) })), [roster, findRating]);
  const byId = useMemo(() => new Map(players.map((p) => [p.playerID, p])), [players]);
  const byName = useMemo(() => new Map(players.map((p) => [ratingKey(p.espnName), p])), [players]);

  const left = byId.get(params.get("p1") ?? "") ?? null;
  const right = byId.get(params.get("p2") ?? "") ?? null;

  const setPair = (a: Player | null, b: Player | null) => {
    const next = new URLSearchParams();
    if (a) next.set("p1", a.playerID);
    if (b) next.set("p2", b.playerID);
    setParams(next, { replace: true });
  };

  const popular = POPULAR.flatMap(([a, b]) => {
    const pa = byName.get(ratingKey(a)),
      pb = byName.get(ratingKey(b));
    return pa && pb ? [[pa, pb] as [Player, Player]] : [];
  });

  const both = left && right;

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[22px] leading-[1.33] font-bold md:text-[30px] md:leading-[1.2]">Compare players</h1>
          <p className="mt-1 hidden text-[15px] text-gray-400 md:block">{seasonLabel(undefined, true)} season averages and NBA 2K ratings, side by side.</p>
        </div>
        <div className="flex items-center gap-3">
          <CompareSwitch active="players" />
          {(left || right) && (
            <button type="button" onClick={() => setPair(right, left)} className={swapButton}>
              ⇄ Swap <span className="ml-1 hidden md:inline">sides</span>
            </button>
          )}
        </div>
      </div>

      <MatchupHeader left={left} right={right} players={players} onPick={(side, p) => (side === 0 ? setPair(p, right) : setPair(left, p))} />

      {!both ? (
        <div className={cn(panel, "px-4 py-5 md:px-6")}>
          <p className="text-[15px] text-gray-300">Pick two players to see their season averages and 2K ratings side by side.</p>
          {popular.length > 0 && (
            <>
              <p className="mt-4 mb-2.5 text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase">
                Popular matchups
              </p>
              <div className="flex flex-wrap gap-2.5">
                {popular.map(([a, b]) => (
                  <button type="button" key={a.playerID + b.playerID} onClick={() => setPair(a, b)} className={cn(pillButton, "text-gray-100")}>
                    {a.espnName.split(" ").slice(-1)[0]} vs {b.espnName.split(" ").slice(-1)[0]}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <>
          {/* Phones: one section at a time */}
          <nav aria-label="Compare view" className="flex items-center gap-6 border-b border-line md:hidden">
            {(
              [
                ["stats", "Season stats"],
                ["ratings", "2K ratings"],
              ] as const
            ).map(([k, label]) => (
              <button type="button" key={k} onClick={() => setView(k)} aria-pressed={view === k} className={viewTab(view === k)}>
                {label}
              </button>
            ))}
          </nav>

          <div className={cn("grid-cols-1 gap-6 md:grid lg:grid-cols-[1fr_420px]", view === "stats" ? "grid" : "hidden")}>
            <SeasonAverages left={left} right={right} />
            <div className="hidden lg:block">
              <RadarCard left={left} right={right} />
            </div>
          </div>
          <div className={cn("md:block", view === "ratings" ? "block" : "hidden")}>
            <RatingsCard left={left} right={right} />
          </div>
        </>
      )}
    </div>
  );
};

export default ComparePlayers;
