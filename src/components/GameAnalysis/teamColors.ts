import { getLuminance, lighten, parseToRgb } from "polished";
import { FlowTeam } from "../../entities/GameV2";

const hex = (c: string | undefined) => (c ? (c.startsWith("#") ? c : `#${c}`) : "#888888");

/** Readable on the app's dark background. */
const visible = (c: string) => {
  try {
    const l = getLuminance(c);
    return l < 0.06 ? lighten(0.25, c) : c;
  } catch {
    return "#888888";
  }
};

const distance = (a: string, b: string) => {
  try {
    const x = parseToRgb(a);
    const y = parseToRgb(b);
    return Math.hypot(x.red - y.red, x.green - y.green, x.blue - y.blue);
  } catch {
    return 999;
  }
};

/** Home and away colors that show up on a dark background and differ from each other. */
export const teamColors = (home: FlowTeam, away: FlowTeam) => {
  const homeColor = visible(hex(home.color));
  let awayColor = visible(hex(away.color));
  if (distance(homeColor, awayColor) < 90) awayColor = visible(hex(away.alternateColor));
  if (distance(homeColor, awayColor) < 90) awayColor = "#e8e8e8";
  return { home: homeColor, away: awayColor };
};

/** Seconds since tip-off for a period and game clock ("12:00", "45.3"). */
export const elapsedSeconds = (period: number, clock: string) => {
  const [m, s] = clock.includes(":") ? clock.split(":").map(Number) : [0, Number(clock)];
  const left = (m || 0) * 60 + (s || 0);
  return period <= 4
    ? (period - 1) * 720 + (720 - left)
    : 2880 + (period - 5) * 300 + (300 - left);
};

export const periodName = (period: number) =>
  period <= 4 ? `Q${period}` : period === 5 ? "OT" : `${period - 4}OT`;

export const panelProps = {
  background: "#2a2a2a",
  borderRadius: "md",
  boxShadow: "2xl",
  p: { base: 3, md: 5 },
  mt: 5,
};
