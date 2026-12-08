import { useEffect, useState } from "react";
import useTodaysGame from "./useTodaysGame";
import useYesterdaysTodaysGame from "./useYesterdaysGame";
import GameData, { ScoreboardCompetitor } from "../entities/GameData";

const LIVE = ["STATUS_IN_PROGRESS", "STATUS_HALFTIME", "STATUS_END_PERIOD"];

const dateParams = (d: Date) => ({
  year: String(d.getFullYear()),
  month: String(d.getMonth() + 1).padStart(2, "0"),
  day: String(d.getDate()).padStart(2, "0"),
  limit: "0",
});

export interface HomeGameTeam {
  abv: string;
  name: string;
  record: string;
  score: string | null;
  lost: boolean;
}

export interface HomeGame {
  id: string;
  phase: "live" | "upcoming" | "final";
  day: "today" | "yesterday";
  start: Date;
  detail: string; // "Q3 5:12", "Final", "Final/OT"
  odds: string; // "BOS -5.5 · O/U 216.5" for games not started
  tv: string; // "Prime Video": the national broadcast, else the first local one
  away: HomeGameTeam;
  home: HomeGameTeam;
  competitors: ScoreboardCompetitor[];
}

type Event = GameData["events"][number];

const toGame = (event: Event, day: HomeGame["day"]): HomeGame | null => {
  const competition = event.competitions?.[0];
  if (!competition || event.status.type.name === "STATUS_CANCELED") return null;
  const name = event.status.type.name;
  const phase: HomeGame["phase"] = LIVE.includes(name)
    ? "live"
    : name === "STATUS_FINAL"
      ? "final"
      : "upcoming";

  const side = (homeAway: string): HomeGameTeam => {
    const c = competition.competitors.find((x) => x.homeAway === homeAway);
    const other = competition.competitors.find((x) => x.homeAway !== homeAway);
    const score = phase === "upcoming" ? null : c?.score ?? null;
    return {
      abv: c?.team.abbreviation ?? "",
      name: c?.team.shortDisplayName ?? c?.team.abbreviation ?? "",
      record: c?.records?.find((r) => r.type === "total" || r.name === "overall")?.summary ?? "",
      score,
      lost: phase === "final" && Number(c?.score) < Number(other?.score),
    };
  };

  const odds = competition.odds?.[0] ?? event.odds?.[0];
  const oddsText =
    phase === "upcoming" && odds
      ? [odds.details, odds.overUnder ? `O/U ${odds.overUnder}` : ""].filter(Boolean).join(" · ")
      : "";

  const casts = competition.broadcasts ?? [];
  const tv = (casts.find((b) => b.market === "national") ?? casts[0])?.names?.[0] ?? "";

  return {
    id: event.id,
    phase,
    day,
    start: new Date(competition.date),
    detail: event.status.type.shortDetail,
    odds: oddsText,
    tv,
    away: side("away"),
    home: side("home"),
    competitors: competition.competitors,
  };
};

const ORDER = { live: 0, upcoming: 1, final: 2 };

/**
 * Today's games (live first, then upcoming, then finished) followed by
 * yesterday's finals, for the home page's score cards.
 */
const useHomeGames = () => {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  // Poll every 30s only while a game is live (and only when the live socket
  // is down: useTodaysGame turns polling off while the socket pushes updates).
  const [hasLive, setHasLive] = useState(false);
  const todayQuery = useTodaysGame(dateParams(today), {
    refetchOnWindowFocus: false,
    refetchInterval: hasLive ? 30_000 : false,
    staleTime: hasLive ? 0 : 10 * 60 * 1000,
  });
  const todayEvents = todayQuery.data?.events;
  useEffect(() => {
    setHasLive(!!todayEvents?.some((e) => LIVE.includes(e.status.type.name)));
  }, [todayEvents]);
  const yesterdayQuery = useYesterdaysTodaysGame(dateParams(yesterday), {
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000,
  });

  const todays = (todayQuery.data?.events ?? [])
    .map((e) => toGame(e, "today"))
    .filter((g): g is HomeGame => g !== null)
    .sort((a, b) => ORDER[a.phase] - ORDER[b.phase] || a.start.getTime() - b.start.getTime());
  const yesterdays = ((yesterdayQuery.data as GameData | undefined)?.events ?? [])
    .map((e) => toGame(e, "yesterday"))
    .filter((g): g is HomeGame => g !== null)
    .sort((a, b) => ORDER[a.phase] - ORDER[b.phase] || a.start.getTime() - b.start.getTime());

  return {
    todays,
    yesterdays,
    isLoading: todayQuery.isLoading || yesterdayQuery.isLoading,
    isError: todayQuery.isError && yesterdayQuery.isError,
  };
};

export default useHomeGames;
