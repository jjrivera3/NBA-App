// Game analytics from the RapidAPI "v2" game endpoints
// (/v2/games/{id}/winprobability, /shotchart, /flow).

export interface V2Response<T> {
  data: T;
  meta: { cacheTtlSeconds: number; count?: number };
}

export interface WinProbabilityPoint {
  playId: string;
  homeWinPercentage: number; // 0-1
  tiePercentage: number;
  period: number;
  clock: string; // "12:00" or "45.3"
  homeScore: number;
  awayScore: number;
  text: string;
}

export interface WinProbability {
  timeline: WinProbabilityPoint[];
  biggestSwings: (WinProbabilityPoint & { delta: number })[];
}

export interface Shot {
  playId: string;
  period: number;
  clock: string;
  teamId: string;
  playerId: string;
  type: string;
  text: string;
  made: boolean;
  points: number;
  pointsAttempted: number;
  /** Half-court feet: x 0-50 sideline to sideline, y from the baseline; basket at (25.25, 0.75). */
  x: number;
  y: number;
  distanceFt: number;
  zone: string;
}

export interface ZoneSplit {
  made: number;
  attempts: number;
  pct: number;
}

export interface ShotChartData {
  shots: Shot[];
  zonesByTeam: Record<string, Record<string, ZoneSplit>>;
}

export interface FlowTeam {
  id: string;
  abbreviation: string;
  name: string;
  shortName: string;
  color: string;
  alternateColor: string;
  logo: string;
}

export interface GameFlowData {
  home: FlowTeam;
  away: FlowTeam;
  leadChanges: number;
  timesTied: number;
  largestLead: { home: number; away: number };
  timeLeadingSeconds: { home: number; away: number; tied: number };
  scoringRuns: {
    team: "home" | "away";
    teamAbbreviation: string;
    points: number;
    start: { period: number; clock: string };
    end: { period: number; clock: string };
  }[];
  quarterScores: { homeAway: "home" | "away"; team: string; linescores: number[] }[];
}
