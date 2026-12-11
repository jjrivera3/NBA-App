import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { Prisma, type Run, type RunEntry, type User } from "../generated/prisma/client.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { RatingsService } from "./ratings.service.js";
import { CAPS, eligibleFor, toLineup, type LineupSpot, type PlayerLine, type RunPlayer } from "./rules.js";
import { SlateService, type SlateGame } from "./slate.service.js";
import { isTeam } from "./teams.js";

/** A pick as the site sends it. Name and overall come from the server's ratings, not from here. */
export interface PickInput {
  key?: unknown;
  team?: unknown;
  pos?: unknown;
  espnID?: unknown;
}

export interface FiveInput {
  players?: unknown;
  guess?: unknown;
}

export interface CreateInput extends FiveInput {
  cap?: unknown;
  /** YYYY-MM-DD: one of the nights /api/runs/slate offers. Default: the first. */
  date?: unknown;
  message?: unknown;
}

const MAX_OPEN_RUNS = 10;
const MAX_MESSAGE = 140;

type RunWithEntries = Run & { entries: (RunEntry & { user: User })[] };
const WITH_ENTRIES = { entries: { include: { user: true } } } as const;

/** 10 characters from [A-Za-z0-9]: the challenge link, hard to guess. */
function runId() {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  return [...randomBytes(10)].map((b) => abc[b % abc.length]).join("");
}

export function requireOnboarded(user: User) {
  if (!user.onboardedAt || !user.username) throw new ForbiddenException("Choose a username first");
}

@Injectable()
export class RunsService {
  constructor(
    private readonly db: PrismaService,
    private readonly ratings: RatingsService,
    private readonly slate: SlateService,
  ) {}

  /** Start a run: the challenger's five, under the cap they chose, for tonight's games. */
  async create(user: User, body: CreateInput): Promise<RunWithEntries> {
    requireOnboarded(user);
    const cap = Number(body.cap);
    if (!CAPS.includes(cap as (typeof CAPS)[number])) throw new BadRequestException("Pick a cap: 400, 430 or 460");
    const message = typeof body.message === "string" ? body.message.trim().slice(0, MAX_MESSAGE) || null : null;

    // Tonight or tomorrow (whichever they picked, the first by default).
    const nights = await this.slate.nights();
    if (!nights.length) throw new ConflictException("There are no NBA games in the next week. Come back when the schedule picks up.");
    const slate = body.date === undefined ? nights[0] : nights.find((n) => n.date === body.date);
    if (!slate) throw new BadRequestException("Runs can be for tonight or tomorrow night. Pick one of those.");
    const { date } = slate;
    const lockAt = new Date(slate.lockAt);
    const { lineup, guess } = await this.checkFive(body, cap, await this.slate.games(date));

    const open = await this.db.run.count({ where: { creatorId: user.id, status: "open" } });
    if (open >= MAX_OPEN_RUNS) throw new ConflictException(`You have ${open} open runs. Wait for one to start or cancel one.`);

    for (let attempt = 0; ; attempt++) {
      try {
        return await this.db.run.create({
          data: {
            id: runId(),
            creatorId: user.id,
            cap,
            date,
            lockAt,
            message,
            entries: { create: { userId: user.id, role: "challenger", lineup: lineup as unknown as Prisma.InputJsonValue, guess } },
          },
          include: WITH_ENTRIES,
        });
      } catch (err) {
        // An id that's already taken (very unlikely): try another.
        if (attempt < 3 && err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") continue;
        throw err;
      }
    }
  }

  /** Answer a challenge with your own five. First come, first served. */
  async accept(user: User, id: string, body: FiveInput): Promise<RunWithEntries> {
    requireOnboarded(user);
    const run = await this.get(id);
    if (run.entries.some((e) => e.userId === user.id)) throw new ConflictException(run.creatorId === user.id ? "You can't answer your own run. Send the link to a friend." : "You're already in this run");
    if (run.status !== "open" || run.lockAt <= new Date()) throw new ConflictException("This run has already locked");
    if (run.entries.length > 1) throw new ConflictException("Someone already answered this run");

    const { lineup, guess } = await this.checkFive(body, run.cap, await this.slate.games(run.date));
    try {
      await this.db.runEntry.create({
        data: { runId: run.id, userId: user.id, role: "opponent", lineup: lineup as unknown as Prisma.InputJsonValue, guess },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") throw new ConflictException("Someone already answered this run");
      throw err;
    }
    return this.get(id);
  }

  /** Change your five (and points call) before the lock. Counts as locking in again for the last tiebreaker. */
  async editFive(user: User, id: string, body: FiveInput): Promise<RunWithEntries> {
    const run = await this.get(id);
    const mine = run.entries.find((e) => e.userId === user.id);
    if (!mine) throw new ForbiddenException("You're not in this run");
    if (run.status !== "open" || run.lockAt <= new Date()) throw new ConflictException("Lineups are locked: the first game has tipped off");
    const { lineup, guess } = await this.checkFive(body, run.cap, await this.slate.games(run.date));
    await this.db.runEntry.update({
      where: { id: mine.id },
      data: { lineup: lineup as unknown as Prisma.InputJsonValue, guess, lockedAt: new Date() },
    });
    return this.get(id);
  }

  /** The challenger calls it off before anyone answers. */
  async cancel(user: User, id: string) {
    const run = await this.get(id);
    if (run.creatorId !== user.id) throw new ForbiddenException("Only the person who started a run can cancel it");
    if (run.status !== "open" || run.entries.length > 1) throw new ConflictException("Someone already answered: this run can't be canceled");
    await this.db.run.update({ where: { id }, data: { status: "canceled" } });
  }

  async get(id: string): Promise<RunWithEntries> {
    const run = typeof id === "string" && id.length <= 40 ? await this.db.run.findUnique({ where: { id }, include: WITH_ENTRIES }) : null;
    if (!run) throw new NotFoundException("Run not found");
    return run;
  }

  /** The user's runs, newest first (not canceled ones). */
  async mine(user: User): Promise<RunWithEntries[]> {
    return this.db.run.findMany({
      where: { entries: { some: { userId: user.id } }, status: { not: "canceled" } },
      include: WITH_ENTRIES,
      orderBy: { lockAt: "desc" },
      take: 50,
    });
  }

  /** Wins and losses against each opponent (user id), from finished runs. */
  async records(user: User, opponentId?: string): Promise<Map<string, { won: number; lost: number }>> {
    const runs = await this.db.run.findMany({
      where: {
        status: "final",
        AND: [{ entries: { some: { userId: user.id } } }, ...(opponentId ? [{ entries: { some: { userId: opponentId } } }] : [])],
      },
      select: { winnerId: true, entries: { select: { userId: true } } },
    });
    const out = new Map<string, { won: number; lost: number }>();
    for (const r of runs) {
      const opp = r.entries.find((e) => e.userId !== user.id)?.userId;
      if (!opp) continue;
      const rec = out.get(opp) ?? { won: 0, lost: 0 };
      if (r.winnerId === user.id) rec.won++;
      else rec.lost++;
      out.set(opp, rec);
    }
    return out;
  }

  /**
   * Five real players under the cap, each in a slot he can play, each in a game
   * that hasn't started. Overalls and names come from the 2K ratings, so a
   * browser can't make a player cheaper.
   */
  private async checkFive(body: FiveInput, cap: number, games: SlateGame[]): Promise<{ lineup: LineupSpot[]; guess: number }> {
    const guess = Number(body.guess);
    if (!Number.isInteger(guess) || guess < 0 || guess > 300) throw new BadRequestException("Your points call is a whole number from 0 to 300");
    const picks = Array.isArray(body.players) ? (body.players as PickInput[]) : [];
    if (picks.length !== 5) throw new BadRequestException("Pick five players");
    const keys = picks.map((p) => (typeof p?.key === "string" ? p.key : ""));
    if (keys.some((k) => !k || k.length > 80) || new Set(keys).size !== 5) throw new BadRequestException("Pick five different players");

    const rated = await this.ratings.lookup(keys);
    const players: RunPlayer[] = picks.map((p, i) => {
      const r = rated.get(keys[i]);
      if (!r) throw new BadRequestException(`Unknown player: ${keys[i]}`);
      if (!isTeam(p.team)) throw new BadRequestException(`${r.name}: unknown team`);
      const pos = typeof p.pos === "string" ? p.pos.slice(0, 8) : undefined;
      const espnID = typeof p.espnID === "string" && /^\d{1,12}$/.test(p.espnID) ? p.espnID : undefined;
      return { key: keys[i], name: r.name, team: p.team, espnID, pos, eligible: eligibleFor(pos), ovr: r.ovr };
    });

    for (const p of players) {
      const game = games.find((g) => g.teams.includes(p.team));
      if (!game) throw new BadRequestException(`${p.name} doesn't play tonight`);
      if (game.state !== "pre") throw new BadRequestException(`${p.name}'s game has already started`);
    }
    const used = players.reduce((n, p) => n + p.ovr, 0);
    if (used > cap) throw new BadRequestException(`Your five costs ${used}: that's ${used - cap} over the ${cap} cap. Ratings may have just updated.`);
    const lineup = toLineup(players);
    if (!lineup) throw new BadRequestException("Those five can't fill G, F, C and two flex spots");
    return { lineup, guess };
  }
}

// ─── What the site sees ───────────────────────────────────────

export interface SideView {
  /** "You", or their nickname, else their username. */
  name: string;
  /** Their username, when `name` is a nickname. */
  handle?: string;
  imageUrl: string | null;
  favoriteTeam: string | null;
  /** Their five is in (it may still be hidden). */
  built: boolean;
  lineup: LineupSpot[] | null;
  lines?: PlayerLine[];
  tiebreak?: { guess: number; lockedAt: string };
}

const side = (e: (RunEntry & { user: User }) | undefined, you: boolean, reveal: boolean): SideView => ({
  name: you ? "You" : (e?.user.nickname || e?.user.username || "Your opponent"),
  ...(!you && e?.user.nickname && e.user.username ? { handle: e.user.username } : {}),
  imageUrl: e?.user.imageUrl ?? null,
  favoriteTeam: e?.user.favoriteTeam ?? null,
  built: Boolean(e),
  lineup: e && (you || reveal) ? (e.lineup as unknown as LineupSpot[]) : null,
  ...(e && (you || reveal) && e.lines ? { lines: e.lines as unknown as PlayerLine[] } : {}),
  ...(e && (you || reveal) ? { tiebreak: { guess: e.guess, lockedAt: e.lockedAt.toISOString() } } : {}),
});

/**
 * A run from the viewer's side, in the shape the pages use (src/runit/types.ts).
 * Neither five is shown to the other side, or to anyone else, until lock.
 * Someone who isn't in a full run sees only who's playing.
 */
export function runView(run: RunWithEntries, viewer: User | null, record?: { won: number; lost: number }) {
  const challenger = run.entries.find((e) => e.role === "challenger");
  const opponent = run.entries.find((e) => e.role === "opponent");
  const mine = viewer ? run.entries.find((e) => e.userId === viewer.id) : undefined;
  const reveal = run.status === "live" || run.status === "final";
  const viewerRole = mine ? (mine.role as "challenger" | "opponent") : !opponent && run.status === "open" ? "invited" : "spectator";

  const base = {
    id: run.id,
    status: run.status,
    length: "1 night" as const,
    scoring: "Categories" as const,
    cap: run.cap,
    date: run.date,
    lockAt: run.lockAt.toISOString(),
    message: run.message,
    viewer: viewerRole,
  };
  if (viewerRole === "spectator") {
    return { ...base, youStarted: false, you: side(challenger, false, false), opponent: side(opponent, false, false), players: [challenger?.user.username, opponent?.user.username] };
  }
  const youStarted = viewerRole === "challenger";
  const theirs = youStarted ? opponent : challenger;
  const winner = run.status === "final" && run.winnerId ? (run.winnerId === viewer?.id ? "you" : "opp") : undefined;
  return {
    ...base,
    youStarted,
    you: mine ? side(mine, true, reveal) : { name: "You", imageUrl: null, favoriteTeam: null, built: false, lineup: null },
    opponent: side(theirs, false, reveal),
    ...(record && (record.won || record.lost) ? { record: `${record.won}–${record.lost}` } : {}),
    ...(winner ? { result: { leader: winner, decidedBy: run.decidedBy } } : {}),
  };
}
