// Run It end to end: profiles, starting and answering a run, hidden fives,
// lock at tip-off, scoring from box scores, and the winner. The 2K ratings,
// tonight's games and the box scores are stand-ins; the database is real.
// Needs TEST_DATABASE_URL (see app.e2e.spec.ts).

import { execSync } from "node:child_process";
import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { DB, testEnv, token } from "./support.js";

const H = 3600_000;
const RATINGS: Record<string, [string, number]> = {
  "stephen-curry": ["Stephen Curry", 95],
  "lebron-james": ["LeBron James", 90],
  "victor-wembanyama": ["Victor Wembanyama", 97],
  "draymond-green": ["Draymond Green", 78],
  "luke-kornet": ["Luke Kornet", 70],
  "austin-reaves": ["Austin Reaves", 82],
  "jayson-tatum": ["Jayson Tatum", 92],
  "jaylen-brown": ["Jaylen Brown", 88],
  "keldon-johnson": ["Keldon Johnson", 76],
  "nikola-jokic": ["Nikola Jokic", 98],
};
const pick = (key: string, team: string, pos: string) => ({ key, team, pos, espnID: "123" });
const FIVE_A = [pick("stephen-curry", "GSW", "PG"), pick("lebron-james", "LAL", "SF"), pick("victor-wembanyama", "SAS", "C"), pick("draymond-green", "GSW", "PF"), pick("luke-kornet", "SAS", "C")]; // 430
const FIVE_B = [pick("austin-reaves", "LAL", "SG"), pick("jayson-tatum", "BOS", "SF"), pick("jaylen-brown", "BOS", "SG"), pick("keldon-johnson", "SAS", "SF"), pick("luke-kornet", "SAS", "C")]; // 408

let firstTip = Date.now() + 2 * H;
const slate = () => [
  { id: "401", start: new Date(firstTip).toISOString(), state: "pre", statusName: "STATUS_SCHEDULED", teams: ["GSW", "LAL"] },
  { id: "402", start: new Date(firstTip + H).toISOString(), state: "pre", statusName: "STATUS_SCHEDULED", teams: ["SAS", "BOS"] },
  { id: "403", start: new Date(Date.now() - H).toISOString(), state: "in", statusName: "STATUS_IN_PROGRESS", teams: ["DEN", "MIA"] },
];

const KEYS = ["minutes", "points", "fieldGoalsMade-fieldGoalsAttempted", "threePointFieldGoalsMade-threePointFieldGoalsAttempted", "freeThrowsMade-freeThrowsAttempted", "rebounds", "assists", "turnovers", "steals", "blocks"];
const athlete = (name: string, pts: number, reb: number, ast: number) => ({
  athlete: { id: "1", displayName: name },
  stats: ["30", String(pts), "10-20", "2-5", "3-4", String(reb), String(ast), "2", "1", "1"],
});
const box = (teams: Record<string, ReturnType<typeof athlete>[]>) => ({
  players: Object.entries(teams).map(([abv, athletes]) => ({ team: { abbreviation: abv }, statistics: [{ keys: KEYS, athletes }] })),
  game: { status: { state: "post", shortDetail: "Final" } },
});

describe.skipIf(!DB)("Run It (e2e)", () => {
  let app: INestApplication;
  let server: ReturnType<INestApplication["getHttpServer"]>;
  let scorer: { tick(now?: Date): Promise<void>; setBox(id: string, data: unknown): void };
  const as = (user: string) => `Bearer ${token(user)}`;

  beforeAll(async () => {
    testEnv();
    execSync("npx prisma migrate deploy", { stdio: "ignore", env: process.env });
    const { Test } = await import("@nestjs/testing");
    const { AppModule } = await import("../src/app.module.js");
    const { RatingsService } = await import("../src/runs/ratings.service.js");
    const { SlateService } = await import("../src/runs/slate.service.js");
    const { TopicManager } = await import("../src/live/topics.js");
    const { RunScorer } = await import("../src/runs/run-scorer.service.js");
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(RatingsService)
      .useValue({
        lookup: async (keys: string[]) =>
          new Map(keys.filter((k) => RATINGS[k]).map((k) => [k, { name: RATINGS[k][0], ovr: RATINGS[k][1] }])),
      })
      .overrideProvider(SlateService)
      .useValue({
        games: async () => slate(),
        nights: async () => {
          const upcoming = slate().filter((g) => g.state === "pre");
          return [
            { date: "2026-12-10", games: upcoming, lockAt: new Date(firstTip).toISOString() },
            { date: "2026-12-11", games: upcoming, lockAt: new Date(firstTip + 24 * H).toISOString() },
          ];
        },
      })
      .overrideProvider(TopicManager)
      .useValue({ isValidTopic: () => false, subscribe: () => () => {}, stats: () => ({ topics: [] }) })
      .compile();
    app = moduleRef.createNestApplication();
    const { PrismaService } = await import("../src/prisma/prisma.service.js");
    await app.get(PrismaService).user.deleteMany();
    const { configureApp } = await import("../src/configure-app.js");
    configureApp(app);
    await app.init();
    server = app.getHttpServer();
    scorer = app.get(RunScorer);
  });

  afterAll(async () => {
    await app?.close();
  });

  it("asks new users for a username, 13+ and an optional team", async () => {
    const me = await request(server).get("/api/me").set("Authorization", as("user_a")).expect(200);
    expect(me.body).toMatchObject({ username: null, onboarded: false });

    await request(server).patch("/api/me").set("Authorization", as("user_a")).send({ username: "jj" }).expect(400); // too short
    await request(server).patch("/api/me").set("Authorization", as("user_a")).send({ username: "JJBuckets" }).expect(400); // no 13+
    const done = await request(server).patch("/api/me").set("Authorization", as("user_a")).send({ username: "JJBuckets", favoriteTeam: "GSW", ageConfirmed: true }).expect(200);
    expect(done.body).toMatchObject({ username: "JJBuckets", favoriteTeam: "GSW", onboarded: true });

    await request(server).patch("/api/me").set("Authorization", as("user_b")).send({ username: "jjbuckets", ageConfirmed: true }).expect(409); // taken, any case
    await request(server).patch("/api/me").set("Authorization", as("user_b")).send({ username: "Dre", favoriteTeam: "XXX", ageConfirmed: true }).expect(400);
    await request(server).patch("/api/me").set("Authorization", as("user_b")).send({ username: "Dre", ageConfirmed: true }).expect(200);
    await request(server).patch("/api/me").set("Authorization", as("user_c")).send({ username: "Mike", ageConfirmed: true }).expect(200);

    // Later edits: one field at a time.
    const team = await request(server).patch("/api/me").set("Authorization", as("user_a")).send({ favoriteTeam: null }).expect(200);
    expect(team.body).toMatchObject({ username: "JJBuckets", favoriteTeam: null });

    // An optional nickname: squeezed, checked, and cleared with "".
    const nick = await request(server).patch("/api/me").set("Authorization", as("user_a")).send({ nickname: "  Splash   Bro " }).expect(200);
    expect(nick.body).toMatchObject({ username: "JJBuckets", nickname: "Splash Bro" });
    await request(server).patch("/api/me").set("Authorization", as("user_a")).send({ nickname: "<script>" }).expect(400);
    await request(server).patch("/api/me").set("Authorization", as("user_a")).send({ nickname: "You" }).expect(400);
    await request(server).patch("/api/me").set("Authorization", as("user_a")).send({ nickname: "x".repeat(21) }).expect(400);
    const cleared = await request(server).patch("/api/me").set("Authorization", as("user_a")).send({ nickname: "" }).expect(200);
    expect(cleared.body.nickname).toBeNull();
  });

  it("tells the build page which night a new run is for, signed out", async () => {
    const res = await request(server).get("/api/runs/slate").expect(200);
    expect(res.body).toMatchObject({ date: "2026-12-10", lockAt: new Date(firstTip).toISOString() });
    expect(res.body.games.map((g: { id: string }) => g.id)).toEqual(["401", "402"]);
    expect(res.body.nights.map((n: { date: string }) => n.date)).toEqual(["2026-12-10", "2026-12-11"]);
    await request(server).get("/api/runs/slate?date=nope").expect(400);
  });

  it("needs a profile before starting a run", async () => {
    await request(server).post("/api/runs").set("Authorization", as("user_new")).send({ players: FIVE_A, cap: 430, guess: 100 }).expect(403);
    await request(server).post("/api/runs").send({ players: FIVE_A, cap: 430, guess: 100 }).expect(401);
  });

  it("checks the five against real ratings, the cap, positions and tonight's games", async () => {
    const post = (body: object) => request(server).post("/api/runs").set("Authorization", as("user_a")).send(body);
    await post({ players: FIVE_A, cap: 400, guess: 100 }).expect(400); // 430 over a 400 cap
    await post({ players: FIVE_A, cap: 999, guess: 100 }).expect(400);
    await post({ players: FIVE_A.slice(0, 4), cap: 430, guess: 100 }).expect(400);
    await post({ players: [...FIVE_A.slice(0, 4), pick("nikola-jokic", "DEN", "C")], cap: 460, guess: 100 }).expect(400); // his game started
    await post({ players: [...FIVE_A.slice(0, 4), pick("made-up", "GSW", "C")], cap: 460, guess: 100 }).expect(400);
    await post({ players: FIVE_A, cap: 430, guess: 900 }).expect(400);
    // Four guards can't fill F and C.
    const guards = FIVE_A.map((p) => ({ ...p, pos: "PG" }));
    await post({ players: guards, cap: 430, guess: 100 }).expect(400);
  });

  let runId = "";

  it("starts a run and hides the challenger's five from everyone else", async () => {
    const created = await request(server)
      .post("/api/runs")
      .set("Authorization", as("user_a"))
      .send({ players: FIVE_A, cap: 430, guess: 110, message: "Bring it" })
      .expect(201);
    runId = created.body.id;
    expect(runId).toMatch(/^[A-Za-z0-9]{10}$/);
    expect(created.body).toMatchObject({ status: "open", cap: 430, viewer: "challenger", youStarted: true, message: "Bring it" });
    expect(created.body.lockAt).toBe(new Date(firstTip).toISOString());
    expect(created.body.you.lineup.map((s: { slot: string }) => s.slot)).toEqual(["G", "F", "C", "FLEX", "FLEX"]);
    expect(created.body.you.lineup[0].player).toMatchObject({ name: "Stephen Curry", ovr: 95, team: "GSW" });

    // Signed out, with the link: who's asking, but not their five.
    const guest = await request(server).get(`/api/runs/${runId}`).expect(200);
    expect(guest.body).toMatchObject({ viewer: "invited", youStarted: false, opponent: { name: "JJBuckets", built: true, lineup: null } });
    expect(JSON.stringify(guest.body)).not.toContain("Curry");
  });

  it("lets a friend answer once, and keeps both fives hidden until lock", async () => {
    await request(server).post(`/api/runs/${runId}/accept`).set("Authorization", as("user_a")).send({ players: FIVE_B, guess: 100 }).expect(409); // own run
    await request(server).post(`/api/runs/${runId}/accept`).set("Authorization", as("user_b")).send({ players: FIVE_A, guess: 100 }).expect(201);
    await request(server).post(`/api/runs/${runId}/accept`).set("Authorization", as("user_c")).send({ players: FIVE_B, guess: 100 }).expect(409); // taken

    const a = await request(server).get(`/api/runs/${runId}`).set("Authorization", as("user_a")).expect(200);
    expect(a.body.opponent).toMatchObject({ name: "Dre", built: true, lineup: null });
    expect(a.body.opponent.tiebreak).toBeUndefined();
    const c = await request(server).get(`/api/runs/${runId}`).set("Authorization", as("user_c")).expect(200);
    expect(c.body).toMatchObject({ viewer: "spectator", players: ["JJBuckets", "Dre"] });
    expect(JSON.stringify(c.body)).not.toContain("Curry");

    await request(server).delete(`/api/runs/${runId}`).set("Authorization", as("user_a")).expect(409); // answered: can't cancel

    // Before tip-off, each side can change their five; nobody else can.
    const edited = await request(server).put(`/api/runs/${runId}/five`).set("Authorization", as("user_b")).send({ players: FIVE_B, guess: 99 }).expect(200);
    expect(edited.body.you.lineup.map((s: { player: { key: string } }) => s.player.key)).toContain("jayson-tatum");
    expect(edited.body.you.tiebreak.guess).toBe(99);
    await request(server).put(`/api/runs/${runId}/five`).set("Authorization", as("user_c")).send({ players: FIVE_B, guess: 99 }).expect(403);
    await request(server).put(`/api/runs/${runId}/five`).set("Authorization", as("user_b")).send({ players: FIVE_A.slice(0, 4), guess: 99 }).expect(400);
    // Back to the same five as JJBuckets, for the tiebreak test below.
    await request(server).put(`/api/runs/${runId}/five`).set("Authorization", as("user_b")).send({ players: FIVE_A, guess: 100 }).expect(200);
  });

  it("goes live at first tip, then scores and settles from the box scores", async () => {
    // A second run, JJBuckets vs Mike, with different fives. (The first, vs Dre, has the same five on both sides.)
    const created = await request(server).post("/api/runs").set("Authorization", as("user_a")).send({ players: FIVE_A, cap: 430, guess: 110 }).expect(201);
    const id = created.body.id;
    await request(server).post(`/api/runs/${id}/accept`).set("Authorization", as("user_c")).send({ players: FIVE_B, guess: 95 }).expect(201);

    await scorer.tick(new Date(firstTip + 60_000));
    const live = await request(server).get(`/api/runs/${id}`).set("Authorization", as("user_c")).expect(200);
    expect(live.body.status).toBe("live");
    expect(live.body.opponent.lineup).toHaveLength(5); // revealed at lock
    expect(live.body.opponent.tiebreak.guess).toBe(110);
    await request(server).put(`/api/runs/${id}/five`).set("Authorization", as("user_c")).send({ players: FIVE_B, guess: 95 }).expect(409); // locked

    scorer.setBox("401", box({ GS: [athlete("Stephen Curry", 40, 5, 8), athlete("Draymond Green", 8, 9, 7)], LAL: [athlete("LeBron James", 30, 8, 9), athlete("Austin Reaves", 12, 3, 4)] }));
    scorer.setBox("402", box({ SA: [athlete("Victor Wembanyama", 28, 14, 3), athlete("Luke Kornet", 6, 6, 1), athlete("Keldon Johnson", 10, 4, 1)], BOS: [athlete("Jayson Tatum", 25, 8, 5), athlete("Jaylen Brown", 22, 5, 3)] }));
    await scorer.tick(new Date(firstTip + 4 * H));

    const final = await request(server).get(`/api/runs/${id}`).set("Authorization", as("user_a")).expect(200);
    expect(final.body).toMatchObject({ status: "final", result: { leader: "you" }, record: "1–0" });
    const curry = final.body.you.lines.find((l: { key: string }) => l.key === "stephen-curry");
    expect(curry).toMatchObject({ status: "Final", line: { pts: 40, reb: 5, ast: 8, fgm: 10, fga: 20, fg3m: 2, tov: 2 } });
    const mike = await request(server).get(`/api/runs/${id}`).set("Authorization", as("user_c")).expect(200);
    expect(mike.body).toMatchObject({ result: { leader: "opp" }, record: "0–1" });

    // The first run, same five both sides: level on everything until the points call.
    // They scored 112; JJBuckets called 110, Dre 100.
    const twin = await request(server).get(`/api/runs/${runId}`).set("Authorization", as("user_b")).expect(200);
    expect(twin.body).toMatchObject({ status: "final", result: { leader: "opp", decidedBy: "guess" } });

    const list = await request(server).get("/api/runs").set("Authorization", as("user_a")).expect(200);
    expect(list.body.record).toEqual({ won: 2, lost: 0 });
  });

  it("starts a run for tomorrow night, but no further out", async () => {
    const post = (date: string) => request(server).post("/api/runs").set("Authorization", as("user_b")).send({ players: FIVE_B, cap: 430, guess: 90, date });
    const tomorrow = await post("2026-12-11").expect(201);
    expect(tomorrow.body).toMatchObject({ date: "2026-12-11", lockAt: new Date(firstTip + 24 * H).toISOString() });
    await post("2026-12-15").expect(400);
    await request(server).delete(`/api/runs/${tomorrow.body.id}`).set("Authorization", as("user_b")).expect(204);
  });

  it("expires a run nobody answered, and lets the challenger cancel one", async () => {
    firstTip = Date.now() + 5 * H;
    const lonely = await request(server).post("/api/runs").set("Authorization", as("user_b")).send({ players: FIVE_B, cap: 430, guess: 90 }).expect(201);
    const cancel = await request(server).post("/api/runs").set("Authorization", as("user_b")).send({ players: FIVE_B, cap: 430, guess: 90 }).expect(201);
    await request(server).delete(`/api/runs/${cancel.body.id}`).set("Authorization", as("user_a")).expect(403);
    await request(server).delete(`/api/runs/${cancel.body.id}`).set("Authorization", as("user_b")).expect(204);
    await scorer.tick(new Date(firstTip + 60_000));
    const res = await request(server).get(`/api/runs/${lonely.body.id}`).set("Authorization", as("user_b")).expect(200);
    expect(res.body.status).toBe("expired");
    const list = await request(server).get("/api/runs").set("Authorization", as("user_b")).expect(200);
    expect(list.body.runs.map((r: { id: string }) => r.id)).not.toContain(cancel.body.id);
  });
});
