import { useState } from "react";

/** Which column a table is sorted by ("best" first, or "worst" first), or null for its natural order. */
export interface Sort<K extends string> {
  key: K | null;
  worst: boolean;
}

/**
 * A table's sort: clicking a column sorts best-first, clicking it again worst-first;
 * `reset()` goes back to the natural order (by season or date).
 */
export function useSort<K extends string>() {
  const [sort, setSort] = useState<Sort<K>>({ key: null, worst: false });
  return {
    sort,
    toggle: (key: K) => setSort((s) => (s.key === key ? { key, worst: !s.worst } : { key, worst: false })),
    set: (next: Sort<K>) => setSort(next),
    reset: () => setSort({ key: null, worst: false }),
  };
}

/**
 * Sorts rows by a number, best (highest) first or worst first, keeping rows with no
 * value (NaN) at the bottom either way. Stable, so ties keep their natural order.
 */
export function sortRows<T>(rows: T[], value: (row: T) => number, worst: boolean): T[] {
  return rows
    .map((row, i) => ({ row, i, v: value(row) }))
    .sort((a, b) => {
      const an = Number.isNaN(a.v), bn = Number.isNaN(b.v);
      if (an || bn) return an === bn ? a.i - b.i : an ? 1 : -1;
      return (worst ? a.v - b.v : b.v - a.v) || a.i - b.i;
    })
    .map((x) => x.row);
}
