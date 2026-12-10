import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query } from "@nestjs/common";
import type { AuthContext } from "../auth/auth.types.js";
import { CurrentAuth } from "../auth/current-auth.decorator.js";
import { OptionalAuth, Public } from "../auth/public.decorator.js";
import { UsersService } from "../users/users.service.js";
import { SlateService } from "./slate.service.js";
import { RunsService, runView, type CreateInput, type FiveInput } from "./runs.service.js";

@Controller("runs")
export class RunsController {
  constructor(
    private readonly runs: RunsService,
    private readonly users: UsersService,
    private readonly slates: SlateService,
  ) {}

  /**
   * GET /api/runs/slate: the nights a new run can be for (tonight and
   * tomorrow, or the next night with games), each with its games and lock time. ?date=YYYY-MM-DD: that night's
   * games, for answering a challenge. Public: the build page shows it signed out.
   */
  @Get("slate")
  @Public()
  async slate(@Query("date") date?: string) {
    if (date !== undefined) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Math.abs(Date.parse(date) - Date.now()) > 30 * 86_400_000) throw new BadRequestException("Bad date");
      const games = await this.slates.games(date);
      return { date, games };
    }
    const nights = await this.slates.nights();
    // `nights`: what a new run can pick. The rest is the first night (older pages read it).
    return { ...(nights[0] ?? { date: null, games: [], lockAt: null }), nights };
  }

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

  /** PUT /api/runs/:id/five { players, guess }: change your five before tip-off. */
  @Put(":id/five")
  async editFive(@CurrentAuth() auth: AuthContext, @Param("id") id: string, @Body() body: FiveInput) {
    const user = await this.users.findOrCreate(auth.clerkId);
    return runView(await this.runs.editFive(user, id, body ?? {}), user);
  }

  /** DELETE /api/runs/:id: the challenger cancels before anyone answers. */
  @Delete(":id")
  @HttpCode(204)
  async cancel(@CurrentAuth() auth: AuthContext, @Param("id") id: string) {
    await this.runs.cancel(await this.users.findOrCreate(auth.clerkId), id);
  }
}
