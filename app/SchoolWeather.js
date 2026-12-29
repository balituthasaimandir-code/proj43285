"use client";

import { useEffect, useState } from "react";

const LOCATION_KEY = "saferoute-school-weather-location";
const UPDATED = { en: "Updated", hi: "अपडेट", or: "ଅପଡେଟ୍", te: "నవీకరణ", ta: "புதுப்பிப்பு", bn: "আপডেট", mr: "अपडेट" };
const TEXT = {
  en: { title: "School Weather", area: "Enter area or city", placeholder: "Bhubaneswar, Cuttack, Puri...", search: "Search", use: "Use My Location", today: "Today", tomorrow: "Tomorrow", rain: "Rain chance", loading: "Loading weather...", searching: "Searching area...", notFound: "Area not found. Check the spelling and try again.", noLocation: "Search an area or use your location to see weather.", denied: "Location not available. Allow location or search an area.", offlineNo: "Offline — no saved weather for this area yet.", offline: "Offline — last updated", savedError: "Could not update. Showing saved weather if available.", low: "Low", medium: "Medium", high: "High", sunny: "Sunny ☀️", partly: "Partly cloudy ⛅", cloudy: "Cloudy ☁️", fog: "Foggy 🌫️", drizzle: "Light rain 🌦️", rainy: "Rainy 🌧️", heavy: "Heavy rain 🌧️", snow: "Snowy ❄️", storm: "Thunderstorm ⛈️", unknown: "Weather update", warning: "Weather warning", what: "What to do", warningSteps: ["Stay with your teacher and follow school instructions.", "Stay indoors and away from flood water, windows, and fallen wires.", "If you feel unwell in heat, tell an adult and move to a cool place.", "Call 112 if someone is in immediate danger."] },
  hi: { title: "स्कूल का मौसम", area: "क्षेत्र या शहर लिखें", placeholder: "भुवनेश्वर, कटक, पुरी...", search: "खोजें", use: "मेरी लोकेशन", today: "आज", tomorrow: "कल", rain: "बारिश की संभावना", loading: "मौसम देख रहे हैं...", searching: "क्षेत्र खोज रहे हैं...", notFound: "क्षेत्र नहीं मिला। नाम जाँचकर फिर कोशिश करें।", noLocation: "मौसम देखने के लिए क्षेत्र खोजें या लोकेशन दें।", denied: "लोकेशन नहीं मिली। अनुमति दें या क्षेत्र खोजें।", offlineNo: "ऑफलाइन — इस क्षेत्र का मौसम सेव नहीं है।", offline: "ऑफलाइन — आखिरी अपडेट", savedError: "अपडेट नहीं हुआ। सेव किया मौसम दिखा रहे हैं।", low: "कम", medium: "मध्यम", high: "ज़्यादा", sunny: "धूप ☀️", partly: "थोड़े बादल ⛅", cloudy: "बादल ☁️", fog: "कोहरा 🌫️", drizzle: "हल्की बारिश 🌦️", rainy: "बारिश 🌧️", heavy: "तेज़ बारिश 🌧️", snow: "बर्फ़ ❄️", storm: "तूफ़ान ⛈️", unknown: "मौसम अपडेट", warning: "मौसम की चेतावनी", what: "क्या करें", warningSteps: ["शिक्षक के साथ रहें और स्कूल की बात मानें।", "घर के अंदर रहें। पानी, खिड़की और गिरे तार से दूर रहें।", "गर्मी में तबीयत खराब लगे तो बड़े को बताएं और ठंडी जगह जाएँ।", "तुरंत खतरे में 112 कॉल करें।"] },
  or: { title: "ସ୍କୁଲ୍ ପାଣିପାଗ", area: "ଅଞ୍ଚଳ କିମ୍ବା ସହର ଲେଖନ୍ତୁ", placeholder: "ଭୁବନେଶ୍ୱର, କଟକ, ପୁରୀ...", search: "ଖୋଜନ୍ତୁ", use: "ମୋ ଅବସ୍ଥାନ", today: "ଆଜି", tomorrow: "ଆସନ୍ତାକାଲି", rain: "ବର୍ଷା ସମ୍ଭାବନା", loading: "ପାଣିପାଗ ଦେଖୁଛି...", searching: "ଅଞ୍ଚଳ ଖୋଜୁଛି...", notFound: "ଅଞ୍ଚଳ ମିଳିଲା ନାହିଁ। ନାମ ଯାଞ୍ଚ କରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।", noLocation: "ପାଣିପାଗ ଦେଖିବାକୁ ଅଞ୍ଚଳ ଖୋଜନ୍ତୁ କିମ୍ବା ଅବସ୍ଥାନ ଦିଅନ୍ତୁ।", denied: "ଅବସ୍ଥାନ ମିଳିଲା ନାହିଁ। ଅନୁମତି ଦିଅନ୍ତୁ କିମ୍ବା ଅଞ୍ଚଳ ଖୋଜନ୍ତୁ।", offlineNo: "ଅଫଲାଇନ୍ — ଏହି ଅଞ୍ଚଳର ପାଣିପାଗ ସେଭ୍ ନାହିଁ।", offline: "ଅଫଲାଇନ୍ — ଶେଷ ଅପଡେଟ୍", savedError: "ଅପଡେଟ୍ ହେଲା ନାହିଁ। ସେଭ୍ ପାଣିପାଗ ଦେଖାଯାଉଛି।", low: "କମ୍", medium: "ମଧ୍ୟମ", high: "ଅଧିକ", sunny: "ଖରା ☀️", partly: "କିଛି ମେଘ ⛅", cloudy: "ମେଘୁଆ ☁️", fog: "କୁହୁଡ଼ି 🌫️", drizzle: "ହାଲୁକା ବର୍ଷା 🌦️", rainy: "ବର୍ଷା 🌧️", heavy: "ପ୍ରବଳ ବର୍ଷା 🌧️", snow: "ତୁଷାର ❄️", storm: "ବଜ୍ରପାତ ⛈️", unknown: "ପାଣିପାଗ ଅପଡେଟ୍", warning: "ପାଣିପାଗ ସତର୍କତା", what: "କଣ କରିବେ", warningSteps: ["ଶିକ୍ଷକଙ୍କ ସହ ରୁହନ୍ତୁ ଓ ସ୍କୁଲ୍ ନିର୍ଦ୍ଦେଶ ମାନନ୍ତୁ।", "ଘର ଭିତରେ ରୁହନ୍ତୁ। ପାଣି, ଝରକା ଓ ପଡ଼ିଥିବା ତାରଠାରୁ ଦୂରେ ରୁହନ୍ତୁ।", "ଗରମରେ ଦେହ ଖରାପ ଲାଗିଲେ ବଡ଼ଙ୍କୁ କହି ଥଣ୍ଡା ସ୍ଥାନକୁ ଯାଆନ୍ତୁ।", "ତୁରନ୍ତ ବିପଦରେ 112 କୁ କଲ୍ କରନ୍ତୁ।"] },
  te: { title: "పాఠశాల వాతావరణం", area: "ప్రాంతం లేదా నగరం", placeholder: "హైదరాబాద్, విజయవాడ...", search: "వెతుకు", use: "నా స్థానాన్ని వాడు", today: "ఈ రోజు", tomorrow: "రేపు", rain: "వర్షం అవకాశం", loading: "వాతావరణం చూస్తున్నాం...", searching: "ప్రాంతం వెతుకుతున్నాం...", notFound: "ప్రాంతం దొరకలేదు. పేరు సరిచూసి మళ్లీ ప్రయత్నించండి.", noLocation: "వాతావరణం కోసం ప్రాంతం వెతకండి లేదా స్థానాన్ని వాడండి.", denied: "స్థానం లేదు. అనుమతి ఇవ్వండి లేదా ప్రాంతం వెతకండి.", offlineNo: "ఆఫ్‌లైన్ — ఈ ప్రాంతానికి సేవ్ చేసిన వాతావరణం లేదు.", offline: "ఆఫ్‌లైన్ — చివరి అప్‌డేట్", savedError: "అప్‌డేట్ కాలేదు. సేవ్ చేసిన వాతావరణం చూపిస్తున్నాం.", low: "తక్కువ", medium: "మధ్యస్థం", high: "ఎక్కువ", sunny: "ఎండ ☀️", partly: "కొన్ని మేఘాలు ⛅", cloudy: "మేఘావృతం ☁️", fog: "పొగమంచు 🌫️", drizzle: "తేలిక వర్షం 🌦️", rainy: "వర్షం 🌧️", heavy: "భారీ వర్షం 🌧️", snow: "మంచు ❄️", storm: "ఉరుములతో వర్షం ⛈️", unknown: "వాతావరణ అప్‌డేట్", warning: "వాతావరణ హెచ్చరిక", what: "ఏం చేయాలి", warningSteps: ["టీచర్‌తో ఉండి స్కూల్ సూచనలు పాటించండి.", "లోపల ఉండండి. వరద నీరు, కిటికీలు, తెగిన తీగలకు దూరంగా ఉండండి.", "వేడిగా ఇబ్బందిగా ఉంటే పెద్దవారికి చెప్పి చల్లని చోటుకు వెళ్లండి.", "తక్షణ ప్రమాదంలో 112కు కాల్ చేయండి."] },
  ta: { title: "பள்ளி வானிலை", area: "பகுதி அல்லது நகரம்", placeholder: "சென்னை, மதுரை...", search: "தேடு", use: "என் இடத்தைப் பயன்படுத்து", today: "இன்று", tomorrow: "நாளை", rain: "மழை வாய்ப்பு", loading: "வானிலை பார்க்கிறது...", searching: "பகுதியைத் தேடுகிறது...", notFound: "பகுதி கிடைக்கவில்லை. பெயரைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.", noLocation: "வானிலைக்குப் பகுதியைத் தேடவும் அல்லது இடத்தைப் பயன்படுத்தவும்.", denied: "இடம் கிடைக்கவில்லை. அனுமதி அளிக்கவும் அல்லது பகுதியைத் தேடவும்.", offlineNo: "ஆஃப்லைன் — இந்தப் பகுதிக்கான வானிலை சேமிக்கப்படவில்லை.", offline: "ஆஃப்லைன் — கடைசிப் புதுப்பிப்பு", savedError: "புதுப்பிக்க முடியவில்லை. சேமித்த வானிலை காட்டப்படுகிறது.", low: "குறைவு", medium: "நடுத்தரம்", high: "அதிகம்", sunny: "வெயில் ☀️", partly: "சில மேகம் ⛅", cloudy: "மேகமூட்டம் ☁️", fog: "மூடுபனி 🌫️", drizzle: "லேசான மழை 🌦️", rainy: "மழை 🌧️", heavy: "கனமழை 🌧️", snow: "பனி ❄️", storm: "இடியுடன் மழை ⛈️", unknown: "வானிலை புதுப்பிப்பு", warning: "வானிலை எச்சரிக்கை", what: "என்ன செய்ய வேண்டும்", warningSteps: ["ஆசிரியருடன் இருந்து பள்ளி அறிவுறுத்தல்களைப் பின்பற்றுங்கள்.", "உள்ளே இருங்கள். வெள்ளநீர், ஜன்னல்கள், அறுந்த கம்பிகளிலிருந்து விலகுங்கள்.", "வெயிலால் உடல்நிலை சரியில்லையெனில் பெரியவரிடம் சொல்லி குளிர்ந்த இடத்திற்குச் செல்லுங்கள்.", "உடனடி ஆபத்தில் 112 அழைக்கவும்."] },
  bn: { title: "স্কুলের আবহাওয়া", area: "এলাকা বা শহর লিখুন", placeholder: "কলকাতা, শিলিগুড়ি...", search: "খুঁজুন", use: "আমার অবস্থান নিন", today: "আজ", tomorrow: "আগামীকাল", rain: "বৃষ্টির সম্ভাবনা", loading: "আবহাওয়া দেখা হচ্ছে...", searching: "এলাকা খোঁজা হচ্ছে...", notFound: "এলাকা পাওয়া যায়নি। নাম ঠিক করে আবার চেষ্টা করুন।", noLocation: "আবহাওয়া দেখতে এলাকা খুঁজুন বা অবস্থান ব্যবহার করুন।", denied: "অবস্থান পাওয়া যায়নি। অনুমতি দিন বা এলাকা খুঁজুন।", offlineNo: "অফলাইন — এই এলাকার আবহাওয়া সেভ নেই।", offline: "অফলাইন — শেষ আপডেট", savedError: "আপডেট হয়নি। সেভ করা আবহাওয়া দেখানো হচ্ছে।", low: "কম", medium: "মাঝারি", high: "বেশি", sunny: "রোদ ☀️", partly: "কিছু মেঘ ⛅", cloudy: "মেঘলা ☁️", fog: "কুয়াশা 🌫️", drizzle: "হালকা বৃষ্টি 🌦️", rainy: "বৃষ্টি 🌧️", heavy: "ভারী বৃষ্টি 🌧️", snow: "তুষার ❄️", storm: "বজ্রসহ বৃষ্টি ⛈️", unknown: "আবহাওয়ার আপডেট", warning: "আবহাওয়ার সতর্কতা", what: "কী করবেন", warningSteps: ["শিক্ষকের সঙ্গে থাকুন এবং স্কুলের নির্দেশ মানুন।", "ঘরের ভিতরে থাকুন। জল, জানলা ও ছেঁড়া তার থেকে দূরে থাকুন।", "গরমে অসুস্থ লাগলে বড়দের বলুন এবং ঠান্ডা জায়গায় যান।", "তাৎক্ষণিক বিপদে 112 কল করুন।"] },
  mr: { title: "शाळेचे हवामान", area: "भाग किंवा शहर लिहा", placeholder: "पुणे, मुंबई...", search: "शोधा", use: "माझे ठिकाण वापरा", today: "आज", tomorrow: "उद्या", rain: "पावसाची शक्यता", loading: "हवामान पाहत आहे...", searching: "भाग शोधत आहे...", notFound: "भाग सापडला नाही. नाव तपासून पुन्हा प्रयत्न करा.", noLocation: "हवामानासाठी भाग शोधा किंवा ठिकाण वापरा.", denied: "ठिकाण मिळाले नाही. परवानगी द्या किंवा भाग शोधा.", offlineNo: "ऑफलाइन — या भागाचे हवामान जतन नाही.", offline: "ऑफलाइन — शेवटचे अपडेट", savedError: "अपडेट झाले नाही. जतन केलेले हवामान दाखवत आहे.", low: "कमी", medium: "मध्यम", high: "जास्त", sunny: "ऊन ☀️", partly: "काही ढग ⛅", cloudy: "ढगाळ ☁️", fog: "धुके 🌫️", drizzle: "हलका पाऊस 🌦️", rainy: "पाऊस 🌧️", heavy: "मुसळधार पाऊस 🌧️", snow: "बर्फ ❄️", storm: "मेघगर्जना ⛈️", unknown: "हवामान अपडेट", warning: "हवामान इशारा", what: "काय करावे", warningSteps: ["शिक्षकांसोबत रहा आणि शाळेच्या सूचना पाळा.", "आत रहा. पाणी, खिडक्या आणि पडलेल्या तारांपासून दूर रहा.", "उष्णतेने बरे वाटत नसेल तर मोठ्यांना सांगा आणि थंड जागी जा.", "तातडीच्या धोक्यात 112 वर कॉल करा."] },
};

function category(code) {
  if (code === 0) return "sunny";
  if ([1, 2].includes(code)) return "partly";
  if (code === 3) return "cloudy";
  if ([45, 48].includes(code)) return "fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "drizzle";
  if ([65, 67, 82].includes(code)) return "heavy";
  if ([61, 63, 66, 80, 81].includes(code)) return "rainy";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "snow";
  if ([95, 96, 99].includes(code)) return "storm";
  return "unknown";
}
function rainLevel(value, t) { const percent = Number(value || 0); return percent >= 60 ? t.high : percent >= 30 ? t.medium : t.low; }

export default function SchoolWeather({ language = "en" }) {
  const t = TEXT[language] || TEXT.en;
  const updatedLabel = UPDATED[language] || UPDATED.en;
  const [area, setArea] = useState("");
  const [location, setLocation] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [warningKind, setWarningKind] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem(LOCATION_KEY) || "null"); if (saved?.lat && saved?.lon) { setLocation(saved); setArea(saved.label || ""); } } catch {} }, []);
  function saveLocation(next) { setLocation(next); try { localStorage.setItem(LOCATION_KEY, JSON.stringify(next)); } catch {} }
  async function searchArea(event) {
    event.preventDefault(); const query = area.trim(); if (!query) return;
    if (!navigator.onLine) { setStatus(t.offlineNo); return; }
    setBusy(true); setStatus(t.searching);
    try {
      const params = new URLSearchParams({ type: "locate", radius: "5000", area: query });
      const response = await fetch(`/api/nearest-help?${params}`); const result = await response.json();
      if (!response.ok || !result.origin) { setStatus(t.notFound); return; }
      saveLocation({ lat: result.origin.lat, lon: result.origin.lon, label: query }); setStatus("");
    } catch { setStatus(navigator.onLine ? t.notFound : t.offlineNo); }
    finally { setBusy(false); }
  }
  function useMyLocation() {
    if (!navigator.geolocation) { setStatus(t.denied); return; }
    setBusy(true); setStatus(t.loading);
    navigator.geolocation.getCurrentPosition((p) => { saveLocation({ lat: p.coords.latitude, lon: p.coords.longitude, label: "" }); setStatus(""); setBusy(false); }, () => { setStatus(t.denied); setBusy(false); }, { enableHighAccuracy: true, timeout: 10000 });
  }
  useEffect(() => {
    if (!location) return undefined;
    let active = true; const controller = new AbortController();
    const cacheKey = `saferoute-school-weather-${Number(location.lat).toFixed(2)}-${Number(location.lon).toFixed(2)}`;
    let savedAt = null;
    try { const cached = JSON.parse(localStorage.getItem(cacheKey) || "null"); if (cached?.forecast) { setForecast(cached.forecast); setWarningKind(cached.warningKind || null); setUpdatedAt(cached.updatedAt); savedAt = cached.updatedAt; } } catch {}
    async function refresh() {
      if (!navigator.onLine) { setStatus(savedAt ? `${t.offline} ${new Date(savedAt).toLocaleString()}` : t.offlineNo); return; }
      setStatus(t.loading);
      const query = new URLSearchParams({ latitude: location.lat, longitude: location.lon, current: "temperature_2m,weather_code", daily: "weather_code,temperature_2m_max,precipitation_probability_max", forecast_days: "2", timezone: "auto" });
      try {
        const [weatherResponse, alertsResponse] = await Promise.all([fetch(`https://api.open-meteo.com/v1/forecast?${query}`, { signal: controller.signal }), fetch(`/api/nearby?lat=${location.lat}&lon=${location.lon}&radius=100`, { signal: controller.signal }).catch(() => null)]);
        if (!weatherResponse.ok) throw new Error("weather unavailable");
        const data = await weatherResponse.json(); if (!active) return;
        let warning = null;
        const events = alertsResponse?.ok ? (await alertsResponse.json()).events || [] : [];
        const severe = events.find((event) => { const level = String(event.alertLevel || "").toLowerCase(); return ["TC", "FL"].includes(event.type) && (level.includes("red") || level.includes("orange")); });
        if (severe?.type === "TC") warning = "cyclone";
        else if (severe?.type === "FL") warning = "rain";
        else if (Number(data.daily?.temperature_2m_max?.[0]) >= 40) warning = "heat";
        else if ([65, 67, 82, 95, 96, 99].includes(data.daily?.weather_code?.[0])) warning = "rain";
        const time = new Date().toISOString(); setForecast(data); setWarningKind(warning); setUpdatedAt(time); savedAt = time; setStatus("");
        try { localStorage.setItem(cacheKey, JSON.stringify({ forecast: data, warningKind: warning, updatedAt: time })); } catch {}
      } catch (error) {
        if (!active || error.name === "AbortError") return;
        setStatus(savedAt ? `${t.savedError} ${t.offline} ${new Date(savedAt).toLocaleString()}` : t.savedError);
      }
    }
    refresh();
    return () => { active = false; controller.abort(); };
  }, [location?.lat, location?.lon, refreshKey, t]);
  useEffect(() => { const reconnect = () => setRefreshKey((value) => value + 1); window.addEventListener("online", reconnect); window.addEventListener("offline", reconnect); return () => { window.removeEventListener("online", reconnect); window.removeEventListener("offline", reconnect); }; }, []);
  const todayCode = forecast?.current?.weather_code ?? forecast?.daily?.weather_code?.[0]; const tomorrowCode = forecast?.daily?.weather_code?.[1];
  const todayTemp = forecast?.current?.temperature_2m ?? forecast?.daily?.temperature_2m_max?.[0]; const tomorrowTemp = forecast?.daily?.temperature_2m_max?.[1];
  const rain = forecast?.daily?.precipitation_probability_max?.[0];
  return <section className="school-weather" id="school-weather-card">
    <h2>🌦️ {t.title}</h2>
    <form className="school-weather-search" onSubmit={searchArea}><label htmlFor="school-weather-area">{t.area}</label><div><input id="school-weather-area" value={area} onChange={(e) => setArea(e.target.value)} placeholder={t.placeholder}/><button type="submit" disabled={busy}>{t.search}</button></div></form>
    <button className="school-weather-locate" type="button" onClick={useMyLocation} disabled={busy}>{t.use}</button>
    {!forecast && <p role="status" className="school-weather-status">{status || t.noLocation}</p>}
    {forecast && <><div className="school-weather-summary"><article><strong>{t.today}</strong><span>{t[category(todayCode)]}</span><b>{Number.isFinite(Number(todayTemp)) ? `${Math.round(todayTemp)}°C` : "—"}</b><small>{t.rain}: {rainLevel(rain, t)}</small></article><article><strong>{t.tomorrow}</strong><span>{t[category(tomorrowCode)]}</span><b>{Number.isFinite(Number(tomorrowTemp)) ? `${Math.round(tomorrowTemp)}°C` : "—"}</b></article></div><p className="school-weather-status" role="status">{status || (updatedAt ? `${updatedLabel} ${new Date(updatedAt).toLocaleString()}` : "")}</p></>}
    {warningKind && forecast && <aside className="school-weather-warning" role="alert"><h3>⚠️ {t.warning}</h3><p>{warningKind === "cyclone" ? (language === "en" ? "Cyclone alert nearby." : language === "hi" ? "पास में चक्रवात की चेतावनी।" : language === "or" ? "ନିକଟରେ ବାତ୍ୟା ସତର୍କତା।" : language === "te" ? "దగ్గరలో తుఫాను హెచ్చరిక." : language === "ta" ? "அருகில் புயல் எச்சரிக்கை." : language === "bn" ? "কাছাকাছি ঘূর্ণিঝড়ের সতর্কতা।" : "जवळ चक्रीवादळाचा इशारा.") : warningKind === "heat" ? (language === "en" ? "Very hot weather is forecast." : language === "hi" ? "बहुत गर्म मौसम का अनुमान है।" : language === "or" ? "ଅତ୍ୟଧିକ ଗରମ ପାଣିପାଗ ହୋଇପାରେ।" : language === "te" ? "చాలా వేడి వాతావరణం ఉండవచ్చు." : language === "ta" ? "மிகவும் வெப்பமான வானிலை இருக்கலாம்." : language === "bn" ? "খুব গরম আবহাওয়া হতে পারে।" : "खूप उष्ण हवामान असू शकते.") : (language === "en" ? "Heavy rain or storm may affect your area." : language === "hi" ? "तेज़ बारिश या तूफ़ान का असर हो सकता है।" : language === "or" ? "ପ୍ରବଳ ବର୍ଷା କିମ୍ବା ଝଡ଼ ହୋଇପାରେ।" : language === "te" ? "భారీ వర్షం లేదా తుఫాను ఉండవచ్చు." : language === "ta" ? "கனமழை அல்லது புயல் இருக்கலாம்." : language === "bn" ? "ভারী বৃষ্টি বা ঝড় হতে পারে।" : "मुसळधार पाऊस किंवा वादळ होऊ शकते.")}</p><strong>{t.what}</strong><ol>{t.warningSteps.map((step) => <li key={step}>{step}</li>)}</ol></aside>}
  </section>;
}
