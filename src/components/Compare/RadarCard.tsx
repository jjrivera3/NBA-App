import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import Player from "../../entities/Player";
import Ratings from "../../entities/Ratings";
import { GROUP_NAMES, SIDE_COLORS, groupAverage } from "../../utils/compare";
import { panel } from "../Home/panel";

const CX = 180, CY = 168, R = 115;
const point = (i: number, f: number) => {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / GROUP_NAMES.length;
  return [CX + Math.cos(a) * R * f, CY + Math.sin(a) * R * f];
};
// Scale 40–100 so two good players' shapes are easy to tell apart.
const scale = (v: number) => Math.max(0.05, (v - 40) / 60);
const polygon = (f: (i: number) => number) => GROUP_NAMES.map((_, i) => point(i, f(i)).join(",")).join(" ");

/** Both players' 2K group averages on one radar. */
const RadarCard = ({ left, right }: { left: Player; right: Player }) => {
  const sides = [left, right].map((p) => p.rating).filter(Boolean) as Ratings[];
  return (
    <Box {...panel} px={6} py={4} h="100%">
      <Heading as="h2" fontSize="20px" fontWeight={700}>
        2K profile
      </Heading>
      <Flex gap={4} fontSize="13px" color="gray.300" mt={1.5}>
        {[left, right].map((p, i) => (
          <Flex key={i} align="center" gap={1.5}>
            <Box boxSize="10px" borderRadius="2px" bg={SIDE_COLORS[i]} />
            {p.espnName.split(" ").slice(1).join(" ") || p.espnName}
          </Flex>
        ))}
      </Flex>
      {sides.length < 2 ? (
        <Text mt={6} fontSize="14px" color="gray.400">
          2K ratings aren't available for both players.
        </Text>
      ) : (
        <svg viewBox="-20 0 400 330" width="100%" role="img" aria-label="Radar chart of 2K group averages">
          {[1, 0.66, 0.33].map((f) => (
            <polygon key={f} points={polygon(() => f)} fill="none" stroke="#3a3b42" />
          ))}
          {sides.map((r, s) => (
            <polygon
              key={s}
              points={polygon((i) => scale(groupAverage(r, GROUP_NAMES[i])))}
              fill={SIDE_COLORS[s]}
              fillOpacity={0.22}
              stroke={SIDE_COLORS[s]}
              strokeWidth={2}
            />
          ))}
          {GROUP_NAMES.map((g, i) => {
            const [x, y] = point(i, 1.14);
            return (
              <text key={g} x={x} y={y + 4} textAnchor={Math.abs(x - CX) < 5 ? "middle" : x > CX ? "start" : "end"} fill="#c9c9cf" fontSize="12">
                {g}
              </text>
            );
          })}
        </svg>
      )}
    </Box>
  );
};

export default RadarCard;
