import { Box, Flex, Grid, Heading, SimpleGrid, Text, Tooltip } from "@chakra-ui/react";
import Player2K from "../../entities/Player2K";
import Ratings from "../../entities/Ratings";
import { RATING_GROUPS } from "../../utils/compare";
import { AttributeRank, RatingProfile } from "../../utils/ratingProfile";
import { ordinal } from "../../utils/teams";
import { ORANGE, panel } from "../Home/panel";
import { GREEN, RED } from "../StatStrip";
import { badgeRank, BADGE_TIERS, ratingColor } from "./playerData";
import { Card, PercentileCard, RadarCard, SeasonCard } from "./RatingCharts";

interface Props {
  name: string;
  rating: Ratings;
  p2k?: Player2K;
  profile: RatingProfile;
}

const label = { fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" } as const;

/** Overall, then his three best attributes, each with its percentile. */
const Tiles = ({ profile }: { profile: RatingProfile }) => (
  <SimpleGrid columns={{ base: 2, lg: 4 }} spacing={{ base: 3, md: "14px" }}>
    {[{ ...profile.overall, label: "Overall" }, ...profile.strengths.map((a) => ({ label: a.label, value: a.value, pct: a.pct }))].map((t) => (
      <Box key={t.label} {...panel} px={{ base: 3.5, md: "18px" }} py={{ base: 3, md: "14px" }}>
        <Text fontSize={{ base: "30px", md: "40px" }} fontWeight={700} lineHeight={1.1} color={ratingColor(t.value)}>
          {t.value}
        </Text>
        <Text fontSize="14px" fontWeight={700} mt={1.5}>
          {t.label}
        </Text>
        <Text fontSize="12px" color="gray.400">
          {ordinal(t.pct)} percentile among {profile.peerLabel}
        </Text>
      </Box>
    ))}
  </SimpleGrid>
);

const ScoutingList = ({ title, items, good, profile }: { title: string; items: AttributeRank[]; good: boolean; profile: RatingProfile }) => (
  <Box>
    <Text {...label} color={good ? GREEN : "#fc8181"} mb={1}>
      {title}
    </Text>
    {items.map((a) => (
      <Flex key={a.key} gap={2.5} align="baseline" py={1.5} borderTop="1px solid #303137" fontSize="14px">
        <Text as="span" fontWeight={700} color={good ? GREEN : RED} w="10px" flex="none">
          {good ? "+" : "–"}
        </Text>
        <Text flex="1">
          <Text as="strong">
            {a.label} {a.value}
          </Text>{" "}
          <Text as="span" color="gray.400">
            · {ordinal(a.pct)} percentile among {profile.peerLabel}
          </Text>
        </Text>
        <Text display={{ base: "none", md: "block" }} fontSize="12px" color="gray.500" whiteSpace="nowrap">
          median {a.median}
        </Text>
      </Flex>
    ))}
  </Box>
);

/** Three strengths and three weaknesses, by percentile among his position. */
const ScoutingReport = ({ profile }: { profile: RatingProfile }) => (
  <Card
    title="Scouting report"
    aside={
      <Text fontSize="12px" color="gray.400" textAlign="right">
        vs {profile.peerCount} {profile.peerName}
        {profile.peerLabel === "players" ? "" : " on NBA rosters"}
      </Text>
    }
  >
    <Grid templateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={{ base: 3, md: 8 }}>
      <ScoutingList title="Strengths" items={profile.strengths} good profile={profile} />
      <ScoutingList title="Weaknesses" items={profile.weaknesses} good={false} profile={profile} />
    </Grid>
  </Card>
);

/** Badges in one row per tier, best tier first. */
const BadgeTiers = ({ p2k }: { p2k: Player2K }) => {
  const tiers = BADGE_TIERS.map(([tier, color]) => ({
    tier,
    color,
    badges: p2k.badges.filter((b) => badgeRank(b.tier) === badgeRank(tier)).sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((t) => t.badges.length);

  return (
    <Card title={`Badges · ${p2k.badges.length}`}>
      <Flex direction="column" gap={3}>
        {tiers.map((t) => (
          <Flex key={t.tier} gap={3} align="flex-start" direction={{ base: "column", md: "row" }}>
            <Text {...label} flex="none" w={{ base: "auto", md: "150px" }} whiteSpace="nowrap" textAlign="center" color={t.color} bg={`${t.color}2e`} borderRadius="full" px={3} py={1.5}>
              {t.tier} · {t.badges.length}
            </Text>
            <Flex wrap="wrap" gap={1.5} flex="1">
              {t.badges.map((b) => (
                <Tooltip key={b.name} label={b.description} hasArrow openDelay={200} bg="#2f3037" color="white" maxW="280px">
                  <Text
                    as="span"
                    tabIndex={0}
                    bg="#1f2025"
                    border="1px solid #33343a"
                    borderLeft={`3px solid ${t.color}`}
                    borderRadius="8px"
                    px={2.5}
                    py={1}
                    fontSize="13px"
                    fontWeight={600}
                  >
                    {b.name}{" "}
                    <Text as="span" fontSize="12px" fontWeight={400} color="gray.500">
                      {b.category}
                    </Text>
                  </Text>
                </Tooltip>
              ))}
            </Flex>
          </Flex>
        ))}
      </Flex>
    </Card>
  );
};

/** Every attribute by category, with the median at his position marked. */
const AttributeGroups = ({ rating, profile }: { rating: Ratings; profile: RatingProfile }) => (
  <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={{ base: 3.5, md: 5 }}>
    {profile.groups.map((g) => (
      <Box key={g.name} {...panel} px={{ base: 3.5, md: 5 }} py={{ base: 3, md: 4 }}>
        <Flex justify="space-between" align="baseline" mb={1.5}>
          <Heading as="h3" fontSize={{ base: "15px", md: "16px" }} fontWeight={700}>
            {g.name}{" "}
            <Text as="span" fontSize="12px" fontWeight={500} color="gray.500">
              {ordinal(g.pct)} pctl
            </Text>
          </Heading>
          <Text fontSize={{ base: "18px", md: "20px" }} fontWeight={700} color={ratingColor(g.value)}>
            {g.value}
          </Text>
        </Flex>
        {RATING_GROUPS[g.name]
          .map(([k, name]) => ({ k, name, v: Number(rating[k]) || 0, median: profile.byKey.get(k)?.median }))
          .sort((a, b) => b.v - a.v)
          .map((r) => (
            <Grid key={r.k} templateColumns="1fr 90px 28px" alignItems="center" gap={2.5} py={1} fontSize="13px">
              <Text color="gray.300">{r.name}</Text>
              <Box position="relative" h="5px" bg="#1f2025" borderRadius="3px">
                <Box h="100%" w={`${r.v}%`} bg={ratingColor(r.v)} borderRadius="3px" />
                {r.median !== undefined && <Box position="absolute" left={`${r.median}%`} top="-3px" w="2px" h="11px" bg="gray.500" />}
              </Box>
              <Text fontWeight={700} textAlign="right">
                {r.v}
              </Text>
            </Grid>
          ))}
      </Box>
    ))}
  </SimpleGrid>
);

/** Overall rating in every 2K edition. */
const RatingHistory = ({ p2k }: { p2k: Player2K }) => {
  const history = [...p2k.ratingHistory].reverse();
  const peak = Math.max(...history.map((h) => h.overall));
  const low = Math.min(...history.map((h) => h.overall));
  return (
    <Card
      title="Rating history"
      aside={
        <Text fontSize="13px" color="gray.400">
          {history.length} editions · peak {peak}
        </Text>
      }
    >
      <Box overflowX="auto">
        <Flex align="flex-end" gap={{ base: 1.5, md: 2 }} h="150px" mt={1} minW={`${history.length * 30}px`}>
          {history.map((h) => (
            <Flex key={h.gameVersion} flex="1" direction="column" align="center" justify="flex-end" gap={1} h="100%">
              <Text fontSize="12px" fontWeight={700} color={h.overall === peak ? ORANGE : "white"}>
                {h.overall}
              </Text>
              <Box
                w="100%"
                h={`${18 + ((h.overall - low) / Math.max(peak - low, 1)) * 62}%`}
                bg={h.overall === peak ? ORANGE : "#6ea8ff"}
                borderRadius="4px 4px 0 0"
              />
              <Text fontSize="11px" color="gray.400" whiteSpace="nowrap">
                {h.gameVersion}
              </Text>
            </Flex>
          ))}
        </Flex>
      </Box>
    </Card>
  );
};

/** The 2K ratings tab: how he ranks at his position, his season, badges and every attribute. */
const RatingsTab = ({ name, rating, p2k, profile }: Props) => {
  const season = p2k && p2k.seasonMovement.length > 1;
  return (
    <Flex direction="column" gap={{ base: 3.5, md: 5 }}>
      <Tiles profile={profile} />
      <ScoutingReport profile={profile} />
      <Grid templateColumns={{ base: "1fr", md: "1fr 1fr", lg: season ? "1.15fr 1fr 1fr" : "1fr 1fr" }} gap={{ base: 3.5, md: 5 }}>
        <RadarCard profile={profile} name={name} />
        <PercentileCard profile={profile} />
        {season && <SeasonCard p2k={p2k} />}
      </Grid>
      {p2k && p2k.badges.length > 0 && <BadgeTiers p2k={p2k} />}
      <AttributeGroups rating={rating} profile={profile} />
      {p2k && p2k.ratingHistory.length > 1 && <RatingHistory p2k={p2k} />}
    </Flex>
  );
};

export default RatingsTab;
