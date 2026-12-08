import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { teamLogo } from "../../utils/teamLogo";
import { fromTank01Abv } from "../../utils/teams";
import { ORANGE } from "../Home/panel";
import { GameRow } from "./playerData";

const COLS = "110px 1fr 104px 46px 46px 46px 46px 64px 64px 48px";
const dateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });

const resultColor = (r?: string) => (r === "W" ? "#68d391" : r === "L" ? "#fc8181" : "gray.400");
const opp = (g: GameRow) => `${g.home ? "vs" : "@"} ${fromTank01Abv(g.opponent)}`;

/** Game-by-game lines: a table on desktop, compact rows on phones. */
const GameLog = ({ rows }: { rows: GameRow[] }) => {
  if (!rows.length) return <Text color="gray.400" py={3}>No games this season yet.</Text>;
  return (
    <>
      {/* Desktop */}
      <Box display={{ base: "none", md: "block" }}>
        <Grid templateColumns={COLS} gap="0 6px" px={1.5} py={2} fontSize="12px" fontWeight={600} color="gray.400" borderBottom="1px solid #33343a">
          <span>DATE</span>
          <span>OPP</span>
          <span>RESULT</span>
          {["MIN", "PTS", "REB", "AST", "FG", "3PT", "+/-"].map((h) => (
            <Text key={h} textAlign="right">
              {h}
            </Text>
          ))}
        </Grid>
        {rows.map((g, i) => (
          <Grid key={g.gameID} templateColumns={COLS} gap="0 6px" alignItems="center" px={1.5} py={2.5} fontSize="14px" borderTop={i ? "1px solid #303137" : "none"}>
            <Text color="gray.300">{dateFmt.format(g.date)}</Text>
            <Flex align="center" gap={2} fontWeight={600}>
              <Image src={teamLogo(g.opponent)} alt="" boxSize="24px" />
              {opp(g)}
            </Flex>
            <Text>
              <Text as="span" fontWeight={700} color={resultColor(g.result)}>
                {g.result ?? ""}
              </Text>{" "}
              <Text as="span" fontSize="13px" color="gray.400">
                {g.score ?? ""}
              </Text>
            </Text>
            <Text textAlign="right" color="gray.300">{g.mins}</Text>
            <Text textAlign="right" fontWeight={700} color={g.pts >= 40 ? ORANGE : "white"}>{g.pts}</Text>
            <Text textAlign="right">{g.reb}</Text>
            <Text textAlign="right">{g.ast}</Text>
            <Text textAlign="right" color="gray.300">{g.fg}</Text>
            <Text textAlign="right" color="gray.300">{g.tp}</Text>
            <Text textAlign="right" color={g.plusMinus.startsWith("-") ? "#fc8181" : "gray.300"}>{g.plusMinus}</Text>
          </Grid>
        ))}
      </Box>

      {/* Phone */}
      <Box display={{ base: "block", md: "none" }}>
        {rows.map((g, i) => (
          <Grid key={g.gameID} templateColumns="28px 1fr auto" gap={2.5} alignItems="center" py={2.5} borderTop={i ? "1px solid #303137" : "none"}>
            <Image src={teamLogo(g.opponent)} alt="" boxSize="26px" />
            <Box minW={0}>
              <Text fontSize="14px" fontWeight={600} noOfLines={1}>
                {opp(g)}{" "}
                <Text as="span" fontSize="12px" fontWeight={400} color="gray.400">
                  {dateFmt.format(g.date)}
                </Text>
              </Text>
              <Text fontSize="12px" color="gray.400" noOfLines={1}>
                <Text as="span" fontWeight={700} color={resultColor(g.result)}>
                  {g.result ?? ""}
                </Text>{" "}
                {[g.score, `${g.mins} min`, `${g.fg} FG`].filter(Boolean).join(" · ")}
              </Text>
            </Box>
            <Box textAlign="right" fontSize="13px" color="gray.300">
              <Text>
                <Text as="span" fontSize="18px" fontWeight={700} color={g.pts >= 40 ? ORANGE : "white"}>
                  {g.pts}
                </Text>{" "}
                pts
              </Text>
              <Text>
                {g.reb} reb · {g.ast} ast
              </Text>
            </Box>
          </Grid>
        ))}
      </Box>
    </>
  );
};

export default GameLog;
