# SafeRoutePlus Google Play checklist

Use this checklist before the adult Play Console account owner submits the app. Do not put passwords, API keys, or keystore credentials in this file.

## Project preparation

- [x] Correct the Android TWA start path to / so the app opens https://saferouteplus.vercel.app/.
- [x] Add the privacy policy page at /privacy and a visible in-app link.
- [x] Add the medical-information disclaimer to Medicine AI in the app.
- [x] Add the supplied support email (stirixoofficial@gmail.com) to the privacy page.
- [ ] Deploy the website and verify the public /privacy page and in-app link. Update the policy if production services differ from those described there.
- [ ] After Play App Signing is set up, add the Play app-signing certificate fingerprint to the website's /.well-known/assetlinks.json; deploy and verify the file. This lets the TWA open without browser controls.
- [ ] Rebuild and sign a fresh Android App Bundle after the URL fix. Upload the .aab, not a ZIP containing it.

## Play Console app setup

Complete each item in the app dashboard and save it:

- [ ] Privacy policy: https://saferouteplus.vercel.app/privacy. Confirm it is live and matches the production configuration.
- [ ] Sign-in details: state that no login is required, if still true in the published app.
- [ ] Ads: declare no ads only if the deployed site has no ads.
- [ ] Content rating: answer the questionnaire based on the app's actual disaster and medicine-information content.
- [ ] Target audience: select only the age groups the publisher intends to serve. Do not select children under 13 unless the app is designed for them and meets Families requirements.
- [ ] Data safety: accurately disclose location use, location sent for hazard/weather lookups, optional saved location and push subscription, Medicine AI questions/photos sent to the server and Gemini when enabled, and voice commands processed by browser speech recognition. Check whether Vercel Production has GEMINI_API_KEY, the Upstash/VAPID/CRON push settings, and SUPABASE_URL plus SUPABASE_SECRET_KEY configured. Do not share secret values. Include feedback storage only if that feature is enabled.
- [ ] Government apps: select no unless the app is officially operated or authorized by a government entity.
- [ ] Financial features: select no if the app has no financial features.
- [ ] Health apps: declare the emergency/first-aid content and Medicine AI feature. Review Google's categories; likely relevant are Emergency and First Aid and Medical Reference and Education. Select Medication and Treatment Management only if the feature meets Google's definition. Do not declare a regulated medical device unless it is one.
- [ ] App category and contact details: choose the category that best matches the app's main purpose and add a monitored support email.
- [ ] Store listing: add the app description, icon, phone screenshots, and required listing graphics. Include this health disclaimer in the full description: SafeRoutePlus is not a medical device and does not diagnose, treat, cure, or prevent any medical condition. Consult a healthcare professional for medical advice, diagnosis, or treatment.

Suggested listing text to adapt truthfully:

- Short description: Emergency tools, disaster guidance, location sharing, and preparedness checklists.
- Full description: SafeRoutePlus brings emergency-preparedness tools together in one app. Open emergency call shortcuts, prepare an SOS message, share a map link when you choose, view nearby hazard reports and local weather, read disaster safety guides, and keep a go-bag checklist. Location is requested only for location-based features. Optional background alerts require notification permission and a configured service. Medicine AI can provide general information from a question or medicine-label photo; do not include personal details, and verify medicine information with a parent or guardian and pharmacist. SafeRoutePlus is not a medical device and does not diagnose, treat, cure, or prevent any medical condition. Consult a healthcare professional for medical advice, diagnosis, or treatment. This app does not replace emergency services or instructions from local authorities.

## Testing and release

- [ ] Create an internal test release and install it from the Play opt-in link. Check the fixed URL, SOS flows, location prompts, hazard/weather screens, and Medicine AI disclosures.
- [ ] Create a closed test, select countries/regions, upload the fresh signed .aab, add testers, and roll out the test.
- [ ] If the account is a new personal developer account created after November 13, 2023, keep at least 12 testers opted in continuously for 14 days, then apply for production access.
- [ ] Resolve Play Console errors and complete review declarations.
- [ ] After production access, create a Production release, select countries, review the release, and have the adult account owner submit it for review.

## Account-owner responsibilities

- The Play Console owner must be at least 18 and must personally review and submit legal and policy declarations.
- Keep the upload keystore and passwords private and backed up. Use the same upload key for future updates.
- Use the Play App Signing certificate fingerprint for Digital Asset Links, not the upload certificate fingerprint.
