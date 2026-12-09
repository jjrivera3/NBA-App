import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import Player2K from "../../entities/Player2K";
import Ratings from "../../entities/Ratings";
import { RATING_GROUPS } from "../../utils/compare";
import { AttributeRank, RatingProfile } from "../../utils/ratingProfile";
import { ordinal } from "../../utils/teams";
import { badgeRank, BADGE_TIERS, GREEN, RED, ratingColor } from "./playerData";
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

/** Badges in one row per tier, best tier first. */
const BadgeTiers = ({ p2k }: { p2k: Player2K }) => {
  const tiers = BADGE_TIERS.map(([tier, color]) => ({
    tier,
    color,
    badges: p2k.badges.filter((b) => badgeRank(b.tier) === badgeRank(tier)).sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((t) => t.badges.length);

  return (
    <Card title={`Badges · ${p2k.badges.length}`}>
      <div className="flex flex-col gap-3">
        {tiers.map((t) => (
          <div key={t.tier} className="flex flex-col items-start gap-3 md:flex-row">
            <p
              style={{ color: t.color, background: `${t.color}2e` }}
              className={cn(label, "flex-none rounded-full px-3 py-1.5 text-center whitespace-nowrap md:w-[150px]")}
            >
              {t.tier} · {t.badges.length}
            </p>
            <div className="flex flex-1 flex-wrap gap-1.5">
              {t.badges.map((b) => (
                <Tooltip key={b.name}>
                  <TooltipTrigger asChild>
                    <span
                      tabIndex={0}
                      style={{ borderLeftColor: t.color }}
                      className="rounded-lg border border-l-[3px] border-line bg-[#1f2025] px-2.5 py-1 text-[13px] font-semibold"
                    >
                      {b.name} <span className="text-[12px] font-normal text-gray-500">{b.category}</span>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{b.description}</TooltipContent>
                </Tooltip>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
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
      {p2k && p2k.badges.length > 0 && <BadgeTiers p2k={p2k} />}
      <AttributeGroups rating={rating} profile={profile} />
      {p2k && p2k.ratingHistory.length > 1 && <RatingHistory p2k={p2k} />}
    </div>
  );
};

export default RatingsTab;
