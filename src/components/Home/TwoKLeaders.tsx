import { Box, Button, Flex, Grid, Image, Skeleton, Text, useBreakpointValue } from "@chakra-ui/react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import use2KBoard, { BoardPlayer, sortBoard, tiedRanks } from "../../hooks/use2KBoard";
import { headshot, playerAvatar } from "../../utils/players";
import { ratingTier } from "../../utils/ratingTier";
import { teamLogo } from "../../utils/teamLogo";
import { ORANGE, panel } from "./panel";

const CATEGORIES = [
  { key: "ovr", title: "Overall", unit: "OVR" },
  { key: "tpt", title: "Three-point", unit: "3PT" },
  { key: "Defense", title: "Defense", unit: "DEF" },
] as const;

type CatKey = (typeof CATEGORIES)[number]["key"];

export const RatingPill = ({ value, size = "md" }: { value: number; size?: "sm" | "md" }) => {
  const [ink, bg] = ratingTier(value);
  return (
    <Text
      as="span"
      minW={size === "md" ? "40px" : "34px"}
      textAlign="center"
      fontSize={size === "md" ? "16px" : "14px"}
      fontWeight={700}
      color={ink}
      bg={bg}
      borderRadius="7px"
      px={1.5}
      py={size === "md" ? 0.5 : "1px"}
      flex="none"
    >
      {value}
    </Text>
  );
};

const LeaderRows = ({ players, cat, count }: { players: BoardPlayer[]; cat: CatKey; count: number }) => {
  const shown = players.slice(0, count);
  const ranks = tiedRanks(shown.map((p) => p.values[cat]));
  return (
    <Box as="ol" listStyleType="none">
      {shown.map((p, i) => (
        <Box as="li" key={p.key} borderTop={i ? "1px solid #33343a" : undefined}>
          <Flex
            as={Link}
            to={p.path}
            align="center"
            gap={3}
            py={2.5}
            _hover={{ color: ORANGE }}
          >
            <Text w="16px" color="gray.400" fontSize="13px" textAlign="right" flex="none">
              {ranks[i]}
            </Text>
            <Image
              src={headshot(p)}
              fallbackSrc={playerAvatar}
              alt=""
              w="48px"
              h="35px"
              objectFit="cover"
              objectPosition="top"
              borderRadius="6px"
              bg="#1b1c20"
              flex="none"
            />
            <Flex direction="column" minW={0} flex="1">
              <Text fontSize="15px" fontWeight={500} noOfLines={1}>
                {p.name}
              </Text>
              <Flex align="center" gap={1.5} color="gray.400" fontSize="12px">
                <Image src={teamLogo(p.team, 48)} alt="" boxSize="16px" objectFit="contain" />
                {p.team}
              </Flex>
            </Flex>
            <RatingPill value={p.values[cat]} />
          </Flex>
        </Box>
      ))}
    </Box>
  );
};

/** Home page: the best NBA 2K ratings, overall, from three and on defense. */
const TwoKLeaders = () => {
  const board = use2KBoard();
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<CatKey>("ovr");
  const stacked = useBreakpointValue({ base: true, md: false }) ?? false;

  const lists = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c.key, sortBoard(board, c.key).slice(0, 10)])) as Record<CatKey, BoardPlayer[]>,
    [board],
  );
  const shown = stacked ? CATEGORIES.filter((c) => c.key === tab) : CATEGORIES;
  const loading = board.length === 0;

  const allLink = (
    <Text as={Link} to="/2k-rankings" color={ORANGE} fontSize="14px" fontWeight={600} _hover={{ textDecoration: "underline" }}>
      All 2K rankings →
    </Text>
  );

  return (
    <Box as="section" aria-labelledby="leaders-2k-heading">
      <Flex align="center" justify="space-between" gap={3} mb={3.5} wrap="wrap">
        <Text as="h2" id="leaders-2k-heading" fontSize={{ base: "20px", md: "22px" }} fontWeight={700}>
          2K leaders
        </Text>
        {stacked ? (
          <Flex bg="#1b1c20" borderRadius="lg" p={1} role="group" aria-label="Rating">
            {CATEGORIES.map((c) => (
              <Button
                key={c.key}
                size="xs"
                px={3}
                aria-pressed={tab === c.key}
                bg={tab === c.key ? ORANGE : "transparent"}
                color={tab === c.key ? "#111" : "gray.300"}
                _hover={{ bg: tab === c.key ? ORANGE : "whiteAlpha.100" }}
                onClick={() => setTab(c.key)}
              >
                {c.unit}
              </Button>
            ))}
          </Flex>
        ) : (
          <Flex align="center" gap={5}>
            <Text color="gray.400" fontSize="13px">
              NBA 2K ratings · updated weekly
            </Text>
            {allLink}
          </Flex>
        )}
      </Flex>
      <Grid templateColumns={{ base: "1fr", md: "repeat(3, minmax(0, 1fr))" }} gap={4}>
        {shown.map((c) => (
          <Box key={c.key} {...panel} p={{ base: 4, md: 5 }}>
            <Flex justify="space-between" align="baseline" mb={1}>
              <Text as="h3" fontSize="16px" fontWeight={700}>
                {c.title}
              </Text>
              <Text color="gray.400" fontSize="13px" fontWeight={700}>
                {c.unit}
              </Text>
            </Flex>
            {loading ? (
              Array.from({ length: 5 }, (_, i) => <Skeleton key={i} height="35px" my={2.5} startColor="#2a2b31" endColor="#33343a" />)
            ) : (
              <LeaderRows players={lists[c.key]} cat={c.key} count={expanded ? 10 : 5} />
            )}
            <Button variant="link" color={ORANGE} fontSize="13px" fontWeight={600} mt={2} onClick={() => setExpanded((v) => !v)}>
              {expanded ? "Show top 5" : "Show top 10"}
            </Button>
          </Box>
        ))}
      </Grid>
      {stacked && (
        <Box as={Link} to="/2k-rankings" display="block" mt={3.5} textAlign="center" {...panel} py={2.5} color={ORANGE} fontSize="14px" fontWeight={600}>
          All 2K rankings →
        </Box>
      )}
    </Box>
  );
};

export default TwoKLeaders;
