import { timingSafeEqual } from "node:crypto";

const WINDOW_MS = 15 * 60 * 1000;
const publicLimit = new Map();
const adminLimit = new Map();

function clientIp(request) {
  return request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

function isAllowed(map, key, max) {
  const now = Date.now();
  const entry = map.get(key);
  if (!entry || now - entry.startedAt >= WINDOW_MS) {
    map.set(key, { startedAt: now, count: 1 });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count += 1;
  return true;
}

function isLimited(map, key, max) {
  const entry = map.get(key);
  if (!entry) return false;
  if (Date.now() - entry.startedAt >= WINDOW_MS) { map.delete(key); return false; }
  return entry.count >= max;
}

function recordFailedAdminAttempt(key) {
  const now = Date.now();
  const entry = adminLimit.get(key);
  if (!entry || now - entry.startedAt >= WINDOW_MS) adminLimit.set(key, { startedAt: now, count: 1 });
  else entry.count += 1;
}

function configured() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? { url, key } : null;
}

function isAdmin(request) {
  const expected = process.env.FEEDBACK_ADMIN_PASSWORD || "";
  const received = request.headers.get("x-feedback-admin-password") || "";
  if (!expected || !received) return false;
  const expectedBytes = Buffer.from(expected);
  const receivedBytes = Buffer.from(received);
  return expectedBytes.length === receivedBytes.length && timingSafeEqual(expectedBytes, receivedBytes);
}

async function supabaseRequest(config, path, options = {}) {
  return fetch(`${config.url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
}

export async function POST(request) {
  if (!isAllowed(publicLimit, clientIp(request), 5)) {
    return Response.json({ error: "Please wait a little before sending more feedback." }, { status: 429 });
  }
  const config = configured();
  if (!config) return Response.json({ error: "The private feedback inbox is not configured yet." }, { status: 503 });

  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: "Please submit a rating and optional comment." }, { status: 400 }); }
  const rating = Number(body.rating);
  const comment = typeof body.comment === "string" ? body.comment.trim().slice(0, 500) : "";
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return Response.json({ error: "Choose a rating from 1 to 5 stars." }, { status: 400 });
  }

  try {
    const response = await supabaseRequest(config, "app_feedback", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ rating, comment }),
    });
    if (!response.ok) {
      console.error("Feedback database insert failed:", response.status);
      return Response.json({ error: "Feedback could not be saved right now. Please try again later." }, { status: 502 });
    }
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Feedback could not be saved right now. Please try again later." }, { status: 502 });
  }
}

export async function GET(request) {
  const ip = clientIp(request);
  const limitKey = `get:${ip}`;
  if (isLimited(adminLimit, limitKey, 10)) return Response.json({ error: "Too many attempts. Please wait and try again." }, { status: 429 });
  if (!isAdmin(request)) { recordFailedAdminAttempt(limitKey); return Response.json({ error: "Password not accepted." }, { status: 401 }); }
  const config = configured();
  if (!config) return Response.json({ error: "The private feedback inbox is not configured yet." }, { status: 503 });

  try {
    const requestedLimit = Number(new URL(request.url).searchParams.get("limit")) || 500;
    const requestedOffset = Number(new URL(request.url).searchParams.get("offset")) || 0;
    const limit = Math.min(500, Math.max(1, Math.floor(requestedLimit)));
    const offset = Math.max(0, Math.floor(requestedOffset));
    const query = new URLSearchParams({ select: "id,rating,comment,created_at", order: "created_at.desc,id.desc", limit: String(limit), offset: String(offset) });
    const response = await supabaseRequest(config, `app_feedback?${query.toString()}`);
    if (!response.ok) {
      console.error("Feedback database read failed:", response.status);
      return Response.json({ error: "Could not load feedback right now." }, { status: 502 });
    }
    const reviews = await response.json();
    return Response.json({ reviews }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not load feedback right now." }, { status: 502 });
  }
}

export async function DELETE(request) {
  const ip = clientIp(request);
  const limitKey = `delete:${ip}`;
  if (isLimited(adminLimit, limitKey, 10)) return Response.json({ error: "Too many attempts. Please wait and try again." }, { status: 429 });
  if (!isAdmin(request)) { recordFailedAdminAttempt(limitKey); return Response.json({ error: "Password not accepted." }, { status: 401 }); }
  const config = configured();
  if (!config) return Response.json({ error: "The private feedback inbox is not configured yet." }, { status: 503 });

  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: "Choose a review to delete." }, { status: 400 }); }
  if (typeof body.id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.id)) {
    return Response.json({ error: "Review ID is not valid." }, { status: 400 });
  }
  try {
    const response = await supabaseRequest(config, `app_feedback?id=eq.${encodeURIComponent(body.id)}`, {
      method: "DELETE",
      headers: { Prefer: "return=minimal" },
    });
    if (!response.ok) {
      console.error("Feedback database delete failed:", response.status);
      return Response.json({ error: "Could not delete that feedback." }, { status: 502 });
    }
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not delete that feedback." }, { status: 502 });
  }
}
