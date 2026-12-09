import { LineupSpot, PlayerLine, Position, RunPlayer, SlotKey, StatLine } from "./types";

/** The cap presets. The challenger picks one; Standard is the default. */
export const CAPS = [
  { value: 400, name: "Budget", blurb: "One star at most, then bargains" },
  { value: 430, name: "Standard", blurb: "The balanced game" },
  { value: 460, name: "Superteam", blurb: "Mostly stars, one tough call" },
] as const;
export const DEFAULT_CAP = 430;
export const capName = (cap: number) => CAPS.find((c) => c.value === cap)?.name ?? "Custom";
export const SLOTS: { key: SlotKey; label: string; empty: string }[] = [
  { key: "G", label: "G", empty: "Pick a guard" },
  { key: "F", label: "F", empty: "Pick a forward" },
  { key: "C", label: "C", empty: "Pick a center" },
  { key: "FLEX", label: "FLEX", empty: "Any position" },
  { key: "FLEX", label: "FLEX", empty: "Any position" },
];

/** Roster position → the slots he can fill. PG/SG guards, SF/PF forwards, C centers. */
export const eligibleFor = (pos?: string): Position[] => {
  const p = (pos ?? "").toUpperCase();
  const out = new Set<Position>();
  if (/G/.test(p)) out.add("G");
  if (/F/.test(p)) out.add("F");
  if (/C/.test(p)) out.add("C");
  return out.size ? [...out] : ["G", "F", "C"]; // unknown: any slot
};

const fits = (p: RunPlayer, slot: SlotKey) => slot === "FLEX" || p.eligible.includes(slot);

/**
 * Put each player in a slot he can play, G, F and C before the flex spots, moving
 * players around when that makes room. Returns one entry per slot (null = open),
 * or null when the players can't all fit.
 */
export function assignSlots(players: RunPlayer[]): (RunPlayer | null)[] | null {
  const out: (RunPlayer | null)[] = SLOTS.map(() => null);
  const go = (i: number): boolean => {
    if (i === players.length) return true;
    for (let k = 0; k < SLOTS.length; k++) {
      if (!out[k] && fits(players[i], SLOTS[k].key)) {
        out[k] = players[i];
        if (go(i + 1)) return true;
        out[k] = null;
      }
    }
    return false;
  };
  return players.length <= SLOTS.length && go(0) ? out : null;
}

export const capUsed = (players: RunPlayer[]) => players.reduce((n, p) => n + p.ovr, 0);

/**
 * Why a player can't be added right now, or null if he can. Besides the cap itself,
 * a pick has to leave enough room to fill the open spots with the cheapest
 * players (`cheapest`: the lowest overall in the pool), so you can't paint
 * yourself into a corner.
 */
export function addBlocker(picked: RunPlayer[], p: RunPlayer, cap: number, cheapest = 0): string | null {
  if (picked.some((x) => x.key === p.key)) return null;
  if (picked.length >= SLOTS.length) return "Five full";
  if (!assignSlots([...picked, p])) return `No ${p.eligible.join("/")} spot`;
  const over = capUsed(picked) + p.ovr - cap;
  if (over > 0) return `${over} over cap`;
  const short = over + cheapest * (SLOTS.length - picked.length - 1);
  if (short > 0) return "No room left";
  return null;
}

export const toLineup = (players: RunPlayer[]): LineupSpot[] =>
  (assignSlots(players) ?? []).flatMap((p, i) => (p ? [{ slot: SLOTS[i].key, player: p }] : []));

// ─── Scoring: 8 categories ──────────────────────────────

export interface Category {
  key: string;
  label: string;
  value: (t: StatLine) => number;
  lowerWins?: boolean;
  pct?: boolean;
}

export const CATEGORIES: Category[] = [
  { key: "pts", label: "PTS", value: (t) => t.pts },
  { key: "reb", label: "REB", value: (t) => t.reb },
  { key: "ast", label: "AST", value: (t) => t.ast },
  { key: "stl", label: "STL", value: (t) => t.stl },
  { key: "blk", label: "BLK", value: (t) => t.blk },
  { key: "fg3m", label: "3PM", value: (t) => t.fg3m },
  { key: "fgpct", label: "FG%", value: (t) => (t.fga ? (100 * t.fgm) / t.fga : 0), pct: true },
  { key: "tov", label: "TOV", value: (t) => t.tov, lowerWins: true },
];

const ZERO: StatLine = { pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, fg3m: 0, fgm: 0, fga: 0, tov: 0 };

export const totals = (lines: PlayerLine[]): StatLine =>
  lines.reduce((t, { line }) => {
    const next = { ...t };
    for (const k of Object.keys(ZERO) as (keyof StatLine)[]) next[k] += line[k];
    return next;
  }, ZERO);

export interface CategoryResult {
  label: string;
  you: number;
  opp: number;
  winner: "you" | "opp" | "tie";
  pct?: boolean;
  lowerWins?: boolean;
}

/** Each category's totals and who leads it, plus categories won (ties count ½). */
export function scoreRun(you: PlayerLine[], opp: PlayerLine[]) {
  const a = totals(you), b = totals(opp);
  const results: CategoryResult[] = CATEGORIES.map((c) => {
    const x = c.value(a), y = c.value(b);
    const better = c.lowerWins ? x < y : x > y;
    const worse = c.lowerWins ? x > y : x < y;
    return { label: c.label, you: x, opp: y, winner: better ? "you" : worse ? "opp" : "tie", pct: c.pct, lowerWins: c.lowerWins };
  });
  const won = (w: CategoryResult["winner"], side: "you" | "opp") => (w === side ? 1 : w === "tie" ? 0.5 : 0);
  const youWon = results.reduce((n, r) => n + won(r.winner, "you"), 0);
  const oppWon = results.reduce((n, r) => n + won(r.winner, "opp"), 0);
  // 4–4: total points break the tie.
  const leader = youWon !== oppWon ? (youWon > oppWon ? "you" : "opp") : a.pts === b.pts ? "tie" : a.pts > b.pts ? "you" : "opp";
  return { results, youWon, oppWon, leader: leader as "you" | "opp" | "tie" };
}

/** "53.1", "66" */
export const formatStat = (v: number, pct?: boolean) => (pct ? v.toFixed(1) : String(Math.round(v)));
