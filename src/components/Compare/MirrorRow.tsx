import { Box, Grid, Text } from "@chakra-ui/react";
import { ReactNode } from "react";

interface Props {
  /** A string, or a string with small print under it. */
  label: ReactNode;
  left: ReactNode;
  right: ReactNode;
  /** Bar lengths, 0–100. */
  leftPct: number;
  rightPct: number;
  /** Bar color per side, or null for a gray bar. */
  leftColor: string | null;
  rightColor: string | null;
  /** Column widths on phones and desktop. */
  labelWidth: { base: string; md: string };
  valueWidth: { base: string; md: string };
}

const Bar = ({ pct, color, alignRight }: { pct: number; color: string | null; alignRight?: boolean }) => (
  <Box display="flex" justifyContent={alignRight ? "flex-end" : "flex-start"} h="6px" bg="#1f2025" borderRadius="3px">
    <Box w={`${Math.max(0, Math.min(100, pct))}%`} bg={color ?? "#4a4b52"} borderRadius="3px" />
  </Box>
);

/** Two bars growing out from a center label: the left player's and the right's. */
const MirrorRow = ({ label, left, right, leftPct, rightPct, leftColor, rightColor, labelWidth, valueWidth }: Props) => (
  <Grid
    templateColumns={{
      base: `${valueWidth.base} 1fr ${labelWidth.base} 1fr ${valueWidth.base}`,
      md: `${valueWidth.md} 1fr ${labelWidth.md} 1fr ${valueWidth.md}`,
    }}
    alignItems="center"
    gap={{ base: 1.5, md: 2.5 }}
    py={{ base: 2.5, md: 2 }}
    borderBottom="1px solid #2f3036"
    _last={{ borderBottom: "none" }}
  >
    <Box>{left}</Box>
    <Bar pct={leftPct} color={leftColor} alignRight />
    <Text
      textAlign="center"
      fontSize={{ base: "12px", md: "13px" }}
      fontWeight={600}
      color="gray.300"
      lineHeight={1.25}
      noOfLines={typeof label === "string" ? 1 : undefined}
    >
      {label}
    </Text>
    <Bar pct={rightPct} color={rightColor} />
    <Box display="flex" justifyContent="flex-end">
      {right}
    </Box>
  </Grid>
);

export default MirrorRow;
