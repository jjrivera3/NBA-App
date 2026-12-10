import { useState } from "react";
import { FaChevronDown } from "react-icons/fa";
import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import Player2K from "../../entities/Player2K";
import Ratings from "../../entities/Ratings";
import { RATING_GROUPS } from "../../utils/compare";
import { AttributeRank, RatingProfile } from "../../utils/ratingProfile";
import { ordinal } from "../../utils/teams";
import { badgeColor, badgeRank, BADGE_TIERS, GREEN, RED, ratingColor } from "./playerData";
import { Card, PercentileCard, RadarCard, SeasonCard } from "./RatingCharts";

interface Props {
  name: string;
  rating: Ratings;
  p2k?: Player2K;
  profile: RatingProfile;
}

const label = "text-[12px] font-bold tracking-[0.06em] uppercase";

/** Overall, then his three best attributes, each with its percentile. */
const Tiles = ({ profile }: { profile: RatingProfile }) => (
  <div className="grid grid-cols-2 gap-3 md:gap-3.5 lg:grid-cols-4">
    {[{ ...profile.overall, label: "Overall" }, ...profile.strengths.map((a) => ({ label: a.label, value: a.value, pct: a.pct }))].map((t) => (
      <div key={t.label} className={cn(panel, "px-3.5 py-3 md:px-[18px] md:py-3.5")}>
        <p style={{ color: ratingColor(t.value) }} className="text-[30px] leading-[1.1] font-light md:text-[40px]">
          {t.value}
        </p>
        <p className="mt-1.5 text-[14px] font-bold">{t.label}</p>
        <p className="text-[12px] text-gray-400">
          {ordinal(t.pct)} percentile among {profile.peerLabel}
        </p>
      </div>
    ))}
  </div>
);

const ScoutingList = ({ title, items, good, profile }: { title: string; items: AttributeRank[]; good: boolean; profile: RatingProfile }) => (
  <div>
    <p className={cn(label, "mb-1", good ? "text-[#68d391]" : "text-red-300")}>{title}</p>
    {items.map((a) => (
      <div key={a.key} className="flex items-baseline gap-2.5 border-t border-[#303137] py-1.5 text-[14px]">
        <span style={{ color: good ? GREEN : RED }} className="w-2.5 flex-none font-bold">
          {good ? "+" : "–"}
        </span>
        <p className="flex-1">
          <strong>
            {a.label} {a.value}
          </strong>{" "}
          <span className="text-gray-400">
            · {ordinal(a.pct)} percentile among {profile.peerLabel}
          </span>
        </p>
        <p className="hidden text-[12px] whitespace-nowrap text-gray-500 md:block">median {a.median}</p>
      </div>
    ))}
  </div>
);

/** Three strengths and three weaknesses, by percentile among his position. */
const ScoutingReport = ({ profile }: { profile: RatingProfile }) => (
  <Card
    title="Scouting report"
    aside={
      <p className="text-right text-[12px] text-gray-400">
        vs {profile.peerCount} {profile.peerName}
        {profile.peerLabel === "players" ? "" : " on NBA rosters"}
      </p>
    }
  >
    <div className="grid gap-3 md:grid-cols-2 md:gap-8">
      <ScoutingList title="Strengths" items={profile.strengths} good profile={profile} />
      <ScoutingList title="Weaknesses" items={profile.weaknesses} good={false} profile={profile} />
    </div>
  </Card>
);

// The order 2K lists badge categories in; any other category goes after these.
const BADGE_CATEGORIES = ["Shooting", "Finishing", "Playmaking", "Defense", "Physical"];
const categoryOrder = (c: string) => {
  const i = BADGE_CATEGORIES.indexOf(c);
  return i < 0 ? 99 : i;
};
/** Short names for the medal key ("HOF" fits where "Hall of Fame" doesn't). */
const tierShort = (tier: string) => (tier === "Hall of Fame" ? "HOF" : tier);

/** A badge's tier as a small medal in the tier's color. */
const Medal = ({ color }: { color: string }) => (
  <span aria-hidden="true" style={{ background: color, boxShadow: `0 0 0 3px ${color}33` }} className="size-2 flex-none rotate-45 rounded-[2px]" />
);

/**
 * Badges in a column per category, best tier first, each with a tier medal; the
 * tier counts across the top are the medals' key.
 */
const BadgeBoard = ({ p2k }: { p2k: Player2K }) => {
  const tiers = BADGE_TIERS.map(([tier, color]) => ({
    tier,
    color,
    count: p2k.badges.filter((b) => badgeRank(b.tier) === badgeRank(tier)).length,
  })).filter((t) => t.count);
  const byCategory = new Map<string, Player2K["badges"]>();
  for (const b of p2k.badges) byCategory.set(b.category, [...(byCategory.get(b.category) ?? []), b]);
  const groups = [...byCategory.entries()]
    .sort(([a], [b]) => categoryOrder(a) - categoryOrder(b) || a.localeCompare(b))
    .map(([category, badges]) => ({
      category,
      badges: badges.sort((a, b) => badgeRank(a.tier) - badgeRank(b.tier) || a.name.localeCompare(b.name)),
    }));

  const [open, setOpen] = useState(false);
  const key = (className: string) => (
    <span className={cn("flex flex-wrap gap-x-4 gap-y-1", className)}>
      {tiers.map((t) => (
        <span key={t.tier} className="flex items-center gap-2 text-[13px] text-gray-300">
          <Medal color={t.color} />
          <span>
            <span className="font-bold text-white">{t.count}</span> {tierShort(t.tier)}
          </span>
        </span>
      ))}
    </span>
  );

  return (
    // Collapsed by default: the summary (count and tiers) is what most people want; open it for the full list.
    <section className={cn(panel, "min-w-0 px-3.5 py-3 md:px-[18px] md:py-3.5")}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="badge-list"
        className="flex w-full flex-wrap items-center gap-x-4 gap-y-1.5 text-left"
      >
        <span className="text-[16px] leading-[1.33] font-bold md:text-[18px] md:leading-[1.2]">Badges · {p2k.badges.length}</span>
        {key("order-last basis-full sm:order-none sm:basis-auto sm:ml-auto")}
        <span className="ml-auto flex items-center gap-1 text-[13px] font-semibold text-orange sm:ml-0">
          {open ? "Hide" : "Show all"}
          <FaChevronDown className={cn("size-3 transition-transform", open && "rotate-180")} />
        </span>
      </button>
      {open && (
        <div id="badge-list" className="mt-3">
          {/* Cards stack like bricks (columns) so a short category doesn't leave a gap; one row of five when there's room. */}
          <div className={cn("gap-2.5 sm:columns-2 lg:columns-3 xl:grid xl:columns-auto", groups.length > 5 ? "xl:grid-cols-6" : "xl:grid-cols-5")}>
            {groups.map((g) => (
              <div key={g.category} className="mb-2.5 break-inside-avoid rounded-lg bg-[#1f2025] px-3.5 pt-3 pb-2 last:mb-0 xl:mb-0">
                <p className="flex items-baseline justify-between text-[12px] font-bold tracking-[0.06em] text-gray-400 uppercase">
                  {g.category} <span className="font-semibold text-gray-500">{g.badges.length}</span>
                </p>
                <ul className="mt-1.5 grid grid-cols-2 gap-x-3 sm:block">
                  {g.badges.map((b) => (
                    <li key={b.name}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button type="button" className="flex w-full cursor-default items-center gap-2.5 rounded-md py-[7px] text-left text-[13px] font-medium hover:text-white sm:text-[14px]">
                            <Medal color={badgeColor(b.tier)} />
                            <span className="min-w-0 flex-1 leading-tight sm:truncate">{b.name}</span>
                            <span className="sr-only">, {b.tier}</span>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <span className="font-bold">{b.tier}.</span> {b.description}
                        </TooltipContent>
                      </Tooltip>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

/** Every attribute by category, with the median at his position marked. */
const AttributeGroups = ({ rating, profile }: { rating: Ratings; profile: RatingProfile }) => (
  <div className="grid gap-3.5 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
    {profile.groups.map((g) => (
      <div key={g.name} className={cn(panel, "px-3.5 py-3 md:px-5 md:py-4")}>
        <div className="mb-1.5 flex items-baseline justify-between">
          <h3 className="text-[15px] leading-[1.33] font-bold md:text-[16px] md:leading-[1.2]">
            {g.name} <span className="text-[12px] font-medium text-gray-500">{ordinal(g.pct)} pctl</span>
          </h3>
          <p style={{ color: ratingColor(g.value) }} className="text-[18px] font-bold md:text-[20px]">
            {g.value}
          </p>
        </div>
        {RATING_GROUPS[g.name]
          .map(([k, name]) => ({ k, name, v: Number(rating[k]) || 0, median: profile.byKey.get(k)?.median }))
          .sort((a, b) => b.v - a.v)
          .map((r) => (
            <div key={r.k} className="grid grid-cols-[1fr_90px_28px] items-center gap-2.5 py-1 text-[13px]">
              <p className="text-gray-300">{r.name}</p>
              <div className="relative h-[5px] rounded-[3px] bg-[#1f2025]">
                <div style={{ width: `${r.v}%`, background: ratingColor(r.v) }} className="h-full rounded-[3px]" />
                {r.median !== undefined && <div style={{ left: `${r.median}%` }} className="absolute -top-[3px] h-[11px] w-0.5 bg-gray-500" />}
              </div>
              <p className="text-right font-bold">{r.v}</p>
            </div>
          ))}
      </div>
    ))}
  </div>
);

/** Overall rating in every 2K edition. */
const RatingHistory = ({ p2k }: { p2k: Player2K }) => {
  const history = [...p2k.ratingHistory].reverse();
  const peak = Math.max(...history.map((h) => h.overall));
  const low = Math.min(...history.map((h) => h.overall));
  return (
    <Card
      title="Rating history"
      aside={
        <p className="text-[13px] text-gray-400">
          {history.length} editions · peak {peak}
        </p>
      }
    >
      <div className="overflow-x-auto">
        <div style={{ minWidth: `${history.length * 30}px` }} className="mt-1 flex h-[150px] items-end gap-1.5 md:gap-2">
          {history.map((h) => (
            <div key={h.gameVersion} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <p className={cn("text-[12px] font-bold", h.overall === peak ? "text-orange" : "text-white")}>{h.overall}</p>
              <div
                style={{ height: `${18 + ((h.overall - low) / Math.max(peak - low, 1)) * 62}%` }}
                className={cn("w-full rounded-t", h.overall === peak ? "bg-orange" : "bg-[#6ea8ff]")}
              />
              <p className="text-[11px] whitespace-nowrap text-gray-400">{h.gameVersion}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

/** The 2K ratings tab: how he ranks at his position, his season, badges and every attribute. */
const RatingsTab = ({ name, rating, p2k, profile }: Props) => {
  const season = p2k && p2k.seasonMovement.length > 1;
  return (
    <div className="flex flex-col gap-3.5 md:gap-5">
      <Tiles profile={profile} />
      <ScoutingReport profile={profile} />
      <div className={cn("grid gap-3.5 md:grid-cols-2 md:gap-5", season && "lg:grid-cols-[1.15fr_1fr_1fr]")}>
        <RadarCard profile={profile} name={name} />
        <PercentileCard profile={profile} />
        {season && <SeasonCard p2k={p2k} />}
      </div>
      <AttributeGroups rating={rating} profile={profile} />
      {p2k && p2k.ratingHistory.length > 1 && <RatingHistory p2k={p2k} />}
      {p2k && p2k.badges.length > 0 && <BadgeBoard p2k={p2k} />}
    </div>
  );
};

export default RatingsTab;
