import { useState } from "react";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import useStandings, { StandingsTeam } from "../../hooks/useStandings";
import { teamLogo } from "../../utils/teamLogo";
import { teamPath } from "../../utils/teams";

type Conference = "West" | "East";

const ranked = (teams: StandingsTeam[], conference: Conference) =>
  teams
    .filter((t) => t.conferenceAbv === conference)
    .map((t) => ({ ...t, w: Number(t.wins), l: Number(t.loss) }))
    .sort((a, b) => b.w / (b.w + b.l || 1) - a.w / (a.w + a.l || 1) || b.w - a.w);

const pct = (w: number, l: number) => (w + l ? (w / (w + l)).toFixed(3).replace(/^0/, "") : ".000");

const gamesBack = (leader: { w: number; l: number }, t: { w: number; l: number }) => {
  const gb = (leader.w - t.w + (t.l - leader.l)) / 2;
  return gb <= 0 ? "—" : gb.toFixed(1);
};

export const ConferenceToggle = ({ value, onChange }: { value: Conference; onChange: (c: Conference) => void }) => (
  <div className="flex rounded-full bg-inset p-1" role="group" aria-label="Conference">
    {(["West", "East"] as const).map((c) => (
      <button
        key={c}
        type="button"
        aria-pressed={value === c}
        onClick={() => onChange(c)}
        className={cn(
          "h-8 rounded-full px-4 text-[14px] leading-[1.2] font-semibold transition-colors",
          value === c ? "bg-orange text-[#111]" : "text-gray-300 hover:bg-white/[0.06]",
        )}
      >
        {c}
      </button>
    ))}
  </div>
);

interface TableProps {
  teams: StandingsTeam[];
  conference: Conference;
  limit?: number;
}

const th = "px-1.5 py-1 text-[12px] leading-4 font-bold tracking-[0.04em] text-gray-400 uppercase";
const td = "px-1.5 py-2.5 text-[15px] leading-4";

export const ConferenceTable = ({ teams, conference, limit }: TableProps) => {
  const rows = ranked(teams, conference);
  const shown = limit ? rows.slice(0, limit) : rows;

  return (
    <table className="w-full border-collapse tabular-nums">
      <thead>
        <tr>
          <th className={cn(th, "text-left")}>Team</th>
          <th className={cn(th, "text-left")}>W</th>
          <th className={cn(th, "text-left")}>L</th>
          <th className={cn(th, "hidden text-left sm:table-cell")}>Pct</th>
          <th className={cn(th, "text-left")}>GB</th>
        </tr>
      </thead>
      <tbody>
        {shown.map((t, i) => (
          <tr key={t.teamAbv} className={cn(i > 0 && "border-t border-line")}>
            <td className={cn(td, "text-[14px]")}>
              <Link to={teamPath(t.teamAbv)} className="flex items-center gap-3 hover:text-orange">
                <span className="w-[18px] flex-none text-right text-[13px] text-gray-400">{i + 1}</span>
                <img src={teamLogo(t.teamAbv)} alt="" className="size-7 flex-none object-contain" />
                <span className="line-clamp-1 text-[15px] font-medium">
                  <span className="hidden md:inline">{t.teamCity} </span>
                  {t.teamName}
                </span>
              </Link>
            </td>
            <td className={cn(td, "font-semibold")}>{t.w}</td>
            <td className={cn(td)}>{t.l}</td>
            <td className={cn(td, "hidden text-gray-300 sm:table-cell")}>{pct(t.w, t.l)}</td>
            <td className={cn(td, "text-gray-300")}>{gamesBack(rows[0], t)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export const StandingsSkeleton = ({ rows }: { rows: number }) => (
  <div>
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} className="my-2.5 h-7" />
    ))}
  </div>
);

/** Home page card: one conference at a time, top eight, link to the full page. */
const StandingsCard = () => {
  const [conference, setConference] = useState<Conference>("West");
  const { teams, isLoading, isError } = useStandings();

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[20px] font-bold">Standings</h2>
        <ConferenceToggle value={conference} onChange={setConference} />
      </div>
      {isLoading ? (
        <StandingsSkeleton rows={8} />
      ) : isError ? (
        <p className="text-red-300">Couldn't load standings.</p>
      ) : (
        <ConferenceTable teams={teams} conference={conference} limit={8} />
      )}
      <Link
        to="/standings"
        className="mt-auto self-start pt-4 text-[14px] font-semibold text-orange hover:text-orange-light"
      >
        Full standings →
      </Link>
    </>
  );
};

export default StandingsCard;
