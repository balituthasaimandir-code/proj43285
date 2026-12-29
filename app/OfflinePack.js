"use client";
import { useEffect, useState } from "react";

const words = {
  en: { download: "Download Offline Pack", update: "Update Offline Pack", ready: "Offline ready", pending: "Offline pack not ready", downloading: "Downloading offline pack...", failed: "Could not download the offline pack. Connect to the internet and try again.", size: "Pack size" },
  hi: { download: "ऑफलाइन पैक डाउनलोड करें", update: "ऑफलाइन पैक अपडेट करें", ready: "ऑफलाइन तैयार", pending: "ऑफलाइन पैक तैयार नहीं है", downloading: "ऑफलाइन पैक डाउनलोड हो रहा है...", failed: "ऑफलाइन पैक डाउनलोड नहीं हुआ। इंटरनेट से जुड़कर फिर कोशिश करें।", size: "पैक का आकार" },
  or: { download: "ଅଫଲାଇନ୍ ପ୍ୟାକ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ", update: "ଅଫଲାଇନ୍ ପ୍ୟାକ୍ ଅପଡେଟ୍ କରନ୍ତୁ", ready: "ଅଫଲାଇନ୍ ପ୍ରସ୍ତୁତ", pending: "ଅଫଲାଇନ୍ ପ୍ୟାକ୍ ପ୍ରସ୍ତୁତ ନୁହେଁ", downloading: "ଅଫଲାଇନ୍ ପ୍ୟାକ୍ ଡାଉନଲୋଡ୍ ହେଉଛି...", failed: "ଅଫଲାଇନ୍ ପ୍ୟାକ୍ ଡାଉନଲୋଡ୍ ହୋଇନାହିଁ। ଇଣ୍ଟରନେଟ୍ ସହିତ ଯୋଡ଼ି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।", size: "ପ୍ୟାକ୍ ଆକାର" },
};
Object.assign(words, {
  te: { download: "ఆఫ్‌లైన్ ప్యాక్ డౌన్‌లోడ్ చేయి", update: "ఆఫ్‌లైన్ ప్యాక్ నవీకరించు", ready: "ఆఫ్‌లైన్ సిద్ధం", pending: "ఆఫ్‌లైన్ ప్యాక్ సిద్ధంగా లేదు", downloading: "ఆఫ్‌లైన్ ప్యాక్ డౌన్‌లోడ్ అవుతోంది...", failed: "ప్యాక్ డౌన్‌లోడ్ కాలేదు. ఇంటర్నెట్‌కు కనెక్ట్ చేసి మళ్లీ ప్రయత్నించండి.", size: "ప్యాక్ పరిమాణం" },
  ta: { download: "ஆஃப்லைன் தொகுப்பைப் பதிவிறக்கு", update: "ஆஃப்லைன் தொகுப்பைப் புதுப்பி", ready: "இணையமின்றி தயார்", pending: "ஆஃப்லைன் தொகுப்பு தயாராக இல்லை", downloading: "ஆஃப்லைன் தொகுப்பு பதிவிறங்குகிறது...", failed: "தொகுப்பைப் பதிவிறக்க முடியவில்லை. இணையத்துடன் இணைத்து மீண்டும் முயற்சிக்கவும்.", size: "தொகுப்பு அளவு" },
  bn: { download: "অফলাইন প্যাক ডাউনলোড করুন", update: "অফলাইন প্যাক আপডেট করুন", ready: "অফলাইনে প্রস্তুত", pending: "অফলাইন প্যাক প্রস্তুত নয়", downloading: "অফলাইন প্যাক ডাউনলোড হচ্ছে...", failed: "প্যাক ডাউনলোড হয়নি। ইন্টারনেটে যুক্ত হয়ে আবার চেষ্টা করুন।", size: "প্যাকের আকার" },
  mr: { download: "ऑफलाइन पॅक डाउनलोड करा", update: "ऑफलाइन पॅक अद्ययावत करा", ready: "ऑफलाइन तयार", pending: "ऑफलाइन पॅक तयार नाही", downloading: "ऑफलाइन पॅक डाउनलोड होत आहे...", failed: "पॅक डाउनलोड झाला नाही. इंटरनेटशी जोडून पुन्हा प्रयत्न करा.", size: "पॅकचा आकार" },
});
function formatSize(bytes) { return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`; }

export default function OfflinePack({ language = "en" }) {
  const t = words[language] || words.en;
  const [ready, setReady] = useState(false);
  const [bytes, setBytes] = useState(0);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return undefined;
    const onMessage = (event) => {
      if (event.data?.type === "OFFLINE_READY") { setReady(true); setBytes(event.data.bytes || 0); setBusy(false); setFailed(false); }
      if (event.data?.type === "OFFLINE_NOT_READY") { setReady(false); setBusy(false); }
      if (event.data?.type === "OFFLINE_FAILED") { setBusy(false); setFailed(true); }
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    navigator.serviceWorker.ready.then((registration) => (navigator.serviceWorker.controller || registration.active)?.postMessage({ type: "CHECK_OFFLINE_READY" })).catch(() => {});
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, []);
  async function download() {
    setBusy(true); setFailed(false);
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const worker = navigator.serviceWorker.controller || registration.active;
      if (!worker) throw new Error("not ready");
      worker.postMessage({ type: "DOWNLOAD_OFFLINE_PACK" });
    } catch { setBusy(false); setFailed(true); }
  }
  return <section className="offline-pack"><h3>{ready ? `✓ ${t.ready}` : t.pending}</h3>{ready && bytes > 0 && <p>{t.size}: {formatSize(bytes)}</p>}{failed && <p role="alert">{t.failed}</p>}<button type="button" disabled={busy} onClick={download}>{busy ? t.downloading : ready ? t.update : t.download}</button></section>;
}
