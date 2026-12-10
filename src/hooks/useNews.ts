import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/nba-api-client";

interface NewsParams {
  playerID?: string;
  teamID?: string;
  teamAbv?: string;
}

const useNews = (params: NewsParams) => {
  const apiClient = new APIClient("/nba-news");

  return useQuery({
    queryKey: ["news", params], // Include params in queryKey for uniqueness
    queryFn: async () => {
      // The home page shows 5 headlines; ask for a few spare.
      const data = await apiClient.getAll({ params: { limit: "8" } });

      return data;
    },
    staleTime: 24 * 60 * 60 * 1000, // Cache the data for 24 hours
    refetchOnWindowFocus: false, // Disable refetch on window focus
    refetchOnReconnect: false, // Disable refetch on reconnect
  });
};

export default useNews;
