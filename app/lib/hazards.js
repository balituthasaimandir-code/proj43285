import { distanceKm } from "./geo.js";
import { SACHET_FEED, sachetEvents } from "./sachet.js";

const GDACS_FEED = "https://www.gdacs.org/contentdata/xml/gdacs_app_feed.json";
const USGS_QUERY = "https://earthquake.usgs.gov/fdsnws/event/1/query";

function withinRange(feature, center, radiusKm) {
  const coordinates = feature?.geometry?.coordinates;
  if (!Array.isArray(coordinates) || coordinates.length < 2) return null;
  const [longitude, latitude] = coordinates;
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  const distance = distanceKm(center.latitude, center.longitude, latitude, longitude);
  return distance <= radiusKm ? { latitude, longitude, distanceKm: Math.round(distance) } : null;
}

async function getJson(url) {
  const response = await fetch(url, { next: { revalidate: 60 }, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Feed returned ${response.status}`);
  return response.json();
}

export async function getNearbyHazards({ latitude, longitude, radiusKm }) {
  const now = new Date();
  now.setSeconds(0, 0);
  const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const usgsUrl = new URL(USGS_QUERY);
  usgsUrl.search = new URLSearchParams({
    format: "geojson",
    latitude: String(latitude),
    longitude: String(longitude),
    maxradiuskm: String(radiusKm),
    starttime: start.toISOString(),
    endtime: now.toISOString(),
    minmagnitude: "2.5",
    orderby: "time",
    limit: "200",
  }).toString();

  const [gdacsResult, usgsResult, sachetResult] = await Promise.allSettled([
    getJson(GDACS_FEED),
    getJson(usgsUrl),
    getJson(SACHET_FEED),
  ]);

  const center = { latitude, longitude };
  const events = [];
  if (gdacsResult.status === "fulfilled") {
    for (const feature of gdacsResult.value.features || []) {
      const nearby = withinRange(feature, center, radiusKm);
      const properties = feature.properties || {};
      if (!nearby || properties.iscurrent === "false" || properties.iscurrent === false) continue;
      const links = properties.url || {};
      events.push({
        id: `gdacs-${properties.eventtype}-${properties.eventid}-${properties.episodeid}`,
        type: properties.eventtype || "Hazard",
        name: properties.name || properties.description || "Reported disaster event",
        detail: properties.alertlevel ? `${properties.alertlevel} alert` : "Active event report",
        alertLevel: properties.alertlevel || "",
        time: properties.datemodified || properties.fromdate || null,
        distanceKm: nearby.distanceKm,
        latitude: nearby.latitude,
        longitude: nearby.longitude,
        source: "GDACS",
        url: links.report || links.details || "https://www.gdacs.org/",
      });
    }
  }

  if (usgsResult.status === "fulfilled") {
    for (const feature of usgsResult.value.features || []) {
      const nearby = withinRange(feature, center, radiusKm);
      if (!nearby) continue;
      const properties = feature.properties || {};
      const duplicate = events.some((event) => event.type === "EQ" && Math.abs(Date.parse(event.time || 0) - (properties.time || 0)) < 3 * 60 * 60 * 1000 && distanceKm(event.latitude, event.longitude, nearby.latitude, nearby.longitude) < 25);
      if (duplicate) continue;
      const magnitude = Number(properties.mag);
      events.push({
        id: `usgs-${feature.id}`,
        type: "EQ",
        name: properties.place || "Earthquake",
        detail: Number.isFinite(magnitude) ? `Magnitude ${magnitude.toFixed(1)}` : "Magnitude not reported",
        alertLevel: "",
        time: properties.time ? new Date(properties.time).toISOString() : null,
        distanceKm: nearby.distanceKm,
        latitude: nearby.latitude,
        longitude: nearby.longitude,
        source: "USGS",
        url: properties.url || "https://earthquake.usgs.gov/earthquakes/map/",
      });
    }
  }

  let sachetOk = false;
  if (sachetResult.status === "fulfilled") {
    try { events.push(...sachetEvents(sachetResult.value, center, radiusKm)); sachetOk = true; }
    catch (error) { console.error("[hazards] SACHET:", error.message); }
  }

  events.sort((a, b) => a.distanceKm - b.distanceKm);
  return {
    events,
    sources: { gdacs: gdacsResult.status === "fulfilled", usgs: usgsResult.status === "fulfilled", sachet: sachetOk },
  };
}
