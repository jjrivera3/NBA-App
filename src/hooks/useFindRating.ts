import { useCallback, useMemo } from "react";
import Ratings from "../entities/Ratings";
import { ratingKey } from "../utils/ratingKey";
import useRatings from "./useRatings";

/**
 * Returns `findRating(name)`: the 2K rating for a player name in any format
 * (ESPN name, roster longName, URL slug), or null if there is none (or the
 * ratings haven't loaded yet; components re-render when they arrive).
 */
const useFindRating = () => {
  const ratings = useRatings();
  const byKey = useMemo(() => {
    const map = new Map<string, Ratings>();
    for (const r of ratings) map.set(ratingKey(r.name), r);
    return map;
  }, [ratings]);

  return useCallback(
    (name: string | undefined | null): Ratings | null =>
      byKey.get(ratingKey(name)) ?? null,
    [byKey]
  );
};

export default useFindRating;
