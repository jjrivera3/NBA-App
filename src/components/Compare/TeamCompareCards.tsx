import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { GROUP_NAMES, leader, sideColor, SIDE_COLORS } from "../../utils/compare";
import { playerPath } from "../../utils/players";
import { ratingTier } from "../../utils/ratingTier";
import { Form, Meeting, TEAM_STAT_ROWS, TeamStatKey, winPct } from "../../utils/teamCompare";
import { teamLogo } from "../../utils/teamLogo";
import { ordinal } from "../../utils/teams";
import { cn } from "@/lib/utils";
import RatingRadar from "../RatingRadar";
import { panel } from "../ui/panel";
import MirrorRow from "./MirrorRow";
import { TeamSide } from "./TeamMatchupHeader";
import { Legend, Readout } from "./RadarCard";
import SideValue from "./SideValue";

/** A team's logo and abbreviation, with an optional note ("4-1"), for a card's title row. */
const TeamTag = ({ abv, note, right }: { abv: string; note?: ReactNode; right?: boolean }) => (
  <div className={cn("flex min-w-0 items-center gap-2", right && "flex-row-reverse")}>
    <img src={teamLogo(abv, 48)} alt="" className="size-6 flex-none object-contain" />
    <span className="text-[14px] font-bold md:text-[15px]">{abv}</span>
    {note && <span className="text-[13px] whitespace-nowrap text-gray-400">{note}</span>}
  </div>
);

/** Title row with each team on its side, so it's clear whose column is whose. */
export const TeamsTitle = ({ title, sub, teams, notes }: { title: ReactNode; sub?: ReactNode; teams: [string, string]; notes?: [ReactNode, ReactNode] }) => (
  <div className="mb-1 grid grid-cols-[1fr_auto_1fr] items-center gap-3 pb-2">
    <TeamTag abv={teams[0]} note={notes?.[0]} />
    <div className="text-center">
      <h2 className="text-[16px] leading-[1.2] font-bold md:text-[18px]">{title}</h2>
      {sub && <p className="text-[12px] text-gray-400">{sub}</p>}
    </div>
    <TeamTag abv={teams[1]} note={notes?.[1]} right />
  </div>
);

const Card = ({ title, aside, children, teams }: { title: ReactNode; aside?: ReactNode; children: ReactNode; teams?: [string, string] }) => (
  <div className={cn(panel, "min-w-0 px-3.5 pt-3 pb-3 md:px-6 md:pt-4")}>
    {teams ? (
      <TeamsTitle title={title} sub={aside} teams={teams} />
    ) : (
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 className="text-[17px] leading-[1.33] font-bold md:text-[20px] md:leading-[1.2]">{title}</h2>
        {aside && <p className="text-right text-[13px] text-gray-400">{aside}</p>}
      </div>
    )}
    {children}
  </div>
);

const Value = ({ text, lead }: { text: string; lead: boolean }) => (
  <p className={cn("text-[15px] text-white md:text-[17px]", lead ? "font-bold" : "font-medium")}>{text}</p>
);

/** Mirrored bars for two numbers, with the leader's margin in a chip. */
const CompareRow = ({
  label,
  note,
  l,
  r,
  lowerIsBetter,
  decimals = 1,
  signed,
}: {
  label: string;
  note?: string;
  l: number | null;
  r: number | null;
  lowerIsBetter?: boolean;
  decimals?: number;
  signed?: boolean;
}) => {
  // Compare what's shown: 44.8 vs 44.9 can differ by less than the last digit.
  const round = (v: number | null) => (v === null ? null : Number(v.toFixed(decimals)));
  const w = leader(round(l), round(r), lowerIsBetter);
  const diff = l !== null && r !== null ? Math.abs(round(l)! - round(r)!) : 0;
  const max = Math.max(Math.abs(l ?? 0), Math.abs(r ?? 0)) || 1;
  const fmt = (v: number | null) => (v === null ? "—" : `${signed && v > 0 ? "+" : ""}${v.toFixed(decimals)}`);
  return (
    <MirrorRow
      label={
        note ? (
          <>
            {label}
            <span className="block text-[11px] font-medium text-gray-500">{note}</span>
          </>
        ) : (
          label
        )
      }
      left={
        <SideValue diff={w < 0 ? diff : null} decimals={decimals}>
          <Value text={fmt(l)} lead={w < 0} />
        </SideValue>
      }
      right={
        <SideValue diff={w > 0 ? diff : null} decimals={decimals} right>
          <Value text={fmt(r)} lead={w > 0} />
        </SideValue>
      }
      leftPct={(Math.max(l ?? 0, 0) / max) * 100}
      rightPct={(Math.max(r ?? 0, 0) / max) * 100}
      leftColor={sideColor(0, w <= 0)}
      rightColor={sideColor(1, w >= 0)}
      labelWidth={{ base: "80px", md: "120px" }}
      valueWidth={{ base: "54px", md: "112px" }}
    />
  );
};

export type TeamStats = Record<TeamStatKey, number | null>;

/** Per-game team numbers, with NBA ranks on the scoring rows. */
export const TeamStatsCard = ({
  stats,
  ranks,
  games,
  teams,
}: {
  teams?: [string, string];
  stats: [TeamStats, TeamStats];
  ranks: [Partial<Record<TeamStatKey, number | null>>, Partial<Record<TeamStatKey, number | null>>];
  games: [number, number];
}) => (
  <Card
    teams={teams}
    title={
      teams ? (
        "Team stats"
      ) : (
        <>
          Team stats <span className="text-[14px] font-medium text-gray-400">per game</span>
        </>
      )
    }
    aside={teams ? `per game · ${games[0]} and ${games[1]} games` : `${games[0]} games · ${games[1]} games`}
  >
    {TEAM_STAT_ROWS.map((s) => {
      const [a, b] = ranks.map((r) => r[s.key]);
      return (
        <CompareRow
          key={s.key}
          label={s.label}
          note={s.ranked && a && b ? `${ordinal(a)} · ${ordinal(b)}` : undefined}
          l={stats[0][s.key]}
          r={stats[1][s.key]}
          lowerIsBetter={s.lowerIsBetter}
          signed={s.signed}
        />
      );
    })}
    <p className="mt-2 text-[12px] text-gray-500">
      Small print is each team's NBA rank. For points allowed and turnovers, fewer is better. Rebounds through FT% are added up from the players' season
      numbers.
    </p>
  </Card>
);

const shortName = (t: TeamSide) => t.row.teamName;

/** Both rosters' top-8 category averages on one radar. */
export const TeamRadarCard = ({ left, right }: { left: TeamSide; right: TeamSide }) => {
  const sides = [left, right];
  const ready = sides.every((t) => t.rating.groups.length);
  return (
    <Card title="2K roster profile" aside="top 8 players">
      <Legend names={sides.map(shortName)} className="mt-0.5" />
      {!ready ? (
        <p className="mt-6 text-[14px] text-gray-400">2K ratings aren't available for both rosters.</p>
      ) : (
        <div className="mt-2">
          <RatingRadar
            axes={GROUP_NAMES}
            min={50}
            series={sides.map((t, i) => ({ label: shortName(t), values: t.rating.groups, color: SIDE_COLORS[i] }))}
            readout={(i) => (
              <Readout group={GROUP_NAMES[i]} names={[shortName(left), shortName(right)]} values={[left.rating.groups[i], right.rating.groups[i]]} />
            )}
          />
        </div>
      )}
    </Card>
  );
};

/** Each roster's top-8 category averages as mirrored bars (phones). */
export const TeamGroupsCard = ({ left, right }: { left: TeamSide; right: TeamSide }) =>
  left.rating.groups.length && right.rating.groups.length ? (
    <Card title="2K roster profile" aside="top 8 players">
      {GROUP_NAMES.map((g, i) => (
        <CompareRow key={g} label={g} l={left.rating.groups[i]} r={right.rating.groups[i]} decimals={0} />
      ))}
    </Card>
  ) : null;

const rec = (r: [number, number] | null | undefined) => (r ? `${r[0]}-${r[1]}` : "—");
const share = (r: [number, number] | null | undefined) => (r ? winPct(r[0], r[1]) : null);
const streakText = (t: TeamSide) => (t.row.currentStreak?.result ? `${t.row.currentStreak.result}${t.row.currentStreak.length ?? ""}` : "—");
const streakScore = (t: TeamSide) => {
  const s = t.row.currentStreak;
  return s?.result ? (s.result === "W" ? 1 : -1) * Number(s.length ?? 0) : null;
};

/** Record, conference place, home and road, last 10, streak. */
export const FormCard = ({
  left,
  right,
  form,
  plain,
  title = "Record & form",
}: {
  left: TeamSide;
  right: TeamSide;
  form: [Form | null, Form | null];
  /** No bold for the better side; team logos in the title instead (game preview). */
  plain?: boolean;
  title?: string;
}) => {
  const record = (t: TeamSide): [number, number] => [Number(t.row.wins) || 0, Number(t.row.loss) || 0];
  const rows: [string, string, string, number | null, number | null][] = [
    ["Record", rec(record(left)), rec(record(right)), share(record(left)), share(record(right))],
    [
      "Conference",
      `${ordinal(left.confRank)} ${left.row.conferenceAbv}`,
      `${ordinal(right.confRank)} ${right.row.conferenceAbv}`,
      -left.confRank,
      -right.confRank,
    ],
    ["Home", rec(form[0]?.home), rec(form[1]?.home), share(form[0]?.home), share(form[1]?.home)],
    ["Road", rec(form[0]?.road), rec(form[1]?.road), share(form[0]?.road), share(form[1]?.road)],
    ["Last 10", rec(form[0]?.last10), rec(form[1]?.last10), share(form[0]?.last10), share(form[1]?.last10)],
    ["Streak", streakText(left), streakText(right), streakScore(left), streakScore(right)],
  ];
  return (
    <Card title={title} teams={plain ? [left.abv, right.abv] : undefined}>
      {rows.map(([label, l, r, a, b], i) => {
        const w = plain || a === null || b === null ? 0 : leader(a, b);
        return (
          <div key={label} className={cn("grid grid-cols-[1fr_110px_1fr] items-center py-2.5 text-[15px]", (i || plain) && "border-t border-[#2f3036]")}>
            <p className={cn(w < 0 ? "font-bold" : "font-medium", w > 0 ? "text-gray-400" : "text-white")}>{l}</p>
            <p className="text-center text-[13px] text-gray-400">{label}</p>
            <p className={cn("text-right", w > 0 ? "font-bold" : "font-medium", w < 0 ? "text-gray-400" : "text-white")}>{r}</p>
          </div>
        );
      })}
    </Card>
  );
};

const Ovr = ({ v }: { v?: number }) => {
  const [ink, bg] = v ? ratingTier(v) : ["#a3a3ab", "#33343a"];
  return (
    <span className="w-[34px] flex-none rounded-md text-center text-[13px] font-bold" style={{ color: ink, background: bg }}>
      {v ?? "—"}
    </span>
  );
};

/** Each team's best-rated players, best against best. */
export const TopPlayersCard = ({ left, right }: { left: TeamSide; right: TeamSide }) => {
  const n = Math.max(left.rating.top.length, right.rating.top.length);
  if (!n) return null;
  return (
    <Card title="Top 8 by 2K" aside="best vs best, down the roster">
      <div className="mt-1">
        {Array.from({ length: n }, (_, i) => {
          const a = left.rating.top[i],
            b = right.rating.top[i];
          return (
            <div key={i} className="grid grid-cols-[1fr_24px_1fr] items-center gap-2 border-t border-[#2f3036] py-2 text-[14px]">
              <div className="flex min-w-0 items-center gap-2">
                <Ovr v={a?.overall} />
                {a && (
                  <Link to={playerPath(a.player)} className="line-clamp-1 text-ellipsis hover:underline">
                    {a.name}
                  </Link>
                )}
              </div>
              <p className="text-center text-[12px] text-gray-500">{i + 1}</p>
              <div className="flex min-w-0 items-center justify-end gap-2">
                {b && (
                  <Link to={playerPath(b.player)} className="line-clamp-1 text-right text-ellipsis hover:underline">
                    {b.name}
                  </Link>
                )}
                <Ovr v={b?.overall} />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

/** This season's finished games between the two, newest first. */
export const MeetingsCard = ({ left, right, games }: { left: TeamSide; right: TeamSide; games: Meeting[] }) => {
  const played = games.filter((g) => g.done).reverse();
  if (!played.length) return null;
  const wins = played.filter((g) => g.wonA).length;
  return (
    <Card title="Head-to-head" aside={`${left.row.teamName} ${wins}-${played.length - wins} this season`}>
      <div className="flex flex-col">
        {played.map((g, i) => {
          const winner = g.wonA ? left : right;
          return (
            <div key={g.id} className={cn("flex items-center gap-3 py-2 text-[14px]", i && "border-t border-[#2f3036]")}>
              <img src={teamLogo(winner.abv)} alt="" className="size-6" />
              <p className="flex-1">
                <strong>{winner.row.teamName}</strong> won {Math.max(g.ptsA ?? 0, g.ptsB ?? 0)}-{Math.min(g.ptsA ?? 0, g.ptsB ?? 0)}
                <span className="text-gray-400">
                  {" "}
                  · {g.homeA ? `at ${left.row.teamName}` : `at ${right.row.teamName}`}</span>
              </p>
              <p className="text-[13px] text-gray-400">{dayFmt.format(g.date)}</p>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
