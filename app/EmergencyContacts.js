"use client";
import { useEffect, useState } from "react";

const STORAGE_KEY = "saferoute-family-contacts";
const STRINGS = {
  en: { title: "Emergency Contacts", note: "Contacts are saved only on this phone.", add: "Add family contact", edit: "Edit", remove: "Delete", name: "Name", mobile: "Mobile number", save: "Save contact", cancel: "Cancel", sos: "Send SOS to My Contacts", empty: "Add your family contact first.", invalid: "Enter a valid Indian mobile number: 10 digits, optionally with +91.", limit: "You can save up to 3 contacts.", needName: "Enter a name.", location: "Getting your location...", unavailable: "Location not available, please call me.", message: "I need help. This is my location:", end: "Please call me / come fast.", prepared: "Choose WhatsApp or SMS below, then press Send.", sendWhatsApp: "WhatsApp", sendSms: "SMS" },
  hi: { title: "आपातकालीन संपर्क", note: "संपर्क केवल इस फ़ोन पर सेव होते हैं।", add: "परिवार का संपर्क जोड़ें", edit: "बदलें", remove: "हटाएँ", name: "नाम", mobile: "मोबाइल नंबर", save: "संपर्क सेव करें", cancel: "रद्द करें", sos: "मेरे संपर्कों को SOS भेजें", empty: "पहले परिवार का संपर्क जोड़ें।", invalid: "मान्य भारतीय मोबाइल नंबर डालें: 10 अंक, वैकल्पिक +91 के साथ।", limit: "आप अधिकतम 3 संपर्क सेव कर सकते हैं।", needName: "नाम डालें।", location: "लोकेशन मिल रही है...", unavailable: "लोकेशन उपलब्ध नहीं है, कृपया मुझे कॉल करें।", message: "मुझे मदद चाहिए। मेरी लोकेशन:", end: "कृपया मुझे कॉल करें / जल्दी आएँ।", prepared: "नीचे WhatsApp या SMS चुनें, फिर Send दबाएँ।", sendWhatsApp: "WhatsApp", sendSms: "SMS" },
  or: { title: "ଜରୁରୀ ଯୋଗାଯୋଗ", note: "ଯୋଗାଯୋଗ କେବଳ ଏହି ଫୋନରେ ସେଭ୍ ହୁଏ।", add: "ପରିବାର ଯୋଗାଯୋଗ ଯୋଡ଼ନ୍ତୁ", edit: "ସମ୍ପାଦନା", remove: "ଡିଲିଟ୍", name: "ନାମ", mobile: "ମୋବାଇଲ୍ ନମ୍ବର", save: "ସେଭ୍ କରନ୍ତୁ", cancel: "ବାତିଲ୍", sos: "ମୋ ଯୋଗାଯୋଗଙ୍କୁ SOS ପଠାନ୍ତୁ", empty: "ପ୍ରଥମେ ପରିବାର ଯୋଗାଯୋଗ ଯୋଡ଼ନ୍ତୁ।", invalid: "ଠିକ୍ ଭାରତୀୟ ମୋବାଇଲ୍ ନମ୍ବର ଲେଖନ୍ତୁ: 10 ଅଙ୍କ, +91 ଦିଆଯାଇପାରେ।", limit: "ଆପଣ ସର୍ବାଧିକ 3ଟି ଯୋଗାଯୋଗ ସେଭ୍ କରିପାରିବେ।", needName: "ନାମ ଲେଖନ୍ତୁ।", location: "ଅବସ୍ଥାନ ଖୋଜୁଛି...", unavailable: "ଅବସ୍ଥାନ ମିଳୁନାହିଁ, ଦୟାକରି ମୋତେ କଲ୍ କରନ୍ତୁ।", message: "ମୋତେ ସହାୟତା ଦରକାର। ମୋ ଅବସ୍ଥାନ:", end: "ଦୟାକରି ମୋତେ କଲ୍ କରନ୍ତୁ / ଶୀଘ୍ର ଆସନ୍ତୁ।", prepared: "ତଳେ WhatsApp କିମ୍ବା SMS ବାଛି Send ଦବାନ୍ତୁ।", sendWhatsApp: "WhatsApp", sendSms: "SMS" },
};

function validMobile(value) {
  const digits = value.replace(/\D/g, "");
  return /^(?:91)?[6-9]\d{9}$/.test(digits) && (digits.length === 10 || value.trim().startsWith("+91"));
}
function international(value) { const digits = value.replace(/\D/g, ""); return digits.length === 10 ? `91${digits}` : digits; }

export default function EmergencyContacts({ language = "en" }) {
  const t = STRINGS[language] || STRINGS.en;
  const [contacts, setContacts] = useState([]);
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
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
  function whatsAppUrl(contact) { return `https://wa.me/${international(contact.mobile)}?text=${encodeURIComponent(message)}`; }
  function smsUrl(contact) { return `sms:+${international(contact.mobile)}?body=${encodeURIComponent(message)}`; }
  return <section className="panel emergency-contacts" id="emergency-contacts">
    <h2>{t.title}</h2><p className="contacts-local-note">{t.note}</p>
    {contacts.map((contact) => <article className="family-contact" key={contact.id}><div><strong>{contact.name}</strong><span>{contact.mobile}</span></div><button type="button" className="ghost" onClick={() => { setEditing(contact.id); setName(contact.name); setMobile(contact.mobile); setError(""); }}>{t.edit}</button><button type="button" className="ghost" onClick={() => { persist(contacts.filter((item) => item.id !== contact.id)); if (editing === contact.id) clearForm(); }}>{t.remove}</button></article>)}
    {contacts.length < 3 && editing === null && <button type="button" className="ghost contact-add" onClick={() => setEditing("new")}>{t.add}</button>}
    {(editing !== null) && <form className="contact-form" onSubmit={submit}><label>{t.name}<input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} /></label><label>{t.mobile}<input type="tel" inputMode="tel" value={mobile} onChange={(event) => setMobile(event.target.value)} placeholder="9876543210 or +91 9876543210" /></label><div><button type="submit">{t.save}</button><button className="ghost" type="button" onClick={clearForm}>{t.cancel}</button></div></form>}
    {error && <p className="contact-error" role="alert">{error}</p>}
    <button type="button" className="contact-sos-button" disabled={busy} onClick={prepareSos}>{busy ? t.location : t.sos}</button>
    {message && <div className="contact-send" aria-live="polite"><p>{message}</p><small>{t.prepared}</small>{contacts.map((contact) => <div className="contact-send-row" key={contact.id}><strong>{contact.name}</strong><a href={whatsAppUrl(contact)} target="_blank" rel="noreferrer">{t.sendWhatsApp}</a><a href={smsUrl(contact)}>{t.sendSms}</a></div>)}</div>}
  </section>;
}
