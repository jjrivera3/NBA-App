import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import Player from "../../entities/Player";
import { injuredPlayers } from "../../utils/injury";
import { headshot, playerAvatar, playerPath } from "../../utils/players";
import { panel } from "../Home/panel";

/** Side panel listing who is out or day-to-day. */
const InjuryReport = ({ players }: { players: Player[] }) => {
  const hurt = injuredPlayers(players);
  return (
    <Box {...panel} px={5} py={4}>
      <Text fontSize="17px" fontWeight={700} mb={3}>
        Injury report
      </Text>
      {hurt.length === 0 ? (
        <Text fontSize="14px" color="gray.400">
          No injuries reported.
        </Text>
      ) : (
        hurt.map(({ player, injury }) => (
          <Flex as={Link} to={playerPath(player)} key={player.playerID} align="center" gap={3} py={2} _hover={{ opacity: 0.85 }}>
            <Box w="40px" h="30px" flex="none" borderRadius="6px" overflow="hidden" bg="#33343a">
              <Image src={headshot(player)} fallbackSrc={playerAvatar} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" />
            </Box>
            <Box flex="1" minW={0}>
              <Text fontSize="14px" fontWeight={600} noOfLines={1}>
                {player.espnName}
              </Text>
              <Text fontSize="12px" color="gray.400" noOfLines={1}>
                {injury.note}
              </Text>
            </Box>
            <Text
              fontSize="10px"
              fontWeight={700}
              color={injury.status === "out" ? "#feb2b2" : "#fbd38d"}
              bg={injury.status === "out" ? "rgba(229,62,62,0.18)" : "rgba(237,137,54,0.18)"}
              borderRadius="4px"
              px={1.5}
            >
              {injury.label}
            </Text>
          </Flex>
        ))
      )}
    </Box>
  );
};

export default InjuryReport;
