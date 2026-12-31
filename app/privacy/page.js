export const metadata = {
  title: "Privacy Policy | SafeRoutePlus",
  description: "How SafeRoutePlus handles location, medicine questions, and app settings.",
};

const textStyle = { maxWidth: "48rem", margin: "0 auto", padding: "1.5rem 1.25rem 3rem", color: "var(--ink)" };
const supportEmail = "stirixoofficial@gmail.com";

export default function PrivacyPage() {
  return (
    <main style={textStyle}>
      <p><a href="/">Back to SafeRoutePlus</a></p>
      <h1>SafeRoutePlus Privacy Policy</h1>
      <p>Last updated: December 31, 2026</p>
      <p>SafeRoutePlus provides emergency-preparedness information, location-based hazard and weather tools, and optional medicine information. You can use the app without creating an account.</p>

      <h2>Information processed when you use the app</h2>
      <ul>
        <li><strong>Location:</strong> If you choose a location-based feature, your device asks for permission to use your precise location. The app sends coordinates to its server to find nearby hazard reports. The server uses coordinates in requests to the U.S. Geological Survey (USGS); weather lookups send coordinates to Open-Meteo. Nearest-help and area searches send the coordinates or the area name you type to OpenStreetMap services (Overpass and Nominatim). Directions links open Google Maps. SOS location sharing creates a map link for you to copy or share through your device.</li>
        <li><strong>Background alerts:</strong> If you enable background alerts and the service is configured, the app sends your location and browser push-subscription details to the app server. The server stores these using Upstash Redis to check for nearby hazard reports and deliver alerts. Turn alerts off in the app to remove the saved subscription and location.</li>
        <li><strong>Medicine AI:</strong> If you submit a question or medicine-label photo, it is sent to the app server. When the service is enabled, the server sends it to the Google Gemini API to prepare a response. Do not include your name, address, or other personal details. SafeRoutePlus does not intentionally save these questions or photos in its app database; service providers may process them under their own terms.</li>
        <li><strong>Device storage:</strong> The app saves your language and theme preferences, go-bag checklist, optional emergency note and contacts, cached hazard and weather results, and alert settings in browser local storage. These remain on your device until you clear the app or browser data.</li>
        <li><strong>Emergency, parent and teacher contacts:</strong> Names and phone numbers you add are saved only in this browser. They leave your device only when you choose to send a message by WhatsApp or SMS.</li>
        <li><strong>Voice commands:</strong> If you tap the voice feature and allow microphone access, your browser speech-recognition service processes speech and returns a transcript. SafeRoutePlus uses the transcript to navigate the app and does not send audio to its own server. The browser or device provider may process speech under its own terms.</li>
        <li><strong>Technical information:</strong> The app server receives standard connection information such as an IP address. Some endpoints use it briefly for rate limiting and security. The website host may also process technical logs to operate and protect the service.</li>
        <li><strong>Feedback:</strong> If the feedback feature is enabled and you submit a rating or comment, it is sent to the app server and stored with Supabase for the app owner to review. Avoid putting identifying or sensitive information in feedback.</li>
      </ul>

      <h2>How information is used</h2>
      <p>Location is used to show nearby reports and weather, or to provide alerts you request. Medicine questions and photos are used to generate the requested response. Browser storage keeps your preferences and checklist available on your device.</p>

      <h2>Service providers and external services</h2>
      <p>Depending on which optional services are enabled, information may be processed by the app host, Google Gemini, Upstash Redis, or Supabase. Location-based results may also involve USGS, Open-Meteo, OpenStreetMap services, NDMA SACHET and GDACS. When you follow an external link or share a map link, the external service privacy practices apply. Review each provider's terms and privacy information for its handling and retention.</p>

      <h2>Your choices</h2>
      <ul>
        <li>Deny location permission or use features that do not need location.</li>
        <li>Turn off background alerts in the app to remove the saved push subscription and location.</li>
        <li>Clear the app site data in your browser to remove local preferences, notes, contacts, and checklist data.</li>
        <li>Do not submit personal details in Medicine AI questions or photos.</li>
      </ul>

      <h2>Health information</h2>
      <p>Medicine AI provides general educational information. SafeRoutePlus is not a medical device and does not diagnose, treat, cure, or prevent any medical condition. Its responses may be wrong. Check medicine labels with a parent or guardian and a pharmacist, and consult a qualified healthcare professional for medical advice, diagnosis, or treatment. Do not use the app for emergencies; contact local emergency services.</p>

      <h2>Children and families</h2>
      <p>A parent or guardian should guide younger users when they use location, medicine-information, or sharing features. The app does not ask users to create an account.</p>

      <p>Medicine AI is not offered inside the Kids App mode.</p>

      <h2>Contact</h2>
      <p>For privacy questions or requests, contact <a href={"mailto:" + supportEmail}>{supportEmail}</a>.</p>
    </main>
  );
}
