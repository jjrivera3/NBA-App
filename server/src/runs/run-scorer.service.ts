import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { accountsEnabled, type Env } from "../config/env.js";
import { Prisma } from "../generated/prisma/client.js";
import { TopicManager } from "../live/topics.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { allFinal, linesFor, type BoxData, type RunGame } from "./box-lines.js";
import { settle, type LineupSpot, type PlayerLine } from "./rules.js";
import { SlateService } from "./slate.service.js";

const TICK_MS = 30_000;
/** Settle with what we have if games never report final (postponed mid-night, feed trouble). */
const GIVE_UP_MS = 14 * 60 * 60_000;

/**
 * Runs Run It's clock, every 30 seconds:
 *  - at lock (first tip-off), an answered run goes live and an unanswered one expires;
 *  - while live, each five's lines are rebuilt from the box scores;
 *  - when every game is final, the winner is settled.
 *
 * Box scores come from the live-updates topics, so a game is polled upstream
 * once however many runs (and site visitors) are watching it.
 */
@Injectable()
export class RunScorer implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(RunScorer.name);
  private timer?: NodeJS.Timeout;
  private running = false;
  /** Box score per game, and how to stop watching it. */
  private readonly boxes = new Map<string, BoxData>();
  private readonly watching = new Map<string, () => void>();

  constructor(
    private readonly db: PrismaService,
    private readonly slate: SlateService,
    private readonly topics: TopicManager,
    private readonly config: ConfigService<Env, true>,
  ) {}

  onApplicationBootstrap() {
    const enabled = accountsEnabled({
      DATABASE_URL: this.config.get("DATABASE_URL", { infer: true }),
      CLERK_SECRET_KEY: this.config.get("CLERK_SECRET_KEY", { infer: true }),
      CLERK_JWT_KEY: this.config.get("CLERK_JWT_KEY", { infer: true }),
    });
    if (!enabled || process.env.RUN_SCORER === "off") return;
    this.timer = setInterval(() => void this.tick(), TICK_MS);
    setTimeout(() => void this.tick(), 2_000);
  }

  onApplicationShutdown() {
    clearInterval(this.timer);
    for (const stop of this.watching.values()) stop();
    this.watching.clear();
  }

  /** One pass. Public so tests can drive it. */
  async tick(now = new Date()) {
    if (this.running) return;
    this.running = true;
    try {
      await this.lock(now);
      await this.score(now);
    } catch (err) {
      this.logger.error(`Run It tick failed: ${err instanceof Error ? err.stack : err}`);
    } finally {
      this.running = false;
    }
  }

  /** Feed a box score in directly (tests); normally they arrive from the topics. */
  setBox(gameId: string, data: BoxData) {
    this.boxes.set(gameId, data);
  }

  private async lock(now: Date) {
    const due = await this.db.run.findMany({ where: { status: "open", lockAt: { lte: now } }, include: { entries: true } });
    for (const run of due) {
      if (run.entries.length < 2) {
        await this.db.run.update({ where: { id: run.id }, data: { status: "expired" } });
        continue;
      }
      const teams = new Set(run.entries.flatMap((e) => (e.lineup as unknown as LineupSpot[]).map((s) => s.player.team)));
      const slate = await this.slate.games(run.date);
      const games: RunGame[] = slate.filter((g) => g.teams.some((t) => teams.has(t))).map(({ id, start, teams }) => ({ id, start, teams }));
      // Only flip if still open: a second server instance may have got here first.
      await this.db.run.updateMany({ where: { id: run.id, status: "open" }, data: { status: "live", games: games as unknown as Prisma.InputJsonValue } });
    }
  }

  private async score(now: Date) {
    const live = await this.db.run.findMany({ where: { status: "live" }, include: { entries: true } });
    const needed = new Set<string>();

    for (const run of live) {
      const games = (run.games as unknown as RunGame[] | null) ?? [];
      // Watch a game from its tip-off (its box score doesn't exist before).
      for (const g of games) if (Date.parse(g.start) <= now.getTime()) needed.add(g.id);
      this.watch(needed);

      for (const e of run.entries) {
        const lines = linesFor(e.lineup as unknown as LineupSpot[], games, this.boxes);
        if (JSON.stringify(lines) !== JSON.stringify(e.lines)) {
          await this.db.runEntry.update({ where: { id: e.id }, data: { lines: lines as unknown as Prisma.InputJsonValue } });
          e.lines = lines as unknown as Prisma.JsonValue;
        }
      }

      const done = allFinal(games, this.boxes) || now.getTime() - run.lockAt.getTime() > GIVE_UP_MS;
      if (!done) continue;
      const [a, b] = run.entries;
      const sideOf = (e: typeof a) => ({ lines: (e.lines as unknown as PlayerLine[]) ?? [], guess: e.guess, lockedAt: e.createdAt });
      const { winner, decidedBy } = settle(sideOf(a), sideOf(b));
      await this.db.run.updateMany({
        where: { id: run.id, status: "live" },
        data: { status: "final", winnerId: (winner === "a" ? a : b).userId, decidedBy, settledAt: now },
      });
    }

    // Stop watching games no live run needs any more.
    for (const [id, stop] of this.watching) {
      if (!needed.has(id)) {
        stop();
        this.watching.delete(id);
        this.boxes.delete(id);
      }
    }
  }

  private watch(ids: Set<string>) {
    for (const id of ids) {
      if (this.watching.has(id) || !this.topics.isValidTopic(`boxscore:${id}`)) continue;
      this.watching.set(
        id,
        this.topics.subscribe(`boxscore:${id}`, (msg) => {
          if (msg.type === "update") this.boxes.set(id, msg.data as BoxData);
        }),
      );
    }
  }
}
