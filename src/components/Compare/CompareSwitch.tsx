import { Box, Flex } from "@chakra-ui/react";
import { Link } from "react-router-dom";

const OPTIONS = [
  ["players", "Players", "/compare-players"],
  ["teams", "Teams", "/compare-teams"],
] as const;

/** Players | Teams, at the top of both Compare pages. */
const CompareSwitch = ({ active }: { active: "players" | "teams" }) => (
  <Flex as="nav" aria-label="Compare" bg="#26272c" border="1px solid #33343a" borderRadius="10px" p="3px" flex="none">
    {OPTIONS.map(([key, label, to]) => {
      const on = key === active;
      return (
        <Box
          as={Link}
          key={key}
          to={to}
          aria-current={on ? "page" : undefined}
          px={{ base: 3, md: 4 }}
          py={{ base: 1, md: 1.5 }}
          borderRadius="8px"
          fontSize={{ base: "13px", md: "14px" }}
          fontWeight={on ? 600 : 500}
          color={on ? "#111" : "gray.300"}
          bg={on ? "#f8991d" : "transparent"}
          _hover={on ? undefined : { color: "white" }}
        >
          {label}
        </Box>
      );
    })}
  </Flex>
);

export default CompareSwitch;
