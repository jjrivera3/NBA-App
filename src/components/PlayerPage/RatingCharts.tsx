import { Box, Flex, Grid, Heading, Text } from "@chakra-ui/react";
import { ReactNode } from "react";
import Player2K from "../../entities/Player2K";
import { RatingProfile } from "../../utils/ratingProfile";
import { ordinal } from "../../utils/teams";
import { ORANGE, panel } from "../Home/panel";
import RatingRadar from "../RatingRadar";
import { GREEN, RED } from "../StatStrip";

const BLUE = "#6ea8ff";

/** Bar color for a percentile. */
const pctColor = (p: number) => (p >= 80 ? "#68d391" : p >= 50 ? "#4fd1c5" : p >= 25 ? "#ecc94b" : "#fc8181");

export const Card = ({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) => (
  <Box as="section" {...panel} px={{ base: 3.5, md: "18px" }} py={{ base: 3.5, md: 4 }} minW={0}>
    <Flex justify="space-between" align="baseline" gap={3} mb={3}>
      <Heading as="h2" fontSize={{ base: "16px", md: "18px" }} fontWeight={700}>
        {title}
      </Heading>
      {aside}
    </Flex>
    {children}
  </Box>
);

const Legend = ({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) => (
  <Flex align="center" gap={1.5}>
    <Box w="14px" borderTop={`${dashed ? 2 : 3}px ${dashed ? "dashed" : "solid"} ${color}`} />
    {label}
  </Flex>
);

/** His six category averages against the average player at his position. */
export const RadarCard = ({ profile, name }: { profile: RatingProfile; name: string }) => (
  <Card
    title="Category radar"
    aside={
      <Flex gap={3} fontSize="12px" color="gray.400">
        <Legend color={BLUE} label={name} />
        <Legend color={ORANGE} label={`${profile.peerLabel === "players" ? "League" : profile.peerLabel.replace(/s$/, "")} avg`} dashed />
      </Flex>
    }
  >
    <RatingRadar
      axes={profile.groups.map((g) => g.name)}
      showValues
      series={[
        { label: "avg", values: profile.groups.map((g) => g.average), color: ORANGE, dashed: true },
        { label: name, values: profile.groups.map((g) => g.value), color: BLUE },
      ]}
      readout={(i) => {
        const g = profile.groups[i];
        const diff = g.value - g.average;
        return (
          <>
            <Text as="strong" color={ORANGE}>
              {g.name}
            </Text>{" "}
            {g.value} · avg {g.average}{" "}
            <Text as="strong" color={diff >= 0 ? GREEN : RED}>
              ({diff > 0 ? "+" : ""}
              {diff})
            </Text>{" "}
            · {ordinal(g.pct)} pctl
          </>
        );
      }}
    />
  </Card>
);

/** Percentile bars for overall and each category, with the median marked. */
export const PercentileCard = ({ profile }: { profile: RatingProfile }) => (
  <Card
    title={`Percentile vs ${profile.peerLabel}`}
    aside={
      <Text fontSize="12px" color="gray.400" whiteSpace="nowrap">
        {profile.peerCount} {profile.peerName}
      </Text>
    }
  >
    <Flex direction="column" gap={3} mt={1}>
      {[profile.overall, ...profile.groups].map((g) => (
        <Grid key={g.name} templateColumns="92px 1fr 30px" alignItems="center" gap={2.5} fontSize="13px">
          <Text color="gray.300">{g.name}</Text>
          <Box position="relative" h="8px" bg="#1f2025" borderRadius="4px">
            <Box h="100%" w={`${Math.max(g.pct, 2)}%`} bg={pctColor(g.pct)} borderRadius="4px" />
            <Box position="absolute" left="50%" top="-3px" w="2px" h="14px" bg="gray.500" />
          </Box>
          <Text fontWeight={700} textAlign="right" color={pctColor(g.pct)}>
            {g.pct}
          </Text>
        </Grid>
      ))}
    </Flex>
    <Text mt={3.5} fontSize="12px" color="gray.500">
      <Box as="span" display="inline-block" w="2px" h="10px" bg="gray.500" verticalAlign="middle" mr={1.5} />
      Median · 100 = best of the {profile.peerName}
    </Text>
  </Card>
);

/** "NBA 2K27 Launch Rating" → "Launch", "Nov. 5, 2026" → "Nov 5". */
const updateLabel = (label: string) => (/launch/i.test(label) ? "Launch" : label.replace(/,?\s*\d{4}$/, "").replace(".", ""));

/** Every ratings update this season: a line, then the list. */
export const SeasonCard = ({ p2k }: { p2k: Player2K }) => {
  const moves = p2k.seasonMovement;
  const values = moves.map((m) => m.overall);
  const lo = Math.min(...values) - 1;
  const hi = Math.max(Math.max(...values) + 1, lo + 5);
  const x = (i: number) => 4 + (i * 92) / Math.max(moves.length - 1, 1); // % across
  const y = (v: number) => 88 - ((v - lo) / (hi - lo)) * 76; // % down
  const change = values[values.length - 1] - values[0];
  const edition = p2k.ratingHistory[0]?.gameVersion ?? "2K";

  return (
    <Card
      title={`${edition} season`}
      aside={
        <Text fontSize="13px" fontWeight={600} color={change > 0 ? GREEN : change < 0 ? RED : "gray.400"}>
          {change ? `${change > 0 ? "+" : ""}${change} since launch` : "No change since launch"}
        </Text>
      }
    >
      <Box position="relative" h="120px" mx={2} mt={5}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
          <line x1="0" x2="100" y1="100" y2="100" stroke="#33343a" vectorEffect="non-scaling-stroke" />
          <polyline
            points={moves.map((m, i) => `${x(i)},${y(m.overall)}`).join(" ")}
            fill="none"
            stroke={BLUE}
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {moves.map((m, i) => {
          const last = i === moves.length - 1;
          return (
            <Box key={m.label} position="absolute" left={`${x(i)}%`} top={`${y(m.overall)}%`}>
              <Box boxSize="9px" borderRadius="full" bg={last ? ORANGE : "white"} transform="translate(-50%, -50%)" />
              <Text position="absolute" bottom="10px" left="0" transform="translateX(-50%)" fontSize="13px" fontWeight={700} color={last ? ORANGE : "white"}>
                {m.overall}
              </Text>
            </Box>
          );
        })}
      </Box>
      <Flex justify="space-between" mt={2} fontSize="11px" color="gray.500">
        {moves.map((m) => (
          <Text key={m.label}>{updateLabel(m.label)}</Text>
        ))}
      </Flex>
      <Box mt={4}>
        {[...moves].reverse().map((m, i, list) => {
          const prev = list[i + 1];
          const d = prev ? m.overall - prev.overall : null;
          return (
            <Flex key={m.label} justify="space-between" py={1.5} borderTop="1px solid #303137" fontSize="13px">
              <Text color="gray.300">{updateLabel(m.label)}</Text>
              <Text>
                <Text as="strong">{m.overall}</Text>
                <Text as="span" ml={2} fontSize="12px" color={d ? (d > 0 ? GREEN : RED) : "gray.500"}>
                  {d === null ? "launch rating" : d ? `${d > 0 ? "+" : ""}${d}` : "no change"}
                </Text>
              </Text>
            </Flex>
          );
        })}
      </Box>
    </Card>
  );
};
