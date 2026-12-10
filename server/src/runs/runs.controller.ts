import { Body, Controller, Delete, Get, HttpCode, Param, Post } from "@nestjs/common";
import type { AuthContext } from "../auth/auth.types.js";
import { CurrentAuth } from "../auth/current-auth.decorator.js";
import { OptionalAuth } from "../auth/public.decorator.js";
import { UsersService } from "../users/users.service.js";
import { RunsService, runView, type CreateInput, type FiveInput } from "./runs.service.js";

@Controller("runs")
export class RunsController {
  constructor(
    private readonly runs: RunsService,
    private readonly users: UsersService,
  ) {}

  /** GET /api/runs: your runs, and your record. */
  @Get()
  async list(@CurrentAuth() auth: AuthContext) {
    const user = await this.users.findOrCreate(auth.clerkId);
    const [runs, records] = await Promise.all([this.runs.mine(user), this.runs.records(user)]);
    const record = { won: 0, lost: 0 };
    for (const r of records.values()) {
      record.won += r.won;
      record.lost += r.lost;
    }
    return {
      runs: runs.map((run) => runView(run, user, records.get(run.entries.find((e) => e.userId !== user.id)?.userId ?? ""))),
      record,
    };
  }

  /** POST /api/runs { players, cap, guess, message? }: start a run. */
  @Post()
  async create(@CurrentAuth() auth: AuthContext, @Body() body: CreateInput) {
    const user = await this.users.findOrCreate(auth.clerkId);
    return runView(await this.runs.create(user, body ?? {}), user);
  }

  /** GET /api/runs/:id: anyone with the link; a signed-in player sees their side. */
  @Get(":id")
  @OptionalAuth()
  async get(@CurrentAuth() auth: AuthContext | undefined, @Param("id") id: string) {
    const run = await this.runs.get(id);
    const user = auth ? await this.users.findOrCreate(auth.clerkId) : null;
    const opp = user && run.entries.some((e) => e.userId === user.id) ? run.entries.find((e) => e.userId !== user.id) : undefined;
    const record = user && opp ? (await this.runs.records(user, opp.userId)).get(opp.userId) : undefined;
    return runView(run, user, record);
  }

  /** POST /api/runs/:id/accept { players, guess }: answer a challenge. */
  @Post(":id/accept")
  async accept(@CurrentAuth() auth: AuthContext, @Param("id") id: string, @Body() body: FiveInput) {
    const user = await this.users.findOrCreate(auth.clerkId);
    return runView(await this.runs.accept(user, id, body ?? {}), user);
  }

  /** DELETE /api/runs/:id: the challenger cancels before anyone answers. */
  @Delete(":id")
  @HttpCode(204)
  async cancel(@CurrentAuth() auth: AuthContext, @Param("id") id: string) {
    await this.runs.cancel(await this.users.findOrCreate(auth.clerkId), id);
  }
}
