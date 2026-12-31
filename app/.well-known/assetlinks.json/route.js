// Lets the Android app open without a browser address bar. Set ANDROID_CERT_SHA256 to the
// Play App Signing SHA-256 fingerprint (comma-separated if there are several).

// Test builds signed with the developer's local debug key. Remove before the public release.
const TEST_BUILD_FINGERPRINTS = ["24:C4:F9:A4:4D:01:80:75:A5:EB:DA:22:0C:4F:29:BC:EC:5E:6C:E9:DD:24:6A:45:75:5D:8D:A5:4A:41:48:1F"];
export const dynamic = "force-dynamic";

export function GET() {
  const fingerprints = [...TEST_BUILD_FINGERPRINTS, ...(process.env.ANDROID_CERT_SHA256 || "").split(",")].map((value) => value.trim().toUpperCase()).filter((value) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(value));
  if (!fingerprints.length) return new Response("Not configured", { status: 404 });
  return Response.json([{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: "com.saferouteplus.app", sha256_cert_fingerprints: fingerprints } }]);
}
