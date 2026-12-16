import { describe, expect, it, vi } from "vitest";
import { createAxonSource, curvesFromHistory, mapAxonItem, num, riskFromDrawdown, type AxonRatingItem } from "./axon";
import { combineSources, sampleSource } from "./source";

const NOW = Date.parse("2026-12-15T00:00:00Z");
const daysAgo = (d: number) => new Date(NOW - d * 86_400_000).toISOString();

// Shaped like Axon's rating item model; values mirror the "Gold EA" card (ratio scale).
const item: AxonRatingItem = {
  accountId: 900123,
  rank: 4,
  accountName: "Gold EA",
  account: { login: 900123, currency: "USD", leverage: 500, countryCode: "AU", registrationDate: "2026-06-04T00:00:00Z", equity: { value: 258.43 } },
  additional: { summary: "Gold EA is Algo trading." },
  server: { name: "MT5_Server" },
  totalProfit: 69.55,
  maxDrawdown: { value: 0.5287 },
  returnAllTime: 0.8036,
  returnMonth: 0.4631,
  returnQuarter: 0.512,
  returnYear: null,
  history: {
    entries: [
      { tp: daysAgo(200), rt: 0 },
      { tp: daysAgo(80), rt: 0.2 },
      { tp: daysAgo(20), rt: { value: 0.3 } },
      { tp: daysAgo(1), rt: 0.8036 },
    ],
  },
};

describe("Axon mapping", () => {
  it("reads plain and { value } wrapped numbers", () => {
    expect(num(3)).toBe(3);
    expect(num({ value: 3 })).toBe(3);
    expect(num(null)).toBeUndefined();
    expect(num({ value: null })).toBeUndefined();
  });

  it("maps a rating item to a trader", () => {
    const t = mapAxonItem(item, "ratio", NOW)!;
    expect(t.id).toBe("axon:900123");
    expect(t.name).toBe("Gold EA");
    expect(t.platform).toBe("axon");
    expect(t.style).toBe("Gold EA is Algo trading.");
    expect(t.isSample).toBe(false);
    expect(t.maxDrawdown).toBeCloseTo(-52.87);
    expect(t.gains[30]).toBeCloseTo(46.31);
    expect(t.gains[90]).toBeCloseTo(51.2);
    expect(t.gains[365]).toBeCloseTo(80.36); // no 1Y figure → falls back to all-time
    expect(t.allTimeReturn).toBeCloseTo(80.36);
    expect(t.risk).toBe(10);
    expect(t.riskDerived).toBe(true);
    expect(t.winRate).toBeNull();
    expect(t.account).toMatchObject({ equity: 258.43, leverage: 500, server: "MT5_Server", totalProfit: 69.55, currency: "USD" });
  });

  it("honours percentScale = percent", () => {
    const t = mapAxonItem({ ...item, maxDrawdown: 52.87, returnMonth: 46.31 }, "percent", NOW)!;
    expect(t.maxDrawdown).toBeCloseTo(-52.87);
    expect(t.gains[30]).toBeCloseTo(46.31);
  });

  it("prefers the public alternative name and skips items without an id", () => {
    expect(mapAxonItem({ ...item, public: { alternativeName: "GoldBot" } }, "ratio", NOW)!.name).toBe("GoldBot");
    expect(mapAxonItem({ accountName: "x" }, "ratio", NOW)).toBeNull();
  });

  it("never shows an unknown drawdown or an all-time return under the wrong period", () => {
    expect(mapAxonItem({ ...item, maxDrawdown: null }, "ratio", NOW)).toBeNull();
    expect(mapAxonItem({ ...item, returnQuarter: null }, "ratio", NOW)!.gains[90]).toBeCloseTo(50.3); // from history: 1.8036 / 1.2
    expect(mapAxonItem({ ...item, returnQuarter: null, history: undefined }, "ratio", NOW)).toBeNull(); // account is older than 90 days
  });

  it("estimates risk from drawdown", () => {
    expect(riskFromDrawdown(-3.9)).toBe(1);
    expect(riskFromDrawdown(-35.47)).toBe(8);
    expect(riskFromDrawdown(-82.14)).toBe(10);
  });

  it("builds per-period curves rebased to 100 at the window start", () => {
    const c = curvesFromHistory(item.history!.entries, (x) => x * 100, NOW);
    expect(c[365]).toHaveLength(4);
    expect(c[365]![0]).toBe(100);
    expect(c[365]![3]).toBeCloseTo(180.36);
    expect(c[90]![0]).toBe(100);
    expect(c[90]![2]).toBeCloseTo((180.36 / 120) * 100);
    expect(c[30]).toEqual([100, (180.36 / 130) * 100]);
  });
});

describe("Axon source", () => {
  const json = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status }));

  it("pages through results with OData params", async () => {
    const page = (n: number, from: number) => Array.from({ length: n }, (_, i) => ({ ...item, accountId: from + i }));
    const fetch = vi.fn()
      .mockImplementationOnce(() => json({ count: 3, items: page(2, 1) }))
      .mockImplementationOnce(() => json({ count: 3, items: page(1, 3) }));
    const src = createAxonSource({ baseUrl: "/axon/", widgetId: "social_platform_ratings", pageSize: 2, orderBy: "rank asc", fetch });
    const list = await src.listTraders();
    expect(list.map((t) => t.id)).toEqual(["axon:1", "axon:2", "axon:3"]);
    expect(fetch).toHaveBeenCalledTimes(2);
    const first = new URL(fetch.mock.calls[0][0], "http://x");
    expect(first.pathname).toBe("/axon/api/rating/social_platform_ratings");
    expect(Object.fromEntries(first.searchParams)).toEqual({ $top: "2", $skip: "0", $count: "true", $orderby: "rank asc" });
    expect(new URL(fetch.mock.calls[1][0], "http://x").searchParams.get("$skip")).toBe("2");
  });

  it("only sends a token when one is configured", async () => {
    const fetch = vi.fn(() => json({ count: 0, items: [] }));
    await createAxonSource({ baseUrl: "/axon", widgetId: "w", fetch }).listTraders();
    await createAxonSource({ baseUrl: "https://api", widgetId: "w", token: "abc", fetch }).listTraders();
    const headers = fetch.mock.calls.map((c) => (c as unknown as [string, RequestInit])[1].headers as Record<string, string>);
    expect(headers[0].Authorization).toBeUndefined();
    expect(headers[1].Authorization).toBe("Bearer abc");
  });

  it("a failing Axon source doesn't blank the page", async () => {
    const axon = createAxonSource({ baseUrl: "/axon", widgetId: "w", fetch: () => json({}, 401) });
    const combined = combineSources([{ name: "Sample data", source: sampleSource }, { name: "Axon Markets", source: axon }]);
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const list = await combined.listTraders();
    expect(list.length).toBeGreaterThan(0);
    expect(combined.warnings!()).toEqual(["Axon Markets: Axon ratings request failed: HTTP 401 (missing or invalid token)"]);
  });
});
