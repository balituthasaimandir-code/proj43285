import snapshot from "../osdmaShelters.json" with { type: "json" };
import { OSDMA_URL, parseShelterPage } from "./osdma.js";

// Live list, refreshed daily. The saved copy is used if OSDMA cannot be reached or its page changes.
export async function getShelters() {
  try {
    const response = await fetch(OSDMA_URL, { headers: { "User-Agent": "SafeRoutePlus/1.0 (shelter list)" }, next: { revalidate: 86400 }, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`OSDMA returned ${response.status}`);
    const shelters = parseShelterPage(await response.text());
    if (shelters.length < snapshot.shelters.length / 2) throw new Error(`Only ${shelters.length} records parsed`);
    return { shelters, live: true, updatedAt: new Date().toISOString() };
  } catch (error) {
    console.warn("[shelters] using saved copy:", error.message);
    return { shelters: snapshot.shelters, live: false, updatedAt: snapshot.updatedAt };
  }
}
