// Pure helpers for the Axon agent (no browser), so they can be unit-tested.

const num = (v) => {
  const n = v != null && typeof v === "object" ? v.value : v;
  return typeof n === "number" && Number.isFinite(n) ? n : null;
};

/** Keep only what the site shows. Logins, groups, margins and notes are dropped. */
export function pickItem(it) {
  const a = it.account ?? {};
  return {
    accountId: it.accountId ?? it.profileId,
    rank: it.rank,
    accountName: it.accountName,
    public: it.public?.alternativeName ? { alternativeName: it.public.alternativeName } : undefined,
    additional: it.additional?.summary ? { summary: it.additional.summary } : undefined,
    account: {
      currency: a.currency, leverage: a.leverage, countryCode: a.countryCode,
      registrationDate: a.registrationDate, equity: num(a.equity),
    },
    server: it.server?.name ? { name: it.server.name } : undefined,
    totalProfit: num(it.totalProfit),
    maxDrawdown: num(it.maxDrawdown),
    returnAllTime: num(it.returnAllTime),
    returnYear: num(it.returnYear),
    returnQuarter: num(it.returnQuarter),
    returnMonth: num(it.returnMonth),
    history: { entries: (it.history?.entries ?? []).map((e) => ({ tp: e.tp, rt: num(e.rt) })) },
  };
}

/**
 * Work out whether the data holds 7.2247 or 722.47 for "722.47%" by looking
 * for each reading among the percentages printed on the page itself.
 * Returns null when the page doesn't settle it.
 */
export function detectPercentScale(items, pageText) {
  const shown = new Set(
    [...pageText.matchAll(/([-−]?[\d,]+(?:\.\d+)?)\s*%/g)].map((m) =>
      Math.abs(Number(m[1].replace(/,/g, "").replace("−", "-"))).toFixed(2)),
  );
  let ratio = 0, percent = 0;
  for (const it of items) {
    for (const key of ["maxDrawdown", "returnAllTime", "returnMonth"]) {
      const v = num(it[key]);
      if (!v) continue; // 0 reads the same either way
      if (shown.has(Math.abs(v * 100).toFixed(2))) ratio++;
      if (shown.has(Math.abs(v).toFixed(2))) percent++;
    }
  }
  if (ratio >= 3 && ratio > percent * 2) return "ratio";
  if (percent >= 3 && percent > ratio * 2) return "percent";
  return null;
}

const RATING_LIST = /^\/api\/rating\/[^/]+$/;

/** Trader lists found in a HAR file (Chrome DevTools > Network > Export HAR). */
export function itemsFromHar(har) {
  const items = new Map();
  let total = null, seen = 0;
  const failures = [];
  for (const { request, response } of har?.log?.entries ?? []) {
    let url;
    try { url = new URL(request.url); } catch { continue; }
    if (url.hostname !== "socialratings.axonmarkets.com" || !url.pathname.startsWith("/api/")) continue;
    const c = response.content ?? {};
    const text = c.encoding === "base64" ? Buffer.from(c.text ?? "", "base64").toString("utf8") : c.text ?? "";
    if (response.status >= 400) { failures.push(`HTTP ${response.status} ${text.slice(0, 160)}`); continue; }
    if (!RATING_LIST.test(url.pathname)) continue;
    seen++;
    let body;
    try { body = JSON.parse(text); } catch { continue; }
    if (!Array.isArray(body?.items)) continue;
    if (typeof body.count === "number") total = body.count;
    for (const it of body.items) {
      const p = pickItem(it);
      if (p.accountId != null) items.set(String(p.accountId), p);
    }
  }
  return { items: [...items.values()], total, seen, failures };
}

/**
 * Percentage scale without the page text: a drawdown can't exceed 100%, so any
 * value above 1 means percents, and a whole list at or below 1 means fractions.
 */
export function scaleFromDrawdowns(items) {
  const dd = items.map((i) => Math.abs(num(i.maxDrawdown) ?? 0)).filter((v) => v > 0);
  if (dd.some((v) => v > 1)) return "percent";
  return dd.length >= 3 ? "ratio" : null;
}
