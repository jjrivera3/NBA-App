/** One player's NBA 2K profile, from /api/player2k. */
export interface Badge2K {
  name: string;
  category: string; // Finishing, Shooting, Playmaking, Defense, Physical
  tier: string; // Bronze, Silver, Gold, Hall of Fame, Legend
  description: string;
  imageUrl: string;
}

export default interface Player2K {
  slug: string;
  archetype: string | null;
  wingspan: string | null;
  overall: number;
  /** Newest 2K edition first. */
  ratingHistory: { gameVersion: string; overall: number; delta: number | null }[];
  /** This season's updates, oldest first. */
  seasonMovement: { label: string; overall: number }[];
  badgeCounts: Record<"legendary" | "hallOfFame" | "gold" | "silver" | "bronze", number>;
  badges: Badge2K[];
}
