import { Link } from "react-router-dom";
import { panel } from "@/components/ui/panel";
import { cn } from "@/lib/utils";
import useHomeGames, { HomeGame } from "../../hooks/useHomeGames";

/** The highest scorer across a set of finished games. */
const bestScorer = (games: HomeGame[]) => {
  let best: { game: HomeGame; name: string; headshot?: string; pts: number; team: string } | null = null;
  for (const game of games) {
    for (const c of game.competitors) {
      const top = c.leaders?.find((l) => l.name === "points")?.leaders?.[0];
      const pts = Number(top?.value ?? top?.displayValue);
      if (top?.athlete && pts > (best?.pts ?? -1)) {
        best = { game, name: top.athlete.displayName ?? top.athlete.shortName ?? "", headshot: top.athlete.headshot, pts, team: c.team.abbreviation };
      }
    }
  }
  return best;
};

/** Biggest scoring night from the latest finished games. */
const TopPerformance = () => {
  const { todays, yesterdays } = useHomeGames();
  const finalsToday = todays.filter((g) => g.phase === "final");
  const games = finalsToday.length ? finalsToday : yesterdays.filter((g) => g.phase === "final");
  const best = bestScorer(games);
  if (!best) return null;

  const { away, home } = best.game;
  return (
    <Link to={`/boxscore/${best.game.id}`} className={cn(panel, "flex flex-col gap-2.5 p-5 hover:border-[#4a4b52]")}>
      <p className="text-[12px] font-bold tracking-[0.06em] text-orange uppercase">
        Top performance · {finalsToday.length ? "today" : "last night"}
      </p>
      <div className="flex items-center gap-3.5">
        {best.headshot && (
          <img src={best.headshot} alt="" className="size-14 flex-none rounded-full bg-inset object-cover" />
        )}
        <div className="flex min-w-0 flex-col">
          <p className="line-clamp-1 text-[17px] font-semibold">{best.name}</p>
          <p className="line-clamp-1 text-[13px] text-gray-400">
            {away.abv} {away.score}, {home.abv} {home.score}
          </p>
        </div>
        <p className="ml-auto flex-none text-[30px] leading-none font-light">
          {best.pts}
          <span className="text-[13px] font-medium text-gray-400"> PTS</span>
        </p>
      </div>
    </Link>
  );
};

export default TopPerformance;
