import TeamStore from "../entities/TeamStore";
import axios, { AxiosRequestConfig } from "axios";

export interface FetchResponse<T> {
  loss: string;
  wins: number;
  espnLogo1: string;
  conference: string;
  teamName: string;
  teamCity: string;
  find(
    arg0: (team: import("../entities/TeamInfo").default) => boolean
  ): unknown;
  body: {
    wins: number;
    loss: string;
    conference: string;
    teamName: string;
    teamCity: string;
    schedule?: unknown;
    forEach(callback: (team: TeamStore) => void): void;
    teamId: string;
    seasonId: string;
    roster: T[]; // Roster is the array of players
  };
}

const fantasyStatsAxiosInstance = axios.create({
  // Routes through our serverless proxy, which injects the key server-side.
  baseURL: "/api/rapidapi",
  headers: {
    "x-rapidapi-host": "tank01-fantasy-stats.p.rapidapi.com",
  },
});

class FantasyStatsAPIClient<T> {
  endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  // Add config param to accept dynamic params like teamID and others
  getAll = (config?: AxiosRequestConfig) => {
    return fantasyStatsAxiosInstance
      .get<FetchResponse<T>>(this.endpoint, config)
      .then((res) => res.data);
  };

  /** Same request, for endpoints whose response doesn't fit FetchResponse. */
  getAs = <R>(config?: AxiosRequestConfig) =>
    fantasyStatsAxiosInstance.get<R>(this.endpoint, config).then((res) => res.data);
}

export default FantasyStatsAPIClient;
