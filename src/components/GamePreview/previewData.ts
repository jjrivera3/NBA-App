import { useQuery } from "@tanstack/react-query";
import GameData from "../../entities/GameData";
import { GameOdds } from "../../entities/GameEvent";
import APIClient from "../../services/nba-api-client";

export interface PreviewLeader {
  stat: "PTS" | "REB" | "AST";
  value: number;
  display: string;
  name: string;
  short: string;
  espnID: string;
}

export interface PreviewTeam {
  abv: string; // ESPN's ("SA")
  name: string; // "Spurs"
  fullName: string; // "San Antonio Spurs"
  leaders: PreviewLeader[];
}

export interface Preview {
  state: "pre" | "in" | "post";
  date: Date;
  venue?: string;
  away: PreviewTeam;
  home: PreviewTeam;
}

interface Summary {
  header?: {
    competitions?: {
      date: string;
      status: { type: { state: Preview["state"] } };
      competitors?: { homeAway: "home" | "away"; team: { abbreviation: string; name: string; displayName: string } }[];
    }[];
  };
  gameInfo?: { venue?: { fullName?: string; address?: { city?: string } } };
  leaders?: {
    team: { abbreviation: string };
    leaders?: {
      name: string;
      leaders?: { value: number; displayValue: string; athlete: { id: string; displayName: string; shortName: string } }[];
    }[];
  }[];
}

const STATS: [string, PreviewLeader["stat"]][] = [
  ["pointsPerGame", "PTS"],
  ["reboundsPerGame", "REB"],
  ["assistsPerGame", "AST"],
];

/** The game's teams, start time and each team's season leaders, from ESPN's summary. */
export const usePreview = (gameId: string) =>
  useQuery({
    queryKey: ["gamePreview", gameId],
    staleTime: 5 * 60 * 1000,
    retry: 1,
    queryFn: async (): Promise<Preview | null> => {
      const s = await new APIClient("/nbasummary").getAll<Summary>({ params: { id: gameId } });
      const c = s.header?.competitions?.[0];
      const side = (where: "home" | "away"): PreviewTeam | null => {
        const t = c?.competitors?.find((x) => x.homeAway === where)?.team;
        if (!t) return null;
        const board = s.leaders?.find((l) => l.team.abbreviation === t.abbreviation)?.leaders ?? [];
        const leaders = STATS.flatMap(([key, stat]) => {
          const top = board.find((b) => b.name === key)?.leaders?.[0];
          return top
            ? [{ stat, value: top.value, display: top.displayValue, name: top.athlete.displayName, short: top.athlete.shortName, espnID: top.athlete.id }]
            : [];
        });
        return { abv: t.abbreviation, name: t.name, fullName: t.displayName, leaders };
      };
      const away = side("away"),
        home = side("home");
      if (!c || !away || !home) return null;
      const v = s.gameInfo?.venue;
      return {
        state: c.status.type.state,
        date: new Date(c.date),
        venue: v?.fullName ? `${v.fullName}${v.address?.city ? `, ${v.address.city}` : ""}` : undefined,
        away,
        home,
      };
    },
  });

/** ESPN's scoreboard day for a game: its date in New York. */
const etDay = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(d).split("-");

/** The game's betting lines, from that day's scoreboard (the summary has none). */
export const useOdds = (gameId: string, date?: Date) =>
  useQuery({
    queryKey: ["gameOdds", gameId],
    enabled: !!date,
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<GameOdds | null> => {
      const [year, month, day] = etDay(date!);
      const board = await new APIClient("/nbascoreboard").getAll<GameData>({ params: { year, month, day, limit: "0" } }) // limit 0: every game, not the first few;
      const e = board.events?.find((x) => x.id === gameId);
      return e?.competitions?.[0]?.odds?.[0] ?? e?.odds?.[0] ?? null;
    },
  });

/** "-130" / "+110" as a win chance, before taking out the bookmaker's margin. */
const implied = (ml?: string) => {
  const n = Number(ml);
  if (!ml || !Number.isFinite(n) || n === 0) return null;
  return n < 0 ? -n / (-n + 100) : 100 / (n + 100);
};

/** Each side's win chance from the moneyline, scaled so the two add up to 100%. */
export const winChance = (odds?: GameOdds | null): [number, number] | null => {
  const a = implied(odds?.moneyline?.away?.close?.odds),
    h = implied(odds?.moneyline?.home?.close?.odds);
  if (a === null || h === null) return null;
  const away = Math.round((a / (a + h)) * 100);
  return [away, 100 - away];
};
