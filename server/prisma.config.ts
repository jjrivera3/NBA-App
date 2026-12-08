// Prisma CLI config (migrate, generate, studio). Locally it reads server/.env;
// on Railway, DATABASE_URL comes from the linked Postgres service.
import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile(".env");
} catch {
  /* no .env file: production injects env vars */
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
