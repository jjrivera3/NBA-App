/**
 * Loose key for matching a player's name between sources (ESPN, Tank01, the
 * 2K ratings API, URL slugs). Ignores case, accents, periods, apostrophes,
 * hyphens and suffixes, so "V.J. Edgecombe", "VJ Edgecombe", "vj-edgecombe"
 * and "Xavier Tillman Sr." / "Xavier Tillman" all match.
 */
export const ratingKey = (name: string | undefined | null): string =>
  (name ?? "")
    .normalize("NFD")
    .toLowerCase()
    .replace(/[̀-ͯ]/g, "") // accents
    .replace(/[.'’]/g, "") // periods, apostrophes
    .replace(/-/g, " ") // hyphens (URL slugs, double-barrelled names)
    .replace(/\b(jr|sr|ii|iii|iv)\b/g, "") // suffixes
    .split(/\s+/)
    .filter(Boolean)
    .join(" ");
