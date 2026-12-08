import type { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Env } from "./config/env.js";

/** HTTP setup shared by main.ts and the e2e tests, so tests run the real thing. */
export function configureApp(app: INestApplication) {
  const origins = app.get<ConfigService<Env, true>>(ConfigService).get("ALLOWED_ORIGINS", { infer: true });
  app.setGlobalPrefix("api", { exclude: ["health"] });
  app.enableCors({ origin: origins.length ? origins : true, credentials: true });
  app.enableShutdownHooks();
  return app;
}
