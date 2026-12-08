import { SearchIcon } from "@chakra-ui/icons";
import { Box, Button, Flex, Grid, Heading, Image, Input, InputGroup, InputLeftElement, Select, Skeleton, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { RatingPill } from "../components/Home/TwoKLeaders";
import { ORANGE, panel } from "../components/Home/panel";
import nbaTeams from "../data/nbateams";
import use2KBoard, { BoardPlayer, SORTS, sortBoard, tiedRanks } from "../hooks/use2KBoard";
import { ratingKey } from "../utils/ratingKey";
import { ratingTier } from "../utils/ratingTier";
import { teamLogo } from "../utils/teamLogo";
import useDocumentTitle from "../hooks/useDocumentTitle";

const PAGE = 25;
const TEAMS = [...nbaTeams].sort((a, b) => a.name.localeCompare(b.name));
const POSITIONS = ["All", "G", "F", "C"] as const;
type Pos = (typeof POSITIONS)[number];

/** "PG", "SG", "G" are guards; "SF", "PF", "F" forwards; "C" centers. */
const playsPos = (p: BoardPlayer, pos: Pos) => pos === "All" || (!!p.pos && p.pos.includes(pos));

const COLS = `44px minmax(0, 1fr) repeat(${SORTS.length}, 74px)`;

const PlayerName = ({ p, sub }: { p: BoardPlayer; sub?: string }) => (
  <Flex align="center" gap={2.5} minW={0} flex="1">
    <Image src={teamLogo(p.team, 48)} alt="" boxSize="22px" objectFit="contain" flex="none" />
    <Flex direction={{ base: "column", md: "row" }} align={{ md: "baseline" }} gap={{ md: 2 }} minW={0}>
      <Text
        as={Link}
        to={p.path}
        fontSize="15px"
        fontWeight={500}
        noOfLines={1}
        _hover={{ color: ORANGE }}
      >
        {p.name}
      </Text>
      <Text fontSize="12px" color="gray.500" flex="none">
        {[p.team, p.pos, sub].filter(Boolean).join(" · ")}
      </Text>
    </Flex>
  </Flex>
);

/**
 * Every current player's NBA 2K ratings, sortable by overall or any of the
 * radar's groups, with team and position filters. Sort and team live in the
 * URL (?sort=Defense&team=bos).
 */
const TwoKRankings = () => {
  useDocumentTitle("NBA 2K Rankings");
  const board = use2KBoard();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState<Pos>("All");
  const [count, setCount] = useState(PAGE);

  const sort = SORTS.find((s) => s.key === params.get("sort")) ?? SORTS[0];
  const team = TEAMS.find((t) => t.info.abbrev.toLowerCase() === params.get("team")?.toLowerCase())?.info.abbrev ?? "";

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
    setCount(PAGE);
  };

  // Rank across the whole league, then filter, so a filtered list keeps NBA ranks.
  const ranked = useMemo(() => {
    const sorted = sortBoard(board, sort.key);
    const ranks = tiedRanks(sorted.map((p) => p.values[sort.key]));
    return sorted.map((p, i) => ({ p, rank: ranks[i] }));
  }, [board, sort.key]);

  const q = ratingKey(query);
  const rows = ranked.filter(({ p }) => (!team || p.team === team) && playsPos(p, pos) && (!q || ratingKey(p.name).includes(q)));
  const shown = rows.slice(0, count);
  const loading = board.length === 0;

  return (
    <Flex direction="column" gap={{ base: 3.5, md: 4.5 }}>
      <Box>
        <Heading as="h1" fontSize={{ base: "22px", md: "30px" }} fontWeight={700}>
          NBA 2K rankings
        </Heading>
        <Text mt={1} color="gray.400" fontSize={{ base: "13px", md: "15px" }}>
          <Box as="span" display={{ base: "none", md: "inline" }}>
            Every current player's NBA 2K ratings, updated weekly. Group scores average the attributes in each group, as on a player's
            2K tab.
          </Box>
          <Box as="span" display={{ base: "inline", md: "none" }}>
            {loading ? "Loading…" : `${board.length} players · updated weekly`}
          </Box>
        </Text>
      </Box>

      <Flex gap={{ base: 2, md: 3 }} align="center" wrap="wrap">
        <InputGroup w={{ base: "100%", md: "260px" }} size="sm">
          <InputLeftElement pointerEvents="none" h="100%">
            <SearchIcon color="gray.500" boxSize="13px" />
          </InputLeftElement>
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCount(PAGE);
            }}
            placeholder="Find a player"
            aria-label="Find a player"
            bg="#1b1c20"
            borderColor="#3a3b42"
            borderRadius="999px"
            h="36px"
            fontSize="14px"
          />
        </InputGroup>
        <Select
          aria-label="Team"
          value={team}
          onChange={(e) => setParam("team", e.target.value.toLowerCase())}
          size="sm"
          w={{ base: "auto", md: "200px" }}
          flex={{ base: 1, md: "none" }}
          h="36px"
          bg="#1b1c20"
          borderColor="#3a3b42"
          borderRadius="999px"
          fontWeight={600}
          fontSize="14px"
          sx={{ option: { bg: "#1b1c20" } }}
        >
          <option value="">All teams</option>
          {TEAMS.map((t) => (
            <option key={t.info.abbrev} value={t.info.abbrev}>
              {t.name}
            </option>
          ))}
        </Select>
        <Flex role="group" aria-label="Position" bg="#1b1c20" border="1px solid #3a3b42" borderRadius="999px" p="3px" flex="none">
          {POSITIONS.map((x) => (
            <Button
              key={x}
              size="xs"
              h="28px"
              px={x === "All" ? 3 : 2.5}
              borderRadius="999px"
              aria-pressed={pos === x}
              bg={pos === x ? "#33343a" : "transparent"}
              color={pos === x ? "white" : "gray.400"}
              _hover={{ color: "white" }}
              onClick={() => {
                setPos(x);
                setCount(PAGE);
              }}
            >
              {x}
            </Button>
          ))}
        </Flex>
        <Text ml="auto" color="gray.400" fontSize="13px" display={{ base: "none", md: "block" }}>
          Sorted by{" "}
          <Box as="strong" color="white">
            {sort.label}
          </Box>{" "}
          · click a column
        </Text>
      </Flex>

      {/* Phones: sort chips */}
      <Flex gap={2} overflowX="auto" mx={-4} px={4} display={{ base: "flex", md: "none" }} sx={{ scrollbarWidth: "none" }}>
        {SORTS.map((s) => {
          const on = s.key === sort.key;
          return (
            <Button
              key={s.key}
              size="sm"
              flex="none"
              borderRadius="999px"
              aria-pressed={on}
              bg={on ? ORANGE : "#26272c"}
              color={on ? "#111" : "gray.300"}
              border="1px solid"
              borderColor={on ? ORANGE : "#3a3b42"}
              _hover={{ bg: on ? ORANGE : "#2f3037" }}
              onClick={() => setParam("sort", s.key === "ovr" ? "" : s.key)}
            >
              {s.label}
            </Button>
          );
        })}
      </Flex>

      <Box {...panel} px={{ base: 3.5, md: 5.5 }} py={{ base: 0.5, md: 1.5 }}>
        {/* Desktop column headers */}
        <Grid templateColumns={COLS} alignItems="end" py={2.5} borderBottom="1px solid #3a3b42" display={{ base: "none", md: "grid" }}>
          <Text fontSize="12px" fontWeight={700} color="gray.400">
            #
          </Text>
          <Text fontSize="12px" fontWeight={700} color="gray.400" letterSpacing="0.04em">
            PLAYER
          </Text>
          {SORTS.map((s) => {
            const on = s.key === sort.key;
            return (
              <Box
                as="button"
                key={s.key}
                title={s.label}
                aria-pressed={on}
                onClick={() => setParam("sort", s.key === "ovr" ? "" : s.key)}
                mx={2}
                pb={1.5}
                fontSize="12px"
                fontWeight={700}
                letterSpacing="0.04em"
                color={on ? ORANGE : "gray.400"}
                borderBottom="2px solid"
                borderColor={on ? ORANGE : "transparent"}
                _hover={{ color: on ? ORANGE : "white" }}
              >
                {s.short}
                {on ? " ▾" : ""}
              </Box>
            );
          })}
        </Grid>

        {loading ? (
          Array.from({ length: 10 }, (_, i) => <Skeleton key={i} height="28px" my={2.5} startColor="#2a2b31" endColor="#33343a" />)
        ) : shown.length === 0 ? (
          <Text py={5} color="gray.400" fontSize="14px">
            No players match.
          </Text>
        ) : (
          shown.map(({ p, rank }, i) => (
            <Box key={p.key} borderTop={i ? "1px solid #2f3036" : undefined}>
              {/* Desktop */}
              <Grid templateColumns={COLS} alignItems="center" py={1.5} display={{ base: "none", md: "grid" }}>
                <Text fontSize="13px" color="gray.400">
                  {rank}
                </Text>
                <PlayerName p={p} />
                {SORTS.map((s) => {
                  const v = p.values[s.key];
                  const [ink, bg] = ratingTier(v);
                  const on = s.key === sort.key;
                  return (
                    <Box key={s.key} textAlign="center">
                      <Text as="span" display="inline-block" minW="34px" fontSize="14px" fontWeight={on ? 700 : 500} color={ink} bg={on ? bg : "transparent"} borderRadius="6px" px={1} py="3px">
                        {v}
                      </Text>
                    </Box>
                  );
                })}
              </Grid>
              {/* Phone */}
              <Flex align="center" gap={2.5} py={2.5} display={{ base: "flex", md: "none" }}>
                <Text w="22px" textAlign="right" fontSize="13px" color="gray.400" flex="none">
                  {rank}
                </Text>
                <PlayerName p={p} sub={sort.key === "ovr" ? undefined : `OVR ${p.values.ovr}`} />
                <RatingPill value={p.values[sort.key]} />
              </Flex>
            </Box>
          ))
        )}

        {!loading && rows.length > 0 && (
          <Flex justify="space-between" align="center" py={3} borderTop="1px solid #2f3036" fontSize="13px" color="gray.400">
            <Text>
              Showing {shown.length} of {rows.length} players
            </Text>
            {count < rows.length && (
              <Button variant="link" color={ORANGE} fontSize="13px" fontWeight={600} onClick={() => setCount((c) => c + PAGE)}>
                Show {Math.min(PAGE, rows.length - count)} more
              </Button>
            )}
          </Flex>
        )}
      </Box>
    </Flex>
  );
};

export default TwoKRankings;
