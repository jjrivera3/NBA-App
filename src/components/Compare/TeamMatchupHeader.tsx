import { Link } from "react-router-dom";
import nbaTeams from "../../data/nbateams";
import { SIDE_COLORS } from "../../utils/compare";
import { ratingTier } from "../../utils/ratingTier";
import { TeamRating, TeamRow } from "../../utils/teamCompare";
import { teamLogo } from "../../utils/teamLogo";
import { nickname, ordinal, teamsByAbv } from "../../utils/teams";
import { cn } from "@/lib/utils";
import { panel } from "../ui/panel";
import { Select } from "../ui/select";
import { Tally, VsBadge } from "./MatchupHeader";

export interface TeamSide {
  abv: string; // ours ("GSW")
  row: TeamRow;
  rating: TeamRating;
  confRank: number;
}

const TEAMS = [...nbaTeams].sort((a, b) => a.name.localeCompare(b.name));

const TeamSelect = ({ value, onPick, label }: { value?: string; onPick: (abv: string) => void; label: string }) => (
  <Select
    aria-label={label}
    value={value ?? ""}
    onChange={(e) => e.target.value && onPick(e.target.value)}
    className="w-full md:w-[190px]"
    selectClassName="rounded-full border-line-strong bg-inset text-[13px] leading-[normal] font-semibold [&>option]:bg-inset"
  >
    {!value && <option value="">Pick a team…</option>}
    {TEAMS.map((t) => (
      <option key={t.info.abbrev} value={t.info.abbrev}>
        {t.name}
      </option>
    ))}
  </Select>
);

const Team2K = ({ rating, size }: { rating: number | null; size: "lg" | "sm" }) => {
  const [ink, bg] = rating ? ratingTier(rating) : ["#a3a3ab", "#33343a"];
  return (
    <div className="flex-none text-center" title="Average NBA 2K overall of the team's 8 best-rated players">
      {size === "lg" && <p className="text-[11px] font-semibold tracking-[0.06em] text-gray-400">TEAM 2K</p>}
      <p
        className={cn(size === "lg" ? "font-medium" : "font-bold", size === "lg" ? "rounded-[10px] px-3 text-[34px] leading-[1.3]" : "rounded-lg px-2.5 text-[18px] leading-normal")}
        style={{ color: ink, background: bg }}
      >
        {rating?.toFixed(1) ?? "—"}
      </p>
      {size === "lg" && <p className="mt-1 text-[11px] text-gray-500">top 8 avg</p>}
    </div>
  );
};

const Side = ({ team, side, onPick }: { team: TeamSide | null; side: 0 | 1; onPick: (abv: string) => void }) => {
  const right = side === 1;
  const label = right ? "Team 2" : "Team 1";
  if (!team) {
    return (
      <div className="flex flex-col justify-center gap-3 px-3 py-4 md:min-h-[150px] md:px-7 md:py-7">
        <p className="text-[13px] font-semibold" style={{ color: SIDE_COLORS[side] }}>
          {label}
        </p>
        <TeamSelect onPick={onPick} label={label} />
      </div>
    );
  }
  const info = teamsByAbv.get(team.abv);
  const color = info?.info.colors[0] ?? "#33343a";
  const record = `${team.row.wins}-${team.row.loss}`;
  const seed = team.confRank ? `${ordinal(team.confRank)} in ${team.row.conferenceAbv}` : "";
  const to = `/${team.abv.toLowerCase()}`;

  return (
    <>
      {/* Desktop */}
      <div
        className={cn("hidden h-full items-center py-6 md:flex md:gap-3 md:px-5 xl:gap-5 xl:px-7", right ? "flex-row-reverse text-right" : "flex-row text-left")}
        style={{ background: `linear-gradient(${right ? 260 : 100}deg, ${color}55 0%, #26272c 85%)` }}
      >
        <img src={teamLogo(team.abv, 200)} alt="" className="flex-none object-contain md:size-[72px] xl:size-24" />
        <div className="min-w-0 flex-1">
          <p className="text-[14px] text-gray-300">{team.row.teamCity}</p>
          <Link to={to} className="block leading-[1.15] font-bold hover:underline md:text-[24px] xl:text-[30px]">
            {info ? nickname(info.name) : team.row.teamName}
          </Link>
          <p className="mt-0.5 text-[14px] text-gray-400">{[record, seed].filter(Boolean).join(" · ")}</p>
          <div className={cn("mt-3 w-fit", right ? "ml-auto" : "ml-0")}>
            <TeamSelect value={team.abv} onPick={onPick} label={`Change ${label.toLowerCase()}`} />
          </div>
        </div>
        <Team2K rating={team.rating.overall} size="lg" />
      </div>

      {/* Phone */}
      <div
        className="flex h-full flex-col items-center gap-1 px-3 pt-3.5 pb-3 text-center md:hidden"
        style={{ background: `linear-gradient(180deg, ${color}77 0%, #26272c 70%)` }}
      >
        <img src={teamLogo(team.abv, 200)} alt="" className="size-16 object-contain" />
        <Link to={to} className="line-clamp-2 text-[15px] font-bold text-ellipsis">
          {info?.name ?? team.row.teamName}
        </Link>
        <p className="text-[12px] text-gray-400">{[record, seed].filter(Boolean).join(" · ")}</p>
        <Team2K rating={team.rating.overall} size="sm" />
        <div className="mt-1 w-full">
          <TeamSelect value={team.abv} onPick={onPick} label={`Change ${label.toLowerCase()}`} />
        </div>
      </div>
    </>
  );
};

interface Props {
  left: TeamSide | null;
  right: TeamSide | null;
  onPick: (side: 0 | 1, abv: string) => void;
  /** "Tonight · 4:00 PM PST" when they meet again this season. */
  next: string | null;
  tally: { stats: [number, number]; groups: [number, number] } | null;
}

/** Both teams facing each other, with when they meet and who leads in between. */
const TeamMatchupHeader = ({ left, right, onPick, next, tally }: Props) => (
  <div className={cn(panel, "grid grid-cols-2 rounded-[14px] *:min-w-0 md:grid-cols-[1fr_210px_1fr]")}>
    <div className="h-full overflow-hidden rounded-l-[14px]">
      <Side team={left} side={0} onPick={(abv) => onPick(0, abv)} />
    </div>
    <div className="hidden flex-col items-center justify-center gap-2 border-x border-line p-4 text-center md:flex">
      {next ? <p className="text-[11px] font-bold tracking-[0.06em] text-orange uppercase">{next}</p> : <VsBadge />}
      {tally && (
        <>
          <p className="mt-1 text-[11px] font-semibold tracking-[0.06em] text-gray-400 uppercase">Who leads</p>
          <Tally
            rows={[
              ["stats", tally.stats],
              ["2K groups", tally.groups],
            ]}
          />
        </>
      )}
    </div>
    <div className="h-full overflow-hidden rounded-r-[14px] border-l border-line md:border-l-0">
      <Side team={right} side={1} onPick={(abv) => onPick(1, abv)} />
    </div>
  </div>
);

export default TeamMatchupHeader;
