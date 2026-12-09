import { cn } from "@/lib/utils";
import { espnHeadshot } from "../../utils/games";
import { panel } from "../ui/panel";
import { Side, topIn } from "./stats";

const CATS = [
  { col: "PTS", label: "Points" },
  { col: "REB", label: "Rebounds" },
  { col: "AST", label: "Assists" },
];

/** Points, rebounds and assists leaders for both teams. */
const GameLeaders = ({ away, home }: { away: Side; home: Side }) => (
  <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3 md:gap-4">
    {CATS.map(({ col, label }) => (
      <div key={col} className={cn(panel, "px-4 py-3")}>
        <p className="mb-2 text-[11px] font-bold tracking-[0.06em] text-gray-400 uppercase">{label}</p>
        <div className="grid grid-cols-2 gap-3">
          {[away, home].map((s) => {
            const top = topIn(s.players, col);
            if (!top) return <span key={s.abv} />;
            return (
              <div key={s.abv} className="flex min-w-0 items-center gap-2.5">
                <div className="h-[30px] w-10 flex-none overflow-hidden rounded-md border-b-2 bg-inset" style={{ borderBottomColor: s.color }}>
                  <img src={espnHeadshot(top.a.athlete.id)} alt="" className="size-full object-cover object-top" />
                </div>
                <div className="min-w-0">
                  <p className="text-[20px] leading-none font-light">{top.v}</p>
                  <p className="line-clamp-1 text-ellipsis text-[12px] text-gray-300">{top.a.athlete.shortName}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ))}
  </div>
);

export default GameLeaders;
