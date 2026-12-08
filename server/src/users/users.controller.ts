import { Controller, Get } from "@nestjs/common";
import type { AuthContext } from "../auth/auth.types.js";
import { CurrentAuth } from "../auth/current-auth.decorator.js";
import { UsersService } from "./users.service.js";

@Controller("me")
export class UsersController {
  constructor(private readonly users: UsersService) {}

  /** GET /api/me: the signed-in user's profile (created on first call). */
  @Get()
  async me(@CurrentAuth() auth: AuthContext) {
    const u = await this.users.findOrCreate(auth.clerkId);
    return { id: u.id, username: u.username, displayName: u.displayName, imageUrl: u.imageUrl, createdAt: u.createdAt };
  }
}
