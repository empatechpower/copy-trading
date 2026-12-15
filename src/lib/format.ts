import type { Period } from "../types";

export const fmtGain = (v: number) => (v > 0 ? "+" : "") + v.toFixed(1) + "%";
export const fmtNum = (n: number) => n.toLocaleString("en-SG");
export const periodLabel = (p: Period) => (p === 30 ? "30D" : p === 365 ? "1Y" : "90D");
export const riskColor = (r: number) => (r <= 3 ? "var(--mint)" : r <= 6 ? "var(--amber)" : "var(--red)");
export const riskWord = (r: number) => (r <= 3 ? "Low" : r <= 6 ? "Medium" : "High");
/** Format a value the platform may not publish; missing values show as an em dash. */
export const orDash = <T,>(v: T | null | undefined, fmt: (v: T) => string = String) => (v == null ? "—" : fmt(v));
export const fmtMoney = (n: number, currency = "USD") =>
  (currency === "USD" ? "$" : currency + " ") + n.toLocaleString("en-SG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const initials = (name: string) => name.slice(0, 2).toUpperCase();
