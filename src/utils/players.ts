import playerAvatar from "../assets/player_avatar.png";
import { teamPath } from "./teams";

interface PlayerLike {
  team: string;
  espnName: string;
  espnID?: string;
}

/** Player page URL, e.g. /gsw/stephen-curry (same scheme as the old player cards). */
export const playerPath = (p: PlayerLike) =>
  `${teamPath(p.team)}/${(p.espnName || "").toLowerCase().replace(/\s+/g, "-")}`;

/**
 * A player's ESPN headshot. The originals are 350x254 and ~200 kB, so lists get
 * ESPN's resized copy (160x116, ~20 kB, sharp up to 80px wide); only the big
 * headers (player page, compare) ask for "full".
 */
export const headshot = (p: { espnID?: string }, size: "sm" | "full" = "sm") =>
  !p.espnID
    ? playerAvatar
    : size === "full"
      ? `https://a.espncdn.com/i/headshots/nba/players/full/${p.espnID}.png`
      : `https://a.espncdn.com/combiner/i?img=/i/headshots/nba/players/full/${p.espnID}.png&w=160&h=116`;

export { playerAvatar };

/** "6-2" → 6'2" */
export const formatHeight = (h?: string) => (h && /^\d+-\d+$/.test(h) ? h.replace("-", "'") + '"' : h ?? "");

/** tank01 exp: "R" or a number of seasons. */
export const formatExp = (exp?: string) =>
  !exp ? "" : exp === "R" || exp === "0" ? "Rookie" : `${exp} yr${exp === "1" ? "" : "s"}`;
