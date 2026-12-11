// Run It: the shapes the pages use, as the server's /api/runs sends them
// (server/src/runs/runs.service.ts runView). Version 1 is 1 night, category
// scoring, a 400/430/460 2K cap and G/F/C/FLEX/FLEX slots.

export type Position = "G" | "F" | "C";
export type SlotKey = Position | "FLEX";
export type RunStatus = "open" | "live" | "final" | "expired" | "canceled";
export type RunLength = "1 night" | "3 days" | "5 days";
export type RunScoring = "Categories" | "One category" | "Fantasy points";

/** A player as Run It needs him: identity, 2K overall, positions. */
export interface RunPlayer {
  key: string; // stable id (the 2K ratings slug)
  name: string;
  team: string; // our abbreviation ("GSW")
  espnID?: string;
  pos?: string; // roster position ("PG", "SF"…)
  eligible: Position[];
  ovr: number;
}

export interface LineupSpot {
  slot: SlotKey;
  player: RunPlayer;
}

/** A stat line for scoring: counting stats plus shooting. */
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

/** One player's line in a run, with his game's state ("Q3 4:12", "Final"). */
export interface GameScore {
  us: number;
  them: number;
  /** The other team's abbreviation. */
  opp: string;
  home: boolean;
}

export interface PlayerLine {
  key: string;
  line: StatLine;
  status: string;
  /** His team's game score, from his side, once it has tipped off. */
  score?: GameScore;
  /** On the floor right now. */
  onCourt?: boolean;
}

/** Set at lock-in; settles a run that's level after categories and points. */
export interface Tiebreak {
  /** Their guess at their own five's total points tonight. */
  guess: number;
  lockedAt: string; // ISO
}

export interface RunSide {
  name: string; // "You", or their nickname, else their username
  /** Their username, when `name` is a nickname. */
  handle?: string;
  imageUrl?: string | null;
  favoriteTeam?: string | null;
  /** Their five is in (it may still be hidden). */
  built?: boolean;
  lineup: LineupSpot[] | null; // null: not built yet, or hidden until lock
  lines?: PlayerLine[];
  tiebreak?: Tiebreak;
}

export interface Run {
  id: string;
  status: RunStatus;
  length: RunLength;
  scoring: RunScoring;
  /** The 2K cap both fives were built under (400, 430 or 460). Older runs: 430. */
  cap?: number;
  /** The night the run is played (YYYY-MM-DD, Eastern). */
  date: string;
  /** First tip-off: lineups lock here. */
  lockAt: string; // ISO
  /** Did the signed-in user start this run (true) or get challenged (false)? */
  youStarted: boolean;
  /**
   * Who's looking: one of the two players, someone with the link to an open run
   * ("invited", signed in or not), or anyone else ("spectator": names only).
   */
  viewer?: "challenger" | "opponent" | "invited" | "spectator";
  /** For a spectator: the two usernames. */
  players?: (string | null)[];
  you: RunSide;
  opponent: RunSide;
  message?: string;
  /** Head-to-head record from your side ("7–3"), finished runs. */
  record?: string;
  /** A finished run's winner and what settled it, from the server. */
  result?: { leader: "you" | "opp"; decidedBy: string | null };
}
