import { Flex } from "@chakra-ui/react";
import { ReactNode } from "react";
import DiffChip from "./DiffChip";

/**
 * A value at one end of a MirrorRow, with the leader's difference chip:
 * beside it on desktop (toward the bar), under it on phones.
 */
const SideValue = ({ children, diff, decimals, right }: { children: ReactNode; diff: number | null; decimals?: number; right?: boolean }) => (
  <Flex
    direction={{ base: "column", md: right ? "row-reverse" : "row" }}
    align={{ base: right ? "flex-end" : "flex-start", md: "center" }}
    gap={{ base: 1, md: 2 }}
  >
    {children}
    {diff !== null && <DiffChip diff={diff} decimals={decimals} />}
  </Flex>
);

export default SideValue;
