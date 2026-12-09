import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Player from "../../entities/Player";
import { parseInjury } from "../../utils/injury";
import { formatExp, formatHeight, headshot, playerAvatar, playerPath } from "../../utils/players";
import { cn } from "@/lib/utils";
import { Img } from "../ui/img";
import { panel } from "../ui/panel";
import RatingPill from "./RatingPill";

type SortKey = "2k" | "pts" | "min" | "name";

const SORTS: { key: SortKey; label: string; mobile: boolean }[] = [
  { key: "2k", label: "2K", mobile: true },
  { key: "pts", label: "PTS", mobile: true },
  { key: "min", label: "MIN", mobile: false },
  { key: "name", label: "Name", mobile: true },
];

const num = (v?: string) => (v === undefined || v === "" ? NaN : Number(v));
const fmt = (v?: string) => (Number.isNaN(num(v)) ? "—" : num(v).toFixed(1));
const lastName = (p: Player) => p.espnName?.split(" ").slice(1).join(" ") || p.espnName || "";

const sorters: Record<SortKey, (a: Player, b: Player) => number> = {
  "2k": (a, b) => (b.rating?.overallAttribute || 0) - (a.rating?.overallAttribute || 0),
  pts: (a, b) => (num(b.stats?.pts) || -1) - (num(a.stats?.pts) || -1),
  min: (a, b) => (num(b.stats?.mins) || -1) - (num(a.stats?.mins) || -1),
  name: (a, b) => lastName(a).localeCompare(lastName(b)),
};

// "Brandin Podziemski" → "B. Podziemski" so phone rows don't truncate.
const compactName = (name = "") => {
  const [first, ...rest] = name.split(" ");
  return name.length > 14 && rest.length ? `${first[0]}. ${rest.join(" ")}` : name;
};

const COLS = "grid-cols-[minmax(240px,1fr)_64px_48px_56px_56px_56px_56px]";

const OutTag = ({ label }: { label: string }) => (
  <span
    className={cn(
      "flex-none rounded-[4px] px-1.5 py-px text-[10px] font-bold tracking-[0.04em]",
      label === "OUT" ? "bg-[rgba(229,62,62,0.18)] text-[#feb2b2]" : "bg-[rgba(237,137,54,0.18)] text-[#fbd38d]",
    )}
  >
    {label}
  </span>
);

const Headshot = ({ player, className }: { player: Player; className: string }) => (
  <div className={cn("flex-none overflow-hidden rounded-lg bg-line", className)}>
    <Img src={headshot(player)} fallback={playerAvatar} className="size-full object-cover object-top" />
  </div>
);

const SortPills = ({ sort, setSort }: { sort: SortKey; setSort: (s: SortKey) => void }) => (
  <div className="flex items-center gap-1 rounded-lg bg-inset p-[3px]" role="group" aria-label="Sort roster">
    {SORTS.map((s) => (
      <button
        type="button"
        key={s.key}
        onClick={() => setSort(s.key)}
        aria-pressed={sort === s.key}
        className={cn(
          "rounded-md px-2.5 py-1 text-[13px] font-semibold hover:text-white",
          s.mobile ? "block" : "hidden md:block",
          sort === s.key ? "bg-line text-white" : "text-gray-400",
        )}
      >
        {s.label}
      </button>
    ))}
  </div>
);

/** The team's roster as a sortable table (desktop) or compact list (phone). */
const RosterTable = ({ players, isLoading }: { players: Player[]; isLoading?: boolean }) => {
  const [sort, setSort] = useState<SortKey>("2k");
  const sorted = useMemo(() => [...players].sort(sorters[sort]), [players, sort]);

  return (
    <div className={cn(panel, "overflow-hidden")}>
      <div className="flex items-center justify-between border-b border-line px-4 py-3.5 md:px-5">
        <p className="text-[17px] font-bold">
          Roster
          {!isLoading && <span className="text-[14px] font-medium text-gray-400"> · {players.length} players</span>}
        </p>
        <SortPills sort={sort} setSort={setSort} />
      </div>

      {/* Desktop header */}
      <div className={cn("hidden border-b border-line px-5 py-2 text-[12px] font-bold tracking-[0.05em] text-gray-400 uppercase md:grid", COLS)}>
        <p>Player</p>
        {["2K", "GP", "MIN", "PTS", "REB", "AST"].map((h) => (
          <p key={h} className={cn("text-center", h === sortLabel(sort) && "text-orange")}>
            {h}
          </p>
        ))}
      </div>

      {isLoading
        ? Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 border-b border-[#2c2d33] px-4 py-2.5 md:px-5">
              <div className="h-[38px] w-[52px] rounded-lg bg-line" />
              <div className="h-3 w-40 rounded-[4px] bg-line" />
            </div>
          ))
        : sorted.map((player) => {
            const injury = parseInjury(player.injury);
            const out = injury?.status === "out";
            const s = player.stats;
            const meta = [player.jerseyNum ? `#${player.jerseyNum}` : "", player.pos, formatHeight(player.height), formatExp(player.exp)]
              .filter(Boolean)
              .join(" · ");
            return (
              <Link
                to={playerPath(player)}
                key={player.playerID}
                className="block border-b border-[#2c2d33] last-of-type:border-b-0 hover:bg-[#2c2d33]"
              >
                {/* Desktop row */}
                <div className={cn("hidden items-center px-5 py-2 md:grid", COLS)}>
                  <div className="flex min-w-0 items-center gap-3">
                    <Headshot player={player} className="h-[38px] w-[52px]" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="line-clamp-1 text-ellipsis text-[15px] font-semibold">{player.espnName}</p>
                        {injury && <OutTag label={injury.label} />}
                      </div>
                      <p className="line-clamp-1 text-ellipsis text-[13px] text-gray-400">{meta}</p>
                    </div>
                  </div>
                  <div className="text-center">
                    <RatingPill rating={player.rating?.overallAttribute} />
                  </div>
                  {[s?.gamesPlayed ?? "", s?.mins, s?.pts, s?.reb, s?.ast].map((v, i) => (
                    <p
                      key={i}
                      className={cn(
                        "text-center text-[14px]",
                        i === 2 ? "font-bold" : "font-medium",
                        out ? "text-gray-500" : i === 2 ? "text-white" : "text-gray-200",
                      )}
                    >
                      {i === 0 ? v || "—" : fmt(v)}
                    </p>
                  ))}
                </div>

                {/* Phone row */}
                <div className="flex items-center gap-2.5 px-3.5 py-2.5 md:hidden">
                  <Headshot player={player} className="h-[34px] w-11" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-ellipsis text-[14px] font-semibold">{compactName(player.espnName)}</p>
                    <div className="flex items-center gap-1.5 text-[12px] text-gray-400">
                      <RatingPill rating={player.rating?.overallAttribute} small />
                      <p>{[player.pos, player.jerseyNum ? `#${player.jerseyNum}` : ""].filter(Boolean).join(" · ")}</p>
                      {injury && <OutTag label={injury.label} />}
                    </div>
                  </div>
                  {[
                    ["PTS", s?.pts],
                    ["REB", s?.reb],
                    ["AST", s?.ast],
                  ].map(([label, v]) => (
                    <div key={label} className="w-[34px] flex-none text-center">
                      <p className={cn("text-[14px]", label === "PTS" ? "font-bold" : "font-medium", out ? "text-gray-500" : "text-white")}>{fmt(v)}</p>
                      <p className="text-[10px] font-semibold text-gray-500">{label}</p>
                    </div>
                  ))}
                </div>
              </Link>
            );
          })}
    </div>
  );
};

function sortLabel(s: SortKey) {
  return s === "2k" ? "2K" : s === "pts" ? "PTS" : s === "min" ? "MIN" : "";
}

export default RosterTable;
