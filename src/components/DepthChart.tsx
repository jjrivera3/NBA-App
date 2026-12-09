import { CSSProperties, ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import Player from "../entities/Player";
import useDepthChart, { DepthChartPlayer } from "../hooks/useDepthChart";
import useTeamColor from "../hooks/useTeamColor";
import useTeamRoster from "../hooks/useTeamRoster";
import { forWhiteText } from "../utils/color";
import { parseInjury } from "../utils/injury";
import { headshot, playerAvatar, playerPath } from "../utils/players";
import { teamsByAbv } from "../utils/teams";
import { Img } from "./ui/img";
import { panel } from "./ui/panel";
import RatingPill from "./Team/RatingPill";
import TeamHeading from "./TeamHeading";
import TeamHeadingSkeleton from "./skeletons/TeamHeadSkeleton";
import usePageMeta from "../hooks/usePageMeta";

const POSITIONS = [
  ["PG", "Point guard"],
  ["SG", "Shooting guard"],
  ["SF", "Small forward"],
  ["PF", "Power forward"],
  ["C", "Center"],
] as const;

interface Slot {
  name: string;
  player?: Player;
  out: boolean;
  /** "29.5 PPG", or the injury when the player is out. */
  line: string;
}

const toSlot = (entry: DepthChartPlayer, byId: Map<string, Player>): Slot => {
  const player = byId.get(entry.playerID);
  const injury = parseInjury(player?.injury);
  const out = injury?.status === "out";
  const pts = Number(player?.stats?.pts);
  return {
    name: player?.espnName || entry.longName,
    player,
    out,
    line: out ? injury?.note.split(" · ")[0] || "Injured" : pts || pts === 0 ? `${pts.toFixed(1)} PPG` : "",
  };
};

/** Links to the player page when we know who it is. */
const PlayerLink = ({ slot, className, style, children }: { slot: Slot; className?: string; style?: CSSProperties; children: ReactNode }) =>
  slot.player ? (
    <Link to={playerPath(slot.player)} className={cn("block hover:bg-[#2c2d33]", className)} style={style}>
      {children}
    </Link>
  ) : (
    <div className={className} style={style}>
      {children}
    </div>
  );

const Shot = ({ slot, className }: { slot: Slot; className: string }) => (
  <div className={cn("flex-none overflow-hidden rounded-md bg-inset", className)}>
    <Img
      src={slot.player ? headshot(slot.player) : playerAvatar}
      fallback={playerAvatar}
      className="size-full object-cover object-top"
    />
  </div>
);

const OutTag = () => <span className="font-bold text-[#feb2b2]">OUT</span>;

const ellipsis = "overflow-hidden text-ellipsis whitespace-nowrap";

/** One position: the starter's card, then the order off the bench. */
const PositionCard = ({ pos, label, slots, tint }: { pos: string; label: string; slots: Slot[]; tint: string }) => {
  const [starter, ...bench] = slots;
  if (!starter) return null;
  const s = starter.player;
  return (
    <section aria-label={label} className={cn(panel, "overflow-hidden")}>
      {/* Desktop: position header, starter card, bench rows */}
      <div className="hidden lg:block">
        <div className="flex items-baseline gap-2 border-b border-line px-4 py-3">
          <p className="text-[18px] font-bold text-orange">{pos}</p>
          <p className="text-[13px] text-gray-400">{label}</p>
        </div>
        <PlayerLink
          slot={starter}
          className={cn("border-b border-line p-4 [background:var(--tint)] hover:[background:#2c2d33]", starter.out ? "opacity-60" : "opacity-100")}
          style={{ "--tint": `linear-gradient(180deg, ${tint}59, ${tint}00)` } as CSSProperties}
        >
          <div className="flex items-start justify-between">
            <p className="text-[11px] font-bold tracking-[0.06em] text-gray-400">STARTER</p>
            <RatingPill rating={s?.rating?.overallAttribute} small />
          </div>
          <Img
            src={s ? headshot(s) : playerAvatar}
            fallback={playerAvatar}
            className="mx-auto mt-1.5 mb-2 block h-[88px] w-[120px] object-cover object-top"
          />
          <p className={cn("text-center text-[16px] font-bold", ellipsis)}>{starter.name}</p>
          <p className={cn("text-center text-[13px] text-gray-400", ellipsis)}>
            {starter.out ? (
              <>
                <OutTag /> · {starter.line}
              </>
            ) : (
              [s?.jerseyNum ? `#${s.jerseyNum}` : "", starter.line, s?.stats?.mins ? `${Number(s.stats.mins).toFixed(1)} MIN` : ""].filter(Boolean).join(" · ")
            )}
          </p>
        </PlayerLink>
        {bench.map((b, i) => (
          <PlayerLink key={i} slot={b} className={cn(i && "border-t border-[#303137]", b.out ? "opacity-55" : "opacity-100")}>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5">
              <p className="w-3 flex-none text-[12px] font-bold text-gray-500">{i + 2}</p>
              <Shot slot={b} className="h-7 w-[38px]" />
              <div className="min-w-0 flex-1">
                <p className={cn("text-[13px] font-semibold", ellipsis)}>{b.name}</p>
                <p className={cn("text-[11px] text-gray-400", ellipsis)}>
                  {b.out ? (
                    <>
                      <OutTag /> · {b.line}
                    </>
                  ) : (
                    b.line
                  )}
                </p>
              </div>
              <RatingPill rating={b.player?.rating?.overallAttribute} small />
            </div>
          </PlayerLink>
        ))}
      </div>

      {/* Phone: starter row, bench as one wrapped line */}
      <div className="block lg:hidden">
        <PlayerLink slot={starter} className={cn("border-b border-line", starter.out ? "opacity-60" : "opacity-100")}>
          <div className="flex items-center gap-3 p-3">
            <p className="w-[30px] flex-none text-[16px] font-bold text-orange">{pos}</p>
            <Shot slot={starter} className="h-[35px] w-12" />
            <div className="min-w-0 flex-1">
              <p className={cn("text-[15px] font-bold", ellipsis)}>{starter.name}</p>
              <p className="text-[12px] text-gray-400">
                {starter.out ? (
                  <>
                    <OutTag /> · {starter.line}
                  </>
                ) : (
                  ["Starter", starter.line].filter(Boolean).join(" · ")
                )}
              </p>
            </div>
            <RatingPill rating={s?.rating?.overallAttribute} small />
          </div>
        </PlayerLink>
        <div className="flex flex-wrap gap-x-3 gap-y-1 pt-2 pr-3 pb-2.5 pl-[54px] text-[12px] text-gray-300">
          {bench.map((b, i) => {
            const body = (
              <>
                <span className="font-bold text-gray-500">{i + 2}</span> {b.name}
                {b.out && (
                  <>
                    {" "}
                    <OutTag />
                  </>
                )}
              </>
            );
            return b.player ? (
              <Link key={i} to={playerPath(b.player)} className={cn("whitespace-nowrap hover:text-white", b.out ? "opacity-55" : "opacity-100")}>
                {body}
              </Link>
            ) : (
              <span key={i} className={cn("whitespace-nowrap", b.out ? "opacity-55" : "opacity-100")}>
                {body}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/** The team page's Depth Chart tab: each position's starter and backups. */
const DepthChart = () => {
  const { teamAbv = "" } = useParams<{ teamAbv: string }>();
  const info = teamsByAbv.get(teamAbv.toUpperCase());
  const teamId = info?.teamId ?? null;
  usePageMeta(info ? `${info.name} Depth Chart` : undefined, info ? `${info.name} depth chart: starters and bench at every position.` : undefined);
  const teamColor = useTeamColor(teamId);
  const { team, players, isLoading: teamLoading } = useTeamRoster(teamId);
  const { data, isLoading: depthLoading, isError } = useDepthChart(teamId ?? "");

  const chart = data?.body?.find((t) => t.teamID === teamId)?.depthChart;
  const byId = new Map(players.map((p) => [p.playerID, p]));
  const tint = forWhiteText(teamColor || "#1d428a");

  return (
    <>
      {teamLoading ? (
        <TeamHeadingSkeleton />
      ) : (
        team && (
          <TeamHeading
            teamCity={team.teamCity}
            teamName={team.teamName}
            conference={team.conference}
            espnLogo1={team.espnLogo1}
            wins={team.wins}
            loss={team.loss}
            firstColor={teamColor || "#000000"}
            teamAbv={teamAbv}
          />
        )
      )}

      {teamLoading || depthLoading ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-5 lg:gap-[14px]">
          {POSITIONS.map(([pos]) => (
            <div key={pos} className={cn(panel, "h-[110px] lg:h-[460px]")} />
          ))}
        </div>
      ) : chart ? (
        <div className="pb-6 md:pb-12">
          <div className="mb-3 flex items-baseline justify-between gap-4 lg:mb-[14px]">
            <h2 className="text-[16px] font-bold md:text-[20px]">
              Depth chart{" "}
              <span className="hidden text-[15px] font-medium text-gray-400 md:inline">· starters on top, then the order off the bench</span>
            </h2>
            <p className="hidden text-[13px] text-gray-400 md:block">A player can be listed at more than one position</p>
          </div>
          <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-5 lg:gap-[14px]">
            {POSITIONS.map(([pos, label]) => (
              <PositionCard key={pos} pos={pos} label={label} slots={(chart[pos] ?? []).map((e) => toSlot(e, byId))} tint={tint} />
            ))}
          </div>
        </div>
      ) : (
        <p className="py-10 text-center text-gray-400">
          {isError ? "Couldn't load the depth chart. Try again in a moment." : "No depth chart for this team yet."}
        </p>
      )}
    </>
  );
};

export default DepthChart;
