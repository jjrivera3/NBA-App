// Heat Check Hub server: one process for everything.
//
//   GET  /health     health check (database + live-updates stats), public
//   /api/*           REST API; requires a Clerk session unless marked @Public()
//   WS   /live       live scores and box scores (see live/live-socket.server.ts)

import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { AppModule } from "./app.module.js";
import type { Env } from "./config/env.js";
import { configureApp } from "./configure-app.js";

// Local dev: load server/.env if present (Railway injects env vars).
try {
  process.loadEnvFile(".env");
} catch {
  /* no .env file */
}

async function bootstrap() {
  const app = configureApp(await NestFactory.create(AppModule));
  const port = app.get<ConfigService<Env, true>>(ConfigService).get("PORT", { infer: true });
  await app.listen(port);
  console.log(`[startup] listening on http://localhost:${port} (REST /api, health /health, ws /live)`);
}
await bootstrap();
