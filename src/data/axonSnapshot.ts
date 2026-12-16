import type { Trader } from "../types";
import { mapAxonItem, type AxonRatingItem } from "./axon";
import { SAMPLE_TRADERS } from "./sampleTraders";
import type { TraderSource } from "./source";

/** File written by the Axon agent (scripts/axon-agent.mjs). */
export interface AxonSnapshot {
  collectedAt: string;
  percentScale: "ratio" | "percent";
  items: AxonRatingItem[];
}

const STALE_MS = 2 * 86_400_000;

/**
 * Sample traders, with the Axon ones replaced by the agent's latest file when
 * there is one. No file simply means sample data everywhere.
 */
export function createSnapshotSource(url = "/data/axon.json", doFetch: typeof fetch = (...a) => fetch(...a)): TraderSource {
  let warnings: string[] = [];
  let collectedAt: string | undefined;
  return {
    isSample: true,
    warnings: () => warnings,
    collectedAt: () => collectedAt,
    async listTraders() {
      warnings = [];
      collectedAt = undefined;
      try {
        const res = await doFetch(url, { cache: "no-cache" });
        // The dev server answers a missing file with the HTML page, hence the type check.
        if (res.status === 404 || !res.headers.get("content-type")?.includes("json")) return SAMPLE_TRADERS;
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const snap = (await res.json()) as AxonSnapshot;
        const at = Date.parse(snap.collectedAt);
        if (!Number.isFinite(at)) throw new Error("the data file has no collection date");
        // Chart windows are measured from when the data was collected, not from today.
        const live = snap.items.map((it) => mapAxonItem(it, snap.percentScale, at)).filter((t): t is Trader => t !== null);
        if (!live.length) throw new Error("the data file has no usable traders");
        collectedAt = snap.collectedAt;
        if (Date.now() - at > STALE_MS) warnings.push("Axon Markets figures are more than 2 days old; run the Axon agent again");
        return [...SAMPLE_TRADERS.filter((t) => t.platform !== "axon"), ...live];
      } catch (e) {
        warnings.push(`Axon Markets: ${e instanceof Error ? e.message : String(e)}. Showing sample Axon traders instead`);
        return SAMPLE_TRADERS;
      }
    },
  };
}
