// Sample runs for the preview, until the server's /api/runs exists. Everything here
// follows the shapes in types.ts, so the pages won't change when real data arrives.
import { DEFAULT_CAP, assignSlots, toLineup } from "./lineup";
import { PlayerLine, Run, RunPlayer, StatLine } from "./types";

/** Picks a valid five from the pool, preferring these names, under the cap. */
function sampleFive(pool: RunPlayer[], prefer: string[], cap = DEFAULT_CAP): RunPlayer[] {
  const picked: RunPlayer[] = [];
  const tryAdd = (p: RunPlayer) => {
    if (picked.length >= 5 || picked.some((x) => x.key === p.key)) return;
    const next = [...picked, p];
    const room = cap - next.reduce((n, x) => n + x.ovr, 0);
    // Leave room for the rest at roughly 72 OVR each.
    if (room < (5 - next.length) * 72 || !assignSlots(next)) return;
    picked.push(p);
  };
  for (const name of prefer) {
    const p = pool.find((x) => x.name === name);
    if (p) tryAdd(p);
  }
  for (const p of [...pool].reverse()) if (picked.length < 5) tryAdd(p); // fill with cheaper players
  return picked;
}

/** A believable stat line from a player's overall (deterministic, sample only). */
function sampleLine(p: RunPlayer, seed: number, done: number): StatLine {
  let h = seed;
  for (const ch of p.key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const r = () => ((h = (h * 1103515245 + 12345) >>> 0) % 1000) / 1000;
  const lvl = Math.max(0.3, (p.ovr - 62) / 30) * done;
  const fga = Math.round((8 + 12 * lvl) * (0.8 + 0.4 * r()));
  const fgm = Math.round(fga * (0.42 + 0.12 * r()));
  const fg3m = Math.round((p.eligible.includes("C") ? 0.5 : 2.2) * lvl * (0.5 + r()));
  return {
    pts: fgm * 2 + fg3m + Math.round(3 * lvl * r()),
    reb: Math.round((p.eligible.includes("C") ? 10 : 4) * lvl * (0.6 + 0.8 * r())),
    ast: Math.round((p.eligible.includes("G") ? 6 : 2.5) * lvl * (0.6 + 0.8 * r())),
    stl: Math.round(1.2 * lvl * r() * 1.6),
    blk: Math.round((p.eligible.includes("C") ? 2 : 0.5) * lvl * r() * 1.8),
    fg3m,
    fgm,
    fga,
    tov: Math.round(2.5 * lvl * r()),
  };
}

const lines = (five: RunPlayer[], seed: number, status: string, done: number): PlayerLine[] =>
  five.map((p) => ({ key: p.key, line: sampleLine(p, seed, done), status }));

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export function sampleRuns(pool: RunPlayer[]): Run[] {
  if (pool.length < 40) return [];
  const today = new Date();
  const tonight = new Date(today);
  tonight.setHours(19, 30, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const mine = sampleFive(pool, ["Victor Wembanyama", "Stephen Curry", "Brandin Podziemski", "Moses Moody", "Yves Missi"]);
  const mike = sampleFive(pool, ["Shai Gilgeous-Alexander", "Nikola Jokic", "Naz Reid", "Herbert Jones", "Gary Payton II"]);
  const chris = sampleFive(pool, ["Luka Doncic", "Anthony Edwards", "Jalen Duren", "Dyson Daniels", "Keegan Murray"], 460);
  const mineYesterday = sampleFive(pool, ["Giannis Antetokounmpo", "Tyrese Maxey", "Evan Mobley", "Derrick White", "Ausar Thompson"], 460);

  return [
    {
      id: "sample-live", status: "live", length: "1 night", scoring: "Categories", date: isoDate(today), lockAt: tonight.toISOString(),
      youStarted: true, record: "7–3",
      you: { name: "You", lineup: toLineup(mine), lines: lines(mine, 7, "Q3 · 4:12", 0.75) },
      opponent: { name: "Mike", lineup: toLineup(mike), lines: lines(mike, 11, "Q3 · 2:51", 0.72) },
    },
    {
      id: "sample-invite", status: "open", length: "1 night", scoring: "Categories", date: isoDate(today), lockAt: tonight.toISOString(),
      youStarted: false, record: "0–1", cap: 400, message: "Bring your best five.",
      you: { name: "You", lineup: null },
      opponent: { name: "Dre", lineup: null },
    },
    {
      id: "sample-waiting", status: "open", length: "1 night", scoring: "Categories", date: isoDate(today), lockAt: tonight.toISOString(),
      youStarted: true, record: "2–2",
      you: { name: "You", lineup: toLineup(mine) },
      opponent: { name: "Chris", lineup: null },
    },
    {
      id: "sample-final", status: "final", length: "1 night", scoring: "Categories", cap: 460, date: isoDate(yesterday), lockAt: yesterday.toISOString(),
      youStarted: true, record: "1–2",
      you: { name: "You", lineup: toLineup(mineYesterday), lines: lines(mineYesterday, 3, "Final", 1), tiebreak: { guess: 105, lockedAt: yesterday.toISOString() } },
      opponent: { name: "Chris", lineup: toLineup(chris), lines: lines(chris, 5, "Final", 1), tiebreak: { guess: 120, lockedAt: yesterday.toISOString() } },
    },
  ];
}
