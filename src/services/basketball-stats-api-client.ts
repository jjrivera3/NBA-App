import { getJSON, RequestConfig } from "./http";

// Routes through our serverless proxy, which injects the key server-side.
const HEADERS = { "x-rapidapi-host": "basketball-head.p.rapidapi.com" };

class BasketballStatsAPIClient {
  endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  getAll = <T>(config?: RequestConfig): Promise<T> => {
    // Only append config.url when present; a trailing slash makes RapidAPI 404.
    const path = config?.url ? `${this.endpoint}/${config.url}` : this.endpoint;
    return getJSON<T>(`/api/rapidapi${path}`, { ...config, headers: HEADERS });
  };
}

export default BasketballStatsAPIClient;
