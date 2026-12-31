import { timingSafeEqual } from "node:crypto";
import { sendNotification, setVapidDetails } from "web-push";
import { getNearbyHazards } from "../../../lib/hazards.js";
import { pushConfigured, redisCommand } from "../../../lib/pushStore.js";
import { validSubscription, worthNotifying } from "../../../lib/pushSubscription.js";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function authorized(request, secret) {
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(request.headers.get("authorization") || "");
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export async function POST(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !authorized(request, secret)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!pushConfigured()) return Response.json({ error: "Background push is not configured." }, { status: 503 });

  setVapidDetails(process.env.VAPID_SUBJECT || "mailto:saferouteplus@users.noreply.github.com", process.env.VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
  let ids;
  try { ids = await redisCommand(["SMEMBERS", "saferoute:push:subscriptions"]); }
  catch { return Response.json({ error: "Could not read push subscriptions." }, { status: 503 }); }

  let checked = 0;
  let sent = 0;
  let failed = 0;
  const feeds = new Map(); // subscribers in the same place share one lookup
  async function scan(id) {
    const key = `saferoute:push:sub:${id}`;
    try {
      const stored = await redisCommand(["GET", key]);
      if (!stored) { await redisCommand(["SREM", "saferoute:push:subscriptions", id]); return; }
      const record = JSON.parse(stored);
      if (!validSubscription(record.subscription)) {
        await redisCommand(["DEL", key]);
        await redisCommand(["SREM", "saferoute:push:subscriptions", id]);
        return;
      }
      const place = `${record.latitude},${record.longitude}`;
      if (!feeds.has(place)) feeds.set(place, getNearbyHazards({ latitude: record.latitude, longitude: record.longitude, radiusKm: 500 }));
      const data = await feeds.get(place);
      if (!Object.values(data.sources).some(Boolean)) throw new Error("Hazard feeds unavailable");
      checked += 1;
      const events = data.events.filter(worthNotifying);
      const eventIds = events.map((event) => event.id);

      if (!Array.isArray(record.knownEventIds)) {
        record.knownEventIds = eventIds;
        await redisCommand(["SET", key, JSON.stringify(record)]);
        return;
      }

      const known = new Set(record.knownEventIds);
      const newEvents = events.filter((event) => !known.has(event.id)).slice(0, 5);
      for (const event of newEvents) {
        const payload = JSON.stringify({
          title: "Nearby hazard report",
          body: `${event.name}: ${event.detail}. About ${event.distanceKm} km from your saved location.`,
          url: "/?notification=hazard",
          tag: event.id,
        });
        try {
          await sendNotification(record.subscription, payload, { TTL: 300 });
          known.add(event.id);
          sent += 1;
        } catch (error) {
          if (error.statusCode === 404 || error.statusCode === 410) {
            await redisCommand(["DEL", key]);
            await redisCommand(["SREM", "saferoute:push:subscriptions", id]);
            break;
          }
          failed += 1;
        }
      }
      record.knownEventIds = [...known].slice(-500);
      await redisCommand(["SET", key, JSON.stringify(record)]);
    } catch {
      failed += 1;
    }
  }
  const queue = ids || [];
  for (let i = 0; i < queue.length; i += 20) await Promise.all(queue.slice(i, i + 20).map(scan));
  return Response.json({ ok: true, checked, sent, failed, checkedAt: new Date().toISOString() });
}
