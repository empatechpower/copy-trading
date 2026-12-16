// Reads Axon traders from a HAR file you exported from your own Chrome tab.
//
//   npm run axon:import                  newest .har in Downloads
//   npm run axon:import -- path/to.har   a specific file
//
// Only trader lists are read. Anything else in the file is ignored.
import { mkdir, readdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { itemsFromHar, scaleFromDrawdowns } from "./axon-extract.mjs";

const OUT = process.env.AXON_OUT || join(dirname(fileURLToPath(import.meta.url)), "../public/data/axon.json");

async function newestHar() {
  const dir = join(homedir(), "Downloads");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".har")).map((f) => join(dir, f));
  if (!files.length) throw new Error("No .har file in Downloads. Export one from Chrome first.");
  const dated = await Promise.all(files.map(async (f) => ({ f, t: (await stat(f)).mtimeMs })));
  return dated.sort((a, b) => b.t - a.t)[0].f;
}

try {
  const file = process.argv[2] ?? (await newestHar());
  console.log(`Reading ${file}`);
  const { items, total, seen, failures } = itemsFromHar(JSON.parse(await readFile(file, "utf8")));
  if (!items.length) {
    throw new Error(seen
      ? "The trader request is in the file but its data isn't. Reload the page with the Network tab open, then export again."
      : `No trader list in this file.${failures.length ? ` Axon answered: ${failures[0]}` : " Reload the ratings page with the Network tab open, then export again."}`);
  }
  const percentScale = scaleFromDrawdowns(items);
  if (!percentScale) throw new Error("Too few traders to tell how percentages are written, so nothing was saved.");
  await mkdir(dirname(OUT), { recursive: true });
  // "Collected" is when the file was exported, not when it was imported.
  await writeFile(OUT + ".tmp", JSON.stringify({ collectedAt: (await stat(file)).mtime.toISOString(), percentScale, total, items }));
  await rename(OUT + ".tmp", OUT);
  console.log(`Saved ${items.length}${total != null ? ` of ${total}` : ""} Axon traders.`);
  if (total != null && items.length < total) console.log("To get the rest, scroll to the bottom of the ratings page before exporting.");
  const i = items[0], k = percentScale === "ratio" ? 100 : 1;
  console.log(`Check against the page: ${i.accountName}, total return ${((i.returnAllTime ?? 0) * k).toFixed(2)}%, max drawdown ${((i.maxDrawdown ?? 0) * k).toFixed(2)}%`);
} catch (e) {
  console.error(`Import failed: ${e.message}`);
  process.exit(1);
}
