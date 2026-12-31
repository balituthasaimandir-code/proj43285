import { validCoordinates } from "../../lib/geo.js";
import { getNearbyHazards } from "../../lib/hazards.js";
import { allowRequest, tooMany } from "../../lib/rateLimit.js";

export async function GET(request) {
  if (!(await allowRequest(request, "nearby", 120, 600))) return tooMany();
  const params = new URL(request.url).searchParams;
  const latitude = Number(params.get("lat") ?? NaN);
  const longitude = Number(params.get("lon") ?? NaN);
  const radiusKm = Number(params.get("radius"));
  if (!validCoordinates(latitude, longitude) || ![100, 250, 500].includes(radiusKm)) {
    return Response.json({ error: "Choose a valid location and a radius of 100, 250 or 500 km." }, { status: 400 });
  }
  const { events, sources } = await getNearbyHazards({ latitude, longitude, radiusKm });
  return Response.json({ events, radiusKm, updatedAt: new Date().toISOString(), sources }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
}
