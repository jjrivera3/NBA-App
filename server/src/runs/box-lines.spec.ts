import { linesFor, scoreFor, type BoxData } from "./box-lines.js";

const box = (state: string): BoxData => ({
  game: {
    status: { state, shortDetail: state === "post" ? "Final" : "8:28 - 2nd" },
    competitors: [
      { homeAway: "home", abbreviation: "GS", score: "38" },
      { homeAway: "away", abbreviation: "DEN", score: "36" },
    ],
  },
  players: [{ team: { abbreviation: "GS" }, statistics: [{ keys: ["points"], athletes: [{ athlete: { displayName: "Stephen Curry" }, stats: ["12"] }] }] }],
});

describe("scoreFor", () => {
  it("gives the score from the player's side", () => {
    expect(scoreFor("GSW", box("in"))).toEqual({ us: 38, them: 36, opp: "DEN", home: true });
    expect(scoreFor("DEN", box("in"))).toEqual({ us: 36, them: 38, opp: "GSW", home: false });
  });

  it("gives none before tip-off or for a team not in the game", () => {
    expect(scoreFor("GSW", box("pre"))).toBeUndefined();
    expect(scoreFor("LAL", box("in"))).toBeUndefined();
  });

  it("is on each player's line, played or not", () => {
    const games = [{ id: "1", start: "2026-12-11T00:00:00Z", teams: ["GSW", "DEN"] }];
    const player = (key: string, name: string, team: string) => ({ slot: "G", player: { key, name, team } });
    const lines = linesFor([player("curry", "Stephen Curry", "GSW"), player("x", "Nobody", "DEN")] as never, games, new Map([["1", box("post")]]));
    expect(lines[0]).toMatchObject({ status: "Final", score: { us: 38, them: 36, opp: "DEN" } });
    expect(lines[1]).toMatchObject({ status: "Final · DNP", score: { us: 36, them: 38, opp: "GSW" } });
  });
});
