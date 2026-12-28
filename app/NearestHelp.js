"use client";
import { useState } from "react";

const CATEGORIES = [
  ["hospital", "🏥", { en: "Hospital", hi: "अस्पताल", or: "ଡାକ୍ତରଖାନା" }],
  ["police", "🚓", { en: "Police", hi: "पुलिस", or: "ପୋଲିସ" }],
  ["fire", "🚒", { en: "Fire Station", hi: "अग्निशमन केंद्र", or: "ଅଗ୍ନିଶମ କେନ୍ଦ୍ର" }],
  ["shelter", "🏠", { en: "Shelter", hi: "आश्रय", or: "ଆଶ୍ରୟସ୍ଥଳ" }],
];
const COPY = {
  en: { title: "Nearest Help Near You", warning: "Nearest place may be closed or data may be old. Please call first if possible.", location: "Allow Location", denied: "Location is unavailable. Allow location access or enter an area or city.", area: "Area or city name", search: "Search area", wider: "Searching wider area...", empty: "No place found nearby. Try another area.", offline: "Internet needed for nearest help. Emergency numbers still work offline: 112.", call: "Call", directions: "Directions", km: "km away", mins: "about min", permission: "Location permission was denied. Allow it in browser settings and try again." },
  hi: { title: "आपके पास सहायता", warning: "नज़दीकी जगह बंद हो सकती है या जानकारी पुरानी हो सकती है। संभव हो तो पहले कॉल करें।", location: "लोकेशन की अनुमति दें", denied: "लोकेशन उपलब्ध नहीं है। अनुमति दें या क्षेत्र/शहर लिखें।", area: "क्षेत्र या शहर का नाम", search: "क्षेत्र खोजें", wider: "बड़ा क्षेत्र खोज रहे हैं...", empty: "पास में जगह नहीं मिली। दूसरा क्षेत्र खोजें।", offline: "नज़दीकी सहायता के लिए इंटरनेट चाहिए। आपातकालीन नंबर ऑफलाइन भी काम करता है: 112।", call: "कॉल", directions: "रास्ता देखें", km: "किमी दूर", mins: "लगभग मिनट", permission: "लोकेशन की अनुमति नहीं मिली। ब्राउज़र सेटिंग में अनुमति दें और फिर कोशिश करें।" },
  or: { title: "ଆପଣଙ୍କ ନିକଟରେ ସହାୟତା", warning: "ନିକଟସ୍ଥ ସ୍ଥାନ ବନ୍ଦ ଥାଇପାରେ କିମ୍ବା ତଥ୍ୟ ପୁରୁଣା ହୋଇପାରେ। ସମ୍ଭବ ହେଲେ ପ୍ରଥମେ ଫୋନ୍ କରନ୍ତୁ।", location: "ଅବସ୍ଥାନ ଅନୁମତି ଦିଅନ୍ତୁ", denied: "ଅବସ୍ଥାନ ମିଳୁନାହିଁ। ଅନୁମତି ଦିଅନ୍ତୁ କିମ୍ବା ଅଞ୍ଚଳ/ସହର ଲେଖନ୍ତୁ।", area: "ଅଞ୍ଚଳ କିମ୍ବା ସହର", search: "ଅଞ୍ଚଳ ଖୋଜନ୍ତୁ", wider: "ବଡ଼ ଅଞ୍ଚଳ ଖୋଜୁଛି...", empty: "ନିକଟରେ ସ୍ଥାନ ମିଳିଲା ନାହିଁ। ଅନ୍ୟ ଅଞ୍ଚଳ ଖୋଜନ୍ତୁ।", offline: "ନିକଟସ୍ଥ ସହାୟତା ପାଇଁ ଇଣ୍ଟରନେଟ୍ ଦରକାର। ଜରୁରୀ ନମ୍ବର 112 ଅଫଲାଇନରେ ମଧ୍ୟ କାମ କରେ।", call: "କଲ୍", directions: "ଦିଗ ଦେଖନ୍ତୁ", km: "କିମି ଦୂରେ", mins: "ପ୍ରାୟ ମିନିଟ୍", permission: "ଅବସ୍ଥାନ ଅନୁମତି ମିଳିଲା ନାହିଁ। ବ୍ରାଉଜର ସେଟିଂରେ ଅନୁମତି ଦେଇ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।" },
};

export default function NearestHelp({ language = "en" }) {
  const text = COPY[language] || COPY.en;
  const [category, setCategory] = useState("");
  const [places, setPlaces] = useState([]);
  const [status, setStatus] = useState("");
  const [area, setArea] = useState("");
  const [origin, setOrigin] = useState(null);
  const [busy, setBusy] = useState(false);
  async function search(type, location, isArea = false) {
    if (!navigator.onLine) { setStatus(text.offline); return; }
    setCategory(type); setPlaces([]); setBusy(true); setStatus("");
    const radii = [5000, 15000, 30000];
    try {
      for (let i = 0; i < radii.length; i += 1) {
        if (i > 0) setStatus(text.wider);
        const params = new URLSearchParams({ type, radius: String(radii[i]) });
        if (isArea) params.set("area", location);
        else { params.set("lat", String(location.latitude)); params.set("lon", String(location.longitude)); }
        const response = await fetch(`/api/nearest-help?${params}`);
        if (!response.ok) throw new Error("lookup");
        const data = await response.json();
        if (data.origin) setOrigin(data.origin);
        if (data.places?.length) { setPlaces(data.places); setStatus(""); return; }
      }
      setStatus(text.empty);
    } catch { setStatus(navigator.onLine ? text.empty : text.offline); }
    finally { setBusy(false); }
  }
  function locate(type) {
    if (!navigator.geolocation) { setCategory(type); setStatus(text.denied); return; }
    setStatus(""); setBusy(true);
    navigator.geolocation.getCurrentPosition((position) => {
      const point = { latitude: position.coords.latitude, longitude: position.coords.longitude };
      setOrigin({ lat: point.latitude, lon: point.longitude });
      search(type, point);
    }, () => { setBusy(false); setCategory(type); setStatus(text.permission); }, { enableHighAccuracy: true, timeout: 12000 });
  }
  function directions(place) {
    const from = origin ? `${origin.lat},${origin.lon}` : "";
    window.open(`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${place.latitude},${place.longitude}&travelmode=driving`, "_blank", "noopener,noreferrer");
  }
  return <section className="nearest-help panel">
    <h2>{text.title}</h2>
    <p className="nearest-warning">{text.warning}</p>
    <div className="nearest-categories">{CATEGORIES.map(([key, icon, names]) => <button key={key} type="button" disabled={busy} aria-pressed={category === key} onClick={() => locate(key)}><span aria-hidden="true">{icon}</span>{names[language] || names.en}</button>)}</div>
    {category && status && <p className="nearest-status" role="status">{status}</p>}
    {category && (status === text.permission || status === text.denied) && <button type="button" className="ghost" disabled={busy} onClick={() => locate(category)}>{text.location}</button>}
    {category && (status === text.permission || status === text.denied) && <form className="nearest-area" onSubmit={(event) => { event.preventDefault(); if (area.trim()) search(category, area.trim(), true); }}><label htmlFor="nearest-area">{text.area}</label><input id="nearest-area" value={area} onChange={(event) => setArea(event.target.value)} required/><button type="submit" disabled={busy}>{text.search}</button></form>}
    {busy && <p className="nearest-status" role="status">{text.wider}</p>}
    {places.map((place) => <article className="nearest-place" key={place.id}><strong>{place.name}</strong><span>{place.distanceKm} {text.km} · {Math.max(1, Math.round(place.distanceKm / 30 * 60))} {text.mins}</span>{place.address && <small>{place.address}</small>}<div>{place.phone && <a className="nearest-action" href={`tel:${place.phone}`}>{text.call}</a>}<button type="button" className="nearest-action" onClick={() => directions(place)}>{text.directions}</button></div></article>)}
    <small className="nearest-credit">Map data: OpenStreetMap contributors</small>
  </section>;
}
