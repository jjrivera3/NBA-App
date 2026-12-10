/** One side of a betting market: the current ("close") and opening numbers. */
export interface OddsSide {
  close?: { odds?: string; line?: string };
  open?: { odds?: string; line?: string };
}

export interface GameOdds {
  details?: string;
  overUnder?: number | string;
  provider?: { name: string; displayName?: string };
  moneyline?: { home?: OddsSide; away?: OddsSide };
  pointSpread?: { home?: OddsSide; away?: OddsSide };
  total?: { over?: OddsSide; under?: OddsSide };
}

export interface GameTickets {
  summary?: string;
  numberAvailable?: number;
  links: { href: string }[];
}

export interface GameVenue {
  fullName: string;
  address: { city: string; state: string };
}

/** One team in a game, as ESPN's scoreboard describes it. */
export type Competitor = GameEvent["competitions"][number]["competitors"][number];

/** A team plus its stat leaders (what the Top Performers panel shows). */
export type TeamWithLeaders = Partial<Competitor["team"]> & { leaders?: Competitor["leaders"] };

export default interface GameEvent {
  id: string;
  date: string;
  selectedDate: string;
  competitions: {
    odds?: GameOdds[];
    tickets?: GameTickets[];
    venue: GameVenue;
    id: string;
    competitors: {
      homeAway: string;
      team: {
        displayName: string;
        color: string;
        logo: string;
        abbreviation: string;
      };
      score: string;
      records?: { name: string; abbreviation: string; type: string; summary: string }[];
      linescores?: { value: number }[];
      leaders?: {
        name: string;
        leaders: {
          displayValue: string;
          athlete: {
            headshot: string;
            shortName: string;
            position: {
              abbreviation: string;
            };
          };
        }[];
      }[];
    }[];
    status: {
      type: {
        detail: string;
        name: string;
        shortDetail: string;
      };
    };
  }[];
}
