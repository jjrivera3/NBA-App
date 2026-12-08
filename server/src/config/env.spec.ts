import { validateEnv } from "./env.js";

describe("validateEnv", () => {
  it("needs a database", () => {
    expect(() => validateEnv({})).toThrow(/DATABASE_URL/);
  });

  it("fills in defaults for local development", () => {
    const env = validateEnv({ DATABASE_URL: "postgresql://x" });
    expect(env).toMatchObject({ PORT: 8787, NODE_ENV: "development", ALLOWED_ORIGINS: [] });
  });

  it("requires Clerk and allowed origins in production", () => {
    expect(() => validateEnv({ NODE_ENV: "production", DATABASE_URL: "postgresql://x" })).toThrow(/CLERK_SECRET_KEY[\s\S]*ALLOWED_ORIGINS/);
  });

  it("splits allowed origins", () => {
    const env = validateEnv({ DATABASE_URL: "postgresql://x", ALLOWED_ORIGINS: "https://a.com, https://b.com ," });
    expect(env.ALLOWED_ORIGINS).toEqual(["https://a.com", "https://b.com"]);
  });
});
