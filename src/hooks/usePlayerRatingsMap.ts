import { useMemo } from "react";
import useFindRating from "./useFindRating";

/** Adds each roster player's 2K rating (or null) as `rating`. */
const usePlayerRatingsMap = <T extends { espnName: string }>(players: T[]) => {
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
