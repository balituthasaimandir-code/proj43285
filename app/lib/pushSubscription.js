// Only real browser push services may be stored, so the scanner cannot be pointed at other hosts.
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/, /(^|\.)push\.apple\.com$/];

export function validPushEndpoint(endpoint) {
  if (typeof endpoint !== "string" || endpoint.length > 2048) return false;
  try {
    const url = new URL(endpoint);
    return url.protocol === "https:" && !url.port && PUSH_HOSTS.some((host) => host.test(url.hostname));
  } catch { return false; }
}

export function validSubscription(subscription) {
  const { p256dh, auth } = subscription?.keys || {};
  return validPushEndpoint(subscription?.endpoint) && [p256dh, auth].every((key) => typeof key === "string" && key.length > 0 && key.length < 200);
}

// Global feeds notify on every new report; Indian weather warnings only when orange or red.
export function worthNotifying(event) {
  return !String(event.id).startsWith("sachet-") || ["orange", "red"].includes(String(event.alertLevel).toLowerCase());
}
