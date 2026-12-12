// ግቢ ጉባኤ assistant: answers from the app's own content (free, works offline, no AI needed).
// If an AI helper is set up on the Worker (config: assistantAI: true) it adds a short written answer on top.
import { FAQ } from "./faq.js";

const S = {
  en: { title: "Ask", hello: "Ask me about sermons, hymns, events, announcements, today's readings or how to use the app.", ph: "Type your question…", send: "Send",
    none: "I could not find that in the app. Try other words, or ask your Gibi Gubae leaders.", thinking: "Looking…", ai: "Answer", found: "From the app",
    s1: "Today's Synaxarium", s2: "Upcoming events", s3: "Latest announcements", s4: "Newest sermons", clear: "Clear", sermon: "Sermon", hymn: "Hymn", event: "Event", ann: "Announcement",
    verse: "Verse of the day", readings: "Today's readings", aiNote: "AI answers can be wrong. For questions of faith, ask your spiritual father.", limit: "Daily limit for AI answers reached. Search results are still shown.", open: "Open" },
  am: { title: "ጠይቁ", hello: "ስለ ስብከቶች፣ መዝሙሮች፣ ዝግጅቶች፣ ማስታወቂያዎች፣ የዛሬ ንባቦች ወይም አፑን ስለመጠቀም ይጠይቁኝ።", ph: "ጥያቄዎን ይጻፉ…", send: "ላክ",
    none: "ይህንን በአፑ ውስጥ አላገኘሁም። ሌሎች ቃላት ይሞክሩ፣ ወይም የግቢ ጉባኤ መሪዎችን ይጠይቁ።", thinking: "በመፈለግ ላይ…", ai: "መልስ", found: "ከአፑ",
    s1: "የዛሬ ስንክሳር", s2: "የሚመጡ ዝግጅቶች", s3: "የቅርብ ማስታወቂያዎች", s4: "አዳዲስ ስብከቶች", clear: "አጽዳ", sermon: "ስብከት", hymn: "መዝሙር", event: "ዝግጅት", ann: "ማስታወቂያ",
    verse: "የዕለቱ ጥቅስ", readings: "የዛሬ ንባቦች", aiNote: "የAI መልሶች ሊሳሳቱ ይችላሉ። ስለ እምነት ጉዳይ ንስሐ አባትዎን ይጠይቁ።", limit: "የዛሬው የAI መልስ ገደብ ደርሷል። የፍለጋ ውጤቶች ግን ይታያሉ።", open: "ክፈት" },
};
const STOP = new Set("the a an of to is are what when where how do i me my you in on for and or about please tell show".split(" "));
const norm = (s) => String(s || "").toLowerCase().replace(/[፡።፣፤፥፦፧፨!?.,;:()"'“”‘’\[\]{}\-_/\\]+/g, " ").replace(/\s+/g, " ").trim();
const tokens = (q) => norm(q).split(" ").filter((w) => w && (w.length > 1 || /[ሀ-፿]/.test(w)) && !STOP.has(w));

// score = how many query words appear in the text (title words count double)
function score(words, title, body) {
  const ti = norm(title), bo = norm(body); let s = 0;
  for (const w of words) { if (ti.includes(w)) s += 2; else if (bo.includes(w)) s += 1; }
  return s;
}
const INTENT = {
  syn: ["synaxarium", "saint", "saints", "ስንክሳር", "ቅዱስ", "ቅዱሳን"], ev: ["event", "events", "program", "upcoming", "ዝግጅት", "ዝግጅቶች", "ፕሮግራም"],
  ann: ["announcement", "announcements", "news", "ማስታወቂያ", "ማስታወቂያዎች", "ዜና"], verse: ["verse", "ጥቅስ"], read: ["reading", "readings", "gospel", "ንባብ", "ንባቦች", "ወንጌል"],
  ser: ["latest", "newest", "recent", "አዲስ", "የቅርብ"],
};
const has = (words, key) => words.some((w) => INTENT[key].some((k) => w === k || (k.length > 3 && w.startsWith(k))));

/** Local answer: returns [{kind, title, sub, body?, href?, act?, id?}] */
export async function localAnswer(q, X) {
  const L = X.lang(), s = S[L], words = tokens(q), out = [];
  if (!words.length) return out;
  const D = X.D(), pub = X.published, pick = X.pick;
  // 1) FAQ
  for (const f of FAQ) { const sc = f.words.reduce((n, k) => n + (norm(q).includes(norm(k)) ? 1 : 0), 0); if (sc) out.push({ kind: "faq", sc: sc + 5, body: f[L] || f.en }); }
  // 2) shortcuts by intent
  const [y, m, d] = X.ethToday();
  if (has(words, "syn")) { try { const r = await X.loadSynax(m, d); if (r) out.push({ kind: "syn", sc: 9, title: s.s1 + " · " + X.MONTHS()[m - 1] + " " + d, body: X.synTitle(r), href: "#/synax" }); } catch (e) {} }
  if (has(words, "read")) { try { const r = await X.loadReading(m, d); if (r && r.gospel) out.push({ kind: "read", sc: 9, title: s.readings, body: r.gospel, href: "#/readings" }); } catch (e) {} }
  if (has(words, "verse")) { const v = X.verse(); if (v) out.push({ kind: "verse", sc: 9, title: s.verse, body: v.text + " — " + v.ref }); }
  if (has(words, "ev")) X.nextEvents().slice(0, 3).forEach((e, i) => out.push({ kind: "event", sc: 8 - i, title: pick(e, "title"), sub: (X.MONTHS()[(e.month | 0) - 1] || "") + " " + (e.day || "") + " · " + pick(e, "meta"), href: "#/events" }));
  if (has(words, "ann")) pub(D.announcements).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 3).forEach((a, i) => out.push({ kind: "ann", sc: 8 - i, title: pick(a, "title"), body: pick(a, "body") }));
  if (has(words, "ser")) X.teachings().slice(0, 3).forEach((x, i) => out.push({ kind: "sermon", sc: 8 - i, id: x.id, title: pick(x, "title"), sub: pick(x, "speaker") }));
  // 3) content search
  const add = (kind, arr, f) => arr.forEach((x) => { const sc = f(x); if (sc) out.push({ kind, sc, ...x2(kind, x, pick) }); });
  add("sermon", X.teachings(), (x) => score(words, x.titleAm + " " + x.titleEn, x.speakerAm + " " + x.speakerEn));
  add("hymn", pub(D.hymns), (x) => score(words, x.titleAm + " " + x.titleEn, x.lyricsAm + " " + x.lyricsEn));
  add("ann", pub(D.announcements), (x) => score(words, x.titleAm + " " + x.titleEn, x.bodyAm + " " + x.bodyEn));
  add("event", pub(D.events), (x) => score(words, x.titleAm + " " + x.titleEn, x.metaAm + " " + x.metaEn));
  // de-duplicate, best first
  const seen = new Set(), res = [];
  out.sort((a, b) => b.sc - a.sc).forEach((r) => { const k = r.kind + "|" + (r.id || r.title || r.body); if (!seen.has(k)) { seen.add(k); res.push(r); } });
  return res.slice(0, 6);
}
function x2(kind, x, pick) {
  if (kind === "sermon") return { id: x.id, title: pick(x, "title"), sub: pick(x, "speaker") };
  if (kind === "hymn") return { id: x.id, title: pick(x, "title") || "—", href: "#/hymn/" + encodeURIComponent(x.id) };
  if (kind === "ann") return { title: pick(x, "title"), body: pick(x, "body") };
  return { title: pick(x, "title"), sub: pick(x, "meta"), href: "#/events" };
}

// ---------------------------------------------------------------- UI
let X = null, log = [], busy = false;
const KIND = (L) => ({ sermon: S[L].sermon, hymn: S[L].hymn, event: S[L].event, ann: S[L].ann });

function card(r, L, esc) {
  const tag = KIND(L)[r.kind] ? `<span class="s" style="font-weight:700;color:var(--ac)">${esc(KIND(L)[r.kind])}</span>` : "";
  if (r.kind === "faq") return `<div class="item">${esc(r.body)}</div>`;
  const inner = `${tag}<b>${esc(r.title || "")}</b>${r.sub ? `<span class="s">${esc(r.sub)}</span>` : ""}${r.body ? `<p style="margin:6px 0 0;white-space:pre-wrap;font-size:.92rem">${esc(String(r.body).slice(0, 400))}</p>` : ""}`;
  if (r.kind === "sermon") return `<button class="item askc" data-act="playSermon" data-id="${esc(r.id)}">${inner}</button>`;
  if (r.href) return `<a class="item askc" href="${esc(r.href)}">${inner}</a>`;
  return `<div class="item">${inner}</div>`;
}
function bubbles(esc) {
  const L = X.lang(), s = S[L];
  const body = log.map((m) => m.me ? `<div class="bme">${esc(m.text)}</div>` :
    `<div class="bbot">${m.ai ? `<div class="item" style="border-color:var(--ac)"><span class="s" style="font-weight:700;color:var(--ac)">${esc(s.ai)}</span><p style="margin:4px 0 0;white-space:pre-wrap">${esc(m.ai)}</p><span class="s">${esc(s.aiNote)}</span></div>` : ""}${m.note ? `<div class="mu" style="font-size:.85rem">${esc(m.note)}</div>` : ""}${(m.cards || []).map((r) => card(r, L, esc)).join("")}${!m.ai && !(m.cards || []).length && !m.pending ? `<div class="item">${esc(s.none)}</div>` : ""}${m.pending ? `<div class="mu">${esc(s.thinking)}</div>` : ""}</div>`).join("");
  return `<div class="bbot"><div class="item">${esc(s.hello)}</div></div>${body}`;
}
export function viewAsk(ctx) {
  X = ctx; const L = X.lang(), s = S[L], esc = X.esc;
  const sugg = L === "am" ? ["የዛሬ ስንክሳር", "የሚመጡ ዝግጅቶች", "የቅርብ ማስታወቂያዎች", "አዳዲስ ስብከቶች"] : ["Today's Synaxarium", "Upcoming events", "Latest announcements", "Newest sermons"];
  return `${X.topBar(s.title, "#/home")}<div class="ask"><div id="askLog" class="asklog">${bubbles(esc)}</div>
  <div class="chips" style="padding:0 20px">${sugg.map((q) => `<button class="chip" data-ask="${esc(q)}">${esc(q)}</button>`).join("")}${log.length ? `<button class="chip" data-ask-clear="1">${esc(s.clear)}</button>` : ""}</div>
  <form id="askForm" class="askform" autocomplete="off"><input id="askIn" class="search" style="margin:0;flex:1;width:auto" type="text" enterkeyhint="send" placeholder="${esc(s.ph)}" maxlength="300"><button class="askgo" type="submit" aria-label="${esc(s.send)}">${esc(s.send)}</button></form></div>`;
}
async function ask(q) {
  q = String(q || "").trim().slice(0, 300); if (!q || busy || !X) return;
  const L = X.lang(), esc = X.esc, el = () => document.getElementById("askLog");
  busy = true; log.push({ me: true, text: q }); const entry = { cards: [], pending: true }; log.push(entry);
  const paint = () => { const e = el(); if (e) { e.innerHTML = bubbles(esc); e.lastElementChild && e.lastElementChild.scrollIntoView({ block: "end" }); } };
  paint();
  try { entry.cards = await localAnswer(q, X); } catch (e) { entry.cards = []; }
  entry.pending = false; paint();
  const top = entry.cards[0], strong = top && (top.kind === "faq" || top.sc >= 8);   // clear answer already: save the daily AI allowance
  if (X.aiOn() && !strong) {
    entry.pending = true; paint();
    try {
      const r = await X.askAI(q, entry.cards.map((c) => [c.title, c.sub, c.body].filter(Boolean).join(" — ")).slice(0, 5));
      if (r && r.answer) entry.ai = r.answer; else if (r && r.limited) entry.note = S[L].limit;
    } catch (e) {}
    entry.pending = false; paint();
  }
  busy = false;
}
export function initAsk() {
  document.addEventListener("submit", (e) => { if (e.target && e.target.id === "askForm") { e.preventDefault(); const i = document.getElementById("askIn"); const v = i.value; i.value = ""; ask(v); } });
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-ask],[data-ask-clear]"); if (!b) return;
    if (b.hasAttribute("data-ask-clear")) { log = []; X && document.getElementById("askLog") && (document.getElementById("askLog").innerHTML = bubbles(X.esc)); b.remove(); return; }
    ask(b.getAttribute("data-ask"));
  });
}
export const askLabel = (L) => S[L].title;
