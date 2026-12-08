import { Box, Flex, Image, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import useTeamSummary from "../../hooks/useTeamSummary";
import { teamLogo } from "../../utils/teamLogo";
import { nickname, teamsByAbv } from "../../utils/teams";
import { ORANGE, panel } from "../Home/panel";

const fmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** The team's next three games. */
const UpNext = ({ teamSlug }: { teamSlug: string }) => {
  const { upcoming } = useTeamSummary(teamSlug);
  if (upcoming.length === 0) return null;
  return (
    <Box {...panel} px={5} py={4}>
      <Text fontSize="17px" fontWeight={700} mb={2}>
        Up next
      </Text>
      {upcoming.map((g) => {
        const team = teamsByAbv.get(g.opponent);
        return (
          <Flex key={g.start.getTime()} align="center" gap={3} py={2}>
            <Image src={teamLogo(g.opponent)} alt="" boxSize="30px" objectFit="contain" />
            <Box>
              <Text fontSize="14px" fontWeight={600}>
                {g.home ? "vs" : "@"} {team ? nickname(team.name) : g.opponent}
              </Text>
              <Text fontSize="12px" color="gray.400">
                {fmt.format(g.start)}
              </Text>
            </Box>
          </Flex>
        );
      })}
      <Text as={Link} to={`/${teamSlug}/schedule`} display="inline-block" mt={2} fontSize="14px" fontWeight={600} color={ORANGE}>
        Full schedule →
      </Text>
    </Box>
  );
};

export default UpNext;
