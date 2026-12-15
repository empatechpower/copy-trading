import { createAxonSource } from "./axon";
import { combineSources, sampleSource, sampleSourceWithout, type TraderSource } from "./source";

/**
 * Picks the data source from environment variables (see .env.example).
 * With nothing set, the app shows sample data only — exactly like the demo.
 */
export function sourceFromEnv(env: ImportMetaEnv = import.meta.env): TraderSource {
  if (env.VITE_AXON_ENABLED !== "true") return sampleSource;
  return combineSources([
    // Axon's live traders replace the two Axon sample traders.
    { name: "Sample data", source: sampleSourceWithout(["axon"]) },
    {
      name: "Axon Markets",
      source: createAxonSource({
        baseUrl: env.VITE_AXON_BASE_URL || "/axon",
        widgetId: env.VITE_AXON_WIDGET_ID || "social_platform_ratings",
        percentScale: env.VITE_AXON_PERCENT_SCALE === "percent" ? "percent" : "ratio",
        orderBy: env.VITE_AXON_ORDER_BY || undefined,
      }),
    },
  ]);
}
