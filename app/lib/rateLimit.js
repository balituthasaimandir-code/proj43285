import { createHash } from "node:crypto";
import { redisCommand, redisConfigured } from "./pushStore.js";

// Shared through Upstash Redis when configured; otherwise per server instance.
const memory = new Map();

function memoryHit(key, windowSeconds, amount) {
  const now = Date.now();
  let entry = memory.get(key);
  if (!entry || now >= entry.expiresAt) {
    if (memory.size > 5000) for (const [k, v] of memory) if (now >= v.expiresAt) memory.delete(k);
    entry = { count: 0, expiresAt: now + windowSeconds * 1000 };
    if (amount) memory.set(key, entry);
  }
  entry.count += amount;
  return entry.count;
}

function bucket(request, name) {
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return `saferoute:rl:${name}:${createHash("sha256").update(ip).digest("hex").slice(0, 24)}`;
}

export async function countHit(request, name, windowSeconds) {
  const key = bucket(request, name);
  if (redisConfigured()) {
    try {
      const count = await redisCommand(["INCR", key]);
      if (count === 1) await redisCommand(["EXPIRE", key, windowSeconds]);
      return count;
    } catch { /* fall back to memory */ }
  }
  return memoryHit(key, windowSeconds, 1);
}

export async function readHits(request, name, windowSeconds) {
  const key = bucket(request, name);
  if (redisConfigured()) {
    try { return Number(await redisCommand(["GET", key])) || 0; } catch { /* fall back */ }
  }
  return memoryHit(key, windowSeconds, 0);
}

export async function allowRequest(request, name, max, windowSeconds) {
  return (await countHit(request, name, windowSeconds)) <= max;
}

export function tooMany() {
  return Response.json({ code: "RATE_LIMITED", error: "Too many requests. Please wait a few minutes and try again." }, { status: 429, headers: { "Retry-After": "600" } });
}
