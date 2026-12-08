import { useEffect, useState } from "react";
import { Box, Text } from "@chakra-ui/react";
import usePlayerSearch from "../hooks/usePlayerSearch";
import Player from "../entities/Player";
import Ratings from "../entities/Ratings";
import useFindRating from "../hooks/useFindRating";
import useRatings from "../hooks/useRatings";
import useTeamColor from "../hooks/useTeamColor";
import ComparePlayerCard from "./ComparePlayerCard";
import { normalizeName } from "../utils/normalizeName";
import { getMappedPlayerName2 } from "../utils/playerNameMap2";

interface PlayerSearchWrapperProps {
  label: string;
  onPlayerSelect: (player: Player, rating: Ratings) => void;
  areBothPlayersSelected: boolean;
}

const PlayerSearchWrapper: React.FC<PlayerSearchWrapperProps> = ({
  label,
  onPlayerSelect,
  areBothPlayersSelected,
}) => {
  const { players } = usePlayerSearch();
  const ratings = useRatings();
  const findRating = useFindRating();
  const [filteredPlayers, setFilteredPlayers] = useState<Player[]>([]);
  const [searchText, setSearchText] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

  const teamColor = useTeamColor(selectedPlayer?.teamID);

  useEffect(() => {
    // `rating` is undefined until looked up, null if the player has none.
    // (Checking `!rating` here looped forever for players without a rating.)
    if (selectedPlayer && selectedPlayer.rating === undefined && ratings.length > 0) {
      // Map the playerName to its standardized version
      let playerName = normalizeName(selectedPlayer.longName);
      if (playerName) {
        playerName = getMappedPlayerName2(playerName);
      }

      const rating = findRating(playerName);

      const playerWithRating = { ...selectedPlayer, rating: rating || null };

      setSelectedPlayer(playerWithRating);

      if (rating) {
        onPlayerSelect(playerWithRating, rating);
      }
    }
  }, [selectedPlayer, onPlayerSelect, ratings, findRating]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      setSelectedIndex((prev) =>
        prev === null ? 0 : prev < filteredPlayers.length - 1 ? prev + 1 : prev
      );
    } else if (event.key === "ArrowUp") {
      setSelectedIndex((prev) =>
        prev === null || prev === 0 ? null : prev - 1
      );
    } else if (event.key === "Enter" && selectedIndex !== null) {
      const selected = filteredPlayers[selectedIndex];

      if (selected) {
        setSelectedPlayer(selected);
        setSearchText("");
        setFilteredPlayers([]);
        setSelectedIndex(null);
      }
    }
  };

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    setSearchText(text);

    if (text) {
      const normalizedSearchText = normalizeName(text);
      const filtered = players.filter((player) =>
        normalizeName(player.longName).includes(normalizedSearchText)
      );
      setFilteredPlayers(filtered);
      setSelectedIndex(null);
    } else {
      setFilteredPlayers([]);
      setSelectedIndex(null);
    }
  };

  const handlePlayerSelect = (player: Player) => {
    // Map the playerName to its standardized version
    const playerName = normalizeName(player.longName);

    const updatedPlayer = { ...player, longName: playerName };
    setSelectedPlayer(updatedPlayer);
    setSearchText("");
    setFilteredPlayers([]);
  };

  return (
    <Box>
      <Text fontSize="lg" fontWeight="bold" mb={2}>
        {label}
      </Text>
      <input
        value={searchText}
        onChange={handleSearch}
        onKeyDown={handleKeyDown}
        placeholder="Search players..."
        style={{
          padding: "8px",
          borderRadius: "5px",
          border: "1px solid #ccc",
          width: "100%",
        }}
      />
      {filteredPlayers.length > 0 && (
        <Box
          bg="white"
          border="1px solid gray"
          borderRadius="md"
          mt={2}
          maxHeight="200px"
          overflowY="auto"
          zIndex={10}
          position={areBothPlayersSelected ? "absolute" : "relative"}
          width={areBothPlayersSelected ? "100%" : "auto"}
        >
          {filteredPlayers.map((player, index) => (
            <Box
              key={player.playerID}
              padding="8px"
              borderBottom="1px solid #ccc"
              _hover={{ backgroundColor: "#f8991d", color: "white" }}
              onClick={() => handlePlayerSelect(player)}
              cursor="pointer"
              backgroundColor={selectedIndex === index ? "#f8991d" : "#000"}
              color={selectedIndex === index ? "white" : "white"}
            >
              {player.longName}
            </Box>
          ))}
        </Box>
      )}

      {selectedPlayer && selectedPlayer.rating && (
        <ComparePlayerCard
          player={selectedPlayer}
          firstColor={teamColor || "#000000"}
          playerRating={selectedPlayer.rating}
        />
      )}
    </Box>
  );
};

export default PlayerSearchWrapper;
