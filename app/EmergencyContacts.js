"use client";
import { useEffect, useState } from "react";

const STORAGE_KEY = "saferoute-family-contacts";
const STRINGS = {
  en: { title: "Emergency Contacts", note: "Contacts are saved only on this phone.", add: "Add family contact", edit: "Edit", remove: "Delete", name: "Name", mobile: "Mobile number", save: "Save contact", cancel: "Cancel", sos: "Send SOS to My Contacts", empty: "Add your family contact first.", invalid: "Enter a valid Indian mobile number: 10 digits, optionally with +91.", limit: "You can save up to 3 contacts.", needName: "Enter a name.", location: "Getting your location...", unavailable: "Location not available, please call me.", message: "I need help. This is my location:", end: "Please call me / come fast.", prepared: "Choose WhatsApp or SMS below, then press Send.", sendWhatsApp: "WhatsApp", sendSms: "SMS", safe: "I'm Safe ✅", needHelp: "I Need Help 🆘", safeText: "I am safe.", helpText: "I need help.", time: "Time:", locationLabel: "Location:", noLocation: "Location not available.", copy: "Copy message", copied: "Message copied.", copyFailed: "Could not copy. Select the message below." },
  hi: { title: "आपातकालीन संपर्क", note: "संपर्क केवल इस फ़ोन पर सेव होते हैं।", add: "परिवार का संपर्क जोड़ें", edit: "बदलें", remove: "हटाएँ", name: "नाम", mobile: "मोबाइल नंबर", save: "संपर्क सेव करें", cancel: "रद्द करें", sos: "मेरे संपर्कों को SOS भेजें", empty: "पहले परिवार का संपर्क जोड़ें।", invalid: "मान्य भारतीय मोबाइल नंबर डालें: 10 अंक, वैकल्पिक +91 के साथ।", limit: "आप अधिकतम 3 संपर्क सेव कर सकते हैं।", needName: "नाम डालें।", location: "लोकेशन मिल रही है...", unavailable: "लोकेशन उपलब्ध नहीं है, कृपया मुझे कॉल करें।", message: "मुझे मदद चाहिए। मेरी लोकेशन:", end: "कृपया मुझे कॉल करें / जल्दी आएँ।", prepared: "नीचे WhatsApp या SMS चुनें, फिर Send दबाएँ।", sendWhatsApp: "WhatsApp", sendSms: "SMS" },
  or: { title: "ଜରୁରୀ ଯୋଗାଯୋଗ", note: "ଯୋଗାଯୋଗ କେବଳ ଏହି ଫୋନରେ ସେଭ୍ ହୁଏ।", add: "ପରିବାର ଯୋଗାଯୋଗ ଯୋଡ଼ନ୍ତୁ", edit: "ସମ୍ପାଦନା", remove: "ଡିଲିଟ୍", name: "ନାମ", mobile: "ମୋବାଇଲ୍ ନମ୍ବର", save: "ସେଭ୍ କରନ୍ତୁ", cancel: "ବାତିଲ୍", sos: "ମୋ ଯୋଗାଯୋଗଙ୍କୁ SOS ପଠାନ୍ତୁ", empty: "ପ୍ରଥମେ ପରିବାର ଯୋଗାଯୋଗ ଯୋଡ଼ନ୍ତୁ।", invalid: "ଠିକ୍ ଭାରତୀୟ ମୋବାଇଲ୍ ନମ୍ବର ଲେଖନ୍ତୁ: 10 ଅଙ୍କ, +91 ଦିଆଯାଇପାରେ।", limit: "ଆପଣ ସର୍ବାଧିକ 3ଟି ଯୋଗାଯୋଗ ସେଭ୍ କରିପାରିବେ।", needName: "ନାମ ଲେଖନ୍ତୁ।", location: "ଅବସ୍ଥାନ ଖୋଜୁଛି...", unavailable: "ଅବସ୍ଥାନ ମିଳୁନାହିଁ, ଦୟାକରି ମୋତେ କଲ୍ କରନ୍ତୁ।", message: "ମୋତେ ସହାୟତା ଦରକାର। ମୋ ଅବସ୍ଥାନ:", end: "ଦୟାକରି ମୋତେ କଲ୍ କରନ୍ତୁ / ଶୀଘ୍ର ଆସନ୍ତୁ।", prepared: "ତଳେ WhatsApp କିମ୍ବା SMS ବାଛି Send ଦବାନ୍ତୁ।", sendWhatsApp: "WhatsApp", sendSms: "SMS" },
};
const CHECKIN_COPY = {
  en: { safe: "I'm Safe ✅", needHelp: "I Need Help 🆘", safeText: "I am safe.", helpText: "I need help.", time: "Time:", locationLabel: "Location:", noLocation: "Location not available.", copy: "Copy message", copied: "Message copied.", copyFailed: "Could not copy. Select the message below." },
  hi: { safe: "मैं सुरक्षित हूँ ✅", needHelp: "मुझे मदद चाहिए 🆘", safeText: "मैं सुरक्षित हूँ।", helpText: "मुझे मदद चाहिए।", time: "समय:", locationLabel: "स्थान:", noLocation: "स्थान उपलब्ध नहीं है।", copy: "संदेश कॉपी करें", copied: "संदेश कॉपी हो गया।", copyFailed: "कॉपी नहीं हुआ। नीचे दिया संदेश चुनकर कॉपी करें।" },
  or: { safe: "ମୁଁ ସୁରକ୍ଷିତ ✅", needHelp: "ମୋତେ ସାହାଯ୍ୟ ଦରକାର 🆘", safeText: "ମୁଁ ସୁରକ୍ଷିତ ଅଛି।", helpText: "ମୋତେ ସାହାଯ୍ୟ ଦରକାର।", time: "ସମୟ:", locationLabel: "ଅବସ୍ଥାନ:", noLocation: "ଅବସ୍ଥାନ ମିଳୁନାହିଁ।", copy: "ବାର୍ତ୍ତା କପି କରନ୍ତୁ", copied: "ବାର୍ତ୍ତା କପି ହେଲା।", copyFailed: "କପି ହେଲା ନାହିଁ। ତଳର ବାର୍ତ୍ତାକୁ ବାଛି କପି କରନ୍ତୁ।" },
  te: { safe: "నేను సురక్షితంగా ఉన్నాను ✅", needHelp: "నాకు సహాయం కావాలి 🆘", safeText: "నేను సురక్షితంగా ఉన్నాను.", helpText: "నాకు సహాయం కావాలి.", time: "సమయం:", locationLabel: "స్థానం:", noLocation: "స్థానం అందుబాటులో లేదు.", copy: "సందేశాన్ని కాపీ చేయి", copied: "సందేశం కాపీ అయింది.", copyFailed: "కాపీ కాలేదు. కింద ఉన్న సందేశాన్ని ఎంచుకుని కాపీ చేయండి." },
  ta: { safe: "நான் பாதுகாப்பாக இருக்கிறேன் ✅", needHelp: "எனக்கு உதவி தேவை 🆘", safeText: "நான் பாதுகாப்பாக இருக்கிறேன்.", helpText: "எனக்கு உதவி தேவை.", time: "நேரம்:", locationLabel: "இடம்:", noLocation: "இடம் கிடைக்கவில்லை.", copy: "செய்தியை நகலெடு", copied: "செய்தி நகலெடுக்கப்பட்டது.", copyFailed: "நகலெடுக்க முடியவில்லை. கீழே உள்ள செய்தியைத் தேர்ந்து நகலெடுக்கவும்." },
  bn: { safe: "আমি নিরাপদে আছি ✅", needHelp: "আমার সাহায্য দরকার 🆘", safeText: "আমি নিরাপদে আছি।", helpText: "আমার সাহায্য দরকার।", time: "সময়:", locationLabel: "অবস্থান:", noLocation: "অবস্থান পাওয়া যায়নি।", copy: "বার্তা কপি করুন", copied: "বার্তা কপি হয়েছে।", copyFailed: "কপি হয়নি। নিচের বার্তাটি নির্বাচন করে কপি করুন।" },
  mr: { safe: "मी सुरक्षित आहे ✅", needHelp: "मला मदत हवी आहे 🆘", safeText: "मी सुरक्षित आहे.", helpText: "मला मदत हवी आहे.", time: "वेळ:", locationLabel: "ठिकाण:", noLocation: "ठिकाण उपलब्ध नाही.", copy: "संदेश कॉपी करा", copied: "संदेश कॉपी झाला.", copyFailed: "कॉपी करता आले नाही. खालील संदेश निवडून कॉपी करा." },
};

Object.assign(STRINGS, {
  te: { title: "అత్యవసర సంప్రదింపులు", note: "సంప్రదింపులు ఈ ఫోన్‌లో మాత్రమే సేవ్ అవుతాయి.", add: "కుటుంబ సంప్రదింపును జోడించండి", edit: "మార్చు", remove: "తొలగించు", name: "పేరు", mobile: "మొబైల్ నంబర్", save: "సేవ్ చేయి", cancel: "రద్దు చేయి", sos: "నా సంప్రదింపులకు SOS పంపు", empty: "ముందుగా కుటుంబ సంప్రదింపును జోడించండి.", invalid: "చెల్లుబాటు అయ్యే భారతీయ మొబైల్ నంబర్ ఇవ్వండి: 10 అంకెలు, ఐచ్ఛికంగా +91.", limit: "గరిష్ఠంగా 3 సంప్రదింపులు సేవ్ చేయవచ్చు.", needName: "పేరు నమోదు చేయండి.", location: "మీ స్థానాన్ని పొందుతున్నాం...", unavailable: "స్థానం అందుబాటులో లేదు, దయచేసి నాకు కాల్ చేయండి.", message: "నాకు సహాయం కావాలి. నా స్థానం:", end: "దయచేసి నాకు కాల్ చేయండి / త్వరగా రండి.", prepared: "కింద WhatsApp లేదా SMS ఎంచుకుని Send నొక్కండి.", sendWhatsApp: "WhatsApp", sendSms: "SMS" },
  ta: { title: "அவசரத் தொடர்புகள்", note: "தொடர்புகள் இந்தத் தொலைபேசியில் மட்டுமே சேமிக்கப்படும்.", add: "குடும்பத் தொடர்பைச் சேர்க்கவும்", edit: "திருத்து", remove: "நீக்கு", name: "பெயர்", mobile: "கைபேசி எண்", save: "சேமி", cancel: "ரத்து செய்", sos: "என் தொடர்புகளுக்கு SOS அனுப்பு", empty: "முதலில் குடும்பத் தொடர்பைச் சேர்க்கவும்.", invalid: "சரியான இந்திய கைபேசி எண்ணை உள்ளிடவும்: 10 இலக்கங்கள், விருப்பமாக +91.", limit: "அதிகபட்சம் 3 தொடர்புகளைச் சேமிக்கலாம்.", needName: "பெயரை உள்ளிடவும்.", location: "இருப்பிடத்தைப் பெறுகிறது...", unavailable: "இருப்பிடம் கிடைக்கவில்லை, தயவுசெய்து அழைக்கவும்.", message: "எனக்கு உதவி தேவை. என் இருப்பிடம்:", end: "தயவுசெய்து அழைக்கவும் / விரைவாக வாருங்கள்.", prepared: "கீழே WhatsApp அல்லது SMS தேர்ந்து Send அழுத்தவும்.", sendWhatsApp: "WhatsApp", sendSms: "SMS" },
  bn: { title: "জরুরি যোগাযোগ", note: "যোগাযোগের তথ্য শুধু এই ফোনে সংরক্ষিত থাকে।", add: "পরিবারের যোগাযোগ যোগ করুন", edit: "সম্পাদনা", remove: "মুছুন", name: "নাম", mobile: "মোবাইল নম্বর", save: "সংরক্ষণ করুন", cancel: "বাতিল", sos: "আমার যোগাযোগে SOS পাঠান", empty: "আগে পরিবারের যোগাযোগ যোগ করুন।", invalid: "বৈধ ভারতীয় মোবাইল নম্বর দিন: ১০ অঙ্ক, চাইলে +91-সহ।", limit: "সর্বোচ্চ ৩টি যোগাযোগ সংরক্ষণ করা যাবে।", needName: "নাম লিখুন।", location: "অবস্থান নেওয়া হচ্ছে...", unavailable: "অবস্থান পাওয়া যায়নি, দয়া করে আমাকে কল করুন।", message: "আমার সাহায্য দরকার। আমার অবস্থান:", end: "দয়া করে আমাকে কল করুন / তাড়াতাড়ি আসুন।", prepared: "নিচে WhatsApp বা SMS বেছে Send চাপুন।", sendWhatsApp: "WhatsApp", sendSms: "SMS" },
  mr: { title: "आपत्कालीन संपर्क", note: "संपर्क फक्त या फोनवर जतन होतात.", add: "कुटुंबाचा संपर्क जोडा", edit: "बदला", remove: "हटवा", name: "नाव", mobile: "मोबाईल क्रमांक", save: "जतन करा", cancel: "रद्द करा", sos: "माझ्या संपर्कांना SOS पाठवा", empty: "आधी कुटुंबाचा संपर्क जोडा.", invalid: "वैध भारतीय मोबाईल क्रमांक द्या: 10 अंक, ऐच्छिक +91.", limit: "जास्तीत जास्त 3 संपर्क जतन करू शकता.", needName: "नाव लिहा.", location: "तुमचे स्थान घेत आहे...", unavailable: "स्थान उपलब्ध नाही, कृपया मला कॉल करा.", message: "मला मदत हवी आहे. माझे स्थान:", end: "कृपया मला कॉल करा / लवकर या.", prepared: "खाली WhatsApp किंवा SMS निवडा आणि Send दाबा.", sendWhatsApp: "WhatsApp", sendSms: "SMS" },
});

function validMobile(value) {
  const digits = value.replace(/\D/g, "");
  return /^(?:91)?[6-9]\d{9}$/.test(digits) && (digits.length === 10 || value.trim().startsWith("+91"));
}
function international(value) { const digits = value.replace(/\D/g, ""); return digits.length === 10 ? `91${digits}` : digits; }

export default function EmergencyContacts({ language = "en" }) {
  const t = { ...(STRINGS[language] || STRINGS.en), ...CHECKIN_COPY[language] };
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [checkInMessage, setCheckInMessage] = useState("");
  const [checkInBusy, setCheckInBusy] = useState(false);
  const [checkInStatus, setCheckInStatus] = useState("");
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); if (Array.isArray(saved)) setContacts(saved.slice(0, 3)); } catch {} }, []);
  function persist(next) { setContacts(next); try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { setError("Could not save contacts on this phone."); } }
  function clearForm() { setName(""); setMobile(""); setEditing(null); setError(""); }
  function submit(event) {
    event.preventDefault(); setError("");
    if (!name.trim()) { setError(t.needName); return; }
    if (!validMobile(mobile)) { setError(t.invalid); return; }
    const entry = { id: editing && editing !== "new" ? editing : `${Date.now()}`, name: name.trim().slice(0, 60), mobile: mobile.trim() };
    const next = editing && editing !== "new" ? contacts.map((item) => item.id === editing ? entry : item) : [...contacts, entry];
    if (next.length > 3) { setError(t.limit); return; }
    persist(next); clearForm();
  }
  function prepareSos() {
    if (!contacts.length) { setError(t.empty); return; }
    setBusy(true); setError("");
    if (!navigator.geolocation) { setMessage(t.unavailable); setBusy(false); return; }
    navigator.geolocation.getCurrentPosition((position) => {
      const link = `https://maps.google.com/?q=${position.coords.latitude},${position.coords.longitude}`;
      setMessage(`${t.message} ${link}. ${t.end}`); setBusy(false);
    }, () => { setMessage(t.unavailable); setBusy(false); }, { enableHighAccuracy: true, timeout: 10000 });
  }
  function prepareCheckIn(kind) {
    if (!contacts.length) { setError(t.empty); setEditing("new"); setCheckInMessage(""); return; }
    setError(""); setCheckInStatus(""); setCheckInBusy(true);
    const time = new Date().toLocaleString(({ en: "en-IN", hi: "hi-IN", or: "or-IN", te: "te-IN", ta: "ta-IN", bn: "bn-IN", mr: "mr-IN" })[language] || "en-IN");
    const opening = kind === "safe" ? t.safeText : t.helpText;
    const finish = (link) => {
      setCheckInMessage(`${opening} ${t.time} ${time}. ${link ? `${t.locationLabel} ${link}` : t.noLocation}`);
      setCheckInBusy(false);
    };
    if (!navigator.geolocation) { finish(""); return; }
    navigator.geolocation.getCurrentPosition((position) => finish(`https://maps.google.com/?q=${position.coords.latitude},${position.coords.longitude}`), () => finish(""), { enableHighAccuracy: true, timeout: 10000 });
  }
  async function copyCheckIn() {
    try { await navigator.clipboard.writeText(checkInMessage); setCheckInStatus(t.copied); }
    catch { setCheckInStatus(t.copyFailed); }
  }
  function whatsAppUrl(contact, body = message) { return `https://wa.me/${international(contact.mobile)}?text=${encodeURIComponent(body)}`; }
  function smsUrl(contact) { return `sms:+${international(contact.mobile)}?body=${encodeURIComponent(message)}`; }
  return <section className="panel emergency-contacts" id="emergency-contacts">
    <h2>{t.title}</h2><p className="contacts-local-note">{t.note}</p>
    <div className="checkin-actions"><button type="button" className="checkin-safe-button" disabled={checkInBusy} onClick={() => prepareCheckIn("safe")}>{checkInBusy ? t.location : t.safe}</button><button type="button" className="checkin-help-button" disabled={checkInBusy} onClick={() => prepareCheckIn("help")}>{checkInBusy ? t.location : t.needHelp}</button></div>
    {contacts.map((contact) => <article className="family-contact" key={contact.id}><div><strong>{contact.name}</strong><span>{contact.mobile}</span></div><button type="button" className="ghost" onClick={() => { setEditing(contact.id); setName(contact.name); setMobile(contact.mobile); setError(""); }}>{t.edit}</button><button type="button" className="ghost" onClick={() => { persist(contacts.filter((item) => item.id !== contact.id)); if (editing === contact.id) clearForm(); }}>{t.remove}</button></article>)}
    {contacts.length < 3 && editing === null && <button type="button" className="ghost contact-add" onClick={() => setEditing("new")}>{t.add}</button>}
    {(editing !== null) && <form className="contact-form" onSubmit={submit}><label>{t.name}<input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} /></label><label>{t.mobile}<input type="tel" inputMode="tel" value={mobile} onChange={(event) => setMobile(event.target.value)} placeholder="9876543210 or +91 9876543210" /></label><div><button type="submit">{t.save}</button><button className="ghost" type="button" onClick={clearForm}>{t.cancel}</button></div></form>}
    {error && <p className="contact-error" role="alert">{error}</p>}
    {checkInMessage && <div className="contact-send checkin-send" aria-live="polite"><p>{checkInMessage}</p><button type="button" className="ghost" onClick={copyCheckIn}>{t.copy}</button>{checkInStatus && <small role="status">{checkInStatus}</small>}{contacts.map((contact) => <div className="contact-send-row" key={`checkin-${contact.id}`}><strong>{contact.name}</strong><a href={whatsAppUrl(contact, checkInMessage)}>{t.sendWhatsApp}</a><a href={`sms:+${international(contact.mobile)}?body=${encodeURIComponent(checkInMessage)}`}>{t.sendSms}</a></div>)}</div>}
    <button type="button" className="contact-sos-button" disabled={busy} onClick={prepareSos}>{busy ? t.location : t.sos}</button>
    {message && <div className="contact-send" aria-live="polite"><p>{message}</p><small>{t.prepared}</small>{contacts.map((contact) => <div className="contact-send-row" key={contact.id}><strong>{contact.name}</strong><a href={whatsAppUrl(contact)} target="_blank" rel="noreferrer">{t.sendWhatsApp}</a><a href={smsUrl(contact)}>{t.sendSms}</a></div>)}</div>}
  </section>;
}
