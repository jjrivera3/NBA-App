import { Box, Button, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import Player from "../../entities/Player";
import { SIDE_COLORS, ageFrom, edges } from "../../utils/compare";
import { formatHeight, headshot, playerAvatar, playerPath } from "../../utils/players";
import { ratingTier } from "../../utils/ratingTier";
import { teamLogo } from "../../utils/teamLogo";
import { fromTank01Abv, nickname, teamsByAbv } from "../../utils/teams";
import { panel } from "../Home/panel";
import PlayerPicker from "./PlayerPicker";

interface SideProps {
  player: Player | null;
  side: 0 | 1;
  players: Player[];
  onPick: (p: Player) => void;
}

const OverallBadge = ({ rating, size }: { rating?: number; size: "lg" | "sm" }) => {
  const [ink, bg] = rating ? ratingTier(rating) : ["#a3a3ab", "#33343a"];
  return (
    <Box textAlign="center" flex="none">
      {size === "lg" && (
        <Text fontSize="11px" fontWeight={600} color="gray.400" letterSpacing="0.06em">
          2K
        </Text>
      )}
      <Text
        fontSize={size === "lg" ? "34px" : "18px"}
        fontWeight={700}
        lineHeight={size === "lg" ? 1.3 : 1.5}
        color={ink}
        bg={bg}
        borderRadius={size === "lg" ? "10px" : "8px"}
        px={size === "lg" ? 3 : 2.5}
        title="NBA 2K overall"
      >
        {rating ?? "—"}
      </Text>
    </Box>
  );
};

const longestWord = (name: string) => Math.max(...name.split(" ").map((w) => w.length));

/** One player's half of the header, or a search box while empty. */
const Side = ({ player, side, players, onPick }: SideProps) => {
  const [changing, setChanging] = useState(false);
  const right = side === 1;
  const team = player ? teamsByAbv.get(fromTank01Abv(player.team)) : undefined;
  const color = team?.info.colors[0] ?? "#33343a";
  const age = player ? ageFrom(player.bDay) : null;

  if (!player || changing) {
    return (
      <Flex direction="column" justify="center" gap={3} px={{ base: 3, md: 7 }} py={{ base: 4, md: 7 }} minH={{ md: "170px" }}>
        <Text fontSize="13px" fontWeight={600} color={SIDE_COLORS[side]}>
          {right ? "Player 2" : "Player 1"}
        </Text>
        <PlayerPicker
          players={players}
          autoFocus={changing}
          onPick={(p) => {
            setChanging(false);
            onPick(p);
          }}
        />
        {changing && (
          <Button size="xs" variant="link" color="gray.400" alignSelf="flex-start" onClick={() => setChanging(false)}>
            Cancel
          </Button>
        )}
      </Flex>
    );
  }

  return (
    <>
      {/* Desktop */}
      <Flex
        display={{ base: "none", md: "flex" }}
        direction={right ? "row-reverse" : "row"}
        align="flex-end"
        h="100%"
        gap={{ md: 3, xl: 5 }}
        px={{ md: 5, xl: 7 }}
        pt={6}
        textAlign={right ? "right" : "left"}
        bg={`linear-gradient(${right ? 260 : 100}deg, ${color}66 0%, #26272c 85%)`}
      >
        <Image src={headshot(player)} fallbackSrc={playerAvatar} alt="" w={{ md: "130px", xl: "200px" }} h={{ md: "94px", xl: "145px" }} objectFit="cover" objectPosition="top" flex="none" />
        <Box flex="1" pb={5} minW={0}>
          <Flex align="center" gap={2} justify={right ? "flex-end" : "flex-start"} fontSize="14px" color="gray.300" direction={right ? "row-reverse" : "row"}>
            {team && <Image src={teamLogo(team.info.abbrev)} alt="" boxSize="22px" />}
            <Text>
              {team ? nickname(team.name) : player.team}
              {player.jerseyNum ? ` · #${player.jerseyNum}` : ""}
            </Text>
          </Flex>
          <Text as={Link} to={playerPath(player)} display="block" fontSize={{ md: "22px", xl: longestWord(player.espnName) > 9 ? "24px" : "28px" }} fontWeight={700} lineHeight={1.15} sx={{ wordBreak: "normal", overflowWrap: "normal" }} mt={1} _hover={{ textDecoration: "underline" }}>
            {player.espnName}
          </Text>
          <Text fontSize="14px" color="gray.400" mt={0.5}>
            {[player.pos, formatHeight(player.height), age ? `Age ${age}` : ""].filter(Boolean).join(" · ")}
          </Text>
          <Button mt={3} size="sm" borderRadius="999px" bg="#1b1c20" border="1px solid #3a3b42" color="gray.200" fontWeight={600} _hover={{ bg: "#2f3037" }} onClick={() => setChanging(true)}>
            Change player
          </Button>
        </Box>
        <Box pb={5}>
          <OverallBadge rating={player.rating?.overallAttribute} size="lg" />
        </Box>
      </Flex>

      {/* Phone */}
      <Flex
        display={{ base: "flex", md: "none" }}
        direction="column"
        align="center"
        textAlign="center"
        h="100%"
        px={3}
        pt={3.5}
        pb={3}
        bg={`linear-gradient(180deg, ${color}88 0%, #26272c 70%)`}
      >
        <Image src={headshot(player)} fallbackSrc={playerAvatar} alt="" w="120px" h="87px" objectFit="cover" objectPosition="top" />
        <Text fontSize="15px" fontWeight={700} mt={1.5} noOfLines={2}>
          {player.espnName}
        </Text>
        <Flex align="center" gap={1.5} fontSize="12px" color="gray.400">
          {team && <Image src={teamLogo(team.info.abbrev)} alt="" boxSize="16px" />}
          {[player.pos, formatHeight(player.height)].filter(Boolean).join(" · ")}
        </Flex>
        <Flex align="center" gap={2} mt={2}>
          <OverallBadge rating={player.rating?.overallAttribute} size="sm" />
          <Button size="xs" variant="link" color="gray.300" onClick={() => setChanging(true)}>
            Change
          </Button>
        </Flex>
      </Flex>
    </>
  );
};

interface Props {
  left: Player | null;
  right: Player | null;
  players: Player[];
  onPick: (side: 0 | 1, p: Player) => void;
}

/** Both players facing each other, with a tally of who leads in between. */
const MatchupHeader = ({ left, right, players, onPick }: Props) => {
  const tally = left && right ? edges(left, right) : null;
  return (
    <Grid
      {...panel}
      borderRadius="14px"
      overflow="visible"
      templateColumns={{ base: "1fr 1fr", md: "1fr 200px 1fr" }}
      sx={{ "& > *": { minW: 0 } }}
    >
      <Box borderLeftRadius="14px" overflow={left ? "hidden" : "visible"} h="100%">
        <Side player={left} side={0} players={players} onPick={(p) => onPick(0, p)} />
      </Box>
      <Flex
        display={{ base: "none", md: "flex" }}
        direction="column"
        align="center"
        justify="center"
        gap={2.5}
        borderX="1px solid #33343a"
        p={4}
      >
        <Flex boxSize="52px" borderRadius="50%" bg="#1b1c20" border="1px solid #3a3b42" align="center" justify="center" fontWeight={700} color="#f8991d">
          VS
        </Flex>
        {tally && (
          <>
            <Text fontSize="11px" color="gray.400" textTransform="uppercase" letterSpacing="0.06em" fontWeight={600}>
              Who leads
            </Text>
            <Grid templateColumns="36px 74px 36px" alignItems="center" rowGap={1} textAlign="center">
              {[
                ["stats", tally.stats],
                ["2K ratings", tally.ratings],
              ].map(([label, [a, b]]) => (
                <Box key={label as string} display="contents">
                  <Text fontSize="20px" fontWeight={700} color={SIDE_COLORS[0]}>
                    {a}
                  </Text>
                  <Text fontSize="12px" color="gray.400">
                    {label as string}
                  </Text>
                  <Text fontSize="20px" fontWeight={700} color={SIDE_COLORS[1]}>
                    {b}
                  </Text>
                </Box>
              ))}
            </Grid>
          </>
        )}
      </Flex>
      <Box borderRightRadius="14px" overflow={right ? "hidden" : "visible"} h="100%" borderLeft={{ base: "1px solid #33343a", md: "none" }}>
        <Side player={right} side={1} players={players} onPick={(p) => onPick(1, p)} />
      </Box>
    </Grid>
  );
};

export default MatchupHeader;
