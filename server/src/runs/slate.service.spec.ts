import { addDays, SlateService, type SlateGame } from "./slate.service.js";

const game = (id: string, start: number, state = "pre"): SlateGame => ({ id, start: new Date(start).toISOString(), state, statusName: "", teams: ["GSW", "LAL"] });

describe("SlateService.next", () => {
  const H = 3600_000;
  const now = Date.now();

  function withNights(nights: Record<string, SlateGame[]>) {
    const s = new SlateService();
    s.games = async (date: string) => nights[date] ?? [];
    return s;
  }

  it("is tonight while a game is still to tip off, locking at the first one to come", async () => {
    const s = withNights({ "2026-12-09": [game("1", now - H, "in"), game("2", now + H), game("3", now + 2 * H)] });
    expect(await s.next("2026-12-09")).toMatchObject({ date: "2026-12-09", lockAt: new Date(now + H).toISOString() });
  });

  it("moves to the next day with games when tonight has none left", async () => {
    const s = withNights({ "2026-12-09": [game("1", now - H, "post")], "2026-12-11": [game("4", now + 30 * H)] });
    const next = await s.next("2026-12-09");
    expect(next).toMatchObject({ date: "2026-12-11" });
    expect(next!.games.map((g) => g.id)).toEqual(["4"]);
  });

  it("offers tonight and tomorrow, or the next night with games when both are empty", async () => {
    const both = withNights({ "2026-12-09": [game("1", now + H)], "2026-12-10": [game("2", now + 25 * H)], "2026-12-11": [game("3", now + 49 * H)] });
    expect((await both.nights("2026-12-09")).map((n) => n.date)).toEqual(["2026-12-09", "2026-12-10"]);
    const tomorrowOnly = withNights({ "2026-12-09": [game("1", now - H, "post")], "2026-12-10": [game("2", now + 25 * H)] });
    expect((await tomorrowOnly.nights("2026-12-09")).map((n) => n.date)).toEqual(["2026-12-10"]);
    const later = withNights({ "2026-12-13": [game("4", now + 90 * H)] });
    expect((await later.nights("2026-12-09")).map((n) => n.date)).toEqual(["2026-12-13"]);
  });

  it("gives up after a week without games", async () => {
    expect(await withNights({}).next("2026-12-09")).toBeNull();
  });

  it("adds days across months", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});
