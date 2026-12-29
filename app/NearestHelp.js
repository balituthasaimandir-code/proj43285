"use client";
import { useEffect, useState } from "react";

const CATEGORIES = [
  ["hospital", "🏥", { en: "Hospital", hi: "अस्पताल", or: "ଡାକ୍ତରଖାନା", te: "ఆసుపత్రి", ta: "மருத்துவமனை", bn: "হাসপাতাল", mr: "रुग्णालय" }],
  ["police", "🚓", { en: "Police", hi: "पुलिस", or: "ପୋଲିସ", te: "పోలీసు", ta: "காவல்துறை", bn: "পুলিশ", mr: "पोलीस" }],
  ["fire", "🚒", { en: "Fire Station", hi: "अग्निशमन केंद्र", or: "ଅଗ୍ନିଶମ କେନ୍ଦ୍ର", te: "అగ్నిమాపక కేంద్రం", ta: "தீயணைப்பு நிலையம்", bn: "দমকল কেন্দ্র", mr: "अग्निशमन केंद्र" }],
  ["shelter", "🏠", { en: "Shelter", hi: "आश्रय", or: "ଆଶ୍ରୟସ୍ଥଳ", te: "ఆశ్రయం", ta: "தங்குமிடம்", bn: "আশ্রয়", mr: "निवारा" }],
];
const COPY = {
  en: { title: "Nearest Help Near You", warning: "Nearest place may be closed or data may be old. Please call first if possible.", area: "Enter area or city name", placeholder: "Bhubaneswar, Cuttack, Puri...", search: "Search", use: "Use My Location", selected: "Showing help near:", change: "Change", notFound: "Area not found. Check spelling and try again.", denied: "Location permission was denied. Allow location in browser settings, then try again.", wider: "Searching wider area...", empty: "No place found nearby. Try another area.", offline: "Internet needed for nearest help. Emergency numbers still work offline: 112.", call: "Call", directions: "Directions", km: "km away", mins: "about min" },
  hi: { title: "आपके पास सहायता", warning: "नज़दीकी जगह बंद हो सकती है या जानकारी पुरानी हो सकती है। संभव हो तो पहले कॉल करें।", area: "क्षेत्र या शहर का नाम लिखें", placeholder: "भुवनेश्वर, कटक, पुरी...", search: "खोजें", use: "मेरी लोकेशन", selected: "यहाँ के पास सहायता:", change: "बदलें", notFound: "क्षेत्र नहीं मिला। वर्तनी जाँचकर फिर कोशिश करें।", denied: "लोकेशन की अनुमति नहीं मिली। ब्राउज़र सेटिंग में अनुमति दें और फिर कोशिश करें।", wider: "बड़ा क्षेत्र खोज रहे हैं...", empty: "पास में जगह नहीं मिली। दूसरा क्षेत्र खोजें।", offline: "नज़दीकी सहायता के लिए इंटरनेट चाहिए। आपातकालीन नंबर ऑफलाइन भी काम करता है: 112।", call: "कॉल", directions: "रास्ता देखें", km: "किमी दूर", mins: "लगभग मिनट" },
  or: { title: "ଆପଣଙ୍କ ନିକଟରେ ସହାୟତା", warning: "ନିକଟସ୍ଥ ସ୍ଥାନ ବନ୍ଦ ଥାଇପାରେ କିମ୍ବା ତଥ୍ୟ ପୁରୁଣା ହୋଇପାରେ। ସମ୍ଭବ ହେଲେ ପ୍ରଥମେ ଫୋନ୍ କରନ୍ତୁ।", area: "ଅଞ୍ଚଳ କିମ୍ବା ସହର ଲେଖନ୍ତୁ", placeholder: "ଭୁବନେଶ୍ୱର, କଟକ, ପୁରୀ...", search: "ଖୋଜନ୍ତୁ", use: "ମୋ ଅବସ୍ଥାନ", selected: "ଏହି ଅଞ୍ଚଳ ନିକଟରେ:", change: "ବଦଳାନ୍ତୁ", notFound: "ଅଞ୍ଚଳ ମିଳିଲା ନାହିଁ। ବନାନ ଯାଞ୍ଚ କରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।", denied: "ଅବସ୍ଥାନ ଅନୁମତି ମିଳିଲା ନାହିଁ। ବ୍ରାଉଜର ସେଟିଂରେ ଅନୁମତି ଦେଇ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।", wider: "ବଡ଼ ଅଞ୍ଚଳ ଖୋଜୁଛି...", empty: "ନିକଟରେ ସ୍ଥାନ ମିଳିଲା ନାହିଁ। ଅନ୍ୟ ଅଞ୍ଚଳ ଖୋଜନ୍ତୁ।", offline: "ନିକଟସ୍ଥ ସହାୟତା ପାଇଁ ଇଣ୍ଟରନେଟ୍ ଦରକାର। ଜରୁରୀ ନମ୍ବର 112 ଅଫଲାଇନରେ ମଧ୍ୟ କାମ କରେ।", call: "କଲ୍", directions: "ଦିଗ ଦେଖନ୍ତୁ", km: "କିମି ଦୂରେ", mins: "ପ୍ରାୟ ମିନିଟ୍" },
};

Object.assign(COPY, {
  te: { title: "మీకు దగ్గరలో సహాయం", warning: "దగ్గరలోని స్థలం మూసి ఉండవచ్చు లేదా సమాచారం పాతది కావచ్చు. వీలైతే ముందుగా కాల్ చేయండి.", area: "ప్రాంతం లేదా నగరం పేరు", placeholder: "హైదరాబాద్, విజయవాడ...", search: "వెతుకు", use: "నా స్థానాన్ని వాడు", selected: "సహాయం సమీపంలో:", change: "మార్చు", notFound: "ప్రాంతం దొరకలేదు. అక్షరాలను సరిచూసి మళ్లీ ప్రయత్నించండి.", denied: "స్థాన అనుమతి లేదు. బ్రౌజర్ సెట్టింగ్‌లలో అనుమతించి మళ్లీ ప్రయత్నించండి.", wider: "విస్తృత ప్రాంతంలో వెతుకుతున్నాం...", empty: "దగ్గరలో స్థలం దొరకలేదు. మరో ప్రాంతం ప్రయత్నించండి.", offline: "దగ్గరలో సహాయం వెతకడానికి ఇంటర్నెట్ అవసరం. అత్యవసరంలో 112కు కాల్ చేయండి.", offlineLast: "ఆఫ్‌లైన్ — చివరి నవీకరణ", call: "కాల్", directions: "దారి చూపు", km: "కి.మీ దూరం", mins: "సుమారు నిమిషాలు" },
  ta: { title: "அருகில் உள்ள உதவி", warning: "அருகிலுள்ள இடம் மூடியிருக்கலாம் அல்லது தகவல் பழையதாக இருக்கலாம். முடிந்தால் முதலில் அழைக்கவும்.", area: "பகுதி அல்லது நகரம்", placeholder: "சென்னை, மதுரை...", search: "தேடு", use: "என் இருப்பிடத்தைப் பயன்படுத்து", selected: "உதவி அருகில்:", change: "மாற்று", notFound: "பகுதி கிடைக்கவில்லை. எழுத்தைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.", denied: "இருப்பிட அனுமதி மறுக்கப்பட்டது. உலாவி அமைப்புகளில் அனுமதித்து மீண்டும் முயற்சிக்கவும்.", wider: "பெரிய பகுதியைத் தேடுகிறது...", empty: "அருகில் இடம் இல்லை. வேறு பகுதியை முயற்சிக்கவும்.", offline: "அருகிலுள்ள உதவிக்குத் இணையம் தேவை. அவசரத்தில் 112 அழைக்கவும்.", offlineLast: "ஆஃப்லைன் — கடைசியாகப் புதுப்பித்தது", call: "அழை", directions: "வழிகாட்டு", km: "கி.மீ தொலைவில்", mins: "சுமார் நிமிடங்கள்" },
  bn: { title: "আপনার কাছে সহায়তা", warning: "কাছের জায়গাটি বন্ধ থাকতে পারে বা তথ্য পুরোনো হতে পারে। সম্ভব হলে আগে কল করুন।", area: "এলাকা বা শহরের নাম", placeholder: "কলকাতা, শিলিগুড়ি...", search: "খুঁজুন", use: "আমার অবস্থান ব্যবহার করুন", selected: "সহায়তা কাছে:", change: "বদলান", notFound: "এলাকা পাওয়া যায়নি। বানান দেখে আবার চেষ্টা করুন।", denied: "অবস্থানের অনুমতি নেই। ব্রাউজার সেটিংসে অনুমতি দিয়ে আবার চেষ্টা করুন।", wider: "আরও বড় এলাকায় খোঁজা হচ্ছে...", empty: "কাছাকাছি জায়গা নেই। অন্য এলাকা চেষ্টা করুন।", offline: "কাছের সহায়তা খুঁজতে ইন্টারনেট দরকার। জরুরি অবস্থায় 112-এ কল করুন।", offlineLast: "অফলাইন — সর্বশেষ আপডেট", call: "কল", directions: "দিকনির্দেশ", km: "কিমি দূরে", mins: "প্রায় মিনিট" },
  mr: { title: "तुमच्या जवळ मदत", warning: "जवळचे ठिकाण बंद असू शकते किंवा माहिती जुनी असू शकते. शक्य असल्यास आधी फोन करा.", area: "भाग किंवा शहराचे नाव", placeholder: "मुंबई, पुणे, नागपूर...", search: "शोधा", use: "माझे स्थान वापरा", selected: "या जवळ मदत:", change: "बदला", notFound: "भाग सापडला नाही. स्पेलिंग तपासून पुन्हा प्रयत्न करा.", denied: "स्थानाची परवानगी नाकारली. ब्राउझर सेटिंग्जमध्ये परवानगी देऊन पुन्हा प्रयत्न करा.", wider: "मोठ्या भागात शोधत आहे...", empty: "जवळ ठिकाण सापडले नाही. दुसरा भाग शोधा.", offline: "जवळची मदत शोधण्यासाठी इंटरनेट आवश्यक आहे. आपत्कालीन स्थितीत 112 वर कॉल करा.", offlineLast: "ऑफलाइन — शेवटचे अद्यतन", call: "कॉल", directions: "दिशा", km: "कि.मी. दूर", mins: "अंदाजे मिनिटे" },
});

export default function NearestHelp({ language = "en" }) {
  const text = COPY[language] || COPY.en;
  const offlineStamp = text.offlineLast || (language === "hi" ? "ऑफलाइन — आखिरी अपडेट" : language === "or" ? "ଅଫଲାଇନ୍ — ଶେଷ ଅପଡେଟ୍" : "Offline — last updated");
  const [category, setCategory] = useState("");
  const [places, setPlaces] = useState([]);
  const [status, setStatus] = useState("");
  const [area, setArea] = useState("");
  const [selectedArea, setSelectedArea] = useState("");
  const [areaBased, setAreaBased] = useState(false);
  const [origin, setOrigin] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("saferoute-help-last") || "null");
      if (saved?.origin) {
        setOrigin(saved.origin); setSelectedArea(saved.selectedArea || ""); setCategory(saved.category || "");
        setAreaBased(!!saved.areaBased);
        if (saved.places) setPlaces(saved.places);
        if (!navigator.onLine && saved.places) setStatus(`${offlineStamp} ${new Date(saved.savedAt).toLocaleString()}`);
      }
      const location = JSON.parse(localStorage.getItem("saferoute-help-location") || "null");
      if (location?.origin) { setOrigin(location.origin); setSelectedArea(location.selectedArea || ""); setAreaBased(!!location.areaBased); }
    } catch {}
  }, []);
  async function search(type, location, isArea = false) {
    if (!navigator.onLine) {
      if (location?.latitude != null && location?.longitude != null) {
        const key = `saferoute-help-${type}-${Number(location.latitude).toFixed(3)}-${Number(location.longitude).toFixed(3)}`;
        try { const saved = JSON.parse(localStorage.getItem(key) || "null"); if (saved?.places) { setCategory(type); setPlaces(saved.places); setStatus(`${offlineStamp} ${new Date(saved.savedAt).toLocaleString()}`); return; } } catch {}
      }
      setStatus("Internet needed for new search. Call 112 in emergency."); return;
    }
    setCategory(type); setPlaces([]); setBusy(true); setStatus("");
    const radii = [5000, 10000, 15000, 25000];
    let collected = [];
    try {
      for (let i = 0; i < radii.length; i += 1) {
        if (i > 0) setStatus(text.wider);
        const params = new URLSearchParams({ type, radius: String(radii[i]) });
        if (isArea) params.set("area", location);
        else { params.set("lat", String(location.latitude)); params.set("lon", String(location.longitude)); }
        if (areaBased && selectedArea && radii[i] === 10000) params.set("areaName", selectedArea);
        const response = await fetch(`/api/nearest-help?${params}`);
        if (!response.ok) throw new Error("lookup");
        const data = await response.json();
        if (data.origin) setOrigin(data.origin);
        const byId = new Map([...collected, ...(data.places || [])].map((place) => [place.id, place]));
        collected = [...byId.values()].sort((a, b) => a.distanceKm - b.distanceKm);
        setPlaces(collected);
        const enoughResults = collected.length >= 10 && (areaBased ? radii[i] >= 10000 : type !== "hospital" || radii[i] >= 15000);
        if (enoughResults || i === radii.length - 1) {
          setStatus(collected.length ? "" : text.empty);
          const center = data.origin || location;
          try {
            const savedAt = new Date().toISOString();
            localStorage.setItem(`saferoute-help-${type}-${Number(center.latitude ?? center.lat).toFixed(3)}-${Number(center.longitude ?? center.lon).toFixed(3)}`, JSON.stringify({ places: collected, savedAt }));
            localStorage.setItem("saferoute-help-last", JSON.stringify({ places: collected, savedAt, origin: center, category: type, selectedArea, areaBased }));
          } catch {}
          return;
        }
      }
      setPlaces(collected);
      setStatus(collected.length ? "" : text.empty);
    } catch { setPlaces(collected); setStatus(collected.length ? "" : (navigator.onLine ? text.empty : text.offline)); }
    finally { setBusy(false); }
  }
  async function chooseArea(event) {
    event.preventDefault();
    if (!area.trim()) return;
    if (!navigator.onLine) { setStatus(text.offline); return; }
    setBusy(true); setStatus(""); setPlaces([]);
    try {
      const params = new URLSearchParams({ type: "locate", radius: "5000", area: area.trim() });
      const response = await fetch(`/api/nearest-help?${params}`);
      const data = await response.json();
      if (!response.ok || !data.origin) { setSelectedArea(""); setOrigin(null); setStatus(text.notFound); return; }
      setOrigin({ latitude: data.origin.lat, longitude: data.origin.lon });
      setSelectedArea(area.trim()); setAreaBased(true); setCategory(""); setStatus("");
      try { localStorage.setItem("saferoute-help-location", JSON.stringify({ origin: { latitude: data.origin.lat, longitude: data.origin.lon }, selectedArea: area.trim(), areaBased: true })); } catch {}
    } catch { setStatus(navigator.onLine ? text.notFound : text.offline); }
    finally { setBusy(false); }
  }
  function useLocation() {
    if (!navigator.onLine) { setStatus(text.offline); return; }
    if (!navigator.geolocation) { setStatus(text.denied); return; }
    setBusy(true); setStatus("");
    navigator.geolocation.getCurrentPosition((position) => {
      setOrigin({ latitude: position.coords.latitude, longitude: position.coords.longitude });
      setSelectedArea(language === "hi" ? "आपकी वर्तमान लोकेशन" : language === "or" ? "ଆପଣଙ୍କ ବର୍ତ୍ତମାନର ଅବସ୍ଥାନ" : "Your current location"); setAreaBased(false);
      setCategory(""); setPlaces([]); setBusy(false);
      try { localStorage.setItem("saferoute-help-location", JSON.stringify({ origin: { latitude: position.coords.latitude, longitude: position.coords.longitude }, selectedArea: "", areaBased: false })); } catch {}
    }, () => { setBusy(false); setStatus(text.denied); }, { enableHighAccuracy: true, timeout: 12000 });
  }
  function directions(place) {
    const from = origin ? `${origin.latitude},${origin.longitude}` : "";
    window.open(`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${place.latitude},${place.longitude}&travelmode=driving`, "_blank", "noopener,noreferrer");
  }
  return <section className="nearest-help panel">
    <h2>{text.title}</h2>
    <p className="nearest-warning">{text.warning}</p>
    <form className="nearest-search" onSubmit={chooseArea}><label htmlFor="nearest-area">{text.area}</label><div><input id="nearest-area" value={area} onChange={(event) => setArea(event.target.value)} placeholder={text.placeholder} /><button type="submit" disabled={busy}>{text.search}</button></div><button type="button" className="ghost nearest-location" disabled={busy} onClick={useLocation}>{text.use}</button></form>
    {selectedArea && <p className="nearest-selected" role="status">{text.selected} <strong>{selectedArea}</strong> <button type="button" className="ghost" onClick={() => { setSelectedArea(""); setOrigin(null); setPlaces([]); setCategory(""); setStatus(""); }}>{text.change}</button></p>}
    <div className="nearest-categories">{CATEGORIES.map(([key, icon, names]) => <button key={key} type="button" disabled={busy || !origin} aria-pressed={category === key} onClick={() => search(key, origin)}><span aria-hidden="true">{icon}</span>{names[language] || names.en}</button>)}</div>
    {status && <p className="nearest-status" role="status">{status}</p>}
    {busy && <p className="nearest-status" role="status">{text.wider}</p>}
    {places.map((place) => <article className="nearest-place" key={place.id}><strong>{place.name}</strong><span>{place.distanceKm} {text.km} · {Math.max(1, Math.round(place.distanceKm / 30 * 60))} {text.mins}</span>{place.address && <small>{place.address}</small>}<div>{place.phone && <a className="nearest-action" href={`tel:${place.phone}`}>{text.call}</a>}<button type="button" className="nearest-action" onClick={() => directions(place)}>{text.directions}</button></div></article>)}
    <small className="nearest-credit">Map data: OpenStreetMap contributors</small>
  </section>;
}
