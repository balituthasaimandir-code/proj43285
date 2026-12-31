# SafeRoutePlus

Emergency calls, SOS messages, disaster guides, live hazard alerts, evacuation location sharing and a go-bag checklist.

## Web app

Needs Node 20.9 or newer.

```
npm install
npm run dev      # http://localhost:3000
npm test
npm run build && npm start
```

Every feature that needs a key is optional. Copy `.env.example` to `.env`; see `PUSH_SETUP.md` and `FEEDBACK_SETUP.md`.

## Android app

A Trusted Web Activity around https://saferouteplus.vercel.app. Needs JDK 17 and the Android SDK (platform 36, build-tools 35.0.0).

```
cd android-wrapper
bash gradlew assembleDebug bundleRelease
```

- Signing: put `storeFile`, `storePassword`, `keyAlias` and `keyPassword` in `android-wrapper/keystore.properties`.
- Raise `versionCode` in `app/build.gradle` for every upload.
- Set `ANDROID_CERT_SHA256` on the web host, or the app shows a browser address bar.
- Do not run `bubblewrap update`; it would probably overwrite the hand-made icons and build settings.

## Data sources

| Data | Source |
| --- | --- |
| Hazards | GDACS, USGS, NDMA SACHET (the website's own JSON feed, not a documented API) |
| Weather | Open-Meteo |
| Nearby help | OpenStreetMap (Overpass, Nominatim) |
| Shelters (live, with coordinates) | [OSDMA shelter locations](https://www.osdma.org/shelter-locations/); offline copy in `app/osdmaShelters.json`, refresh with `npm run shelters` |
| Shelters (`app/ShelterList.js`) | Odisha district disaster management documents |
| Shelters (`app/cmrfShelters.json`) | [Chief Minister's Relief Fund, Odisha](https://cmrfodisha.gov.in/?q=node%2F5), copied 31 December 2026 |
