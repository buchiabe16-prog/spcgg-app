// Web push for the SPCGG web app (Firebase Cloud Messaging). Loaded only when the member taps the switch.
import { fbConf } from "./account.js";
const V = "10.14.1";
const CDN = `https://www.gstatic.com/firebasejs/${V}/`;
const KEY = "spcgg_push";

export const pushConfigured = (cfg) => !!(cfg && cfg.vapidKey && !/^YOUR_/.test(cfg.vapidKey) && cfg.notifyUrl && /^https:\/\//.test(cfg.notifyUrl));
export const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
export const pushPrefs = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
const save = (p) => { try { if (p) localStorage.setItem(KEY, JSON.stringify(p)); else localStorage.removeItem(KEY); } catch (e) {} };

async function getTok(cfg) {
  const [app, msg] = await Promise.all([import(CDN + "firebase-app.js"), import(CDN + "firebase-messaging.js")]);
  const fa = app.getApps().length ? app.getApp() : app.initializeApp(fbConf(cfg));
  const m = msg.getMessaging(fa);
  const reg = await navigator.serviceWorker.ready;
  const token = await msg.getToken(m, { vapidKey: cfg.vapidKey, serviceWorkerRegistration: reg });
  return { msg, m, token };
}

async function tell(cfg, token, p) {
  const res = await fetch(cfg.notifyUrl.replace(/\/+$/, "") + "/web", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ token, lang: p.lang === "en" ? "en" : "am", news: !!p.news, events: !!p.events }),
  });
  return res.ok;
}

/** Call from a tap. Returns "ok" | "denied" | "server" | "error". */
export async function pushEnable(cfg, p) {
  try {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") return "denied";
    const { token } = await getTok(cfg);
    if (!token) return "error";
    if (!(await tell(cfg, token, p))) return "server";
    save({ on: true, lang: p.lang, news: !!p.news, events: !!p.events, token });
    return "ok";
  } catch (e) { return "error"; }
}

/** Change news/events/language for an already-enabled phone. */
export async function pushUpdate(cfg, p) {
  const cur = pushPrefs();
  if (!cur || !cur.on || Notification.permission !== "granted") return "off";
  try {
    const { token } = await getTok(cfg);
    const next = { ...cur, ...p, token };
    if (!(await tell(cfg, token, next))) return "server";
    save({ ...next, on: true });
    return "ok";
  } catch (e) { return "error"; }
}

export async function pushOff(cfg) {
  const cur = pushPrefs();
  try {
    if (cur && cur.token) await tell(cfg, cur.token, { lang: cur.lang, news: false, events: false });
    const { msg, m } = await getTok(cfg);
    await msg.deleteToken(m);
  } catch (e) {}
  save(null);
}
