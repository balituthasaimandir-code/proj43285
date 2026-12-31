// Refreshes the offline copy of the OSDMA shelter list: npm run shelters
import { writeFileSync } from "node:fs";
import { OSDMA_URL, parseShelterPage } from "../app/lib/osdma.js";

const response = await fetch(OSDMA_URL, { signal: AbortSignal.timeout(60000) });
if (!response.ok) throw new Error(`OSDMA returned ${response.status}`);
const shelters = parseShelterPage(await response.text());
if (shelters.length < 500) throw new Error(`Only ${shelters.length} records parsed; keeping the old copy`);
writeFileSync(new URL("../app/osdmaShelters.json", import.meta.url), JSON.stringify({ updatedAt: new Date().toISOString(), shelters }) + "\n");
console.log(`Saved ${shelters.length} shelters`);
