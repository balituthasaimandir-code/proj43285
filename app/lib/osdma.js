// Flood and cyclone shelters published by the Odisha State Disaster Management Authority.
// The list is embedded in the page's map script, so every record is validated before use.
export const OSDMA_URL = "https://www.osdma.org/shelter-locations/";

const DISTRICT_NAMES = { KHURDA: "Khordha", JAGATSINGPUR: "Jagatsinghpur", NABARANGAPUR: "Nabarangpur", SONEPUR: "Subarnapur", BARAGARH: "Bargarh", NUAPARA: "Nuapada", KEONJHAR: "Kendujhar" };

function titleCase(value) {
  return String(value || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/(^|[\s(\-./])([a-z])/g, (_, before, letter) => before + letter.toUpperCase());
}

export function parseShelterPage(html) {
  const start = html.indexOf("var shelters1 = [");
  if (start < 0) return [];
  const block = html.slice(start, html.indexOf("];", start));
  return (block.match(/\{[^{}]*\}/g) || []).flatMap((text) => {
    let row;
    try { row = JSON.parse(text); } catch { return []; }
    const rawDistrict = String(row.district || "").trim().toUpperCase();
    const name = titleCase(row.name || row.location);
    if (!rawDistrict || !name) return [];
    const lat = Number(row.lat), lon = Number(row.lon);
    const inOdisha = lat > 17.5 && lat < 22.8 && lon > 81.2 && lon < 87.6;
    const places = [...new Set([row.location, row.village, row.block].map(titleCase).filter(Boolean))];
    return [{
      name,
      district: DISTRICT_NAMES[rawDistrict] || titleCase(rawDistrict),
      address: places.join(", "),
      type: String(row.shelter || "").trim(),
      lat: inOdisha ? Math.round(lat * 1e6) / 1e6 : null,
      lon: inOdisha ? Math.round(lon * 1e6) / 1e6 : null,
    }];
  });
}
