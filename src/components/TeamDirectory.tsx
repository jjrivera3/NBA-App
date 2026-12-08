import { Box, HStack, Image, SimpleGrid, Text } from "@chakra-ui/react";
import { Link, useLocation } from "react-router-dom";
import divisions from "../data/divisions";
import { nickname, teamsByAbv } from "../utils/teams";
import { teamLogo } from "../utils/teamLogo";

interface TeamDirectoryProps {
  /** Columns at each breakpoint; one division per column. */
  columns?: Record<string, number> | number;
  onPick?: (teamId: string) => void;
}

/** All 30 teams grouped by division, each linking to its team page. */
const TeamDirectory = ({ columns = { base: 2, md: 3, xl: 6 }, onPick }: TeamDirectoryProps) => {
  const { pathname } = useLocation();
  const current = pathname.split("/")[1]?.toLowerCase();

  return (
    <SimpleGrid columns={columns} spacingX={5} spacingY={4}>
      {divisions.map((division) => (
        <Box key={division.name}>
          <Text
            fontSize="12px"
            fontWeight={700}
            color="gray.400"
            textTransform="uppercase"
            letterSpacing="0.06em"
            mb={1}
          >
            {division.name}
          </Text>
          {division.teams.map((abv) => {
            const team = teamsByAbv.get(abv);
            if (!team) return null;
            const slug = abv.toLowerCase();
            const isCurrent = current === slug;
            return (
              <HStack
                as={Link}
                to={`/${slug}`}
                key={abv}
                spacing={2.5}
                px={2}
                mx={-2}
                py={1.5}
                borderRadius="md"
                bg={isCurrent ? "whiteAlpha.100" : "transparent"}
                _hover={{ bg: "whiteAlpha.100" }}
                aria-current={isCurrent ? "page" : undefined}
                onClick={() => {
                  onPick?.(team.teamId);
                  window.scrollTo({ top: 0 });
                }}
              >
                <Image src={teamLogo(abv)} alt="" boxSize="26px" objectFit="contain" />
                <Text fontSize="14px" fontWeight={isCurrent ? 600 : 500} color="gray.100" noOfLines={1}>
                  {nickname(team.name)}
                </Text>
              </HStack>
            );
          })}
        </Box>
      ))}
    </SimpleGrid>
  );
};

export default TeamDirectory;
