// Download the existing render. No model requests or credentials here.
import { readFile, writeFile, mkdir } from "node:fs/promises";

const directory = new URL("../public/flow/", import.meta.url);
const target = new URL("inspection.mp4", directory);
const { bytes, source } = JSON.parse(
  await readFile(new URL("../lib/inspection-film.json", import.meta.url), "utf8"),
);

function matches(data) {
  return data?.length === bytes && data.toString("ascii", 4, 8) === "ftyp"
    && data.includes("moov") && data.includes("mdat");
}

async function cacheFilm() {
  const local = await readFile(target).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (matches(local)) return;
  if (local) throw new Error("Unexpected local inspection film. Check the source before replacing it.");

  const response = await fetch(source, { signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw new Error(`Inspection film returned HTTP ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (!matches(data)) throw new Error("Inspection film is incomplete or invalid.");
  await mkdir(directory, { recursive: true });
  await writeFile(target, data, { flag: "wx" });
  console.info("Cached the inspection film (%d bytes).", data.length);
}

try {
  await cacheFilm();
} catch (error) {
  // Don't block builds during a CDN outage. Next also has a narrowly scoped
  // afterFiles rewrite for this exact URL when the static file is absent.
  console.warn("Could not cache the inspection film.", error.message);
}
