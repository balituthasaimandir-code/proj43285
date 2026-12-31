import { allowRequest, tooMany } from "../../lib/rateLimit.js";
import { getShelters } from "../../lib/shelters.js";

export async function GET(request) {
  if (!(await allowRequest(request, "shelters", 60, 600))) return tooMany();
  const data = await getShelters();
  return Response.json(data, { headers: { "Cache-Control": data.live ? "public, s-maxage=3600, stale-while-revalidate=86400" : "no-store" } });
}
