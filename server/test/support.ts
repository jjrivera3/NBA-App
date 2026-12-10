// Shared by the e2e tests: a stand-in for Clerk's signing key and session tokens.
import { generateKeyPairSync, sign } from "node:crypto";

export const DB = process.env.TEST_DATABASE_URL;
export const ORIGIN = "http://localhost:5173";
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });

/** Point the app at the test database and our test signing key. */
export function testEnv() {
  if (!new URL(DB!).pathname.endsWith("_test")) throw new Error("TEST_DATABASE_URL must name a *_test database");
  Object.assign(process.env, {
    DATABASE_URL: DB,
    CLERK_SECRET_KEY: "",
    CLERK_JWT_KEY: publicKey.export({ type: "spki", format: "pem" }).toString(),
    ALLOWED_ORIGINS: ORIGIN,
    RUN_SCORER: "off",
  });
}

/** A session token shaped like Clerk's, signed with our test key. */
export function token(sub: string, opts: { azp?: string; expiresIn?: number } = {}) {
  const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const head = b64({ alg: "RS256", typ: "JWT", kid: "test", cat: "cl_B7d4PD111AAA" });
  const body = b64({ sub, sid: "sess_test", azp: opts.azp ?? ORIGIN, iat: now - 5, nbf: now - 5, exp: now + (opts.expiresIn ?? 60) });
  const sig = sign("RSA-SHA256", Buffer.from(`${head}.${body}`), privateKey).toString("base64url");
  return `${head}.${body}.${sig}`;
}
