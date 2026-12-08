import { useMemo } from "react";
import nbaTeams from "../data/nbateams";
import Ratings from "../entities/Ratings";
import { GROUP_NAMES, groupAverage } from "../utils/compare";
import { playerPath } from "../utils/players";
import { ratingKey } from "../utils/ratingKey";
import { fromTank01Abv } from "../utils/teams";
import usePlayerSearch from "./usePlayerSearch";
import useRatings from "./useRatings";

/** One rated player, on his current team when we have him on a roster. */
export interface BoardPlayer {
  key: string;
  name: string;
  team: string; // ours ("GSW")
  espnID?: string;
  pos?: string;
  /** His player page, or his team's page when he isn't on one of our rosters. */
  path: string;
  rating: Ratings;
  /** ovr, then the radar's groups (Shooting…Rebounding), by SortKey. */
  values: Record<SortKey, number>;
}

/** "ovr", "tpt" (the three-point rating) or one of GROUP_NAMES. */
export type SortKey = string;

export const SORTS: { key: SortKey; short: string; label: string }[] = [
  { key: "ovr", short: "OVR", label: "Overall" },
  { key: "Shooting", short: "SHT", label: "Shooting" },
  { key: "Inside", short: "INS", label: "Inside" },
  { key: "Playmaking", short: "PLY", label: "Playmaking" },
  { key: "Defense", short: "DEF", label: "Defense" },
  { key: "Athleticism", short: "ATH", label: "Athleticism" },
  { key: "Rebounding", short: "REB", label: "Rebounding" },
];

const teamByName = new Map(nbaTeams.map((t) => [t.name, t.info.abbrev]));

/** Rank with ties: 98, 97, 97, 97, 95 → 1, 2, 2, 2, 5. */
export const tiedRanks = (values: number[]) => values.map((v) => values.indexOf(v) + 1);

/** Players sorted best-first on `key` (ties broken by overall, then name). */
export const sortBoard = (players: BoardPlayer[], key: SortKey) =>
  [...players].sort((a, b) => b.values[key] - a.values[key] || b.values.ovr - a.values.ovr || a.name.localeCompare(b.name));

/**
 * Every current player's NBA 2K ratings, joined to our rosters for his team,
 * headshot, position and page. Free agents are left out.
 */
const use2KBoard = () => {
  const ratings = useRatings();
  const { players } = usePlayerSearch();

  return useMemo<BoardPlayer[]>(() => {
    const roster = new Map(players.flatMap((p) => [[ratingKey(p.espnName), p] as const, [ratingKey(p.longName), p] as const]));
    const out: BoardPlayer[] = [];
    for (const r of ratings) {
      const p = roster.get(ratingKey(r.name));
      const team = p ? fromTank01Abv(p.team) : teamByName.get(r.team);
      if (!team) continue; // free agent
      const values = { ovr: r.overallAttribute, tpt: r.threePointShot } as Record<SortKey, number>;
      for (const g of GROUP_NAMES) values[g] = groupAverage(r, g);
      out.push({
        key: r.slug ?? r.name,
        name: p?.espnName ?? r.name,
        team,
        espnID: p?.espnID,
        pos: p?.pos,
        path: p ? playerPath(p) : `/${team.toLowerCase()}`,
        rating: r,
        values,
      });
    }
    return out;
  }, [ratings, players]);
};

export default use2KBoard;
