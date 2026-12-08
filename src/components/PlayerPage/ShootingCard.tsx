import { Box, Grid, Heading, Text } from "@chakra-ui/react";
import Stats, { Stat } from "../../entities/Stats";
import { panel } from "../Home/panel";
import { pct1 } from "./playerData";

/** Made-attempted per game and efficiency, this season next to career. */
const ShootingCard = ({ stats, career }: { stats?: Stats; career?: Stat & { effectiveFieldGoalPercentage?: string } }) => {
  if (!stats || !Number(stats.gamesPlayed)) return null;
  const c = career;
  const rows: [string, string, string][] = [
    ["Field goals", `${stats.fgm}-${stats.fga}`, c ? `${c.fieldGoalsMadePerGame}-${c.fieldGoalAttemptsPerGame}` : "—"],
    ["Threes", `${stats.tptfgm}-${stats.tptfga}`, c ? `${c.threePointFieldGoalsMadePerGame}-${c.threePointFieldGoalAttemptsPerGame}` : "—"],
    ["Free throws", `${stats.ftm}-${stats.fta}`, c ? `${c.freeThrowsMadePerGame}-${c.freeThrowAttemptsPerGame}` : "—"],
    ["Effective FG%", pct1(stats.effectiveShootingPercentage) || "—", pct1(c?.effectiveFieldGoalPercentage) || "—"],
    ["True shooting %", pct1(stats.trueShootingPercentage) || "—", "—"],
  ];
  return (
    <Box {...panel} px={{ base: 3.5, md: 5 }} py={{ base: 3.5, md: "18px" }}>
      <Heading as="h2" fontSize={{ base: "17px", md: "18px" }} fontWeight={700}>
        Shooting
      </Heading>
      <Grid templateColumns="1fr 76px 70px" fontSize="12px" color="gray.400" mt={1} mb={1}>
        <span>Per game</span>
        <Text textAlign="right">This season</Text>
        <Text textAlign="right">Career</Text>
      </Grid>
      {rows.map(([k, now, car]) => (
        <Grid key={k} templateColumns="1fr 76px 70px" py={2} borderTop="1px solid #33343a" fontSize={{ base: "13px", md: "14px" }}>
          <Text color="gray.300">{k}</Text>
          <Text textAlign="right" fontWeight={700}>
            {now}
          </Text>
          <Text textAlign="right" color="gray.400">
            {car}
          </Text>
        </Grid>
      ))}
    </Box>
  );
};

export default ShootingCard;
