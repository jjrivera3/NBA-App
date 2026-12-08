import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Ratings from "../entities/Ratings";

const NO_RATINGS: Ratings[] = [];

/**
 * NBA 2K ratings for every current player, served by /api/ratings (which
 * fetches them from nba2kapi.com, server-side). Loaded once and shared by every
 * component; an empty array until it arrives (or if it fails).
 */
const useRatings = (): Ratings[] => {
  const { data } = useQuery({
    queryKey: ["ratings"],
    queryFn: () => axios.get<Ratings[]>("/api/ratings").then((res) => res.data),
    staleTime: 60 * 60 * 1000, // ratings change weekly; refresh at most hourly
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    retry: 2,
  });
  return data ?? NO_RATINGS;
};

export default useRatings;
