import { useMemo, useSyncExternalStore } from "react";
import { RunPlayer, Run } from "./types";
import { sampleRuns } from "./sample";
import usePlayerPool from "./usePlayerPool";
import { toLineup } from "./lineup";

// The data layer the pages use. For the preview, runs you create are kept in this
// browser (localStorage) next to the sample runs; the server's /api/runs replaces both.

const KEY = "runit:runs";
const listeners = new Set<() => void>();
let cache: Run[] | null = null;

const read = (): Run[] => {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Run[];
  } catch {
    cache = [];
  }
  return cache;
};
const write = (runs: Run[]) => {
  cache = runs;
  localStorage.setItem(KEY, JSON.stringify(runs));
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Runs you started in this browser, newest first. */
const useLocalRuns = () => useSyncExternalStore(subscribe, read, () => [] as Run[]);

/** All your runs: yours from this browser, then the samples. */
export function useMyRuns() {
  const { players, loading } = usePlayerPool();
  const local = useLocalRuns();
  const samples = useMemo(() => sampleRuns(players), [players]);
  return { runs: [...local, ...samples], loading };
}

export function useRun(id: string | undefined) {
  const { runs, loading } = useMyRuns();
  return { run: runs.find((r) => r.id === id), loading };
}

/** Start a run with your five (POST /api/runs later). Returns its id. */
export function createRun(five: RunPlayer[], lockAt: Date | null, cap: number, guess: number): string {
  const id = Math.random().toString(36).slice(2, 10);
  const now = new Date();
  const run: Run = {
    id,
    status: "open",
    length: "1 night",
    scoring: "Categories",
    cap,
    date: now.toISOString().slice(0, 10),
    lockAt: (lockAt ?? now).toISOString(),
    youStarted: true,
    you: { name: "You", lineup: toLineup(five), tiebreak: { guess, lockedAt: now.toISOString() } },
    opponent: { name: "Your opponent", lineup: null },
  };
  write([run, ...read()]);
  return id;
}

/** Answer a challenge with your five (POST /api/runs/:id/accept later). */
export function acceptRun(invite: Run, five: RunPlayer[], guess: number): string {
  const run: Run = {
    ...invite,
    id: `${invite.id}-accepted`,
    you: { name: "You", lineup: toLineup(five), tiebreak: { guess, lockedAt: new Date().toISOString() } },
  };
  write([run, ...read().filter((r) => r.id !== run.id)]);
  return run.id;
}
