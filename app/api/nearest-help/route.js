const RADIUS_STEPS = [5000, 10000, 15000, 25000];
const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

const FILTERS = {
  hospital: [
    '["amenity"="hospital"]',
    '["healthcare"="hospital"]',
    '["amenity"="clinic"]',
    '["healthcare"="clinic"]',
  ],
  police: ['["amenity"="police"]', '["emergency"="police"]', '["police"="station"]'],
  fire: ['["amenity"="fire_station"]', '["emergency"="fire_station"]', '["building"="fire_station"]'],
  shelter: ['["amenity"="shelter"]', '["social_facility"="shelter"]', '["emergency"="shelter"]'],
};

function distanceKm(lat1, lon1, lat2, lon2) {
  const radians = (value) => (value * Math.PI) / 180;
  const dLat = radians(lat2 - lat1);
  const dLon = radians(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function normalizedName(name) {
  return String(name || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function majorBrand(name) {
  const value = normalizedName(name);
  if (value.includes("kalinga inst of medical sciences") || value.includes("kalinga institute of medical sciences")) return "kims";
  return ["apollo", "aiims", "ims sum", "kims", "kalinga hospital"].find((brand) => value.includes(brand)) || "";
}

function mergePlaces(places) {
  const sorted = [...places].sort((a, b) => a.distanceKm - b.distanceKm);
  const unique = [];
  for (const place of sorted) {
    const name = normalizedName(place.name);
    const duplicate = unique.some((existing) => {
      const existingName = normalizedName(existing.name);
      const separationKm = distanceKm(existing.latitude, existing.longitude, place.latitude, place.longitude);
      const nearSameName = existingName === name || (name.length > 5 && existingName.length > 5 && (existingName.includes(name) || name.includes(existingName)));
      const sameMajorBrand = majorBrand(existing.name) && majorBrand(existing.name) === majorBrand(place.name);
      return separationKm < 0.08 || (nearSameName && separationKm < 0.2) || (sameMajorBrand && separationKm < 0.5);
    });
    if (!duplicate) unique.push(place);
  }
  return unique;
}

function buildOverpassQuery(category, radius, lat, lon) {
  const clauses = FILTERS[category].flatMap((filter) => ["node", "way", "relation"].map((kind) => `${kind}${filter}(around:${radius},${lat},${lon});`));
  return `[out:json][timeout:20];(${clauses.join("")});out center tags;`;
}

async function getOverpass(query) {
  let lastError;
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": "SafeRoutePlus/1.0 (nearest help search)" },
        body: new URLSearchParams({ data: query }),
        signal: AbortSignal.timeout(23000),
      });
      if (!response.ok) throw new Error(`Overpass returned ${response.status}`);
      return await response.json();
    } catch (error) { lastError = error; }
  }
  throw lastError || new Error("Map search unavailable");
}

function fromOverpass(data, lat, lon, category) {
  return (data.elements || []).map((element) => {
    const tags = element.tags || {};
    const latitude = element.lat ?? element.center?.lat;
    const longitude = element.lon ?? element.center?.lon;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !tags.name) return null;
    if (category === "shelter" && (tags.bus === "yes" || tags.highway === "bus_stop" || tags.public_transport === "platform" || /\bbus\s+(stop|shelter)\b/i.test(tags.name))) return null;
    const distance = distanceKm(lat, lon, latitude, longitude);
    const address = [tags["addr:housenumber"], tags["addr:street"], tags["addr:suburb"], tags["addr:city"] || tags["addr:town"]].filter(Boolean).join(", ");
    return { id: `osm-${element.type}-${element.id}`, name: tags.name, latitude, longitude, distanceKm: Math.round(distance * 10) / 10, address, phone: tags.phone || tags["contact:phone"] || "" };
  }).filter(Boolean);
}

async function getAreaFallback(category, areaName, lat, lon, radius) {
  if (!areaName) return [];
  const searches = { hospital: "hospital", police: "police station", fire: "fire station", shelter: "emergency shelter" };
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({ q: `${searches[category]} near ${areaName.slice(0, 100)}`, format: "jsonv2", limit: "40", addressdetails: "1" });
  const response = await fetch(url, { headers: { "User-Agent": "SafeRoutePlus/1.0 (nearest help search)" }, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Nominatim returned ${response.status}`);
  const data = await response.json();
  return data.map((item) => {
    const latitude = Number(item.lat), longitude = Number(item.lon);
    const name = item.name || item.display_name?.split(",")[0] || "";
    const typeText = `${item.type || ""} ${name}`.toLowerCase();
    const patterns = {
      hospital: /hospital|clinic|medical college|apollo|aiims|kims|ims sum/i,
      police: /police|thana|outpost/i,
      fire: /fire station|fire brigade|fire service/i,
      shelter: /shelter|relief camp|cyclone shelter|flood shelter/i,
    };
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !patterns[category].test(typeText)) return null;
    const distance = distanceKm(lat, lon, latitude, longitude);
    if (distance > radius) return null;
    const address = item.display_name || "";
    return { id: `nominatim-${item.place_id || `${latitude}-${longitude}`}`, name, latitude, longitude, distanceKm: Math.round(distance * 10) / 10, address, phone: "" };
  }).filter(Boolean);
}

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const category = params.get("type");
  const radius = Number(params.get("radius"));
  let lat = Number(params.get("lat"));
  let lon = Number(params.get("lon"));
  const areaName = params.get("areaName") || "";
  if ((category !== "locate" && !FILTERS[category]) || !RADIUS_STEPS.includes(radius)) return Response.json({ error: "Invalid search" }, { status: 400 });
  try {
    if (params.get("area")) {
      const geo = new URL("https://nominatim.openstreetmap.org/search");
      geo.search = new URLSearchParams({ q: params.get("area").slice(0, 120), format: "jsonv2", limit: "1" });
      const found = await fetch(geo, { headers: { "User-Agent": "SafeRoutePlus/1.0 (nearest help search)" }, signal: AbortSignal.timeout(9000) });
      const places = await found.json();
      if (!places[0]) return Response.json({ places: [], radius });
      lat = Number(places[0].lat); lon = Number(places[0].lon);
      if (category === "locate") return Response.json({ origin: { lat, lon }, displayName: places[0].display_name, places: [] });
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) return Response.json({ error: "Invalid location" }, { status: 400 });

    const query = buildOverpassQuery(category, radius, lat, lon);
    let osmPlaces = [];
    let overpassRawCount = 0;
    let overpassError = null;
    try {
      const overpassData = await getOverpass(query);
      overpassRawCount = overpassData.elements?.length || 0;
      osmPlaces = fromOverpass(overpassData, lat, lon, category);
    }
    catch (error) { overpassError = error?.message || "Overpass unavailable"; }

    let fallbackPlaces = [];
    let fallbackError = null;
    if (areaName) {
      try { fallbackPlaces = await getAreaFallback(category, areaName, lat, lon, radius); }
      catch (error) { fallbackError = error?.message || "Nominatim unavailable"; }
    }

    const allPlaces = [...osmPlaces, ...fallbackPlaces];
    const places = mergePlaces(allPlaces).slice(0, 250);
    console.info("[nearest-help] search", JSON.stringify({ center: { lat, lon }, radiusUsedMeters: radius, apiQuery: query, areaFallbackQuery: areaName ? `${category === "fire" ? "fire station" : category === "police" ? "police station" : category === "shelter" ? "emergency shelter" : "hospital"} near ${areaName}` : null, totalResultsReturned: overpassRawCount + fallbackPlaces.length, overpassRawCount, overpassResultsAfterNameAndCoordinateFilter: osmPlaces.length, fallbackResults: fallbackPlaces.length, resultsAfterDedupSort: places.map(({ name, distanceKm }) => ({ name, distanceKm })), overpassError, fallbackError }));
    if (!places.length && overpassError && (!areaName || fallbackError)) throw new Error("Map data unavailable");
    return Response.json({ places, radius, origin: { lat, lon }, total: places.length, attribution: "OpenStreetMap contributors" }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[nearest-help] request failed", error?.message || error);
    return Response.json({ error: "Nearby places could not be loaded. Check internet and try again." }, { status: 502 });
  }
}
