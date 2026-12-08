import { getJSON, RequestConfig } from "./http";

// Routes through our serverless proxy, which injects the key server-side.
const HEADERS = { "x-rapidapi-host": "api-basketball-nba.p.rapidapi.com" };

class NBAAPIClient {
  endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  getAll = <T>(config?: RequestConfig): Promise<T> => {
    // Only append config.url when present; otherwise a trailing slash
    // (e.g. "/nbascoreboard/") makes RapidAPI 404.
    const path = config?.url ? `${this.endpoint}/${config.url}` : this.endpoint;
    return getJSON<T>(`/api/rapidapi${path}`, { ...config, headers: HEADERS });
  };
}

export default NBAAPIClient;
