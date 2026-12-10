import { useQuery } from "@tanstack/react-query";
import { getJSON } from "../services/http";
import Ratings from "../entities/Ratings";

const NO_RATINGS: Ratings[] = [];

/**
 * NBA 2K ratings for every current player, served by /api/ratings (which
 * fetches them from nba2kapi.com, server-side). Loaded once and shared by every
 * component; an empty array until it arrives (or if it fails).
 */
const ratingsQuery = {
  queryKey: ["ratings"],
  queryFn: () => getJSON<Ratings[]>("/api/ratings"),
  staleTime: 60 * 60 * 1000, // ratings change weekly; refresh at most hourly
  gcTime: Infinity,
  refetchOnWindowFocus: false,
  retry: 2,
};

const useRatings = (): Ratings[] => useQuery(ratingsQuery).data ?? NO_RATINGS;

/** True until the ratings have loaded the first time (shares useRatings' request). */
export const useRatingsLoading = () => useQuery(ratingsQuery).isLoading;

export default useRatings;
