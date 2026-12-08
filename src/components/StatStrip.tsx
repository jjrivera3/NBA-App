import { Box, Grid, Text } from "@chakra-ui/react";
import { panel } from "./Home/panel";

export interface StripItem {
  k: string;
  v: string;
  note?: string;
  ink?: string;
}

export const GREEN = "#68d391";
export const RED = "#fc8181";

/** Six headline numbers: one row on desktop, a 3×2 grid on phones. */
const StatStrip = ({ items, label }: { items: StripItem[]; label: string }) => (
  <Grid
    as="section"
    aria-label={label}
    {...panel}
    templateColumns={{ base: "repeat(3, minmax(0, 1fr))", lg: `repeat(${items.length}, minmax(0, 1fr))` }}
    py={{ base: 0, lg: 4 }}
  >
    {items.map((it, i) => (
      <Box
        key={it.k}
        minW={0}
        px={{ base: 3, lg: "22px" }}
        py={{ base: 2.5, lg: 0 }}
        borderLeft={{ base: i % 3 ? "1px solid #33343a" : "0", lg: i ? "1px solid #33343a" : "0" }}
        borderTop={{ base: i > 2 ? "1px solid #33343a" : "0", lg: "0" }}
      >
        <Text as="div" fontSize={{ base: "11px", lg: "12px" }} fontWeight={700} color="gray.400" textTransform="uppercase" letterSpacing="0.06em">
          {it.k}
        </Text>
        <Text as="div" fontSize={{ base: "21px", lg: "28px" }} fontWeight={700} lineHeight={1.25} color={it.ink ?? "white"}>
          {it.v}
        </Text>
        <Text as="div" fontSize={{ base: "11px", lg: "13px" }} color="gray.400" whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
          {it.note || " "}
        </Text>
      </Box>
    ))}
  </Grid>
);

export default StatStrip;
