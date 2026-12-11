import { useQuery } from "@tanstack/react-query";
import { getJSON } from "../services/http";
import type { PoolInjury } from "./usePlayerPool";

/**
 * Who's on the injury report, by ESPN id: ESPN's report via /api/injuries
 * (api/injuries.ts), updated within minutes, late scratches included.
 * Undefined until it loads.
 */
export default function useInjuries() {
  const { data } = useQuery({
    queryKey: ["injuries"],
    queryFn: async () => {
      const list = await getJSON<({ id: string } & PoolInjury)[]>("/api/injuries");
      return new Map(list.map(({ id, ...i }) => [id, i]));
    },
    staleTime: 2 * 60_000,
    refetchInterval: 3 * 60_000,
  });
  return data;
}
