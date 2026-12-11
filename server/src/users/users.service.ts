import { BadRequestException, ConflictException, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { createClerkClient } from "@clerk/backend";
import type { Env } from "../config/env.js";
import type { User } from "../generated/prisma/client.js";
import { Prisma } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { isTeam } from "../runs/teams.js";

export const USERNAME_RULE = /^[A-Za-z0-9_]{3,20}$/;
const RESERVED = new Set(["you", "admin", "administrator", "heatcheck", "heatcheckhub", "support", "official", "nba", "moderator", "system", "null", "undefined"]);

/** Nicknames: 1 to 20 letters, numbers, spaces, periods, apostrophes or hyphens. */
export const NICKNAME_RULE = /^[\p{L}\p{N}][\p{L}\p{N} .'’-]{0,19}$/u;

export interface ProfileUpdate {
  username?: unknown;
  nickname?: unknown;
  favoriteTeam?: unknown;
  ageConfirmed?: unknown;
}

/** What /api/me returns. The full name stays private (not sent to anyone else). */
export const meView = (u: User) => ({
  id: u.id,
  username: u.username,
  nickname: u.nickname,
  displayName: u.displayName,
  imageUrl: u.imageUrl,
  favoriteTeam: u.favoriteTeam,
  onboarded: Boolean(u.onboardedAt && u.username),
  createdAt: u.createdAt,
});

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    private readonly db: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /**
   * Our row for a Clerk user, created on their first request. The name
   * and avatar are copied from Clerk then. The username is chosen on the
   * welcome screen (updateProfile).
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

  /**
   * The welcome screen and profile settings. The first time it needs a username
   * and "I'm 13 or older"; after that each field can change on its own.
   * Usernames are unique ignoring case.
   */
  async updateProfile(user: User, body: ProfileUpdate): Promise<User> {
    const data: Prisma.UserUpdateInput = {};
    if (body.username !== undefined) {
      const name = typeof body.username === "string" ? body.username.trim() : "";
      if (!USERNAME_RULE.test(name)) throw new BadRequestException("Usernames are 3 to 20 letters, numbers or underscores");
      if (RESERVED.has(name.toLowerCase())) throw new BadRequestException("That username is reserved");
      data.username = name;
      data.usernameKey = name.toLowerCase();
    }
    if (body.nickname !== undefined) {
      // "" or null clears it; spaces inside are squeezed to one.
      const nick = typeof body.nickname === "string" ? body.nickname.trim().replace(/\s+/g, " ") : body.nickname === null ? "" : null;
      if (nick === null) throw new BadRequestException("Nickname must be text");
      if (nick && !NICKNAME_RULE.test(nick)) throw new BadRequestException("Nicknames are up to 20 letters, numbers, spaces, periods, apostrophes or hyphens");
      if (nick && RESERVED.has(nick.toLowerCase())) throw new BadRequestException("That nickname is reserved");
      data.nickname = nick || null;
    }
    if (body.favoriteTeam !== undefined) {
      if (body.favoriteTeam !== null && !isTeam(body.favoriteTeam)) throw new BadRequestException("Unknown team");
      data.favoriteTeam = body.favoriteTeam;
    }
    if (!user.onboardedAt) {
      if (!data.username && !user.username) throw new BadRequestException("Choose a username");
      if (body.ageConfirmed !== true) throw new BadRequestException("You need to be 13 or older to use Heat Check Hub accounts");
      data.onboardedAt = new Date();
    }
    try {
      return await this.db.user.update({ where: { id: user.id }, data });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") throw new ConflictException("That username is taken");
      throw err;
    }
  }

  private async clerkProfile(clerkId: string) {
    const secretKey = this.config.get("CLERK_SECRET_KEY", { infer: true });
    if (!secretKey) return {};
    try {
      const u = await createClerkClient({ secretKey }).users.getUser(clerkId);
      return {
        displayName: [u.firstName, u.lastName].filter(Boolean).join(" ") || null,
        imageUrl: u.imageUrl,
      };
    } catch (err) {
      this.logger.warn(`Couldn't load Clerk profile for ${clerkId}: ${err instanceof Error ? err.message : err}`);
      return {};
    }
  }
}
