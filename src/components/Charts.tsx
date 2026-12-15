import type { Period, Trader } from "../types";
import { equityCurve, toPoints } from "../lib/series";

const colorFor = (gain: number) => (gain >= 0 ? "#2ee6a8" : "#ff6b7a");
const join = (pts: ReadonlyArray<readonly [number, number]>) =>
  pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

export function Sparkline({ trader, period, w = 72, h = 26 }: { trader: Trader; period: Period; w?: number; h?: number }) {
  const pts = toPoints(equityCurve(trader, period, 28), w, h, 0.12);
  return (
    <svg className="spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <polyline points={join(pts)} fill="none" stroke={colorFor(trader.gains[period])} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function BigChart({ trader, period }: { trader: Trader; period: Period }) {
  const w = 680, h = 220;
  const pts = toPoints(equityCurve(trader, period, 60), w, h, 0.15);
  const line = join(pts);
  const col = colorFor(trader.gains[period]);
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label={`Illustrative sample performance chart for ${trader.name}`}>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={0} y1={h * f} x2={w} y2={h * f} stroke="#1c2b42" strokeWidth={1} />
      ))}
      <polygon points={`0,${h} ${line} ${w},${h}`} fill={col} opacity={0.1} />
      <polyline points={line} fill="none" stroke={col} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r={4.5} fill={col} />
    </svg>
  );
}
