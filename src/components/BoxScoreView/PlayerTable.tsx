import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { Player } from "../../entities/BoxScoreTypes";
import { espnHeadshot } from "../../utils/games";
import { teamPath } from "../../utils/teams";
import { ORANGE, panel } from "../Home/panel";
import { Athlete, COLUMNS, pct, statOf } from "./stats";

const HIGHS = ["PTS", "REB", "AST"];
const NAME_W = { base: "128px", md: "220px" };
const cell = { px: { base: 2, md: 2.5 }, py: 2, textAlign: "center" as const, whiteSpace: "nowrap" as const, fontSize: { base: "13px", md: "14px" } };
const sticky = { position: "sticky" as const, left: 0, zIndex: 1, bg: "#26272c", textAlign: "left" as const, w: NAME_W, minW: NAME_W, maxW: NAME_W };

/** One team's players: starters, bench, totals and who didn't play. */
const PlayerTable = ({ players }: { players: Player }) => {
  const g = players.statistics[0];
  const abv = players.team.abbreviation;
  const val = (a: Athlete, col: string) => statOf(g.names, a.stats, col);
  const played = g.athletes.filter((a) => !a.didNotPlay && a.stats.length);
  const out = g.athletes.filter((a) => a.didNotPlay || !a.stats.length);
  const highs = Object.fromEntries(HIGHS.map((c) => [c, Math.max(...played.map((a) => Number(val(a, c)) || 0))]));
  const starters = played.filter((a) => a.starter);
  const bench = played.filter((a) => !a.starter);
  const groups = starters.length ? [{ title: "Starters", list: starters }, { title: "Bench", list: bench }] : [{ title: "Players", list: played }];

  // DNPs grouped by reason: "Coach's decision: A, B · Injured: C".
  const reasons = new Map<string, string[]>();
  for (const a of out) {
    const r = (a.reason ?? "Did not play").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
    reasons.set(r, [...(reasons.get(r) ?? []), a.athlete.shortName]);
  }

  const name = (a: Athlete) => (
    <Flex
      as={Link}
      to={`${teamPath(abv)}/${a.athlete.displayName.toLowerCase().replace(/\s+/g, "-")}`}
      align="center"
      gap={2.5}
      _hover={{ "& .nm": { textDecoration: "underline" } }}
    >
      <Box display={{ base: "none", md: "block" }} w="36px" h="27px" flex="none" borderRadius="5px" overflow="hidden" bg="#1b1c20">
        <Image src={espnHeadshot(a.athlete.id, 72, 54)} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" loading="lazy" />
      </Box>
      <Text className="nm" fontWeight={600} fontSize={{ base: "13px", md: "14px" }} noOfLines={1}>
        {a.athlete.shortName}
      </Text>
      {a.athlete.position?.abbreviation && (
        <Text fontSize="12px" color="gray.500" flex="none" display={{ base: "none", md: "block" }}>
          {a.athlete.position.abbreviation}
        </Text>
      )}
    </Flex>
  );

  return (
    <Box {...panel} overflow="hidden">
      <Box position="relative">
        <Box overflowX="auto">
          <Box as="table" w="100%" sx={{ borderCollapse: "collapse", "& td, & th": { borderBottom: "1px solid #303137" } }}>
            {groups.map(({ title, list }) =>
              list.length ? (
                <Box as="tbody" key={title}>
                  <Box as="tr">
                    <Box as="th" {...cell} {...sticky} pl={{ base: 3, md: 5 }} pt={4} fontSize="11px" color="gray.400" textTransform="uppercase" letterSpacing="0.06em">
                      {title}
                    </Box>
                    {COLUMNS.map((c) => (
                      <Box as="th" key={c} {...cell} pt={4} fontSize="11px" fontWeight={700} color="gray.400">
                        {c}
                      </Box>
                    ))}
                  </Box>
                  {list.map((a) => (
                    <Box as="tr" key={a.athlete.id} _hover={{ "& td": { bg: "#2c2d33" } }}>
                      <Box as="td" {...cell} {...sticky} pl={{ base: 3, md: 5 }}>
                        {name(a)}
                      </Box>
                      {COLUMNS.map((c) => {
                        const v = val(a, c);
                        const high = HIGHS.includes(c) && Number(v) > 0 && Number(v) === highs[c];
                        return (
                          <Box as="td" key={c} {...cell} color={high ? ORANGE : c === "PTS" ? "white" : "gray.200"} fontWeight={high || c === "PTS" ? 700 : 400}>
                            {v}
                          </Box>
                        );
                      })}
                    </Box>
                  ))}
                </Box>
              ) : null
            )}
            <Box as="tbody">
              <Box as="tr" sx={{ "& td": { borderBottom: "none" } }}>
                <Box as="td" {...cell} {...sticky} pl={{ base: 3, md: 5 }} fontWeight={700}>
                  Totals
                </Box>
                {COLUMNS.map((c) => (
                  <Box as="td" key={c} {...cell} fontWeight={700} pb={0}>
                    {statOf(g.names, g.totals, c)}
                  </Box>
                ))}
              </Box>
              <Box as="tr" sx={{ "& td": { borderBottom: "none" } }}>
                <Box as="td" {...cell} {...sticky} />
                {COLUMNS.map((c) => (
                  <Box as="td" key={c} {...cell} pt={0.5} fontSize="12px" color="gray.400">
                    {["FG", "3PT", "FT"].includes(c) ? pct(statOf(g.names, g.totals, c)) : ""}
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
        <Box
          display={{ base: "block", md: "none" }}
          position="absolute"
          top={0}
          right={0}
          bottom={0}
          w="28px"
          pointerEvents="none"
          bg="linear-gradient(90deg, rgba(38,39,44,0), #26272c)"
        />
      </Box>
      {reasons.size > 0 && (
        <Text px={{ base: 3, md: 5 }} py={3} fontSize="13px" color="gray.400" borderTop="1px solid #303137">
          {[...reasons].map(([r, names], i) => (
            <span key={r}>
              {i ? " · " : ""}
              <Text as="span" color="gray.300" fontWeight={600}>
                Did not play ({r.toLowerCase()}):
              </Text>{" "}
              {names.join(", ")}
            </span>
          ))}
        </Text>
      )}
    </Box>
  );
};

export default PlayerTable;
