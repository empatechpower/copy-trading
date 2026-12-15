import { describe, expect, it } from "vitest";
import { SAMPLE_TRADERS } from "../data/sampleTraders";
import type { Filters } from "../types";
import { filterTraders } from "./filter";
import { equityCurve } from "./series";

const base: Filters = { platform: "all", period: 90, risk: "all", sort: "gain", query: "" };

describe("filterTraders", () => {
  it("sorts by gain for the selected period", () => {
    expect(filterTraders(SAMPLE_TRADERS, base)[0].name).toBe("BreakoutRider");
    const by30 = filterTraders(SAMPLE_TRADERS, { ...base, period: 30 });
    expect(by30[by30.length - 1].name).toBe("HighBetaHero"); // only negative 30D gain
  });

  it("lowest drawdown puts the drawdown closest to zero first", () => {
    const list = filterTraders(SAMPLE_TRADERS, { ...base, sort: "dd" });
    expect(list[0].name).toBe("DeltaNeutralDesk");
    expect(list[list.length - 1].name).toBe("HighBetaHero");
  });

  it("filters by platform, risk band and search", () => {
    expect(filterTraders(SAMPLE_TRADERS, { ...base, platform: "etoro" })).toHaveLength(4);
    expect(filterTraders(SAMPLE_TRADERS, { ...base, risk: "high" }).every((t) => t.risk >= 7)).toBe(true);
    expect(filterTraders(SAMPLE_TRADERS, { ...base, query: "  NEUTRAL GRID " }).map((t) => t.name)).toEqual(["QuietQuant"]);
    expect(filterTraders(SAMPLE_TRADERS, { ...base, query: "okx" })).toHaveLength(2);
  });

  it("does not mutate the input", () => {
    const before = SAMPLE_TRADERS.map((t) => t.id);
    filterTraders(SAMPLE_TRADERS, { ...base, sort: "copiers" });
    expect(SAMPLE_TRADERS.map((t) => t.id)).toEqual(before);
  });
});

describe("equityCurve", () => {
  it("starts at 100, ends at the stated gain and is deterministic", () => {
    const t = SAMPLE_TRADERS[10];
    const a = equityCurve(t, 30, 60);
    expect(a).toHaveLength(60);
    expect(a[0]).toBe(100);
    expect(a[59]).toBeCloseTo(100 * (1 + t.gains[30] / 100));
    expect(equityCurve(t, 30, 60)).toEqual(a);
  });

  it("prefers a real curve when the source provides one", () => {
    const t = { ...SAMPLE_TRADERS[0], curves: { 90: [100, 104, 113.8] } };
    expect(equityCurve(t, 90, 60)).toEqual([100, 104, 113.8]);
  });
});
