import { useQuery } from "@tanstack/react-query";
import { getJSON } from "../services/http";
import Player2K from "../entities/Player2K";

/** Badges, rating history, archetype and wingspan for one player (by 2K slug). */
const usePlayer2k = (slug: string | undefined) =>
  useQuery({
    queryKey: ["player2k", slug],
    queryFn: () =>
      getJSON<Player2K>("/api/player2k", { params: { slug } }),
    enabled: !!slug,
    staleTime: 60 * 60 * 1000, // 2K ratings change weekly at most
    refetchOnWindowFocus: false,
    retry: 1,
  });

export default usePlayer2k;
