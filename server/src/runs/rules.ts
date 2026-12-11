// Run It's rules on the server: slots, the cap, and the 8-category scoring.
// The site has the same rules in src/runit/lineup.ts (what the pages show);
// keep the two in step. The server's copy is what counts.

export type Position = "G" | "F" | "C";
export type SlotKey = Position | "FLEX";

export interface RunPlayer {
  key: string; // the 2K ratings slug
  name: string;
  team: string; // ours ("GSW")
  espnID?: string;
  pos?: string;
  eligible: Position[];
  ovr: number;
}

export interface LineupSpot {
  slot: SlotKey;
  player: RunPlayer;
}

export interface StatLine {
  pts: number;
  reb: number;
  ast: number;
  stl: number;
  blk: number;
  fg3m: number;
  fgm: number;
  fga: number;
  tov: number;
}

export interface PlayerLine {
  key: string;
  line: StatLine;
  status: string; // "Q3 4:12", "Final", "7:30 PM", "No game"
  /** His team's game score, from his side, once it has tipped off. */
  score?: GameScore;
  /** On the floor right now (ESPN's box score marks five a side). */
  onCourt?: boolean;
}

export interface GameScore {
  us: number;
  them: number;
  /** The other team (our abbreviation). */
  opp: string;
  home: boolean;
}

export const CAPS = [400, 430, 460] as const;
export const SLOTS: SlotKey[] = ["G", "F", "C", "FLEX", "FLEX"];

/** Roster position -> the slots he can fill. PG/SG guards, SF/PF forwards, C centers. */
export const eligibleFor = (pos?: string): Position[] => {
  const p = (pos ?? "").toUpperCase();
  const out = new Set<Position>();
  if (/G/.test(p)) out.add("G");
  if (/F/.test(p)) out.add("F");
  if (/C/.test(p)) out.add("C");
  return out.size ? [...out] : ["G", "F", "C"];
};

const fits = (p: RunPlayer, slot: SlotKey) => slot === "FLEX" || p.eligible.includes(slot);

/** Each player in a slot he can play, or null when they can't all fit. */
export function assignSlots(players: RunPlayer[]): (RunPlayer | null)[] | null {
  const out: (RunPlayer | null)[] = SLOTS.map(() => null);
  const go = (i: number): boolean => {
    if (i === players.length) return true;
    for (let k = 0; k < SLOTS.length; k++) {
      if (!out[k] && fits(players[i], SLOTS[k])) {
        out[k] = players[i];
        if (go(i + 1)) return true;
        out[k] = null;
      }
    }
    return false;
  };
  return players.length <= SLOTS.length && go(0) ? out : null;
}

export const toLineup = (players: RunPlayer[]): LineupSpot[] | null => {
  const slots = assignSlots(players);
  return slots && slots.flatMap((p, i) => (p ? [{ slot: SLOTS[i], player: p }] : []));
};

export const ZERO: StatLine = { pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, fg3m: 0, fgm: 0, fga: 0, tov: 0 };

const CATEGORIES: { value: (t: StatLine) => number; lowerWins?: boolean }[] = [
  { value: (t) => t.pts },
  { value: (t) => t.reb },
  { value: (t) => t.ast },
  { value: (t) => t.stl },
  { value: (t) => t.blk },
  { value: (t) => t.fg3m },
  { value: (t) => (t.fga ? (100 * t.fgm) / t.fga : 0) },
  { value: (t) => t.tov, lowerWins: true },
];

export const totals = (lines: PlayerLine[]): StatLine =>
  lines.reduce((t, { line }) => {
    const next = { ...t };
    for (const k of Object.keys(ZERO) as (keyof StatLine)[]) next[k] += line[k];
    return next;
  }, ZERO);

export type DecidedBy = "categories" | "points" | "guess" | "first";

export interface Side {
  lines: PlayerLine[];
  guess: number;
  lockedAt: Date;
}

/**
 * Who won a finished run. Categories (a split one counts half each), then total
 * points, then the closer points call, then whoever locked in first. Never a tie.
 */
export function settle(a: Side, b: Side): { winner: "a" | "b"; decidedBy: DecidedBy } {
  const ta = totals(a.lines), tb = totals(b.lines);
  let wa = 0, wb = 0;
  for (const c of CATEGORIES) {
    const x = c.value(ta), y = c.value(tb);
    if (x === y) {
      wa += 0.5;
      wb += 0.5;
    } else if (c.lowerWins ? x < y : x > y) wa++;
    else wb++;
  }
  if (wa !== wb) return { winner: wa > wb ? "a" : "b", decidedBy: "categories" };
  if (ta.pts !== tb.pts) return { winner: ta.pts > tb.pts ? "a" : "b", decidedBy: "points" };
  const ma = Math.abs(a.guess - ta.pts), mb = Math.abs(b.guess - tb.pts);
  if (ma !== mb) return { winner: ma < mb ? "a" : "b", decidedBy: "guess" };
  return { winner: a.lockedAt <= b.lockedAt ? "a" : "b", decidedBy: "first" };
}
