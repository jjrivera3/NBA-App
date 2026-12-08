/** Headshot from ESPN for an athlete id, or "" without one. */
export const espnHeadshot = (id?: string, w = 110, h = 80) =>
  id ? `https://a.espncdn.com/combiner/i?img=/i/headshots/nba/players/full/${id}.png&w=${w}&h=${h}` : "";

const LIVE = ["STATUS_IN_PROGRESS", "STATUS_HALFTIME", "STATUS_END_PERIOD"];

export type GamePhase = "live" | "upcoming" | "final" | "other";

/** ESPN status → our phase. "other" covers postponed / canceled. */
export const gamePhase = (status: { name?: string; state?: string }): GamePhase =>
  LIVE.includes(status.name ?? "") || status.state === "in"
    ? "live"
    : status.name === "STATUS_FINAL" || status.state === "post"
      ? "final"
      : status.name === "STATUS_SCHEDULED" || status.state === "pre"
        ? "upcoming"
        : "other";

const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });
/** Tip-off in the viewer's time zone: "7:00 PM EST". */
export const tipOff = (iso?: string) => (iso ? timeFmt.format(new Date(iso)) : "");

/** "26.0 PPG, 7.1 RPG, 6.9 APG, 0.9 SPG" → "26.0 PPG · 7.1 RPG · 6.9 APG" */
export const shortStatLine = (s = "") => s.split(", ").slice(0, 3).join(" · ");
