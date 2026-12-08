import TeamStore from "../entities/TeamStore";
import { getJSON, RequestConfig } from "./http";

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

// Routes through our serverless proxy, which injects the key server-side.
const BASE = "/api/rapidapi";
const HEADERS = { "x-rapidapi-host": "tank01-fantasy-stats.p.rapidapi.com" };

class FantasyStatsAPIClient<T> {
  endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  // Add config param to accept dynamic params like teamID and others
  getAll = (config?: RequestConfig) =>
    getJSON<FetchResponse<T>>(BASE + this.endpoint, { ...config, headers: HEADERS });

  /** Same request, for endpoints whose response doesn't fit FetchResponse. */
  getAs = <R>(config?: RequestConfig) => getJSON<R>(BASE + this.endpoint, { ...config, headers: HEADERS });
}

export default FantasyStatsAPIClient;
