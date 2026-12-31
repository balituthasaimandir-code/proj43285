// India's official CAP alerts (NDMA SACHET). This is the JSON feed behind the SACHET website;
// it is not a documented API, so every field is treated as optional.
import { distanceKm, validCoordinates } from "./geo.js";

export const SACHET_FEED = "https://sachet.ndma.gov.in/cap_public_website/FetchAllAlertDetails";
const MONTHS = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };

// "Wed Dec 30 17:30:00 IST 2026" -> Date
export function parseIstDate(value) {
  const match = /^\w{3} (\w{3}) (\d{2}) (\d{2}:\d{2}:\d{2}) IST (\d{4})$/.exec(String(value || "").trim());
  if (!match || !MONTHS[match[1]]) return null;
  return new Date(`${match[4]}-${MONTHS[match[1]]}-${match[2]}T${match[3]}+05:30`);
}

export function hazardType(name) {
  const value = String(name || "").toLowerCase();
  if (value.includes("tsunami")) return "TS";
  if (value.includes("cyclone")) return "TC";
  if (value.includes("flood")) return "FL";
  if (value.includes("forest fire")) return "WF";
  if (value.includes("earthquake")) return "EQ";
  return String(name || "Hazard");
}

export function sachetEvents(alerts, center, radiusKm, now = new Date()) {
  if (!Array.isArray(alerts)) throw new Error("Unexpected SACHET response");
  return alerts.flatMap((alert) => {
    const [longitude, latitude] = String(alert.centroid || "").split(",").map(Number);
    const end = parseIstDate(alert.effective_end_time);
    if (!alert.identifier || !validCoordinates(latitude, longitude) || (end && end < now)) return [];
    const distance = distanceKm(center.latitude, center.longitude, latitude, longitude);
    // Alerts cover areas, so measure to the edge of a circle of the same size.
    const reach = Math.sqrt(Math.max(0, Number(alert.area_covered) || 0) / Math.PI);
    if (distance - reach > radiusKm) return [];
    const color = String(alert.severity_color || "").toLowerCase();
    return [{
      id: `sachet-${alert.identifier}`,
      type: hazardType(alert.disaster_type),
      name: `${alert.disaster_type || "Alert"}: ${alert.area_description || "India"}`,
      detail: alert.warning_message || "Official warning in force",
      alertLevel: color ? color[0].toUpperCase() + color.slice(1) : "",
      time: parseIstDate(alert.effective_start_time)?.toISOString() || null,
      distanceKm: Math.max(0, Math.round(distance - reach)),
      latitude,
      longitude,
      source: alert.alert_source ? `SACHET · ${alert.alert_source}` : "SACHET",
      url: `https://sachet.ndma.gov.in/cap_public_website/FetchXMLFile?identifier=${encodeURIComponent(alert.identifier)}`,
    }];
  });
}
