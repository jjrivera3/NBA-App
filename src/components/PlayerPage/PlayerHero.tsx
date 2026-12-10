import { CSSProperties, useLayoutEffect, useRef, useState } from "react";
import { BackLink } from "@/components/ui/back-link";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import Player from "../../entities/Player";
import { UpcomingGame } from "../../hooks/useTeamSummary";
import { forWhiteText } from "../../utils/color";
import { ageFrom } from "../../utils/compare";
import { formatExp, formatHeight, headshot } from "../../utils/players";
import { ratingTier } from "../../utils/ratingTier";
import { teamLogo } from "../../utils/teamLogo";
import { nickname, teamPath, teamsByAbv, fromTank01Abv } from "../../utils/teams";
import { positionName } from "./playerData";

interface Props {
  player: Player;
  rating?: number;
  archetype?: string | null;
  wingspan?: string | null;
  next?: UpcomingGame;
  /** Still loading: their space is kept on phones so the page doesn't jump when they arrive. */
  pending?: { rating?: boolean; archetype?: boolean; next?: boolean };
}

const dateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });

interface Injury {
  description?: string;
  designation?: string;
  injReturnDate?: string;
}

/** Placeholder colors on the team-colored header. */
const ON_TEAM: [string, string] = ["rgba(255,255,255,0.08)", "rgba(255,255,255,0.18)"];

const nextLabel = "font-bold tracking-[0.06em] text-white/70 uppercase";
const nextBox = "items-center rounded-xl border border-white/[0.08] bg-[rgba(17,18,20,0.55)]";

/**
 * The injury report's note (the status itself is the chip by the 2K rating). Notes run
 * from a few words to a paragraph, so it shows two lines, with "More" when there's more.
 */
function InjuryNote({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || open) return;
    const check = () => setCut(el.scrollHeight > el.clientHeight + 1);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text, open]);
  return (
    <div className={cn("rounded-lg bg-[rgba(229,62,62,0.22)] px-3 py-2 text-[13px] leading-snug text-[#ffd0d0]", className)}>
      <p ref={ref} className={cn(!open && "line-clamp-2")}>
        {text}
      </p>
      {(cut || open) && (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="mt-0.5 text-[12px] font-bold text-[#ffb4b4] hover:underline">
          {open ? "Less" : "More"}
        </button>
      )}
    </div>
  );
}

/** Team-color header: headshot, name, 2K rating, bio facts and the next game. */
const PlayerHero = ({ player, rating, archetype, wingspan, next, pending }: Props) => {
  const abv = fromTank01Abv(player.team);
  const team = teamsByAbv.get(abv);
  const color = forWhiteText(team?.info.colors[0] ?? "#2a2b31");
  const [first, ...rest] = player.espnName.split(" ");
  const age = ageFrom(player.bDay);
  const injury = player.injury as Injury | undefined;
  const nextTeam = next ? teamsByAbv.get(next.opponent) : undefined;
  const [ink, inkBg] = rating ? ratingTier(rating) : [];

  const facts = [
    ["Age", age ? String(age) : ""],
    ["Height", formatHeight(player.height)],
    ["Weight", player.weight ? `${player.weight} lbs` : ""],
    ["Wingspan", wingspan ?? ""],
    ["Experience", formatExp(player.exp)],
    ["College", player.college && player.college !== "No College" ? player.college : ""],
  ].filter(([, v]) => v);

  // The next game as a row: under the facts on phones and tablets (beside the name only on desktops,
  // where there's room), or its placeholder while the schedule loads.
  const nextRow = (className: string) =>
    next && nextTeam ? (
      <div className={cn(nextBox, "flex gap-3 px-3.5 py-2.5", className)}>
        <div className="flex-1">
          <p className={cn(nextLabel, "text-[11px]")}>Next game</p>
          <p className="text-[14px] font-semibold">
            {next.home ? "vs" : "@"} {nickname(nextTeam.name)}{" "}
            <span className="text-[12px] font-normal text-gray-300">
              · {dateFmt.format(next.start)}, {timeFmt.format(next.start)}
            </span>
          </p>
        </div>
        <img src={teamLogo(next.opponent)} alt="" className="size-9" />
      </div>
    ) : (
      pending?.next && <Skeleton colors={ON_TEAM} className={cn("h-[58px] rounded-xl", className)} />
    );

  return (
    <section
      style={{ "--team": color, "--team-cc": `${color}cc` } as CSSProperties}
      className={cn(
        "overflow-hidden rounded-[14px] border border-[#2c2d33] px-4 pt-3.5 md:px-7 md:pt-5",
        "bg-[linear-gradient(160deg,var(--team)_0%,var(--team-cc)_45%,#1b1c20_100%)]",
        "md:bg-[linear-gradient(100deg,var(--team)_0%,var(--team-cc)_40%,#1b1c20_100%)]",
      )}
    >
      <BackLink to={teamPath(abv)} onColor>
        {team ? nickname(team.name) : abv} roster
      </BackLink>
      <div className="mt-2 flex flex-wrap items-end gap-3 md:mt-1.5 md:flex-nowrap md:gap-7">
        <img
          src={headshot(player, "full")}
          alt={player.espnName}
          fetchPriority="high"
          className="h-[95px] w-[130px] flex-none object-cover object-top md:h-[219px] md:w-[300px]"
        />
        <div className="min-w-0 flex-1 pb-1 md:pb-6">
          <div className="flex items-center gap-2 text-[12px] text-white/80 md:text-[15px]">
            <img src={teamLogo(abv)} alt="" className="size-[18px] md:size-[26px]" />
            <p className="line-clamp-1">
              <span className="hidden md:inline">{team?.name ?? abv}</span>
              <span className="md:hidden">{team ? nickname(team.name) : abv}</span>
              {player.jerseyNum ? ` · #${player.jerseyNum}` : ""}
              {player.pos ? (
                <>
                  {" · "}
                  <span className="hidden md:inline">{positionName(player.pos)}</span>
                  <span className="md:hidden">{player.pos}</span>
                </>
              ) : null}
            </p>
          </div>
          <h1 className="mt-1 mb-1.5 text-[26px] leading-[1.05] font-bold md:mb-2.5 md:text-[44px]">
            {first} <span className="font-medium text-white/[0.92]">{rest.join(" ")}</span>
          </h1>
          <div className="flex flex-wrap items-center gap-2.5">
            {rating ? (
              // Rating first, then what it is: "2K 95" read like the number 2095.
              <span
                style={{ color: ink, background: inkBg }}
                className="inline-flex items-baseline gap-1.5 rounded-md px-2.5 py-1 text-[14px] leading-[18px] font-bold md:text-[15px] md:leading-[21px]"
                aria-label={`2K overall rating ${rating}`}
              >
                {rating}
                <span className="text-[10px] font-semibold tracking-[0.06em] uppercase opacity-80 md:text-[11px]">2K OVR</span>
              </span>
            ) : (
              pending?.rating && <Skeleton colors={ON_TEAM} className="h-[26px] w-[86px] rounded-md md:h-[29px]" />
            )}
            {!archetype && (pending?.rating || pending?.archetype) && (
              <Skeleton colors={ON_TEAM} className="hidden h-[29px] w-[200px] rounded-md md:block" />
            )}
            {archetype && (
              <span className="hidden rounded-md bg-[rgba(17,18,20,0.5)] px-2.5 py-1 text-[14px] font-semibold text-white md:inline">
                {archetype}
              </span>
            )}
            {injury?.designation && (
              <span className="rounded-md bg-[rgba(229,62,62,0.22)] px-2.5 py-1 text-[12px] font-bold text-[#ffb4b4] md:text-[13px]">
                {injury.designation}
              </span>
            )}
          </div>
          {injury?.designation && injury.description && (
            <InjuryNote text={injury.description} className="mt-2.5 hidden max-w-[600px] md:block" />
          )}
          <div className="mt-4 hidden gap-7 text-[13px] text-white/80 md:flex">
            {facts.map(([k, v]) => (
              <div key={k}>
                {k}
                <p className="text-[16px] font-bold text-white">{v}</p>
              </div>
            ))}
          </div>
          {nextRow("mt-4 hidden max-w-[400px] md:flex lg:hidden")}
        </div>
        {!next && pending?.next && <Skeleton colors={ON_TEAM} className="hidden h-[84px] w-[236px] flex-none self-center rounded-xl lg:block" />}
        {next && nextTeam && (
          <div className={cn(nextBox, "hidden flex-none gap-3.5 self-center px-4 py-3 lg:flex")}>
            <div>
              <p className={cn(nextLabel, "text-[12px]")}>Next game</p>
              <p className="text-[15px] font-semibold">
                {next.home ? "vs" : "@"} {nickname(nextTeam.name)}
              </p>
              <p className="text-[13px] text-gray-300">
                {dateFmt.format(next.start)} · {timeFmt.format(next.start)}
              </p>
            </div>
            <img src={teamLogo(next.opponent)} alt="" className="size-11" />
          </div>
        )}
      </div>

      {/* Phone: injury note, archetype, facts grid and next game under the name */}
      <div className="pb-4 md:hidden">
        {injury?.designation && injury.description && <InjuryNote text={injury.description} className="mt-3" />}
        <div className="mt-3 grid grid-cols-3 gap-x-2 gap-y-2.5 text-[12px] text-white/80">
          {/* The 2K archetype leads the facts, full width (a chip by the rating on wider screens). */}
          {archetype ? (
            <div className="col-span-3 min-w-0">
              2K archetype
              <p className="line-clamp-1 text-[15px] font-bold text-white">{archetype}</p>
            </div>
          ) : (
            (pending?.rating || pending?.archetype) && (
              <div className="col-span-3">
                2K archetype
                <Skeleton colors={ON_TEAM} className="mt-[3px] mb-[2px] h-[17px] w-48" />
              </div>
            )
          )}
          {facts.map(([k, v]) => (
            <div key={k} className="min-w-0">
              {k}
              <p className="line-clamp-1 text-[15px] font-bold text-white">{v}</p>
            </div>
          ))}
        </div>
        {nextRow("mt-3.5")}
      </div>
    </section>
  );
};

export default PlayerHero;
