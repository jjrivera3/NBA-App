import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerAuth } from "../auth/useServerAuth";
import { serverApiBase, serverFetch } from "../services/server-api";
import { Run, RunPlayer } from "./types";

// Run It's data: the server's /api/runs (server/src/runs). Fives go up as
// player keys; the server looks up names and overalls itself.

const picks = (five: RunPlayer[]) => five.map((p) => ({ key: p.key, team: p.team, pos: p.pos, espnID: p.espnID }));

/** How often to check back: live runs every 30s, open ones every minute (to see an answer or the lock). */
const refreshFor = (run: Run | undefined) => (run?.status === "live" ? 30_000 : run?.status === "open" ? 60_000 : false);

/** Your runs and record. Empty while signed out. */
export function useMyRuns() {
  const { isLoaded, isSignedIn, userId, getToken } = useServerAuth();
  const q = useQuery({
    queryKey: ["runs", userId],
    queryFn: async () => serverFetch<{ runs: Run[]; record: { won: number; lost: number } }>("/runs", await getToken()),
    enabled: Boolean(isSignedIn && serverApiBase),
    staleTime: 10_000,
    refetchInterval: (query) => (query.state.data?.runs.some((r) => r.status === "live" || r.status === "open") ? 60_000 : false),
  });
  return {
    runs: q.data?.runs ?? [],
    record: q.data?.record,
    loading: !isLoaded || q.isLoading,
    error: q.error,
    signedIn: isSignedIn,
  };
}

/** One run, as the signed-in user (or a guest with the link) sees it. */
export function useRun(id: string | undefined) {
  const { isLoaded, userId, getToken } = useServerAuth();
  const q = useQuery({
    queryKey: ["run", id, userId],
    queryFn: async () => serverFetch<Run>(`/runs/${encodeURIComponent(id!)}`, await getToken()),
    enabled: Boolean(id && isLoaded && serverApiBase),
    staleTime: 10_000, // a run changes (answered, locked, scored): don't keep a copy for long
    refetchInterval: (query) => refreshFor(query.state.data),
    retry: (count, err) => count < 2 && !(err && "status" in err && (err as { status: number }).status === 404),
  });
  return { run: q.data, loading: !isLoaded || q.isLoading, error: q.error };
}

type LockIn = { five: RunPlayer[]; guess: number } & ({ cap: number; date?: string; message?: string } | { accept: string } | { edit: string });

/**
 * Start a run (POST /api/runs), answer one (POST /api/runs/:id/accept), or change
 * your five before tip-off (PUT /api/runs/:id/five). Resolves to the run.
 */
export function useLockIn() {
  const { getToken, userId } = useServerAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (v: LockIn) => {
      const body = { players: picks(v.five), guess: v.guess, ...("cap" in v ? { cap: v.cap, date: v.date, message: v.message } : {}) };
      const [method, path] =
        "accept" in v ? ["POST", `/runs/${encodeURIComponent(v.accept)}/accept`]
        : "edit" in v ? ["PUT", `/runs/${encodeURIComponent(v.edit)}/five`]
        : ["POST", "/runs"];
      return serverFetch<Run>(path, await getToken(), { method, body: JSON.stringify(body) });
    },
    // The run page opens with the run as it is now, not a copy from before locking in.
    onSuccess: (run) => {
      queryClient.setQueryData(["run", run.id, userId], run);
      return queryClient.invalidateQueries({ queryKey: ["runs"] });
    },
  });
}

/** The challenger calls off a run nobody has answered (DELETE /api/runs/:id). */
export function useCancelRun() {
  const { getToken } = useServerAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => serverFetch<void>(`/runs/${encodeURIComponent(id)}`, await getToken(), { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["runs"] }).then(() => queryClient.invalidateQueries({ queryKey: ["run"] })),
  });
}
