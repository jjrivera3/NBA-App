import { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { panel } from "@/components/ui/panel";
import useFindRating from "../../hooks/useFindRating";
import { espnHeadshot, gamePhase, tipOff } from "../../utils/games";
import { ratingTier } from "../../utils/ratingTier";
import { teamLogo } from "../../utils/teamLogo";

interface Leader {
  name: string;
  leaders: { displayValue: string; athlete?: { id?: string; shortName?: string; fullName?: string; displayName?: string } }[];
}
interface Competitor {
  homeAway: string;
  score?: string;
  team: { abbreviation: string; shortDisplayName?: string; displayName?: string };
  records?: { type?: string; name?: string; summary: string }[];
  linescores?: { value: number }[];
  leaders?: Leader[];
}
export interface ScoreboardEvent {
  id: string;
  date?: string;
  status: { type: { name: string; state?: string; shortDetail: string } };
  competitions?: {
    date: string;
    competitors: Competitor[];
    broadcasts?: { names?: string[] }[];
    venue?: { fullName?: string; address?: { city?: string } };
    odds?: { details?: string; overUnder?: number | string }[];
    tickets?: { summary?: string; links?: { href: string }[] }[];
  }[];
}

const OvrBadge = ({ ovr }: { ovr: number }) => {
  const [ink, bg] = ratingTier(ovr);
  return (
    <span style={{ color: ink, background: bg }} className="flex-none rounded-md px-[7px] text-[12px] leading-5 font-bold" title="NBA 2K overall">
      {ovr}
    </span>
  );
};

const record = (c: Competitor) => c.records?.find((r) => r.type === "total" || r.name === "overall")?.summary ?? c.records?.[0]?.summary ?? "";
const PERIODS = ["1", "2", "3", "4"];

/** One game on the Scores page: final, live or upcoming. */
const ScoreboardGame = ({ event }: { event: ScoreboardEvent }) => {
  const findRating = useFindRating();
  const comp = event.competitions?.[0];
  if (!comp) return null;
  const phase = gamePhase(event.status.type);
  const away = comp.competitors.find((c) => c.homeAway === "away")!;
  const home = comp.competitors.find((c) => c.homeAway === "home")!;
  const started = phase === "live" || phase === "final";
  const tv = (comp.broadcasts ?? []).flatMap((b) => b.names ?? []).join(" / ");
  const odds = comp.odds?.[0];
  const ticket = comp.tickets?.[0];
  const periods = Math.max(4, away.linescores?.length ?? 0);
  const heads = Array.from({ length: periods }, (_, i) => PERIODS[i] ?? `OT${periods > 5 ? i - 3 : ""}`);
  // Phones: team and total. Wider: a column per period too, once the game has started.
  const cols = cn("grid grid-cols-[1fr_72px]", started && "md:grid-cols-(--cols)");
  const colVars = { "--cols": `1fr repeat(${periods}, 30px) 72px` } as CSSProperties;

  const status =
    phase === "final" ? event.status.type.shortDetail : phase === "upcoming" ? tipOff(comp.date) : event.status.type.shortDetail;
  const statusColor = phase === "live" ? "text-red-300" : phase === "upcoming" ? "text-orange" : "text-gray-300";

  const leader = (c: Competitor) => {
    const l = c.leaders?.find((x) => x.name === "rating")?.leaders?.[0];
    if (!l) return null;
    const ovr = findRating(l.athlete?.fullName ?? l.athlete?.displayName)?.overallAttribute;
    return { name: l.athlete?.shortName ?? "", head: espnHeadshot(l.athlete?.id), line: l.displayValue, abv: c.team.abbreviation, ovr };
  };
  const leaders = [leader(away), leader(home)].filter(Boolean) as NonNullable<ReturnType<typeof leader>>[];

  const row = (c: Competitor, other: Competitor) => {
    const won = phase === "final" && Number(c.score) > Number(other.score);
    const lost = phase === "final" && !won;
    return (
      <div key={c.homeAway} style={colVars} className={cn(cols, "items-center py-1.5")}>
        <div className="flex min-w-0 items-center gap-2.5">
          <img src={teamLogo(c.team.abbreviation)} alt="" className="size-7 md:size-8" />
          <p className={cn("line-clamp-1 text-[15px] font-semibold md:text-[16px]", lost ? "text-gray-400" : "text-white")}>
            {c.team.shortDisplayName ?? c.team.abbreviation}
          </p>
          <p className="flex-none text-[12px] text-gray-400">{record(c)}</p>
        </div>
        {started &&
          heads.map((_, i) => (
            <p key={i} className="hidden text-center text-[13px] text-gray-400 md:block">
              {c.linescores?.[i]?.value ?? ""}
            </p>
          ))}
        <p
          className={cn(
            "text-right text-[20px] whitespace-nowrap md:text-[22px]",
            won || phase === "live" ? "font-medium" : "font-light",
            lost ? "text-gray-400" : "text-white",
          )}
        >
          {started ? c.score : ""}
          {won && <span className="ml-1 align-middle text-[11px] text-orange">◀</span>}
        </p>
      </div>
    );
  };

  const footerLink = "font-semibold text-orange";

  return (
    <article className={cn(panel, "flex flex-col")}>
      <div className="flex items-center justify-between px-3.5 pt-3 md:px-5">
        <div className="flex items-center gap-2">
          {phase === "live" && <div className="size-[7px] rounded-full bg-red-300" />}
          <p className={cn("text-[13px] font-bold tracking-[0.04em] uppercase", statusColor)}>{status}</p>
        </div>
        <p className="line-clamp-1 max-w-[60%] text-right text-[12px] text-gray-400">{tv}</p>
      </div>

      <div className="px-3.5 pt-1 pb-2 md:px-5">
        {started && (
          <div style={colVars} className={cn(cols, "hidden text-center text-[11px] font-semibold text-gray-500 md:grid")}>
            <span />
            {heads.map((h) => (
              <span key={h}>{h}</span>
            ))}
            <p className="text-right">T</p>
          </div>
        )}
        {row(away, home)}
        {row(home, away)}
      </div>

      {leaders.length > 0 && (
        <div className="border-t border-line px-3.5 py-3 md:px-5">
          <p className="mb-2 hidden text-[11px] font-bold tracking-[0.06em] text-gray-400 uppercase md:block">
            {started ? "Top performers" : "Players to watch"}
          </p>
          <div className="grid gap-2 md:grid-cols-2 md:gap-3">
            {leaders.map((l, i) => (
              <div key={l.abv} className={cn("min-w-0 items-center gap-2.5 md:flex", i === 0 ? "flex" : "hidden")}>
                <div className="h-8 w-11 flex-none overflow-hidden rounded-md bg-inset">
                  {l.head && <img src={l.head} alt="" className="size-full object-cover object-top" />}
                </div>
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="line-clamp-1 text-[14px] font-semibold">
                      {l.name} <span className="text-[12px] font-medium text-gray-400">{l.abv}</span>
                    </p>
                    {/* Before tip-off: his 2K overall instead of a season stat line. */}
                    {!started && l.ovr && <OvrBadge ovr={l.ovr} />}
                  </div>
                  {started && <p className="line-clamp-1 text-[13px] text-gray-300">{l.line}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-line px-3.5 py-2.5 text-[13px] md:px-5">
        {started ? (
          <>
            <Link to={`/boxscore/${event.id}`} className={footerLink}>
              {phase === "live" ? "Live box score →" : "Box score →"}
            </Link>
            {comp.venue?.fullName && (
              <p className="hidden text-gray-400 md:block">
                {comp.venue.fullName}
                {comp.venue.address?.city ? `, ${comp.venue.address.city}` : ""}
              </p>
            )}
          </>
        ) : (
          <>
            <Link to={`/boxscore/${event.id}`} className={footerLink}>
              Preview →
            </Link>
            {odds?.details && (
              <p className="text-gray-300">
                Spread <strong className="text-white">{odds.details}</strong>
                {odds.overUnder ? (
                  <>
                    {" · O/U "}
                    <strong className="text-white">{odds.overUnder}</strong>
                  </>
                ) : null}
              </p>
            )}
            {comp.venue?.fullName && <p className="hidden text-gray-400 md:block">{comp.venue.fullName}</p>}
            {ticket?.links?.[0]?.href && (
              <a href={ticket.links[0].href} target="_blank" rel="noopener noreferrer" className={cn(footerLink, "ml-auto")}>
                Tickets{ticket.summary ? ` ${ticket.summary.replace(/^Tickets as low as /, "from ")}` : ""}
              </a>
            )}
          </>
        )}
      </div>
    </article>
  );
};

export default ScoreboardGame;
