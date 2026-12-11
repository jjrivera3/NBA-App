import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { BackLink } from "@/components/ui/back-link";
import { Img } from "@/components/ui/img";
import { cardTitle, panel } from "@/components/ui/panel";
import { FormCard, MeetingsCard, TeamsTitle, TeamStatsCard } from "../Compare/TeamCompareCards";
import { TeamSide } from "../Compare/TeamMatchupHeader";
import { OddsSide } from "../../entities/GameEvent";
import useTeamMatchup, { ourAbv } from "../../hooks/useTeamMatchup";
import usePageMeta from "../../hooks/usePageMeta";
import playerAvatar from "../../assets/player_avatar.png";
import { SIDE_COLORS } from "../../utils/compare";
import { shortDate, toUrlDate } from "../../utils/dates";
import { headshot, playerPath } from "../../utils/players";
import { gamesPlayed, ScheduleGame } from "../../utils/teamCompare";
import { teamLogo } from "../../utils/teamLogo";
import { fromTank01Abv, nickname, teamsByAbv } from "../../utils/teams";
import { Preview, PreviewLeader, useOdds, winChance } from "./previewData";

const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });
const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

const Card = ({ title, aside, children, className }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) => (
  <div className={cn(panel, "min-w-0 px-3.5 py-3.5 md:px-6 md:py-[18px]", className)}>
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <h2 className={cardTitle}>{title}</h2>
      {aside && <p className="text-right text-[13px] text-gray-400">{aside}</p>}
    </div>
    {children}
  </div>
);

/* ---------- Header ---------- */

const HeaderSide = ({ team, abv, right, last10 }: { team: Preview["away"]; abv: string | null; right?: boolean; last10?: string }) => {
  const info = abv ? teamsByAbv.get(abv) : undefined;
  const color = info?.color ?? "#555";
  const record = last10;
  return (
    <div
      // Phones: logo above the name, centered, so long names ("Timberwolves") get the full width.
      className={cn(
        "flex h-full flex-col items-center gap-2 px-3 py-4 text-center md:gap-4 md:px-6 md:py-6",
        right ? "md:flex-row-reverse md:text-right" : "md:flex-row md:text-left",
      )}
      style={{ background: `linear-gradient(${right ? 260 : 100}deg, ${color}66 0%, #26272c 85%)` }}
    >
      <img src={teamLogo(team.abv, 200)} alt="" className="size-12 flex-none object-contain md:size-20" />
      <div className="max-w-full min-w-0">
        <p className="hidden text-[14px] text-gray-300 md:block">{team.fullName.replace(` ${team.name}`, "")}</p>
        {abv ? (
          <Link to={`/${abv.toLowerCase()}`} className="block text-[17px] leading-[1.15] font-bold [overflow-wrap:normal] hover:underline md:text-[28px]">
            {info ? nickname(info.name) : team.name}
          </Link>
        ) : (
          <p className="text-[17px] leading-[1.15] font-bold md:text-[28px]">{team.name}</p>
        )}
        {record && (
          <p className="mt-0.5 text-[12px] text-gray-300 md:text-[14px]">
            {record.split(" · ").map((part, i) => (
              <span key={i} className="block md:inline">
                {i > 0 && <span className="hidden md:inline"> · </span>}
                {part}
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
};

const Header = ({ game, sides, form }: { game: Preview; sides: [string | null, string | null]; form: [string, string] }) => (
  <div className={cn(panel, "grid grid-cols-2 overflow-hidden rounded-[14px] *:min-w-0 md:grid-cols-[1fr_190px_1fr]")}>
    <HeaderSide team={game.away} abv={sides[0]} last10={form[0]} />
    <div className="order-last col-span-2 flex flex-col items-center justify-center gap-0.5 border-t border-line px-3 py-2.5 text-center md:order-none md:col-span-1 md:border-x md:border-t-0">
      <p className="text-[11px] font-bold tracking-[0.06em] text-gray-400 uppercase">{shortDate(game.date)}</p>
      <p className="text-[20px] leading-[1.2] font-bold md:text-[24px]">{timeFmt.format(game.date)}</p>
      {game.venue && <p className="text-[12px] text-gray-400 md:text-[13px]">{game.venue}</p>}
    </div>
    <HeaderSide team={game.home} abv={sides[1]} right last10={form[1]} />
  </div>
);

/* ---------- Odds ---------- */

const changed = (s?: OddsSide, key: "odds" | "line" = "odds") => {
  const now = s?.close?.[key],
    then = s?.open?.[key];
  return then && now && then !== now ? then : null;
};

const OddsCell = ({ main, sub, opened, right }: { main?: string; sub?: string; opened?: string | null; right?: boolean }) => (
  <div className={right ? "text-right" : "text-left"}>
    <p className="text-[15px] font-bold md:text-[17px]">
      {main ?? "—"}
      {sub && <span className="ml-1.5 text-[13px] font-medium text-gray-400">{sub}</span>}
    </p>
    {opened && <p className="text-[11px] text-gray-500">opened {opened}</p>}
  </div>
);

const OddsCard = ({ gameId, game }: { gameId: string; game: Preview }) => {
  const { data: odds, isLoading } = useOdds(gameId, game.date);
  const chance = winChance(odds);
  if (isLoading) return <div className={cn(panel, "h-[300px]")} />;
  if (!odds)
    return (
      <Card title="Odds">
        <p className="py-6 text-center text-[14px] text-gray-400">Betting lines aren't posted for this game yet.</p>
      </Card>
    );
  const ml = odds.moneyline,
    sp = odds.pointSpread,
    tot = odds.total;
  const rows: [string, ReactNode, ReactNode][] = [
    [
      "Moneyline",
      <OddsCell main={ml?.away?.close?.odds} opened={changed(ml?.away)} />,
      <OddsCell main={ml?.home?.close?.odds} opened={changed(ml?.home)} right />,
    ],
    [
      "Spread",
      <OddsCell main={sp?.away?.close?.line} sub={sp?.away?.close?.odds} opened={changed(sp?.away, "line")} />,
      <OddsCell main={sp?.home?.close?.line} sub={sp?.home?.close?.odds} opened={changed(sp?.home, "line")} right />,
    ],
    [
      "Total",
      <OddsCell main={tot?.over?.close?.line?.replace(/^o/, "O ")} sub={tot?.over?.close?.odds} opened={changed(tot?.over, "line")?.replace(/^o/, "O ")} />,
      <OddsCell main={tot?.under?.close?.line?.replace(/^u/, "U ")} sub={tot?.under?.close?.odds} opened={changed(tot?.under, "line")?.replace(/^u/, "U ")} right />,
    ],
  ];
  return (
    <Card title="Odds" aside={odds.provider?.displayName ?? odds.provider?.name}>
      {chance && (
        <div className="mb-3">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[28px] leading-none font-bold md:text-[34px]" style={{ color: SIDE_COLORS[0] }}>
                {chance[0]}%
              </p>
              <p className="mt-1 text-[12px] text-gray-400">{game.away.name} win</p>
            </div>
            <p className="pb-5 text-[12px] font-semibold tracking-[0.06em] text-gray-400 uppercase">Win chance</p>
            <div className="text-right">
              <p className="text-[28px] leading-none font-bold md:text-[34px]" style={{ color: SIDE_COLORS[1] }}>
                {chance[1]}%
              </p>
              <p className="mt-1 text-[12px] text-gray-400">{game.home.name} win</p>
            </div>
          </div>
          <div className="mt-2.5 flex h-2 gap-1 overflow-hidden rounded-full" aria-hidden>
            <div style={{ width: `${chance[0]}%`, background: SIDE_COLORS[0] }} className="rounded-l-full" />
            <div style={{ width: `${chance[1]}%`, background: SIDE_COLORS[1] }} className="rounded-r-full" />
          </div>
        </div>
      )}
      {rows.map(([label, l, r]) => (
        <div key={label} className="grid grid-cols-[1fr_96px_1fr] items-center border-t border-line py-2.5">
          {l}
          <p className="text-center text-[13px] text-gray-400">{label}</p>
          {r}
        </div>
      ))}
      <p className="mt-1.5 text-[12px] text-gray-500">Win chance comes from the moneyline, with the sportsbook's cut taken out.</p>
    </Card>
  );
};

/* ---------- Leaders ---------- */

const LeaderCell = ({ l, side, team }: { l?: PreviewLeader; side: 0 | 1; team?: TeamSide | null }) => {
  if (!l) return <p className="text-gray-500">—</p>;
  const right = side === 1;
  const player = team ? Object.values(team.row.Roster ?? {}).find((p) => p.espnName === l.name || p.longName === l.name) : undefined;
  const name = (
    <span className="block truncate text-[13px] text-gray-300 md:text-[14px]">
      <span className="md:hidden">{l.short}</span>
      <span className="hidden md:inline">{l.name}</span>
    </span>
  );
  return (
    <div className={cn("flex min-w-0 items-center gap-2.5", right && "flex-row-reverse text-right")}>
      <Img src={headshot(l)} fallback={playerAvatar} className="h-[33px] w-[44px] flex-none rounded-md bg-inset object-cover md:h-[44px] md:w-[60px]" />
      <div className="min-w-0">
        <p
          className="text-[17px] font-bold md:text-[20px]"
        >
          {l.display}
        </p>
        {player ? (
          <Link to={playerPath(player)} className="block min-w-0 hover:underline">
            {name}
          </Link>
        ) : (
          name
        )}
      </div>
    </div>
  );
};

/** A team's per-game leaders from its roster, among players in at least a quarter of its games. */
const rosterLeaders = (team: TeamSide): PreviewLeader[] => {
  const teamGames = gamesPlayed(team.row);
  const players = Object.values(team.row.Roster ?? {}).filter((p) => Number(p.stats?.gamesPlayed) >= Math.max(1, teamGames / 4));
  return (
    [
      ["PTS", "pts"],
      ["REB", "reb"],
      ["AST", "ast"],
    ] as const
  ).flatMap(([stat, key]) => {
    const top = players.reduce<(typeof players)[number] | null>((b, p) => (!b || Number(p.stats[key]) > Number(b.stats[key]) ? p : b), null);
    if (!top) return [];
    const value = Number(top.stats[key]);
    const parts = top.espnName.split(" ");
    return [{ stat, value, display: value.toFixed(1), name: top.espnName, short: parts.length > 1 ? `${parts[0][0]}. ${parts.slice(1).join(" ")}` : top.espnName, espnID: top.espnID }];
  });
};

const LeadersCard = ({ game, left, right, teams }: { game: Preview; left: TeamSide | null; right: TeamSide | null; teams: [string, string] }) => {
  const stats = ["PTS", "REB", "AST"] as const;
  // Our roster stats first: ESPN's leaders skip anyone short of its games-played
  // minimum (Curry at 11 of 22 games), which the team pages don't.
  const board = (team: TeamSide | null, espn: PreviewLeader[]) => (team ? rosterLeaders(team) : espn);
  const away = board(left, game.away.leaders),
    home = board(right, game.home.leaders);
  if (!away.length && !home.length) return null;
  return (
    <div className={cn(panel, "flex min-w-0 flex-col px-3.5 py-3.5 md:px-6 md:py-[18px]")}>
      <TeamsTitle title="Team leaders" sub="per game" teams={teams} />
      <div className="flex flex-1 flex-col justify-around">
      {stats.map((s) => {
        const a = away.find((l) => l.stat === s),
          b = home.find((l) => l.stat === s);
        return (
          <div key={s} className="grid grid-cols-[1fr_44px_1fr] items-center gap-2 border-t border-line py-2.5 md:grid-cols-[1fr_64px_1fr]">
            <LeaderCell l={a} side={0} team={left} />
            <p className="text-center text-[12px] font-semibold text-gray-400">{s}</p>
            <LeaderCell l={b} side={1} team={right} />
          </div>
        );
      })}
      </div>
    </div>
  );
};

/* ---------- Last 5 ---------- */

const lastFive = (games: ScheduleGame[], abv: string) =>
  games
    .filter((g) => g.gameStatus === "Completed" && (!g.seasonType || g.seasonType === "Regular Season"))
    .slice(-5)
    .reverse()
    .map((g) => {
      const home = g.home === abv;
      const us = Number(home ? g.homePts : g.awayPts),
        them = Number(home ? g.awayPts : g.homePts);
      return { id: g.gameID, date: new Date(Number(g.gameTime_epoch) * 1000), won: us > them, us, them, home, opp: fromTank01Abv(home ? g.away : g.home) };
    });

const GameLine = ({ g, right }: { g: ReturnType<typeof lastFive>[number]; right?: boolean }) => (
  <Link to={`/boxscore/${g.id}`} className={cn("block min-w-0 rounded-md py-2 hover:bg-white/5", right ? "text-right" : "text-left")}>
    <p className="text-[12px] text-gray-400">{dayFmt.format(g.date)}</p>
    <p className={cn("flex items-center gap-1.5 text-[14px] whitespace-nowrap md:text-[15px]", right && "justify-end")}>
      <span className={cn("font-bold", g.won ? "text-[#68d391]" : "text-red-300")}>
        {g.won ? "W" : "L"} {g.us}-{g.them}
      </span>
      <span className="text-gray-400">{g.home ? "vs" : "@"}</span>
      <img src={teamLogo(g.opp, 48)} alt="" className="size-5" />
      <span className="font-semibold">{g.opp}</span>
    </p>
  </Link>
);

const LastFiveCard = ({ tank, sched }: { tank: [string, string]; sched: [ScheduleGame[], ScheduleGame[]] }) => {
  const a = lastFive(sched[0], tank[0]),
    b = lastFive(sched[1], tank[1]);
  if (!a.length && !b.length) return null;
  const rec = (list: typeof a) => `${list.filter((g) => g.won).length}-${list.filter((g) => !g.won).length}`;
  return (
    <div className={cn(panel, "min-w-0 px-3.5 py-3.5 md:px-6 md:py-[18px]")}>
      <TeamsTitle title="Last 5" teams={[fromTank01Abv(tank[0]), fromTank01Abv(tank[1])]} notes={[rec(a), rec(b)]} />
      {Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (
        <div key={i} className="grid grid-cols-2 gap-3 border-t border-line">
          {a[i] ? <GameLine g={a[i]} /> : <span />}
          {b[i] ? <GameLine g={b[i]} right /> : <span />}
        </div>
      ))}
    </div>
  );
};

/* ---------- Injuries ---------- */

interface Injury {
  description?: string;
  designation?: string;
}

const statusTone = (d: string) => (/out/i.test(d) ? "bg-[rgba(229,62,62,0.2)] text-[#ffb4b4]" : "bg-[rgba(236,201,75,0.16)] text-[#f6e05e]");

const InjuryList = ({ team }: { team: TeamSide }) => {
  const list = Object.values(team.row.Roster ?? {})
    .map((p) => ({ p, inj: p.injury as Injury | undefined }))
    .filter((x) => x.inj?.designation)
    .sort((a, b) => Number(b.p.stats?.pts ?? 0) - Number(a.p.stats?.pts ?? 0)); // biggest names first
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2 border-b border-line pb-2">
        <img src={teamLogo(team.abv, 48)} alt="" className="size-6 object-contain" />
        <span className="text-[15px] font-bold">{team.abv}</span>
        <span className="text-[13px] text-gray-400">{list.length ? `${list.length} listed` : ""}</span>
      </div>
      {list.length === 0 ? (
        <p className="py-3 text-[14px] text-gray-400">No injuries reported.</p>
      ) : (
        list.map(({ p, inj }) => (
          <div key={p.playerID ?? p.espnName} className="border-b border-line py-2.5 last:border-b-0">
            <div className="flex items-center justify-between gap-3">
              <Link to={playerPath(p)} className="truncate text-[14px] font-semibold hover:underline md:text-[15px]">
                {p.espnName}
              </Link>
              <span className={cn("flex-none rounded-md px-2 py-0.5 text-[12px] font-bold", statusTone(inj!.designation!))}>{inj!.designation}</span>
            </div>
            {inj?.description && <p className="mt-0.5 line-clamp-2 text-[13px] text-gray-400">{inj.description}</p>}
          </div>
        ))
      )}
    </div>
  );
};

const InjuryCard = ({ left, right }: { left: TeamSide; right: TeamSide }) => (
  <Card title="Injury report" aside="latest team reports">
    <div className="mt-1 grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-8">
      <InjuryList team={left} />
      <InjuryList team={right} />
    </div>
  </Card>
);

/* ---------- Page ---------- */

/** Before tip-off: who's favored, how the teams compare, and how they've been playing. */
const GamePreview = ({ gameId, game }: { gameId: string; game: Preview }) => {
  const sides: [string | null, string | null] = [ourAbv(game.away.abv), ourAbv(game.home.abv)];
  const m = useTeamMatchup(sides[0], sides[1]);
  usePageMeta(
    `${game.away.name} vs ${game.home.name} Preview`,
    `${game.away.fullName} at ${game.home.fullName}: odds, win chance, team leaders, team stats and recent form.`,
  );
  const l10 = (i: 0 | 1) => {
    const t = i ? m.right : m.left;
    const f = m.form[i]?.last10;
    return t ? `${t.row.wins}-${t.row.loss}${f ? ` · ${f[0]}-${f[1]} last 10` : ""}` : "";
  };

  const teamStats = m.left && m.right && m.stats && m.ranks && (
    <TeamStatsCard teams={[m.left.abv, m.right.abv]} stats={[m.stats[0], m.stats[1]]} ranks={m.ranks} games={[gamesPlayed(m.left.row), gamesPlayed(m.right.row)]} />
  );

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <BackLink to={`/scoreboard/${toUrlDate(game.date)}`}>Scores · {shortDate(game.date)}</BackLink>
      <Header game={game} sides={sides} form={[l10(0), l10(1)]} />

      {/* Phones: one column in this order. Desktop: odds | leaders, stats, injuries, last 5 | records, head-to-head. */}
      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
        <div className="min-w-0 *:h-full">
          <OddsCard gameId={gameId} game={game} />
        </div>
        <div className="min-w-0 *:h-full">
          <LeadersCard game={game} left={m.left} right={m.right} teams={[sides[0] ?? game.away.abv, sides[1] ?? game.home.abv]} />
        </div>
        <div className="min-w-0 lg:col-span-2">{teamStats}</div>
        {m.left && m.right && (
          <div className="min-w-0 lg:col-span-2">
            <InjuryCard left={m.left} right={m.right} />
          </div>
        )}
        <div className="min-w-0 *:h-full">
          <LastFiveCard tank={[m.tankA, m.tankB]} sched={[m.schedA, m.schedB]} />
        </div>
        <div className="min-w-0 *:h-full">
          {m.left && m.right && <FormCard left={m.left} right={m.right} form={[m.form[0], m.form[1]]} plain title="Records" />}
        </div>
        {m.left && m.right && m.games.some((g) => g.done) && (
          <div className="min-w-0 lg:col-span-2">
            <MeetingsCard left={m.left} right={m.right} games={m.games} />
          </div>
        )}
      </div>
    </div>
  );
};

export default GamePreview;
