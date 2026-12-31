import assert from "node:assert/strict";
import test from "node:test";
import { distanceKm, validCoordinates } from "../app/lib/geo.js";
import { hazardType, parseIstDate, sachetEvents } from "../app/lib/sachet.js";
import { validPushEndpoint, worthNotifying } from "../app/lib/pushSubscription.js";

const bhubaneswar = { latitude: 20.2961, longitude: 85.8245 };
const alert = { identifier: 1, centroid: "85.83,19.81", area_covered: "3000", disaster_type: "Cyclone", severity_color: "red", area_description: "Puri", warning_message: "Warning", effective_start_time: "Wed Dec 30 17:30:00 IST 2026", effective_end_time: "Thu Dec 31 17:30:00 IST 2026" };
const before = new Date("2026-12-31T00:00:00Z");

test("distance and coordinate validation", () => {
  assert.ok(Math.abs(distanceKm(20.2961, 85.8245, 19.8135, 85.8312) - 54) < 2);
  assert.equal(validCoordinates(91, 0), false);
  assert.equal(validCoordinates(NaN, 0), false);
});

test("SACHET dates are read as India time", () => {
  assert.equal(parseIstDate("Wed Dec 30 17:30:00 IST 2026").toISOString(), "2026-12-30T12:00:00.000Z");
  assert.equal(parseIstDate("soon"), null);
});

test("SACHET alerts are filtered by area, distance and expiry", () => {
  const [event] = sachetEvents([alert], bhubaneswar, 100, before);
  assert.equal(event.type, "TC");
  assert.equal(event.alertLevel, "Red");
  assert.equal(sachetEvents([alert], { latitude: 28.6, longitude: 77.2 }, 500, before).length, 0);
  assert.equal(sachetEvents([alert], bhubaneswar, 100, new Date("2027-01-02")).length, 0);
  assert.throws(() => sachetEvents({ error: true }, bhubaneswar, 100));
  assert.equal(hazardType("Lightning"), "Lightning");
});

test("only browser push services are accepted", () => {
  assert.ok(validPushEndpoint("https://fcm.googleapis.com/fcm/send/abc"));
  assert.ok(validPushEndpoint("https://web.push.apple.com/abc"));
  for (const bad of ["http://fcm.googleapis.com/a", "https://localhost/a", "https://fcm.googleapis.com.evil.test/a", "https://fcm.googleapis.com:8443/a", "nope"]) assert.equal(validPushEndpoint(bad), false, bad);
});

test("yellow Indian weather warnings do not send push notifications", () => {
  assert.equal(worthNotifying({ id: "sachet-1", alertLevel: "Yellow" }), false);
  assert.equal(worthNotifying({ id: "sachet-1", alertLevel: "Orange" }), true);
  assert.equal(worthNotifying({ id: "usgs-1", alertLevel: "" }), true);
});

test("OSDMA shelter page is parsed and bad rows are dropped", async () => {
  const { parseShelterPage } = await import("../app/lib/osdma.js");
  const html = `var shelters1 = [ {"name" : "PUTINA", "lat" : 21.71, "lon" : 87.36, "district" : "KHURDA", "block" : "PUTINA", "village" : "BHOGARAI", "shelter" : "MCS", "location" : "PUTINA" }, {"name" : "X", "lat" : 0, "lon" : 0, "district" : "PURI" }, {broken}, ];`;
  const rows = parseShelterPage(html);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0], { name: "Putina", district: "Khordha", address: "Putina, Bhogarai", type: "MCS", lat: 21.71, lon: 87.36 });
  assert.equal(rows[1].lat, null);
  assert.deepEqual(parseShelterPage("<html></html>"), []);
});
