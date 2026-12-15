import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // AXON_TOKEN has no VITE_ prefix on purpose: it stays on the dev server and
  // is never bundled into the page the browser downloads.
  const env = loadEnv(mode, process.cwd(), "");
  const axonTarget = env.AXON_API_ORIGIN || "https://socialratings.axonmarkets.com";

  const axonProxy = {
    "/axon": {
      target: axonTarget,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/axon/, ""),
      headers: env.AXON_TOKEN ? { Authorization: `Bearer ${env.AXON_TOKEN}` } : undefined,
    },
  };

  return {
    plugins: [react()],
    server: { proxy: axonProxy },
    preview: { proxy: axonProxy },
  };
});
