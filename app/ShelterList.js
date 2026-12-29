"use client";

import { useMemo, useState } from "react";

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

export default function ShelterList({ language = "en" }) {
  const copy = COPY[language] || COPY.en;
  const [district, setDistrict] = useState("");
  const [query, setQuery] = useState("");
  const districtData = district ? SHELTERS_BY_STATE.Odisha[district] : null;
  const records = useMemo(() => {
    const all = districtData ? districtData.records.map((item) => ({ ...item, district })) : Object.entries(SHELTERS_BY_STATE.Odisha).flatMap(([name, data]) => data.records.map((item) => ({ ...item, district: name })));
    const needle = query.trim().toLocaleLowerCase();
    return needle ? all.filter((item) => `${item.name} ${item.area} ${item.address} ${item.district}`.toLocaleLowerCase().includes(needle)) : all;
  }, [district, districtData, query]);

  return <section className="panel shelter-list" id="odisha-shelter-list">
    <h2>{copy.title}</h2>
    <p className="shelter-warning">{copy.warning}</p>
    <p className="shelter-data-note">{copy.dataNote}</p>
    <label className="shelter-label" htmlFor="shelter-district">{copy.district}</label>
    <select id="shelter-district" className="shelter-input" value={district} onChange={(event) => setDistrict(event.target.value)}>
      <option value="">{copy.choose}</option>
      {DISTRICTS.map((name) => <option key={name} value={name}>{name}</option>)}
    </select>
    <label className="shelter-label" htmlFor="shelter-search">{copy.search}</label>
    <input id="shelter-search" className="shelter-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.placeholder}/>
    {!district ? <p className="shelter-empty">{copy.noDistrict}</p> : !districtData ? <p className="shelter-empty">{copy.upcoming.replace("{district}", district)}</p> : records.length === 0 ? <p className="shelter-empty">{copy.none}</p> : <>
      <p className="shelter-count">{records.length} {copy.results}</p>
      <div className="shelter-cards">{records.map((item) => {
        const source = SHELTERS_BY_STATE.Odisha[item.district];
        const destination = encodeURIComponent(`${item.name}, ${item.address}, Odisha`);
        return <article className="shelter-card" key={`${item.district}-${item.name}`}>
          <h3>🏠 {item.name}</h3>
          <p><strong>{copy.district}:</strong> {item.district}</p>
          <p><strong>{copy.address}:</strong> {item.address}</p>
          <a className="shelter-directions" href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`} target="_blank" rel="noreferrer">{copy.directions}</a>
          <p className="shelter-source"><strong>{copy.source}:</strong> <a href={source.url} target="_blank" rel="noreferrer">{source.source}</a> · {copy.checked}: 29 Dec 2026</p>
        </article>;
      })}</div>
    </>}
  </section>;
}
