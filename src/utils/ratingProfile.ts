import Ratings from "../entities/Ratings";
import { GROUP_NAMES, RATING_GROUPS, groupAverage } from "./compare";

type RatingKey = (typeof RATING_GROUPS)[string][number][0];

export interface AttributeRank {
  key: RatingKey;
  label: string;
  group: string;
  value: number;
  /** Percentile among the peers, 0–100. */
  pct: number;
  median: number;
}

export interface GroupRank {
  name: string;
  value: number;
  pct: number;
  average: number;
}

export interface RatingProfile {
  /** Who the player is measured against: "PGs", "Cs", or "players". */
  peerLabel: string;
  /** "point guards", "centers", or "players". */
  peerName: string;
  peerCount: number;
  overall: GroupRank;
  groups: GroupRank[];
  attributes: AttributeRank[];
  byKey: Map<string, AttributeRank>;
  strengths: AttributeRank[];
  weaknesses: AttributeRank[];
}

const PEER_NAMES: Record<string, [string, string]> = {
  PG: ["PGs", "point guards"],
  SG: ["SGs", "shooting guards"],
  SF: ["SFs", "small forwards"],
  PF: ["PFs", "power forwards"],
  C: ["Cs", "centers"],
  G: ["guards", "guards"],
  F: ["forwards", "forwards"],
};

/** Share of values below v (ties count half), as 0–100. */
export const percentile = (v: number, values: number[]) => {
  let below = 0;
  let equal = 0;
  for (const x of values) {
    if (x < v) below++;
    else if (x === v) equal++;
  }
  return values.length ? Math.round((100 * (below + equal / 2)) / values.length) : 0;
};

const median = (values: number[]) => {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
};

const mean = (values: number[]) => Math.round(values.reduce((a, b) => a + b, 0) / (values.length || 1));

const rank = (value: number, values: number[], name: string): GroupRank => ({
  name,
  value,
  pct: percentile(value, values),
  average: mean(values),
});

/**
 * How a player's 2K ratings compare with his peers (normally players at his
 * position): percentile for overall, each group and each attribute, and his
 * three strongest and weakest attributes by percentile.
 */
export const ratingProfile = (rating: Ratings, peers: Ratings[], pos: string | null): RatingProfile => {
  const [peerLabel, peerName] = pos ? PEER_NAMES[pos] ?? [`${pos}s`, `${pos}s`] : ["players", "players"];

  const attributes: AttributeRank[] = GROUP_NAMES.flatMap((group) =>
    RATING_GROUPS[group].map(([key, label]) => {
      const values = peers.map((p) => Number(p[key]) || 0);
      const value = Number(rating[key]) || 0;
      return { key, label, group, value, pct: percentile(value, values), median: median(values) };
    })
  );

  const byPct = [...attributes].sort((a, b) => b.pct - a.pct || b.value - a.value);
  const strengths = byPct.slice(0, 3);
  const weaknesses = [...attributes]
    .sort((a, b) => a.pct - b.pct || a.value - b.value)
    .filter((a) => !strengths.includes(a))
    .slice(0, 3);

  return {
    peerLabel,
    peerName,
    peerCount: peers.length,
    overall: rank(rating.overallAttribute, peers.map((p) => p.overallAttribute), "Overall"),
    groups: GROUP_NAMES.map((g) => rank(groupAverage(rating, g), peers.map((p) => groupAverage(p, g)), g)),
    attributes,
    byKey: new Map(attributes.map((a) => [a.key, a])),
    strengths,
    weaknesses,
  };
};
