import { useQuery } from "@tanstack/react-query";
import Player from "../entities/Player";
import { getJSON } from "../services/http";

// Define the API client
const fetchPlayerInfo = async (playerName: string) => {
  // Routes through our serverless proxy, which injects the key server-side.
  // tank01 sends a list when several players match the name.
  return getJSON<{ body?: Player | Player[] }>("/api/rapidapi/getNBAPlayerInfo", {
    params: { playerName, statsToGet: "averages" },
    headers: { "x-rapidapi-host": "tank01-fantasy-stats.p.rapidapi.com" },
  });
};

// Create the custom hook
const useFindPlayerId = (playerName: string) => {
  // Ensure the name is formatted properly
  const formatName = (name: string) => {
    return name
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const formattedName = formatName(playerName);

  return useQuery({
    queryKey: ["playerInfo", formattedName],
    queryFn: () => fetchPlayerInfo(formattedName),
    enabled: !!playerName, // Enable query only if playerName is provided
    staleTime: 24 * 60 * 60 * 1000, // Cache for 24 hours
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
};

export default useFindPlayerId;
