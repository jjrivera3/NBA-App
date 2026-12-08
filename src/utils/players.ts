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

export const headshot = (p: { espnID?: string }) =>
  p.espnID ? `https://a.espncdn.com/i/headshots/nba/players/full/${p.espnID}.png` : playerAvatar;

export { playerAvatar };

/** "6-2" → 6'2" */
export const formatHeight = (h?: string) => (h && /^\d+-\d+$/.test(h) ? h.replace("-", "'") + '"' : h ?? "");

/** tank01 exp: "R" or a number of seasons. */
export const formatExp = (exp?: string) =>
  !exp ? "" : exp === "R" || exp === "0" ? "Rookie" : `${exp} yr${exp === "1" ? "" : "s"}`;
