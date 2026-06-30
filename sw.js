// EMS Drug Tracker Service Worker
// Caches app shell for offline use after first load

const CACHE = "ems-drug-tracker-v1";
const SHELL = [
  "./ems_crew_app.html",
  "https://alcdn.msauth.net/browser/2.38.0/js/msal-browser.min.js",
  "https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js",
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", e => {
  // Network-first for Graph API calls, cache-first for app shell
  if (e.request.url.includes("graph.microsoft.com") ||
      e.request.url.includes("login.microsoftonline.com")) {
    return; // Let network handle auth/data
  }
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
