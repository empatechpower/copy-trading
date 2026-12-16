import type { Period, Trader } from "../types";
import type { TraderSource } from "./source";

/**
 * Connector for Axon Markets' social-trading ratings (the widget at
 * socialratings.axonmarkets.com/widgets/ratings).
 *
 * The ratings API needs a bearer token. Get one, and permission to use the
 * data, from Axon Markets (partner / IB team) — do not lift one from their site.
 *
 * Field names below come from the models in Axon's widget client. Two things
 * could only be guessed without a real response, so both are handled:
 *  - a number may arrive plain (12.3) or wrapped ({ value: 12.3 }) — see num();
 *  - percentages may be fractions (7.2247 = 722.47%) or already percents —
 *    set `percentScale` once you've seen real data (default "ratio").
 */

export interface AxonConfig {
  /** Base URL the browser calls. In dev this is the Vite proxy ("/axon"), which adds the token server-side. */
  baseUrl: string;
  /** Rating widget id, e.g. "social_platform_ratings" */
  widgetId: string;
  /** "ratio": 0.0571 means 5.71%. "percent": 5.71 means 5.71%. */
  percentScale?: "ratio" | "percent";
  /** Page size per request */
  pageSize?: number;
  /** Stop after this many traders */
  maxTraders?: number;
  /** Server-side `$orderby`, e.g. "rank asc" */
  orderBy?: string;
  /** Only when calling Axon directly from a server. Never ship a token to the browser. */
  token?: string;
  fetch?: typeof fetch;
}

/* ---- Raw shapes (subset of Axon's models) ---- */

type MaybeWrapped = number | { value?: number | null } | null | undefined;

export interface AxonHistoryEntry {
  /** time point */
  tp?: string | number;
  /** cumulative return */
  rt?: MaybeWrapped;
  /** equity */
  ee?: MaybeWrapped;
  /** balance */
  eb?: MaybeWrapped;
  /** realised profit */
  rp?: MaybeWrapped;
}

export interface AxonRatingItem {
  widgetId?: string;
  accountId?: string | number;
  profileId?: string | number;
  rank?: number;
  accountName?: string;
  account?: {
    login?: string | number;
    currency?: string;
    leverage?: number;
    country?: string;
    countryCode?: string;
    registrationDate?: string;
    balance?: MaybeWrapped;
    equity?: MaybeWrapped;
  };
  additional?: { summary?: string; notes?: string };
  public?: { avatarPath?: string; alternativeName?: string };
  server?: { name?: string; summary?: string };
  totalProfit?: MaybeWrapped;
  maxDrawdown?: MaybeWrapped;
  returnAllTime?: MaybeWrapped;
  returnYear?: MaybeWrapped;
  returnQuarter?: MaybeWrapped;
  returnMonth?: MaybeWrapped;
  history?: { entries?: AxonHistoryEntry[] };
}

export interface AxonRatingPage {
  count?: number;
  items?: AxonRatingItem[];
}

/* ---- Mapping ---- */

export function num(v: MaybeWrapped): number | undefined {
  const n = v != null && typeof v === "object" ? v.value : v;
  return typeof n === "number" && Number.isFinite(n) ? n : undefined;
}

/** Hash a string to a stable non-negative integer (used for colours and chart seeds). */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Axon doesn't publish a risk score, so estimate one from max drawdown: every 5% of drawdown adds a point. */
export function riskFromDrawdown(ddPercent: number): number {
  return Math.min(10, Math.max(1, Math.ceil(Math.abs(ddPercent) / 5)));
}

const PERIODS: Period[] = [30, 90, 365];
const DAY = 86_400_000;

/**
 * Turn Axon's cumulative-return history into an index curve (first point = 100)
 * per period, rebased to the start of each window. Periods with fewer than
 * two points are left out, so the app falls back to its illustrative curve.
 */
export function curvesFromHistory(entries: AxonHistoryEntry[] | undefined, toPct: (x: number) => number, now = Date.now()) {
  const pts = (entries ?? [])
    .map((e) => ({ t: e.tp == null ? NaN : new Date(e.tp).getTime(), r: num(e.rt) }))
    .filter((p): p is { t: number; r: number } => Number.isFinite(p.t) && p.r != null)
    .sort((a, b) => a.t - b.t);
  const out: Partial<Record<Period, number[]>> = {};
  for (const period of PERIODS) {
    const win = pts.filter((p) => p.t >= now - period * DAY);
    if (win.length < 2) continue;
    const base = 1 + toPct(win[0].r) / 100;
    if (base <= 0) continue;
    out[period] = win.map((p) => (100 * (1 + toPct(p.r) / 100)) / base);
  }
  return out;
}

export function mapAxonItem(item: AxonRatingItem, percentScale: "ratio" | "percent" = "ratio", now = Date.now()): Trader | null {
  const key = String(item.accountId ?? item.profileId ?? item.account?.login ?? "");
  if (!key) return null;
  const toPct = (x: number) => (percentScale === "ratio" ? x * 100 : x);
  const pct = (v: MaybeWrapped) => {
    const n = num(v);
    return n == null ? undefined : toPct(n);
  };

  const dd = pct(item.maxDrawdown);
  if (dd == null) return null; // unknown risk must not show as 0% drawdown
  const maxDrawdown = -Math.abs(dd); // the app stores drawdown as a negative percent
  const allTime = pct(item.returnAllTime);
  const h = hash(key);
  const a = item.account;
  const curves = curvesFromHistory(item.history?.entries, toPct, now);

  // When Axon leaves out a period's return, take it from the history. The
  // all-time return only stands in for accounts younger than the period;
  // otherwise it would be a wrong figure under a "90D" label.
  const age = a?.registrationDate ? now - Date.parse(a.registrationDate) : NaN;
  const gainFor = (period: Period, v: MaybeWrapped) => {
    const curve = curves[period];
    return pct(v) ?? (curve ? curve[curve.length - 1] - 100 : age < period * DAY ? allTime : undefined);
  };
  const g30 = gainFor(30, item.returnMonth);
  const g90 = gainFor(90, item.returnQuarter);
  const g365 = gainFor(365, item.returnYear);
  if (g30 == null || g90 == null || g365 == null) return null;

  return {
    id: `axon:${key}`,
    name: item.public?.alternativeName || item.accountName || `Account ${a?.login ?? key}`,
    platform: "axon",
    style: item.additional?.summary?.trim() || "MT5 signal provider",
    markets: item.server?.name ?? "Forex & CFDs",
    gains: { 30: g30, 90: g90, 365: g365 },
    allTimeReturn: allTime,
    maxDrawdown,
    winRate: null,
    copiers: null,
    minCopy: null,
    trades: null,
    avgHold: null,
    risk: riskFromDrawdown(maxDrawdown),
    riskDerived: true,
    isSample: false,
    account: {
      equity: num(a?.equity),
      currency: a?.currency,
      leverage: a?.leverage,
      server: item.server?.name,
      registered: a?.registrationDate,
      countryCode: a?.countryCode,
      totalProfit: num(item.totalProfit),
    },
    curves,
    hue: h % 360,
    seed: h % 100_000,
  };
}

/* ---- Source ---- */

export function createAxonSource(cfg: AxonConfig): TraderSource {
  const pageSize = cfg.pageSize ?? 50;
  const max = cfg.maxTraders ?? 200;
  const doFetch = cfg.fetch ?? fetch.bind(globalThis);

  return {
    isSample: false,
    async listTraders() {
      const items: AxonRatingItem[] = [];
      for (let skip = 0; skip < max; skip += pageSize) {
        const qs = new URLSearchParams({ $top: String(Math.min(pageSize, max - skip)), $skip: String(skip), $count: "true" });
        if (cfg.orderBy) qs.set("$orderby", cfg.orderBy);
        const url = `${cfg.baseUrl.replace(/\/$/, "")}/api/rating/${encodeURIComponent(cfg.widgetId)}?${qs}`;
        const res = await doFetch(url, {
          headers: { Accept: "application/json", ...(cfg.token ? { Authorization: `Bearer ${cfg.token}` } : {}) },
        });
        if (!res.ok) throw new Error(`Axon ratings request failed: HTTP ${res.status}${res.status === 401 ? " (missing or invalid token)" : ""}`);
        const page = (await res.json()) as AxonRatingPage;
        const got = page.items ?? [];
        items.push(...got);
        if (got.length < pageSize || (page.count != null && items.length >= page.count)) break;
      }
      const now = Date.now();
      return items
        .map((it) => mapAxonItem(it, cfg.percentScale, now))
        .filter((t): t is Trader => t !== null);
    },
  };
}
