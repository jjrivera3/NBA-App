/** Query params and headers for a GET, shaped like the axios config it replaced. */
export interface RequestConfig {
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
  /** Extra path segment, appended by the API clients. */
  url?: string;
}

export class HttpError extends Error {
  constructor(public status: number, url: string) {
    super(`Request failed with status ${status}: ${url}`);
  }
}

/**
 * GET a URL and parse the JSON body. Undefined and null params are left out,
 * non-2xx responses throw, and an empty body (RapidAPI's 202 "not ready")
 * comes back as an empty string, as it did with axios.
 */
export const getJSON = async <T>(path: string, { params, headers }: RequestConfig = {}): Promise<T> => {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null) qs.append(key, String(value));
  }
  const query = qs.toString();
  const url = query ? `${path}?${query}` : path;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new HttpError(res.status, path);
  const text = await res.text();
  if (!text) return "" as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as T;
  }
};
