import useTeamInfo from "./useTeamInfo";

export interface StandingsTeam {
  teamAbv: string;
  conferenceAbv: string;
  wins: string;
  loss: string;
  teamCity: string;
  teamName: string;
}

const useStandings = () => {
  const { data, isLoading, isError } = useTeamInfo(null, { teamStats: "true" });
  const teams: StandingsTeam[] = Array.isArray(data?.body) ? data.body : [];
  return { teams, isLoading, isError };
};

export default useStandings;
