import { slimScoreboard } from "./slim.js";

const board = {
  leagues: [{ calendar: ["2026-10-01"] }],
  events: [
    {
      id: "1",
      uid: "s:40",
      links: [{ href: "https://espn.com" }],
      status: { period: 2, displayClock: "5:12", type: { state: "in" } },
      competitions: [
        {
          situation: { lastPlay: {} },
          venue: { fullName: "Arena" },
          tickets: [{ summary: "from $20", links: [{ href: "https://tickets" }] }],
          odds: [{ details: "NY -4.5" }],
          broadcasts: [{ names: ["ESPN"] }],
          competitors: [
            {
              homeAway: "home",
              score: "50",
              statistics: [{ name: "rebounds" }],
              records: [{ summary: "5-16" }],
              linescores: [{ value: 34 }],
              team: { abbreviation: "CHA", logo: "x.png", links: [{ href: "a" }] },
              leaders: [{ name: "points", leaders: [{ value: 9, athlete: { displayName: "L. Shamet", headshot: "h.png", links: [{ href: "b" }] } }] }],
            },
          ],
        },
      ],
    },
  ],
};

describe("slimScoreboard", () => {
  const slim = slimScoreboard(board) as typeof board;
  const json = JSON.stringify(slim);

  it("drops what no page reads", () => {
    for (const gone of ["calendar", "espn.com", "lastPlay", "rebounds", '"uid"']) expect(json).not.toContain(gone);
  });

  it("keeps what the score cards and Scores page read", () => {
    const c = slim.events[0].competitions[0];
    expect(slim.events[0].status).toEqual(board.events[0].status);
    expect(c.venue).toEqual({ fullName: "Arena" });
    expect(c.tickets[0].links[0].href).toBe("https://tickets");
    expect(c.odds[0].details).toBe("NY -4.5");
    expect(c.broadcasts).toEqual([{ names: ["ESPN"] }]);
    const t = c.competitors[0];
    expect(t).toMatchObject({ homeAway: "home", score: "50", records: [{ summary: "5-16" }], linescores: [{ value: 34 }] });
    expect(t.team).toEqual({ abbreviation: "CHA", logo: "x.png" });
    expect(t.leaders[0].leaders[0].athlete).toEqual({ displayName: "L. Shamet", headshot: "h.png" });
  });

  it("leaves anything that isn't a scoreboard alone", () => {
    expect(slimScoreboard({ error: "x" })).toEqual({ error: "x" });
  });
});
