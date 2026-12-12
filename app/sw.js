// Offline support: keeps the app files and the Bible on the phone after the first visit.
const V = "spcgg-web-v5";
const SHELL = ["./", "index.html", "style.css", "app.js", "account.js", "push.js", "assistant.js", "faq.js", "config.js", "manifest.webmanifest", "data/bible_books.json", "data/votd.json", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  const sameOrigin = u.origin === location.origin;
  const fonts = u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com";
  if (!sameOrigin && !fonts) return;                      // Firestore, audio and everything else go straight to the network
  if (/\/data\/(bible_(am|en)|(am|en)\/\d+)\.json$/.test(u.pathname) || fonts) {   // big and rarely changing: cache first
    e.respondWith(caches.open(V).then(async (c) => { const hit = await c.match(r); if (hit) return hit; const res = await fetch(r); if (res.ok) c.put(r, res.clone()); return res; }));
    return;
  }
  e.respondWith(caches.open(V).then(async (c) => {        // app files: show the saved copy at once, refresh it in the background
    const hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then((res) => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});

// ---- push notifications (Firebase Cloud Messaging sends a JSON payload; we show it ourselves)
self.addEventListener("push", (e) => {
  let p = {};
  try { p = e.data ? e.data.json() : {}; } catch (err) { try { p = { notification: { body: e.data.text() } }; } catch (e2) {} }
  const n = p.notification || {}, d = p.data || {};
  const title = n.title || d.title || "ግቢ ጉባኤ";
  const link = (p.fcmOptions && p.fcmOptions.link) || d.link || self.registration.scope;
  e.waitUntil(self.registration.showNotification(title, { body: n.body || d.body || "", icon: "icons/icon-192.png", badge: "icons/icon-192.png", data: { link } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if (c.url.startsWith(self.registration.scope) && "focus" in c) return c.focus(); }
    return self.clients.openWindow(link);
  }));
});
