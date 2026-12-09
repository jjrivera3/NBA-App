import { accountsEnabled, validateEnv } from "./env.js";

describe("validateEnv", () => {
  it("runs without a database or Clerk (live scores only)", () => {
    const env = validateEnv({ NODE_ENV: "production", ALLOWED_ORIGINS: "https://a.com" });
    expect(env.DATABASE_URL).toBeUndefined();
    expect(accountsEnabled(env)).toBe(false);
    expect(accountsEnabled({ ...env, DATABASE_URL: "postgresql://x", CLERK_SECRET_KEY: "sk_test" })).toBe(true);
  });

  it("fills in defaults for local development", () => {
    const env = validateEnv({ DATABASE_URL: "postgresql://x" });
    expect(env).toMatchObject({ PORT: 8787, NODE_ENV: "development", ALLOWED_ORIGINS: [] });
  });

  it("requires allowed origins in production", () => {
    expect(() => validateEnv({ NODE_ENV: "production" })).toThrow(/ALLOWED_ORIGINS/);
  });

  it("splits allowed origins", () => {
    const env = validateEnv({ DATABASE_URL: "postgresql://x", ALLOWED_ORIGINS: "https://a.com, https://b.com ," });
    expect(env.ALLOWED_ORIGINS).toEqual(["https://a.com", "https://b.com"]);
  });
});
