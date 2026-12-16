import type { Trader } from "../types";
import { SAMPLE_TRADERS } from "./sampleTraders";

/**
 * Where trader data comes from. The demo uses sample data; live connectors
 * (see axon.ts) implement this against each platform's approved API.
 */
export interface TraderSource {
  /** True when any data is illustrative, so the UI keeps its sample-data banner. */
  readonly isSample: boolean;
  listTraders(): Promise<Trader[]>;
  /** Problems from the last listTraders() call that didn't stop the page loading. */
  warnings?(): string[];
  /** When the live part of the data was collected, if it comes from a saved file. */
  collectedAt?(): string | undefined;
}

export const sampleSource: TraderSource = {
  isSample: true,
  listTraders: async () => SAMPLE_TRADERS,
};

/** Sample traders minus the given platforms (used when a live connector replaces them). */
export function sampleSourceWithout(platforms: string[]): TraderSource {
  return { isSample: true, listTraders: async () => SAMPLE_TRADERS.filter((t) => !platforms.includes(t.platform)) };
}

/**
 * Merge several sources. One failing source doesn't blank the page: its error
 * is reported through warnings() and the others still show.
 */
export function combineSources(sources: { name: string; source: TraderSource }[]): TraderSource {
  let warnings: string[] = [];
  return {
    isSample: sources.some((s) => s.source.isSample),
    warnings: () => warnings,
    async listTraders() {
      const results = await Promise.allSettled(sources.map((s) => s.source.listTraders()));
      warnings = [];
      const out: Trader[] = [];
      results.forEach((r, i) => {
        if (r.status === "fulfilled") out.push(...r.value);
        else {
          const msg = `${sources[i].name}: ${r.reason instanceof Error ? r.reason.message : String(r.reason)}`;
          warnings.push(msg);
          console.warn("[traders]", msg);
        }
      });
      return out;
    },
  };
}
