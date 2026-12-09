import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { Public } from "../auth/public.decorator.js";
import { getUpstreamCallCount } from "../live/rapidapi.js";
import { LiveSocketServer } from "../live/live-socket.server.js";
import { TopicManager } from "../live/topics.js";
import { PrismaService } from "../prisma/prisma.service.js";

@Public()
@Controller("health")
export class HealthController {
  constructor(
    private readonly db: PrismaService,
    private readonly live: LiveSocketServer,
    private readonly topics: TopicManager,
  ) {}

  /** GET /health: Railway's health check. 503 if a configured database is unreachable. */
  @Get()
  async health() {
    if (this.db.enabled) {
      try {
        await this.db.$queryRaw`SELECT 1`;
      } catch {
        throw new ServiceUnavailableException({ ok: false, database: "unreachable" });
      }
    }
    return {
      ok: true,
      database: this.db.enabled ? "ok" : "not configured",
      clients: this.live.clientCount,
      upstreamCalls: getUpstreamCallCount(),
      ...this.topics.stats(),
    };
  }
}
