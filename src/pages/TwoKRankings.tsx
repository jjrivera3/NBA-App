import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { RatingPill } from "../components/Home/TwoKLeaders";
import nbaTeams from "../data/nbateams";
import use2KBoard, { BoardPlayer, SORTS, sortBoard, tiedRanks } from "../hooks/use2KBoard";
import { ratingKey } from "../utils/ratingKey";
import { ratingTier } from "../utils/ratingTier";
import { teamLogo } from "../utils/teamLogo";
import usePageMeta from "../hooks/usePageMeta";
import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import { SearchIcon } from "@/components/ui/search-icon";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const PAGE = 25;
const TEAMS = [...nbaTeams].sort((a, b) => a.name.localeCompare(b.name));
const POSITIONS = ["All", "G", "F", "C"] as const;
type Pos = (typeof POSITIONS)[number];

/** "PG", "SG", "G" are guards; "SF", "PF", "F" forwards; "C" centers. */
const playsPos = (p: BoardPlayer, pos: Pos) => pos === "All" || (!!p.pos && p.pos.includes(pos));

const COLS = `44px minmax(0, 1fr) repeat(${SORTS.length}, 74px)`;
const rowBorder = "border-t border-[#2f3036]";
/** Chakra's keyboard focus ring on buttons. */
const focusRing = "outline-none focus-visible:shadow-[0_0_0_3px_rgba(66,153,225,0.6)]";

const PlayerName = ({ p, sub }: { p: BoardPlayer; sub?: string }) => (
  <div className="flex min-w-0 flex-1 items-center gap-2.5">
    <img src={teamLogo(p.team, 48)} alt="" className="size-[22px] flex-none object-contain" />
    <div className="flex min-w-0 flex-col md:flex-row md:items-baseline md:gap-2">
      <Link to={p.path} className="line-clamp-1 text-[15px] font-medium text-ellipsis hover:text-orange">
        {p.name}
      </Link>
      <p className="flex-none text-[12px] text-gray-500">{[p.team, p.pos, sub].filter(Boolean).join(" · ")}</p>
    </div>
  </div>
);

/**
 * Every current player's NBA 2K ratings, sortable by overall or any of the
 * radar's groups, with team and position filters. Sort and team live in the
 * URL (?sort=Defense&team=bos).
 */
const TwoKRankings = () => {
  usePageMeta("NBA 2K Rankings", "Every NBA player's NBA 2K ratings, ranked by overall or by shooting, inside scoring, playmaking, defense, athleticism and rebounding.");
  const board = use2KBoard();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState<Pos>("All");
  const [count, setCount] = useState(PAGE);

  const sort = SORTS.find((s) => s.key === params.get("sort")) ?? SORTS[0];
  const team = TEAMS.find((t) => t.info.abbrev.toLowerCase() === params.get("team")?.toLowerCase())?.info.abbrev ?? "";

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
    setCount(PAGE);
  };

  // Rank across the whole league, then filter, so a filtered list keeps NBA ranks.
  const ranked = useMemo(() => {
    const sorted = sortBoard(board, sort.key);
    const ranks = tiedRanks(sorted.map((p) => p.values[sort.key]));
    return sorted.map((p, i) => ({ p, rank: ranks[i] }));
  }, [board, sort.key]);

  const q = ratingKey(query);
  const rows = ranked.filter(({ p }) => (!team || p.team === team) && playsPos(p, pos) && (!q || ratingKey(p.name).includes(q)));
  const shown = rows.slice(0, count);
  const loading = board.length === 0;

  return (
    <div className="flex flex-col gap-3.5 md:gap-[4.5px]">
      <div>
        <h1 className="text-[22px] leading-[1.33] font-bold md:text-[30px] md:leading-[1.2]">NBA 2K rankings</h1>
        <p className="mt-1 text-[13px] text-gray-400 md:text-[15px]">
          <span className="hidden md:inline">
            Every current player's NBA 2K ratings, updated weekly. Group scores average the attributes in each group, as on a player's
            2K tab.
          </span>
          <span className="inline md:hidden">{loading ? "Loading…" : `${board.length} players · updated weekly`}</span>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 md:gap-3">
        <div className="relative isolate flex w-full md:w-[260px]">
          <div className="pointer-events-none absolute top-0 left-0 z-[2] flex h-full w-8 items-center justify-center">
            <SearchIcon className="size-[13px]" />
          </div>
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCount(PAGE);
            }}
            placeholder="Find a player"
            aria-label="Find a player"
            className="relative h-9 w-full min-w-0 appearance-none rounded-full border border-line-strong bg-inset ps-8 pe-3 text-[14px] leading-[1.5] transition-colors outline-none placeholder:text-white/24 hover:border-white/24 focus-visible:border-[#63b3ed] focus-visible:shadow-[0_0_0_1px_#63b3ed]"
          />
        </div>
        <Select
          aria-label="Team"
          value={team}
          onChange={(e) => setParam("team", e.target.value.toLowerCase())}
          className="h-9 flex-1 md:w-[200px] md:flex-none"
          selectClassName="rounded-full border-line-strong bg-inset text-[14px] leading-[normal] font-semibold [&>option]:bg-inset"
        >
          <option value="">All teams</option>
          {TEAMS.map((t) => (
            <option key={t.info.abbrev} value={t.info.abbrev}>
              {t.name}
            </option>
          ))}
        </Select>
        <div role="group" aria-label="Position" className="flex flex-none rounded-full border border-line-strong bg-inset p-[3px]">
          {POSITIONS.map((x) => (
            <button
              type="button"
              key={x}
              aria-pressed={pos === x}
              className={cn(
                "relative inline-flex h-7 min-w-6 items-center justify-center rounded-full text-[12px] leading-[1.2] font-semibold whitespace-nowrap transition-colors hover:text-white active:bg-white/24",
                focusRing,
                x === "All" ? "px-3" : "px-2.5",
                pos === x ? "bg-line text-white" : "bg-transparent text-gray-400",
              )}
              onClick={() => {
                setPos(x);
                setCount(PAGE);
              }}
            >
              {x}
            </button>
          ))}
        </div>
        <p className="ml-auto hidden text-[13px] text-gray-400 md:block">
          Sorted by{" "}
          <strong className="text-white">{sort.label}</strong>{" "}
          · click a column
        </p>
      </div>

      {/* Phones: sort chips */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:hidden">
        {SORTS.map((s) => {
          const on = s.key === sort.key;
          return (
            <button
              type="button"
              key={s.key}
              aria-pressed={on}
              className={cn(
                "relative inline-flex h-8 min-w-8 flex-none items-center justify-center rounded-full border px-3 text-[14px] leading-[1.2] font-semibold whitespace-nowrap transition-colors",
                focusRing,
                on ? "border-orange bg-orange text-[#111]" : "border-line-strong bg-card text-gray-300 hover:bg-raised-2",
              )}
              onClick={() => setParam("sort", s.key === "ovr" ? "" : s.key)}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      <div className={cn(panel, "px-3.5 py-0.5 md:px-[5.5px] md:py-1.5")}>
        {/* Desktop column headers */}
        <div className="hidden items-end border-b border-line-strong py-2.5 md:grid" style={{ gridTemplateColumns: COLS }}>
          <p className="text-[12px] font-bold text-gray-400">#</p>
          <p className="text-[12px] font-bold tracking-[0.04em] text-gray-400">PLAYER</p>
          {SORTS.map((s) => {
            const on = s.key === sort.key;
            return (
              <button
                type="button"
                key={s.key}
                title={s.label}
                aria-pressed={on}
                onClick={() => setParam("sort", s.key === "ovr" ? "" : s.key)}
                className={cn(
                  "mx-2 border-b-2 pb-1.5 text-[12px] font-bold tracking-[0.04em]",
                  on ? "border-orange text-orange" : "border-transparent text-gray-400 hover:text-white",
                )}
              >
                {s.short}
                {on ? " ▾" : ""}
              </button>
            );
          })}
        </div>

        {loading ? (
          Array.from({ length: 10 }, (_, i) => <Skeleton key={i} colors={["#2a2b31", "#33343a"]} className="my-2.5 h-7 rounded-[2px]" />)
        ) : shown.length === 0 ? (
          <p className="py-5 text-[14px] text-gray-400">No players match.</p>
        ) : (
          shown.map(({ p, rank }, i) => (
            <div key={p.key} className={i ? rowBorder : undefined}>
              {/* Desktop */}
              <div className="hidden items-center py-1.5 md:grid" style={{ gridTemplateColumns: COLS }}>
                <p className="text-[13px] text-gray-400">{rank}</p>
                <PlayerName p={p} />
                {SORTS.map((s) => {
                  const v = p.values[s.key];
                  const [ink, bg] = ratingTier(v);
                  const on = s.key === sort.key;
                  return (
                    <div key={s.key} className="text-center">
                      <span
                        className={cn("inline-block min-w-[34px] rounded-[6px] px-1 py-[3px] text-[14px]", on ? "font-bold" : "font-medium")}
                        style={{ color: ink, background: on ? bg : "transparent" }}
                      >
                        {v}
                      </span>
                    </div>
                  );
                })}
              </div>
              {/* Phone */}
              <div className="flex items-center gap-2.5 py-2.5 md:hidden">
                <p className="w-[22px] flex-none text-right text-[13px] text-gray-400">{rank}</p>
                <PlayerName p={p} sub={sort.key === "ovr" ? undefined : `OVR ${p.values.ovr}`} />
                <RatingPill value={p.values[sort.key]} />
              </div>
            </div>
          ))
        )}

        {!loading && rows.length > 0 && (
          <div className={cn(rowBorder, "flex items-center justify-between py-3 text-[13px] text-gray-400")}>
            <p>
              Showing {shown.length} of {rows.length} players
            </p>
            {count < rows.length && (
              <button
                type="button"
                className={cn(
                  "relative inline-flex min-w-10 items-center justify-center rounded-md align-baseline text-[13px] leading-[normal] font-semibold whitespace-nowrap text-orange hover:underline",
                  focusRing,
                )}
                onClick={() => setCount((c) => c + PAGE)}
              >
                Show {Math.min(PAGE, rows.length - count)} more
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TwoKRankings;
