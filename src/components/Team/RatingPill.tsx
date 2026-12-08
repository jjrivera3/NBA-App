import { Text } from "@chakra-ui/react";

// Same tiers as the 2K badge elsewhere (90+ green, 80+ teal, 70+ yellow…),
// tinted for the dark theme.
const tier = (r: number) =>
  r >= 90 ? ["#9ae6b4", "rgba(72,187,120,0.16)"]
  : r >= 80 ? ["#81e6d9", "rgba(56,178,172,0.16)"]
  : r >= 70 ? ["#faf089", "rgba(236,201,75,0.14)"]
  : r >= 60 ? ["#fbd38d", "rgba(237,137,54,0.16)"]
  : ["#feb2b2", "rgba(229,62,62,0.16)"];

const RatingPill = ({ rating, small }: { rating?: number | null; small?: boolean }) => {
  if (!rating) return <Text as="span" color="gray.500" fontSize={small ? "11px" : "14px"}>—</Text>;
  const [ink, bg] = tier(rating);
  return (
    <Text
      as="span"
      display="inline-block"
      minW={small ? undefined : "38px"}
      textAlign="center"
      fontSize={small ? "11px" : "14px"}
      fontWeight={700}
      color={ink}
      bg={bg}
      borderRadius={small ? "4px" : "6px"}
      px={small ? 1.5 : 1.5}
      py={small ? 0 : 0.5}
      title="NBA 2K rating"
    >
      {rating}
    </Text>
  );
};

export default RatingPill;
