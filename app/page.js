"use client";
import { useEffect, useRef, useState } from "react";
import { CONTACTS, GUIDES, KIT } from "./data";
import InstallApp from "./InstallApp";
import NearestHelp from "./NearestHelp";
import EmergencyContacts from "./EmergencyContacts";
import OfflinePack from "./OfflinePack";
import EmergencyHelplines, { HELPLINE_SOURCES } from "./EmergencyHelplines";
import ShelterList from "./ShelterList";
import FirstAid from "./FirstAid";
import SchoolMode from "./SchoolMode";
import { LANGUAGES, LanguageContext, Localize, translate, useLanguage } from "./i18n";

const TABS = [["sos", "SOS"], ["radar", "Radar"], ["guides", "Guides"], ["kit", "Go-bag"], ["about", "About"]];

function Sos() {
  const { tx, lang } = useLanguage();
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [locationLink, setLocationLink] = useState("");
  const [sosCountdown, setSosCountdown] = useState(null);
  const [sosCallReady, setSosCallReady] = useState(false);
  useEffect(() => {
    if (sosCountdown === null) return undefined;
    const timer = window.setTimeout(() => {
      if (sosCountdown <= 1) {
        setSosCountdown(null);
        setSosCallReady(true);
      } else setSosCountdown(sosCountdown - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [sosCountdown]);
  async function copyMessage(withLocation) {
    let text = "EMERGENCY! I need immediate help. Please send assistance.";
    if (withLocation && navigator.geolocation) {
      try {
        const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { timeout: 8000 }));
        text += ` My location: https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
      } catch { setStatus("Could not get your location. Copied the message without it."); }
    }
    setMessage(text);
    try { await navigator.clipboard.writeText(text); setStatus((s) => s || "Message copied. Paste it into a text or chat."); }
    catch { setStatus("Copy failed. Select and copy the message below."); }
  }
  async function shareLocation() {
    if (!navigator.geolocation) { setStatus("Location is unavailable on this device."); return; }
    setStatus("Getting your location…");
    navigator.geolocation.getCurrentPosition(async (position) => {
      const url = `https://maps.google.com/?q=${position.coords.latitude},${position.coords.longitude}`;
      setLocationLink(url);
      try {
        if (navigator.share) {
          await navigator.share({ title: "My current location", text: "Here is my current location. Please send help if needed.", url });
          setStatus("Location shared.");
        } else {
          await navigator.clipboard.writeText(url);
          setStatus("Map link copied. Paste it into a message to share your location.");
        }
      } catch (error) {
        if (error.name === "AbortError") { setStatus("Sharing cancelled. You can still open or copy the map link below."); return; }
        setStatus("Could not open sharing. Copy or open the map link below.");
      }
    }, () => setStatus("Could not get your location. Allow location access and try again."), { enableHighAccuracy: true, timeout: 12000 });
  }
  const [note, setNote] = useState("");
  useEffect(() => { setNote(localStorage.getItem("saferoute-note") || ""); }, []);
  function saveNote(value) { setNote(value); try { localStorage.setItem("saferoute-note", value); } catch {} }
  return <Localize><>
    <section className="hero emergency-hero">
      <div><span className="eyebrow">NEED HELP NOW?</span><h2>Emergency help</h2><p>Call the national emergency number or choose a service below.</p></div>
      <div className="sos-action">{sosCallReady ? <a className="sos-button" href={`tel:${CONTACTS.find((c) => c.primary)?.number || "112"}`}><span aria-hidden>☎</span> TAP TO CALL <small>{CONTACTS.find((c) => c.primary)?.number || "112"}</small></a> : <button className="sos-button" type="button" onClick={() => { setSosCallReady(false); setSosCountdown(3); }} aria-label="Start a three-second countdown before opening the emergency dialer"><span aria-live="assertive">{sosCountdown ?? "☎"}</span>{sosCountdown === null ? <>CALL SOS <small>{CONTACTS.find((c) => c.primary)?.number || "112"}</small></> : <>GET READY<small>112</small></>}</button>}{sosCountdown !== null && <button className="ghost sos-cancel" type="button" onClick={() => setSosCountdown(null)}>Cancel</button>}{sosCallReady && <p className="sos-call-hint">Tap the button to open your phone dialer, then tap Call. <button className="ghost sos-cancel" type="button" onClick={() => setSosCallReady(false)}>Cancel</button></p>}</div>
    </section>
    <a className="shelter-shortcut" href="#odisha-shelter-list">🏠 {lang === "hi" ? "ओडिशा आश्रय सूची" : lang === "or" ? "ଓଡ଼ିଶା ଆଶ୍ରୟ ତାଲିକା" : lang === "te" ? "ఒడిశా ఆశ్రయాల జాబితా" : lang === "ta" ? "ஒடிசா தங்குமிடப் பட்டியல்" : lang === "bn" ? "ওড়িশার আশ্রয়তালিকা" : lang === "mr" ? "ओडिशा निवारा यादी" : "Odisha Shelter List"}</a>
    <a className="first-aid-shortcut" href="#first-aid-cards">🩹 {lang === "hi" ? "प्राथमिक उपचार त्वरित कार्ड" : lang === "or" ? "ପ୍ରାଥମିକ ଚିକିତ୍ସା ଶୀଘ୍ର କାର୍ଡ" : lang === "te" ? "ప్రథమ చికిత్స త్వరిత కార్డులు" : lang === "ta" ? "முதலுதவி விரைவு அட்டைகள்" : lang === "bn" ? "প্রাথমিক চিকিৎসার দ্রুত কার্ড" : lang === "mr" ? "प्रथमोपचार झटपट कार्ड" : "First-Aid Quick Cards"}</a>
    <EmergencyHelplines language={lang}/>
    <NearestHelp language={lang}/>
    <ShelterList language={lang}/>
    <EmergencyContacts language={lang}/>
    <FirstAid language={lang}/>
    <section className="panel"><h2>Generate an SOS message</h2><p>Copy a ready-made distress message to share with family or responders.</p><div className="row"><button onClick={() => copyMessage(true)}>Copy with my location</button><button className="ghost" onClick={() => copyMessage(false)}>Copy message only</button></div><p role="status" className="status">{status}</p>{message && <pre className="msg">{message}</pre>}<div className="row"><button className="ghost" onClick={shareLocation}>Share my location</button></div>{locationLink && <p className="status"><a href={locationLink} target="_blank" rel="noreferrer">Open my location in Maps</a></p>}</section>
    <section className="panel"><h2>My emergency note</h2><p>Save important details on this device, such as a meeting point or medical information.</p><label className="note-label" htmlFor="emergency-note">Your note <span>Saved automatically</span></label><textarea id="emergency-note" value={note} onChange={(e) => saveNote(e.target.value)} placeholder="Type your emergency details here…" rows={4}/></section>
  </></Localize>;
}

function Radar({ onOpenGuides }) {
  const { tx, lang } = useLanguage();
  const [position, setPosition] = useState(null);
  const [radiusKm, setRadiusKm] = useState(100);
  const [events, setEvents] = useState([]);
  const [checkedAt, setCheckedAt] = useState(null);
  const [sources, setSources] = useState(null);
  const [status, setStatus] = useState("Share your location to check current reports near you.");
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [weather, setWeather] = useState(null);
  const [weatherUpdatedAt, setWeatherUpdatedAt] = useState(null);
  const [weatherStatus, setWeatherStatus] = useState("");
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherRefreshKey, setWeatherRefreshKey] = useState(0);
  const [areaInput, setAreaInput] = useState("");
  const [areaName, setAreaName] = useState("");
  const [areaError, setAreaError] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("saferoute-alert-settings") || "null");
      if (saved?.enabled) setPosition({ latitude: saved.latitude, longitude: saved.longitude });
      else { const areaSaved = JSON.parse(localStorage.getItem("saferoute-radar-area") || "null"); if (areaSaved?.latitude) { setPosition({ latitude: areaSaved.latitude, longitude: areaSaved.longitude }); setAreaName(areaSaved.name || ""); } }
    } catch {}
  }, []);

  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    setOffline(!navigator.onLine);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => { window.removeEventListener("online", onOnline); window.removeEventListener("offline", onOffline); };
  }, []);

  function locate() {
    if (!navigator.geolocation) { setStatus("Location is unavailable on this device."); return; }
    setStatus("Finding your location...");
    navigator.geolocation.getCurrentPosition((p) => setPosition({ latitude: p.coords.latitude, longitude: p.coords.longitude }), () => setStatus("Location permission was unavailable. Allow location to find reports near you."), { enableHighAccuracy: true, timeout: 10000 });
  }

  async function searchArea(event) {
    event.preventDefault();
    const query = areaInput.trim();
    if (!query) return;
    if (!navigator.onLine) { setAreaError("Internet is needed to search an area."); return; }
    setAreaError("Searching area...");
    try {
      const params = new URLSearchParams({ type: "locate", radius: "5000", area: query });
      const response = await fetch(`/api/nearest-help?${params}`);
      const result = await response.json();
      if (!response.ok || !result.origin) { setAreaError("Area not found. Check spelling and try again."); return; }
      setAreaName(query);
      setPosition({ latitude: result.origin.lat, longitude: result.origin.lon });
      try { localStorage.setItem("saferoute-radar-area", JSON.stringify({ latitude: result.origin.lat, longitude: result.origin.lon, name: query })); } catch {}
      setAreaError("");
    } catch { setAreaError(navigator.onLine ? "Area not found. Check spelling and try again." : "Internet is needed to search an area."); }
  }

  useEffect(() => {
    if (!position) return undefined;
    const key = `saferoute-nearby-${radiusKm}-${position.latitude.toFixed(2)}-${position.longitude.toFixed(2)}`;
    let active = true;
    const controller = new AbortController();
    setEvents([]);
    setCheckedAt(null);
    setSources(null);
    let cachedCheckedAt = null;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved?.events) {
        cachedCheckedAt = saved.checkedAt;
        setEvents(saved.events);
        setCheckedAt(saved.checkedAt);
        setSources(saved.sources);
        setStatus("Showing the last saved reports while checking for updates.");
      }
    } catch {}

    async function refresh() {
      if (!navigator.onLine) {
        setStatus(cachedCheckedAt ? `Offline — last updated ${new Date(cachedCheckedAt).toLocaleString()}` : "Offline — no saved alerts for this location yet.");
        return;
      }
      setLoading(true);
      try {
        const query = new URLSearchParams({ lat: position.latitude, lon: position.longitude, radius: radiusKm });
        const response = await fetch(`/api/nearby?${query}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Live hazard data is temporarily unavailable.");
        const result = await response.json();
        if (!active) return;
        setEvents(result.events || []);
        setCheckedAt(result.updatedAt);
        cachedCheckedAt = result.updatedAt;
        setSources(result.sources);
        const hasSource = result.sources?.gdacs || result.sources?.usgs;
        const message = !hasSource ? "Live sources are unavailable. Check the official alert links below." : result.sources.gdacs && result.sources.usgs ? "Nearby reports refreshed from both live sources." : "Nearby reports refreshed; one live source is unavailable.";
        setStatus(message);
        try { localStorage.setItem(key, JSON.stringify({ events: result.events || [], checkedAt: result.updatedAt, sources: result.sources })); } catch {}
      } catch (error) {
        if (!active || error.name === "AbortError") return;
        setStatus("Live data could not be reached. Showing any saved reports; check official alerts below.");
      } finally { if (active) setLoading(false); }
    }
    refresh();
    const timer = window.setInterval(refresh, 5 * 60 * 1000);
    return () => { active = false; controller.abort(); window.clearInterval(timer); };
  }, [position?.latitude, position?.longitude, radiusKm]);

  useEffect(() => {
    if (!position) return undefined;
    const key = `saferoute-weather-${position.latitude.toFixed(2)}-${position.longitude.toFixed(2)}`;
    let active = true;
    const controller = new AbortController();
    let cachedWeatherAt = null;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved?.weather) { cachedWeatherAt = saved.updatedAt; setWeather(saved.weather); setWeatherUpdatedAt(saved.updatedAt); }
    } catch {}
    async function refreshWeather() {
      if (!navigator.onLine) { setWeatherStatus(cachedWeatherAt ? `Offline — last updated ${new Date(cachedWeatherAt).toLocaleString()}` : "Offline — no saved weather for this location yet."); return; }
      setWeatherLoading(true);
      setWeatherStatus("Loading live forecast...");
      try {
        const query = new URLSearchParams({
          latitude: position.latitude,
          longitude: position.longitude,
          current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
          hourly: "temperature_2m,precipitation_probability,weather_code",
          daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
          forecast_days: "5",
          timezone: "auto",
        });
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Live weather is temporarily unavailable.");
        const data = await response.json();
        if (!active) return;
        const updatedAt = new Date().toISOString();
        setWeather(data);
        setWeatherUpdatedAt(updatedAt);
        cachedWeatherAt = updatedAt;
        setWeatherStatus("Live forecast updated.");
        try { localStorage.setItem(key, JSON.stringify({ weather: data, updatedAt })); } catch {}
      } catch (error) {
        if (!active || error.name === "AbortError") return;
        setWeatherStatus("Could not load live weather. Check your internet connection.");
      } finally { if (active) setWeatherLoading(false); }
    }
    refreshWeather();
    const timer = window.setInterval(refreshWeather, 30 * 60 * 1000);
    return () => { active = false; controller.abort(); window.clearInterval(timer); };
  }, [position?.latitude, position?.longitude, weatherRefreshKey]);

  function weatherDescription(code) {
    if (code === 0) return "Clear sky";
    if ([1, 2].includes(code)) return "Mostly clear / partly cloudy";
    if (code === 3) return "Overcast";
    if ([45, 48].includes(code)) return "Fog";
    if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain / showers";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
    if ([95, 96, 99].includes(code)) return "Thunderstorm";
    return "Weather conditions";
  }

  function weatherDayLabel(date, index) {
    if (index === 0) return "Today";
    return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, { weekday: "short" });
  }

  const typeInfo = { EQ: ["Earthquake", "〰️"], TC: ["Cyclone", "🌀"], FL: ["Flood", "🌊"], WF: ["Wildfire", "🔥"], VO: ["Volcano", "🌋"] };
  const locationUrl = position ? `https://maps.google.com/?q=${position.latitude},${position.longitude}` : "#";
  const rankAlert = (event) => {
    const level = String(event.alertLevel || "").toLowerCase();
    if (level.includes("red")) return 4;
    if (level.includes("orange")) return 3;
    if (level.includes("yellow")) return 2;
    if (level.includes("green")) return 1;
    const magnitude = Number(String(event.detail || "").match(/[\d.]+/)?.[0] || 0);
    return event.type === "EQ" ? (magnitude >= 6 ? 4 : magnitude >= 5 ? 3 : magnitude >= 4 ? 2 : 1) : 1;
  };
  const nearAlert = events.filter((event) => rankAlert(event) >= 2).sort((a, b) => rankAlert(b) - rankAlert(a))[0];
  const nearGuide = nearAlert?.type === "EQ" ? "Earthquake" : nearAlert?.type === "FL" ? "Flood" : nearAlert?.type === "TC" ? "Cyclone" : nearAlert?.type === "WF" ? "Fire" : "Earthquake";
  const offlineAlertLabel = lang === "hi" ? "ऑफलाइन — आखिरी अपडेट" : lang === "or" ? "ଅଫଲାଇନ୍ — ଶେଷ ଅପଡେଟ୍" : "Offline — last updated";
  const nearCopy = lang === "hi" ? { title: "अभी आपके पास", safe: "अभी आपके पास कोई गंभीर चेतावनी नहीं है। सुरक्षित रहें।", action: "अभी क्या करें", guide: "गाइड खोलें", empty: "अलर्ट देखने के लिए क्षेत्र खोजें या लोकेशन दें।", area: "शहर या क्षेत्र", placeholder: "भुवनेश्वर, कटक, पुरी...", search: "खोजें", locate: "मेरी लोकेशन", last: "आखिरी अपडेट", steps: ["आधिकारिक निर्देशों का पालन करें।", "खतरे से दूर सुरक्षित जगह पर जाएँ।", "आपातकाल में 112 पर कॉल करें।"] } : lang === "or" ? { title: "ଏବେ ଆପଣଙ୍କ ନିକଟରେ", safe: "ଏବେ ଆପଣଙ୍କ ନିକଟରେ ଗମ୍ଭୀର ସତର୍କତା ନାହିଁ। ସୁରକ୍ଷିତ ରୁହନ୍ତୁ।", action: "ଏବେ କଣ କରିବେ", guide: "ଗାଇଡ୍ ଖୋଲନ୍ତୁ", empty: "ସତର୍କତା ଦେଖିବାକୁ ଅଞ୍ଚଳ ଖୋଜନ୍ତୁ କିମ୍ବା ଅବସ୍ଥାନ ଦିଅନ୍ତୁ।", area: "ସହର କିମ୍ବା ଅଞ୍ଚଳ", placeholder: "ଭୁବନେଶ୍ୱର, କଟକ, ପୁରୀ...", search: "ଖୋଜନ୍ତୁ", locate: "ମୋ ଅବସ୍ଥାନ", last: "ଶେଷ ଅପଡେଟ୍", steps: ["ସରକାରୀ ନିର୍ଦ୍ଦେଶ ମାନନ୍ତୁ।", "ବିପଦଠାରୁ ଦୂରେ ସୁରକ୍ଷିତ ସ୍ଥାନକୁ ଯାଆନ୍ତୁ।", "ଜରୁରୀ ସମୟରେ 112 କୁ କଲ୍ କରନ୍ତୁ।"] } : { title: "Near You Now", safe: "No serious alert near you right now. Stay safe.", action: "What to do now", guide: "Open Guide", empty: "Search an area or use your location to check nearby alerts.", area: "Enter city or area", placeholder: "Bhubaneswar, Cuttack, Puri...", search: "Search", locate: "Use My Location", last: "Last updated", steps: ["Follow official instructions.", "Move to a safer place away from the hazard.", "Call 112 in an emergency."] };

  return <Localize><section>
    <div className="near-now-card" data-severity={nearAlert ? (rankAlert(nearAlert) >= 4 ? "danger" : rankAlert(nearAlert) === 3 ? "warning" : "watch") : "safe"}>
      <span className="eyebrow">{nearCopy.title}</span>
      {nearAlert ? <><h2>{nearAlert.type === "EQ" ? "Earthquake" : typeInfo[nearAlert.type]?.[0] || nearAlert.type}</h2><p><strong>{nearAlert.name}</strong>{nearAlert.time ? ` · ${new Date(nearAlert.time).toLocaleString()}` : ""}</p>{offline && checkedAt && <small>{offlineAlertLabel} {new Date(checkedAt).toLocaleString()}</small>}<h3>{nearCopy.action}</h3><ol>{nearCopy.steps.map((step) => <li key={step}>{step}</li>)}</ol><button type="button" className="near-guide-button" onClick={() => onOpenGuides(nearGuide)}>{nearCopy.guide}</button></> : position && sources && (sources.gdacs || sources.usgs) ? <><p className="near-safe-message">{nearCopy.safe}</p><small>{offline ? offlineAlertLabel : nearCopy.last} {checkedAt ? new Date(checkedAt).toLocaleString() : ""}</small></> : <p>{nearCopy.empty}</p>}
    </div>
    <form className="radar-area-search" onSubmit={searchArea}><label htmlFor="radar-area">{nearCopy.area}</label><div><input id="radar-area" value={areaInput} onChange={(event) => setAreaInput(event.target.value)} placeholder={nearCopy.placeholder}/><button type="submit">{nearCopy.search}</button></div><button type="button" className="ghost" onClick={() => { setAreaName(""); locate(); }}>{nearCopy.locate}</button>{areaError && <p role="status">{areaError}</p>}{areaName && <p role="status">{nearCopy.near} {areaName}</p>}</form>
    <div className="radar-head"><div><span className="eyebrow">LIVE HAZARD RADAR</span><h2>Nearby reported hazards</h2><p>Check official event reports around your current location.</p></div><div className="radar-art" aria-hidden="true"><span>⌖</span><i/><b/></div></div>
    <div className="panel radar-panel">
      <div className="radar-controls"><button onClick={locate}>{position ? "Refresh my location" : "Use my location"}</button><label>Search radius<select value={radiusKm} onChange={(e) => setRadiusKm(Number(e.target.value))}><option value={100}>100 km</option><option value={250}>250 km</option><option value={500}>500 km</option></select></label></div>
      <p role="status" className="status">{loading ? "Checking live reports..." : status}</p>
      {position && <div className="coords"><strong>Search centered near you</strong><span>{position.latitude.toFixed(4)}, {position.longitude.toFixed(4)} · {radiusKm} km</span><a href={locationUrl} target="_blank" rel="noreferrer">Open location in Maps</a></div>}
      {checkedAt && <p className="checked-at">Last checked {new Date(checkedAt).toLocaleString()}{offline ? " · Offline; reports may be stale" : ""}</p>}
      {position && <div className="hazard-results" aria-live="polite">
        {events.length ? events.map((event) => {
          const [label, icon] = typeInfo[event.type] || [event.type, "⚠️"];
          return <article className="hazard-card" key={event.id}><span className="hazard-icon" aria-hidden="true">{icon}</span><div className="hazard-info"><div className="hazard-title"><strong>{event.name}</strong>{event.alertLevel && <span className={`alert-tag alert-${event.alertLevel.toLowerCase()}`}>{event.alertLevel}</span>}</div><p>{label} · {event.detail}</p><small>{event.distanceKm} km away · {event.source}{event.time ? ` · ${new Date(event.time).toLocaleDateString()}` : ""}</small></div><a href={event.url} target="_blank" rel="noreferrer" aria-label={`View ${event.name} source`}>↗</a></article>;
        }) : position && !loading && <div className="empty-hazards"><strong>{offline ? "No saved reports are available for this area yet." : sources?.gdacs || sources?.usgs ? `No active reports found in ${radiusKm} km.` : "Live reports are temporarily unavailable."}</strong><p>This feed may not include every local warning. Check official alerts before making safety decisions.</p></div>}
      </div>}
      {sources && <p className="source-status">Sources: {sources.gdacs ? "GDACS global hazards" : "GDACS unavailable"} · {sources.usgs ? "USGS earthquakes" : "USGS unavailable"}</p>}
    </div>
    <section className="panel weather-panel" aria-labelledby="weather-title">
      <div className="weather-heading"><div><span className="eyebrow">LOCAL WEATHER</span><h2 id="weather-title">Live weather forecast</h2><p>Current conditions and a 5-day outlook for your location.</p></div><button type="button" className="ghost" onClick={() => setWeatherRefreshKey((value) => value + 1)} disabled={!position || weatherLoading}>{weatherLoading ? "Updating..." : "Refresh"}</button></div>
      {!position && <p className="status">Tap “Use my location” above to see your local weather.</p>}
      {weatherStatus && <p className="status" role="status">{weatherStatus}</p>}
      {weather?.current && <>
        <div className="weather-current"><div><strong>{Math.round(weather.current.temperature_2m)}°{weather.current_units?.temperature_2m || "C"}</strong><span>{weatherDescription(weather.current.weather_code)}</span></div><div className="weather-details"><span>Feels like {Math.round(weather.current.apparent_temperature)}°</span><span>Humidity {weather.current.relative_humidity_2m}%</span><span>Wind {Math.round(weather.current.wind_speed_10m)} km/h</span><span>Rain {weather.current.precipitation} mm</span></div></div>
        {weather.daily?.time?.length > 0 && <div className="weather-days">{weather.daily.time.map((date, index) => <article className="weather-day" key={date}><strong>{weatherDayLabel(date, index)}</strong><span>{weatherDescription(weather.daily.weather_code[index])}</span><b>{Math.round(weather.daily.temperature_2m_max[index])}° / {Math.round(weather.daily.temperature_2m_min[index])}°</b><small>Rain chance {weather.daily.precipitation_probability_max[index] ?? "—"}%</small></article>)}</div>}
        {weatherUpdatedAt && <p className="checked-at">Updated {new Date(weatherUpdatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · refreshes every 30 minutes</p>}
      </>}
      <p className="weather-source">Forecast by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>. Weather forecasts can change; follow official alerts for warnings.</p>
    </section>
    <NotificationControls position={position}/>
    <div className="notice"><strong>Reports are not predictions</strong><p>Earthquakes cannot currently be predicted. These feeds show reported events, not a forecast that a disaster will reach you. Distance is measured from the reported location and does not describe the affected area. Follow official instructions.</p><strong>Official India alerts</strong><p className="official-links"><a href="https://sachet.ndma.gov.in/" target="_blank" rel="noreferrer">NDMA SACHET alerts</a><a href="https://mausam.imd.gov.in/" target="_blank" rel="noreferrer">IMD weather warnings</a><a href="https://tsunami.incois.gov.in/" target="_blank" rel="noreferrer">INCOIS tsunami alerts</a><a href="https://www.gdacs.org/" target="_blank" rel="noreferrer">GDACS global alerts</a></p></div>
  </section></Localize>;
}

function base64UrlToBytes(value) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map((char) => char.charCodeAt(0)));
}

function NotificationControls({ position }) {
  const { tx } = useLanguage();
  const [configured, setConfigured] = useState(false);
  const [publicKey, setPublicKey] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try { setEnabled(!!JSON.parse(localStorage.getItem("saferoute-alert-settings") || "null")?.enabled); } catch {}
    fetch("/api/push/key").then(async (response) => {
      if (!response.ok) return;
      const data = await response.json();
      setConfigured(!!data.configured);
      setPublicKey(data.publicKey || "");
    }).catch(() => {});
  }, []);

  async function enable() {
    if (!position) { setMessage("Locate yourself first so alerts use the right area."); return; }
    if (!("Notification" in window) || !("serviceWorker" in navigator)) { setMessage("This browser does not support push notifications."); return; }
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") { setMessage("Allow notifications in browser settings to receive alerts."); return; }
      if (!configured || !publicKey) { setMessage("Background push service is not configured yet."); return; }
      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;
      if (!registration.pushManager) { setMessage("This browser does not support background push."); return; }
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64UrlToBytes(publicKey) });
      const latitude = Number(position.latitude.toFixed(2));
      const longitude = Number(position.longitude.toFixed(2));
      const response = await fetch("/api/push/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ subscription, latitude, longitude }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not save your alert settings.");
      localStorage.setItem("saferoute-alert-settings", JSON.stringify({ enabled: true, latitude, longitude, radiusKm: 500 }));
      setEnabled(true);
      setMessage("Automatic alerts are on. New reports within 500 km can notify you even when this app is closed.");
    } catch (error) { setMessage(error.message || "Could not enable notifications."); }
  }

  async function disable() {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const response = await fetch("/api/push/subscribe", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: subscription.endpoint }) });
        if (!response.ok) throw new Error("Could not turn alerts off on the server. Try again.");
        await subscription.unsubscribe();
      }
      localStorage.removeItem("saferoute-alert-settings");
      setEnabled(false);
      setMessage("Automatic alerts are off.");
    } catch (error) { setMessage(error.message || "Could not turn alerts off."); }
  }

  async function demo() {
    if (!("Notification" in window) || !("serviceWorker" in navigator)) { setMessage("This browser does not support notifications."); return; }
    try {
      const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
      if (permission !== "granted") { setMessage("Allow notifications in browser settings to try the demo."); return; }
      await navigator.serviceWorker.register("/sw.js");
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification("SafeRoutePlus demo notification", { body: "Demo only. This is not a real disaster alert.", icon: "/saferouteplus-icon.svg", tag: "saferouteplus-demo", data: { url: "/?notification=demo" } });
      setMessage("Demo notification sent. This is not a real alert.");
    } catch { setMessage("Could not show the demo. Check your browser notification settings."); }
  }

  return <Localize><div className="panel notification-panel"><span className="eyebrow">BACKGROUND ALERTS</span><h3>500 km notifications</h3><p>Get a push notification for new nearby reports, including when SafeRoutePlus is closed. Your saved location is stored to calculate the distance.</p><div className="row">{enabled ? <button className="ghost" onClick={disable}>Turn off alerts</button> : <button disabled={!position || !configured} onClick={enable}>{!position ? "Locate yourself first" : configured ? "Enable automatic alerts" : "Push setup required"}</button>}<button className="ghost" onClick={demo}>Send demo notification</button></div>{message && <p role="status" className="status">{message}</p>}{!configured && <p className="setup-note">Closed-app delivery needs server keys and an active scheduled monitor. The demo works without them.</p>}</div></Localize>;
}

function Guides({ initialKey, onOpenFirstAid }) {
  const { tx, lang } = useLanguage();
  const [key, setKey] = useState(initialKey || "Earthquake"); const g = GUIDES[key];
  return <Localize><section><span className="eyebrow">BE PREPARED</span><h2>Disaster guides</h2><button type="button" className="first-aid-shortcut" onClick={onOpenFirstAid}>🩹 {lang === "hi" ? "प्राथमिक उपचार त्वरित कार्ड" : lang === "or" ? "ପ୍ରାଥମିକ ଚିକିତ୍ସା ଶୀଘ୍ର କାର୍ଡ" : lang === "te" ? "ప్రథమ చికిత్స త్వరిత కార్డులు" : lang === "ta" ? "முதலுதவி விரைவு அட்டைகள்" : lang === "bn" ? "প্রাথমিক চিকিৎসার দ্রুত কার্ড" : lang === "mr" ? "प्रथमोपचार झटपट कार्ड" : "First-Aid Quick Cards"}</button><div className="disaster-grid">{Object.entries(GUIDES).map(([name, v]) => <button key={name} className={`disaster-card ${key === name ? "selected" : ""} art-${v.art}`} onClick={() => setKey(name)} aria-pressed={key === name}><span className="disaster-art" aria-hidden="true">{v.icon}</span><strong>{tx(name)}</strong><span className="card-arrow">↗</span></button>)}</div><div className="guide-detail"><span className="eyebrow">{tx(g.tagline)}</span><h2>{g.icon} {tx(key)}</h2><ol className="steps">{g.steps.map(([title, body]) => <li key={title}><h3>{tx(title)}</h3><p>{tx(body)}</p></li>)}</ol></div></section></Localize>;
}

function Kit() {
  const { tx } = useLanguage();
  const [done, setDone] = useState({}); const [ready, setReady] = useState(false);
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem("saferoute-kit") || "{}")); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) try { localStorage.setItem("saferoute-kit", JSON.stringify(done)); } catch {} }, [done, ready]);
  const count = KIT.filter((i) => done[i]).length;
  return <Localize><section><span className="eyebrow">PACK AHEAD</span><h2>Go-bag checklist</h2><p>Tick items off as you pack them. Your progress is saved on this device.</p><div className="meter" role="progressbar" aria-valuemin={0} aria-valuemax={KIT.length} aria-valuenow={count}><div style={{ width: `${(count / KIT.length) * 100}%` }} /></div><p className="count">{tx("{count} of {total} packed").replace("{count}", count).replace("{total}", KIT.length)}</p><ul className="kit">{KIT.map((item) => <li key={item}><label><input type="checkbox" checked={!!done[item]} onChange={(e) => setDone({ ...done, [item]: e.target.checked })}/><span>{tx(item)}</span></label></li>)}</ul>{count === KIT.length && <p className="done">Your go-bag is fully packed.</p>}{count > 0 && <button className="ghost" onClick={() => setDone({})}>Reset checklist</button>}</section></Localize>;
}

function About() {
  const { lang, setLang, tx } = useLanguage();
  const url = "https://saferouteplus.vercel.app";
  return <Localize><section><span className="eyebrow">ABOUT THIS PROJECT</span><h2>SafeRoutePlus</h2><OfflinePack language={lang}/><div className="about-card"><div className="about-copy"><span className="about-mark">S+</span><h3>Made to help in an emergency.</h3><p>A quick access companion for emergency calls, SOS messages, disaster guidance and preparedness.</p><p className="creator-name">Sai Sankar Dash</p></div><div className="qr-card"><h3>Open SafeRoutePlus</h3><a href={url} target="_blank" rel="noreferrer"><img src="/newappqr.png" alt={`QR code linking to ${url}`} width="180" height="180"/></a><a href={url} target="_blank" rel="noreferrer">{url}</a><small>Scan with your phone camera</small></div></div><section className="language-settings"><label htmlFor="app-language">{tx("Language settings")}</label><select id="app-language" value={lang} onChange={(event) => setLang(event.target.value)}>{LANGUAGES.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select></section><section className="helpline-sources"><h3>Emergency helpline sources</h3><p>Verified 29 December 2026. Numbers can change; use 112 for urgent emergencies.</p><ul>{HELPLINE_SOURCES.map(([name, href]) => <li key={href}><a href={href} target="_blank" rel="noreferrer">{name}</a></li>)}</ul></section><div className="notice"><strong>Share SafeRoutePlus</strong><p>Scan the QR code or visit <a href={url} target="_blank" rel="noreferrer">saferouteplus.vercel.app</a>.</p></div></section></Localize>;
}

export default function Home() {
  const [tab, setTab] = useState("sos"); const [theme, setTheme] = useState("light");
  const [guideTarget, setGuideTarget] = useState("Earthquake");
  const [schoolMode, setSchoolMode] = useState(false);
  const [lang, setLang] = useState("en");
  const tx = (text) => translate(lang, text);
  const [listening, setListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");
  const [voiceTranscript, setVoiceTranscript] = useState("");
  const [voiceInput, setVoiceInput] = useState("");
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [medicinePanelOpen, setMedicinePanelOpen] = useState(false);
  const [medicineQuestion, setMedicineQuestion] = useState("");
  const [medicineImage, setMedicineImage] = useState("");
  const [medicineAnswer, setMedicineAnswer] = useState("");
  const [readingMedicineAnswer, setReadingMedicineAnswer] = useState(false);
  const [medicineError, setMedicineError] = useState("");
  const [medicineLoading, setMedicineLoading] = useState(false);
  const medicineCameraInputRef = useRef(null);
  const medicineGalleryInputRef = useRef(null);
  const recognitionRef = useRef(null);
  function speak(text, onDone) {
    setVoiceStatus(text);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = ({ en: "en-IN", hi: "hi-IN", or: "or-IN", te: "te-IN", ta: "ta-IN", bn: "bn-IN", mr: "mr-IN" })[lang] || "en-IN";
      utterance.onend = () => onDone?.();
      utterance.onerror = () => onDone?.();
      window.speechSynthesis.speak(utterance);
    } else onDone?.();
  }
  async function startVoiceAssistant() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceSupported(false); setVoiceStatus("Voice is not supported in this browser. Please type instead.");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      setVoiceStatus("Voice assistant stopped.");
      return;
    }
    setVoiceSupported(true); setVoiceTranscript("");
    if (!window.isSecureContext) { setVoiceStatus("Voice needs HTTPS. Open the secure app address and try again."); return; }
    try { const stream = await navigator.mediaDevices.getUserMedia({ audio: true }); stream.getTracks().forEach((track) => track.stop()); } catch (error) { setVoiceStatus(error.name === "NotAllowedError" || error.name === "PermissionDeniedError" ? "Allow microphone in browser settings, then try again." : error.name === "NotFoundError" ? "No microphone was found. Connect or enable a microphone, then try again." : "Microphone could not start. Check browser settings and try again."); return; }
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = ({ en: "en-IN", hi: "hi-IN", or: "or-IN", te: "te-IN", ta: "ta-IN", bn: "bn-IN", mr: "mr-IN" })[lang] || "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onstart = () => {
      setListening(true);
      setVoiceStatus("Listening... speak now"); // setVoiceStatus("Listening. Say “open Radar page”, “show guides”, “open Go-bag”, “About”, or “emergency help”.");
    };
    recognition.onresult = (event) => {
      const result = event.results?.[event.resultIndex] || event.results?.[0];
      const transcript = result?.[0]?.transcript || "";
      setVoiceTranscript(transcript);
      const command = transcript.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim();
      if (/\b(radar|nearby|hazard|alerts?)\b|रडार|రాడార్|ரேடார்|রাডার/.test(command)) { changeSection("radar"); speak(tx("Opening Radar.")); }
      else if (/\b(guides?|guide page|earthquake|flood|fire|cyclone|tsunami|disaster)\b|मार्गदर्शिका|మార్గదర్శక|வழிகாட்டி|নির্দেশিকা/.test(command)) { changeSection("guides"); speak(tx("Opening Guides.")); }
      else if (/\b(go\s?-?\s?bag|gobag|checklist|kit|supplies)\b|अत्यावश्यक पिशवी|అత్యవసర బ్యాగ్|அவசரப் பை|জরুরি ব্যাগ/.test(command)) { changeSection("kit"); speak(tx("Opening Go-bag.")); }
      else if (/\b(about|about page|project|creator)\b|माहिती|గురించి|பற்றி|পরিচিতি/.test(command)) { changeSection("about"); speak(tx("Opening About.")); }
      else if (/\b(sos|emergency|call|ambulance|police)\b|आपत्कालीन मदत|అత్యవసర సహాయం|அவசர உதவி|জরুরি সহায়তা/.test(command)) { changeSection("sos"); speak(tx("Opening SOS emergency help.")); }
      else { speak(lang === "hi" ? "मैं समझ नहीं पाया, कृपया फिर से कोशिश करें।" : lang === "or" ? "ମୁଁ ବୁଝିପାରିଲି ନାହିଁ, ଦୟାକରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।" : "I did not understand, please try again."); }
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error === "not-allowed" || event.error === "service-not-allowed") setVoiceStatus("Allow microphone in browser settings, then try again.");
      else if (event.error === "no-speech") setVoiceStatus("No speech heard. Tap Try Again and speak after Listening appears.");
      else if (event.error === "audio-capture") setVoiceStatus("Microphone is busy or unavailable. Check that it is connected and try again.");
      else if (event.error === "network") setVoiceStatus("Voice recognition needs internet in this browser. Check your connection and try again.");
      else if (event.error === "aborted") setVoiceStatus("Listening stopped.");
      else setVoiceStatus("Voice recognition failed. Check microphone access and try again.");
    };
    recognition.onend = () => setListening(false);
    try { recognition.start(); } catch { setListening(false); speak("Voice assistant could not start. Please try again."); }
  }
  async function prepareMedicinePhoto(file) {
    setMedicineAnswer(""); setMedicineError("");
    if (!file) { setMedicineImage(""); return; }
    if (!file.type.startsWith("image/") || file.size > 20 * 1024 * 1024) {
      setMedicineError("Photo is not clear. Please take a clear photo again."); setMedicineImage(""); return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image preview is unavailable");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      let compressedPhoto = "";
      for (let quality = 0.84; quality >= 0.62; quality -= 0.06) {
        compressedPhoto = canvas.toDataURL("image/jpeg", quality);
        if (compressedPhoto.length <= 1_400_000) break;
      }
      if (!compressedPhoto || compressedPhoto.length > 1_400_000) {
        setMedicineError("Photo is not clear. Please take a clear photo again."); setMedicineImage(""); return;
      }
      setMedicineImage(compressedPhoto);
    } catch {
      setMedicineError("Photo is not clear. Please take a clear photo again."); setMedicineImage("");
    }
  }
  async function askMedicineAI(event) {
    event?.preventDefault?.();
    if ((!medicineQuestion.trim() && !medicineImage) || medicineLoading) return;
    if (!navigator.onLine) { setMedicineError("Medicine AI needs internet. For emergency call 112 / doctor."); return; }
    setMedicineLoading(true); setMedicineError(""); setMedicineAnswer("");
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 30000);
      let response;
      try {
        response = await fetch("/api/medicine-ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: medicineQuestion.trim(), image: medicineImage || undefined }),
          signal: controller.signal,
        });
      } finally { window.clearTimeout(timeout); }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.code || "MEDICINE_AI_FAILED");
      if (data.answer) setMedicineAnswer(data.answer);
      else setMedicineError(medicineImage ? "Photo is not clear. Please take a clear photo again." : "Medicine AI could not answer. Please try again.");
    } catch {
      setMedicineError(!navigator.onLine ? "Medicine AI needs internet. For emergency call 112 / doctor." : medicineImage ? "Photo is not clear. Please take a clear photo again." : "Medicine AI could not answer. Please try again.");
    } finally { setMedicineLoading(false); }
  }
  function readMedicineAnswer() {
    if (!medicineAnswer || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(medicineAnswer);
    utterance.lang = lang === "or" ? "or-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    utterance.onstart = () => setReadingMedicineAnswer(true);
    utterance.onend = () => setReadingMedicineAnswer(false);
    utterance.onerror = () => setReadingMedicineAnswer(false);
    window.speechSynthesis.speak(utterance);
  }
  function stopMedicineAnswer() {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setReadingMedicineAnswer(false);
  }
  useEffect(() => {
    if (!medicinePanelOpen && !menuOpen) return undefined;
    function closeOnEscape(event) { if (event.key === "Escape") { setMedicinePanelOpen(false); setMenuOpen(false); } }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [medicinePanelOpen, menuOpen]);
  useEffect(() => () => recognitionRef.current?.stop(), []);
  useEffect(() => { const saved = localStorage.getItem("saferoute-theme"); if (saved) setTheme(saved); }, []);
  useEffect(() => { try { setSchoolMode(localStorage.getItem("saferoute-school-mode") === "true"); } catch {} }, []);
  useEffect(() => { const saved = localStorage.getItem("saferoute-language"); if (saved && LANGUAGES.some((item) => item.code === saved)) setLang(saved); }, []);
  useEffect(() => { document.documentElement.lang = LANGUAGES.find((item) => item.code === lang)?.document || "en"; try { localStorage.setItem("saferoute-language", lang); } catch {} }, [lang]);
  function changeSection(nextTab) { setTab(nextTab); window.scrollTo(0, 0); }
  function toggleSchoolMode() { const next = !schoolMode; setSchoolMode(next); setTab("sos"); try { localStorage.setItem("saferoute-school-mode", String(next)); } catch {} window.scrollTo(0, 0); }
  useEffect(() => { if (new URLSearchParams(window.location.search).has("notification")) changeSection("radar"); }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem("saferoute-theme", theme); } catch {} }, [theme]);
  return <LanguageContext.Provider value={{ lang, setLang, tx }}><Localize><>
    {menuOpen && <div className="accessibility-backdrop" onMouseDown={() => setMenuOpen(false)}><aside className="accessibility-panel side-menu-panel" role="dialog" aria-modal="true" aria-labelledby="side-menu-title" onMouseDown={(event) => event.stopPropagation()}><button className="accessibility-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">Close</button><span className="eyebrow">SAFEROUTEPLUS</span><h2 id="side-menu-title">Menu</h2><label className="menu-language-label" htmlFor="menu-language">{tx("Language settings")}</label><select id="menu-language" className="menu-language-select" value={lang} onChange={(event) => setLang(event.target.value)}>{LANGUAGES.map((item) => <option key={item.code} value={item.code}>{item.name}</option>)}</select><nav className="side-menu-links" aria-label="App menu">{TABS.map(([id, label]) => <button key={id} type="button" onClick={() => { changeSection(id); setMenuOpen(false); }}>{label}</button>)}<button type="button" onClick={() => { changeSection("sos"); setMenuOpen(false); window.setTimeout(() => document.getElementById("emergency-contacts")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0); }}>{lang === "hi" ? "आपातकालीन संपर्क" : lang === "or" ? "ଜରୁରୀ ଯୋଗାଯୋଗ" : "Emergency Contacts"}</button><button type="button" onClick={() => { changeSection("sos"); setMenuOpen(false); window.setTimeout(() => document.getElementById("emergency-helplines")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0); }}>{lang === "hi" ? "\u0906\u092a\u093e\u0924\u0915\u093e\u0932\u0940\u0928 \u0928\u0902\u092c\u0930" : lang === "or" ? "\u0b1c\u09b0\u09c1\u09b0\u09c0 \u09a8\u09ae\u09cd\u09ac\u09b0" : "Emergency Numbers"}</button><button type="button" onClick={() => { changeSection("sos"); setMenuOpen(false); window.setTimeout(() => document.getElementById("odisha-shelter-list")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0); }}>{lang === "hi" ? "ओडिशा आश्रय सूची" : lang === "or" ? "ଓଡ଼ିଶା ଆଶ୍ରୟ ତାଲିକା" : lang === "te" ? "ఒడిశా ఆశ్రయాల జాబితా" : lang === "ta" ? "ஒடிசா தங்குமிடப் பட்டியல்" : lang === "bn" ? "ওড়িশার আশ্রয়তালিকা" : lang === "mr" ? "ओडिशा निवारा यादी" : "Odisha Shelter List"}</button><button type="button" onClick={() => { setMenuOpen(false); setMedicinePanelOpen(true); }}>Medicine AI</button><button type="button" onClick={() => { changeSection("sos"); setMenuOpen(false); window.setTimeout(() => document.getElementById("first-aid-cards")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120); }}>{lang === "hi" ? "प्राथमिक उपचार त्वरित कार्ड" : lang === "or" ? "ପ୍ରାଥମିକ ଚିକିତ୍ସା ଶୀଘ୍ର କାର୍ଡ" : lang === "te" ? "ప్రథమ చికిత్స త్వరిత కార్డులు" : lang === "ta" ? "முதலுதவி விரைவு அட்டைகள்" : lang === "bn" ? "প্রাথমিক চিকিৎসার দ্রুত কার্ড" : lang === "mr" ? "प्रथमोपचार झटपट कार्ड" : "First-Aid Quick Cards"}</button><button type="button" aria-pressed={schoolMode} onClick={() => { toggleSchoolMode(); setMenuOpen(false); }}>{tx(schoolMode ? "Kids App: ON" : "Kids App: OFF")}</button></nav><OfflinePack language={lang}/></aside></div>}
    {medicinePanelOpen && <div className="accessibility-backdrop" onMouseDown={() => setMedicinePanelOpen(false)}><aside className="accessibility-panel" role="dialog" aria-modal="true" aria-labelledby="medicine-panel-title" onMouseDown={(event) => event.stopPropagation()}><button className="accessibility-close" onClick={() => setMedicinePanelOpen(false)} aria-label="Close Medicine AI">Close</button><section className="medicine-ai"><span className="eyebrow">HEALTH INFORMATION</span><h2 id="medicine-panel-title">Medicine AI</h2><p>Take a clear photo of the medicine box or label, or ask a general health question. Medicine label text is summarized in English, Hindi, and Odia.</p><form onSubmit={askMedicineAI}>
  <div className="medicine-photo-actions">
    <button className="ghost" type="button" disabled={medicineLoading} onClick={() => medicineCameraInputRef.current?.click()}>Take photo</button>
    <button className="ghost" type="button" disabled={medicineLoading} onClick={() => medicineGalleryInputRef.current?.click()}>Choose from gallery</button>
  </div>
  <input ref={medicineCameraInputRef} className="medicine-file-input" type="file" accept="image/*" capture="environment" aria-label="Take a medicine label photo" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; prepareMedicinePhoto(file); }}/>
  <input ref={medicineGalleryInputRef} className="medicine-file-input" type="file" accept="image/*" aria-label="Choose a medicine label photo from gallery" onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; prepareMedicinePhoto(file); }}/>
  {medicineImage && <div className="medicine-preview"><img src={medicineImage} alt="Preview of medicine label photo"/><button className="ghost" type="button" disabled={medicineLoading} onClick={() => { setMedicineImage(""); setMedicineAnswer(""); setMedicineError(""); }}>Remove photo</button></div>}
  <label htmlFor="medicine-question">What would you like to know? (optional if you add a photo)</label>
  <textarea id="medicine-question" value={medicineQuestion} onChange={(event) => setMedicineQuestion(event.target.value)} maxLength={500} rows={3} placeholder="Example: Please read the medicine name and non-dose label text."/>
  <button className="accessibility-enable" type="submit" disabled={medicineLoading || (!medicineQuestion.trim() && !medicineImage)}>{medicineLoading ? "Reading medicine... please wait" : "Ask Medicine AI"}</button>
  {medicineLoading && <p className="medicine-loading" role="status" aria-live="polite">Reading medicine... please wait</p>}
</form>{medicineError && <><p className="medicine-error" role="alert">{medicineError}</p><button className="ghost" type="button" disabled={medicineLoading} onClick={() => askMedicineAI()}>Try Again</button></>}{medicineAnswer && <div className="medicine-answer" aria-live="polite"><p>{medicineAnswer}</p><button className="ghost" type="button" disabled={medicineLoading} onClick={() => askMedicineAI()}>Try Again</button><div className="medicine-audio-controls"><button className="ghost" type="button" onClick={readMedicineAnswer}>Read answer aloud</button><button className="ghost" type="button" onClick={stopMedicineAnswer} disabled={!readingMedicineAnswer}>Stop reading</button></div></div>}<p className="medicine-disclaimer"><strong>This does not diagnose or prescribe. Please ask a doctor or pharmacist.</strong><span>Medicine AI must not provide or be used to decide a dose or treatment.</span></p></section></aside></div>}
    <header className="top"><button className="menu-toggle" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button><a className="brand" href="#home" onClick={() => changeSection("sos")} title="SafeRoutePlus home" aria-label="SafeRoutePlus home"><span className="brand-icon">S+</span><span><strong>SafeRoutePlus</strong><small>Emergency &amp; disaster guide</small></span></a><button className="theme-toggle" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label={`Switch to ${theme === "light" ? "night" : "day"} mode`} title={`Switch to ${theme === "light" ? "night" : "day"} mode`}><span aria-hidden="true">{theme === "light" ? "🌙" : "☀️"}</span></button><div className="header-secondary"><InstallApp/><button className="voice-toggle" onClick={startVoiceAssistant} aria-pressed={listening} aria-label={listening ? "Stop voice assistant" : "Start voice assistant"}>{listening ? "Stop" : "Voice"}</button></div></header>
    {voiceStatus && <div className={`voice-status ${listening ? "is-listening" : ""}`} role="status" aria-live="polite"><span>{voiceStatus}</span>{voiceTranscript && <p className="voice-transcript">You said: {voiceTranscript}</p>}{!listening && <button type="button" className="ghost" onClick={startVoiceAssistant}>Try Again</button>}{!voiceSupported && <form className="voice-fallback" onSubmit={(event) => { event.preventDefault(); const value = voiceInput.trim().toLowerCase(); setVoiceTranscript(voiceInput); setVoiceStatus("I did not understand, please try again."); if (/radar/.test(value)) changeSection("radar"); else if (/guide/.test(value)) changeSection("guides"); else if (/sos|emergency/.test(value)) changeSection("sos"); else if (/go.?bag|kit/.test(value)) changeSection("kit"); else if (/about/.test(value)) changeSection("about"); }}> <label htmlFor="voice-fallback-input">Type a section to open</label><input id="voice-fallback-input" value={voiceInput} onChange={(event) => setVoiceInput(event.target.value)} /><button type="submit">Open</button></form>}</div>}<main>{schoolMode ? <SchoolMode language={lang} onLanguageChange={setLang} onExit={toggleSchoolMode}/> : <>{tab === "sos" && <Sos/>}{tab === "radar" && <Radar onOpenGuides={(key) => { setGuideTarget(key); changeSection("guides"); }}/ >}{tab === "guides" && <Guides initialKey={guideTarget} onOpenFirstAid={() => { changeSection("sos"); window.setTimeout(() => document.getElementById("first-aid-cards")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120); }}/ >}{tab === "kit" && <Kit/>}{tab === "about" && <About/>}</>}</main><nav className="nav" aria-label="Sections">{schoolMode ? <button type="button" aria-current="page" aria-label={tx("Kids App 🎒")} onClick={() => document.getElementById("school-weather-card")?.scrollIntoView({ behavior: "smooth", block: "start" })}><span className="nav-icon" aria-hidden="true">{String.fromCodePoint(0x1f392)}</span>{tx("Kids App 🎒")}</button> : TABS.map(([id, label]) => <button key={id} aria-current={tab === id ? "page" : undefined} onClick={() => changeSection(id)}><span className="nav-icon" aria-hidden="true">{{sos:"\uD83D\uDEA8",radar:"\uD83D\uDCE1",guides:"\uD83D\uDCD6",kit:"\uD83C\uDF92",about:"\u2139\uFE0F"}[id]}</span>{label}</button>)}</nav>
  </></Localize></LanguageContext.Provider>;
}

