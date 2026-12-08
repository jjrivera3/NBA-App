import { Box, Grid, Text } from "@chakra-ui/react";
import { ConferenceTable, StandingsSkeleton } from "../components/Home/StandingsTable";
import useStandings from "../hooks/useStandings";
import { panel } from "../components/Home/panel";
import useDocumentTitle from "../hooks/useDocumentTitle";

const StandingsPage = () => {
  useDocumentTitle("NBA Standings");
  const { teams, isLoading, isError } = useStandings();

  return (
    <Box>
      <Text as="h1" fontSize={{ base: "22px", md: "26px" }} fontWeight={700} mb={4}>
        Standings
      </Text>
      {isError ? (
        <Text color="red.300">Couldn't load standings.</Text>
      ) : (
        <Grid templateColumns={{ base: "1fr", lg: "repeat(2, minmax(0, 1fr))" }} gap={6}>
          {(["East", "West"] as const).map((conference) => (
            <Box key={conference} as="section" {...panel} p={{ base: 4, md: 5 }}>
              <Text as="h2" fontSize="20px" fontWeight={700} mb={2}>
                {conference}ern Conference
              </Text>
              {isLoading ? <StandingsSkeleton rows={15} /> : <ConferenceTable teams={teams} conference={conference} />}
            </Box>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default StandingsPage;
