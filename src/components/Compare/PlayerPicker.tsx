import { useMemo, useState } from "react";
import Player from "../../entities/Player";
import { normalizeName } from "../../utils/normalizeName";
import { headshot, playerAvatar } from "../../utils/players";
import { fromTank01Abv } from "../../utils/teams";
import { cn } from "@/lib/utils";
import { Img } from "../ui/img";

// Chakra's search icon, so the field looks as it did.
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" className="inline-block size-4 shrink-0 align-middle leading-none text-gray-500" aria-hidden>
    <path
      fill="currentColor"
      d="M23.384,21.619,16.855,15.09a9.284,9.284,0,1,0-1.768,1.768l6.529,6.529a1.266,1.266,0,0,0,1.768,0A1.251,1.251,0,0,0,23.384,21.619ZM2.75,9.5a6.75,6.75,0,1,1,6.75,6.75A6.758,6.758,0,0,1,2.75,9.5Z"
    />
  </svg>
);

interface Props {
  players: Player[];
  onPick: (player: Player) => void;
  autoFocus?: boolean;
  placeholder?: string;
}

/** Search box with a dropdown of matching players (arrow keys + Enter work). */
const PlayerPicker = ({ players, onPick, autoFocus, placeholder = "Search a player…" }: Props) => {
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);

  const matches = useMemo(() => {
    const q = normalizeName(text.trim());
    if (!q) return [];
    return players.filter((p) => normalizeName(p.longName || p.espnName || "").includes(q)).slice(0, 8);
  }, [players, text]);

  const pick = (p: Player) => {
    setText("");
    onPick(p);
  };

  return (
    <div className="relative w-full">
      <div className="relative isolate flex w-full">
        <div className="pointer-events-none absolute top-0 left-0 z-[2] flex size-10 items-center justify-center">
          <SearchIcon />
        </div>
        <input
          value={text}
          autoFocus={autoFocus}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") setActive((i) => Math.min(i + 1, matches.length - 1));
            else if (e.key === "ArrowUp") setActive((i) => Math.max(i - 1, 0));
            else if (e.key === "Enter" && matches[active]) pick(matches[active]);
          }}
          placeholder={placeholder}
          aria-label="Search players"
          className="relative h-10 w-full min-w-0 appearance-none rounded-[10px] border border-line-strong bg-inset ps-10 pe-4 text-[16px] transition-colors outline-none hover:border-[#4a4b52] focus-visible:border-orange focus-visible:shadow-[0_0_0_1px_var(--color-orange)]"
        />
      </div>
      {matches.length > 0 && (
        <div
          role="listbox"
          className="absolute top-[calc(100%+6px)] right-0 left-0 z-[1000] rounded-[10px] border border-line-strong bg-menu py-1 shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
        >
          {matches.map((p, i) => (
            <div
              key={p.playerID}
              role="option"
              aria-selected={i === active}
              className={cn("flex cursor-pointer items-center gap-3 px-3 py-2", i === active ? "bg-raised-2" : "bg-transparent")}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault(); // keep focus so the click lands
                pick(p);
              }}
            >
              <div className="h-[27px] w-9 flex-none overflow-hidden rounded-md bg-line">
                <Img src={headshot(p)} fallback={playerAvatar} className="size-full object-cover object-top" />
              </div>
              <p className="line-clamp-1 flex-1 text-[14px] font-semibold text-ellipsis">{p.espnName || p.longName}</p>
              <p className="text-[12px] text-gray-400">{fromTank01Abv(p.team)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PlayerPicker;
