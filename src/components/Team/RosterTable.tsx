import { Box, Flex, Grid, HStack, Image, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Player from "../../entities/Player";
import { parseInjury } from "../../utils/injury";
import { formatExp, formatHeight, headshot, playerAvatar, playerPath } from "../../utils/players";
import { ORANGE, panel } from "../Home/panel";
import RatingPill from "./RatingPill";

type SortKey = "2k" | "pts" | "min" | "name";

const SORTS: { key: SortKey; label: string; mobile: boolean }[] = [
  { key: "2k", label: "2K", mobile: true },
  { key: "pts", label: "PTS", mobile: true },
  { key: "min", label: "MIN", mobile: false },
  { key: "name", label: "Name", mobile: true },
];

const num = (v?: string) => (v === undefined || v === "" ? NaN : Number(v));
const fmt = (v?: string) => (Number.isNaN(num(v)) ? "—" : num(v).toFixed(1));
const lastName = (p: Player) => p.espnName?.split(" ").slice(1).join(" ") || p.espnName || "";

const sorters: Record<SortKey, (a: Player, b: Player) => number> = {
  "2k": (a, b) => (b.rating?.overallAttribute || 0) - (a.rating?.overallAttribute || 0),
  pts: (a, b) => (num(b.stats?.pts) || -1) - (num(a.stats?.pts) || -1),
  min: (a, b) => (num(b.stats?.mins) || -1) - (num(a.stats?.mins) || -1),
  name: (a, b) => lastName(a).localeCompare(lastName(b)),
};

// "Brandin Podziemski" → "B. Podziemski" so phone rows don't truncate.
const compactName = (name = "") => {
  const [first, ...rest] = name.split(" ");
  return name.length > 14 && rest.length ? `${first[0]}. ${rest.join(" ")}` : name;
};

const COLS = "minmax(240px, 1fr) 64px 48px 56px 56px 56px 56px";

const OutTag = ({ label }: { label: string }) => (
  <Text
    as="span"
    fontSize="10px"
    fontWeight={700}
    letterSpacing="0.04em"
    color={label === "OUT" ? "#feb2b2" : "#fbd38d"}
    bg={label === "OUT" ? "rgba(229,62,62,0.18)" : "rgba(237,137,54,0.18)"}
    borderRadius="4px"
    px={1.5}
    py="1px"
    flex="none"
  >
    {label}
  </Text>
);

const Headshot = ({ player, w, h }: { player: Player; w: string; h: string }) => (
  <Box w={w} h={h} flex="none" borderRadius="8px" overflow="hidden" bg="#33343a">
    <Image src={headshot(player)} fallbackSrc={playerAvatar} alt="" w="100%" h="100%" objectFit="cover" objectPosition="top" />
  </Box>
);

const SortPills = ({ sort, setSort }: { sort: SortKey; setSort: (s: SortKey) => void }) => (
  <HStack spacing={1} bg="#1b1c20" borderRadius="8px" p="3px" role="group" aria-label="Sort roster">
    {SORTS.map((s) => (
      <Box
        as="button"
        key={s.key}
        display={s.mobile ? "block" : { base: "none", md: "block" }}
        onClick={() => setSort(s.key)}
        aria-pressed={sort === s.key}
        px={2.5}
        py={1}
        borderRadius="6px"
        fontSize="13px"
        fontWeight={600}
        color={sort === s.key ? "white" : "gray.400"}
        bg={sort === s.key ? "#33343a" : "transparent"}
        _hover={{ color: "white" }}
      >
        {s.label}
      </Box>
    ))}
  </HStack>
);

/** The team's roster as a sortable table (desktop) or compact list (phone). */
const RosterTable = ({ players, isLoading }: { players: Player[]; isLoading?: boolean }) => {
  const [sort, setSort] = useState<SortKey>("2k");
  const sorted = useMemo(() => [...players].sort(sorters[sort]), [players, sort]);

  return (
    <Box {...panel} overflow="hidden">
      <Flex align="center" justify="space-between" px={{ base: 4, md: 5 }} py={3.5} borderBottom="1px solid #33343a">
        <Text fontSize="17px" fontWeight={700}>
          Roster
          {!isLoading && (
            <Text as="span" fontWeight={500} color="gray.400" fontSize="14px">
              {" "}· {players.length} players
            </Text>
          )}
        </Text>
        <SortPills sort={sort} setSort={setSort} />
      </Flex>

      {/* Desktop header */}
      <Grid
        display={{ base: "none", md: "grid" }}
        templateColumns={COLS}
        px={5}
        py={2}
        fontSize="12px"
        fontWeight={700}
        color="gray.400"
        textTransform="uppercase"
        letterSpacing="0.05em"
        borderBottom="1px solid #33343a"
      >
        <Text>Player</Text>
        {["2K", "GP", "MIN", "PTS", "REB", "AST"].map((h) => (
          <Text key={h} textAlign="center" color={h === sortLabel(sort) ? ORANGE : undefined}>
            {h}
          </Text>
        ))}
      </Grid>

      {isLoading
        ? Array.from({ length: 10 }, (_, i) => (
            <Flex key={i} align="center" gap={3} px={{ base: 4, md: 5 }} py={2.5} borderBottom="1px solid #2c2d33">
              <Box w="52px" h="38px" borderRadius="8px" bg="#33343a" />
              <Box h="12px" w="160px" borderRadius="4px" bg="#33343a" />
            </Flex>
          ))
        : sorted.map((player) => {
            const injury = parseInjury(player.injury);
            const out = injury?.status === "out";
            const s = player.stats;
            const meta = [player.jerseyNum ? `#${player.jerseyNum}` : "", player.pos, formatHeight(player.height), formatExp(player.exp)]
              .filter(Boolean)
              .join(" · ");
            return (
              <Box
                as={Link}
                to={playerPath(player)}
                key={player.playerID}
                display="block"
                borderBottom="1px solid #2c2d33"
                _last={{ borderBottom: "none" }}
                _hover={{ bg: "#2c2d33" }}
              >
                {/* Desktop row */}
                <Grid display={{ base: "none", md: "grid" }} templateColumns={COLS} alignItems="center" px={5} py={2}>
                  <Flex align="center" gap={3} minW={0}>
                    <Headshot player={player} w="52px" h="38px" />
                    <Box minW={0}>
                      <HStack spacing={2}>
                        <Text fontSize="15px" fontWeight={600} noOfLines={1}>
                          {player.espnName}
                        </Text>
                        {injury && <OutTag label={injury.label} />}
                      </HStack>
                      <Text fontSize="13px" color="gray.400" noOfLines={1}>
                        {meta}
                      </Text>
                    </Box>
                  </Flex>
                  <Box textAlign="center">
                    <RatingPill rating={player.rating?.overallAttribute} />
                  </Box>
                  {[s?.gamesPlayed ?? "", s?.mins, s?.pts, s?.reb, s?.ast].map((v, i) => (
                    <Text
                      key={i}
                      textAlign="center"
                      fontSize="14px"
                      fontWeight={i === 2 ? 700 : 500}
                      color={out ? "gray.500" : i === 2 ? "white" : "gray.200"}
                    >
                      {i === 0 ? v || "—" : fmt(v)}
                    </Text>
                  ))}
                </Grid>

                {/* Phone row */}
                <Flex display={{ base: "flex", md: "none" }} align="center" gap={2.5} px={3.5} py={2.5}>
                  <Headshot player={player} w="44px" h="34px" />
                  <Box flex="1" minW={0}>
                    <Text fontSize="14px" fontWeight={600} noOfLines={1}>
                      {compactName(player.espnName)}
                    </Text>
                    <HStack spacing={1.5} fontSize="12px" color="gray.400">
                      <RatingPill rating={player.rating?.overallAttribute} small />
                      <Text>{[player.pos, player.jerseyNum ? `#${player.jerseyNum}` : ""].filter(Boolean).join(" · ")}</Text>
                      {injury && <OutTag label={injury.label} />}
                    </HStack>
                  </Box>
                  {[
                    ["PTS", s?.pts],
                    ["REB", s?.reb],
                    ["AST", s?.ast],
                  ].map(([label, v]) => (
                    <Box key={label} w="34px" textAlign="center" flex="none">
                      <Text fontSize="14px" fontWeight={label === "PTS" ? 700 : 500} color={out ? "gray.500" : "white"}>
                        {fmt(v)}
                      </Text>
                      <Text fontSize="10px" color="gray.500" fontWeight={600}>
                        {label}
                      </Text>
                    </Box>
                  ))}
                </Flex>
              </Box>
            );
          })}
    </Box>
  );
};

function sortLabel(s: SortKey) {
  return s === "2k" ? "2K" : s === "pts" ? "PTS" : s === "min" ? "MIN" : "";
}

export default RosterTable;
