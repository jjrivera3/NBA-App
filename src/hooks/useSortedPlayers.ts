import { useMemo } from "react";

interface Rated {
  rating?: { overallAttribute?: number } | null;
}

/** Players sorted by 2K overall rating, highest first (unrated last). */
const useSortedPlayers = <T extends Rated>(players: T[]) =>
  useMemo(
    () =>
      // Copy first: sort() mutates, and `players` is another hook's memoized value.
      [...players].sort(
        (a, b) => (b.rating?.overallAttribute || 0) - (a.rating?.overallAttribute || 0)
      ),
    [players]
  );

export default useSortedPlayers;
