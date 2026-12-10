import type { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Env } from "./config/env.js";

/** HTTP setup shared by main.ts and the e2e tests, so tests run the real thing. */
export function configureApp(app: INestApplication) {
  const origins = app.get<ConfigService<Env, true>>(ConfigService).get("ALLOWED_ORIGINS", { infer: true });
  // Don't advertise the framework, and stop browsers guessing content types.
  const http = app.getHttpAdapter().getInstance() as { disable(setting: string): void; use(fn: unknown): void };
  http.disable("x-powered-by");
  http.use((_req: unknown, res: { setHeader(k: string, v: string): void }, next: () => void) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    next();
  });
  app.setGlobalPrefix("api", { exclude: ["health"] });
  app.enableCors({ origin: origins.length ? origins : true, credentials: true });
  app.enableShutdownHooks();
  return app;
}
