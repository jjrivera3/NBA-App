import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { Link } from "react-router-dom";
import { panel } from "@/components/ui/panel";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import useHomeGames, { HomeGame, HomeGameTeam } from "../../hooks/useHomeGames";
import { teamLogo } from "../../utils/teamLogo";

const timeFmt = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});
const dateFmt = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

const CARD_W = "w-[300px] md:w-[320px]";

/** "4:00 PM PST" → ["4:00 PM", "PST"] */
const tipOff = (d: Date) => {
  const parts = timeFmt.formatToParts(d);
  const zone = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
  const time = parts
    .filter((p) => p.type !== "timeZoneName")
    .map((p) => p.value)
    .join("")
    .trim();
  return [time, zone];
};

/** The game's state for the footer: "● LIVE · Q3 5:12", "Final", or nothing before tip-off (the time says it). */
const Status = ({ game }: { game: HomeGame }) =>
  game.phase === "live" ? (
    <span className="flex-none text-[12px] font-bold tracking-[0.04em] whitespace-nowrap text-live">● LIVE · {game.detail}</span>
  ) : game.phase === "final" ? (
    <span className="flex-none text-[12px] font-bold tracking-[0.04em] whitespace-nowrap text-gray-300 uppercase">{game.detail}</span>
  ) : null;

const TeamRow = ({ team }: { team: HomeGameTeam }) => (
  <div className="flex min-w-0 items-center gap-2.5">
    <img src={teamLogo(team.abv)} alt="" className="size-[24px] flex-none object-contain md:size-[26px]" />
    <p className={cn("line-clamp-1 text-[15px] font-semibold", team.lost && "opacity-55")}>{team.name}</p>
    <p className="flex-none text-[12px] whitespace-nowrap text-gray-400">{team.record}</p>
    {team.score !== null && (
      <p className={cn("ml-auto text-[18px] leading-none", team.lost ? "font-light opacity-55" : "font-semibold")}>{team.score}</p>
    )}
  </div>
);

const ScoreCard = ({ game }: { game: HomeGame }) => {
  const upcoming = game.phase === "upcoming";
  const [time, zone] = tipOff(game.start);
  return (
    <article className={cn(panel, CARD_W, "flex flex-none snap-start flex-col gap-2.5 px-3.5 pt-3 pb-2.5 md:px-4", upcoming && "border-orange/35")}>
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <TeamRow team={game.away} />
          <TeamRow team={game.home} />
        </div>
        {upcoming && (
          <div className="flex flex-none flex-col items-end justify-center self-stretch border-l border-line pl-3 text-right">
            <p className="text-[17px] leading-[1.1] font-bold whitespace-nowrap md:text-[18px]">{time}</p>
            <p className="mt-0.5 line-clamp-1 max-w-[110px] text-[11px] text-gray-400">{[zone, game.tv].filter(Boolean).join(" · ")}</p>
          </div>
        )}
      </div>
      <div className="mt-auto flex items-center gap-3 border-t border-line pt-2 text-[12px] md:text-[13px]">
        <Status game={game} />
        {upcoming && <p className="line-clamp-1 min-w-0 flex-1 text-gray-400">{game.odds}</p>}
        <Link
          to={`/boxscore/${game.id}`}
          className="ml-auto flex-none font-semibold whitespace-nowrap text-orange hover:text-orange-light"
        >
          {upcoming ? "Preview →" : game.phase === "live" ? "Live box score →" : "Box score →"}
        </Link>
      </div>
    </article>
  );
};

/** A quiet marker between today's games and yesterday's finals. */
const Divider = ({ first }: { first: boolean }) => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return (
    <div
      className={cn(
        "flex flex-none flex-col justify-center gap-1 whitespace-nowrap",
        !first && "border-l border-line-strong pl-3.5",
      )}
    >
      <p className="text-[12px] font-bold tracking-[0.08em] text-gray-300">LAST NIGHT</p>
      <p className="text-[12px] text-gray-400">{dateFmt.format(date)}</p>
    </div>
  );
};

const arrow =
  "absolute top-1/2 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-raised-2 text-white shadow-[0_4px_12px_rgba(0,0,0,0.4)] hover:bg-line-strong md:inline-flex";

/** One scrolling row; on desktop, arrows at the ends page through it. */
const Slider = ({ children, count }: { children: ReactNode; count: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ prev: false, next: false });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEnds({
      prev: el.scrollLeft > 4,
      next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, count]);

  const page = (dir: number) => ref.current?.scrollBy({ left: dir * 668, behavior: "smooth" });

  return (
    <div className="relative">
      <div
        ref={ref}
        onScroll={measure}
        className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:gap-[14px] md:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {ends.prev && (
        <button type="button" aria-label="Earlier games" className={cn(arrow, "-left-[18px]")} onClick={() => page(-1)}>
          <FaChevronLeft />
        </button>
      )}
      {ends.next && (
        <button type="button" aria-label="More games" className={cn(arrow, "-right-[18px]")} onClick={() => page(1)}>
          <FaChevronRight />
        </button>
      )}
    </div>
  );
};

const ScoreCards = () => {
  const { todays, yesterdays, isLoading, isError } = useHomeGames();

  return (
    <section aria-labelledby="scores-heading">
      <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-3">
        <h1 id="scores-heading" className="text-[22px] font-bold md:text-[26px]">
          Scores
        </h1>
        <Link to="/scoreboard" className="text-[14px] font-semibold text-orange hover:text-orange-light">
          Full scoreboard →
        </Link>
      </div>
      {isLoading ? (
        <div className="-mx-4 flex gap-3 overflow-hidden px-4 md:mx-0 md:gap-[14px] md:px-0">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className={cn(CARD_W, "h-[118px] flex-none rounded-xl")} />
          ))}
        </div>
      ) : isError ? (
        <p className="text-red-300">Couldn't load games. Try again in a minute.</p>
      ) : todays.length + yesterdays.length === 0 ? (
        <div className={cn(panel, "p-6 text-gray-400")}>
          No games today or yesterday.{" "}
          <Link to="/scoreboard" className="font-semibold text-orange">
            Browse the scoreboard →
          </Link>
        </div>
      ) : (
        <Slider count={todays.length + yesterdays.length}>
          {todays.map((g) => (
            <ScoreCard key={g.id} game={g} />
          ))}
          {yesterdays.length > 0 && <Divider first={todays.length === 0} />}
          {yesterdays.map((g) => (
            <ScoreCard key={g.id} game={g} />
          ))}
        </Slider>
      )}
    </section>
  );
};

export default ScoreCards;
