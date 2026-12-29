"use client";
import { useMemo, useState } from "react";

const HELPLINES = [
  { id: "all", icon: "🆘", numbers: ["112"], en: "All India Emergency", hi: "अखिल भारतीय आपातकाल", or: "ସର୍ବଭାରତୀୟ ଜରୁରୀକାଳୀନ", whenEn: "For police, fire, ambulance, or any urgent emergency.", whenHi: "पुलिस, अग्निशमन, एम्बुलेंस या किसी भी आपात स्थिति में।", whenOr: "ପୋଲିସ, ଅଗ୍ନିଶମ, ଆମ୍ବୁଲାନ୍ସ କିମ୍ବା ଯେକୌଣସି ଜରୁରୀ ସ୍ଥିତିରେ।" },
  { id: "ambulance", icon: "🚑", numbers: ["108"], en: "Ambulance", hi: "एम्बुलेंस", or: "ଆମ୍ବୁଲାନ୍ସ", whenEn: "For urgent medical transport and ambulance help.", whenHi: "तत्काल चिकित्सा सहायता और एम्बुलेंस के लिए।", whenOr: "ଜରୁରୀ ଚିକିତ୍ସା ସହାୟତା ଓ ଆମ୍ବୁଲାନ୍ସ ପାଇଁ।" },
  { id: "fire", icon: "🚒", numbers: ["101"], en: "Fire", hi: "अग्निशमन", or: "ଅଗ୍ନିଶମ", whenEn: "For fire, rescue, or a fire-related emergency.", whenHi: "आग, बचाव या अग्नि-संबंधी आपात स्थिति में।", whenOr: "ଅଗ୍ନିକାଣ୍ଡ, ଉଦ୍ଧାର କିମ୍ବା ଅଗ୍ନି ସମ୍ବନ୍ଧୀୟ ଜରୁରୀ ସ୍ଥିତିରେ।" },
  { id: "police", icon: "🚓", numbers: ["100"], en: "Police", hi: "पुलिस", or: "ପୋଲିସ", whenEn: "For urgent police assistance.", whenHi: "तत्काल पुलिस सहायता के लिए।", whenOr: "ଜରୁରୀ ପୋଲିସ ସହାୟତା ପାଇଁ।" },
  { id: "disaster", icon: "🌧️", numbers: ["1070", "1077"], en: "Disaster Management — State / District", hi: "आपदा प्रबंधन — राज्य / ज़िला", or: "ବିପର୍ଯ୍ୟୟ ପରିଚାଳନା — ରାଜ୍ୟ / ଜିଲ୍ଲା", whenEn: "1070: State Relief Commissioner. 1077: District control room (where available).", whenHi: "1070: राज्य राहत आयुक्त। 1077: ज़िला नियंत्रण कक्ष (जहाँ उपलब्ध हो)।", whenOr: "1070: ରାଜ୍ୟ ରିଲିଫ୍ କମିଶନର। 1077: ଜିଲ୍ଲା ନିୟନ୍ତ୍ରଣ କକ୍ଷ (ଯେଉଁଠାରେ ଉପଲବ୍ଧ)।" },
  { id: "women", icon: "👩‍🦰", numbers: ["1091", "181"], en: "Women Helpline", hi: "महिला हेल्पलाइन", or: "ମହିଳା ହେଲ୍ପଲାଇନ୍", whenEn: "For women in distress or needing support.", whenHi: "संकट में या सहायता चाहने वाली महिलाओं के लिए।", whenOr: "ସଙ୍କଟରେ ଥିବା କିମ୍ବା ସହାୟତା ଆବଶ୍ୟକ ମହିଳାଙ୍କ ପାଇଁ।" },
  { id: "child", icon: "🧒", numbers: ["1098"], en: "Child Helpline", hi: "बाल हेल्पलाइन", or: "ଶିଶୁ ହେଲ୍ପଲାଇନ୍", whenEn: "For a child who needs care, protection, or urgent help.", whenHi: "देखभाल, सुरक्षा या तत्काल सहायता चाहने वाले बच्चे के लिए।", whenOr: "ଯତ୍ନ, ସୁରକ୍ଷା କିମ୍ବା ଜରୁରୀ ସହାୟତା ଆବଶ୍ୟକ ଶିଶୁଙ୍କ ପାଇଁ।" },
  { id: "senior", icon: "🧓", numbers: ["14567"], en: "Senior Citizen Helpline", hi: "वरिष्ठ नागरिक हेल्पलाइन", or: "ବରିଷ୍ଠ ନାଗରିକ ହେଲ୍ପଲାଇନ୍", whenEn: "For senior citizens needing support or information.", whenHi: "सहायता या जानकारी चाहने वाले वरिष्ठ नागरिकों के लिए।", whenOr: "ସହାୟତା କିମ୍ବା ସୂଚନା ଆବଶ୍ୟକ ବରିଷ୍ଠ ନାଗରିକଙ୍କ ପାଇଁ।" },
  { id: "cyber", icon: "🛡️", numbers: ["1930"], en: "Cyber Crime", hi: "साइबर अपराध", or: "ସାଇବର ଅପରାଧ", whenEn: "To report cyber financial fraud quickly.", whenHi: "साइबर वित्तीय धोखाधड़ी की जल्दी रिपोर्ट करने के लिए।", whenOr: "ସାଇବର ଆର୍ଥିକ ଠକେଇ ଶୀଘ୍ର ରିପୋର୍ଟ କରିବା ପାଇଁ।" },
  { id: "odisha", icon: "📍", numbers: ["1070"], en: "Odisha State Emergency Operation Centre", hi: "ओडिशा राज्य आपातकालीन संचालन केंद्र", or: "ଓଡ଼ିଶା ରାଜ୍ୟ ଜରୁରୀକାଳୀନ କାର୍ଯ୍ୟ କେନ୍ଦ୍ର", whenEn: "For Odisha state disaster and emergency control room assistance.", whenHi: "ओडिशा राज्य आपदा और आपातकालीन नियंत्रण कक्ष सहायता के लिए।", whenOr: "ଓଡ଼ିଶା ରାଜ୍ୟ ବିପର୍ଯ୍ୟୟ ଓ ଜରୁରୀ ନିୟନ୍ତ୍ରଣ କକ୍ଷ ସହାୟତା ପାଇଁ।" },
];
const UI = { en: { title: "Emergency Numbers", search: "Search helplines", empty: "No helpline matches your search." }, hi: { title: "आपातकालीन नंबर", search: "हेल्पलाइन खोजें", empty: "आपकी खोज से कोई हेल्पलाइन नहीं मिली।" }, or: { title: "ଜରୁରୀ ନମ୍ବର", search: "ହେଲ୍ପଲାଇନ୍ ଖୋଜନ୍ତୁ", empty: "ଆପଣଙ୍କ ଖୋଜ ସହ ମେଳ ହେଉଥିବା ହେଲ୍ପଲାଇନ୍ ମିଳିଲା ନାହିଁ।" } };

export default function EmergencyHelplines({ language = "en" }) {
  const [query, setQuery] = useState("");
  const ui = UI[language] || UI.en;
  const items = useMemo(() => HELPLINES.filter((item) => `${item.en} ${item.hi} ${item.or} ${item.numbers.join(" ")}`.toLowerCase().includes(query.trim().toLowerCase())), [query]);
  return <section className="panel helplines" id="emergency-helplines"><h2>{ui.title}</h2><label className="helpline-search-label" htmlFor="helpline-search">{ui.search}</label><input id="helpline-search" className="helpline-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={ui.search}/>{items.length ? items.map((item) => <article className="helpline-card" key={item.id}><span className="helpline-icon" aria-hidden="true">{item.icon}</span><div className="helpline-copy"><h3>{item[language] || item.en}</h3><p>{item[`when${language === "hi" ? "Hi" : language === "or" ? "Or" : "En"}`]}</p></div><div className="helpline-numbers">{item.numbers.map((number) => <a href={`tel:${number}`} key={number}><strong>{number}</strong><span>{language === "hi" ? "कॉल" : language === "or" ? "କଲ୍" : "Call"}</span></a>)}</div></article>) : <p>{ui.empty}</p>}</section>;
}

export const HELPLINE_SOURCES = [
  ["National Portal of India — Helpline Directory", "https://www.india.gov.in/directory/helpline"],
  ["Odisha Police — Helpline Numbers", "https://police.odisha.gov.in/en/sun/helplinenumber"],
  ["Kalahandi District, Odisha — Disaster Management (1070 / State EOC)", "https://kalahandi.odisha.gov.in/en/directory/disaster-management"],
  ["Kendrapara District, Odisha — Helpline Directory (1077 District Control Room)", "https://kendrapada.odisha.gov.in/en/helpline-directory"],
  ["Ganjam District, Odisha — Helpline Directory (108 Ambulance)", "https://ganjam.odisha.gov.in/en/helpline-directory"],
];
