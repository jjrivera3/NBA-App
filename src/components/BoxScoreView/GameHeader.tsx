import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { BoxScoreGameInfo } from "../../entities/BoxScoreTypes";
import { forWhiteText } from "../../utils/color";
import { gamePhase } from "../../utils/games";
import { teamLogo } from "../../utils/teamLogo";
import { ORANGE } from "../Home/panel";
import { Side } from "./stats";

const PERIOD = (i: number) => (i < 4 ? String(i + 1) : `OT${i > 4 ? i - 3 : ""}`);

/** Scores, records and status over two team-color gradients. */
const GameHeader = ({ away, home, game }: { away: Side; home: Side; game?: BoxScoreGameInfo }) => {
  const phase = game ? gamePhase(game.status) : "final";
  const final = phase === "final";
  const status = final ? "Final" : game?.status.shortDetail ?? "";
  const periods = Math.max(away.linescores.length, home.linescores.length);
  const lost = (s: Side, o: Side) => final && s.score < o.score;

  const team = (s: Side, o: Side, right?: boolean) => (
    <Flex align="center" gap={{ base: 2.5, md: 5 }} direction={{ base: "row", md: right ? "row-reverse" : "row" }} minW={0}>
      <Image src={teamLogo(s.abv, 160)} alt="" boxSize={{ base: "44px", md: "84px" }} flex="none" />
      <Box textAlign={{ base: "left", md: right ? "right" : "left" }} minW={0}>
        <Text fontSize={{ base: "15px", md: "24px" }} fontWeight={700} lineHeight={1.15} noOfLines={1}>
          {s.name}
        </Text>
        <Text fontSize={{ base: "12px", md: "14px" }} color="whiteAlpha.800">
          {s.record}
          {s.record ? " · " : ""}
          {s.homeAway === "home" ? "Home" : "Away"}
        </Text>
      </Box>
      <Text
        ml={{ base: "auto", md: right ? 0 : "auto" }}
        mr={{ base: 0, md: right ? "auto" : 0 }}
        fontSize={{ base: "30px", md: "52px" }}
        fontWeight={lost(s, o) ? 500 : 800}
        color={lost(s, o) ? "gray.400" : "white"}
        lineHeight={1}
        px={{ base: 1, md: 3 }}
      >
        {s.score}
      </Text>
    </Flex>
  );

  return (
    <Box
      as="section"
      borderRadius="14px"
      border="1px solid #2c2d33"
      overflow="hidden"
      bg={`linear-gradient(90deg, ${forWhiteText(away.color)}b3 0%, #1b1c20 38%, #1b1c20 62%, ${forWhiteText(home.color)}b3 100%)`}
    >
      <Grid
        templateColumns={{ base: "1fr", md: "1fr auto 1fr" }}
        alignItems="center"
        gap={{ base: 3, md: 6 }}
        px={{ base: 4, md: 8 }}
        py={{ base: 4, md: 7 }}
      >
        {team(away, home)}
        <Flex direction="column" align="center" gap={2} order={{ base: -1, md: 0 }}>
          <Flex align="center" gap={2}>
            {phase === "live" && <Box boxSize="7px" borderRadius="50%" bg="#fc8181" />}
            <Text fontSize="13px" fontWeight={700} letterSpacing="0.06em" textTransform="uppercase" color={phase === "live" ? "#fc8181" : final ? "white" : ORANGE}>
              {status}
            </Text>
          </Flex>
          {periods > 0 && (
            <Grid
              templateColumns={`40px repeat(${periods}, 28px)`}
              fontSize="12px"
              textAlign="center"
              color="gray.300"
              rowGap={0.5}
              display={{ base: "none", md: "grid" }}
            >
              <span />
              {Array.from({ length: periods }, (_, i) => (
                <Text key={i} color="gray.500" fontWeight={600}>
                  {PERIOD(i)}
                </Text>
              ))}
              {[away, home].map((s) => (
                <Box display="contents" key={s.abv}>
                  <Text textAlign="left" fontWeight={600} color="white">
                    {s.abv}
                  </Text>
                  {Array.from({ length: periods }, (_, i) => (
                    <Text key={i}>{s.linescores[i] ?? ""}</Text>
                  ))}
                </Box>
              ))}
            </Grid>
          )}
        </Flex>
        {team(home, away, true)}
      </Grid>
    </Box>
  );
};

export default GameHeader;
