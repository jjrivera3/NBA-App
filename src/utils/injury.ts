interface RawInjury {
  designation?: string;
  description?: string;
  injReturnDate?: string;
}

export interface Injury {
  status: "out" | "dtd";
  label: string; // "OUT" or "DTD"
  note: string; // "Knee · est. return Jan 2"
}

const returnFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

/** tank01's injury object → a short status and note, or null if healthy. */
export const parseInjury = (raw: unknown): Injury | null => {
  const inj = raw as RawInjury | undefined;
  const designation = inj?.designation?.toLowerCase() ?? "";
  if (!designation) return null;
  const status = designation === "out" ? "out" : "dtd";

  // "Dec 7: Payton (knee) has been ruled out…" → "Knee"
  const part = inj?.description?.match(/\(([^)]+)\)/)?.[1];
  const d = inj?.injReturnDate;
  const ret =
    d && /^\d{8}$/.test(d)
      ? returnFmt.format(new Date(Number(d.slice(0, 4)), Number(d.slice(4, 6)) - 1, Number(d.slice(6, 8))))
      : "";
  const note = [part ? part[0].toUpperCase() + part.slice(1) : "", ret ? `est. return ${ret}` : ""]
    .filter(Boolean)
    .join(" · ");

  return { status, label: status === "out" ? "OUT" : "DTD", note: note || inj?.designation || "" };
};

/** Players with an injury designation, paired with their parsed injury. */
export const injuredPlayers = <P extends { injury?: unknown }>(players: P[]) =>
  players.flatMap((player) => {
    const injury = parseInjury(player.injury);
    return injury ? [{ player, injury }] : [];
  });
