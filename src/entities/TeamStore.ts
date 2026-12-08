import Player from "./Player";

// Define the structure for a team
export default interface Team {
  Roster: Record<string, Player>;
  teamName?: string;
  color: string;
  logo: string;
  abbreviation: string;
  teamId: string;
  name: string;
  light: number;
  info: {
    name: string;
    city: string;
    abbrev: string;
    colors: string[];
    logoImage: string;
  };
}
