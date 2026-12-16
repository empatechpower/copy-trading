import { forwardRef } from "react";
import { PLATFORMS } from "../data/platforms";
import { fmtGain, fmtNum, orDash, periodLabel, riskWord } from "../lib/format";
import type { Period, Trader } from "../types";

export const MAX_COMPARE = 3;

export const ComparePanel = forwardRef<HTMLDivElement, {
  traders: Trader[]; period: Period; onView: (t: Trader) => void; onRemove: (id: string) => void; onClear: () => void;
}>(function ComparePanel({ traders, period, onView, onRemove, onClear }, ref) {
  return (
    <div ref={ref} className={"compare" + (traders.length ? " show" : "")} aria-live="polite">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12 }}>
        <div><h3>Side-by-side compare</h3><div className="sub">{traders.some((t) => !t.isSample) ? "" : "Sample figures · "}gain period follows the filter above.</div></div>
        <button className="cmp-clear" type="button" onClick={onClear}>Clear all</button>
      </div>
      <div className="cmp-grid">
        {traders.map((t) => {
          const p = PLATFORMS[t.platform];
          const g = t.gains[period];
          return (
            <div className="cmp-card" key={t.id}>
              <div className="tname">{t.name}</div>
              <div style={{ color: "var(--muted)", fontSize: 12.5, marginTop: 2 }}>
                <span className="pdot" style={{ background: p.color }} /> {p.name} · {t.style}
              </div>
              <dl>
                <dt>Gain ({periodLabel(period)})</dt><dd style={{ color: g >= 0 ? "var(--mint)" : "var(--red)" }}>{fmtGain(g)}</dd>
                <dt>Max drawdown</dt><dd style={{ color: "var(--amber)" }}>{t.maxDrawdown.toFixed(1)}%</dd>
                <dt>Win rate</dt><dd>{orDash(t.winRate, (v) => `${v}%`)}</dd>
                <dt>Copiers</dt><dd>{orDash(t.copiers, fmtNum)}</dd>
                <dt>Minimum copy</dt><dd>{orDash(t.minCopy, (v) => `$${v}`)}</dd>
                <dt>Risk score{t.riskDerived ? "*" : ""}</dt><dd>{t.risk}/10 ({riskWord(t.risk)})</dd>
              </dl>
              <button type="button" className="btn btn-primary" style={{ marginTop: 14 }} onClick={(e) => { (e.currentTarget as HTMLElement).focus(); onView(t); }}>View trader</button>
              <button type="button" className="cmp-remove" aria-label={`Remove ${t.name} from compare`} onClick={() => onRemove(t.id)}>✕ Remove from compare</button>
            </div>
          );
        })}
      </div>
    </div>
  );
});

export function CompareBar({ count, onView, onClear }: { count: number; onView: () => void; onClear: () => void }) {
  return (
    <div className={"compare-bar" + (count ? " show" : "")} aria-live="polite">
      <span className="cb-count"><span>{count}</span> in compare</span>
      <button type="button" className="cb-view" onClick={onView}>View compare ↓</button>
      <button type="button" className="cb-clear" onClick={onClear}>Clear</button>
    </div>
  );
}
