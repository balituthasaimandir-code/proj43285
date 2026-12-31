"use client";
import { useState } from "react";

const COPY = {
  en: { title: "Send feedback", note: "Anonymous. Do not include names, numbers or other personal details.", rating: "Rating", stars: "stars", comment: "Comment (optional)", send: "Send feedback", sending: "Sending…", thanks: "Thank you. Your feedback was sent.", failed: "Feedback could not be sent. Please try again later." },
  hi: { title: "सुझाव भेजें", note: "गुमनाम। नाम, नंबर या निजी जानकारी न लिखें।", rating: "रेटिंग", stars: "सितारे", comment: "टिप्पणी (वैकल्पिक)", send: "सुझाव भेजें", sending: "भेज रहे हैं…", thanks: "धन्यवाद। आपका सुझाव भेज दिया गया।", failed: "सुझाव नहीं भेजा जा सका। बाद में फिर कोशिश करें।" },
  or: { title: "ମତାମତ ପଠାନ୍ତୁ", note: "ବେନାମୀ। ନାମ, ନମ୍ବର କିମ୍ବା ବ୍ୟକ୍ତିଗତ ତଥ୍ୟ ଲେଖନ୍ତୁ ନାହିଁ।", rating: "ରେଟିଂ", stars: "ତାରକା", comment: "ମନ୍ତବ୍ୟ (ଇଚ୍ଛାଧୀନ)", send: "ମତାମତ ପଠାନ୍ତୁ", sending: "ପଠାଉଛି…", thanks: "ଧନ୍ୟବାଦ। ଆପଣଙ୍କ ମତାମତ ପଠାଗଲା।", failed: "ମତାମତ ପଠାଯାଇପାରିଲା ନାହିଁ। ପରେ ଚେଷ୍ଟା କରନ୍ତୁ।" },
  te: { title: "అభిప్రాయం పంపండి", note: "అజ్ఞాతం. పేర్లు, నంబర్లు, వ్యక్తిగత వివరాలు రాయవద్దు.", rating: "రేటింగ్", stars: "నక్షత్రాలు", comment: "వ్యాఖ్య (ఐచ్ఛికం)", send: "పంపు", sending: "పంపుతోంది…", thanks: "ధన్యవాదాలు. మీ అభిప్రాయం పంపబడింది.", failed: "పంపలేకపోయాం. తర్వాత ప్రయత్నించండి." },
  ta: { title: "கருத்து அனுப்பு", note: "பெயரில்லாமல். பெயர், எண், தனிப்பட்ட விவரங்களை எழுத வேண்டாம்.", rating: "மதிப்பீடு", stars: "நட்சத்திரங்கள்", comment: "கருத்து (விருப்பம்)", send: "அனுப்பு", sending: "அனுப்புகிறது…", thanks: "நன்றி. உங்கள் கருத்து அனுப்பப்பட்டது.", failed: "அனுப்ப முடியவில்லை. பிறகு முயற்சிக்கவும்." },
  bn: { title: "মতামত পাঠান", note: "নাম গোপন থাকে। নাম, নম্বর বা ব্যক্তিগত তথ্য লিখবেন না।", rating: "রেটিং", stars: "তারা", comment: "মন্তব্য (ঐচ্ছিক)", send: "পাঠান", sending: "পাঠানো হচ্ছে…", thanks: "ধন্যবাদ। আপনার মতামত পাঠানো হয়েছে।", failed: "পাঠানো যায়নি। পরে আবার চেষ্টা করুন।" },
  mr: { title: "अभिप्राय पाठवा", note: "निनावी. नाव, क्रमांक किंवा वैयक्तिक माहिती लिहू नका.", rating: "रेटिंग", stars: "तारे", comment: "टिप्पणी (ऐच्छिक)", send: "पाठवा", sending: "पाठवत आहे…", thanks: "धन्यवाद. तुमचा अभिप्राय पाठवला.", failed: "पाठवता आले नाही. नंतर पुन्हा प्रयत्न करा." },
};

export default function FeedbackForm({ language = "en" }) {
  const t = COPY[language] || COPY.en;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [state, setState] = useState("idle");
  async function submit(event) {
    event.preventDefault();
    setState("sending");
    try {
      const response = await fetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rating, comment }) });
      if (!response.ok) throw new Error();
      setRating(0); setComment(""); setState("thanks");
    } catch { setState("failed"); }
  }
  return <section className="panel feedback-form"><h3>{t.title}</h3><p>{t.note}</p><form onSubmit={submit}>
    <fieldset aria-label={t.rating}>{[1, 2, 3, 4, 5].map((value) => <label key={value} className={`star ${value <= rating ? "is-on" : ""}`}><input type="radio" name="rating" value={value} checked={rating === value} onChange={() => { setRating(value); setState("idle"); }} aria-label={`${value} ${t.stars}`}/><span aria-hidden="true">⭐</span></label>)}</fieldset>
    <label htmlFor="feedback-comment">{t.comment}</label>
    <textarea id="feedback-comment" rows={3} maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)}/>
    <button type="submit" disabled={!rating || state === "sending"}>{state === "sending" ? t.sending : t.send}</button>
  </form>{(state === "thanks" || state === "failed") && <p role="status">{t[state]}</p>}</section>;
}
