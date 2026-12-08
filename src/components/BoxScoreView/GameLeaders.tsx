import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { espnHeadshot } from "../../utils/games";
import { panel } from "../Home/panel";
import { Side, topIn } from "./stats";

const CATS = [
  { col: "PTS", label: "Points" },
  { col: "REB", label: "Rebounds" },
  { col: "AST", label: "Assists" },
];

/** Points, rebounds and assists leaders for both teams. */
const GameLeaders = ({ away, home }: { away: Side; home: Side }) => (
  <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap={{ base: 2.5, md: 4 }}>
    {CATS.map(({ col, label }) => (
      <Box key={col} {...panel} px={4} py={3}>
        <Text fontSize="11px" fontWeight={700} color="gray.400" textTransform="uppercase" letterSpacing="0.06em" mb={2}>
          {label}
        </Text>
        <Grid templateColumns="1fr 1fr" gap={3}>
          {[away, home].map((s) => {
            const top = topIn(s.players, col);
            if (!top) return <span key={s.abv} />;
            return (
              <Flex key={s.abv} align="center" gap={2.5} minW={0}>
                <Box w="40px" h="30px" flex="none" borderRadius="6px" overflow="hidden" bg="#1b1c20" borderBottom={`2px solid ${s.color}`}>
                  <Image src={espnHeadshot(top.a.athlete.id)} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" />
                </Box>
                <Box minW={0}>
                  <Text fontSize="20px" fontWeight={700} lineHeight={1}>
                    {top.v}
                  </Text>
                  <Text fontSize="12px" color="gray.300" noOfLines={1}>
                    {top.a.athlete.shortName}
                  </Text>
                </Box>
              </Flex>
            );
          })}
        </Grid>
      </Box>
    ))}
  </Grid>
);

export default GameLeaders;
