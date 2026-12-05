// ግቢ ጉባኤ · SPCGG web app (iPhone / any browser). No build step. Reads the same public Firestore content as the Android app.
const C = window.SPCGG || {};
const configured = C.projectId && !/^YOUR_/.test(C.projectId) && C.apiKey && !/^YOUR_/.test(C.apiKey);
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};

// ------------------------------------------------------------------ text
const MONTHS = {
  am: ["መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜን"],
  en: ["Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit", "Megabit", "Miazia", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume"],
};
const T = {
  en: {
    name: "St. Paul Medical Gibi Gubae", under: "Under Mahibere Kidusan",
    home: "Home", sermons: "Sermons", hymns: "Hymns", bible: "Bible", events: "Events", more: "More",
    verse: "VERSE OF THE DAY", readToday: "TODAY'S GOSPEL", allReadings: "All readings ›", openReadings: "Open today's readings ›",
    ann: "Announcements", upcoming: "Upcoming events", all: "All", seeAll: "See all", search: "Search…",
    noContent: "Nothing here yet.", noEvents: "No upcoming events.", loading: "Loading…",
    noAudio: "Audio is not available yet.", preparing: "Preparing audio", lyrics: "Lyrics", noLyrics: "Lyrics have not been added yet.",
    readings: "Daily readings", today: "Today", backToday: "Back to today", noReading: "No readings have been added for this day yet.",
    gospel: "Gospel", psalm: "Psalm", pauline: "Pauline Epistle", catholic: "Catholic Epistle", acts: "Acts of the Apostles", note: "Note",
    ot: "Old Testament", ap: "Deuterocanon", nt: "New Testament", chapter: "Chapter", prev: "‹ Previous", next: "Next ›",
    searchBible: "Search the Bible…", results: "results", noResults: "No verses found.", loadingBible: "Loading the Bible…", bibleFail: "Could not load the Bible. Check your internet.",
    copy: "Copy", share: "Share", clear: "Clear", selected: "selected", copied: "Copied", enOnly: "English",
    settings: "Settings", language: "Language", theme: "Appearance", auto: "Auto", light: "Light", dark: "Dark", textSize: "Text size",
    contact: "Contact & links", email: "E-mail", donate: "Give", instagram: "Instagram", telegram: "Telegram", youtube: "YouTube",
    androidApp: "Get the Android app", install: "Add to Home Screen", installHow: "In Safari tap the Share button, then “Add to Home Screen”. The app then opens full screen like any other app.",
    installBanner: "Tip: tap Share ▸ “Add to Home Screen” to install this app.", dismiss: "Close",
    setup: "The content connection is not set up yet. Only the Bible and verse of the day work for now.",
    speed: "Speed", sleep: "Sleep timer", off: "Off", min: "min", sleepSet: "Pauses in", sleepOff: "Sleep timer off", shareLink: "Share",
    about: "About", aboutText: "Sermons, hymns, the Bible, daily readings and events for the students of St. Paul Medical Gibi Gubae, under Mahibere Kidusan.",
    sermonNone: "No sermons yet.", hymnNone: "No hymns yet.", cat_all: "All", cat_fasting: "Fasting", cat_feasts: "Feasts", cat_praise: "Praise", cat_mary: "St. Mary", cat_saints: "Saints", cat_other: "Other",
    offline: "You are offline. Showing saved content.",
  },
  am: {
    name: "የቅዱስ ጳውሎስ ሕክምና ግቢ ጉባኤ", under: "በማኅበረ ቅዱሳን ሥር",
    home: "ቤት", sermons: "ስብከቶች", hymns: "መዝሙሮች", bible: "መጽሐፍ ቅዱስ", events: "ዝግጅቶች", more: "ተጨማሪ",
    verse: "የዕለቱ ጥቅስ", readToday: "የዛሬው ወንጌል", allReadings: "ሁሉንም ንባባት ›", openReadings: "የዛሬውን ንባብ ይክፈቱ ›",
    ann: "ማስታወቂያዎች", upcoming: "መጪ ዝግጅቶች", all: "ሁሉም", seeAll: "ሁሉንም", search: "ፍለጋ…",
    noContent: "ገና ምንም የለም።", noEvents: "መጪ ዝግጅት የለም።", loading: "በመጫን ላይ…",
    noAudio: "ድምፁ ገና አልተዘጋጀም።", preparing: "ድምፅ በማዘጋጀት ላይ", lyrics: "ግጥም", noLyrics: "ግጥሙ ገና አልተጨመረም።",
    readings: "የዕለቱ ንባባት", today: "ዛሬ", backToday: "ወደ ዛሬ ተመለስ", noReading: "ለዚህ ቀን ንባብ ገና አልተጨመረም።",
    gospel: "ወንጌል", psalm: "መዝሙር (ምስባክ)", pauline: "የጳውሎስ መልእክት", catholic: "ሌሎች መልእክታት", acts: "የሐዋርያት ሥራ", note: "ማስታወሻ",
    ot: "ብሉይ ኪዳን", ap: "ዳግም ተጠቃሽ መጻሕፍት", nt: "አዲስ ኪዳን", chapter: "ምዕራፍ", prev: "‹ ቀዳሚ", next: "ቀጣይ ›",
    searchBible: "በመጽሐፍ ቅዱስ ውስጥ ፈልግ…", results: "ውጤቶች", noResults: "ምንም ቁጥር አልተገኘም።", loadingBible: "መጽሐፍ ቅዱስ በመጫን ላይ…", bibleFail: "መጽሐፍ ቅዱስን መጫን አልተቻለም። ኢንተርኔትዎን ይፈትሹ።",
    copy: "ቅዳ", share: "አጋራ", clear: "አጽዳ", selected: "ተመርጧል", copied: "ተቀድቷል", enOnly: "English",
    settings: "ቅንብሮች", language: "ቋንቋ", theme: "መልክ", auto: "ራስ-ሰር", light: "ብሩህ", dark: "ጨለማ", textSize: "የጽሑፍ መጠን",
    contact: "አድራሻ እና አገናኞች", email: "ኢሜይል", donate: "ስጦታ", instagram: "ኢንስታግራም", telegram: "ቴሌግራም", youtube: "ዩቲዩብ",
    androidApp: "የአንድሮይድ መተግበሪያ", install: "ወደ መነሻ ገጽ ያክሉ", installHow: "በ Safari ውስጥ የ Share ቁልፉን ይንኩና «Add to Home Screen» ይምረጡ። ከዚያ መተግበሪያው እንደ ሌሎቹ ሙሉ ማያ ገጽ ይከፈታል።",
    installBanner: "ምክር፦ ይህንን መተግበሪያ ለመጫን Share ▸ «Add to Home Screen» ይንኩ።", dismiss: "ዝጋ",
    setup: "የይዘት ግንኙነቱ ገና አልተዘጋጀም። ለጊዜው መጽሐፍ ቅዱስ እና የዕለቱ ጥቅስ ብቻ ይሠራሉ።",
    speed: "ፍጥነት", sleep: "የእንቅልፍ ሰዓት ቆጣሪ", off: "ጠፍቷል", min: "ደቂቃ", sleepSet: "ይቆማል በ", sleepOff: "ሰዓት ቆጣሪ ጠፍቷል", shareLink: "አጋራ",
    about: "ስለ መተግበሪያው", aboutText: "ለቅዱስ ጳውሎስ ሕክምና ግቢ ጉባኤ ተማሪዎች ስብከቶች፣ መዝሙሮች፣ መጽሐፍ ቅዱስ፣ የዕለት ንባባት እና ዝግጅቶች፤ በማኅበረ ቅዱሳን ሥር።",
    sermonNone: "ገና ስብከት የለም።", hymnNone: "ገና መዝሙር የለም።", cat_all: "ሁሉም", cat_fasting: "ጾም", cat_feasts: "በዓላት", cat_praise: "ምስጋና", cat_mary: "ድንግል ማርያም", cat_saints: "ቅዱሳን", cat_other: "ሌሎች",
    offline: "ከመስመር ውጭ ነዎት። የተቀመጠ ይዘት ይታያል።",
  },
};
let lang = store.get("lang", "am"); if (lang !== "am" && lang !== "en") lang = "am";
let theme = store.get("theme", "auto");
let scale = store.get("scale", 1);
const t = (k) => T[lang][k] ?? T.en[k] ?? k;
const pick = (o, base) => (lang === "en" ? o[base + "En"] || o[base + "Am"] : o[base + "Am"] || o[base + "En"]) || "";

function applyLook() {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.setProperty("--scale", String(scale));
  document.documentElement.lang = lang;
  const dark = theme === "dark" || (theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.querySelector('meta[name="theme-color"]').content = dark ? "#0A1B17" : "#063D33";
}

// ------------------------------------------------------------------ Ethiopian calendar
const jdn = (y, m, d) => { const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3; return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045; };
const ethFromJdn = (j) => { const off = 1723856, r = (j - off) % 1461, n = r % 365 + 365 * Math.floor(r / 1460), y = 4 * Math.floor((j - off) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460); return [y, Math.floor(n / 30) + 1, n % 30 + 1]; };
const ethToday = () => { const n = new Date(); return ethFromJdn(jdn(n.getFullYear(), n.getMonth() + 1, n.getDate())); };
const ethKey = (y, m, d) => y * 10000 + m * 100 + d;

// ------------------------------------------------------------------ Firestore (read-only REST)
const fsBase = () => `https://firestore.googleapis.com/v1/projects/${C.projectId}/databases/${C.database || "default"}/documents`;
function fval(v) {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("bytesValue" in v) return v.bytesValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fval);
  if ("mapValue" in v) return fobj(v.mapValue.fields || {});
  return null;
}
const fobj = (f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, fval(v)]));
async function fsList(col) {
  const out = []; let tok = "";
  do {
    const r = await fetch(`${fsBase()}/${col}?pageSize=300&key=${C.apiKey}${tok ? "&pageToken=" + encodeURIComponent(tok) : ""}`);
    if (!r.ok) throw new Error("list " + col + " " + r.status);
    const j = await r.json();
    (j.documents || []).forEach((d) => out.push({ id: d.name.split("/").pop(), ...fobj(d.fields || {}) }));
    tok = j.nextPageToken || "";
  } while (tok);
  return out;
}
async function fsGet(path) {
  const r = await fetch(`${fsBase()}/${path}?key=${C.apiKey}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("get " + path + " " + r.status);
  const d = await r.json();
  return { id: d.name.split("/").pop(), ...fobj(d.fields || {}) };
}

const D = { teachings: [], announcements: [], events: [], hymns: [], config: {} };
let dataReady = false, offline = false;
for (const k of ["teachings", "announcements", "events", "hymns"]) D[k] = store.get("c_" + k, []);
D.config = store.get("c_config", {});
const published = (a) => a.filter((x) => x.published !== "no");

async function refreshData() {
  if (!configured) return;
  const cols = ["teachings", "announcements", "events", "hymns"];
  try {
    const res = await Promise.all([...cols.map(fsList), fsList("config")]);
    cols.forEach((c, i) => { D[c] = res[i]; store.set("c_" + c, res[i]); });
    D.config = Object.fromEntries(res[4].map((d) => [d.id, d]));
    store.set("c_config", D.config);
    offline = false;
  } catch (e) { offline = true; }
  dataReady = true;
  if (["home", "sermons", "hymns", "events", "more", ""].includes(routeName())) render(true);
}

// ------------------------------------------------------------------ icons
const I = {
  home: "M4 11l8-7 8 7v9H4z M10 20v-6h4v6",
  sermons: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M6 11a6 6 0 0 0 12 0 M12 17v4",
  hymns: "M9 18V6l10-2v12 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  bible: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z M9 8h6",
  events: "M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M4 10h16 M8 3v4 M16 3v4",
  more: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0",
  back: "M15 5l-7 7 7 7",
};
const svg = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}><path d="${d}"/></svg>`;
const PLAY = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
const PAUSE = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4h4v16H7zM13 4h4v16h-4z"/></svg>`;

// ------------------------------------------------------------------ Bible
const B = { books: [], data: {}, loading: {} };
async function loadBooks() {
  if (B.books.length) return;
  try { B.books = await (await fetch("data/bible_books.json")).json(); } catch (e) {}
}
async function loadBible(lg) {
  await loadBooks();
  if (B.data[lg]) return;
  if (!B.loading[lg]) {
    B.loading[lg] = fetch(`data/bible_${lg}.json`).then((r) => { if (!r.ok) throw new Error("bible"); return r.json(); }).then((j) => { B.data[lg] = j; }).finally(() => { delete B.loading[lg]; });
  }
  await B.loading[lg];
}
const bookName = (b) => (lang === "am" ? B.books[b].am : B.books[b].en);
const effLang = (b) => (lang === "am" && B.books[b] && !B.books[b].hasAm ? "en" : lang);
const chapNum = (c) => c.n;
const verseLabel = (c, i) => (c.k && c.k[i]) || String((c.s || 1) + i);
function indexOfChapter(b, lg, kjv) {
  const chs = B.data[lg][b].ch, isPs = B.books[b].en === "Psalms";
  const i = chs.findIndex((c) => (isPs ? (c.h ?? c.n) : c.n) === kjv);
  return i >= 0 ? i : 0;
}
function mapChapter(b, idx, from, to) {
  if (from === to) return idx;
  const src = B.data[from]?.[b]?.ch, dst = B.data[to]?.[b]?.ch;
  if (!src || !dst) return 0;
  if (B.books[b].en === "Psalms") {
    const c = src[idx]; const kjv = c ? (c.h ?? c.n) : 1;
    const hit = dst.findIndex((x) => (x.h ?? x.n) === kjv);
    if (hit >= 0) return hit;
  }
  return Math.min(Math.max(idx, 0), dst.length - 1);
}
// "Matthew 24:45-end" / "Psalm 104:20, 21" -> {book, chapter(KJV), from, to}
const END = 999;
function parseRef(raw) {
  let s = raw.trim().replace(/[.,]+$/, "");
  if (s.includes(": ") && !/\d/.test(s.split(": ")[0])) s = s.split(": ").slice(1).join(": ").trim();
  const m = s.match(/^((?:[123]|I{1,3})\s+)?([A-Za-z][A-Za-z ]*?)\s+(\d+)(?::(.*))?$/);
  if (!m) return null;
  const num = { I: "1", II: "2", III: "3" }[(m[1] || "").trim()] || (m[1] || "").trim();
  let name = ((num ? num + " " : "") + m[2].trim()).toLowerCase();
  name = { psalm: "psalms", "song of songs": "song of solomon", "acts of the apostles": "acts", "revelation of john": "revelation" }[name] || name;
  const book = B.books.find((b) => b.en.toLowerCase() === name);
  if (!book) return null;
  const chapter = parseInt(m[3], 10), spec = (m[4] || "").trim();
  if (!spec) return { book: book.i, chapter, from: 0, to: 0 };
  let lo = Infinity, hi = 0;
  for (const p of spec.split(",")) {
    const r = p.trim().toLowerCase().match(/^(\d+)(?:\s*[-–]\s*(\d+|end)(?::(\d+))?)?$/);
    if (!r) continue;
    const a = parseInt(r[1], 10);
    const b2 = !r[2] ? a : r[2] === "end" || r[3] ? END : parseInt(r[2], 10);
    if (a < lo) lo = a; if (b2 > hi) hi = b2;
  }
  return lo === Infinity ? { book: book.i, chapter, from: 0, to: 0 } : { book: book.i, chapter, from: lo, to: hi };
}

// ------------------------------------------------------------------ verse of the day
let VOTD = null;
async function loadVotd() { if (!VOTD) { try { VOTD = await (await fetch("data/votd.json")).json(); } catch (e) { VOTD = []; } } }
function verseOfDay() {
  const a = D.config.verse;
  if (a && (a.textAm || a.textEn) && !(String(a.textEn || "").trim().startsWith("[") && String(a.textAm || "").trim().startsWith("["))) {
    return { text: (lang === "en" ? a.textEn || a.textAm : a.textAm || a.textEn), ref: (lang === "en" ? a.refEn || a.refAm : a.refAm || a.refEn) };
  }
  if (!VOTD || !VOTD.length) return null;
  const [y, m, d] = ethToday();
  const v = VOTD[(((m - 1) * 30 + d - 1 + y * 7) % VOTD.length + VOTD.length) % VOTD.length];
  return { text: lang === "en" ? v.te : v.ta, ref: lang === "en" ? v.re : v.ra };
}

// ------------------------------------------------------------------ daily readings
const readingCache = {};
async function loadReading(m, d) {
  const key = `${m}_${d}`;
  if (key in readingCache) return readingCache[key];
  const saved = store.get("r_" + key, undefined);
  try {
    const doc = configured ? await fsGet("readings/" + key) : null;
    const ok = doc && ["gospel", "psalm", "pauline", "catholic", "acts", "note"].some((k) => doc[k]);
    readingCache[key] = ok ? doc : null;
    store.set("r_" + key, readingCache[key]);
  } catch (e) { readingCache[key] = saved === undefined ? null : saved; }
  return readingCache[key];
}

// ------------------------------------------------------------------ audio player
const au = $("#audio");
const P = { item: null, busy: "", speed: 1, sleepMin: 0, sleepTimer: null, blobs: {} };
const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
const b64 = (s) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };

async function chunkBlobUrl(key, count) {
  if (P.blobs[key]) return P.blobs[key];
  const parts = new Array(count);
  let done = 0, next = 0;
  const worker = async () => {
    while (next < count) {
      const i = next++;
      const doc = await fsGet(`hymnaudio/${key}_${String(i).padStart(3, "0")}`);
      if (!doc || !doc.data) throw new Error("missing piece");
      parts[i] = b64(doc.data);
      done++; P.busy = `${t("preparing")} ${done}/${count}`; updatePlayerUi();
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  const url = URL.createObjectURL(new Blob(parts, { type: "audio/mpeg" }));
  P.blobs[key] = url; return url;
}

async function playItem(it) {
  if (!it) return;
  if (P.item && P.item.id === it.id && au.src) { au.play().catch(() => {}); return; }
  P.item = it; P.busy = ""; updateMini(); updatePlayerUi();
  try {
    let src = it.url;
    if (!src && it.chunks > 0 && configured) {
      au.src = SILENT; au.play().catch(() => {});   // keeps iOS's "user tapped play" permission while the pieces download
      P.busy = `${t("preparing")}…`; updatePlayerUi();
      src = await chunkBlobUrl(it.key, it.chunks);
    }
    if (!src) { toast(t("noAudio")); P.item = null; updateMini(); return; }
    au.src = src; au.playbackRate = P.speed;
    await au.play();
    setMedia();
  } catch (e) { toast(t("noAudio")); }
  P.busy = ""; updateMini(); updatePlayerUi();
}
function toggle() { if (!P.item) return; if (au.paused) au.play().catch(() => {}); else au.pause(); }
function seekBy(s) { if (isFinite(au.duration)) au.currentTime = Math.min(Math.max(0, au.currentTime + s), au.duration); }
function setSpeed() { const list = [1, 1.25, 1.5, 2, 0.75]; P.speed = list[(list.indexOf(P.speed) + 1) % list.length]; au.playbackRate = P.speed; updatePlayerUi(); }
function setSleep() {
  const list = [0, 15, 30, 60]; P.sleepMin = list[(list.indexOf(P.sleepMin) + 1) % list.length];
  clearTimeout(P.sleepTimer);
  if (P.sleepMin) { P.sleepTimer = setTimeout(() => { au.pause(); P.sleepMin = 0; updatePlayerUi(); }, P.sleepMin * 60000); toast(`${t("sleepSet")} ${P.sleepMin} ${t("min")}`); } else toast(t("sleepOff"));
  updatePlayerUi();
}
function setMedia() {
  if (!("mediaSession" in navigator) || !P.item) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({ title: P.item.title, artist: P.item.sub || "ግቢ ጉባኤ", artwork: [{ src: new URL("icons/icon-512.png", location.href).href, sizes: "512x512", type: "image/png" }] });
    navigator.mediaSession.setActionHandler("play", () => au.play());
    navigator.mediaSession.setActionHandler("pause", () => au.pause());
    navigator.mediaSession.setActionHandler("seekbackward", () => seekBy(-15));
    navigator.mediaSession.setActionHandler("seekforward", () => seekBy(15));
    navigator.mediaSession.setActionHandler("seekto", (d) => { if (d.seekTime != null) au.currentTime = d.seekTime; });
  } catch (e) {}
}
au.addEventListener("play", () => { updateMini(); updatePlayerUi(); });
au.addEventListener("pause", () => { updateMini(); updatePlayerUi(); });
au.addEventListener("ended", () => { updateMini(); updatePlayerUi(); });
au.addEventListener("timeupdate", () => updatePlayerUi(true));
au.addEventListener("error", () => { if (P.item && au.src && au.src !== SILENT && !au.src.startsWith("data:")) { toast(t("noAudio")); } });

function updateMini() {
  const m = $("#mini"), has = !!P.item && routeName() !== "player";
  m.hidden = !has; $("#view").classList.toggle("has-mini", has);
  if (!has) return;
  m.innerHTML = `<button class="play" data-act="toggle" aria-label="Play/Pause">${au.paused ? PLAY : PAUSE}</button><button class="t" data-act="openPlayer" style="text-align:left;color:inherit">${esc(P.item.title)}<small>${esc(P.busy || P.item.sub || "")}</small></button>`;
}
function updatePlayerUi(timeOnly) {
  if (routeName() !== "player") return;
  const s = $("#seek"); if (!s) return;
  if (isFinite(au.duration)) { s.max = Math.floor(au.duration); if (!P.dragging) s.value = Math.floor(au.currentTime); }
  $("#tcur").textContent = fmt(au.currentTime); $("#tdur").textContent = isFinite(au.duration) ? fmt(au.duration) : "";
  if (timeOnly) return;
  $("#bigplay").innerHTML = au.paused ? PLAY : PAUSE;
  $("#busy").textContent = P.busy;
  $("#spd").textContent = `${t("speed")} ${P.speed}×`;
  $("#slp").textContent = P.sleepMin ? `${t("sleep")}: ${P.sleepMin} ${t("min")}` : t("sleep");
}

// ------------------------------------------------------------------ small helpers
let toastT;
function toast(msg) { const e = $("#toast"); e.textContent = msg; e.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("show"), 2200); }
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (x) {} ta.remove(); }
  toast(t("copied"));
}
async function shareText(text, title) {
  if (navigator.share) { try { await navigator.share({ title, text }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  copyText(text);
}
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
const standalone = () => navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const topBar = (title, backHref, right = "") => `<div class="bar"><a class="back" href="${backHref}" aria-label="Back">${svg(I.back)}</a><h1>${esc(title)}</h1>${right}</div>`;
const linkSafe = (u) => (/^https?:\/\//i.test(u || "") ? u : "");

// ------------------------------------------------------------------ views
const routeName = () => { const h = location.hash.replace(/^#\/?/, ""); return (h.split("/")[0] || "home"); };
let sel = new Set(); let viewCtx = {};

function viewHome() {
  const v = verseOfDay();
  const anns = published(D.announcements).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 3);
  const [y, m, d] = ethToday();
  const evs = nextEvents().slice(0, 3);
  const banner = isIOS && !standalone() && !store.get("hideBanner", false) ? `<div class="banner"><span>${esc(t("installBanner"))}</span><button data-act="hideBanner">${esc(t("dismiss"))}</button></div>` : "";
  setTimeout(async () => { const r = await loadReading(m, d); const el = $("#todayGospel"); if (el) el.innerHTML = r && r.gospel ? `<div class="k">${esc(t("readToday"))} · ${MONTHS[lang][m - 1]} ${d}</div><div class="v serif">${esc(r.gospel)}</div><a href="#/readings">${esc(t("allReadings"))}</a>` : `<div class="k">${esc(t("readings").toUpperCase())} · ${MONTHS[lang][m - 1]} ${d}</div><a href="#/readings">${esc(t("openReadings"))}</a>`; }, 0);
  return `
  <div class="head"><img src="icons/icon-192.png" alt=""><div><small>${esc(t("under"))}</small><b class="serif">${esc(t("name"))}</b></div></div><div class="flag"></div>
  ${configured ? "" : `<div class="note">${esc(t("setup"))}</div>`}
  ${offline ? `<div class="note" style="background:rgba(233,182,58,.12);border-color:rgba(233,182,58,.5)">${esc(t("offline"))}</div>` : ""}
  ${banner}
  ${v ? `<div class="hero"><div class="k">${esc(t("verse"))}</div><div class="v serif">${esc(v.text)}</div><div class="r">${esc(v.ref)}</div></div>` : ""}
  <div class="hero" id="todayGospel"><div class="k">${esc(t("readToday"))}</div><div class="r">${esc(t("loading"))}</div></div>
  <h2 class="sec">${esc(t("ann"))}</h2>
  <div class="list">${anns.length ? anns.map((a) => `<details class="item"><summary style="list-style:none;cursor:pointer"><b>${esc(pick(a, "title"))}</b><span class="s">${esc(pick(a, "date"))}</span></summary><p style="white-space:pre-wrap;margin:8px 0 0">${esc(pick(a, "body"))}</p></details>`).join("") : `<div class="mu">${esc(t("noContent"))}</div>`}</div>
  <h2 class="sec">${esc(t("upcoming"))}<a href="#/events">${esc(t("seeAll"))}</a></h2>
  <div class="list">${evs.length ? evs.map(eventRow).join("") : `<div class="mu">${esc(t("noEvents"))}</div>`}</div>
  <h2 class="sec">${esc(t("sermons"))}<a href="#/sermons">${esc(t("seeAll"))}</a></h2>
  <div class="list">${teachingsSorted().slice(0, 3).map(sermonRow).join("") || `<div class="mu">${esc(t("sermonNone"))}</div>`}</div>`;
}
function nextEvents() {
  const today = ethKey(...ethToday());
  return published(D.events).map((e) => ({ ...e, key: ethKey(e.year | 0, e.month | 0, e.day | 0) })).filter((e) => e.key >= today).sort((a, b) => a.key - b.key);
}
function eventRow(e) {
  return `<div class="item row"><div class="date"><b>${e.day || ""}</b><span>${esc(MONTHS[lang][(e.month | 0) - 1] || "")}</span></div><div><b>${esc(pick(e, "title"))}</b><span class="s">${esc(pick(e, "meta"))}</span></div></div>`;
}
const teachingsSorted = () => published(D.teachings).sort((a, b) => (b.ts || 0) - (a.ts || 0));
function sermonItem(x) { return { id: "t_" + x.id, title: pick(x, "title"), sub: pick(x, "speaker"), url: linkSafe(x.audioUrl), key: x.audioKey || x.id, chunks: x.audioChunks | 0 }; }
function sermonRow(x) {
  return `<button class="item row" data-act="playSermon" data-id="${esc(x.id)}"><span class="play">${PLAY}</span><span style="flex:1;min-width:0"><b>${esc(pick(x, "title"))}</b><span class="s">${esc(pick(x, "speaker"))}${x.duration ? " · " + esc(x.duration) : ""}</span></span></button>`;
}
function viewSermons() {
  const q = (viewCtx.q || "").toLowerCase();
  const list = teachingsSorted().filter((x) => !q || (x.titleAm + " " + x.titleEn + " " + x.speakerAm + " " + x.speakerEn).toLowerCase().includes(q));
  return `<h1 class="title">${esc(t("sermons"))}</h1><input class="search" id="q" type="search" placeholder="${esc(t("search"))}" value="${esc(viewCtx.q || "")}" autocomplete="off"><div class="list" id="results">${list.map(sermonRow).join("") || `<div class="empty">${esc(t("sermonNone"))}</div>`}</div>`;
}
const CATS = ["fasting", "feasts", "praise", "mary", "saints", "other"];
function viewHymns() {
  const q = (viewCtx.q || "").toLowerCase(), cat = viewCtx.cat || "";
  const list = published(D.hymns).sort((a, b) => (b.ts || 0) - (a.ts || 0)).filter((h) => (!cat || (h.category || "other") === cat) && (!q || (h.titleAm + " " + h.titleEn + " " + h.lyricsAm + " " + h.lyricsEn).toLowerCase().includes(q)));
  return `<h1 class="title">${esc(t("hymns"))}</h1>
  <div class="chips"><button class="chip ${cat ? "" : "on"}" data-act="cat" data-v="">${esc(t("cat_all"))}</button>${CATS.map((c) => `<button class="chip ${cat === c ? "on" : ""}" data-act="cat" data-v="${c}">${esc(t("cat_" + c))}</button>`).join("")}</div>
  <input class="search" id="q" type="search" placeholder="${esc(t("search"))}" value="${esc(viewCtx.q || "")}" autocomplete="off">
  <div class="list" id="results">${list.map(hymnRow).join("") || `<div class="empty">${esc(t("hymnNone"))}</div>`}</div>`;
}
const hymnTitle = (h) => pick(h, "title") || "—";
function hymnRow(h) { return `<a class="item" href="#/hymn/${esc(h.id)}" style="text-decoration:none;color:inherit;display:block"><b>${esc(hymnTitle(h))}</b><span class="s">${esc(t("cat_" + (h.category || "other")))}</span></a>`; }
function viewHymn(id) {
  const h = D.hymns.find((x) => x.id === id);
  if (!h) return topBar(t("hymns"), "#/hymns") + `<div class="empty">${esc(t("noContent"))}</div>`;
  const lyr = (lang === "en" ? h.lyricsEn || h.lyricsAm : h.lyricsAm || h.lyricsEn) || "";
  const hasAudio = !!linkSafe(h.audioUrl) || (h.audioChunks | 0) > 0;
  return topBar(hymnTitle(h), "#/hymns") + `<div class="pad"><div class="row" style="justify-content:space-between;margin:4px 0 12px"><span class="mu" style="font-weight:700">${esc(t("cat_" + (h.category || "other")))}</span>
  ${hasAudio ? `<button class="play" style="width:48px;height:48px" data-act="playHymn" data-id="${esc(h.id)}" aria-label="Play">${PLAY}</button>` : ""}</div>
  ${lyr ? `<div class="serif" style="white-space:pre-wrap;font-size:1.1rem;line-height:1.75">${esc(lyr)}</div><p><button class="pill" data-act="shareHymn" data-id="${esc(h.id)}">${esc(t("share"))}</button></p>` : `<div class="mu">${esc(t("noLyrics"))}</div>`}</div>`;
}
function viewEvents() {
  const evs = nextEvents();
  return `<h1 class="title">${esc(t("events"))}</h1><div class="list">${evs.map(eventRow).join("") || `<div class="empty">${esc(t("noEvents"))}</div>`}</div>`;
}

// ----- readings
function viewReadings(m, d) {
  const [ty, tm, td] = ethToday();
  m = m || tm; d = d || td;
  const isToday = m === tm && d === td;
  viewCtx.read = { m, d };
  setTimeout(async () => {
    await loadBooks();
    const r = await loadReading(m, d); const el = $("#rdBody"); if (!el) return;
    if (!r) { el.innerHTML = `<div class="empty">${esc(t("noReading"))}</div>`; return; }
    const block = (label, txt) => !txt ? "" : `<div class="card rd" style="margin:12px 20px 0"><div class="lbl">${esc(label)}</div>${String(txt).split(";").map((p) => p.trim()).filter(Boolean).map((p) => { const ref = parseRef(p); return ref ? `<a href="#/bible/r/${ref.book}/${ref.chapter}/${ref.from}/${ref.to}/k">${esc(p)}</a>` : `<div class="plain">${esc(p)}</div>`; }).join("")}</div>`;
    el.innerHTML = block(t("gospel"), r.gospel) + block(t("psalm"), r.psalm) + block(t("pauline"), r.pauline) + block(t("catholic"), r.catholic) + block(t("acts"), r.acts) + block(t("note"), r.note);
  }, 0);
  return topBar(t("readings"), "#/home") + `<div class="datebar"><button data-act="dayPrev" aria-label="Previous day">‹</button><div><b class="serif">${MONTHS[lang][m - 1]} ${d}</b>${isToday ? `<small>${esc(t("today"))}</small>` : ""}</div><button data-act="dayNext" aria-label="Next day">›</button></div>
  ${isToday ? "" : `<p class="pad"><button class="pill" data-act="dayToday">${esc(t("backToday"))}</button></p>`}<div id="rdBody"><div class="empty">${esc(t("loading"))}</div></div>`;
}
function shiftDay(delta) {
  const { m, d } = viewCtx.read; const len = m === 13 ? 6 : 30;
  let nm = m, nd = d + delta;
  if (nd > len) { nd = 1; nm = m === 13 ? 1 : m + 1; } else if (nd < 1) { nm = m === 1 ? 13 : m - 1; nd = nm === 13 ? 6 : 30; }
  location.hash = `#/readings/${nm}/${nd}`;
}

// ----- Bible
function viewBibleHome() {
  const groups = [["OT", t("ot")], ["AP", t("ap")], ["NT", t("nt")]];
  const last = store.get("bibleLast", null);
  const ready = B.books.length > 0;
  if (!ready) loadBooks().then(() => { if (routeName() === "bible" && !location.hash.includes("/r/") && !location.hash.includes("/b/")) render(true); });
  const body = !ready ? `<div class="empty">${esc(t("loading"))}</div>` : (last && B.books[last.b] ? `<p class="pad"><a class="pill" href="#/bible/r/${last.b}/${last.i}/0/0/i" style="text-decoration:none;color:inherit">↻ ${esc(bookName(last.b))} ${last.n}</a></p>` : "") +
    groups.map(([g, label]) => `<h2 class="sec">${esc(label)}</h2><div class="books">${B.books.filter((b) => b.t === g).map((b) => `<button data-act="book" data-b="${b.i}">${esc(lang === "am" ? b.am : b.en)}${lang === "am" && !b.hasAm ? ` <small>· EN</small>` : ""}</button>`).join("")}</div>`).join("");
  return `<h1 class="title">${esc(t("bible"))}</h1><input class="search" id="bq" type="search" placeholder="${esc(t("searchBible"))}" autocomplete="off" enterkeyhint="search"><div id="bresults"></div><div id="bbooks">${body}</div>`;
}
function viewBibleBook(b) {
  if (!B.books[b]) return topBar(t("bible"), "#/bible");
  const lg = effLang(b);
  setTimeout(async () => {
    const el = $("#chs"); if (!el) return;
    try { await loadBible(lg); } catch (e) { el.innerHTML = `<div class="note">${esc(t("bibleFail"))}</div>`; return; }
    el.innerHTML = B.data[lg][b].ch.map((c, i) => `<a href="#/bible/r/${b}/${i}/0/0/i">${chapNum(c)}</a>`).join("");
  }, 0);
  return topBar(bookName(b), "#/bible") + `<div class="chgrid" id="chs"><div class="empty" style="grid-column:1/-1">${esc(t("loadingBible"))}</div></div>`;
}
function viewBibleRead(b, idx, from, to, mode) {
  if (!B.books[b]) return topBar(t("bible"), "#/bible");
  const lg = effLang(b);
  setTimeout(async () => {
    const el = $("#reader"); if (!el) return;
    try { await loadBible(lg); } catch (e) { el.innerHTML = `<div class="note">${esc(t("bibleFail"))}</div>`; return; }
    const chs = B.data[lg][b].ch;
    let i = mode === "k" ? indexOfChapter(b, lg, idx) : idx;     // "k": idx is a KJV chapter number from a reading
    i = Math.min(Math.max(i, 0), chs.length - 1);
    const ch = chs[i];
    store.set("bibleLast", { b, i, n: ch.n });
    const pre = ch.t ? `<div class="ptitle">${esc(ch.t)}</div>` : "";
    el.innerHTML = pre + `<div class="verses">${ch.v.map((tx, k) => { const n = (ch.s || 1) + k; const hl = from && n >= from && n <= to ? " hl" : ""; return `<p data-v="${k}" class="${hl.trim()}"><sup>${esc(verseLabel(ch, k))}</sup>${esc(tx)}</p>`; }).join("")}</div>
    <div class="nav2">${i > 0 ? `<a href="#/bible/r/${b}/${i - 1}/0/0/i">${esc(t("prev"))}</a>` : `<span></span>`}${i < chs.length - 1 ? `<a href="#/bible/r/${b}/${i + 1}/0/0/i">${esc(t("next"))}</a>` : `<span></span>`}</div>`;
    viewCtx.read2 = { b, i, lg, ch };
    const first = el.querySelector("p.hl"); if (first) first.scrollIntoView({ block: "center" }); else window.scrollTo(0, 0);
    const hd = $("#rdTitle"); if (hd) hd.textContent = `${bookName(b)} ${ch.n}`;
  }, 0);
  const bar = `<div class="bar"><a class="back" href="#/bible/b/${b}" aria-label="Back">${svg(I.back)}</a><h1 id="rdTitle">${esc(bookName(b))}</h1><button class="pill" data-act="bibleLang">${lang === "am" ? "EN" : "አማ"}</button></div>`;
  return bar + `<div id="reader"><div class="empty">${esc(t("loadingBible"))}</div></div>`;
}
function selBar() {
  let bar = $("#selbar");
  if (!sel.size) { if (bar) bar.remove(); return; }
  if (!bar) { bar = document.createElement("div"); bar.id = "selbar"; document.body.appendChild(bar); }
  bar.innerHTML = `<span>${sel.size} ${esc(t("selected"))}</span><button data-act="selCopy">${esc(t("copy"))}</button><button data-act="selShare">${esc(t("share"))}</button><button data-act="selClear">${esc(t("clear"))}</button>`;
}
function selText() {
  const r = viewCtx.read2; if (!r) return "";
  const idx = [...sel].sort((a, b) => a - b);
  const lines = idx.map((k) => `${verseLabel(r.ch, k)} ${r.ch.v[k]}`);
  const labels = idx.map((k) => verseLabel(r.ch, k));
  return `${lines.join("\n")}\n— ${bookName(r.b)} ${r.ch.n}:${labels.join(",")}`;
}
async function bibleSearch(q) {
  const out = $("#bresults"); if (!out) return;
  q = q.trim(); if (q.length < 2) { out.innerHTML = ""; const bb = $("#bbooks"); if (bb) bb.hidden = false; return; }
  const bb0 = $("#bbooks"); if (bb0) bb0.hidden = true;
  out.innerHTML = `<div class="empty">${esc(t("loadingBible"))}</div>`;
  try { await loadBible(lang); } catch (e) { out.innerHTML = `<div class="note">${esc(t("bibleFail"))}</div>`; return; }
  const src = B.data[lang], hits = [], ql = q.toLowerCase();
  outer: for (let b = 0; b < src.length; b++) {
    if (lang === "am" && !B.books[b].hasAm) continue;
    const chs = src[b].ch;
    for (let c = 0; c < chs.length; c++) for (let v = 0; v < chs[c].v.length; v++) {
      const i = chs[c].v[v].toLowerCase().indexOf(ql);
      if (i >= 0) { hits.push({ b, c, v, tx: chs[c].v[v], i }); if (hits.length >= 120) break outer; }
    }
  }
  const mk = (h) => { const s = Math.max(0, h.i - 40), e = Math.min(h.tx.length, h.i + q.length + 80); return (s ? "…" : "") + esc(h.tx.slice(s, h.i)) + "<mark>" + esc(h.tx.slice(h.i, h.i + q.length)) + "</mark>" + esc(h.tx.slice(h.i + q.length, e)) + (e < h.tx.length ? "…" : ""); };
  out.innerHTML = hits.length ? `<h2 class="sec">${hits.length} ${esc(t("results"))}</h2><div class="list">${hits.map((h) => { const ch = src[h.b].ch[h.c]; const n = (ch.s || 1) + h.v; return `<a class="item" style="text-decoration:none;color:inherit;display:block" href="#/bible/r/${h.b}/${h.c}/${n}/${n}/i"><b>${esc(bookName(h.b))} ${ch.n}:${esc(verseLabel(ch, h.v))}</b><span class="s">${mk(h)}</span></a>`; }).join("")}</div>` : `<div class="empty">${esc(t("noResults"))}</div>`;
}

// ----- player view
function viewPlayer() {
  if (!P.item) return topBar(t("sermons"), "#/sermons") + `<div class="empty">${esc(t("noContent"))}</div>`;
  setTimeout(() => updatePlayerUi(), 0);
  return `<div class="pl"><div class="bar" style="padding:0"><a class="back" href="#/${P.from || "sermons"}" aria-label="Back" style="color:var(--paper)">${svg(I.back)}</a></div>
  <div class="art"><img src="icons/icon-192.png" alt=""></div>
  <h2 class="serif">${esc(P.item.title)}</h2><div class="sub">${esc(P.item.sub || "")}</div>
  <input id="seek" type="range" min="0" max="100" value="0" step="1" aria-label="Seek"><div class="times"><span id="tcur">0:00</span><span id="tdur"></span></div>
  <div class="busy" id="busy"></div>
  <div class="ctl"><button class="sk" data-act="back15">−15</button><button class="big" id="bigplay" data-act="toggle" aria-label="Play/Pause">${PLAY}</button><button class="sk" data-act="fwd15">+15</button></div>
  <div class="acts"><button id="spd" data-act="speed"></button><button id="slp" data-act="sleep"></button><button data-act="sharePlayer">${esc(t("shareLink"))}</button></div></div>`;
}

// ----- more / settings
function viewMore() {
  const c = D.config.contactLinks || {}, a = D.config.app || {};
  const links = [["instagram", c.instagram], ["telegram", c.telegram], ["youtube", c.youtube]].filter(([, u]) => linkSafe(u));
  return `<h1 class="title">${esc(t("settings"))}</h1><div class="pad">
  <div class="set"><span>${esc(t("language"))}</span><span class="seg"><button class="${lang === "am" ? "on" : ""}" data-act="lang" data-v="am">አማርኛ</button><button class="${lang === "en" ? "on" : ""}" data-act="lang" data-v="en">English</button></span></div>
  <div class="set"><span>${esc(t("theme"))}</span><span class="seg">${["auto", "light", "dark"].map((k) => `<button class="${theme === k ? "on" : ""}" data-act="theme" data-v="${k}">${esc(t(k))}</button>`).join("")}</span></div>
  <div class="set"><span>${esc(t("textSize"))}</span><span class="seg"><button data-act="scale" data-v="-1">A−</button><button data-act="scale" data-v="1">A+</button></span></div>
  <h2 class="sec" style="margin-left:0;margin-right:0">${esc(t("contact"))}</h2>
  ${a.contactEmail ? `<a class="set" href="mailto:${esc(a.contactEmail)}"><span>${esc(t("email"))}</span><span class="mu">${esc(a.contactEmail)}</span></a>` : ""}
  ${linkSafe(a.donateUrl) ? `<a class="set" href="${esc(a.donateUrl)}" target="_blank" rel="noopener"><span>${esc(t("donate"))}</span><span>›</span></a>` : ""}
  ${links.map(([k, u]) => `<a class="set" href="${esc(u)}" target="_blank" rel="noopener"><span>${esc(t(k))}</span><span>›</span></a>`).join("")}
  ${C.downloadPage ? `<a class="set" href="${esc(C.downloadPage)}" target="_blank" rel="noopener"><span>${esc(t("androidApp"))}</span><span>›</span></a>` : ""}
  ${isIOS && !standalone() ? `<h2 class="sec" style="margin-left:0">${esc(t("install"))}</h2><p class="mu">${esc(t("installHow"))}</p>` : ""}
  <h2 class="sec" style="margin-left:0">${esc(t("about"))}</h2><p class="mu">${esc(t("aboutText"))}</p></div>`;
}

// ------------------------------------------------------------------ router
function renderTabs() {
  const r = routeName(); const cur = { home: "home", sermons: "sermons", player: "sermons", hymns: "hymns", hymn: "hymns", bible: "bible", events: "events", more: "more", readings: "home" }[r] || "home";
  $("#tabs").innerHTML = ["home", "sermons", "hymns", "bible", "events", "more"].map((k) => `<a href="#/${k}" class="${cur === k ? "on" : ""}" ${cur === k ? 'aria-current="page"' : ""}>${svg(I[k])}<span>${esc(t(k))}</span></a>`).join("");
}
function render(keepScroll) {
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  const name = parts[0] || "home";
  const y = window.scrollY;
  if (!(keepScroll && name === viewCtx.last)) { sel.clear(); }
  let html;
  switch (name) {
    case "sermons": html = viewSermons(); break;
    case "hymns": html = viewHymns(); break;
    case "hymn": html = viewHymn(decodeURIComponent(parts[1] || "")); break;
    case "events": html = viewEvents(); break;
    case "more": html = viewMore(); break;
    case "readings": html = viewReadings(+parts[1] || 0, +parts[2] || 0); break;
    case "player": html = viewPlayer(); break;
    case "bible":
      if (parts[1] === "b") html = viewBibleBook(+parts[2]);
      else if (parts[1] === "r") html = viewBibleRead(+parts[2], +parts[3], +parts[4] || 0, +parts[5] || 0, parts[6] || "i");
      else html = viewBibleHome();
      break;
    default: html = viewHome();
  }
  viewCtx.last = name;
  $("#view").innerHTML = html;
  renderTabs(); updateMini(); selBar();
  if (keepScroll) window.scrollTo(0, y); else if (name !== "bible") window.scrollTo(0, 0);
}
addEventListener("hashchange", () => { if (routeName() === "player" && !P.from) P.from = "sermons"; render(false); });

// ------------------------------------------------------------------ events (delegated)
document.addEventListener("click", (e) => {
  const verse = e.target.closest(".verses p");
  if (verse && routeName() === "bible") { const k = +verse.dataset.v; if (sel.has(k)) sel.delete(k); else sel.add(k); verse.classList.toggle("sel"); selBar(); return; }
  const el = e.target.closest("[data-act]"); if (!el) return;
  const act = el.dataset.act, id = el.dataset.id, v = el.dataset.v;
  switch (act) {
    case "toggle": toggle(); break;
    case "openPlayer": P.from = routeName() === "hymn" ? location.hash.slice(2) : routeName(); location.hash = "#/player"; break;
    case "playSermon": { const x = D.teachings.find((s) => s.id === id); if (!x) break; const it = sermonItem(x); P.from = "sermons"; playItem(it); if (it.url || it.chunks) location.hash = "#/player"; else toast(t("noAudio")); break; }
    case "playHymn": { const h = D.hymns.find((s) => s.id === id); if (!h) break; const it = { id: "h_" + h.id + "_" + (h.audioRev | 0), title: hymnTitle(h), sub: t("cat_" + (h.category || "other")), url: linkSafe(h.audioUrl), key: h.id, chunks: h.audioChunks | 0 }; P.from = "hymn/" + h.id; playItem(it); location.hash = "#/player"; break; }
    case "shareHymn": { const h = D.hymns.find((s) => s.id === id); if (h) shareText([hymnTitle(h), (lang === "en" ? h.lyricsEn || h.lyricsAm : h.lyricsAm || h.lyricsEn), C.downloadPage || ""].filter(Boolean).join("\n\n"), hymnTitle(h)); break; }
    case "sharePlayer": if (P.item) shareText(`${P.item.title}\n${C.downloadPage || location.href}`, P.item.title); break;
    case "back15": seekBy(-15); break;
    case "fwd15": seekBy(15); break;
    case "speed": setSpeed(); break;
    case "sleep": setSleep(); break;
    case "cat": viewCtx.cat = v; render(true); break;
    case "book": location.hash = `#/bible/b/${el.dataset.b}`; break;
    case "bibleLang": { const r = viewCtx.read2; if (!r) break; const to = lang === "am" ? "en" : "am"; loadBible(to).then(() => { const idx = mapChapter(r.b, r.i, r.lg, effLang0(r.b, to)); lang = to; store.set("lang", lang); applyLook(); location.hash = `#/bible/r/${r.b}/${idx}/0/0/i`; render(false); }).catch(() => toast(t("bibleFail"))); break; }
    case "lang": lang = v; store.set("lang", lang); applyLook(); render(true); break;
    case "theme": theme = v; store.set("theme", theme); applyLook(); render(true); break;
    case "scale": scale = Math.min(1.35, Math.max(0.85, +(scale + 0.1 * +v).toFixed(2))); store.set("scale", scale); applyLook(); break;
    case "hideBanner": store.set("hideBanner", true); render(true); break;
    case "dayPrev": shiftDay(-1); break;
    case "dayNext": shiftDay(1); break;
    case "dayToday": location.hash = "#/readings"; break;
    case "selCopy": copyText(selText()); break;
    case "selShare": shareText(selText(), "ግቢ ጉባኤ"); break;
    case "selClear": sel.clear(); document.querySelectorAll(".verses p.sel").forEach((p) => p.classList.remove("sel")); selBar(); break;
  }
});
const effLang0 = (b, lg) => (lg === "am" && B.books[b] && !B.books[b].hasAm ? "en" : lg);
document.addEventListener("input", (e) => {
  if (e.target.id === "q") { viewCtx.q = e.target.value; const name = routeName(); const q = viewCtx.q.toLowerCase(); const out = $("#results"); if (!out) return;
    if (name === "sermons") { const l = teachingsSorted().filter((x) => !q || (x.titleAm + " " + x.titleEn + " " + x.speakerAm + " " + x.speakerEn).toLowerCase().includes(q)); out.innerHTML = l.map(sermonRow).join("") || `<div class="empty">${esc(t("sermonNone"))}</div>`; }
    if (name === "hymns") { const l = published(D.hymns).sort((a, b) => (b.ts || 0) - (a.ts || 0)).filter((h) => (!viewCtx.cat || (h.category || "other") === viewCtx.cat) && (!q || (h.titleAm + " " + h.titleEn + " " + h.lyricsAm + " " + h.lyricsEn).toLowerCase().includes(q))); out.innerHTML = l.map(hymnRow).join("") || `<div class="empty">${esc(t("hymnNone"))}</div>`; }
  }
  if (e.target.id === "bq" && e.target.value.trim().length < 2) { const o = $("#bresults"), bb = $("#bbooks"); if (o) o.innerHTML = ""; if (bb) bb.hidden = false; }
  if (e.target.id === "seek") { P.dragging = true; $("#tcur").textContent = fmt(+e.target.value); }
});
document.addEventListener("change", (e) => { if (e.target.id === "seek") { au.currentTime = +e.target.value; P.dragging = false; } });
document.addEventListener("keydown", (e) => {
  if (e.target.id === "bq" && e.key === "Enter") { e.preventDefault(); bibleSearch(e.target.value); e.target.blur(); }
});

// ------------------------------------------------------------------ start
applyLook();
render(false);
loadBooks().then(() => { if (["home", "readings", "bible", ""].includes(routeName()) && !location.hash.includes("/r/")) render(true); });
loadVotd().then(() => { if (routeName() === "home" || routeName() === "") render(true); });
refreshData();
setTimeout(() => $("#splash").classList.add("gone"), 350);
addEventListener("online", refreshData);
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
