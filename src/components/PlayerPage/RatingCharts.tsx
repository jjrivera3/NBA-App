import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import Player2K from "../../entities/Player2K";
import { RatingProfile } from "../../utils/ratingProfile";
import { ordinal } from "../../utils/teams";
import { ORANGE } from "../Home/panel";
import RatingRadar from "../RatingRadar";
import { GREEN, RED } from "./playerData";

const BLUE = "#6ea8ff";

/** Bar color for a percentile. */
const pctColor = (p: number) => (p >= 80 ? "#68d391" : p >= 50 ? "#4fd1c5" : p >= 25 ? "#ecc94b" : "#fc8181");
const changeColor = (d: number | null) => (d ? (d > 0 ? GREEN : RED) : undefined);

export const Card = ({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) => (
  <section className={cn(panel, "min-w-0 px-3.5 py-3.5 md:px-[18px] md:py-4")}>
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-[16px] leading-[1.33] font-bold md:text-[18px] md:leading-[1.2]">{title}</h2>
      {aside}
    </div>
    {children}
  </section>
);

const Legend = ({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) => (
  <div className="flex items-center gap-1.5">
    <div style={{ borderTop: `${dashed ? 2 : 3}px ${dashed ? "dashed" : "solid"} ${color}` }} className="w-3.5" />
    {label}
  </div>
);

/** His six category averages against the average player at his position. */
export const RadarCard = ({ profile, name }: { profile: RatingProfile; name: string }) => (
  <Card
    title="Category radar"
    aside={
      <div className="flex gap-3 text-[12px] text-gray-400">
        <Legend color={BLUE} label={name} />
        <Legend color={ORANGE} label={`${profile.peerLabel === "players" ? "League" : profile.peerLabel.replace(/s$/, "")} avg`} dashed />
      </div>
    }
  >
    <RatingRadar
      axes={profile.groups.map((g) => g.name)}
      showValues
      series={[
        { label: "avg", values: profile.groups.map((g) => g.average), color: ORANGE, dashed: true },
        { label: name, values: profile.groups.map((g) => g.value), color: BLUE },
      ]}
      readout={(i) => {
        const g = profile.groups[i];
        const diff = g.value - g.average;
        return (
          <>
            <strong className="text-orange">{g.name}</strong> {g.value} · avg {g.average}{" "}
            <strong style={{ color: diff >= 0 ? GREEN : RED }}>
              ({diff > 0 ? "+" : ""}
              {diff})
            </strong>{" "}
            · {ordinal(g.pct)} pctl
          </>
        );
      }}
    />
  </Card>
);

/** Percentile bars for overall and each category, with the median marked. */
export const PercentileCard = ({ profile }: { profile: RatingProfile }) => (
  <Card
    title={`Percentile vs ${profile.peerLabel}`}
    aside={
      <p className="text-[12px] whitespace-nowrap text-gray-400">
        {profile.peerCount} {profile.peerName}
      </p>
    }
  >
    <div className="mt-1 flex flex-col gap-3">
      {[profile.overall, ...profile.groups].map((g) => (
        <div key={g.name} className="grid grid-cols-[92px_1fr_30px] items-center gap-2.5 text-[13px]">
          <p className="text-gray-300">{g.name}</p>
          <div className="relative h-2 rounded bg-[#1f2025]">
            <div style={{ width: `${Math.max(g.pct, 2)}%`, background: pctColor(g.pct) }} className="h-full rounded" />
            <div className="absolute -top-[3px] left-1/2 h-3.5 w-0.5 bg-gray-500" />
          </div>
          <p style={{ color: pctColor(g.pct) }} className="text-right font-bold">
            {g.pct}
          </p>
        </div>
      ))}
    </div>
    <p className="mt-3.5 text-[12px] text-gray-500">
      <span className="mr-1.5 inline-block h-2.5 w-0.5 bg-gray-500 align-middle" />
      Median · 100 = best of the {profile.peerName}
    </p>
  </Card>
);

/** "NBA 2K27 Launch Rating" → "Launch", "Nov. 5, 2026" → "Nov 5". */
const updateLabel = (label: string) => (/launch/i.test(label) ? "Launch" : label.replace(/,?\s*\d{4}$/, "").replace(".", ""));

/** Every ratings update this season: a line, then the list. */
export const SeasonCard = ({ p2k }: { p2k: Player2K }) => {
  const moves = p2k.seasonMovement;
  const values = moves.map((m) => m.overall);
  const lo = Math.min(...values) - 1;
  const hi = Math.max(Math.max(...values) + 1, lo + 5);
  const x = (i: number) => 4 + (i * 92) / Math.max(moves.length - 1, 1); // % across
  const y = (v: number) => 88 - ((v - lo) / (hi - lo)) * 76; // % down
  const change = values[values.length - 1] - values[0];
  const edition = p2k.ratingHistory[0]?.gameVersion ?? "2K";

  return (
    <Card
      title={`${edition} season`}
      aside={
        <p style={{ color: changeColor(change) }} className="text-[13px] font-semibold text-gray-400">
          {change ? `${change > 0 ? "+" : ""}${change} since launch` : "No change since launch"}
        </p>
      }
    >
      <div className="relative mx-2 mt-5 h-[120px]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" className="absolute inset-0">
          <line x1="0" x2="100" y1="100" y2="100" stroke="#33343a" vectorEffect="non-scaling-stroke" />
          <polyline
            points={moves.map((m, i) => `${x(i)},${y(m.overall)}`).join(" ")}
            fill="none"
            stroke={BLUE}
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {moves.map((m, i) => {
          const last = i === moves.length - 1;
          return (
            <div key={m.label} style={{ left: `${x(i)}%`, top: `${y(m.overall)}%` }} className="absolute">
              <div className={cn("size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full", last ? "bg-orange" : "bg-white")} />
              <p className={cn("absolute bottom-2.5 left-0 -translate-x-1/2 text-[13px] font-bold", last ? "text-orange" : "text-white")}>
                {m.overall}
              </p>
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-gray-500">
        {moves.map((m) => (
          <p key={m.label}>{updateLabel(m.label)}</p>
        ))}
      </div>
      <div className="mt-4">
        {[...moves].reverse().map((m, i, list) => {
          const prev = list[i + 1];
          const d = prev ? m.overall - prev.overall : null;
          return (
            <div key={m.label} className="flex justify-between border-t border-[#303137] py-1.5 text-[13px]">
              <p className="text-gray-300">{updateLabel(m.label)}</p>
              <p>
                <strong>{m.overall}</strong>
                <span style={{ color: changeColor(d) }} className="ml-2 text-[12px] text-gray-500">
                  {d === null ? "launch rating" : d ? `${d > 0 ? "+" : ""}${d}` : "no change"}
                </span>
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
