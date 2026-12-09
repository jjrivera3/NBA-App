import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Img } from "@/components/ui/img";
import { panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import use2KBoard, { BoardPlayer, sortBoard, tiedRanks } from "../../hooks/use2KBoard";
import { headshot, playerAvatar } from "../../utils/players";
import { ratingTier } from "../../utils/ratingTier";
import { teamLogo } from "../../utils/teamLogo";
import { MoreToggle, StatTabs } from "./StatTabs";

const CATEGORIES = [
  { key: "ovr", title: "Overall", unit: "OVR" },
  { key: "tpt", title: "Three-point", unit: "3PT" },
  { key: "Defense", title: "Defense", unit: "DEF" },
] as const;

type CatKey = (typeof CATEGORIES)[number]["key"];

export const RatingPill = ({ value, size = "md" }: { value: number; size?: "sm" | "md" }) => {
  const [ink, bg] = ratingTier(value);
  return (
    <span
      className={cn(
        "flex-none rounded-[7px] px-1.5 text-center font-bold",
        size === "md" ? "min-w-10 py-0.5 text-[16px]" : "min-w-[34px] py-px text-[14px]",
      )}
      style={{ color: ink, background: bg }}
    >
      {value}
    </span>
  );
};

const LeaderRows = ({ players, cat, count }: { players: BoardPlayer[]; cat: CatKey; count: number }) => {
  const shown = players.slice(0, count);
  const ranks = tiedRanks(shown.map((p) => p.values[cat]));
  return (
    <ol className="m-0 list-none p-0">
      {shown.map((p, i) => (
        <li key={p.key} className={cn(i > 0 && "border-t border-line")}>
          <Link to={p.path} className="flex items-center gap-3 py-2.5 hover:text-orange">
            <span className="w-4 flex-none text-right text-[13px] text-gray-400">{ranks[i]}</span>
            <Img
              src={headshot(p)}
              fallback={playerAvatar}
              className="h-[35px] w-12 flex-none rounded-md bg-inset object-cover object-top"
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="line-clamp-1 text-[15px] font-medium">{p.name}</span>
              <span className="flex items-center gap-1.5 text-[12px] text-gray-400">
                <img src={teamLogo(p.team, 48)} alt="" className="size-4 object-contain" />
                {p.team}
              </span>
            </span>
            <RatingPill value={p.values[cat]} />
          </Link>
        </li>
      ))}
    </ol>
  );
};

/** Home page: the best NBA 2K ratings, overall, from three and on defense. */
const TwoKLeaders = () => {
  const board = use2KBoard();
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<CatKey>("ovr");

  const lists = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c.key, sortBoard(board, c.key).slice(0, 10)])) as Record<CatKey, BoardPlayer[]>,
    [board],
  );
  const loading = board.length === 0;

  return (
    <section aria-labelledby="leaders-2k-heading">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="leaders-2k-heading" className="text-[20px] font-bold md:text-[22px]">
          2K leaders
        </h2>
        <StatTabs options={CATEGORIES} value={tab} onChange={setTab} label="Rating" className="md:hidden" />
        <div className="hidden items-center gap-5 md:flex">
          <p className="text-[13px] text-gray-400">NBA 2K ratings · updated weekly</p>
          <Link to="/2k-rankings" className="text-[14px] font-semibold text-orange hover:underline">
            All 2K rankings →
          </Link>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {CATEGORIES.map((c) => (
          <div key={c.key} className={cn(panel, "p-4 md:p-5", c.key !== tab && "hidden md:block")}>
            <div className="mb-1 flex items-baseline justify-between">
              <h3 className="text-[16px] font-bold">{c.title}</h3>
              <p className="text-[13px] font-bold text-gray-400">{c.unit}</p>
            </div>
            {loading ? (
              Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="my-2.5 h-[35px]" />)
            ) : (
              <LeaderRows players={lists[c.key]} cat={c.key} count={expanded ? 10 : 5} />
            )}
            <MoreToggle expanded={expanded} onToggle={() => setExpanded((v) => !v)} />
          </div>
        ))}
      </div>
      <Link
        to="/2k-rankings"
        className={cn(panel, "mt-3.5 block py-2.5 text-center text-[14px] font-semibold text-orange md:hidden")}
      >
        All 2K rankings →
      </Link>
    </section>
  );
};

export default TwoKLeaders;
