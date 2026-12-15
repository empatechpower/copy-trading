export type PlatformId = "etoro" | "bybit" | "okx" | "bitget" | "binance" | "axon" | "moomoo";

export interface Platform {
  id: PlatformId;
  name: string;
  color: string;
  letter: string;
  meta: string;
  /** false = sign-up / learn only; no copy-trading leaderboard shown */
  copyTrading: boolean;
  /** Approved affiliate URL. Null until a real one is signed off. */
  affiliateUrl: string | null;
}

export interface Trader {
  /** Unique across all sources, e.g. "sample:3" or "axon:12345" */
  id: string;
  name: string;
  platform: PlatformId;
  style: string;
  markets: string;
  /** Gain in percent for each period */
  gains: Record<Period, number>;
  /** Max drawdown in percent (negative number) */
  maxDrawdown: number;
  /** null = the platform doesn't publish this figure */
  winRate: number | null;
  copiers: number | null;
  minCopy: number | null;
  /** 1 (lowest) – 10 (highest) */
  risk: number;
  /** Illustrative data, not a real trader. Drives the "sample" labels. */
  isSample?: boolean;
  /** True when risk was calculated by us (from drawdown), not supplied by the platform */
  riskDerived?: boolean;
  trades: number | null;
  avgHold: string | null;
  /** Return since the account started, in percent */
  allTimeReturn?: number;
  /** Extra account facts some platforms publish (e.g. MT5 brokers) */
  account?: TraderAccount;
  /** Equity curve per period (index values, first = 100). Optional: sample data generates one. */
  curves?: Partial<Record<Period, number[]>>;
  /** Only used to colour the avatar */
  hue: number;
  /** Only used by the sample curve generator */
  seed: number;
}

export type Period = 30 | 90 | 365;
export type RiskBand = "all" | "low" | "med" | "high";
export type SortKey = "gain" | "dd" | "win" | "copiers" | "min" | "risk";

export interface Filters {
  platform: PlatformId | "all";
  period: Period;
  risk: RiskBand;
  sort: SortKey;
  query: string;
}

export interface TraderAccount {
  equity?: number;
  currency?: string;
  leverage?: number;
  server?: string;
  registered?: string;
  countryCode?: string;
  totalProfit?: number;
}
