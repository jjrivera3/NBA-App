// The scoreboard as ESPN sends it is ~220 KB a day, and the live server pushes
// it to every open page about every 15 seconds during games. Much of it is
// never shown: ESPN page links, per-team stat blocks, the league calendar.
// This drops those parts (and only those). The site's pages read nothing that
// is removed here.

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const list = (v: unknown): Obj[] => (Array.isArray(v) ? v.filter(isObj) : []);

/** A copy of `o` without `keys`. */
const omit = (o: Obj, ...keys: string[]): Obj => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));

const slimLeader = (l: Obj): Obj => (isObj(l.athlete) ? { ...l, athlete: omit(l.athlete, "links") } : l);

const slimCompetitor = (c: Obj): Obj => ({
  ...omit(c, "statistics", "uid"),
  ...(isObj(c.team) ? { team: omit(c.team, "links", "uid") } : {}),
  ...(Array.isArray(c.leaders) ? { leaders: list(c.leaders).map((cat) => ({ ...cat, leaders: list(cat.leaders).map(slimLeader) })) } : {}),
});

const slimCompetition = (c: Obj): Obj => ({
  ...omit(c, "situation", "uid"),
  competitors: list(c.competitors).map(slimCompetitor),
});

/** A copy of a day's scoreboard without the fields no page uses. */
export function slimScoreboard(raw: unknown): unknown {
  if (!isObj(raw) || !Array.isArray(raw.events)) return raw;
  return {
    ...omit(raw, "leagues"),
    events: list(raw.events).map((e) => ({ ...omit(e, "links", "uid", "season"), competitions: list(e.competitions).map(slimCompetition) })),
  };
}
