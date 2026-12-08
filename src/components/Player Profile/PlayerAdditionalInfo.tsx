import { VStack, Text } from "@chakra-ui/react";
import { usePlayerStore } from "../../usePlayerStore"; // Import the player store
import { usePlayerAttributesStore } from "../../usePlayerAttributesStore";
import usePlayer2k from "../../hooks/usePlayer2k";

const PlayerAdditionalInfo = () => {
  const { player } = usePlayerStore((state) => state); // Get player from the store
  const slug = usePlayerAttributesStore((state) => state.playerRating?.slug);
  const { data: profile2k } = usePlayer2k(slug);

  if (!player) return null; // Handle case when player is not available

  return (
    <VStack
      alignItems={{ base: "center", lg: "flex-start" }}
      spacing={4}
      paddingRight={{ base: 0, sm: 0, md: 4, xl: 125 }}
      mt={[0, 0]}
      mb={[5, 0]}
    >
      <Text color="white" fontSize="15px">
        HT, WT:{" "}
        <Text as="span" fontWeight="bold" fontSize="14px">
          {player.height}", {player.weight} lbs
        </Text>
      </Text>
      {profile2k?.wingspan && (
        <Text color="white" fontSize="15px">
          Wingspan:{" "}
          <Text as="span" fontWeight="bold">
            {profile2k.wingspan}
          </Text>
        </Text>
      )}
      {profile2k?.archetype && (
        <Text color="white" fontSize="15px">
          2K Archetype:{" "}
          <Text as="span" fontWeight="bold" color="#f8991d">
            {profile2k.archetype}
          </Text>
        </Text>
      )}
      <Text as="span" fontSize="15px">
        Birthdate:{" "}
        <Text as="span" fontWeight="bold">
          {player.bDay}
        </Text>
      </Text>
      <Text color="white" fontSize="15px">
        College:{" "}
        <Text as="span" fontWeight="bold">
          {player.college || "N/A"}
        </Text>
      </Text>
      <Text color="white" fontSize="15px">
        Experience:{" "}
        <Text as="span" fontWeight="bold">
          {player.exp === "R" ? "Rookie" : `${player.exp} Years`}
        </Text>
      </Text>
    </VStack>
  );
};

export default PlayerAdditionalInfo;
