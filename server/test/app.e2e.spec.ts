// End-to-end tests: the real app against a real Postgres.
// Needs TEST_DATABASE_URL pointing at a throwaway database whose name ends in
// "_test" (its tables get emptied), e.g.
//   TEST_DATABASE_URL=postgresql://postgres@localhost:5432/heatcheck_test npm test
// Sessions are signed with a test key standing in for Clerk's (support.ts).

import { execSync } from "node:child_process";
import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { DB, testEnv, token } from "./support.js";

describe.skipIf(!DB)("app (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    testEnv();
    execSync("npx prisma migrate deploy", { stdio: "ignore", env: process.env });

    const { Test } = await import("@nestjs/testing");
    const { AppModule } = await import("../src/app.module.js");
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    const { PrismaService } = await import("../src/prisma/prisma.service.js");
    await app.get(PrismaService).user.deleteMany();
    const { configureApp } = await import("../src/configure-app.js");
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it("GET /health is public and checks the database", async () => {
    const res = await request(app.getHttpServer()).get("/health").expect(200);
    expect(res.body).toMatchObject({ ok: true, database: "ok" });
  });

  it("GET /api/me needs a session", async () => {
    await request(app.getHttpServer()).get("/api/me").expect(401);
  });

  it("rejects garbage, expired and other-site sessions", async () => {
    const server = app.getHttpServer();
    await request(server).get("/api/me").set("Authorization", "Bearer abc.def.ghi").expect(401);
    await request(server).get("/api/me").set("Authorization", `Bearer ${token("user_1", { expiresIn: -120 })}`).expect(401);
    await request(server).get("/api/me").set("Authorization", `Bearer ${token("user_1", { azp: "https://evil.example" })}`).expect(401);
  });

  it("creates the user on first request, then returns the same one", async () => {
    const server = app.getHttpServer();
    const first = await request(server).get("/api/me").set("Authorization", `Bearer ${token("user_1")}`).expect(200);
    const again = await request(server).get("/api/me").set("Authorization", `Bearer ${token("user_1")}`).expect(200);
    const other = await request(server).get("/api/me").set("Authorization", `Bearer ${token("user_2")}`).expect(200);
    expect(again.body.id).toBe(first.body.id);
    expect(other.body.id).not.toBe(first.body.id);
  });
});
