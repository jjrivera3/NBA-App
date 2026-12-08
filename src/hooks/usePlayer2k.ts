import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Player2K from "../entities/Player2K";

/** Badges, rating history, archetype and wingspan for one player (by 2K slug). */
const usePlayer2k = (slug: string | undefined) =>
  useQuery({
    queryKey: ["player2k", slug],
    queryFn: () =>
      axios
        .get<Player2K>("/api/player2k", { params: { slug } })
        .then((res) => res.data),
    enabled: !!slug,
    staleTime: 60 * 60 * 1000, // 2K ratings change weekly at most
    refetchOnWindowFocus: false,
    retry: 1,
  });

export default usePlayer2k;
