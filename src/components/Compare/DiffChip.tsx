import { Text } from "@chakra-ui/react";
import { GREEN } from "../StatStrip";

/** "+6.4": how far ahead the leader is. */
const DiffChip = ({ diff, decimals = 0 }: { diff: number; decimals?: number }) => (
  <Text
    as="span"
    display="inline-block"
    flex="none"
    fontSize="11px"
    fontWeight={700}
    lineHeight="18px"
    color={GREEN}
    bg="rgba(104,211,145,0.14)"
    borderRadius="full"
    px={{ base: 1.5, md: 2 }}
    whiteSpace="nowrap"
  >
    +{Math.abs(diff).toFixed(decimals)}
  </Text>
);

export default DiffChip;
