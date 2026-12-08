import Ratings from "../entities/Ratings";
import useRatings from "./useRatings";

// All NBA 2K ratings (loaded from /api/ratings).
export const usePlayerRating = (): Ratings[] => useRatings();

export default usePlayerRating;
