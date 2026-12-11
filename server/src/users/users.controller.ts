import { Body, Controller, Get, Patch } from "@nestjs/common";
import type { AuthContext } from "../auth/auth.types.js";
import { CurrentAuth } from "../auth/current-auth.decorator.js";
import { meView, UsersService, type ProfileUpdate } from "./users.service.js";

@Controller("me")
export class UsersController {
  constructor(private readonly users: UsersService) {}

  /** GET /api/me: the signed-in user's profile (created on first call). */
  @Get()
  async me(@CurrentAuth() auth: AuthContext) {
    return meView(await this.users.findOrCreate(auth.clerkId));
  }

  /** PATCH /api/me { username?, nickname?, favoriteTeam?, ageConfirmed? }: the welcome screen and profile settings. */
  @Patch()
  async update(@CurrentAuth() auth: AuthContext, @Body() body: ProfileUpdate) {
    const user = await this.users.findOrCreate(auth.clerkId);
    return meView(await this.users.updateProfile(user, body ?? {}));
  }
}
