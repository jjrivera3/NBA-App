import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClerkClient } from "@clerk/backend";
import type { Env } from "../config/env.js";
import type { User } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly db: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /**
   * Our row for a Clerk user, created on their first request. The profile
   * (name, avatar) is copied from Clerk then; it is refreshable later.
   */
  async findOrCreate(clerkId: string): Promise<User> {
    const existing = await this.db.user.findUnique({ where: { clerkId } });
    if (existing) return existing;

    const profile = await this.clerkProfile(clerkId);
    return this.db.user.upsert({
      where: { clerkId }, // two first requests at once: the second just reads
      create: { clerkId, ...profile },
      update: {},
    });
  }

  private async clerkProfile(clerkId: string) {
    const secretKey = this.config.get("CLERK_SECRET_KEY", { infer: true });
    if (!secretKey) return {};
    try {
      const u = await createClerkClient({ secretKey }).users.getUser(clerkId);
      return {
        username: u.username,
        displayName: [u.firstName, u.lastName].filter(Boolean).join(" ") || null,
        imageUrl: u.imageUrl,
      };
    } catch (err) {
      this.logger.warn(`Couldn't load Clerk profile for ${clerkId}: ${err instanceof Error ? err.message : err}`);
      return {};
    }
  }
}
