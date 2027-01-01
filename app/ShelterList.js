"use client";

import { useEffect, useMemo, useState } from "react";
import SNAPSHOT from "./osdmaShelters.json";
import { distanceKm } from "./lib/geo.js";
import { OSDMA_URL } from "./lib/osdma.js";
import CMRF from "./cmrfShelters.json";

const DISTRICTS = [
  "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh", "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Kendujhar", "Khordha", "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh",
];

// State-first shape keeps this offline data extensible to other states.
const SHELTERS_BY_STATE = {
  Odisha: {
    Khordha: {
      source: "Khordha District evacuation list (official district document; published about 2019)",
      url: "https://khordha.odisha.gov.in/sites/default/files/2023-06/00_0.pdf",
      records: [
        { name: "Cyclone Shelter Kantalbai", area: "Kantalbai", address: "Kantalbai Colony, Tangi, Khordha" },
        { name: "Bhagabatipada Cyclone Shelter", area: "Lendo", address: "Lendo GP, Tangi, Khordha" },
        { name: "Aredi Cyclone Shelter", area: "Lendo", address: "Lendo GP, Tangi, Khordha" },
        { name: "Laxmidharpur Cyclone Shelter", area: "Pariorada", address: "Pariorada GP, Tangi, Khordha" },
      ],
    },
    Ganjam: {
      source: "Ganjam District Disaster Management Plan (official district document; 2019)",
      url: "https://ganjam.odisha.gov.in/sites/default/files/2023-06/2019071815.pdf",
      records: [
        { name: "Jagadalpur U.P. School MFS", area: "Jagadalpur", address: "Gunthapada GP, Aska, Ganjam" },
        { name: "Maharajpur MFS", area: "Maharajpur", address: "Sidhanai GP, Aska, Ganjam; in front of the U.P. School" },
        { name: "Mandara MFS", area: "Mandara", address: "Inginaatti GP, Belaguntha, Ganjam; near the U.P. School" },
        { name: "Turumu MFS", area: "Turumu", address: "Turumu, Bhanjanagar, Ganjam; community land" },
      ],
    },
    Mayurbhanj: {
      source: "Mayurbhanj District Disaster Management Plan (official district document; 2015)",
      url: "https://mayurbhanj.odisha.gov.in/sites/default/files/2023-07/2018032016.pdf",
      records: [
        { name: "R.K. High School", area: "Singtia", address: "Balabhadrapur GP, Barasahi, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Barasahi High School", area: "Barasahi", address: "Barasahi GP, Barasahi, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Munilal Bidyapitha", area: "Baisinga", address: "Baisinga GP, Betnoti, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Government Girls High School", area: "Betnoti", address: "Betnoti GP, Betnoti, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Jayapur High School", area: "Jaipur", address: "Jaipur GP, G.B. Nagar, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Sainkula Damodar High School", area: "Sainkula", address: "Sainkula GP, G.B. Nagar, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Kushalda High School", area: "Kushalda", address: "Kushalda GP, G.B. Nagar, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Durdura High School", area: "Durdura", address: "Podadiha GP, Jashipur, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Government Boys High School", area: "Jashipur", address: "Jashipur GP, Jashipur, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Kaptipada High School", area: "Kaptipada", address: "Kaptipada GP, Kaptipada, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Dinabandhu Bidyapitha", area: "Sanbisol", address: "Sanabisol GP, Kaptipada, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Dukura High School", area: "Dukura", address: "Dukura GP, Khunta, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Similipal High School", area: "Bholagadia", address: "Bholagadia GP, Khunta, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Rangamatia High School", area: "Rangamatia", address: "Rangamatia GP, Samakhunta, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "LMP High School", area: "Dhanpur", address: "Samakhunta GP, Samakhunta, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Panchasakha High School", area: "Mirgamundi", address: "Bharandia GP, Thakurmunda, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Thakurmunda Boys High School", area: "Thakurmunda", address: "Thakurmunda GP, Thakurmunda, Mayurbhanj; school building-cum-cyclone shelter" },
        { name: "Radho High School", area: "Radho", address: "Radho GP, Udala, Mayurbhanj; school building-cum-cyclone shelter" },
      ],
    },
    Puri: {
      source: "Puri District Disaster Management Plan 2017–18 (official district document)",
      url: "https://puri.odisha.gov.in/sites/default/files/2023-07/District%20Disaster%20management%20Plan%202017-18%20Vol%201.pdf",
      records: [
        { name: "Astaranga H.S.", area: "Astaranga", address: "Astaranga block, Puri" },
        { name: "B.D. High School", area: "Naiguan", address: "Naiguan, Puri" },
        { name: "Bantilo H.S.", area: "Bantilo, Korana", address: "Bantilo, Korana, Puri" },
        { name: "Patalada H.S.", area: "Patalada", address: "Patalada, Puri" },
      ],
    },
  },
};

const COPY = {
  en: { title: "Odisha Shelter List", district: "District", choose: "Choose a district", search: "Search area or shelter", placeholder: "Enter a city, area, or shelter name", warning: "Shelters open only when government announces. Call 1070 / 112 to confirm.", upcoming: "Official shelter list coming soon for {district}. Call 1070.", none: "No matching official shelter record in this district.", source: "Official source", checked: "Checked", directions: "Directions", address: "Area / address", dataNote: "These are locations listed in older official district documents. The list does not confirm that a shelter is open now.", results: "official records", noDistrict: "Choose a district to see available official records." },
  hi: { title: "ओडिशा आश्रय सूची", district: "जिला", choose: "जिला चुनें", search: "इलाका या आश्रय खोजें", placeholder: "शहर, इलाका या आश्रय का नाम लिखें", warning: "आश्रय तभी खुलते हैं जब सरकार घोषणा करती है। पुष्टि के लिए 1070 / 112 पर कॉल करें।", upcoming: "{district} की आधिकारिक आश्रय सूची जल्द आएगी। 1070 पर कॉल करें।", none: "इस जिले में इस खोज से मेल खाता कोई आधिकारिक रिकॉर्ड नहीं मिला।", source: "आधिकारिक स्रोत", checked: "जाँच की तारीख", directions: "रास्ता देखें", address: "इलाका / पता", dataNote: "ये पुराने आधिकारिक जिला दस्तावेज़ों में दिए गए स्थान हैं। इससे यह पुष्टि नहीं होती कि आश्रय अभी खुला है।", results: "आधिकारिक रिकॉर्ड", noDistrict: "उपलब्ध आधिकारिक रिकॉर्ड देखने के लिए जिला चुनें।" },
  or: { title: "ଓଡ଼ିଶା ଆଶ୍ରୟ ତାଲିକା", district: "ଜିଲ୍ଲା", choose: "ଜିଲ୍ଲା ବାଛନ୍ତୁ", search: "ଅଞ୍ଚଳ କିମ୍ବା ଆଶ୍ରୟ ଖୋଜନ୍ତୁ", placeholder: "ସହର, ଅଞ୍ଚଳ କିମ୍ବା ଆଶ୍ରୟ ନାମ ଲେଖନ୍ତୁ", warning: "ସରକାର ଘୋଷଣା କଲେ ହିଁ ଆଶ୍ରୟ ଖୋଲେ। ନିଶ୍ଚିତ କରିବାକୁ 1070 / 112 କୁ କଲ୍ କରନ୍ତୁ।", upcoming: "{district} ପାଇଁ ଅଧିକାରିକ ଆଶ୍ରୟ ତାଲିକା ଶୀଘ୍ର ଆସିବ। 1070 କୁ କଲ୍ କରନ୍ତୁ।", none: "ଏହି ଜିଲ୍ଲାରେ ଖୋଜ ସହ ମେଳ ହେଉଥିବା ଅଧିକାରିକ ରେକର୍ଡ ନାହିଁ।", source: "ଅଧିକାରିକ ଉତ୍ସ", checked: "ଯାଞ୍ଚ ତାରିଖ", directions: "ରାସ୍ତା ଦେଖନ୍ତୁ", address: "ଅଞ୍ଚଳ / ଠିକଣା", dataNote: "ଏଗୁଡ଼ିକ ପୁରୁଣା ଅଧିକାରିକ ଜିଲ୍ଲା ଦଲିଲରେ ଥିବା ସ୍ଥାନ। ଏଥିରୁ ଆଶ୍ରୟ ଏବେ ଖୋଲା ଅଛି ବୋଲି ନିଶ୍ଚିତ ହୁଏନାହିଁ।", results: "ଅଧିକାରିକ ରେକର୍ଡ", noDistrict: "ଉପଲବ୍ଧ ଅଧିକାରିକ ରେକର୍ଡ ଦେଖିବାକୁ ଜିଲ୍ଲା ବାଛନ୍ତୁ।" },
  te: { title: "ఒడిశా ఆశ్రయాల జాబితా", district: "జిల్లా", choose: "జిల్లాను ఎంచుకోండి", search: "ప్రాంతం లేదా ఆశ్రయం వెతకండి", placeholder: "నగరం, ప్రాంతం లేదా ఆశ్రయం పేరు నమోదు చేయండి", warning: "ప్రభుత్వం ప్రకటించినప్పుడు మాత్రమే ఆశ్రయాలు తెరుస్తారు. నిర్ధారించడానికి 1070 / 112కు కాల్ చేయండి.", upcoming: "{district} అధికారిక ఆశ్రయాల జాబితా త్వరలో వస్తుంది. 1070కు కాల్ చేయండి.", none: "ఈ జిల్లాలో ఈ శోధనకు సరిపోయే అధికారిక రికార్డు లేదు.", source: "అధికారిక మూలం", checked: "పరిశీలించిన తేదీ", directions: "దారి చూపు", address: "ప్రాంతం / చిరునామా", dataNote: "ఇవి పాత అధికారిక జిల్లా పత్రాల్లో ఉన్న ప్రదేశాలు. ఆశ్రయం ఇప్పుడు తెరిచి ఉందని ఈ జాబితా నిర్ధారించదు.", results: "అధికారిక రికార్డులు", noDistrict: "అధికారిక రికార్డులు చూడటానికి జిల్లాను ఎంచుకోండి." },
  ta: { title: "ஒடிசா தங்குமிடப் பட்டியல்", district: "மாவட்டம்", choose: "மாவட்டத்தைத் தேர்ந்தெடுக்கவும்", search: "பகுதி அல்லது தங்குமிடத்தைத் தேடுங்கள்", placeholder: "நகரம், பகுதி அல்லது தங்குமிடப் பெயரை உள்ளிடவும்", warning: "அரசு அறிவித்தால் மட்டுமே தங்குமிடங்கள் திறக்கப்படும். உறுதிப்படுத்த 1070 / 112-ஐ அழைக்கவும்.", upcoming: "{district} மாவட்டத்திற்கான அதிகாரப்பூர்வ பட்டியல் விரைவில் வரும். 1070-ஐ அழைக்கவும்.", none: "இந்த மாவட்டத்தில் இந்தத் தேடலுக்குப் பொருந்தும் அதிகாரப்பூர்வ பதிவு இல்லை.", source: "அதிகாரப்பூர்வ மூலம்", checked: "சரிபார்த்த தேதி", directions: "வழிகாட்டு", address: "பகுதி / முகவரி", dataNote: "இவை பழைய அதிகாரப்பூர்வ மாவட்ட ஆவணங்களில் உள்ள இடங்கள். தங்குமிடம் இப்போது திறந்திருப்பதை இந்தப் பட்டியல் உறுதி செய்யாது.", results: "அதிகாரப்பூர்வ பதிவுகள்", noDistrict: "அதிகாரப்பூர்வ பதிவுகளைப் பார்க்க மாவட்டத்தைத் தேர்ந்தெடுக்கவும்." },
  bn: { title: "ওড়িশার আশ্রয়তালিকা", district: "জেলা", choose: "জেলা বেছে নিন", search: "এলাকা বা আশ্রয় খুঁজুন", placeholder: "শহর, এলাকা বা আশ্রয়ের নাম লিখুন", warning: "সরকার ঘোষণা করলেই আশ্রয় খোলা হয়। নিশ্চিত করতে 1070 / 112 নম্বরে কল করুন।", upcoming: "{district} জেলার সরকারি আশ্রয়তালিকা শীঘ্রই আসবে। 1070 নম্বরে কল করুন।", none: "এই জেলায় খোঁজের সঙ্গে মেলে এমন সরকারি রেকর্ড নেই।", source: "সরকারি উৎস", checked: "যাচাইয়ের তারিখ", directions: "দিকনির্দেশ", address: "এলাকা / ঠিকানা", dataNote: "এগুলি পুরোনো সরকারি জেলা নথিতে থাকা স্থান। আশ্রয় এখন খোলা আছে কি না, এই তালিকা তা নিশ্চিত করে না।", results: "সরকারি রেকর্ড", noDistrict: "সরকারি রেকর্ড দেখতে একটি জেলা বেছে নিন।" },
  mr: { title: "ओडिशा निवारा यादी", district: "जिल्हा", choose: "जिल्हा निवडा", search: "भाग किंवा निवारा शोधा", placeholder: "शहर, भाग किंवा निवाऱ्याचे नाव लिहा", warning: "सरकारने जाहीर केल्यावरच निवारे उघडतात. खात्रीसाठी 1070 / 112 वर कॉल करा.", upcoming: "{district} जिल्ह्याची अधिकृत निवारा यादी लवकरच उपलब्ध होईल. 1070 वर कॉल करा.", none: "या जिल्ह्यात या शोधाशी जुळणारी अधिकृत नोंद नाही.", source: "अधिकृत स्रोत", checked: "तपासणीची तारीख", directions: "मार्ग दाखवा", address: "भाग / पत्ता", dataNote: "ही ठिकाणे जुन्या अधिकृत जिल्हा कागदपत्रांत नमूद आहेत. निवारा आत्ता उघडा आहे याची ही यादी खात्री देत नाही.", results: "अधिकृत नोंदी", noDistrict: "अधिकृत नोंदी पाहण्यासाठी जिल्हा निवडा." },
};

// Statewide list from the Chief Minister's Relief Fund, merged with the district documents above.
const CMRF_SOURCE = "Chief Minister's Relief Fund, Odisha: flood and cyclone shelter list";
const CMRF_URL = "https://cmrfodisha.gov.in/?q=node%2F5";
const OSDMA_SOURCE = "Odisha State Disaster Management Authority (OSDMA): shelter locations";
const CACHE_KEY = "saferoute-shelters";
const PAGE_SIZE = 30;
const key = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");

// OSDMA records (with coordinates) come first; older lists only add places OSDMA does not have.
function mergeShelters(official) {
  return DISTRICTS.flatMap((district) => {
    const listed = official.filter((item) => item.district === district);
    const seen = new Set(listed.flatMap((item) => [item.name, ...item.address.split(",")]).map(key));
    const local = SHELTERS_BY_STATE.Odisha[district];
    return [
      ...listed.map((item) => ({ ...item, source: OSDMA_SOURCE, url: OSDMA_URL })),
      ...[
        ...(local?.records || []).map((item) => ({ ...item, district, source: local.source, url: local.url })),
        ...(CMRF[district] || []).map((item) => ({ ...item, district, source: CMRF_SOURCE, url: CMRF_URL })),
      ].filter((item) => !seen.has(key(item.area)) && !seen.has(key(item.name))),
    ];
  });
}

// Demo entries for districts with no official record. Shown only on request, never with directions.
const SAMPLES = ["School", "Community Hall", "Cyclone Shelter"].map((kind, index) => ({ name: `Sample ${kind} ${index + 1}`, address: `Example address ${index + 1}` }));

const EXTRA_COPY = {
  en: { near: "Shelters near me", locating: "Finding your location…", denied: "Location is not available. Choose a district instead.", nearest: "Nearest shelters to you (straight-line distance)", km: "km away", more: "Show more", type: "Type", updated: "List updated", note: "Locations from official government lists. A listing does not confirm that a shelter is open now." },
  hi: { near: "मेरे पास के आश्रय", locating: "आपकी लोकेशन खोज रहे हैं…", denied: "लोकेशन उपलब्ध नहीं है। जिला चुनें।", nearest: "आपके सबसे नज़दीकी आश्रय (सीधी दूरी)", km: "किमी दूर", more: "और दिखाएँ", type: "प्रकार", updated: "सूची अपडेट", note: "ये स्थान सरकारी सूचियों से हैं। सूची में होने का मतलब यह नहीं कि आश्रय अभी खुला है।" },
  or: { near: "ମୋ ନିକଟର ଆଶ୍ରୟ", locating: "ଆପଣଙ୍କ ଅବସ୍ଥାନ ଖୋଜୁଛି…", denied: "ଅବସ୍ଥାନ ମିଳୁନାହିଁ। ଜିଲ୍ଲା ବାଛନ୍ତୁ।", nearest: "ଆପଣଙ୍କ ନିକଟତମ ଆଶ୍ରୟ (ସିଧା ଦୂରତା)", km: "କିମି ଦୂର", more: "ଅଧିକ ଦେଖାନ୍ତୁ", type: "ପ୍ରକାର", updated: "ତାଲିକା ଅପଡେଟ୍", note: "ଏହି ସ୍ଥାନଗୁଡ଼ିକ ସରକାରୀ ତାଲିକାରୁ। ତାଲିକାରେ ଥିଲେ ଆଶ୍ରୟ ଏବେ ଖୋଲା ବୋଲି ନିଶ୍ଚିତ ହୁଏନାହିଁ।" },
  te: { near: "నా దగ్గరి ఆశ్రయాలు", locating: "మీ స్థానాన్ని వెతుకుతున్నాం…", denied: "స్థానం అందుబాటులో లేదు. జిల్లాను ఎంచుకోండి.", nearest: "మీకు అతి దగ్గరి ఆశ్రయాలు (సరళరేఖ దూరం)", km: "కి.మీ దూరం", more: "మరిన్ని చూపు", type: "రకం", updated: "జాబితా నవీకరణ", note: "ఈ ప్రదేశాలు ప్రభుత్వ జాబితాల నుండి. జాబితాలో ఉంటే ఆశ్రయం ఇప్పుడు తెరిచి ఉందని కాదు." },
  ta: { near: "அருகிலுள்ள தங்குமிடங்கள்", locating: "உங்கள் இருப்பிடத்தைத் தேடுகிறது…", denied: "இருப்பிடம் கிடைக்கவில்லை. மாவட்டத்தைத் தேர்ந்தெடுக்கவும்.", nearest: "உங்களுக்கு மிக அருகிலுள்ளவை (நேர்கோட்டுத் தூரம்)", km: "கி.மீ தொலைவு", more: "மேலும் காட்டு", type: "வகை", updated: "பட்டியல் புதுப்பிப்பு", note: "இவை அரசுப் பட்டியல்களில் உள்ள இடங்கள். தங்குமிடம் இப்போது திறந்திருப்பதை இது உறுதி செய்யாது." },
  bn: { near: "আমার কাছের আশ্রয়", locating: "আপনার অবস্থান খোঁজা হচ্ছে…", denied: "অবস্থান পাওয়া যায়নি। জেলা বেছে নিন।", nearest: "আপনার সবচেয়ে কাছের আশ্রয় (সরলরেখায় দূরত্ব)", km: "কিমি দূরে", more: "আরও দেখুন", type: "ধরন", updated: "তালিকা হালনাগাদ", note: "স্থানগুলি সরকারি তালিকা থেকে নেওয়া। তালিকায় থাকলেই আশ্রয় এখন খোলা, তা নয়।" },
  mr: { near: "माझ्या जवळचे निवारे", locating: "तुमचे ठिकाण शोधत आहे…", denied: "ठिकाण उपलब्ध नाही. जिल्हा निवडा.", nearest: "तुमच्या सर्वात जवळचे निवारे (सरळ अंतर)", km: "किमी दूर", more: "आणखी दाखवा", type: "प्रकार", updated: "यादी अद्यतन", note: "ही ठिकाणे सरकारी याद्यांतील आहेत. यादीत असणे म्हणजे निवारा आत्ता उघडा आहे असे नाही." },
};

export default function ShelterList({ language = "en" }) {
  const copy = COPY[language] || COPY.en;
  const [district, setDistrict] = useState("");
  const [query, setQuery] = useState("");
  const [data, setData] = useState(SNAPSHOT);
  const [origin, setOrigin] = useState(null);
  const [locationState, setLocationState] = useState("idle");
  const [shown, setShown] = useState(PAGE_SIZE);
  const [demo, setDemo] = useState(false);
  const extra = EXTRA_COPY[language] || EXTRA_COPY.en;

  useEffect(() => {
    let active = true;
    try {
      const saved = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (saved?.shelters?.length && saved.updatedAt > SNAPSHOT.updatedAt) setData(saved);
    } catch {}
    fetch("/api/shelters").then((response) => response.ok ? response.json() : null).then((result) => {
      if (!active || !result?.live || !result.shelters?.length) return;
      setData(result);
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(result)); } catch {}
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const all = useMemo(() => mergeShelters(data.shelters), [data]);
  const inDistrict = useMemo(() => district ? all.filter((item) => item.district === district) : all, [all, district]);
  const records = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    const matches = needle ? inDistrict.filter((item) => `${item.name} ${item.address} ${item.district}`.toLocaleLowerCase().includes(needle)) : inDistrict;
    if (!origin) return matches;
    return matches.filter((item) => item.lat != null).map((item) => ({ ...item, distance: distanceKm(origin.lat, origin.lon, item.lat, item.lon) })).sort((a, b) => a.distance - b.distance);
  }, [inDistrict, query, origin]);
  useEffect(() => { setShown(PAGE_SIZE); setDemo(false); }, [district, query, origin]);

  function findNearMe() {
    if (!navigator.geolocation) { setLocationState("denied"); return; }
    setLocationState("locating");
    navigator.geolocation.getCurrentPosition(({ coords }) => { setDistrict(""); setQuery(""); setOrigin({ lat: coords.latitude, lon: coords.longitude }); setLocationState("idle"); }, () => setLocationState("denied"), { enableHighAccuracy: true, timeout: 12000 });
  }

  return <section className="panel shelter-list" id="odisha-shelter-list">
    <h2>{copy.title}</h2>
    <p className="shelter-warning">{copy.warning}</p>
    <p className="shelter-data-note">{extra.note}</p>
    <button type="button" className="shelter-near" onClick={findNearMe} disabled={locationState === "locating"}>📍 {locationState === "locating" ? extra.locating : extra.near}</button>
    {locationState === "denied" && <p className="shelter-empty" role="status">{extra.denied}</p>}
    <label className="shelter-label" htmlFor="shelter-district">{copy.district}</label>
    <select id="shelter-district" className="shelter-input" value={district} onChange={(event) => { setOrigin(null); setDistrict(event.target.value); }}>
      <option value="">{copy.choose}</option>
      {DISTRICTS.map((name) => <option key={name} value={name}>{name}</option>)}
    </select>
    <label className="shelter-label" htmlFor="shelter-search">{copy.search}</label>
    <input id="shelter-search" className="shelter-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.placeholder}/>
    {!district && !query.trim() && !origin ? <p className="shelter-empty">{copy.noDistrict}</p> : district && inDistrict.length === 0 ? <>
      <p className="shelter-empty">{copy.upcoming.replace("{district}", district)}</p>
      <button type="button" className="ghost" onClick={() => setDemo(!demo)}>{demo ? "Hide sample entries" : "Show sample entries (demo)"}</button>
      {demo && <div className="shelter-cards">{SAMPLES.map((item) => <article className="shelter-card shelter-sample" key={item.name}>
        <p className="shelter-warning"><strong>SAMPLE DATA: not a real shelter. Do not travel here. Call 1070 / 112.</strong></p>
        <h3>{item.name}</h3>
        <p><strong>{copy.district}:</strong> {district}</p>
        <p><strong>{copy.address}:</strong> {item.address}</p>
      </article>)}</div>}
    </> : records.length === 0 ? <p className="shelter-empty">{copy.none}</p> : <>
      <p className="shelter-count">{origin ? extra.nearest : `${records.length} ${copy.results}`} · {extra.updated}: {new Date(data.updatedAt).toLocaleDateString()}</p>
      <div className="shelter-cards">{records.slice(0, shown).map((item) => {
        const destination = encodeURIComponent(item.lat != null ? `${item.lat},${item.lon}` : `${item.name}, ${item.address}, Odisha`);
        return <article className="shelter-card" key={`${item.district}-${item.name}-${item.address}`}>
          <h3>🏠 {item.name}</h3>
          {item.distance != null && <p><strong>{item.distance.toFixed(1)} {extra.km}</strong></p>}
          <p><strong>{copy.district}:</strong> {item.district}</p>
          {item.type && <p><strong>{extra.type}:</strong> {item.type}</p>}
          <p><strong>{copy.address}:</strong> {item.address}</p>
          <a className="shelter-directions" href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`} target="_blank" rel="noreferrer">{copy.directions}</a>
          <p className="shelter-source"><strong>{copy.source}:</strong> <a href={item.url} target="_blank" rel="noreferrer">{item.source}</a></p>
        </article>;
      })}</div>
      {records.length > shown && <button type="button" className="ghost" onClick={() => setShown(shown + PAGE_SIZE)}>{extra.more} ({records.length - shown})</button>}
    </>}
  </section>;
}
