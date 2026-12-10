import { useQuery } from "@tanstack/react-query";
import { serverApiBase, serverFetch } from "../services/server-api";

/** A game on a Run It night, as the server sees it (server/src/runs/slate.service.ts). */
export interface SlateGame {
  id: string;
  start: string; // ISO
  state: "pre" | "in" | "post" | string;
  teams: string[]; // ours, away then home
}

export interface Slate {
  /** YYYY-MM-DD (Eastern), or null when there are no games in the next week. */
  date: string | null;
  games: SlateGame[];
  /** First tip-off still to come (a new run only). */
  lockAt?: string | null;
  /** A new run: the nights it can be for (tonight and tomorrow), first is the default. */
  nights?: { date: string; games: SlateGame[]; lockAt: string }[];
}

/**
 * The night a run is for. No date: the next night with games to come (tonight,
 * or the next day with games), which is what a new run gets. With a date: that
 * night's games (answering a challenge). The server decides both, so the page
 * and the server agree on who can be picked.
 */
export default function useSlate(date?: string, enabled = true) {
  return useQuery({
    queryKey: ["runit-slate", date ?? "next"],
    queryFn: () => serverFetch<Slate>(`/runs/slate${date ? `?date=${date}` : ""}`, null),
    enabled: enabled && Boolean(serverApiBase),
    staleTime: 60_000,
    refetchInterval: 5 * 60_000, // games tip off while you build
  });
}

const localDate = (d: Date) => d.toLocaleDateString("en-CA"); // YYYY-MM-DD

/** "Tonight", "Tomorrow night" or "Saturday night", for a YYYY-MM-DD night. */
export function nightName(date: string) {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  if (date === localDate(today)) return "Tonight";
  if (date === localDate(tomorrow)) return "Tomorrow night";
  return `${new Date(`${date}T12:00:00`).toLocaleDateString([], { weekday: "long" })} night`;
}

/** "Thursday, December 11" */
export const longDate = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });

/** "Thu, Dec 11" */
export const shortDate = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });

/** "7:00 PM" today, "Thu 7:00 PM" another day. */
export function tipTime(iso: string) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return localDate(d) === localDate(new Date()) ? time : `${d.toLocaleDateString([], { weekday: "short" })} ${time}`;
}
