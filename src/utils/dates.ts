// The few date helpers the scores and box score pages need (local time).

export const addDays = (d: Date, n: number) => {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
};

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const pad = (n: number) => String(n).padStart(2, "0");

/** The scoreboard URL's date: "12-08-26". */
export const toUrlDate = (d: Date) => `${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getFullYear() % 100)}`;

/** "12-08-26" → that local date, or null if it isn't one. */
export const fromUrlDate = (s: string) => {
  const m = /^(\d{2})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(2000 + Number(m[3]), Number(m[1]) - 1, Number(m[2]));
  return d.getMonth() === Number(m[1]) - 1 && d.getDate() === Number(m[2]) ? d : null;
};

const fmt = (opts: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat("en-US", opts);
  return (d: Date) => f.format(d);
};

/** "Tue" */
export const weekdayShort = fmt({ weekday: "short" });
/** "Dec 8" */
export const monthDay = fmt({ month: "short", day: "numeric" });
/** "Tue, Dec 8" */
export const shortDate = fmt({ weekday: "short", month: "short", day: "numeric" });
/** "Tuesday, December 8" */
export const longDate = fmt({ weekday: "long", month: "long", day: "numeric" });
