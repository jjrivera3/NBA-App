import { Box, Flex, Grid, Text } from "@chakra-ui/react";
import Stats from "../../entities/Stats";
import { seasonLabel } from "../../utils/season";
import { ORANGE, panel } from "../Home/panel";
import { pct1 } from "./playerData";

/** This season's averages in one row (two on phones). */
const SeasonStrip = ({ stats }: { stats?: Stats }) => {
  const gp = Number(stats?.gamesPlayed) || 0;
  const items: [string, string][] = [
    ["PTS", stats?.pts ?? ""],
    ["REB", stats?.reb ?? ""],
    ["AST", stats?.ast ?? ""],
    ["FG%", pct1(stats?.fgp)],
    ["3P%", pct1(stats?.tptfgp)],
    ["FT%", pct1(stats?.ftp)],
    ["TS%", pct1(stats?.trueShootingPercentage)],
  ];
  const label = (
    <Flex justify="space-between" align="baseline" direction={{ base: "row", md: "column" }}>
      <Text fontSize={{ base: "11px", md: "12px" }} fontWeight={700} color={ORANGE} textTransform="uppercase" letterSpacing="0.06em">
        {seasonLabel()}
      </Text>
      <Text fontSize={{ base: "12px", md: "13px" }} color="gray.400">
        {gp ? `${gp} game${gp === 1 ? "" : "s"} · ${stats?.mins} min` : "No games yet"}
      </Text>
    </Flex>
  );

  return (
    <Box {...panel} px={{ base: 3.5, md: "22px" }} py={{ base: 3, md: 4 }}>
      <Grid templateColumns={{ base: "repeat(4, 1fr)", md: "170px repeat(7, 1fr)" }} alignItems="center" rowGap={2.5}>
        <Box gridColumn={{ base: "1 / -1", md: "auto" }}>{label}</Box>
        {items.map(([k, v]) => (
          <Box key={k} textAlign="center" borderLeft={{ base: "none", md: "1px solid #33343a" }}>
            <Text fontSize={{ base: "21px", md: "28px" }} fontWeight={700} lineHeight={1.15}>
              {gp ? v || "—" : "—"}
            </Text>
            <Text fontSize={{ base: "11px", md: "12px" }} fontWeight={600} color="gray.400">
              {k}
            </Text>
          </Box>
        ))}
      </Grid>
    </Box>
  );
};

export default SeasonStrip;
