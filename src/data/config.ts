import { createAxonSource } from "./axon";
import { combineSources, sampleSource, sampleSourceWithout, type TraderSource } from "./source";

/**
 * Picks the data source from environment variables (see .env.example).
 * With nothing set, the app shows sample data only — exactly like the demo.
 *
 * Each variable is read by name on purpose. Passing `import.meta.env` around
 * as an object makes the build embed every variable the host provides
 * (deployment ids, git author, commit message) in the public bundle.
 */
export function sourceFromEnv(): TraderSource {
  if (import.meta.env.VITE_AXON_ENABLED !== "true") return sampleSource;
  return combineSources([
    // Axon's live traders replace the two Axon sample traders.
    { name: "Sample data", source: sampleSourceWithout(["axon"]) },
    {
      name: "Axon Markets",
      source: createAxonSource({
        baseUrl: import.meta.env.VITE_AXON_BASE_URL || "/axon",
        widgetId: import.meta.env.VITE_AXON_WIDGET_ID || "social_platform_ratings",
        percentScale: import.meta.env.VITE_AXON_PERCENT_SCALE === "percent" ? "percent" : "ratio",
        orderBy: import.meta.env.VITE_AXON_ORDER_BY || undefined,
      }),
    },
  ]);
}
