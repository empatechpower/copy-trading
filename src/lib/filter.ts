import { PLATFORMS } from "../data/platforms";
import type { Filters, SortKey, Trader } from "../types";

export const SORT_LABELS: Record<SortKey, string> = {
  gain: "Highest gain",
  dd: "Lowest drawdown",
  win: "Highest win rate",
  copiers: "Most copiers",
  min: "Lowest minimum copy",
  risk: "Lowest risk score",
};

export function filterTraders(traders: Trader[], f: Filters): Trader[] {
  const q = f.query.trim().toLowerCase();
  const gain = (t: Trader) => t.gains[f.period];
  const list = traders.filter((t) => {
    if (f.platform !== "all" && t.platform !== f.platform) return false;
    if (f.risk === "low" && t.risk > 3) return false;
    if (f.risk === "med" && (t.risk < 4 || t.risk > 6)) return false;
    if (f.risk === "high" && t.risk < 7) return false;
    if (q) {
      const hay = `${t.name} ${t.style} ${t.markets} ${PLATFORMS[t.platform].name}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  // Traders whose platform doesn't publish a figure always sort after those that do.
  const desc = (x: number | null, y: number | null) => (x == null ? (y == null ? 0 : 1) : y == null ? -1 : y - x);
  const asc = (x: number | null, y: number | null) => (x == null ? (y == null ? 0 : 1) : y == null ? -1 : x - y);
  const cmp: Record<SortKey, (a: Trader, b: Trader) => number> = {
    gain: (a, b) => gain(b) - gain(a),
    dd: (a, b) => b.maxDrawdown - a.maxDrawdown, // drawdowns are negative: closest to 0 first
    win: (a, b) => desc(a.winRate, b.winRate),
    copiers: (a, b) => desc(a.copiers, b.copiers),
    min: (a, b) => asc(a.minCopy, b.minCopy),
    risk: (a, b) => a.risk - b.risk || gain(b) - gain(a),
  };
  return [...list].sort(cmp[f.sort]);
}
