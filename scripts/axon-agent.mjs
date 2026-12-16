// Axon agent: opens Axon's ratings page in Chrome, reads the trader data the
// page receives, and saves it to public/data/axon.json for the website.
//
//   npm run axon
//
// If Axon asks for a login, sign in yourself in the window that opens. The
// agent never sees your password; Chrome keeps the session in its own profile
// folder (~/.copy-trading/axon-profile), outside this project.
import { chromium } from "playwright-core";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { detectPercentScale, pickItem } from "./axon-extract.mjs";

const PAGE = process.env.AXON_PAGE_URL || "https://socialratings.axonmarkets.com/widgets/ratings?widgetKey=social_platform_ratings";
const OUT = process.env.AXON_OUT || join(dirname(fileURLToPath(import.meta.url)), "../public/data/axon.json");
const PROFILE = process.env.AXON_PROFILE || join(homedir(), ".copy-trading/axon-profile");
const WAIT_MS = Number(process.env.AXON_WAIT_SECONDS || 300) * 1000;
const MAX_TRADERS = 500;

await mkdir(PROFILE, { recursive: true });
const ctx = await chromium.launchPersistentContext(PROFILE, {
  channel: "chrome",
  headless: process.env.AXON_HEADLESS === "true",
  viewport: { width: 1280, height: 900 },
});

const items = new Map();
let total = null;
let lastError = "";
const pending = new Set();
// Listen on the whole context so it still works if signing in opens a new tab.
ctx.on("response", (r) => {
  const path = new URL(r.url()).pathname;
  if (new URL(r.url()).origin !== new URL(PAGE).origin || !path.startsWith("/api/")) return;
  const job = (async () => {
    if (!r.ok()) { lastError = `HTTP ${r.status()} ${(await r.text().catch(() => "")).slice(0, 160)}`; return; }
    if (!/^\/api\/rating\/[^/]+$/.test(path)) return; // the list only, not single profiles
    const body = await r.json().catch(() => null);
    if (!Array.isArray(body?.items)) return;
    if (typeof body.count === "number") total = body.count;
    for (const it of body.items) {
      const picked = pickItem(it);
      if (picked.accountId != null) items.set(String(picked.accountId), picked);
    }
  })().finally(() => pending.delete(job));
  pending.add(job);
});

let code = 0;
try {
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  await page.goto(PAGE, { waitUntil: "domcontentloaded", timeout: 60_000 });

  const deadline = Date.now() + WAIT_MS;
  let told = false;
  while (!items.size && Date.now() < deadline && ctx.pages().length) {
    await new Promise((r) => setTimeout(r, 1000));
    if (!items.size && lastError && !told) {
      told = true;
      console.log(`Axon refused the request: ${lastError}`);
      console.log(`If you have an Axon login, sign in in the Chrome window, then open the ratings page there:\n  ${PAGE}\nWaiting up to ${Math.round(WAIT_MS / 1000)} seconds…`);
    }
  }
  if (!items.size) throw new Error(`No trader data received.${lastError ? ` Last answer from Axon: ${lastError}` : ""}`);

  // Scroll like a reader would, so the page loads the rest of its list.
  const ratings = ctx.pages().find((p) => p.url().includes("/ratings")) ?? page;
  for (let idle = 0; idle < 3 && items.size < MAX_TRADERS && (total == null || items.size < total);) {
    const before = items.size;
    await ratings.mouse.move(640, 600);
    await ratings.mouse.wheel(0, 5000);
    await ratings.waitForTimeout(1500);
    idle = items.size === before ? idle + 1 : 0;
  }
  await Promise.all(pending);

  const list = [...items.values()];
  const percentScale = detectPercentScale(list, await ratings.locator("body").innerText());
  if (!percentScale) throw new Error("Couldn't match the data to the percentages shown on the page, so nothing was saved (figures could be 100x wrong).");

  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT + ".tmp", JSON.stringify({ collectedAt: new Date().toISOString(), source: PAGE, percentScale, total, items: list }));
  await rename(OUT + ".tmp", OUT);
  console.log(`Saved ${list.length}${total != null ? ` of ${total}` : ""} Axon traders to ${OUT}`);
  if (total != null && list.length < total) console.log("Not all traders were loaded by the page; the rest are missing from the file.");
} catch (e) {
  console.error(`Axon agent failed: ${e.message}\nAny earlier data file was left as it was.`);
  code = 1;
} finally {
  await ctx.close().catch(() => {});
}
process.exit(code);
