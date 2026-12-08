import { SearchIcon } from "@chakra-ui/icons";
import { Box, Flex, Image, Input, InputGroup, InputLeftElement, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import Player from "../../entities/Player";
import { normalizeName } from "../../utils/normalizeName";
import { headshot, playerAvatar } from "../../utils/players";
import { fromTank01Abv } from "../../utils/teams";

interface Props {
  players: Player[];
  onPick: (player: Player) => void;
  autoFocus?: boolean;
  placeholder?: string;
}

/** Search box with a dropdown of matching players (arrow keys + Enter work). */
const PlayerPicker = ({ players, onPick, autoFocus, placeholder = "Search a player…" }: Props) => {
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);

  const matches = useMemo(() => {
    const q = normalizeName(text.trim());
    if (!q) return [];
    return players.filter((p) => normalizeName(p.longName || p.espnName || "").includes(q)).slice(0, 8);
  }, [players, text]);

  const pick = (p: Player) => {
    setText("");
    onPick(p);
  };

  return (
    <Box position="relative" w="100%">
      <InputGroup>
        <InputLeftElement pointerEvents="none">
          <SearchIcon color="gray.500" />
        </InputLeftElement>
        <Input
          value={text}
          autoFocus={autoFocus}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setActive((i) => Math.min(i + 1, matches.length - 1));
            else if (e.key === "ArrowUp") setActive((i) => Math.max(i - 1, 0));
            else if (e.key === "Enter" && matches[active]) pick(matches[active]);
          }}
          placeholder={placeholder}
          aria-label="Search players"
          bg="#1b1c20"
          borderColor="#3a3b42"
          borderRadius="10px"
          _hover={{ borderColor: "#4a4b52" }}
          _focusVisible={{ borderColor: "#f8991d", boxShadow: "0 0 0 1px #f8991d" }}
        />
      </InputGroup>
      {matches.length > 0 && (
        <Box
          position="absolute"
          top="calc(100% + 6px)"
          left={0}
          right={0}
          zIndex="dropdown"
          bg="#232429"
          border="1px solid #3a3b42"
          borderRadius="10px"
          boxShadow="0 16px 40px rgba(0,0,0,0.5)"
          py={1}
          role="listbox"
        >
          {matches.map((p, i) => (
            <Flex
              key={p.playerID}
              role="option"
              aria-selected={i === active}
              align="center"
              gap={3}
              px={3}
              py={2}
              cursor="pointer"
              bg={i === active ? "#2f3037" : "transparent"}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault(); // keep focus so the click lands
                pick(p);
              }}
            >
              <Box w="36px" h="27px" flex="none" borderRadius="6px" overflow="hidden" bg="#33343a">
                <Image src={headshot(p)} fallbackSrc={playerAvatar} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" />
              </Box>
              <Text fontSize="14px" fontWeight={600} flex="1" noOfLines={1}>
                {p.espnName || p.longName}
              </Text>
              <Text fontSize="12px" color="gray.400">
                {fromTank01Abv(p.team)}
              </Text>
            </Flex>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default PlayerPicker;
