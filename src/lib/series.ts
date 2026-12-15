import type { Period, Trader } from "../types";

/**
 * Equity curve (index, starts at 100) for a trader and period.
 * Uses real data when the source supplies it; otherwise a deterministic
 * illustrative random walk, detrended to end exactly at the stated gain.
 */
export function equityCurve(t: Trader, period: Period, points: number): number[] {
  const real = t.curves?.[period];
  if (real && real.length > 1) return real;

  const g = t.gains[period] / 100;
  let seed = t.seed * 7919 + period;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  const vol = 0.01 + t.risk * 0.006;
  const noise = [0];
  for (let i = 1; i < points; i++) noise.push(noise[i - 1] + (rnd() - 0.5) * 2 * vol);
  const endNoise = noise[points - 1];
  const logGain = Math.log(1 + g);
  const out = noise.map((n, i) => {
    const f = i / (points - 1);
    return 100 * Math.exp(f * logGain + (n - f * endNoise));
  });
  out[0] = 100;
  out[points - 1] = 100 * (1 + g);
  return out;
}

/** Map a series into SVG polyline coordinates within w×h, with vertical padding. */
export function toPoints(s: number[], w: number, h: number, padRatio: number) {
  let min = Math.min(...s);
  let max = Math.max(...s);
  const pad = (max - min) * padRatio || 1;
  min -= pad;
  max += pad;
  const X = (i: number) => (i / (s.length - 1)) * w;
  const Y = (v: number) => h - ((v - min) / (max - min)) * h;
  return s.map((v, i) => [X(i), Y(v)] as const);
}
