import { Box, Flex, Heading, Text } from "@chakra-ui/react";
import Player from "../../entities/Player";
import Ratings from "../../entities/Ratings";
import { GROUP_NAMES, SIDE_COLORS, groupAverage } from "../../utils/compare";
import { ORANGE, panel } from "../Home/panel";
import RatingRadar from "../RatingRadar";
import { GREEN } from "../StatStrip";

const lastName = (p: Player) => p.espnName.split(" ").slice(1).join(" ") || p.espnName;

/** Both players' 2K group averages on one radar; pick a category to compare. */
const RadarCard = ({ left, right }: { left: Player; right: Player }) => {
  const players = [left, right];
  const sides = players.map((p) => p.rating).filter(Boolean) as Ratings[];
  return (
    <Box {...panel} px={6} py={4} h="100%">
      <Heading as="h2" fontSize="20px" fontWeight={700}>
        2K profile
      </Heading>
      <Flex gap={4} fontSize="13px" color="gray.300" mt={1.5}>
        {players.map((p, i) => (
          <Flex key={i} align="center" gap={1.5}>
            <Box boxSize="10px" borderRadius="2px" bg={SIDE_COLORS[i]} />
            {lastName(p)}
          </Flex>
        ))}
      </Flex>
      {sides.length < 2 ? (
        <Text mt={6} fontSize="14px" color="gray.400">
          2K ratings aren't available for both players.
        </Text>
      ) : (
        <Box mt={2}>
          <RatingRadar
            axes={GROUP_NAMES}
            min={40}
            series={sides.map((r, i) => ({ label: lastName(players[i]), values: GROUP_NAMES.map((g) => groupAverage(r, g)), color: SIDE_COLORS[i] }))}
            readout={(i) => {
              const [a, b] = sides.map((r) => groupAverage(r, GROUP_NAMES[i]));
              const ahead = a > b ? lastName(left) : lastName(right);
              return (
                <>
                  <Text as="strong" color={ORANGE}>
                    {GROUP_NAMES[i]}
                  </Text>{" "}
                  ·{" "}
                  <Text as="span" color={SIDE_COLORS[0]} fontWeight={a >= b ? 700 : 400}>
                    {lastName(left)} {a}
                  </Text>{" "}
                  ·{" "}
                  <Text as="span" color={SIDE_COLORS[1]} fontWeight={b >= a ? 700 : 400}>
                    {lastName(right)} {b}
                  </Text>{" "}
                  <Text as="strong" color={GREEN} whiteSpace="nowrap">
                    {a === b ? "(even)" : `(+${Math.abs(a - b)} ${ahead})`}
                  </Text>
                </>
              );
            }}
          />
        </Box>
      )}
    </Box>
  );
};

export default RadarCard;
