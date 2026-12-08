import { Box, Button, Flex, Grid, Heading, HStack, Text } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import CompareSwitch from "../components/Compare/CompareSwitch";
import MatchupHeader from "../components/Compare/MatchupHeader";
import RadarCard from "../components/Compare/RadarCard";
import RatingsCard from "../components/Compare/RatingsCard";
import SeasonAverages from "../components/Compare/SeasonAverages";
import { panel } from "../components/Home/panel";
import Player from "../entities/Player";
import useFindRating from "../hooks/useFindRating";
import usePlayerSearch from "../hooks/usePlayerSearch";
import { ratingKey } from "../utils/ratingKey";
import { seasonLabel } from "../utils/season";
import useDocumentTitle from "../hooks/useDocumentTitle";

const POPULAR: [string, string][] = [
  ["Stephen Curry", "Luka Doncic"],
  ["Nikola Jokic", "Victor Wembanyama"],
  ["Shai Gilgeous-Alexander", "Anthony Edwards"],
  ["Giannis Antetokounmpo", "Jayson Tatum"],
];

/**
 * Compare two players: season averages and NBA 2K ratings side by side.
 * The players live in the URL (?p1=&p2= tank01 player ids) so a comparison
 * can be shared or bookmarked.
 */
const ComparePlayers = () => {
  useDocumentTitle("Compare Players");
  const { players: roster } = usePlayerSearch();
  const findRating = useFindRating();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<"stats" | "ratings">("stats");

  // Every rostered player, with their 2K rating attached.
  const players = useMemo(() => roster.map((p) => ({ ...p, rating: findRating(p.espnName) ?? findRating(p.longName) })), [roster, findRating]);
  const byId = useMemo(() => new Map(players.map((p) => [p.playerID, p])), [players]);
  const byName = useMemo(() => new Map(players.map((p) => [ratingKey(p.espnName), p])), [players]);

  const left = byId.get(params.get("p1") ?? "") ?? null;
  const right = byId.get(params.get("p2") ?? "") ?? null;

  const setPair = (a: Player | null, b: Player | null) => {
    const next = new URLSearchParams();
    if (a) next.set("p1", a.playerID);
    if (b) next.set("p2", b.playerID);
    setParams(next, { replace: true });
  };

  const popular = POPULAR.flatMap(([a, b]) => {
    const pa = byName.get(ratingKey(a)),
      pb = byName.get(ratingKey(b));
    return pa && pb ? [[pa, pb] as [Player, Player]] : [];
  });

  const both = left && right;

  return (
    <Flex direction="column" gap={{ base: 4, md: 6 }}>
      <Flex align="flex-end" justify="space-between" gap={4} wrap="wrap">
        <Box>
          <Heading as="h1" fontSize={{ base: "22px", md: "30px" }} fontWeight={700}>
            Compare players
          </Heading>
          <Text mt={1} color="gray.400" fontSize="15px" display={{ base: "none", md: "block" }}>
            {seasonLabel(undefined, true)} season averages and NBA 2K ratings, side by side.
          </Text>
        </Box>
        <Flex gap={3} align="center">
          <CompareSwitch active="players" />
          {(left || right) && (
            <Button
              size={{ base: "sm", md: "md" }}
              onClick={() => setPair(right, left)}
              bg="#26272c"
              border="1px solid #3a3b42"
              color="white"
              borderRadius="10px"
              fontWeight={600}
              _hover={{ bg: "#2f3037" }}
            >
              ⇄ Swap{" "}
              <Box as="span" display={{ base: "none", md: "inline" }} ml={1}>
                sides
              </Box>
            </Button>
          )}
        </Flex>
      </Flex>

      <MatchupHeader left={left} right={right} players={players} onPick={(side, p) => (side === 0 ? setPair(p, right) : setPair(left, p))} />

      {!both ? (
        <Box {...panel} px={{ base: 4, md: 6 }} py={5}>
          <Text fontSize="15px" color="gray.300">
            Pick two players to see their season averages and 2K ratings side by side.
          </Text>
          {popular.length > 0 && (
            <>
              <Text mt={4} mb={2.5} fontSize="12px" fontWeight={700} color="gray.400" textTransform="uppercase" letterSpacing="0.06em">
                Popular matchups
              </Text>
              <Flex gap={2.5} wrap="wrap">
                {popular.map(([a, b]) => (
                  <Button
                    key={a.playerID + b.playerID}
                    onClick={() => setPair(a, b)}
                    size="sm"
                    bg="#1b1c20"
                    border="1px solid #3a3b42"
                    color="gray.100"
                    borderRadius="999px"
                    fontWeight={600}
                    _hover={{ bg: "#2f3037" }}
                  >
                    {a.espnName.split(" ").slice(-1)[0]} vs {b.espnName.split(" ").slice(-1)[0]}
                  </Button>
                ))}
              </Flex>
            </>
          )}
        </Box>
      ) : (
        <>
          {/* Phones: one section at a time */}
          <HStack as="nav" aria-label="Compare view" spacing={6} borderBottom="1px solid #33343a" display={{ base: "flex", md: "none" }}>
            {(
              [
                ["stats", "Season stats"],
                ["ratings", "2K ratings"],
              ] as const
            ).map(([k, label]) => (
              <Box
                as="button"
                key={k}
                onClick={() => setView(k)}
                aria-pressed={view === k}
                pb={2.5}
                mb="-1px"
                fontSize="15px"
                fontWeight={view === k ? 600 : 500}
                color={view === k ? "white" : "gray.400"}
                borderBottom="3px solid"
                borderColor={view === k ? "#f8991d" : "transparent"}
              >
                {label}
              </Box>
            ))}
          </HStack>

          <Grid templateColumns={{ base: "1fr", lg: "1fr 420px" }} gap={6} display={{ base: view === "stats" ? "grid" : "none", md: "grid" }}>
            <SeasonAverages left={left} right={right} />
            <Box display={{ base: "none", lg: "block" }}>
              <RadarCard left={left} right={right} />
            </Box>
          </Grid>
          <Box display={{ base: view === "ratings" ? "block" : "none", md: "block" }}>
            <RatingsCard left={left} right={right} />
          </Box>
        </>
      )}
    </Flex>
  );
};

export default ComparePlayers;
