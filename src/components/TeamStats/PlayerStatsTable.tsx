import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Player from "../../entities/Player";
import Stats from "../../entities/Stats";
import { parseInjury } from "../../utils/injury";
import { headshot, playerAvatar, playerPath } from "../../utils/players";
import { cn } from "@/lib/utils";
import { Img } from "../ui/img";
import { panel } from "../ui/panel";
import { seasonLabel } from "../../utils/season";
import { canLead, columnBests, display, gp, teamRow, value, View, VIEWS } from "./teamStats";


// "Brandin Podziemski" → "B. Podziemski" for the narrow phone name column.
const shortName = (name = "") => {
  const [first, ...rest] = name.split(" ");
  return rest.length ? `${first[0]}. ${rest.join(" ")}` : name;
};

const cellPx = "px-1.5 md:px-2";
// The player column stays put while the numbers scroll sideways on phones.
const sticky = "sticky left-0 z-[1] bg-card pr-2 pl-3 shadow-[6px_0_6px_-6px_rgba(0,0,0,0.6)] md:pl-2 md:shadow-none";

/** Every player's numbers in three views, sortable by any column, with column leaders in orange. */
const PlayerStatsTable = ({ players, games, ppg }: { players: Player[]; games: number; ppg?: string }) => {
  const [view, setView] = useState<View>("avg");
  const [sort, setSort] = useState<keyof Stats>("pts");
  const { columns } = VIEWS[view];
  const sortCol = columns.find((c) => c.key === sort) ?? columns[0];

  const played = useMemo(() => players.filter((p) => gp(p) > 0), [players]);
  const yetToPlay = players.filter((p) => gp(p) === 0);
  const rows = useMemo(
    () => [...played].sort((a, b) => (sortCol.low ? value(a, sortCol) - value(b, sortCol) : value(b, sortCol) - value(a, sortCol))),
    [played, sortCol]
  );
  const bests = useMemo(() => columnBests(played, columns), [played, columns]);
  const totals = teamRow(played, view, games, ppg);

  const pickView = (v: View) => {
    setView(v);
    setSort(VIEWS[v].defaultSort);
  };

  return (
    <section className={cn(panel, "px-0 pt-3 pb-1 md:px-[22px] md:pt-[18px]")}>
      <div className="mb-2 flex flex-col items-stretch justify-between gap-2.5 px-3 md:flex-row md:items-center md:gap-4 md:px-0">
        <h2 className="text-[16px] font-bold md:text-[20px]">
          Player stats{" "}
          <span className="text-[12px] font-medium text-gray-400 md:text-[15px]">
            · {seasonLabel()}
            <span className="hidden md:inline"> regular season</span>
          </span>
        </h2>
        <div className="flex items-center rounded-full bg-inset p-[3px]" role="group" aria-label="Stat view">
          {(Object.keys(VIEWS) as View[]).map((v) => (
            <button
              type="button"
              key={v}
              onClick={() => pickView(v)}
              aria-pressed={view === v}
              className={cn(
                "flex-1 rounded-full px-4 py-1.5 text-[13px] font-semibold md:flex-none",
                view === v ? "bg-orange text-[#111]" : "text-gray-300 hover:text-white",
              )}
            >
              {VIEWS[v].label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-max border-separate border-spacing-0 md:min-w-[900px]">
          <thead>
            <tr>
              <th
                className={cn(
                  sticky,
                  "z-[2] border-b border-line py-2.5 text-left text-[11px] font-bold tracking-[0.06em] text-gray-400 uppercase md:text-[12px]",
                )}
              >
                Player
              </th>
              {columns.map((col) => {
                const active = col.key === sortCol.key;
                return (
                  <th
                    key={col.key}
                    className={cn(cellPx, "border-b border-line py-2.5 text-right")}
                    aria-sort={active ? (col.low ? "ascending" : "descending") : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => setSort(col.key)}
                      className={cn(
                        "border-b-2 pb-[3px] text-[11px] font-bold tracking-[0.04em] whitespace-nowrap hover:text-white md:text-[12px]",
                        active ? "border-orange text-white" : "border-transparent text-gray-400",
                      )}
                    >
                      {col.label}
                      {active ? (col.low ? " ▲" : " ▼") : ""}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {rows.map((p, i) => (
              <tr key={p.playerID} className="hover:*:bg-[#2c2d33]">
                <td className={cn(sticky, "max-w-32 py-[7px] md:max-w-none md:py-2", i && "border-t border-[#303137]")}>
                  <Link to={playerPath(p)} className="flex min-w-0 items-center gap-3 hover:text-orange">
                    <div className="hidden h-8 w-11 flex-none overflow-hidden rounded-md bg-inset md:block">
                      <Img src={headshot(p)} fallback={playerAvatar} className="size-full object-cover object-top" />
                    </div>
                    <p className="overflow-hidden text-[13px] font-semibold text-ellipsis whitespace-nowrap md:text-[15px]">
                      <span className="hidden md:inline">{p.espnName}</span>
                      <span className="inline md:hidden">{shortName(p.espnName)}</span>
                    </p>
                    <p className="hidden text-[12px] text-gray-400 md:block">{p.pos}</p>
                  </Link>
                </td>
                {columns.map((col, j) => {
                  const v = value(p, col);
                  const top = bests[j] !== null && v === bests[j] && canLead(p, col);
                  const sorted = col.key === sortCol.key;
                  return (
                    <td
                      key={col.key}
                      className={cn(
                        cellPx,
                        "py-[7px] text-right text-[13px] tabular-nums md:py-2 md:text-[15px]",
                        i && "border-t border-[#303137]",
                        top || sorted ? "font-bold" : "font-normal",
                        top ? "text-orange" : sorted ? "text-white" : "text-gray-200",
                        sorted && "bg-white/4",
                      )}
                    >
                      {display(p, col)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr className="text-[13px] font-bold md:text-[15px]">
              <td className={cn(sticky, "border-t border-line py-3")}>Team</td>
              {totals.map((t, j) => (
                <td key={j} className={cn(cellPx, "border-t border-line py-3 text-right tabular-nums")}>
                  {t}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>

      {yetToPlay.length > 0 && (
        <p className="mx-3 mt-1.5 mb-2.5 text-[12px] text-gray-400 md:mx-2 md:text-[13px]">
          <strong className="text-gray-300">Yet to play:</strong>{" "}
          {yetToPlay
            .map((p) => {
              const inj = parseInjury(p.injury);
              return inj ? `${p.espnName} (${inj.label.toLowerCase()})` : p.espnName;
            })
            .join(" · ")}
        </p>
      )}
    </section>
  );
};

export default PlayerStatsTable;
