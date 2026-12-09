import { useState } from "react";
import { BsSearch } from "react-icons/bs";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import usePlayerSearch from "../hooks/usePlayerSearch";
import Player from "../entities/Player";
import { normalizeName } from "../utils/normalizeName";

interface SearchInputProps {
  onSearchClose: () => void;
  onTeamSelect: (teamId: string | null, teamAbv: string) => void;
}

const SearchInput: React.FC<SearchInputProps> = ({ onSearchClose, onTeamSelect }) => {
  const [filteredPlayers, setFilteredPlayers] = useState<Player[]>([]);
  const [searchText, setSearchText] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const navigate = useNavigate();
  const { players, handleSelectPlayer, isError } = usePlayerSearch();

  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    setSearchText(text);
    setSelectedIndex(null);

    if (text) {
      const normalizedSearchText = normalizeName(text);
      setFilteredPlayers(players.filter((player) => normalizeName(player.longName).includes(normalizedSearchText)));
    } else {
      setFilteredPlayers([]);
    }
  };

  const select = (player: Player) => {
    onTeamSelect(null, "");
    handleSelectPlayer(player.longName, player.team, navigate);
    setSearchText("");
    setFilteredPlayers([]);
    onSearchClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev === null ? 0 : prev < filteredPlayers.length - 1 ? prev + 1 : prev));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev === null || prev === 0 ? null : prev - 1));
    } else if (event.key === "Enter" && selectedIndex !== null) {
      const player = filteredPlayers[selectedIndex];
      if (player) select(player);
    }
  };

  if (isError) return <p>Error fetching rosters.</p>;

  return (
    <div className="relative">
      <form onSubmit={(event) => event.preventDefault()} role="search">
        <div className="relative">
          <BsSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/90" />
          <input
            type="search"
            value={searchText}
            onChange={handleSearch}
            onKeyDown={handleKeyDown}
            placeholder="Search players..."
            aria-label="Search players"
            aria-autocomplete="list"
            aria-expanded={filteredPlayers.length > 0}
            className="h-10 w-full rounded-[20px] border-2 border-transparent bg-white/[0.04] pr-4 pl-10 text-[16px] text-white/90 outline-none placeholder:text-white/40 hover:bg-white/[0.06] focus:border-[#63b3ed] focus:bg-transparent [&::-webkit-search-cancel-button]:hidden"
          />
        </div>
      </form>

      {filteredPlayers.length > 0 && (
        <ul
          role="listbox"
          className="absolute top-full left-0 z-[1600] m-0 mt-2 max-h-[200px] w-full list-none overflow-y-auto rounded-md border border-gray-500 bg-black/90 p-0"
        >
          {filteredPlayers.map((player, index) => (
            <li
              key={player.playerID}
              role="option"
              aria-selected={selectedIndex === index}
              onClick={() => select(player)}
              className={cn(
                "mb-2 flex cursor-pointer items-center gap-2 px-3 py-2 text-white last:mb-0 hover:bg-orange",
                selectedIndex === index && "bg-orange",
              )}
            >
              <img src={player.espnHeadshot} alt="" className="size-[30px] rounded-full object-cover" />
              <span>{player.longName}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default SearchInput;
