import Player from "./Player";

export default interface Team {
  teamId: string;
  name: string;
  light: number;
  color: string;
  logo: string;
  abbreviation: string;
  info: {
    city: string;
    abbrev: string;
    colors: string[];
    logoImage: string;
  };
  Roster?: Record<string, Player>;
}
