import { Fragment } from "react";
import { cn } from "@/lib/utils";
import { BoxScoreGameInfo } from "../../entities/BoxScoreTypes";
import { forWhiteText } from "../../utils/color";
import { gamePhase } from "../../utils/games";
import { teamLogo } from "../../utils/teamLogo";
import { Side } from "./stats";

const PERIOD = (i: number) => (i < 4 ? String(i + 1) : `OT${i > 4 ? i - 3 : ""}`);

/** Scores, records and status over two team-color gradients. */
const GameHeader = ({ away, home, game }: { away: Side; home: Side; game?: BoxScoreGameInfo }) => {
  const phase = game ? gamePhase(game.status) : "final";
  const final = phase === "final";
  const status = final ? "Final" : game?.status.shortDetail ?? "";
  const periods = Math.max(away.linescores.length, home.linescores.length);
  const lost = (s: Side, o: Side) => final && s.score < o.score;

  const team = (s: Side, o: Side, right?: boolean) => (
    <div className={cn("flex min-w-0 items-center gap-2.5 md:gap-5", right && "md:flex-row-reverse")}>
      <img src={teamLogo(s.abv, 160)} alt="" className="size-11 flex-none md:size-[84px]" />
      <div className={cn("min-w-0", right && "md:text-right")}>
        <p className="line-clamp-1 text-ellipsis text-[15px] leading-[1.15] font-bold md:text-[24px]">{s.name}</p>
        <p className="text-[12px] text-white/80 md:text-[14px]">
          {s.record}
          {s.record ? " · " : ""}
          {s.homeAway === "home" ? "Home" : "Away"}
        </p>
      </div>
      <p
        className={cn(
          "ml-auto px-1 text-[30px] leading-none md:px-3 md:text-[52px]",
          right && "md:mr-auto md:ml-0",
          lost(s, o) ? "font-medium text-gray-400" : "font-extrabold text-white",
        )}
      >
        {s.score}
      </p>
    </div>
  );

  return (
    <section
      className="overflow-hidden rounded-[14px] border border-[#2c2d33]"
      style={{
        background: `linear-gradient(90deg, ${forWhiteText(away.color)}b3 0%, #1b1c20 38%, #1b1c20 62%, ${forWhiteText(home.color)}b3 100%)`,
      }}
    >
      <div className="grid grid-cols-1 items-center gap-3 px-4 py-4 md:grid-cols-[1fr_auto_1fr] md:gap-6 md:px-8 md:py-7">
        {team(away, home)}
        <div className="-order-1 flex flex-col items-center gap-2 md:order-none">
          <div className="flex items-center gap-2">
            {phase === "live" && <span className="size-[7px] rounded-full bg-red-300" />}
            <p
              className={cn(
                "text-[13px] font-bold tracking-[0.06em] uppercase",
                phase === "live" ? "text-red-300" : final ? "text-white" : "text-orange",
              )}
            >
              {status}
            </p>
          </div>
          {periods > 0 && (
            <div
              className="hidden gap-y-0.5 text-center text-[12px] text-gray-300 md:grid"
              style={{ gridTemplateColumns: `40px repeat(${periods}, 28px)` }}
            >
              <span />
              {Array.from({ length: periods }, (_, i) => (
                <p key={i} className="font-semibold text-gray-500">
                  {PERIOD(i)}
                </p>
              ))}
              {[away, home].map((s) => (
                <Fragment key={s.abv}>
                  <p className="text-left font-semibold text-white">{s.abv}</p>
                  {Array.from({ length: periods }, (_, i) => (
                    <p key={i}>{s.linescores[i] ?? ""}</p>
                  ))}
                </Fragment>
              ))}
            </div>
          )}
        </div>
        {team(home, away, true)}
      </div>
    </section>
  );
};

export default GameHeader;
