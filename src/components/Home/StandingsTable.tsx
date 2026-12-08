import { Box, Button, Flex, Image, Skeleton, Table, Tbody, Td, Text, Th, Thead, Tr } from "@chakra-ui/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import useStandings, { StandingsTeam } from "../../hooks/useStandings";
import { teamLogo } from "../../utils/teamLogo";
import { teamPath } from "../../utils/teams";
import { ORANGE } from "./panel";

type Conference = "West" | "East";

const ranked = (teams: StandingsTeam[], conference: Conference) =>
  teams
    .filter((t) => t.conferenceAbv === conference)
    .map((t) => ({ ...t, w: Number(t.wins), l: Number(t.loss) }))
    .sort((a, b) => b.w / (b.w + b.l || 1) - a.w / (a.w + a.l || 1) || b.w - a.w);

const pct = (w: number, l: number) => (w + l ? (w / (w + l)).toFixed(3).replace(/^0/, "") : ".000");

const gamesBack = (leader: { w: number; l: number }, t: { w: number; l: number }) => {
  const gb = (leader.w - t.w + (t.l - leader.l)) / 2;
  return gb <= 0 ? "—" : gb.toFixed(1);
};

export const ConferenceToggle = ({ value, onChange }: { value: Conference; onChange: (c: Conference) => void }) => (
  <Flex bg="#1b1c20" borderRadius="full" p={1} role="group" aria-label="Conference">
    {(["West", "East"] as const).map((c) => (
      <Button
        key={c}
        size="sm"
        borderRadius="full"
        px={4}
        fontWeight={600}
        aria-pressed={value === c}
        bg={value === c ? ORANGE : "transparent"}
        color={value === c ? "#111" : "gray.300"}
        _hover={{ bg: value === c ? ORANGE : "whiteAlpha.100" }}
        onClick={() => onChange(c)}
      >
        {c}
      </Button>
    ))}
  </Flex>
);

interface TableProps {
  teams: StandingsTeam[];
  conference: Conference;
  limit?: number;
}

export const ConferenceTable = ({ teams, conference, limit }: TableProps) => {
  const rows = ranked(teams, conference);
  const shown = limit ? rows.slice(0, limit) : rows;
  const th = { color: "gray.400", borderColor: "#33343a", px: 1.5, fontSize: "12px", letterSpacing: "0.04em" };
  const td = { borderColor: "#33343a", px: 1.5, py: 2.5 };

  return (
    <Table size="sm" variant="unstyled">
      <Thead>
        <Tr>
          <Th {...th}>Team</Th>
          <Th {...th} isNumeric>W</Th>
          <Th {...th} isNumeric>L</Th>
          <Th {...th} isNumeric display={{ base: "none", sm: "table-cell" }}>Pct</Th>
          <Th {...th} isNumeric>GB</Th>
        </Tr>
      </Thead>
      <Tbody>
        {shown.map((t, i) => (
          <Tr key={t.teamAbv} borderTop={i ? "1px solid #33343a" : undefined}>
            <Td {...td}>
              <Flex as={Link} to={teamPath(t.teamAbv)} align="center" gap={3} _hover={{ color: ORANGE }}>
                <Text color="gray.400" w="18px" fontSize="13px" textAlign="right" flex="none">
                  {i + 1}
                </Text>
                <Image src={teamLogo(t.teamAbv)} alt="" boxSize="28px" objectFit="contain" flex="none" />
                <Text fontWeight={500} fontSize="15px" noOfLines={1}>
                  <Box as="span" display={{ base: "none", md: "inline" }}>{t.teamCity} </Box>
                  {t.teamName}
                </Text>
              </Flex>
            </Td>
            <Td {...td} isNumeric fontWeight={600} fontSize="15px">{t.w}</Td>
            <Td {...td} isNumeric fontSize="15px">{t.l}</Td>
            <Td {...td} isNumeric color="gray.300" fontSize="15px" display={{ base: "none", sm: "table-cell" }}>{pct(t.w, t.l)}</Td>
            <Td {...td} isNumeric color="gray.300" fontSize="15px">{gamesBack(rows[0], t)}</Td>
          </Tr>
        ))}
      </Tbody>
    </Table>
  );
};

export const StandingsSkeleton = ({ rows }: { rows: number }) => (
  <Box>
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} height="28px" my={2.5} startColor="#2a2b31" endColor="#33343a" />
    ))}
  </Box>
);

/** Home page card: one conference at a time, top eight, link to the full page. */
const StandingsCard = () => {
  const [conference, setConference] = useState<Conference>("West");
  const { teams, isLoading, isError } = useStandings();

  return (
    <>
      <Flex align="center" justify="space-between" gap={3} wrap="wrap" mb={3}>
        <Text as="h2" fontSize="20px" fontWeight={700}>
          Standings
        </Text>
        <ConferenceToggle value={conference} onChange={setConference} />
      </Flex>
      {isLoading ? (
        <StandingsSkeleton rows={8} />
      ) : isError ? (
        <Text color="red.300">Couldn't load standings.</Text>
      ) : (
        <ConferenceTable teams={teams} conference={conference} limit={8} />
      )}
      <Text as={Link} to="/standings" mt="auto" pt={4} color={ORANGE} fontSize="14px" fontWeight={600} alignSelf="flex-start" _hover={{ color: "#ffb84d" }}>
        Full standings →
      </Text>
    </>
  );
};

export default StandingsCard;
