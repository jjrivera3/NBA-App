import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { panel } from "@/components/ui/panel";
import { TabBar, TabPanel } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import CareerTab from "../components/PlayerPage/CareerTab";
import GameLog from "../components/PlayerPage/GameLog";
import PlayerHero from "../components/PlayerPage/PlayerHero";
import { GameRowsSkeleton, PpgSkeleton, RatingCardSkeleton } from "../components/skeletons/PlayerSkeleton";
import PpgBars from "../components/PlayerPage/PpgBars";
import RatingSnapshot from "../components/PlayerPage/RatingSnapshot";
import RatingsTab from "../components/PlayerPage/RatingsTab";
import SeasonStrip from "../components/PlayerPage/SeasonStrip";
import ShootingCard from "../components/PlayerPage/ShootingCard";
import { TeamGame, availabilityNote, gameRows } from "../components/PlayerPage/playerData";
import PlayerSkeleton from "../components/skeletons/PlayerSkeleton";
import Player from "../entities/Player";
import { Stat } from "../entities/Stats";
import useFindPlayerId from "../hooks/useFindPlayerId";
import useFindRating from "../hooks/useFindRating";
import usePlayer2k from "../hooks/usePlayer2k";
import usePlayerGameLog from "../hooks/usePlayerGameLog";
import usePlayerStats from "../hooks/usePlayerStats";
import useRatingProfile from "../hooks/useRatingProfile";
import { useRatingsLoading } from "../hooks/useRatings";
import useTeamScheduleScores from "../hooks/useTeamScheduleScores";
import useTeamSummary from "../hooks/useTeamSummary";
import { getMappedPlayerName } from "../utils/playerNameMap";
import { fromTank01Abv } from "../utils/teams";
import usePageMeta from "../hooks/usePageMeta";

const TABS = ["Overview", "2K ratings", "Game log", "Career"] as const;
type Tab = (typeof TABS)[number];

/** /:teamAbv/:playerName — one player's season, games, career and 2K ratings. */
const PlayerDetailPage = () => {
  const { teamAbv = "", playerName = "" } = useParams();
  const [tab, setTab] = useState<Tab>("Overview");
  const findRating = useFindRating();

  const { data: info, isLoading, isError } = useFindPlayerId(getMappedPlayerName(playerName));
  // Two players can share a name; prefer the one on the team in the URL.
  const player = useMemo(() => {
    const list: Player[] = Array.isArray(info?.body) ? info.body : [];
    return list.find((p) => fromTank01Abv(p.team).toLowerCase() === teamAbv.toLowerCase()) ?? list[0];
  }, [info, teamAbv]);

  const rating = findRating(player?.espnName);
  const { data: p2k, isLoading: p2kLoading } = usePlayer2k(rating?.slug);
  const profile = useRatingProfile(rating, player?.pos);
  const ratingsLoading = useRatingsLoading();
  const { data: career, isLoading: careerLoading } = usePlayerStats(player?.bRefID || "");
  const { data: games = [], isLoading: gamesLoading } = usePlayerGameLog(player?.playerID);
  const { data: schedule, isLoading: scheduleLoading } = useTeamScheduleScores(player?.team ?? "");
  const { upcoming, loading: upcomingLoading } = useTeamSummary(player ? fromTank01Abv(player.team).toLowerCase() : "");

  useEffect(() => {
    window.scrollTo(0, 0);
    setTab("Overview");
  }, [playerName]);

  usePageMeta(
    player ? `${player.espnName} stats & 2K ratings` : undefined,
    player ? `${player.espnName} season and career stats, game log and NBA 2K ratings.` : undefined,
  );

  const teamGames = useMemo<TeamGame[]>(
    () => (Array.isArray(schedule?.body?.schedule) ? (schedule.body.schedule as TeamGame[]) : []),
    [schedule],
  );
  const rows = useMemo(() => gameRows(games, teamGames), [games, teamGames]);
  const note = availabilityNote(games, teamGames);
  const careerStats: Stat[] = career?.playerStats?.body ?? [];
  const careerLine = careerStats.find((s) => String(s.season) === "Career");

  if (isLoading) return <PlayerSkeleton />;

  if (isError || !player)
    return (
      <div className={cn(panel, "p-8 text-center")}>
        <p className="mb-2 text-[18px]">We couldn't find that player.</p>
        <Link to="/" className="font-semibold text-orange">
          Back to home
        </Link>
      </div>
    );

  // Each overview card shows a same-sized placeholder until its data is in.
  const logLoading = gamesLoading || scheduleLoading;
  const ppg = careerLoading ? <PpgSkeleton /> : <PpgBars stats={careerStats} />;
  const heading = "text-[17px] leading-[1.33] font-bold md:text-[20px] md:leading-[1.2]";
  const lastFive = (
    <div className={cn(panel, "px-3.5 pt-3.5 pb-2 md:px-[22px] md:pt-[18px]")}>
      <div className="flex items-baseline justify-between">
        <h2 className={heading}>Last 5 games</h2>
        {!logLoading && rows.length > 5 && (
          <button type="button" onClick={() => setTab("Game log")} className="text-[13px] leading-normal font-semibold text-orange">
            Full game log →
          </button>
        )}
      </div>
      {!logLoading && note && <p className="mt-1 text-[13px] text-gray-400">{note}</p>}
      <div className="mt-2">{logLoading ? <GameRowsSkeleton /> : <GameLog rows={rows.slice(0, 5)} />}</div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3.5 md:gap-5">
      <PlayerHero
        player={player}
        rating={rating?.overallAttribute}
        archetype={p2k?.archetype}
        wingspan={p2k?.wingspan}
        next={upcoming[0]}
        pending={{ rating: ratingsLoading, archetype: p2kLoading, next: upcomingLoading }}
      />
      <SeasonStrip stats={player.stats} />

      <div>
        <TabBar
          id="player"
          label="Player sections"
          tabs={TABS}
          value={tab}
          onChange={setTab}
          disabled={(t) => t === "2K ratings" && !rating}
        />
        <TabPanel id="player" tab={tab} className="pt-3.5 pb-4 md:pt-5">
          {tab === "Overview" && (
            <div className="grid grid-cols-1 items-start gap-3.5 md:gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
              <div className="flex min-w-0 flex-col gap-3.5 md:gap-6">
                {lastFive}
                <div className="hidden lg:block">{ppg}</div>
              </div>
              <div className="flex flex-col gap-3.5 md:gap-6">
                {rating ? (
                  <RatingSnapshot rating={rating} p2k={p2k} profile={profile} onMore={() => setTab("2K ratings")} />
                ) : (
                  ratingsLoading && <RatingCardSkeleton />
                )}
                <div className="lg:hidden">{ppg}</div>
                <ShootingCard stats={player.stats} career={careerLine} />
              </div>
            </div>
          )}
          {tab === "2K ratings" && rating && profile && (
            <RatingsTab name={player.espnName.split(" ").slice(-1)[0]} rating={rating} p2k={p2k} profile={profile} />
          )}
          {tab === "Game log" && (
            <div className={cn(panel, "px-3.5 pt-3.5 pb-2 md:px-[22px] md:pt-[18px]")}>
              <h2 className={cn(heading, "mb-2")}>Game log</h2>
              <GameLog rows={rows} phoneSort />
            </div>
          )}
          {tab === "Career" && <CareerTab stats={careerStats} />}
        </TabPanel>
      </div>
    </div>
  );
};

export default PlayerDetailPage;
