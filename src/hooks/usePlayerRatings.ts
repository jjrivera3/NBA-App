import useFindRating from "./useFindRating";

/** The 2K rating for one player (name in any format), or null. */
const usePlayerRatings = (normalizedPlayerName: string | null) => {
  const findRating = useFindRating();
  return normalizedPlayerName ? findRating(normalizedPlayerName) : null;
};

export default usePlayerRatings;
