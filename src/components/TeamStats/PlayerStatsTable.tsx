import { Box, Flex, HStack, Image, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Player from "../../entities/Player";
import Stats from "../../entities/Stats";
import { parseInjury } from "../../utils/injury";
import { headshot, playerAvatar, playerPath } from "../../utils/players";
import { ORANGE, panel } from "../Home/panel";
import { seasonLabel } from "../../utils/season";
import { canLead, columnBests, display, gp, teamRow, value, View, VIEWS } from "./teamStats";

const BG = "#26272c";
const LINE = "1px solid #303137";

// "Brandin Podziemski" → "B. Podziemski" for the narrow phone name column.
const shortName = (name = "") => {
  const [first, ...rest] = name.split(" ");
  return rest.length ? `${first[0]}. ${rest.join(" ")}` : name;
};

const cellPx = { base: "6px", md: "8px" };

/** Every player's numbers in three views, sortable by any column, with column leaders in orange. */
const PlayerStatsTable = ({ players, games, ppg }: { players: Player[]; games: number; ppg?: string }) => {
  const [view, setView] = useState<View>("avg");
  const [sort, setSort] = useState<keyof Stats>("pts");
  const { columns } = VIEWS[view];
  const sortCol = columns.find((c) => c.key === sort) ?? columns[0];

  const played = useMemo(() => players.filter((p) => gp(p) > 0), [players]);
  const yetToPlay = players.filter((p) => gp(p) === 0);
  const rows = useMemo(
    () => [...played].sort((a, b) => (sortCol.low ? value(a, sortCol) - value(b, sortCol) : value(b, sortCol) - value(a, sortCol))),
    [played, sortCol]
  );
  const bests = useMemo(() => columnBests(played, columns), [played, columns]);
  const totals = teamRow(played, view, games, ppg);

  const pickView = (v: View) => {
    setView(v);
    setSort(VIEWS[v].defaultSort);
  };

  const stickyCell = {
    position: "sticky" as const,
    left: 0,
    zIndex: 1,
    bg: BG,
    pl: { base: 3, md: 2 },
    pr: 2,
    boxShadow: { base: "6px 0 6px -6px rgba(0,0,0,0.6)", md: "none" },
  };

  return (
    <Box as="section" {...panel} pt={{ base: 3, md: "18px" }} pb={1} px={{ base: 0, md: "22px" }}>
      <Flex
        direction={{ base: "column", md: "row" }}
        align={{ base: "stretch", md: "center" }}
        justify="space-between"
        gap={{ base: 2.5, md: 4 }}
        px={{ base: 3, md: 0 }}
        mb={2}
      >
        <Text as="h2" fontSize={{ base: "16px", md: "20px" }} fontWeight={700}>
          Player stats{" "}
          <Text as="span" fontSize={{ base: "12px", md: "15px" }} color="gray.400" fontWeight={500}>
            · {seasonLabel()}
            <Text as="span" display={{ base: "none", md: "inline" }}> regular season</Text>
          </Text>
        </Text>
        <HStack spacing={0} bg="#1b1c20" borderRadius="999px" p="3px" role="group" aria-label="Stat view">
          {(Object.keys(VIEWS) as View[]).map((v) => (
            <Box
              as="button"
              key={v}
              onClick={() => pickView(v)}
              aria-pressed={view === v}
              flex={{ base: 1, md: "none" }}
              px={4}
              py={1.5}
              borderRadius="999px"
              fontSize="13px"
              fontWeight={600}
              bg={view === v ? ORANGE : "transparent"}
              color={view === v ? "#111" : "gray.300"}
              _hover={view === v ? undefined : { color: "white" }}
            >
              {VIEWS[v].label}
            </Box>
          ))}
        </HStack>
      </Flex>

      <Box overflowX="auto">
        <Box as="table" w="100%" minW={{ base: "max-content", md: "900px" }} sx={{ borderCollapse: "separate", borderSpacing: 0 }}>
          <Box as="thead">
            <Box as="tr">
              <Box
                as="th"
                {...stickyCell}
                zIndex={2}
                py={2.5}
                textAlign="left"
                fontSize={{ base: "11px", md: "12px" }}
                fontWeight={700}
                color="gray.400"
                textTransform="uppercase"
                letterSpacing="0.06em"
                borderBottom="1px solid #33343a"
              >
                Player
              </Box>
              {columns.map((col) => {
                const active = col.key === sortCol.key;
                return (
                  <Box
                    as="th"
                    key={col.key}
                    px={cellPx}
                    py={2.5}
                    textAlign="right"
                    borderBottom="1px solid #33343a"
                    aria-sort={active ? (col.low ? "ascending" : "descending") : undefined}
                  >
                    <Box
                      as="button"
                      onClick={() => setSort(col.key)}
                      pb="3px"
                      fontSize={{ base: "11px", md: "12px" }}
                      fontWeight={700}
                      letterSpacing="0.04em"
                      whiteSpace="nowrap"
                      color={active ? "white" : "gray.400"}
                      borderBottom="2px solid"
                      borderColor={active ? ORANGE : "transparent"}
                      _hover={{ color: "white" }}
                    >
                      {col.label}
                      {active ? (col.low ? " ▲" : " ▼") : ""}
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>

          <Box as="tbody">
            {rows.map((p, i) => (
              <Box as="tr" key={p.playerID} sx={{ "&:hover td": { bg: "#2c2d33" } }}>
                <Box as="td" {...stickyCell} py={{ base: "7px", md: 2 }} borderTop={i ? LINE : "0"} maxW={{ base: "128px", md: "none" }}>
                  <Flex as={Link} to={playerPath(p)} align="center" gap={3} minW={0} _hover={{ color: ORANGE }}>
                    <Box display={{ base: "none", md: "block" }} w="44px" h="32px" borderRadius="6px" overflow="hidden" bg="#1b1c20" flex="none">
                      <Image src={headshot(p)} fallbackSrc={playerAvatar} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" />
                    </Box>
                    <Text fontSize={{ base: "13px", md: "15px" }} fontWeight={600} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
                      <Text as="span" display={{ base: "none", md: "inline" }}>{p.espnName}</Text>
                      <Text as="span" display={{ base: "inline", md: "none" }}>{shortName(p.espnName)}</Text>
                    </Text>
                    <Text display={{ base: "none", md: "block" }} fontSize="12px" color="gray.400">
                      {p.pos}
                    </Text>
                  </Flex>
                </Box>
                {columns.map((col, j) => {
                  const v = value(p, col);
                  const top = bests[j] !== null && v === bests[j] && canLead(p, col);
                  const sorted = col.key === sortCol.key;
                  return (
                    <Box
                      as="td"
                      key={col.key}
                      px={cellPx}
                      py={{ base: "7px", md: 2 }}
                      borderTop={i ? LINE : "0"}
                      textAlign="right"
                      fontSize={{ base: "13px", md: "15px" }}
                      fontWeight={top || sorted ? 700 : 400}
                      color={top ? ORANGE : sorted ? "white" : "gray.200"}
                      bg={sorted ? "rgba(255,255,255,0.04)" : undefined}
                      sx={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {display(p, col)}
                    </Box>
                  );
                })}
              </Box>
            ))}
          </Box>

          <Box as="tfoot">
            <Box as="tr" fontWeight={700} fontSize={{ base: "13px", md: "15px" }}>
              <Box as="td" {...stickyCell} py={3} borderTop="1px solid #33343a">
                Team
              </Box>
              {totals.map((t, j) => (
                <Box as="td" key={j} px={cellPx} py={3} borderTop="1px solid #33343a" textAlign="right" sx={{ fontVariantNumeric: "tabular-nums" }}>
                  {t}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {yetToPlay.length > 0 && (
        <Text mx={{ base: 3, md: 2 }} mt={1.5} mb={2.5} fontSize={{ base: "12px", md: "13px" }} color="gray.400">
          <Text as="strong" color="gray.300">
            Yet to play:
          </Text>{" "}
          {yetToPlay
            .map((p) => {
              const inj = parseInjury(p.injury);
              return inj ? `${p.espnName} (${inj.label.toLowerCase()})` : p.espnName;
            })
            .join(" · ")}
        </Text>
      )}
    </Box>
  );
};

export default PlayerStatsTable;
