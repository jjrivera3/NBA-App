import { Box, Flex, Grid, Heading, Image, Text } from "@chakra-ui/react";
import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { GROUP_NAMES, leader, sideColor, SIDE_COLORS } from "../../utils/compare";
import { playerPath } from "../../utils/players";
import { ratingTier } from "../../utils/ratingTier";
import { Form, Meeting, TEAM_STAT_ROWS, TeamStatKey, winPct } from "../../utils/teamCompare";
import { teamLogo } from "../../utils/teamLogo";
import { ordinal } from "../../utils/teams";
import { ORANGE, panel } from "../Home/panel";
import RatingRadar from "../RatingRadar";
import { GREEN } from "../StatStrip";
import MirrorRow from "./MirrorRow";
import { TeamSide } from "./TeamMatchupHeader";
import SideValue from "./SideValue";

const Card = ({ title, aside, children }: { title: ReactNode; aside?: ReactNode; children: ReactNode }) => (
  <Box {...panel} px={{ base: 3.5, md: 6 }} pt={{ base: 3, md: 4 }} pb={3} minW={0}>
    <Flex justify="space-between" align="baseline" gap={3} mb={1}>
      <Heading as="h2" fontSize={{ base: "17px", md: "20px" }} fontWeight={700}>
        {title}
      </Heading>
      {aside && (
        <Text fontSize="13px" color="gray.400" textAlign="right">
          {aside}
        </Text>
      )}
    </Flex>
    {children}
  </Box>
);

const Value = ({ text, lead }: { text: string; lead: boolean }) => (
  <Text fontSize={{ base: "15px", md: "17px" }} fontWeight={lead ? 700 : 500} color="white">
    {text}
  </Text>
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
            <Text as="span" display="block" fontSize="11px" fontWeight={500} color="gray.500">
              {note}
            </Text>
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
}: {
  stats: [TeamStats, TeamStats];
  ranks: [Partial<Record<TeamStatKey, number | null>>, Partial<Record<TeamStatKey, number | null>>];
  games: [number, number];
}) => (
  <Card
    title={
      <>
        Team stats{" "}
        <Text as="span" fontSize="14px" fontWeight={500} color="gray.400">
          per game
        </Text>
      </>
    }
    aside={`${games[0]} games · ${games[1]} games`}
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
    <Text mt={2} fontSize="12px" color="gray.500">
      Small print is each team's NBA rank. For points allowed and turnovers, fewer is better. Rebounds through FT% are added up from the players' season
      numbers.
    </Text>
  </Card>
);

const shortName = (t: TeamSide) => t.row.teamName;

/** Both rosters' top-8 category averages on one radar. */
export const TeamRadarCard = ({ left, right }: { left: TeamSide; right: TeamSide }) => {
  const sides = [left, right];
  const ready = sides.every((t) => t.rating.groups.length);
  return (
    <Card title="2K roster profile" aside="top 8 players">
      <Flex gap={4} fontSize="13px" color="gray.300" mt={0.5}>
        {sides.map((t, i) => (
          <Flex key={i} align="center" gap={1.5}>
            <Box boxSize="10px" borderRadius="2px" bg={SIDE_COLORS[i]} />
            {shortName(t)}
          </Flex>
        ))}
      </Flex>
      {!ready ? (
        <Text mt={6} fontSize="14px" color="gray.400">
          2K ratings aren't available for both rosters.
        </Text>
      ) : (
        <Box mt={2}>
          <RatingRadar
            axes={GROUP_NAMES}
            min={50}
            series={sides.map((t, i) => ({ label: shortName(t), values: t.rating.groups, color: SIDE_COLORS[i] }))}
            readout={(i) => {
              const [a, b] = sides.map((t) => t.rating.groups[i]);
              return (
                <>
                  <Text as="strong" color={ORANGE}>
                    {GROUP_NAMES[i]}
                  </Text>{" "}
                  ·{" "}
                  <Text as="span" color={SIDE_COLORS[0]} fontWeight={a >= b ? 700 : 400}>
                    {shortName(left)} {a}
                  </Text>{" "}
                  ·{" "}
                  <Text as="span" color={SIDE_COLORS[1]} fontWeight={b >= a ? 700 : 400}>
                    {shortName(right)} {b}
                  </Text>{" "}
                  <Text as="strong" color={GREEN} whiteSpace="nowrap">
                    {a === b ? "(even)" : `(+${Math.abs(a - b)} ${a > b ? shortName(left) : shortName(right)})`}
                  </Text>
                </>
              );
            }}
          />
        </Box>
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
export const FormCard = ({ left, right, form }: { left: TeamSide; right: TeamSide; form: [Form | null, Form | null] }) => {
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
    <Card title="Record & form">
      {rows.map(([label, l, r, a, b], i) => {
        const w = a === null || b === null ? 0 : leader(a, b);
        return (
          <Grid key={label} templateColumns="1fr 110px 1fr" alignItems="center" py={2.5} borderTop={i ? "1px solid #2f3036" : "none"} fontSize="15px">
            <Text fontWeight={w < 0 ? 700 : 500} color={w > 0 ? "gray.400" : "white"}>
              {l}
            </Text>
            <Text textAlign="center" fontSize="13px" color="gray.400">
              {label}
            </Text>
            <Text textAlign="right" fontWeight={w > 0 ? 700 : 500} color={w < 0 ? "gray.400" : "white"}>
              {r}
            </Text>
          </Grid>
        );
      })}
    </Card>
  );
};

const Ovr = ({ v }: { v?: number }) => {
  const [ink, bg] = v ? ratingTier(v) : ["#a3a3ab", "#33343a"];
  return (
    <Text as="span" flex="none" w="34px" textAlign="center" fontSize="13px" fontWeight={700} color={ink} bg={bg} borderRadius="6px">
      {v ?? "—"}
    </Text>
  );
};

/** Each team's best-rated players, best against best. */
export const TopPlayersCard = ({ left, right }: { left: TeamSide; right: TeamSide }) => {
  const n = Math.max(left.rating.top.length, right.rating.top.length);
  if (!n) return null;
  return (
    <Card title="Top 8 by 2K" aside="best vs best, down the roster">
      <Box mt={1}>
        {Array.from({ length: n }, (_, i) => {
          const a = left.rating.top[i],
            b = right.rating.top[i];
          return (
            <Grid key={i} templateColumns="1fr 24px 1fr" alignItems="center" gap={2} py={2} borderTop="1px solid #2f3036" fontSize="14px">
              <Flex align="center" gap={2} minW={0}>
                <Ovr v={a?.overall} />
                {a && (
                  <Text as={Link} to={playerPath(a.player)} noOfLines={1} _hover={{ textDecoration: "underline" }}>
                    {a.name}
                  </Text>
                )}
              </Flex>
              <Text textAlign="center" fontSize="12px" color="gray.500">
                {i + 1}
              </Text>
              <Flex align="center" gap={2} minW={0} justify="flex-end">
                {b && (
                  <Text as={Link} to={playerPath(b.player)} noOfLines={1} textAlign="right" _hover={{ textDecoration: "underline" }}>
                    {b.name}
                  </Text>
                )}
                <Ovr v={b?.overall} />
              </Flex>
            </Grid>
          );
        })}
      </Box>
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
      <Flex direction="column">
        {played.map((g, i) => {
          const winner = g.wonA ? left : right;
          return (
            <Flex key={g.id} align="center" gap={3} py={2} borderTop={i ? "1px solid #2f3036" : "none"} fontSize="14px">
              <Image src={teamLogo(winner.abv)} alt="" boxSize="24px" />
              <Text flex="1">
                <Text as="strong">{winner.row.teamName}</Text> won {Math.max(g.ptsA ?? 0, g.ptsB ?? 0)}-{Math.min(g.ptsA ?? 0, g.ptsB ?? 0)}
                <Text as="span" color="gray.400">
                  {" "}
                  · {g.homeA ? `at ${left.row.teamName}` : `at ${right.row.teamName}`}
                </Text>
              </Text>
              <Text color="gray.400" fontSize="13px">
                {dayFmt.format(g.date)}
              </Text>
            </Flex>
          );
        })}
      </Flex>
    </Card>
  );
};
