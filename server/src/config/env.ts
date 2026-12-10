/**
 * Environment variables, checked once at startup. A missing required value
 * stops the server with a clear message instead of failing on first use.
 *
 * The database and Clerk are optional: without them the server still runs the
 * live-scores WebSocket, and account routes answer 503 until both are set.
 */
export interface Env {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL?: string;
  CLERK_SECRET_KEY?: string;
  CLERK_JWT_KEY?: string;
  RAPIDAPI_KEY?: string;
  /** The 2K ratings Run It checks caps against: the site's own /api/ratings. */
  RATINGS_URL: string;
  /** Site origins allowed to call the API and open the live socket. */
  ALLOWED_ORIGINS: string[];
}

export function validateEnv(raw: Record<string, unknown>): Env {
  const str = (k: string) => (typeof raw[k] === "string" && (raw[k] as string).trim() ? (raw[k] as string).trim() : undefined);
  const production = str("NODE_ENV") === "production";
  const errors: string[] = [];

  const ALLOWED_ORIGINS = (str("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (production && ALLOWED_ORIGINS.length === 0) errors.push("ALLOWED_ORIGINS is required in production");

  if (errors.length) throw new Error(`Invalid environment:\n  - ${errors.join("\n  - ")}`);

  return {
    NODE_ENV: str("NODE_ENV") ?? "development",
    PORT: Number(str("PORT")) || 8787,
    DATABASE_URL: str("DATABASE_URL"),
    CLERK_SECRET_KEY: str("CLERK_SECRET_KEY"),
    CLERK_JWT_KEY: str("CLERK_JWT_KEY")?.replace(/\\n/g, "\n"),
    RAPIDAPI_KEY: str("RAPIDAPI_KEY"),
    RATINGS_URL: str("RATINGS_URL") ?? "https://www.heatcheckhub.com/api/ratings",
    ALLOWED_ORIGINS,
  };
}

/** Accounts (sign-in, /api/me, Run It) need both a database and a Clerk key. */
export const accountsEnabled = (env: Pick<Env, "DATABASE_URL" | "CLERK_SECRET_KEY" | "CLERK_JWT_KEY">) =>
  Boolean(env.DATABASE_URL && (env.CLERK_SECRET_KEY || env.CLERK_JWT_KEY));
