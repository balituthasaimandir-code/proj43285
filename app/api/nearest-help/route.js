const TYPES = {
  hospital: '["amenity"="hospital"]',
  police: '["amenity"="police"]',
  fire: '["amenity"="fire_station"]',
  shelter: '["amenity"="shelter"]',
};

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const category = params.get("type");
  const radius = Number(params.get("radius"));
  let lat = Number(params.get("lat"));
  let lon = Number(params.get("lon"));
  if ((category !== "locate" && !TYPES[category]) || ![5000, 10000, 25000, 50000].includes(radius)) return Response.json({ error: "Invalid search" }, { status: 400 });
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
    const query = `[out:json][timeout:15];(node${TYPES[category]}(around:${radius},${lat},${lon});way${TYPES[category]}(around:${radius},${lat},${lon});relation${TYPES[category]}(around:${radius},${lat},${lon}););out center tags;`;
    const response = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ data: query }), signal: AbortSignal.timeout(18000) });
    if (!response.ok) throw new Error("Map data unavailable");
    const data = await response.json();
    const places = (data.elements || []).map((element) => {
      const tags = element.tags || {};
      const latitude = element.lat ?? element.center?.lat;
      const longitude = element.lon ?? element.center?.lon;
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !tags.name) return null;
      const r = Math.PI / 180;
      const dLat = (latitude - lat) * r, dLon = (longitude - lon) * r;
      const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat * r) * Math.cos(latitude * r) * Math.sin(dLon / 2) ** 2;
      const distanceKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const address = [tags["addr:street"], tags["addr:housenumber"], tags["addr:city"] || tags["addr:town"]].filter(Boolean).join(", ");
      return { id: `${element.type}-${element.id}`, name: tags.name, latitude, longitude, distanceKm: Math.round(distanceKm * 10) / 10, address, phone: tags.phone || tags["contact:phone"] || "" };
    }).filter(Boolean).sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 12);
    return Response.json({ places, radius, origin: { lat, lon }, attribution: "OpenStreetMap contributors" }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Nearby places could not be loaded. Check internet and try again." }, { status: 502 });
  }
}
