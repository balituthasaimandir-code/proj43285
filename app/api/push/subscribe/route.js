import { createHash } from "node:crypto";
import { validCoordinates } from "../../../lib/geo.js";
import { getNearbyHazards } from "../../../lib/hazards.js";
import { pushConfigured, redisCommand } from "../../../lib/pushStore.js";
import { validPushEndpoint, validSubscription } from "../../../lib/pushSubscription.js";
import { allowRequest, tooMany } from "../../../lib/rateLimit.js";

export const dynamic = "force-dynamic";

function subscriptionId(endpoint) {
  return createHash("sha256").update(endpoint).digest("hex");
}

export async function POST(request) {
  if (!(await allowRequest(request, "subscribe", 10, 600))) return tooMany();
  if (!pushConfigured()) return Response.json({ error: "Background push is not configured yet." }, { status: 503 });
  try {
    const body = await request.json();
    const { subscription } = body;
    if (!validSubscription(subscription) || !validCoordinates(body.latitude, body.longitude)) {
      return Response.json({ error: "A valid push subscription and location are required." }, { status: 400 });
    }
    // About 1 km precision is enough for a 500 km radius.
    const latitude = Math.round(body.latitude * 100) / 100;
    const longitude = Math.round(body.longitude * 100) / 100;
    const id = subscriptionId(subscription.endpoint);
    let knownEventIds = null;
    try { knownEventIds = (await getNearbyHazards({ latitude, longitude, radiusKm: 500 })).events.map((event) => event.id); }
    catch {}
    const record = { subscription, latitude, longitude, radiusKm: 500, knownEventIds, createdAt: new Date().toISOString() };
    await redisCommand(["SET", `saferoute:push:sub:${id}`, JSON.stringify(record)]);
    await redisCommand(["SADD", "saferoute:push:subscriptions", id]);
    return Response.json({ ok: true, radiusKm: 500 });
  } catch {
    return Response.json({ error: "Could not save the notification subscription." }, { status: 503 });
  }
}

export async function DELETE(request) {
  if (!(await allowRequest(request, "unsubscribe", 20, 600))) return tooMany();
  if (!pushConfigured()) return Response.json({ ok: true });
  try {
    const { endpoint } = await request.json();
    if (!validPushEndpoint(endpoint)) return Response.json({ error: "A valid subscription endpoint is required." }, { status: 400 });
    const id = subscriptionId(endpoint);
    await Promise.all([
      redisCommand(["DEL", `saferoute:push:sub:${id}`]),
      redisCommand(["SREM", "saferoute:push:subscriptions", id]),
    ]);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Could not remove the notification subscription." }, { status: 503 });
  }
}
