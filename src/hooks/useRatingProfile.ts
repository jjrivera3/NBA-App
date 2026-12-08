import { useMemo } from "react";
import Ratings from "../entities/Ratings";
import TeamStore from "../entities/TeamStore";
import { ratingKey } from "../utils/ratingKey";
import { ratingProfile } from "../utils/ratingProfile";
import useRatings from "./useRatings";
import useTeamInfo from "./useTeamInfo";

/** Fewer peers than this and percentiles mean little; compare with everyone. */
const MIN_PEERS = 20;

/**
 * The player's 2K ratings ranked against players at his position. Positions
 * come from the league's rosters (the same cached request the player search
 * uses); without a position, or before rosters load, he is ranked against
 * every rated player.
 */
const useRatingProfile = (rating: Ratings | null, pos?: string) => {
  const ratings = useRatings();
  const { data } = useTeamInfo();

  const positions = useMemo(() => {
    const map = new Map<string, string>();
    if (!Array.isArray(data?.body)) return map;
    for (const team of data.body as TeamStore[]) {
      for (const p of Object.values(team.Roster ?? {})) {
        if (!p.pos) continue;
        map.set(ratingKey(p.espnName), p.pos);
        if (p.longName) map.set(ratingKey(p.longName), p.pos);
      }
    }
    return map;
  }, [data]);

  return useMemo(() => {
    if (!rating || !ratings.length) return null;
    const peers = pos ? ratings.filter((r) => positions.get(ratingKey(r.name)) === pos) : [];
    return peers.length >= MIN_PEERS ? ratingProfile(rating, peers, pos ?? null) : ratingProfile(rating, ratings, null);
  }, [rating, ratings, positions, pos]);
};

export default useRatingProfile;
