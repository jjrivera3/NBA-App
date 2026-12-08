import {
  Badge,
  Box,
  Flex,
  Heading,
  Image,
  SimpleGrid,
  Skeleton,
  Text,
  Tooltip,
  Wrap,
  WrapItem,
} from "@chakra-ui/react";
import {
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip as ChartTooltip,
} from "chart.js";
import { rgba } from "polished";
import { useState } from "react";
import { Line } from "react-chartjs-2";
import { Badge2K } from "../../entities/Player2K";
import usePlayer2k from "../../hooks/usePlayer2k";
import { usePlayerAttributesStore } from "../../usePlayerAttributesStore";
import { usePlayerStore } from "../../usePlayerStore";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ChartTooltip);

const ORANGE = "#f8991d";

// Highest tier first.
const TIERS: { tier: string; key: "legendary" | "hallOfFame" | "gold" | "silver" | "bronze"; color: string }[] = [
  { tier: "Legend", key: "legendary", color: "#b57cff" },
  { tier: "Hall of Fame", key: "hallOfFame", color: "#c0392b" },
  { tier: "Gold", key: "gold", color: "#d4a017" },
  { tier: "Silver", key: "silver", color: "#a8a9ad" },
  { tier: "Bronze", key: "bronze", color: "#a0652d" },
];
const tierRank = (tier: string) => {
  const i = TIERS.findIndex((t) => t.tier.toLowerCase() === tier.toLowerCase());
  return i === -1 ? TIERS.length : i;
};
const tierColor = (tier: string) => TIERS[tierRank(tier)]?.color ?? "#666";

const CATEGORIES = ["Finishing", "Shooting", "Playmaking", "Defense", "Physical"];

const sectionProps = {
  as: "section" as const,
  padding: { base: "10px", md: "20px" },
  borderRadius: "md",
  w: "full",
  mt: 5,
  bg: "#26262640",
  boxShadow: "lg",
  border: "1px solid #000",
};

/** 2K rating history, this season's movement and badges for the current player. */
const Player2KProfile = () => {
  const slug = usePlayerAttributesStore((s) => s.playerRating?.slug);
  const firstColor = usePlayerStore((s) => s.firstColor) || ORANGE;
  const { data, isLoading, isError } = usePlayer2k(slug);

  if (!slug || isError) return null;
  if (isLoading || !data)
    return (
      <Box {...sectionProps}>
        <Skeleton h="300px" borderRadius="md" />
      </Box>
    );

  return (
    <>
      {data.ratingHistory.length > 1 && (
        <Box {...sectionProps}>
          <RatingHistory data={data.ratingHistory} movement={data.seasonMovement} color={firstColor} />
        </Box>
      )}
      {data.badges.length > 0 && (
        <Box {...sectionProps}>
          <Badges badges={data.badges} counts={data.badgeCounts} />
        </Box>
      )}
    </>
  );
};

const RatingHistory = ({
  data,
  movement,
  color,
}: {
  data: { gameVersion: string; overall: number }[];
  movement: { label: string; overall: number }[];
  color: string;
}) => {
  const history = [...data].reverse(); // oldest first, left to right
  const values = history.map((h) => h.overall);
  const peak = Math.max(...values);
  const isMobile = window.innerWidth <= 768;

  return (
    <>
      <Flex justify="space-between" align="baseline" wrap="wrap" gap={2} mb={4}>
        <Heading as="h3" fontSize={{ base: "lg", md: "xl" }}>
          2K Rating History
        </Heading>
        <Text fontSize="sm" color="gray.400">
          Peak {peak} · {history.length} editions
        </Text>
      </Flex>
      <Box h={{ base: "220px", md: "300px" }}>
        <Line
          data={{
            labels: history.map((h) => h.gameVersion),
            datasets: [
              {
                data: values,
                borderColor: color,
                backgroundColor: rgba(color, 0.2),
                pointBackgroundColor: values.map((v) => (v === peak ? ORANGE : color)),
                pointRadius: isMobile ? 3 : 5,
                pointHoverRadius: 7,
                borderWidth: 3,
                tension: 0.3,
              },
            ],
          }}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              x: { ticks: { color: "#ccc", font: { size: isMobile ? 9 : 12 } }, grid: { display: false } },
              y: {
                ticks: { color: "#ccc", stepSize: 5 },
                grid: { color: "rgba(255,255,255,0.08)" },
                suggestedMin: Math.max(40, Math.min(...values) - 3),
                suggestedMax: Math.min(99, peak + 2),
              },
            },
            plugins: {
              legend: { display: false },
              datalabels: {
                display: !isMobile,
                align: "top",
                anchor: "end",
                color: "#fff",
                font: { size: 11, weight: "bold" },
              },
              tooltip: {
                displayColors: false,
                callbacks: { label: (ctx) => `Overall: ${ctx.parsed.y}` },
              },
            },
          }}
        />
      </Box>

      {movement.length > 1 && (
        <Box mt={6}>
          <Text fontWeight="bold" mb={2}>
            This season
          </Text>
          <Flex gap={2} wrap="wrap">
            {movement.map((m, i) => {
              const change = i === 0 ? 0 : m.overall - movement[i - 1].overall;
              return (
                <Box key={m.label} bg="#1f1f1f" border="1px solid #333" borderRadius="md" px={3} py={2} minW="110px">
                  <Text fontSize="xs" color="gray.400" noOfLines={1}>
                    {m.label.replace(/^NBA 2K\d+ /, "")}
                  </Text>
                  <Text fontSize="lg" fontWeight="bold">
                    {m.overall}
                    {change !== 0 && (
                      <Text as="span" fontSize="sm" ml={2} color={change > 0 ? "green.300" : "red.300"}>
                        {change > 0 ? `▲${change}` : `▼${-change}`}
                      </Text>
                    )}
                  </Text>
                </Box>
              );
            })}
          </Flex>
        </Box>
      )}
    </>
  );
};

const Badges = ({
  badges,
  counts,
}: {
  badges: Badge2K[];
  counts: Record<string, number>;
}) => {
  const byCategory = CATEGORIES.map((category) => ({
    category,
    badges: badges
      .filter((b) => b.category === category)
      .sort((a, b) => tierRank(a.tier) - tierRank(b.tier) || a.name.localeCompare(b.name)),
  }));
  // Any category the API adds later still shows up.
  const other = badges.filter((b) => !CATEGORIES.includes(b.category));
  if (other.length) byCategory.push({ category: "Other", badges: other });

  return (
    <>
      <Flex justify="space-between" align="center" wrap="wrap" gap={3} mb={4}>
        <Heading as="h3" fontSize={{ base: "lg", md: "xl" }}>
          2K Badges{" "}
          <Text as="span" color="gray.400" fontSize="md">
            ({badges.length})
          </Text>
        </Heading>
        <Wrap spacing={2}>
          {TIERS.filter((t) => counts[t.key] > 0).map((t) => (
            <WrapItem key={t.key}>
              <Badge bg={t.color} color="white" px={2} py={1} borderRadius="md" textTransform="none">
                {counts[t.key]} {t.tier}
              </Badge>
            </WrapItem>
          ))}
        </Wrap>
      </Flex>

      <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={5}>
        {byCategory
          .filter((c) => c.badges.length > 0)
          .map((c) => (
            <Box key={c.category}>
              <Text fontWeight="bold" color={ORANGE} mb={2} textTransform="uppercase" fontSize="sm" letterSpacing="wide">
                {c.category}
              </Text>
              {c.badges.map((b) => (
                <Tooltip key={b.name} label={b.description} hasArrow placement="top" openDelay={150}>
                  <Flex
                    align="center"
                    gap={3}
                    py={1.5}
                    px={2}
                    borderRadius="md"
                    borderLeft={`4px solid ${tierColor(b.tier)}`}
                    bg="#1f1f1f"
                    mb={1.5}
                    cursor="default"
                  >
                    <BadgeIcon src={b.imageUrl} color={tierColor(b.tier)} />
                    <Box flex="1" minW={0}>
                      <Text fontSize="sm" fontWeight="semibold" noOfLines={1}>
                        {b.name}
                      </Text>
                      <Text fontSize="xs" color={tierColor(b.tier)}>
                        {b.tier}
                      </Text>
                    </Box>
                  </Flex>
                </Tooltip>
              ))}
            </Box>
          ))}
      </SimpleGrid>
    </>
  );
};

/** Badge artwork (hosted by 2kratings.com); a tier-colored dot if it fails to load. */
const BadgeIcon = ({ src, color }: { src: string; color: string }) => {
  const [failed, setFailed] = useState(false);
  if (failed || !src) return <Box boxSize="32px" flexShrink={0} borderRadius="full" bg={color} />;
  return (
    <Image
      src={src}
      alt=""
      boxSize="32px"
      flexShrink={0}
      objectFit="contain"
      loading="lazy"
      ignoreFallback
      onError={() => setFailed(true)}
    />
  );
};

export default Player2KProfile;
