import { describe, expect, it } from "vitest";
// @ts-expect-error plain JS module without types
import { detectPercentScale, itemsFromHar, pickItem, scaleFromDrawdowns } from "./axon-extract.mjs";

// The first two cards from Axon's ratings page.
const page = "Return (total) 722.47% Return (1M) -4.1% Max drawdown 82.14% Return (total) 321.64% Return (1M) 0.07% Max drawdown 35.47%";
const ratio = [{ returnAllTime: 7.2247, returnMonth: -0.041, maxDrawdown: 0.8214 }, { returnAllTime: 3.2164, returnMonth: 0.0007, maxDrawdown: 0.3547 }];

describe("axon agent helpers", () => {
  it("detects the percentage scale from the page", () => {
    expect(detectPercentScale(ratio, page)).toBe("ratio");
    const pct = ratio.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v * 100])));
    expect(detectPercentScale(pct, page)).toBe("percent");
    expect(detectPercentScale(ratio, "nothing here")).toBeNull();
  });
  it("drops account details the site doesn't show", () => {
    const s = JSON.stringify(pickItem({ accountId: 1, accountName: "A", account: { login: 555777, group: "real", margin: 9, equity: { value: 5 } } }));
    expect(s).not.toMatch(/555777|group|margin/);
    expect(JSON.parse(s).account.equity).toBe(5);
  });
  it("reads trader lists from a HAR, plain or base64, and reports refusals", () => {
    const e = (path: string, status: number, body: unknown, b64 = false) => {
      const t = JSON.stringify(body);
      return { request: { url: "https://socialratings.axonmarkets.com" + path }, response: { status, content: b64 ? { text: Buffer.from(t).toString("base64"), encoding: "base64" } : { text: t } } };
    };
    const r = itemsFromHar({ log: { entries: [
      e("/api/rating/7?$skip=0", 200, { count: 3, items: [{ accountId: 1 }, { accountId: 2 }] }),
      e("/api/rating/7?$skip=2", 200, { count: 3, items: [{ accountId: 2 }, { accountId: 3 }] }, true),
      e("/api/rating/7/profile/9", 200, { accountId: 9 }),
      e("/api/widgets/brief", 400, { errorMessage: "SSL Authentication Error" }),
    ] } });
    expect(r.items.map((i: { accountId: number }) => i.accountId)).toEqual([1, 2, 3]);
    expect(r.total).toBe(3);
    expect(r.failures[0]).toContain("SSL Authentication Error");
  });
  it("infers the scale from drawdowns", () => {
    expect(scaleFromDrawdowns([{ maxDrawdown: 0.82 }, { maxDrawdown: 0.35 }, { maxDrawdown: 0.6 }])).toBe("ratio");
    expect(scaleFromDrawdowns([{ maxDrawdown: 82.14 }])).toBe("percent");
    expect(scaleFromDrawdowns([{ maxDrawdown: 0.5 }])).toBeNull();
  });
});
