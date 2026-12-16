import type { Trader } from "../types";

/* SAMPLE / DEMO DATA ONLY — fictional traders and illustrative figures. */
type Row = [number, string, Trader["platform"], string, string, number, number, number, number, number, number, number, number, number, string, number, number];
// id, name, platform, style, markets, g30, g90, g365, dd, win, copiers, min, risk, trades, hold, seed, hue
const ROWS: Row[] = [
  [1,  "SteadyCompounder",   "etoro",   "Dividend stocks & ETFs",    "US / EU equities", 4.2,  13.8, 41.6,  -8.4,  68, 18420, 200, 3,  142,  "6 weeks",  11,  160],
  [2,  "AlphaMomentumSG",    "bybit",   "BTC/ETH trend following",   "Crypto perps",     18.6, 52.4, 168.2, -24.7, 57, 9310,  100, 7,  486,  "2 days",   23,  38],
  [3,  "QuietQuant",         "okx",     "Market-neutral grid",       "Crypto spot",      3.1,  9.6,  34.9,  -5.2,  74, 6215,  50,  2,  1930, "9 hours",  37,  210],
  [4,  "BreakoutRider",      "bitget",  "Altcoin breakouts",         "Crypto futures",   26.4, 71.9, 212.5, -38.9, 49, 12040, 100, 9,  764,  "14 hours", 41,  265],
  [5,  "ValueHunterAsia",    "etoro",   "Undervalued Asia stocks",   "HK / SG equities", 2.8,  11.2, 38.3,  -11.6, 63, 4880,  200, 4,  96,   "3 months", 53,  150],
  [6,  "DeltaNeutralDesk",   "binance", "Funding-rate arbitrage",    "Crypto futures",   2.4,  7.8,  29.4,  -3.9,  81, 15260, 100, 2,  2210, "1 day",    67,  45],
  [7,  "SwingTraderKai",     "bybit",   "Swing trades, majors only", "BTC / ETH / SOL",  9.7,  28.5, 96.8,  -16.3, 59, 7745,  50,  5,  318,  "4 days",   71,  190],
  [8,  "MacroViewGlobal",    "etoro",   "Indices, gold & FX macro",  "Multi-asset",      5.5,  16.1, 52.7,  -13.8, 61, 21090, 500, 5,  204,  "2 weeks",  83,  120],
  [9,  "ScalpPrecision",     "okx",     "Intraday scalping",         "Crypto perps",     12.9, 34.2, 121.4, -19.5, 66, 5430,  100, 6,  3420, "38 min",   97,  320],
  [10, "PatientAccumulator", "binance", "Spot accumulation + DCA",   "Crypto spot",      6.3,  19.4, 74.1,  -21.2, 70, 8935,  50,  5,  167,  "5 weeks",  103, 25],
  [11, "HighBetaHero",       "bitget",  "Leveraged momentum",        "Crypto futures",   -8.6, 44.7, 188.9, -46.3, 44, 3980,  100, 10, 592,  "7 hours",  109, 0],
  [12, "BalancedPortfolioX", "etoro",   "60/40 stocks & bonds",      "Global ETFs",      1.9,  6.4,  22.8,  -6.1,  72, 11750, 200, 2,  58,   "4 months", 127, 175],
];

/* Fictional Axon-style MT5 accounts: Axon doesn't publish win rate, copiers,
   minimum copy or trade count, so those stay empty like the real feed. */
const AXON_SAMPLES: Trader[] = [
  {
    id: "sample:13", isSample: true, name: "GoldGridPilot", platform: "axon", style: "Gold EA · algo trading", markets: "XAUUSD",
    gains: { 30: 4.6, 90: 12.9, 365: 61.3 }, allTimeReturn: 88.4, maxDrawdown: -27.5,
    winRate: null, copiers: null, minCopy: null, trades: null, avgHold: null, risk: 6, riskDerived: true,
    account: { equity: 18240.5, currency: "USD", leverage: 500, server: "MT5_Server", registered: "2025-03-02", totalProfit: 8530.1 },
    seed: 131, hue: 48,
  },
  {
    id: "sample:14", isSample: true, name: "LondonOpenFX", platform: "axon", style: "Daily scalping · majors", markets: "EURUSD / GBPUSD",
    gains: { 30: 2.1, 90: 7.4, 365: 31.8 }, allTimeReturn: 54.2, maxDrawdown: -14.9,
    winRate: null, copiers: null, minCopy: null, trades: null, avgHold: null, risk: 3, riskDerived: true,
    account: { equity: 52310.0, currency: "USD", leverage: 500, server: "MT5_Server", registered: "2024-09-18", totalProfit: 18340.7 },
    seed: 137, hue: 220,
  },
];

/* Dummy moomoo traders, for layout only: moomoo copy trading is not confirmed. */
const MOOMOO_SAMPLES: Trader[] = [
  {
    id: "sample:15", isSample: true, name: "BlueChipBuilder", platform: "moomoo", style: "Large-cap US stocks", markets: "US equities",
    gains: { 30: 2.7, 90: 8.9, 365: 27.4 }, maxDrawdown: -9.8, winRate: 64, copiers: 3120, minCopy: 100, risk: 3, trades: 88, avgHold: "2 months", seed: 139, hue: 15,
  },
  {
    id: "sample:16", isSample: true, name: "SGDividendDesk", platform: "moomoo", style: "REITs & bank dividends", markets: "SG equities",
    gains: { 30: 1.4, 90: 4.8, 365: 15.6 }, maxDrawdown: -6.7, winRate: 69, copiers: 2465, minCopy: 100, risk: 2, trades: 41, avgHold: "5 months", seed: 149, hue: 340,
  },
  {
    id: "sample:17", isSample: true, name: "TechSwingLab", platform: "moomoo", style: "Tech & semiconductor swings", markets: "US equities / ETFs",
    gains: { 30: 7.9, 90: 21.3, 365: 58.2 }, maxDrawdown: -22.6, winRate: 55, copiers: 1890, minCopy: 100, risk: 6, trades: 236, avgHold: "9 days", seed: 151, hue: 285,
  },
];

export const SAMPLE_TRADERS: Trader[] = ROWS.map(
  ([id, name, platform, style, markets, g30, g90, g365, maxDrawdown, winRate, copiers, minCopy, risk, trades, avgHold, seed, hue]) => ({
    id: `sample:${id}`, isSample: true, name, platform, style, markets,
    gains: { 30: g30, 90: g90, 365: g365 },
    maxDrawdown, winRate, copiers, minCopy, risk, trades, avgHold, seed, hue,
  }) as Trader,
).concat(AXON_SAMPLES, MOOMOO_SAMPLES);
