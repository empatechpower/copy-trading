import { PLATFORMS, PLATFORM_IDS } from "../data/platforms";
import { SORT_LABELS } from "../lib/filter";
import type { Filters, Period, RiskBand, SortKey } from "../types";

const PERIODS: [Period, string][] = [[30, "30D"], [90, "90D"], [365, "1Y"]];

export function FiltersBar({ filters, set, listDisabled }: {
  filters: Filters;
  set: (patch: Partial<Filters>) => void;
  /** True when the chosen platform has no leaderboard, so list filters do nothing. */
  listDisabled: boolean;
}) {
  const chips: [Filters["platform"], string][] = [["all", "All platforms"], ...PLATFORM_IDS.map((id) => [id, PLATFORMS[id].name] as [Filters["platform"], string])];
  return (
    <div className={"filters" + (listDisabled ? " disabled" : "")}>
      <div className="frow">
        <div className="chips" role="group" aria-label="Filter by platform">
          {chips.map(([id, label]) => (
            <button key={id} type="button" className={"chip" + (filters.platform === id ? " active" : "")} aria-pressed={filters.platform === id} onClick={() => set({ platform: id })}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="frow">
        <span className="flabel">Gain period</span>
        <div className="seg" role="group" aria-label="Gain period">
          {PERIODS.map(([p, label]) => (
            <button key={p} type="button" className={filters.period === p ? "active" : ""} aria-pressed={filters.period === p} disabled={listDisabled} onClick={() => set({ period: p })}>
              {label}
            </button>
          ))}
        </div>
        <div className="search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#93a6bd" strokeWidth="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input type="search" placeholder="Search trader, style or market…" aria-label="Search traders" value={filters.query} disabled={listDisabled} onChange={(e) => set({ query: e.target.value })} />
        </div>
      </div>
      <div className="frow">
        <span className="flabel">Risk</span>
        <select aria-label="Filter by risk level" value={filters.risk} disabled={listDisabled} onChange={(e) => set({ risk: e.target.value as RiskBand })}>
          <option value="all">All risk levels</option>
          <option value="low">Low (score 1–3)</option>
          <option value="med">Medium (score 4–6)</option>
          <option value="high">High (score 7–10)</option>
        </select>
        <span className="flabel">Sort by</span>
        <select aria-label="Sort traders" value={filters.sort} disabled={listDisabled} onChange={(e) => set({ sort: e.target.value as SortKey })}>
          {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => <option key={k} value={k}>{SORT_LABELS[k]}</option>)}
        </select>
      </div>
    </div>
  );
}
