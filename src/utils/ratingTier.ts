/** 2K rating tier colors for the dark theme: [text, tinted background]. */
export const ratingTier = (r: number): [string, string] =>
  r >= 90 ? ["#9ae6b4", "rgba(72,187,120,0.16)"]
  : r >= 80 ? ["#81e6d9", "rgba(56,178,172,0.16)"]
  : r >= 70 ? ["#faf089", "rgba(236,201,75,0.14)"]
  : r >= 60 ? ["#fbd38d", "rgba(237,137,54,0.16)"]
  : ["#feb2b2", "rgba(229,62,62,0.16)"];
