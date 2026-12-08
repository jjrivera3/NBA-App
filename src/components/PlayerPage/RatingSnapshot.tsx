import { Box, Button, Flex, Grid, Text } from "@chakra-ui/react";
import Player2K from "../../entities/Player2K";
import Ratings from "../../entities/Ratings";
import { GROUP_NAMES, groupAverage } from "../../utils/compare";
import { RatingProfile } from "../../utils/ratingProfile";
import { ratingTier } from "../../utils/ratingTier";
import { ordinal } from "../../utils/teams";
import { ORANGE, panel } from "../Home/panel";
import { GREEN, RED } from "../StatStrip";
import { BADGE_TIERS, ratingColor } from "./playerData";

const COUNT_KEYS: [keyof Player2K["badgeCounts"], string][] = [
  ["legendary", "Legend"],
  ["hallOfFame", "Hall of Fame"],
  ["gold", "Gold"],
  ["silver", "Silver"],
  ["bronze", "Bronze"],
];

/** 2K rating summary: overall, how it moved, group scores and badge counts. */
const RatingSnapshot = ({ rating, p2k, profile, onMore }: { rating: Ratings; p2k?: Player2K; profile: RatingProfile | null; onMore: () => void }) => {
  const overall = rating.overallAttribute;
  const [ink, bg] = ratingTier(overall);
  const moves = p2k?.seasonMovement ?? [];
  const change = moves.length > 1 ? moves[moves.length - 1].overall - moves[0].overall : 0;
  const peak = p2k?.ratingHistory.length ? Math.max(...p2k.ratingHistory.map((h) => h.overall)) : null;
  const note = [
    change ? `${change > 0 ? "Up" : "Down"} ${Math.abs(change)} since launch` : moves.length > 1 ? "Unchanged since launch" : "",
    peak ? `peak ${peak}` : "",
  ].filter(Boolean).join(" · ");
  const total = p2k ? Object.values(p2k.badgeCounts).reduce((a, b) => a + b, 0) : 0;

  return (
    <Box {...panel} px={{ base: 3.5, md: 5 }} py={{ base: 3.5, md: "18px" }}>
      <Flex align="center" gap={3.5}>
        <Text fontSize={{ base: "30px", md: "40px" }} fontWeight={700} color={ink} bg={bg} borderRadius="10px" px={3.5} lineHeight={1.2}>
          {overall}
        </Text>
        <Box>
          <Text fontSize="12px" fontWeight={700} color="gray.400" textTransform="uppercase" letterSpacing="0.06em">
            2K rating
          </Text>
          {note && (
            <Text fontSize={{ base: "13px", md: "14px" }} color="gray.300">
              {note}
            </Text>
          )}
        </Box>
      </Flex>
      {GROUP_NAMES.map((g) => {
        const v = groupAverage(rating, g);
        return (
          <Grid key={g} templateColumns={{ base: "96px 1fr 28px", md: "104px 1fr 30px" }} alignItems="center" gap={2.5} mt={3} fontSize={{ base: "13px", md: "14px" }}>
            <Text color="gray.300">{g}</Text>
            <Box h="6px" bg="#1f2025" borderRadius="3px">
              <Box h="100%" w={`${v}%`} bg={ratingColor(v)} borderRadius="3px" />
            </Box>
            <Text fontWeight={700} textAlign="right">
              {v}
            </Text>
          </Grid>
        );
      })}
      {profile && (
        <Box mt={4} fontSize="13px">
          {[
            { a: profile.strengths[0], good: true },
            { a: profile.weaknesses[0], good: false },
          ].map(({ a, good }) => (
            <Flex key={a.key} gap={2} align="baseline" py={1} borderTop="1px solid #303137">
              <Text as="span" fontWeight={700} color={good ? GREEN : RED} w="10px">
                {good ? "+" : "–"}
              </Text>
              <Text color="gray.300">
                <Text as="strong" color="white">
                  {a.label} {a.value}
                </Text>{" "}
                · {ordinal(a.pct)} pctl among {profile.peerLabel}
              </Text>
            </Flex>
          ))}
        </Box>
      )}
      {p2k && total > 0 && (
        <Flex gap={1.5} mt={4} wrap="wrap">
          {COUNT_KEYS.filter(([k]) => p2k.badgeCounts[k]).map(([k, label]) => {
            const color = BADGE_TIERS.find(([t]) => t === label)?.[1] ?? "#c9c9cf";
            return (
              <Text key={k} fontSize="12px" fontWeight={700} color={color} bg={`${color}26`} borderRadius="5px" px={2} py={0.5}>
                {p2k.badgeCounts[k]} {label}
              </Text>
            );
          })}
        </Flex>
      )}
      <Button variant="link" onClick={onMore} mt={3.5} color={ORANGE} fontSize="13px" fontWeight={600}>
        {total ? `All ratings and ${total} badges →` : "All ratings →"}
      </Button>
    </Box>
  );
};

export default RatingSnapshot;
