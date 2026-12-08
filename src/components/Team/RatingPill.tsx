import { Text } from "@chakra-ui/react";
import { ratingTier as tier } from "../../utils/ratingTier";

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
