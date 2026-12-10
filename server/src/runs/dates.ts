/** Today's date in US Eastern time, YYYY-MM-DD: the NBA's "night". */
export const easternDate = (d = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
