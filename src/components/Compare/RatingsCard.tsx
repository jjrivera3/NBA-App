import { Box, Flex, Heading, HStack, SimpleGrid, Text } from "@chakra-ui/react";
import { useState } from "react";
import Player from "../../entities/Player";
import { GROUP_NAMES, RATING_GROUPS, groupAverage, sideColor } from "../../utils/compare";
import { ratingTier } from "../../utils/ratingTier";
import { panel } from "../Home/panel";
import MirrorRow from "./MirrorRow";
import SideValue from "./SideValue";

const TABS = ["Overview", ...GROUP_NAMES];

const Badge = ({ v }: { v: number }) => {
  const [ink, bg] = ratingTier(v);
  return (
    <Text
      as="span"
      display="inline-block"
      w={{ base: "34px", md: "40px" }}
      textAlign="center"
      fontSize={{ base: "13px", md: "14px" }}
      fontWeight={700}
      color={ink}
      bg={bg}
      borderRadius="6px"
    >
      {v}
    </Text>
  );
};

/** 2K ratings by group, with tabs: Overview (group averages) or one group's ratings. */
const RatingsCard = ({ left, right }: { left: Player; right: Player }) => {
  const [tab, setTab] = useState("Overview");
  const a = left.rating, b = right.rating;

  const rows: [string, number, number][] =
    !a || !b
      ? []
      : tab === "Overview"
        ? GROUP_NAMES.map((g) => [g, groupAverage(a, g), groupAverage(b, g)])
        : RATING_GROUPS[tab].map(([k, label]) => [label, Number(a[k]) || 0, Number(b[k]) || 0]);

  return (
    <Box {...panel} px={{ base: 3.5, md: 6 }} pt={{ base: 3, md: 4 }} pb={3}>
      <Flex
        align={{ base: "stretch", md: "flex-end" }}
        justify="space-between"
        direction={{ base: "column", md: "row" }}
        borderBottom={{ md: "1px solid #33343a" }}
        gap={{ base: 0, md: 4 }}
      >
        <Heading as="h2" fontSize="20px" fontWeight={700} mb={3} display={{ base: "none", md: "block" }}>
          2K ratings
        </Heading>
        {/* Underline tabs on desktop, chips on phones */}
        <HStack as="nav" aria-label="Rating group" spacing={{ base: 1.5, md: 6 }} overflowX="auto" pb={{ base: 2.5, md: 0 }}>
          {TABS.map((t) => {
            const on = t === tab;
            return (
              <Box
                as="button"
                key={t}
                onClick={() => setTab(t)}
                aria-pressed={on}
                flex="none"
                fontSize={{ base: "13px", md: "14px" }}
                fontWeight={on ? 600 : 500}
                px={{ base: 3, md: 0 }}
                py={{ base: 1.5, md: 0 }}
                pb={{ md: 3 }}
                mb={{ md: "-1px" }}
                borderRadius={{ base: "999px", md: 0 }}
                bg={{ base: on ? "#f8991d" : "#1b1c20", md: "transparent" }}
                color={{ base: on ? "#111" : "gray.300", md: on ? "white" : "gray.400" }}
                borderBottom={{ md: "3px solid" }}
                borderColor={{ md: on ? "#f8991d" : "transparent" }}
                _hover={{ color: { md: "white" } }}
              >
                {t}
              </Box>
            );
          })}
        </HStack>
      </Flex>
      {rows.length === 0 ? (
        <Text py={5} fontSize="14px" color="gray.400">
          2K ratings aren't available for {!a ? left.espnName : right.espnName}.
        </Text>
      ) : (
        <SimpleGrid columns={{ base: 1, lg: 2 }} columnGap={10}>
          {rows.map(([label, l, r]) => (
            <MirrorRow
              key={label}
              label={label}
              left={
                <SideValue diff={l > r ? l - r : null}>
                  <Badge v={l} />
                </SideValue>
              }
              right={
                <SideValue diff={r > l ? r - l : null} right>
                  <Badge v={r} />
                </SideValue>
              }
              leftPct={l}
              rightPct={r}
              leftColor={sideColor(0, l >= r)}
              rightColor={sideColor(1, r >= l)}
              labelWidth={{ base: "92px", md: "130px" }}
              valueWidth={{ base: "38px", md: "88px" }}
            />
          ))}
        </SimpleGrid>
      )}
    </Box>
  );
};

export default RatingsCard;
