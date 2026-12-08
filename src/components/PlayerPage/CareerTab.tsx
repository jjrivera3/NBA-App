import { Box, Flex, Grid, Heading, Text } from "@chakra-ui/react";
import { Stat } from "../../entities/Stats";
import { ORANGE, panel } from "../Home/panel";
import { careerRows } from "./careerRows";

const COLS = { base: "64px repeat(7, 1fr)", md: "90px 70px repeat(8, 1fr)" };
const cell = (v: string | number, extra = {}) => (
  <Text textAlign="right" {...extra}>
    {v}
  </Text>
);

/** Every season's per-game line, the best one highlighted, and the career line. */
const CareerTab = ({ stats }: { stats: Stat[] }) => {
  const { seasons, career, best } = careerRows(stats);
  if (!seasons.length) return <Text color="gray.400">No career stats yet.</Text>;

  const head = ["GP", "MIN", "PTS", "REB", "AST", "FG%", "3P%", "FT%"];
  return (
    <Box {...panel} px={{ base: 0, md: "22px" }} pt={{ base: 2, md: "18px" }} pb={2}>
      <Flex justify="space-between" align="baseline" mb={2} px={{ base: 3.5, md: 0 }} display={{ base: "none", md: "flex" }}>
        <Heading as="h2" fontSize="20px" fontWeight={700}>
          Career{" "}
          <Text as="span" fontSize="15px" fontWeight={500} color="gray.400">
            · per game, regular season
          </Text>
        </Heading>
        <Text fontSize="13px" color="gray.400">
          <Box as="span" display="inline-block" boxSize="10px" borderRadius="2px" bg="rgba(248,153,29,0.35)" mr={1.5} />
          Best season
        </Text>
      </Flex>
      <Box overflowX="auto">
        <Box minW={{ base: "560px", md: 0 }}>
          <Grid templateColumns={COLS} px={{ base: 3.5, md: 2.5 }} py={2.5} fontSize="12px" fontWeight={600} color="gray.400" borderBottom="1px solid #33343a">
            <span>SEASON</span>
            <Box as="span" display={{ base: "none", md: "block" }}>TEAM</Box>
            {head.map((h) => (
              <Text key={h} textAlign="right" display={{ base: h === "MIN" ? "none" : "block", md: "block" }}>
                {h}
              </Text>
            ))}
          </Grid>
          {seasons.map((s) => {
            const top = s === best;
            return (
              <Grid
                key={s.season + s.team}
                templateColumns={COLS}
                px={{ base: 3.5, md: 2.5 }}
                py={2}
                fontSize={{ base: "13px", md: "14px" }}
                borderBottom="1px solid #303137"
                bg={top ? "rgba(248,153,29,0.14)" : "transparent"}
                color={s.partial ? "gray.400" : "white"}
              >
                <Text fontWeight={600} pl={s.partial ? 3 : 0}>
                  {s.partial ? s.team : s.season}
                </Text>
                <Text display={{ base: "none", md: "block" }} color="gray.400">
                  {s.team}
                </Text>
                {cell(s.gp)}
                {cell(s.mins, { display: { base: "none", md: "block" } })}
                {cell(s.pts.toFixed(1), { fontWeight: 700, color: top ? ORANGE : undefined })}
                {cell(s.reb)}
                {cell(s.ast)}
                {cell(s.fg)}
                {cell(s.tp)}
                {cell(s.ft)}
              </Grid>
            );
          })}
          {career && (
            <Grid templateColumns={COLS} px={{ base: 3.5, md: 2.5 }} py={3} fontSize={{ base: "13px", md: "14px" }} fontWeight={700}>
              <span>Career</span>
              <Box as="span" display={{ base: "none", md: "block" }} />
              {cell(String(career.gamesPlayed))}
              {cell(String(career.minutesPerGame), { display: { base: "none", md: "block" } })}
              {cell(String(career.pointsPerGame))}
              {cell(String(career.totalReboundsPerGame))}
              {cell(String(career.assistsPerGame))}
              {cell(String(career.fieldGoalPercentage))}
              {cell(String(career.threePointFieldGoalPercentage))}
              {cell(String(career.freeThrowPercentage))}
            </Grid>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default CareerTab;
