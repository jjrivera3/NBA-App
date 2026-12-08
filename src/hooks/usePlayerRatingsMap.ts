import { useMemo } from "react";
import useFindRating from "./useFindRating";

/** Adds each roster player's 2K rating (or null) as `rating`. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const usePlayerRatingsMap = (players: any[]) => {
  const findRating = useFindRating();

  return useMemo(
    () =>
      players.map((player) => ({
        ...player,
        rating: findRating(player.espnName),
      })),
    [players, findRating]
  );
};

export default usePlayerRatingsMap;
