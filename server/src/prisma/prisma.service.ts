import { Injectable, OnModuleDestroy } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PrismaPg } from "@prisma/adapter-pg";
import type { Env } from "../config/env.js";
import { PrismaClient } from "../generated/prisma/client.js";

/**
 * The app's one Prisma client (one connection pool). Inject it anywhere:
 * `constructor(private readonly db: PrismaService) {}` then `this.db.user...`.
 * Without DATABASE_URL it is never used (`enabled` is false); the pool only
 * connects on the first query.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  readonly enabled: boolean;

  constructor(config: ConfigService<Env, true>) {
    const url = config.get("DATABASE_URL", { infer: true });
    super({ adapter: new PrismaPg({ connectionString: url }) });
    this.enabled = Boolean(url);
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
