import { QueryKey, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { liveSocket } from "../services/live-socket";

/**
 * Subscribes to a live-server topic and writes every pushed update into the
 * React Query cache under `queryKey`, so any component using that query
 * re-renders with fresh data — no polling needed.
 *
 * Returns true while the live socket is connected; callers use that to turn
 * off their own polling (and turn it back on as a fallback when it drops).
 */
export function useLiveTopic(topic: string | null, queryKey: QueryKey): boolean {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(liveSocket.isConnected());
  const keyHash = JSON.stringify(queryKey);

  useEffect(() => liveSocket.onStatus(setConnected), []);

  useEffect(() => {
    if (!topic) return;
    const key = JSON.parse(keyHash) as QueryKey;
    return liveSocket.subscribe(topic, (data) =>
      queryClient.setQueryData<unknown>(key, data)
    );
  }, [topic, keyHash, queryClient]);

  return connected && topic !== null;
}

/** Topic name for one day's scoreboard. */
export const scoreboardTopic = (p: { year: string; month: string; day: string }) =>
  `scoreboard:${p.year}${p.month}${p.day}`;
