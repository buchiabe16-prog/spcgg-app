// ግቢ ጉባኤ · SPCGG web app (iPhone / any browser). No build step. Reads the same public Firestore content as the Android app.
import { pushConfigured, pushSupported, pushPrefs, pushEnable, pushUpdate, pushOff } from "./push.js";
import { account as A, onAccount, startAccount, signUp, signIn, google, sdkList, sdkGet, resetPassword, logout, deleteAccount, accountProvider, saveProfile, isFav, toggleFav } from "./account.js";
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
    signIn: "Sign in", signUp: "Create account", email: "Email", password: "Password", fullName: "Full name", forgot: "Forgot password?", google: "Continue with Google", or: "or",
    noAcct: "No account? Create one", haveAcct: "Have an account? Sign in", guest: "Guest", signInHint: "Sign in to save favorites and your profile",
    errCred: "Wrong email or password", errExists: "This email already has an account", errWeak: "Password must be at least 6 characters", errNet: "No internet connection",
    errGeneric: "Something went wrong. Try again", errEmail: "Enter a valid email", errName: "Enter your name", errPopup: "Google sign-in could not open here. Use email and password instead.",
    notCfg: "Sign-in is not available right now.", resetSent: "Password reset email sent", setupT: "About you", status: "Status", dept: "Department", yearLbl: "Year of study", save: "Save",
    st_student: "Student", st_graduate: "Graduate", dep_medicine: "Medicine", dep_nursing: "Nursing", yr_premed: "Premed", yr_pc1: "PC1", yr_pc2: "PC2", yr_c1: "C1", yr_c2: "C2", yr_intern: "Intern",
    yr_y1: "Year 1", yr_y2: "Year 2", yr_y3: "Year 3", yr_y4: "Year 4", genderLbl: "Gender", g_male: "Male", g_female: "Female", edit: "Edit profile", out: "Sign out",
    favs: "Favorites", noFavs: "No favorites yet. Tap the heart on a sermon or hymn.", favSign: "Sign in to save favorites.", cancel: "Cancel",
    myNotes: "My notes", notesTitle: "My notes", notePrivate: "Private. Saved on this phone only. Nobody else can see it.", noteHint: "What spoke to you? What will you apply this week?",
    noteWrite: "Write", noteOpen: "Open", noteTime: "+ Time", noteShare: "Share", noteDel: "Delete", noteDone: "Done", noteDelQ: "Delete this note?",
    noNotes: "No notes yet. While you listen to a sermon, open the player and write in “My notes”.", notesIntro: "Your private notes. They stay on this phone only.",
    hello: "Welcome", hello_m: "Welcome, brother", hello_f: "Welcome, sister", account: "Account", sermon: "Sermon", hymn: "Hymn",
    offline: "You are offline. Showing saved content.",
    pushT: "Notifications", pushAsk: "Get announcements on this phone", pushTurn: "Turn on", pushNews: "Announcements", pushEv: "Event reminders", on: "On", pushOff: "Turn off notifications",
    pushDenied: "Notifications are blocked for this app. Allow them in your phone's Settings, then try again.", pushIos: "To get notifications on iPhone, first add this app to your Home Screen (Share ▸ Add to Home Screen) and open it from there. Needs iOS 16.4 or newer.",
    hSongs: "Songs", hArtists: "Artists", hAlbums: "Albums", hLists: "Playlists", cat_wereb: "Wereb", cat_english: "English",
    plNew: "New playlist", plName: "Playlist name", plAdd: "Add to playlist", plAddShort: "Playlist", plEmpty: "No playlists yet. Tap New playlist to make one.", plPlay: "Play all", plShuffle: "Shuffle",
    plRename: "Rename", plDelete: "Delete playlist", plDelQ: "Delete this playlist?", plRem: "Remove", plCount: "hymns", plNoHymns: "This playlist is empty. Tap ＋ on any hymn to add it.",
    noArtists: "No artists yet. The admin adds an artist to each hymn.", noAlbums: "No albums yet. The admin adds an album to each hymn.", prevT: "Previous", nextT: "Next", queueOf: "of",
    synaxarium: "Synaxarium", synaxPick: "Pick a date", noSynax: "No reading has been added for this day yet.", synaxToday: "Today's saints",
    delAcct: "Delete my account", delWarn: "This permanently deletes your account, your profile and your favorites. Notes saved on this phone are removed too. This cannot be undone.", delPw: "Enter your password to confirm", delGo: "Delete permanently", delDone: "Your account was deleted",
    pushNo: "This browser does not support notifications.", pushOk: "Notifications are on", pushFail: "Could not turn on notifications. Try again.",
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
    signIn: "ግባ", signUp: "መለያ ክፈት", email: "ኢሜይል", password: "የይለፍ ቃል", fullName: "ሙሉ ስም", forgot: "የይለፍ ቃል ረስተዋል?", google: "በጎግል ቀጥል", or: "ወይም",
    noAcct: "መለያ የለዎትም? ይመዝገቡ", haveAcct: "መለያ አለዎት? ይግቡ", guest: "እንግዳ", signInHint: "ተወዳጆችን እና መገለጫዎን ለማስቀመጥ ይግቡ",
    errCred: "ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም", errExists: "ይህ ኢሜይል አስቀድሞ ተመዝግቧል", errWeak: "የይለፍ ቃል ቢያንስ 6 ቁምፊ መሆን አለበት", errNet: "የኢንተርኔት ግንኙነት የለም",
    errGeneric: "የሆነ ችግር ተፈጥሯል። እንደገና ይሞክሩ", errEmail: "ትክክለኛ ኢሜይል ያስገቡ", errName: "ስምዎን ያስገቡ", errPopup: "ጎግል መግቢያ እዚህ መክፈት አልቻለም። በኢሜይል እና በይለፍ ቃል ይግቡ።",
    notCfg: "መግባት አሁን አይሠራም።", resetSent: "የይለፍ ቃል ማስተካከያ ወደ ኢሜይልዎ ተልኳል", setupT: "ስለ እርስዎ", status: "ሁኔታ", dept: "ትምህርት ክፍል", yearLbl: "የትምህርት ዓመት", save: "አስቀምጥ",
    st_student: "ተማሪ", st_graduate: "ምሩቅ", dep_medicine: "ሕክምና", dep_nursing: "ነርሲንግ", yr_premed: "ፕሪሜድ", yr_pc1: "PC1", yr_pc2: "PC2", yr_c1: "C1", yr_c2: "C2", yr_intern: "ኢንተርን",
    yr_y1: "ዓመት 1", yr_y2: "ዓመት 2", yr_y3: "ዓመት 3", yr_y4: "ዓመት 4", genderLbl: "ፆታ", g_male: "ወንድ", g_female: "ሴት", edit: "መገለጫ አርትዕ", out: "ውጣ",
    favs: "የተወደዱ", noFavs: "ገና ምንም ተወዳጅ የለም። በስብከት ወይም በመዝሙር ላይ ያለውን ልብ ይንኩ።", favSign: "ተወዳጆችን ለማስቀመጥ ይግቡ።", cancel: "ይቅር",
    myNotes: "የእኔ ማስታወሻ", notesTitle: "የእኔ ማስታወሻዎች", notePrivate: "የግል ነው። በዚህ ስልክ ላይ ብቻ ይቀመጣል፤ ማንም አያየውም።",
    noteHint: "ከስብከቱ ያገኙትን፣ የተሰማዎትን እና ለመተግበር ያሰቡትን ይጻፉ…", noteHint_m: "ከስብከቱ ያገኘኸውን፣ የተሰማህን እና ለመተግበር ያሰብከውን ጻፍ…", noteHint_f: "ከስብከቱ ያገኘሽውን፣ የተሰማሽን እና ለመተግበር ያሰብሽውን ጻፊ…",
    noteWrite: "ይጻፉ", noteWrite_m: "ጻፍ", noteWrite_f: "ጻፊ", noteOpen: "ይመልከቱ", noteOpen_m: "ተመልከት", noteOpen_f: "ተመልከቺ",
    noteTime: "+ ሰዓት", noteShare: "ያጋሩ", noteShare_m: "አጋራ", noteShare_f: "አጋሪ", noteDel: "ሰርዝ", noteDone: "ዝጉ", noteDone_m: "ዝጋ", noteDone_f: "ዝጊ", noteDelQ: "ማስታወሻውን ልሰረዝ?",
    noNotes: "ገና ማስታወሻ የለም። ስብከት ሲሰሙ ከማጫወቻው ውስጥ «የእኔ ማስታወሻ» ላይ ይጻፉ።", noNotes_m: "ገና ማስታወሻ የለም። ስብከት ስትሰማ ከማጫወቻው ውስጥ «የእኔ ማስታወሻ» ላይ ጻፍ።", noNotes_f: "ገና ማስታወሻ የለም። ስብከት ስትሰሚ ከማጫወቻው ውስጥ «የእኔ ማስታወሻ» ላይ ጻፊ።",
    notesIntro: "የግል ማስታወሻዎችዎ በዚህ ስልክ ላይ ብቻ ይቀመጣሉ።", notesIntro_m: "የግል ማስታወሻዎችህ በዚህ ስልክ ላይ ብቻ ይቀመጣሉ።", notesIntro_f: "የግል ማስታወሻዎችሽ በዚህ ስልክ ላይ ብቻ ይቀመጣሉ።",
    hello: "ሰላም", hello_m: "ሰላም ወንድሜ", hello_f: "ሰላም እህቴ", account: "መለያ", sermon: "ስብከት", hymn: "መዝሙር",
    offline: "ከመስመር ውጭ ነዎት። የተቀመጠ ይዘት ይታያል።",
    pushT: "ማሳወቂያዎች", pushAsk: "ማስታወቂያዎችን በዚህ ስልክ ላይ ተቀበል", pushTurn: "አብራ", pushNews: "ማስታወቂያዎች", pushEv: "የዝግጅት ማስታወሻዎች", on: "አብራ", pushOff: "ማሳወቂያዎችን አጥፋ",
    pushDenied: "ለዚህ መተግበሪያ ማሳወቂያ ታግዷል። በስልክዎ ቅንብሮች ውስጥ ፈቅደው እንደገና ይሞክሩ።", pushIos: "በአይፎን ማሳወቂያ ለመቀበል መጀመሪያ ይህን መተግበሪያ ወደ መነሻ ገጽ ያክሉት (Share ▸ Add to Home Screen) እና ከዚያ ይክፈቱት። iOS 16.4 እና ከዚያ በላይ ያስፈልጋል።",
    hSongs: "መዝሙሮች", hArtists: "ዘማሪዎች", hAlbums: "አልበሞች", hLists: "ዝርዝሮች", cat_wereb: "ወረብ", cat_english: "እንግሊዝኛ",
    plNew: "አዲስ ዝርዝር", plName: "የዝርዝሩ ስም", plAdd: "ወደ ዝርዝር ጨምር", plAddShort: "ዝርዝር", plEmpty: "ገና ዝርዝር የለም። «አዲስ ዝርዝር» ን ይንኩ።", plPlay: "ሁሉንም አጫውት", plShuffle: "በዘፈቀደ",
    plRename: "ስም ቀይር", plDelete: "ዝርዝሩን ሰርዝ", plDelQ: "ይህ ዝርዝር ይሰረዝ?", plRem: "አስወግድ", plCount: "መዝሙሮች", plNoHymns: "ይህ ዝርዝር ባዶ ነው። በማንኛውም መዝሙር ላይ ＋ ን ይንኩ።",
    noArtists: "ገና ዘማሪ የለም። አስተዳዳሪው ለእያንዳንዱ መዝሙር ዘማሪ ይጨምራል።", noAlbums: "ገና አልበም የለም። አስተዳዳሪው ለእያንዳንዱ መዝሙር አልበም ይጨምራል።", prevT: "ቀዳሚ", nextT: "ቀጣይ", queueOf: "ከ",
    synaxarium: "ስንክሳር", synaxPick: "ቀን ምረጥ", noSynax: "ለዚህ ቀን ንባብ ገና አልተጨመረም።", synaxToday: "የዛሬ ስንክሳር",
    delAcct: "መለያዬን ሰርዝ", delWarn: "ይህ መለያዎን፣ መገለጫዎን እና የተወደዱትን በቋሚነት ይሰርዛል። በዚህ ስልክ ላይ የተቀመጡ ማስታወሻዎችም ይሰረዛሉ። ይህ ተመልሶ አይመለስም።", delPw: "ለማረጋገጥ የይለፍ ቃልዎን ያስገቡ", delGo: "በቋሚነት ሰርዝ", delDone: "መለያዎ ተሰርዟል",
    pushNo: "ይህ አሳሽ ማሳወቂያን አይደግፍም።", pushOk: "ማሳወቂያ በርቷል", pushFail: "ማሳወቂያን ማብራት አልተቻለም። እንደገና ይሞክሩ።",
  },
};
let lang = store.get("lang", "am"); if (lang !== "am" && lang !== "en") lang = "am";
let theme = store.get("theme", "auto");
let scale = store.get("scale", 1);
const t = (k) => T[lang][k] ?? T.en[k] ?? k;
const gender = () => (A.profile && A.profile.gender) || "";
const tg = (k) => { const g = gender(); const s = g === "male" ? "_m" : g === "female" ? "_f" : ""; return (s && T[lang][k + s]) || t(k); };   // wording by the member's gender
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
async function fsListRest(col) {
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
let restBlocked = false;   // set when the plain web address is refused (e.g. an Enterprise-edition database): then everything goes through the SDK
async function fsList(col) {
  if (!restBlocked) { try { return await fsListRest(col); } catch (e) { if (/ 40[13]$/.test(e.message)) restBlocked = true; } }
  return sdkList(col);
}
async function fsGetRest(path) {
  const r = await fetch(`${fsBase()}/${path}?key=${C.apiKey}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("get " + path + " " + r.status);
  const d = await r.json();
  return { id: d.name.split("/").pop(), ...fobj(d.fields || {}) };
}

async function fsGet(path) {
  if (!restBlocked) { try { return await fsGetRest(path); } catch (e) { if (/ 40[13]$/.test(e.message)) restBlocked = true; } }
  return sdkGet(path);
}

const D = { teachings: [], announcements: [], events: [], hymns: [], config: {} };
let dataReady = false, offline = false;
for (const k of ["teachings", "announcements", "events", "hymns"]) D[k] = store.get("c_" + k, []);
D.config = store.get("c_config", {});
const published = (a) => a.filter((x) => x.published !== "no");

async function refreshData() {
  if (!configured) return;
  const cols = ["teachings", "announcements", "events", "hymns", "config"];
  const res = await Promise.allSettled(cols.map(fsList));      // each collection on its own: one failing does not hide the others
  let ok = 0;
  res.forEach((r, i) => {
    const c = cols[i];
    if (r.status !== "fulfilled") { console.warn("SPCGG: could not read", c, r.reason && r.reason.message); return; }
    ok++;
    if (c === "config") { D.config = Object.fromEntries(r.value.map((d) => [d.id, d])); store.set("c_config", D.config); }
    else { D[c] = r.value; store.set("c_" + c, r.value); }
  });
  offline = ok === 0;                                          // the banner shows only when nothing at all could be read
  clearTimeout(refreshData.t); if (offline) refreshData.t = setTimeout(refreshData, 15000);
  dataReady = true;
  if (["home", "sermons", "hymns", "events", "more", ""].includes(routeName())) render(true);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && offline) refreshData(); });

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
const PREV = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zM20 6v12L9.5 12z"/></svg>`;
const NEXT = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6h2v12h-2zM4 6l10.5 6L4 18z"/></svg>`;
const PAUSE = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4h4v16H7zM13 4h4v16h-4z"/></svg>`;

// ------------------------------------------------------------------ Bible
const B = { books: [], data: {}, loading: {}, full: {}, part: { am: {}, en: {} }, ploading: {} };
async function loadBooks() {
  if (B.books.length) return;
  try { B.books = await (await fetch("data/bible_books.json")).json(); } catch (e) {}
}
// One small file per book (fast), with the whole-Bible file as the fallback and for search.
const bk = (lg, b) => (B.full[lg] ? B.data[lg][b] : B.part[lg] && B.part[lg][b]) || (B.data[lg] && B.data[lg][b]) || null;
async function loadBook(lg, b) {
  await loadBooks();
  if (bk(lg, b)) return;
  const k = lg + b;
  if (!B.ploading[k]) {
    B.ploading[k] = fetch(`data/${lg}/${b}.json`).then((r) => { if (!r.ok) throw new Error("part"); return r.json(); }).then((j) => { B.part[lg][b] = j; })
      .catch(() => loadBible(lg)).finally(() => { delete B.ploading[k]; });
  }
  await B.ploading[k];
}
async function loadBible(lg) {
  await loadBooks();
  if (B.full[lg]) return;
  if (!B.loading[lg]) {
    B.loading[lg] = fetch(`data/bible_${lg}.json`).then((r) => { if (!r.ok) throw new Error("bible"); return r.json(); }).then((j) => { B.data[lg] = j; B.full[lg] = true; }).finally(() => { delete B.loading[lg]; });
  }
  await B.loading[lg];
}
const bookName = (b) => (lang === "am" ? B.books[b].am : B.books[b].en);
const effLang = (b) => (lang === "am" && B.books[b] && !B.books[b].hasAm ? "en" : lang);
const chapNum = (c) => c.n;
const verseLabel = (c, i) => (c.k && c.k[i]) || String((c.s || 1) + i);
function indexOfChapter(b, lg, kjv) {
  const chs = bk(lg, b).ch, isPs = B.books[b].en === "Psalms";
  const i = chs.findIndex((c) => (isPs ? (c.h ?? c.n) : c.n) === kjv);
  return i >= 0 ? i : 0;
}
function mapChapter(b, idx, from, to) {
  if (from === to) return idx;
  const src = bk(from, b)?.ch, dst = bk(to, b)?.ch;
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
// ----- hymn queue (next / previous) and playlists (saved on this phone only)
const hasAudio = (h) => !!linkSafe(h.audioUrl) || (h.audioChunks | 0) > 0;
const hArtist = (h) => String(h.artist || pick(h, "artist") || "").trim();
const hAlbum = (h) => String(h.album || pick(h, "album") || "").trim();
const hymnItem = (h) => ({ id: "h_" + h.id + "_" + (h.audioRev | 0), hid: h.id, title: hymnTitle(h), sub: [hArtist(h), hAlbum(h)].filter(Boolean).join(" · ") || t("cat_" + (h.category || "other")), url: linkSafe(h.audioUrl), key: h.id, chunks: h.audioChunks | 0 });
function startQueue(ids, startId, shuffle) {
  let q = ids.filter((i) => { const h = D.hymns.find((x) => x.id === i); return h && hasAudio(h); });
  if (!q.length) { toast(t("noAudio")); return; }
  if (shuffle) { q = q.slice(); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } }
  P.queue = q; P.qi = startId && q.includes(startId) ? q.indexOf(startId) : 0;
  playItem(hymnItem(D.hymns.find((x) => x.id === q[P.qi])));
}
function skip(d) {
  if (!P.queue || P.queue.length < 2) return;
  if (d < 0 && au.currentTime > 3) { au.currentTime = 0; return; }       // like a music app: first press restarts the song
  let i = P.qi + d; if (i < 0) i = 0; if (i >= P.queue.length) i = 0;
  if (i === P.qi) { au.currentTime = 0; au.play().catch(() => {}); return; }
  const h = D.hymns.find((x) => x.id === P.queue[i]); if (!h) return;
  P.qi = i; playItem(hymnItem(h)); if (routeName() === "player") render(true);
}
const plAll = () => { const l = store.get("playlists", []); return Array.isArray(l) ? l : []; };
const plSave = (l) => store.set("playlists", l);
function plSheet() {
  const hid = viewCtx.plSheet; if (!hid) return "";
  const pls = plAll();
  return `<div class="sheetbg" data-act="plClose"></div><div class="sheet"><b class="serif">${esc(t("plAdd"))}</b>
  <div class="shl">${pls.map((p) => `<button class="shr" data-act="plToggle" data-v="${esc(p.id)}" data-id="${esc(hid)}"><span class="shk">${p.ids.includes(hid) ? "✓" : "＋"}</span><span style="flex:1;text-align:left">${esc(p.name)}</span><small>${p.ids.length}</small></button>`).join("") || `<div class="mu" style="padding:6px 0">${esc(t("plEmpty"))}</div>`}</div>
  <div class="shb"><button class="pill" data-act="plNew" data-id="${esc(hid)}">＋ ${esc(t("plNew"))}</button><button class="pill" data-act="plClose">${esc(t("dismiss"))}</button></div></div>`;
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
    const qq = P.queue && P.queue.length > 1;
    navigator.mediaSession.setActionHandler("previoustrack", qq ? () => skip(-1) : null);
    navigator.mediaSession.setActionHandler("nexttrack", qq ? () => skip(1) : null);
    navigator.mediaSession.setActionHandler("seekto", (d) => { if (d.seekTime != null) au.currentTime = d.seekTime; });
  } catch (e) {}
}
au.addEventListener("play", () => { updateMini(); updatePlayerUi(); });
au.addEventListener("pause", () => { updateMini(); updatePlayerUi(); });
au.addEventListener("ended", () => { updateMini(); updatePlayerUi(); if (P.queue && P.qi < P.queue.length - 1) skip(1); });   // plays the next hymn in the list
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

// ------------------------------------------------------------------ private notes (this phone only)
const notesAll = () => store.get("notes", {});
const getNote = (id) => notesAll()[id] || { x: "" };
function saveNote(id, title, text) {
  const all = notesAll();
  if (!text.trim()) delete all[id]; else if (!all[id] || all[id].x !== text) all[id] = { t: title, x: text, d: Date.now() };
  store.set("notes", all);
}
let noteTimer;
const noteLater = (id, title, text) => { clearTimeout(noteTimer); noteTimer = setTimeout(() => saveNote(id, title, text), 700); };
addEventListener("pagehide", () => { const ta = document.querySelector("#nt"); if (ta && P.item) saveNote(P.item.id, P.item.title, ta.value); });
const heart = (type, id) => `<button class="heart ${isFav(type, id) ? "on" : ""}" data-act="fav" data-type="${type}" data-id="${esc(id)}" aria-label="Favorite">${isFav(type, id) ? "♥" : "♡"}</button>`;
const firstName = () => ((A.profile && A.profile.name) || (A.user && A.user.displayName) || "").trim().split(/\s+/)[0];
const YEARS = { medicine: ["premed", "pc1", "pc2", "c1", "c2", "intern"], nursing: ["y1", "y2", "y3", "y4"] };
const profileComplete = (p) => !!p && !!(p.name || "").trim() && (p.status === "graduate" || (p.status === "student" && !!p.department && (YEARS[p.department] || []).includes(p.year)));
const profileSummary = (p) => !p ? "" : [p.status && t("st_" + p.status), p.status === "student" && p.department && t("dep_" + p.department), p.status === "student" && p.year && t("yr_" + p.year)].filter(Boolean).join(" · ");
// Avatars drawn to match the Android app (gold disc, dark figure).
const AVS = {
  female: `<path d="M-29 32V-12C-29-28-17-35 0-35S29-28 29-12V32Z"/><path d="M-40 38C-34 30-20 27 0 27S34 30 40 38L50 50H-50Z"/><path d="M-16-9Q0-14 16-9C16 0 10 6 8 12V25H-8V12C-10 6-16 0-16-9Z" fill="var(--gold)"/><path d="M-28 29.5Q0 35 28 29.5" fill="none" stroke="var(--gold)" stroke-width="1.4" stroke-linecap="round"/>`,
  male: `<path d="M-16.5-9.5C-16.5-25-9-32.7 .5-32.7S17.3-25 17.3-9.5Q.4-26-16.5-9.5Z"/><path d="M-40 36C-34 27-22 20.7-9.3 20.7H9.3C22 20.7 34 27 40 36L50 50H-50Z"/><rect x="-9.3" y="20.7" width="18.6" height="4.5" fill="var(--gold)"/>`,
};
const avatar = () => AVS[gender()] ? `<svg viewBox="-50 -50 100 100" fill="currentColor" aria-hidden="true" style="width:100%;height:100%;border-radius:50%;overflow:hidden">${AVS[gender()]}</svg>` : svg(I.more, 'style="width:34px;height:34px"');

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

const langSwitch = () => `<span class="seg lsw" role="group" aria-label="Language"><button class="${lang === "am" ? "on" : ""}" data-act="lang" data-v="am" aria-label="አማርኛ">አማ</button><button class="${lang === "en" ? "on" : ""}" data-act="lang" data-v="en" aria-label="English">EN</button></span>`;
function viewHome() {
  const v = verseOfDay();
  const anns = published(D.announcements).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 3);
  const [y, m, d] = ethToday();
  const evs = nextEvents().slice(0, 3);
  const banner = isIOS && !standalone() && !store.get("hideBanner", false) ? `<div class="banner"><span>${esc(t("installBanner"))}</span><button data-act="hideBanner">${esc(t("dismiss"))}</button></div>` : "";
  setTimeout(async () => { const sy = await loadSynax(m, d); const se = $("#todaySyn"); if (se && sy) { se.style.display = ""; const tx = synText(sy); se.innerHTML = `<div class="k">${esc(t("synaxToday"))} · ${MONTHS[lang][m - 1]} ${d}</div><div class="v serif">${esc(synTitle(sy))}</div>${tx ? `<div class="r" style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(tx)}</div>` : ""}<a href="#/synax">${esc(t("synaxarium"))} ›</a>`; } }, 0);
  setTimeout(async () => { const r = await loadReading(m, d); const el = $("#todayGospel"); if (el) el.innerHTML = r && r.gospel ? `<div class="k">${esc(t("readToday"))} · ${MONTHS[lang][m - 1]} ${d}</div><div class="v serif">${esc(r.gospel)}</div><a href="#/readings">${esc(t("allReadings"))}</a>` : `<div class="k">${esc(t("readings").toUpperCase())} · ${MONTHS[lang][m - 1]} ${d}</div><a href="#/readings">${esc(t("openReadings"))}</a>`; }, 0);
  return `
  <div class="head"><img src="icons/icon-192.png" alt=""><div>${A.user && firstName() ? `<small style="color:var(--ac);font-weight:700">${esc(tg("hello"))} ${esc(firstName())}</small>` : ""}<small>${esc(t("under"))}</small><b class="serif">${esc(t("name"))}</b></div>${langSwitch()}</div><div class="flag"></div>
  ${configured ? "" : `<div class="note">${esc(t("setup"))}</div>`}
  ${offline ? `<div class="note" style="background:rgba(233,182,58,.12);border-color:rgba(233,182,58,.5)">${esc(t("offline"))}</div>` : ""}
  ${banner}
  ${v ? `<div class="hero"><div class="k">${esc(t("verse"))}</div><div class="v serif">${esc(v.text)}</div><div class="r">${esc(v.ref)}</div></div>` : ""}
  <div class="hero" id="todayGospel"><div class="k">${esc(t("readToday"))}</div><div class="r">${esc(t("loading"))}</div></div>
  <div class="hero" id="todaySyn" style="display:none"></div>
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
  return `<div class="item row"><button class="row" data-act="playSermon" data-id="${esc(x.id)}" style="flex:1;min-width:0"><span class="play">${PLAY}</span><span style="flex:1;min-width:0"><b>${esc(pick(x, "title"))}</b><span class="s">${esc(pick(x, "speaker"))}${x.duration ? " · " + esc(x.duration) : ""}</span></span></button>${heart("sermon", x.id)}</div>`;
}
function viewSermons() {
  const q = (viewCtx.q || "").toLowerCase();
  const list = teachingsSorted().filter((x) => !q || (x.titleAm + " " + x.titleEn + " " + x.speakerAm + " " + x.speakerEn).toLowerCase().includes(q));
  return `<h1 class="title">${esc(t("sermons"))}</h1><input class="search" id="q" type="search" placeholder="${esc(t("search"))}" value="${esc(viewCtx.q || "")}" autocomplete="off"><div class="list" id="results">${list.map(sermonRow).join("") || `<div class="empty">${esc(t("sermonNone"))}</div>`}</div>`;
}
const CATS = ["fasting", "feasts", "praise", "mary", "saints", "wereb", "english", "other"];
const hPub = () => published(D.hymns).sort((a, b) => (b.ts || 0) - (a.ts || 0));
const hSearchText = (h) => (h.titleAm + " " + h.titleEn + " " + h.lyricsAm + " " + h.lyricsEn + " " + hArtist(h) + " " + hAlbum(h)).toLowerCase();
function hGroups(kind) {
  const m = new Map();
  hPub().forEach((h) => { const k = kind === "a" ? hArtist(h) : hAlbum(h); if (!k) return; const g = m.get(k) || { name: k, n: 0, sub: "" }; g.n++; if (kind === "b" && !g.sub) g.sub = hArtist(h); m.set(k, g); });
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
}
function viewHymns() {
  const mode = viewCtx.hmode || "songs";
  const seg = `<span class="seg hseg">${[["songs", "hSongs"], ["a", "hArtists"], ["b", "hAlbums"], ["p", "hLists"]].map(([k, s]) => `<button class="${mode === k ? "on" : ""}" data-act="hmode" data-v="${k}">${esc(t(s))}</button>`).join("")}</span>`;
  const head = `<h1 class="title">${esc(t("hymns"))}</h1>${seg}`;
  if (mode === "a" || mode === "b") {
    const g = hGroups(mode);
    return head + `<div class="list">${g.map((x) => `<a class="item row" href="#/hymns/${mode}/${encodeURIComponent(x.name)}" style="text-decoration:none;color:inherit"><span style="flex:1;min-width:0"><b>${esc(x.name)}</b>${x.sub ? `<span class="s">${esc(x.sub)}</span>` : ""}</span><span class="mu">${x.n} ›</span></a>`).join("") || `<div class="empty">${esc(t(mode === "a" ? "noArtists" : "noAlbums"))}</div>`}</div>`;
  }
  if (mode === "p") {
    const L = plAll();
    return head + `<p class="pad" style="margin:0 0 8px"><button class="pill" data-act="plNew">＋ ${esc(t("plNew"))}</button></p><div class="list">${L.map((p) => `<a class="item row" href="#/hymns/p/${esc(p.id)}" style="text-decoration:none;color:inherit"><span style="flex:1;min-width:0"><b>${esc(p.name)}</b></span><span class="mu">${p.ids.length} ›</span></a>`).join("") || `<div class="empty">${esc(t("plEmpty"))}</div>`}</div>`;
  }
  const q = (viewCtx.q || "").toLowerCase(), cat = viewCtx.cat || "";
  const list = hPub().filter((h) => (!cat || (h.category || "other") === cat) && (!q || hSearchText(h).includes(q)));
  viewCtx.hq = list.map((h) => h.id);
  return head + `
  <div class="chips"><button class="chip ${cat ? "" : "on"}" data-act="cat" data-v="">${esc(t("cat_all"))}</button>${CATS.map((c) => `<button class="chip ${cat === c ? "on" : ""}" data-act="cat" data-v="${c}">${esc(t("cat_" + c))}</button>`).join("")}</div>
  <input class="search" id="q" type="search" placeholder="${esc(t("search"))}" value="${esc(viewCtx.q || "")}" autocomplete="off">
  <div class="list" id="results">${list.map((h) => hymnRow(h)).join("") || `<div class="empty">${esc(t("hymnNone"))}</div>`}</div>${plSheet()}`;
}
function viewHymnGroup(kind, key) {
  viewCtx.hmode = kind;
  let list = [], title = key, tools = "";
  if (kind === "p") {
    const pl = plAll().find((p) => p.id === key);
    if (!pl) return topBar(t("hymns"), "#/hymns") + `<div class="empty">${esc(t("noContent"))}</div>`;
    title = pl.name; list = pl.ids.map((i) => D.hymns.find((h) => h.id === i)).filter(Boolean);
    tools = `<button class="pill" data-act="plRename" data-v="${esc(pl.id)}">${esc(t("plRename"))}</button><button class="pill" data-act="plDelete" data-v="${esc(pl.id)}">${esc(t("plDelete"))}</button>`;
  } else list = hPub().filter((h) => (kind === "a" ? hArtist(h) : hAlbum(h)) === key);
  viewCtx.hq = list.map((h) => h.id);
  const ok = list.some(hasAudio);
  return topBar(title, "#/hymns") + `<div class="pad"><p class="mu" style="margin:0 0 10px">${list.length} ${esc(t("plCount"))}</p>
  <p class="gtools">${ok ? `<button class="pill on" data-act="playList">▶ ${esc(t("plPlay"))}</button><button class="pill" data-act="playList" data-v="shuffle">${esc(t("plShuffle"))}</button>` : ""}${tools}</p></div>
  <div class="list">${list.map((h) => hymnRow(h, kind === "p" ? { rm: key } : {})).join("") || `<div class="empty">${esc(kind === "p" ? t("plNoHymns") : t("hymnNone"))}</div>`}</div>${plSheet()}`;
}
const hymnTitle = (h) => pick(h, "title") || "—";
function hymnRow(h, opt = {}) {
  const sub = [t("cat_" + (h.category || "other")), hArtist(h)].filter(Boolean).join(" · ");
  const side = opt && opt.rm ? `<button class="heart" data-act="plRemove" data-v="${esc(opt.rm)}" data-id="${esc(h.id)}" aria-label="${esc(t("plRem"))}">✕</button>` : `<button class="heart" data-act="plAdd" data-id="${esc(h.id)}" aria-label="${esc(t("plAdd"))}">＋</button>`;
  return `<div class="item row"><a href="#/hymn/${esc(h.id)}" style="text-decoration:none;color:inherit;display:block;flex:1;min-width:0"><b>${esc(hymnTitle(h))}</b><span class="s">${esc(sub)}</span></a>${side}${heart("hymn", h.id)}</div>`;
}
function viewHymn(id) {
  const h = D.hymns.find((x) => x.id === id);
  if (!h) return topBar(t("hymns"), "#/hymns") + `<div class="empty">${esc(t("noContent"))}</div>`;
  const lyr = (lang === "en" ? h.lyricsEn || h.lyricsAm : h.lyricsAm || h.lyricsEn) || "";
  const canPlay = hasAudio(h), ar = hArtist(h), al = hAlbum(h);
  const meta = ar || al ? `<div class="mu" style="margin:0 0 10px">${ar ? `<a href="#/hymns/a/${encodeURIComponent(ar)}">${esc(ar)}</a>` : ""}${ar && al ? " · " : ""}${al ? `<a href="#/hymns/b/${encodeURIComponent(al)}">${esc(al)}</a>` : ""}</div>` : "";
  return topBar(hymnTitle(h), "#/hymns") + `<div class="pad"><div class="row" style="justify-content:space-between;margin:4px 0 12px"><span class="mu" style="font-weight:700">${esc(t("cat_" + (h.category || "other")))}</span>
  <span style="display:flex;gap:8px;align-items:center"><button class="pill" data-act="plAdd" data-id="${esc(h.id)}">＋ ${esc(t("plAddShort"))}</button>${heart("hymn", h.id)}${canPlay ? `<button class="play" style="width:48px;height:48px" data-act="playHymn" data-id="${esc(h.id)}" aria-label="Play">${PLAY}</button>` : ""}</span></div>${meta}
  ${lyr ? `<div class="serif" style="white-space:pre-wrap;font-size:1.1rem;line-height:1.75">${esc(lyr)}</div><p><button class="pill" data-act="shareHymn" data-id="${esc(h.id)}">${esc(t("share"))}</button></p>` : `<div class="mu">${esc(t("noLyrics"))}</div>`}</div>${plSheet()}`;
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

// ------------------------------------------------------------------ synaxarium (Firestore synaxarium/{month}_{day})
const synCache = {};
async function loadSynax(m, d) {
  const key = `${m}_${d}`;
  if (key in synCache) return synCache[key];
  const saved = store.get("s_" + key, undefined);
  try {
    const doc = configured ? await fsGet("synaxarium/" + key) : null;
    const ok = doc && ["title_en", "title_am", "text_en", "text_am"].some((k) => doc[k]);
    synCache[key] = ok ? doc : null;
    store.set("s_" + key, synCache[key]);
  } catch (e) { synCache[key] = saved === undefined ? null : saved; }
  return synCache[key];
}
const synTitle = (r) => (lang === "am" ? r.title_am || r.title_en : r.title_en || r.title_am) || "";
const synText = (r) => (lang === "am" ? r.text_am || r.text_en : r.text_en || r.text_am) || "";
function viewSynax(m, d) {
  const [, tm, td] = ethToday();
  m = m || tm; d = d || td;
  const isToday = m === tm && d === td;
  viewCtx.syn = { m, d };
  setTimeout(async () => {
    const r = await loadSynax(m, d); const el = $("#synBody"); if (!el) return;
    if (!r) { el.innerHTML = `<div class="empty">${esc(t("noSynax"))}</div>`; return; }
    el.innerHTML = `<div class="pad"><div class="row" style="align-items:flex-start;gap:8px"><h2 class="serif" style="flex:1;margin:0;font-size:1.35rem;line-height:1.3">${esc(synTitle(r))}</h2>${heart("synaxarium", m + "_" + d)}</div>
      <div class="serif" style="white-space:pre-wrap;line-height:1.75;font-size:1.05rem;margin-top:14px">${esc(synText(r))}</div><p><button class="pill" data-act="synShare">${esc(t("share"))}</button></p></div>`;
  }, 0);
  const pm = viewCtx.synPm || m, len = pm === 13 ? 6 : 30;
  const picker = viewCtx.synPick ? `<div class="chips" style="flex-wrap:wrap;overflow:visible">${MONTHS[lang].map((n, i) => `<button class="chip ${pm === i + 1 ? "on" : ""}" data-act="synMonth" data-v="${i + 1}">${esc(n)}</button>`).join("")}</div>
    <div class="days">${Array.from({ length: len }, (_, i) => `<button class="${pm === m && i + 1 === d ? "on" : ""}" data-act="synDay" data-m="${pm}" data-d="${i + 1}">${i + 1}</button>`).join("")}</div>` : "";
  return topBar(t("synaxarium"), "#/home") + `<div class="datebar"><button data-act="synPrev" aria-label="Previous day">‹</button><div data-act="synPick" style="flex:1;cursor:pointer"><b class="serif">${MONTHS[lang][m - 1]} ${d}</b>${isToday ? `<small>${esc(t("today"))}</small>` : ""}<small>${esc(t("synaxPick"))} ▾</small></div><button data-act="synNext" aria-label="Next day">›</button></div>
  ${picker}${isToday ? "" : `<p class="pad"><button class="pill" data-act="synToday">${esc(t("backToday"))}</button></p>`}<div id="synBody"><div class="empty">${esc(t("loading"))}</div></div>`;
}
function synShift(delta) {
  const { m, d } = viewCtx.syn; const len = m === 13 ? 6 : 30;
  let nm = m, nd = d + delta;
  if (nd > len) { nd = 1; nm = m === 13 ? 1 : m + 1; } else if (nd < 1) { nm = m === 1 ? 13 : m - 1; nd = nm === 13 ? 6 : 30; }
  viewCtx.synPick = false; viewCtx.synPm = 0;
  location.hash = `#/synax/${nm}/${nd}`;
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
    try { await loadBook(lg, b); } catch (e) { el.innerHTML = `<div class="note">${esc(t("bibleFail"))}</div>`; return; }
    el.innerHTML = bk(lg, b).ch.map((c, i) => `<a href="#/bible/r/${b}/${i}/0/0/i">${chapNum(c)}</a>`).join("");
  }, 0);
  return topBar(bookName(b), "#/bible") + `<div class="chgrid" id="chs"><div class="empty" style="grid-column:1/-1">${esc(t("loadingBible"))}</div></div>`;
}
function viewBibleRead(b, idx, from, to, mode) {
  if (!B.books[b]) return topBar(t("bible"), "#/bible");
  const lg = effLang(b);
  setTimeout(async () => {
    const el = $("#reader"); if (!el) return;
    try { await loadBook(lg, b); } catch (e) { el.innerHTML = `<div class="note">${esc(t("bibleFail"))}</div>`; return; }
    const chs = bk(lg, b).ch;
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
  const nav = !!(P.queue && P.queue.length > 1 && P.item.hid);
  return `<div class="pl"><div class="bar" style="padding:0"><a class="back" href="#/${P.from || "sermons"}" aria-label="Back" style="color:var(--paper)">${svg(I.back)}</a></div>
  <div class="art"><img src="icons/icon-192.png" alt=""></div>
  <h2 class="serif">${esc(P.item.title)}</h2><div class="sub">${esc(P.item.sub || "")}</div>${nav ? `<div class="sub" style="font-size:.85rem">${P.qi + 1} ${esc(t("queueOf"))} ${P.queue.length}</div>` : ""}
  <input id="seek" type="range" min="0" max="100" value="0" step="1" aria-label="Seek"><div class="times"><span id="tcur">0:00</span><span id="tdur"></span></div>
  <div class="busy" id="busy"></div>
  <div class="ctl ${nav ? "q" : ""}">${nav ? `<button class="sk ic" data-act="prev" aria-label="${esc(t("prevT"))}">${PREV}</button>` : ""}<button class="sk" data-act="back15">−15</button><button class="big" id="bigplay" data-act="toggle" aria-label="Play/Pause">${PLAY}</button><button class="sk" data-act="fwd15">+15</button>${nav ? `<button class="sk ic" data-act="next" aria-label="${esc(t("nextT"))}">${NEXT}</button>` : ""}</div>
  <div class="acts"><button id="spd" data-act="speed"></button><button id="slp" data-act="sleep"></button><button data-act="sharePlayer">${esc(t("shareLink"))}</button>${P.item.hid ? `<button data-act="plAdd" data-id="${esc(P.item.hid)}">＋ ${esc(t("plAddShort"))}</button>` : ""}</div>
  ${P.item.id.startsWith("t_") ? notesCard() : ""}</div>${plSheet()}`;
}

function notesCard() {
  const id = P.item.id, n = getNote(id), has = !!n.x.trim();
  const open = viewCtx.noteOpen === undefined ? has : viewCtx.noteOpen;
  return `<div class="notecard"><button class="nhead" data-act="noteToggle"><b>✎ ${esc(t("myNotes"))}</b><span>${open ? "▲" : esc(has ? tg("noteOpen") : tg("noteWrite"))}</span></button>
  ${open ? `<small>${esc(t("notePrivate"))}</small><textarea id="nt" class="notebox" rows="6" placeholder="${esc(tg("noteHint"))}">${esc(n.x)}</textarea><div class="nact"><button data-act="noteTime">${esc(t("noteTime"))}</button><button data-act="noteShare">${esc(tg("noteShare"))}</button></div>` : ""}</div>`;
}

// ----- sign in / profile / favorites / my notes
function viewSignIn() {
  const su = !!viewCtx.signup;
  return `<div class="bar"><h1>${esc(su ? t("signUp") : t("signIn"))}</h1>${langSwitch()}</div>` + `<form class="pad authf" data-form="auth" novalidate>
  ${A.ready && !A.available ? `<div class="note">${esc(t("notCfg"))}${A.error ? `<br><small>${esc(A.error)}</small>` : ""}</div>` : ""}
  ${su ? `<input id="f_name" type="text" placeholder="${esc(t("fullName"))}" autocomplete="name">` : ""}
  <input id="f_email" type="email" placeholder="${esc(t("email"))}" autocomplete="email" inputmode="email" autocapitalize="off">
  <input id="f_pw" type="password" placeholder="${esc(t("password"))}" autocomplete="${su ? "new-password" : "current-password"}">
  <div class="err" id="f_msg" role="alert">${viewCtx.authMsg ? esc(t(viewCtx.authMsg)) : ""}</div>
  <button class="btnp" type="submit" id="f_go">${esc(su ? t("signUp") : t("signIn"))}</button>
  ${su ? "" : `<button type="button" class="lnk" data-act="forgot">${esc(t("forgot"))}</button>`}
  <div class="or"><span>${esc(t("or"))}</span></div>
  <button type="button" class="btng" data-act="google"><img src="icons/google.svg" alt="" width="20" height="20" style="vertical-align:-4px" onerror="this.outerHTML='&lt;b style=&quot;color:#4285F4;font-size:1.2rem&quot;&gt;G&lt;/b&gt;'"> ${esc(t("google"))}</button>
  <button type="button" class="lnk c" data-act="toggleSignup">${esc(su ? t("haveAcct") : t("noAcct"))}</button></form>`;
}
function viewSetup() {
  if (!A.user) return viewSignIn();
  const p = A.profile || {};
  const d = viewCtx.draft || (viewCtx.draft = { name: p.name || A.user.displayName || "", gender: p.gender || "", status: p.status || "", department: p.department || "", year: p.year || "" });
  const chips = (f, list, label) => list.map((v) => `<button class="chip ${d[f] === v ? "on" : ""}" data-act="pick" data-f="${f}" data-v="${v}">${esc(t(label + v))}</button>`).join("");
  return topBar(t("setupT"), "#/more") + `<div class="pad authf">
  <label class="mu">${esc(t("fullName"))}</label><input id="s_name" type="text" value="${esc(d.name)}" autocomplete="name">
  <label class="mu">${esc(t("genderLbl"))}</label><div class="chiprow">${chips("gender", ["male", "female"], "g_")}</div>
  <label class="mu">${esc(t("status"))}</label><div class="chiprow">${chips("status", ["student", "graduate"], "st_")}</div>
  ${d.status === "student" ? `<label class="mu">${esc(t("dept"))}</label><div class="chiprow">${chips("department", ["medicine", "nursing"], "dep_")}</div>` : ""}
  ${d.status === "student" && d.department ? `<label class="mu">${esc(t("yearLbl"))}</label><div class="chiprow">${chips("year", YEARS[d.department], "yr_")}</div>` : ""}
  <button class="btnp" id="s_save" data-act="saveProfile" ${profileComplete(d) ? "" : "disabled"}>${esc(t("save"))}</button></div>`;
}
function viewFavorites() {
  const head = topBar(t("favs"), "#/more");
  if (!A.user) return head + `<div class="empty">${esc(t("favSign"))}<p><a class="pill" href="#/signin" style="text-decoration:none;color:inherit">${esc(t("signIn"))}</a></p></div>`;
  if (!A.favs.length) return head + `<div class="empty">${esc(t("noFavs"))}</div>`;
  const ttl = (f) => (lang === "en" ? f.titleEn || f.titleAm : f.titleAm || f.titleEn) || "—";
  const sub = (f) => (lang === "en" ? f.subEn || f.subAm : f.subAm || f.subEn) || "";
  return head + `<div class="list">${A.favs.map((f) => {
    const link = f.type === "hymn" ? `href="#/hymn/${esc(f.itemId)}"` : f.type === "synaxarium" ? `href="#/synax/${esc(f.itemId.replace("_", "/"))}"` : "";
    const inner = `<b>${esc(ttl(f))}</b><span class="s">${esc(sub(f) || t(f.type))}</span>`;
    const body = f.type === "sermon" ? `<button class="row" data-act="playSermon" data-id="${esc(f.itemId)}" style="flex:1;min-width:0;display:block;text-align:left">${inner}</button>` : `<a ${link} style="text-decoration:none;color:inherit;display:block;flex:1;min-width:0">${inner}</a>`;
    return `<div class="item row">${body}${f.type === "hymn" || f.type === "sermon" || f.type === "synaxarium" ? heart(f.type, f.itemId) : ""}</div>`;
  }).join("")}</div>`;
}
function viewNotes() {
  const all = Object.entries(notesAll()).map(([id, n]) => ({ id, ...n })).sort((a, b) => (b.d || 0) - (a.d || 0));
  const df = new Intl.DateTimeFormat(lang === "am" ? "am-ET" : "en", { dateStyle: "medium" });
  return topBar(t("notesTitle"), "#/more") + `<p class="pad mu" style="margin:0 0 8px;font-size:.85rem">${esc(tg("notesIntro"))}</p>` +
    (all.length ? `<div class="list">${all.map((n) => { const open = viewCtx.noteId === n.id; return `<div class="item"><button style="display:block;width:100%;text-align:left" data-act="noteOpenItem" data-id="${esc(n.id)}"><b>${esc(n.t || t("sermon"))}</b><span class="s">${esc(df.format(new Date(n.d || Date.now())))}</span>${open ? "" : `<div class="mu" style="font-size:.9rem;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(n.x)}</div>`}</button>
      ${open ? `<textarea class="notebox nl" data-nid="${esc(n.id)}" rows="8" style="margin-top:8px">${esc(n.x)}</textarea><div class="nact" style="color:var(--ac)"><button data-act="noteShareItem" data-id="${esc(n.id)}">${esc(tg("noteShare"))}</button><button data-act="noteDelete" data-id="${esc(n.id)}" style="color:var(--red)">${esc(t("noteDel"))}</button><button data-act="noteDone">${esc(tg("noteDone"))}</button></div>` : ""}</div>`; }).join("")}</div>` : `<div class="empty">${esc(tg("noNotes"))}</div>`);
}

function pushBlock() {
  if (!pushConfigured(C)) return "";
  const h = `<h2 class="sec" style="margin-left:0;margin-right:0">${esc(t("pushT"))}</h2>`;
  if (!pushSupported()) return h + `<p class="mu">${esc(isIOS && !standalone() ? t("pushIos") : t("pushNo"))}</p>`;
  const pp = pushPrefs(), on = !!(pp && pp.on) && Notification.permission === "granted";
  const seg = (act, val) => `<span class="seg"><button class="${val ? "on" : ""}" data-act="${act}" data-v="1">${esc(t("on"))}</button><button class="${val ? "" : "on"}" data-act="${act}" data-v="0">${esc(t("off"))}</button></span>`;
  if (!on) return h + `<div class="set"><span>${esc(t("pushAsk"))}</span><button class="pill" data-act="pushOn">${esc(t("pushTurn"))}</button></div>` + (Notification.permission === "denied" ? `<p class="mu">${esc(t("pushDenied"))}</p>` : "");
  return h + `<div class="set"><span>${esc(t("pushNews"))}</span>${seg("pushNews", pp.news)}</div><div class="set"><span>${esc(t("pushEv"))}</span>${seg("pushEv", pp.events)}</div><p><button class="lnk2" data-act="pushOff">${esc(t("pushOff"))}</button></p>`;
}
const pushSync = (extra) => pushUpdate(C, { lang, ...(extra || {}) }).then(() => render(true));

// ----- more / settings
function deletePanel() {
  if (!viewCtx.delOpen) return `<p style="margin:-4px 0 14px"><button class="lnk2" style="color:var(--red)" data-act="delOpen">${esc(t("delAcct"))}</button></p>`;
  const pw = accountProvider() === "password";
  return `<div class="card" style="margin:0 0 14px;border-color:var(--red)"><p style="margin:0 0 10px">${esc(t("delWarn"))}</p>${pw ? `<input id="del_pw" type="password" placeholder="${esc(t("delPw"))}" autocomplete="current-password" class="search" style="margin:0 0 10px;width:100%">` : ""}<p id="del_msg" style="color:var(--red);margin:0 0 10px;min-height:1.2em"></p><div style="display:flex;gap:10px"><button class="pill" data-act="delClose">${esc(t("cancel"))}</button><button class="pill" style="background:var(--red);color:#fff;border-color:var(--red)" data-act="delGo">${esc(t("delGo"))}</button></div></div>`;
}
function viewMore() {
  const c = D.config.contactLinks || {}, a = D.config.app || {};
  const links = [["instagram", c.instagram], ["telegram", c.telegram], ["youtube", c.youtube]].filter(([, u]) => linkSafe(u));
  const u = A.user;
  const card = u ? `<div class="hero" style="margin:0 0 14px"><div class="row" style="gap:14px"><div class="avatar">${avatar()}</div><div><b class="serif" style="font-size:1.15rem">${esc((A.profile && A.profile.name) || u.displayName || u.email || "")}</b><div class="r" style="color:var(--soft);font-size:.85rem">${esc(profileSummary(A.profile) || u.email || "")}</div></div></div>
      <p style="margin:14px 0 0;display:flex;gap:18px"><a href="#/setup" class="lnk2">${esc(t("edit"))}</a><button class="lnk2" data-act="logout">${esc(t("out"))}</button></p></div>${deletePanel()}`
    : `<div class="hero" style="margin:0 0 14px"><div class="row" style="gap:14px"><div class="avatar">${avatar()}</div><div><b class="serif" style="font-size:1.1rem">${esc(t("guest"))}</b><div style="color:var(--soft);font-size:.85rem">${esc(t("signInHint"))}</div></div></div><p style="margin:14px 0 0"><a href="#/signin" class="lnk2">${esc(t("signIn"))} ›</a></p></div>`;
  return `<h1 class="title">${esc(t("settings"))}</h1><div class="pad">${card}
  <a class="set" href="#/favorites"><span>♥ ${esc(t("favs"))}</span><span>›</span></a>
  <a class="set" href="#/synax"><span>☩ ${esc(t("synaxarium"))}</span><span>›</span></a>
  <a class="set" href="#/notes"><span>✎ ${esc(t("notesTitle"))}</span><span>›</span></a>
  <div class="set"><span>${esc(t("language"))}</span><span class="seg"><button class="${lang === "am" ? "on" : ""}" data-act="lang" data-v="am">አማርኛ</button><button class="${lang === "en" ? "on" : ""}" data-act="lang" data-v="en">English</button></span></div>
  <div class="set"><span>${esc(t("theme"))}</span><span class="seg">${["auto", "light", "dark"].map((k) => `<button class="${theme === k ? "on" : ""}" data-act="theme" data-v="${k}">${esc(t(k))}</button>`).join("")}</span></div>
  <div class="set"><span>${esc(t("textSize"))}</span><span class="seg"><button data-act="scale" data-v="-1">A−</button><button data-act="scale" data-v="1">A+</button></span></div>
  ${pushBlock()}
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
  const r = routeName(); const cur = { home: "home", sermons: "sermons", player: "sermons", hymns: "hymns", hymn: "hymns", bible: "bible", events: "events", more: "more", signin: "more", setup: "more", favorites: "more", notes: "more", readings: "home", synax: "home" }[r] || "home";
  $("#tabs").innerHTML = ["home", "sermons", "hymns", "bible", "events", "more"].map((k) => `<a href="#/${k}" class="${cur === k ? "on" : ""}" ${cur === k ? 'aria-current="page"' : ""}>${svg(I[k])}<span>${esc(t(k))}</span></a>`).join("");
}
// Sign-in is mandatory: without a signed-in user only the sign-in form is shown (no tabs, no guest mode).
const gateMode = () => (!configured || A.user ? "" : (A.ready && (A.authChecked || !A.available) ? "form" : "load"));
function render(keepScroll) {
  const parts = location.hash.replace(/^#\/?/, "").split("/");
  const name = parts[0] || "home";
  const y = window.scrollY;
  const gate = gateMode();
  if (gate) {
    if (keepScroll && viewCtx.gated === gate) return;          // don't wipe what the person is typing
    viewCtx.gated = gate; au.pause(); sel.clear(); selBar();
    $("#view").innerHTML = gate === "form" ? viewSignIn() : `<div class="empty">${esc(t("loading"))}</div>`;
    $("#tabs").innerHTML = ""; $("#mini").hidden = true;
    return;
  }
  viewCtx.gated = "";
  if (!(keepScroll && name === viewCtx.last)) { sel.clear(); }
  let html;
  switch (name) {
    case "sermons": html = viewSermons(); break;
    case "hymns": html = parts[1] ? viewHymnGroup(parts[1], decodeURIComponent(parts[2] || "")) : viewHymns(); break;
    case "hymn": html = viewHymn(decodeURIComponent(parts[1] || "")); break;
    case "events": html = viewEvents(); break;
    case "more": html = viewMore(); break;
    case "signin": html = viewSignIn(); break;
    case "setup": html = viewSetup(); break;
    case "favorites": html = viewFavorites(); break;
    case "notes": html = viewNotes(); break;
    case "readings": html = viewReadings(+parts[1] || 0, +parts[2] || 0); break;
    case "synax": html = viewSynax(+parts[1] || 0, +parts[2] || 0); break;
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
addEventListener("hashchange", () => { if (routeName() === "player" && !P.from) P.from = "sermons"; if (routeName() === "signin" && viewCtx.last !== "signin") { viewCtx.signup = false; viewCtx.authMsg = ""; } render(false); });

// ------------------------------------------------------------------ events (delegated)
document.addEventListener("click", (e) => {
  const verse = e.target.closest(".verses p");
  if (verse && routeName() === "bible") { const k = +verse.dataset.v; if (sel.has(k)) sel.delete(k); else sel.add(k); verse.classList.toggle("sel"); selBar(); return; }
  const el = e.target.closest("[data-act]"); if (!el) return;
  const act = el.dataset.act, id = el.dataset.id, v = el.dataset.v;
  switch (act) {
    case "toggle": toggle(); break;
    case "openPlayer": P.from = routeName() === "hymn" ? location.hash.slice(2) : routeName(); location.hash = "#/player"; break;
    case "playSermon": { const x = D.teachings.find((s) => s.id === id); if (!x) break; const it = sermonItem(x); P.from = "sermons"; P.queue = null; playItem(it); if (it.url || it.chunks) location.hash = "#/player"; else toast(t("noAudio")); break; }
    case "playHymn": { const h = D.hymns.find((s) => s.id === id); if (!h) break; const ids = viewCtx.hq && viewCtx.hq.includes(id) ? viewCtx.hq : [id]; P.from = "hymn/" + h.id; startQueue(ids, id); location.hash = "#/player"; break; }
    case "playList": P.from = location.hash.slice(2); startQueue(viewCtx.hq || [], null, v === "shuffle"); location.hash = "#/player"; break;
    case "prev": skip(-1); break;
    case "next": skip(1); break;
    case "hmode": viewCtx.hmode = v; render(true); break;
    case "plAdd": viewCtx.plSheet = id; render(true); break;
    case "plClose": viewCtx.plSheet = ""; render(true); break;
    case "plToggle": { const L = plAll(), p = L.find((x) => x.id === v); if (p) { const k = p.ids.indexOf(id); if (k < 0) p.ids.push(id); else p.ids.splice(k, 1); plSave(L); } render(true); break; }
    case "plNew": { const name = (prompt(t("plName")) || "").trim().slice(0, 60); if (!name) break; const L = plAll(); L.push({ id: "p" + Date.now().toString(36), name, ids: id ? [id] : [] }); plSave(L); render(true); break; }
    case "plRemove": { const L = plAll(), p = L.find((x) => x.id === v); if (p) { p.ids = p.ids.filter((i) => i !== id); plSave(L); } render(true); break; }
    case "plRename": { const L = plAll(), p = L.find((x) => x.id === v); if (!p) break; const n = (prompt(t("plName"), p.name) || "").trim().slice(0, 60); if (n) { p.name = n; plSave(L); render(true); } break; }
    case "plDelete": { if (!confirm(t("plDelQ"))) break; plSave(plAll().filter((x) => x.id !== v)); location.hash = "#/hymns"; break; }
    case "shareHymn": { const h = D.hymns.find((s) => s.id === id); if (h) shareText([hymnTitle(h), (lang === "en" ? h.lyricsEn || h.lyricsAm : h.lyricsAm || h.lyricsEn), C.downloadPage || ""].filter(Boolean).join("\n\n"), hymnTitle(h)); break; }
    case "sharePlayer": if (P.item) shareText(`${P.item.title}\n${C.downloadPage || location.href}`, P.item.title); break;
    case "back15": seekBy(-15); break;
    case "fwd15": seekBy(15); break;
    case "speed": setSpeed(); break;
    case "sleep": setSleep(); break;
    case "cat": viewCtx.cat = v; render(true); break;
    case "book": location.hash = `#/bible/b/${el.dataset.b}`; break;
    case "bibleLang": { const r = viewCtx.read2; if (!r) break; const to = lang === "am" ? "en" : "am"; loadBook(effLang0(r.b, to), r.b).then(() => { const idx = mapChapter(r.b, r.i, r.lg, effLang0(r.b, to)); lang = to; store.set("lang", lang); applyLook(); location.hash = `#/bible/r/${r.b}/${idx}/0/0/i`; render(false); }).catch(() => toast(t("bibleFail"))); break; }
    case "lang": lang = v; store.set("lang", lang); applyLook(); render(true); if (pushConfigured(C)) pushSync(); break;
    case "theme": theme = v; store.set("theme", theme); applyLook(); render(true); break;
    case "scale": scale = Math.min(1.35, Math.max(0.85, +(scale + 0.1 * +v).toFixed(2))); store.set("scale", scale); applyLook(); break;
    case "pushOn": { el.disabled = true; pushEnable(C, { lang, news: true, events: true }).then((r) => { toast(r === "ok" ? t("pushOk") : r === "denied" ? t("pushDenied") : t("pushFail")); render(true); }); break; }
    case "pushNews": pushSync({ news: v === "1" }); break;
    case "pushEv": pushSync({ events: v === "1" }); break;
    case "pushOff": pushOff(C).then(() => render(true)); break;
    case "hideBanner": store.set("hideBanner", true); render(true); break;
    case "synPrev": synShift(-1); break;
    case "synNext": synShift(1); break;
    case "synToday": viewCtx.synPick = false; viewCtx.synPm = 0; location.hash = "#/synax"; break;
    case "synPick": viewCtx.synPick = !viewCtx.synPick; viewCtx.synPm = viewCtx.syn.m; render(true); break;
    case "synMonth": viewCtx.synPm = +v; render(true); break;
    case "synDay": viewCtx.synPick = false; viewCtx.synPm = 0; location.hash = `#/synax/${el.dataset.m}/${el.dataset.d}`; break;
    case "synShare": { const { m, d } = viewCtx.syn, r = synCache[m + "_" + d]; if (r) shareText(synTitle(r) + "\n\n" + synText(r) + "\n\n" + (C.downloadPage || ""), synTitle(r)); break; }
    case "dayPrev": shiftDay(-1); break;
    case "dayNext": shiftDay(1); break;
    case "dayToday": location.hash = "#/readings"; break;
    case "fav": {
      const type = el.dataset.type;
      if (type === "synaxarium") {
        const [fm, fd] = id.split("_").map(Number), r = synCache[id] || {};
        const ok = toggleFav("synaxarium", id, r.title_am || r.title_en || "", r.title_en || r.title_am || "", MONTHS.am[fm - 1] + " " + fd, MONTHS.en[fm - 1] + " " + fd);
        if (!ok) { toast(t("favSign")); location.hash = "#/signin"; }
        break;
      }
      const src = type === "sermon" ? D.teachings.find((x) => x.id === id) : D.hymns.find((x) => x.id === id);
      const cat = src && type === "hymn" ? (src.category || "other") : "";
      const ok = type === "sermon"
        ? toggleFav("sermon", id, src?.titleAm || "", src?.titleEn || "", src?.speakerAm || "", src?.speakerEn || "")
        : toggleFav("hymn", id, src?.titleAm || src?.titleEn || "", src?.titleEn || src?.titleAm || "", cat ? T.am["cat_" + cat] : "", cat ? T.en["cat_" + cat] : "");
      if (!ok) { toast(t("favSign")); location.hash = "#/signin"; }
      break;
    }
    case "pick": { const d = viewCtx.draft; if (!d) break; d[el.dataset.f] = v; if (el.dataset.f === "status" && v === "graduate") { d.department = ""; d.year = ""; } if (el.dataset.f === "department") d.year = ""; render(true); break; }
    case "saveProfile": { const d = viewCtx.draft; if (!d || !profileComplete(d)) break; saveProfile(d).then(() => { viewCtx.draft = null; location.hash = "#/more"; }); break; }
    case "toggleSignup": viewCtx.signup = !viewCtx.signup; viewCtx.authMsg = ""; render(false); break;
    case "forgot": { const em = ($("#f_email")?.value || "").trim(); const msg = $("#f_msg"); if (!/.+@.+\..+/.test(em)) { msg.textContent = t("errEmail"); break; } resetPassword(em).then((r) => { msg.textContent = r.err ? t(r.err) : t("resetSent"); }); break; }
    case "google": google().then((r) => { if (r.err) { viewCtx.authMsg = r.err; const m = $("#f_msg"); if (m) m.textContent = t(r.err); } }); break;
    case "delOpen": viewCtx.delOpen = true; render(true); break;
    case "delClose": viewCtx.delOpen = false; render(true); break;
    case "delGo": {
      const msg = $("#del_msg"); el.disabled = true;
      deleteAccount(($("#del_pw") || {}).value || "").then(async (r) => {
        el.disabled = false;
        if (r.ok) { try { localStorage.removeItem("spcgg_notes"); store.set("notes", {}); } catch (e) {} try { await pushOff(C); } catch (e) {} viewCtx.delOpen = false; toast(t("delDone")); render(true); }
        else if (r.err && msg) msg.textContent = t(r.err);
      });
      break;
    }
    case "logout": logout().then(() => { toast(t("out")); render(true); }); break;
    case "noteToggle": { const ta = $("#nt"); if (ta && P.item) saveNote(P.item.id, P.item.title, ta.value); const cur = viewCtx.noteOpen === undefined ? !!getNote(P.item.id).x.trim() : viewCtx.noteOpen; viewCtx.noteOpen = !cur; render(true); break; }
    case "noteTime": { const ta = $("#nt"); if (!ta) break; const base = ta.value === "" || ta.value.endsWith("\n") ? ta.value : ta.value + "\n"; ta.value = base + "[" + fmt(au.currentTime) + "] "; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); saveNote(P.item.id, P.item.title, ta.value); break; }
    case "noteShare": { const ta = $("#nt"); if (ta && ta.value.trim()) shareText(P.item.title + "\n\n" + ta.value, P.item.title); break; }
    case "noteOpenItem": viewCtx.noteId = viewCtx.noteId === id ? null : id; render(true); break;
    case "noteShareItem": { const n = notesAll()[id]; if (n) shareText((n.t ? n.t + "\n\n" : "") + n.x, n.t || ""); break; }
    case "noteDelete": if (confirm(t("noteDelQ"))) { saveNote(id, "", ""); viewCtx.noteId = null; render(true); } break;
    case "noteDone": viewCtx.noteId = null; render(true); break;
    case "selCopy": copyText(selText()); break;
    case "selShare": shareText(selText(), "ግቢ ጉባኤ"); break;
    case "selClear": sel.clear(); document.querySelectorAll(".verses p.sel").forEach((p) => p.classList.remove("sel")); selBar(); break;
  }
});
const effLang0 = (b, lg) => (lg === "am" && B.books[b] && !B.books[b].hasAm ? "en" : lg);
document.addEventListener("input", (e) => {
  if (e.target.id === "q") { viewCtx.q = e.target.value; const name = routeName(); const q = viewCtx.q.toLowerCase(); const out = $("#results"); if (!out) return;
    if (name === "sermons") { const l = teachingsSorted().filter((x) => !q || (x.titleAm + " " + x.titleEn + " " + x.speakerAm + " " + x.speakerEn).toLowerCase().includes(q)); out.innerHTML = l.map(sermonRow).join("") || `<div class="empty">${esc(t("sermonNone"))}</div>`; }
    if (name === "hymns") { const l = published(D.hymns).sort((a, b) => (b.ts || 0) - (a.ts || 0)).filter((h) => (!viewCtx.cat || (h.category || "other") === viewCtx.cat) && (!q || hSearchText(h).includes(q))); viewCtx.hq = l.map((h) => h.id); out.innerHTML = l.map((h) => hymnRow(h)).join("") || `<div class="empty">${esc(t("hymnNone"))}</div>`; }
  }
  if (e.target.id === "bq" && e.target.value.trim().length < 2) { const o = $("#bresults"), bb = $("#bbooks"); if (o) o.innerHTML = ""; if (bb) bb.hidden = false; }
  if (e.target.id === "nt" && P.item) noteLater(P.item.id, P.item.title, e.target.value);
  if (e.target.classList && e.target.classList.contains("nl")) { const nid = e.target.dataset.nid, old = notesAll()[nid]; noteLater(nid, old ? old.t : "", e.target.value); }
  if (e.target.id === "s_name" && viewCtx.draft) { viewCtx.draft.name = e.target.value; const b = $("#s_save"); if (b) b.disabled = !profileComplete(viewCtx.draft); }
  if (e.target.id === "seek") { P.dragging = true; $("#tcur").textContent = fmt(+e.target.value); }
});
document.addEventListener("change", (e) => { if (e.target.id === "seek") { au.currentTime = +e.target.value; P.dragging = false; } });
document.addEventListener("keydown", (e) => {
  if (e.target.id === "bq" && e.key === "Enter") { e.preventDefault(); bibleSearch(e.target.value); e.target.blur(); }
});

document.addEventListener("submit", async (e) => {
  if (!e.target.matches || !e.target.matches('[data-form="auth"]')) return;
  e.preventDefault();
  const su = !!viewCtx.signup, name = $("#f_name") ? $("#f_name").value : "", email = $("#f_email").value.trim(), pw = $("#f_pw").value;
  const show = (k) => { viewCtx.authMsg = k; $("#f_msg").textContent = k ? t(k) : ""; };
  if (su && !name.trim()) return show("errName");
  if (!/.+@.+\..+/.test(email)) return show("errEmail");
  if (pw.length < 6) return show("errWeak");
  show("");
  const btn = $("#f_go"); btn.disabled = true; btn.textContent = "…";
  const r = su ? await signUp(name, email, pw) : await signIn(email, pw);
  const b2 = $("#f_go"); if (b2) { b2.disabled = false; b2.textContent = su ? t("signUp") : t("signIn"); }
  if (r.err) show(r.err);
});
onAccount(() => {
  if (configured) {
    const want = A.user ? "" : (A.ready && (A.authChecked || !A.available) ? "form" : "load");
    if (want !== (viewCtx.gated || "")) {
      if (want) { render(false); return; }                       // signed out, or auth check finished with no user
      if (routeName() === "signin") location.hash = "#/home"; else render(false);   // just signed in: leave the gate
    }
  }
  const r = routeName();
  if (A.user && A.profileLoaded) {
    if (r === "signin") { location.hash = profileComplete(A.profile) ? "#/more" : "#/setup"; return; }
    if (!profileComplete(A.profile) && !viewCtx.prompted && r !== "setup") { viewCtx.prompted = true; location.hash = "#/setup"; return; }
  }
  if (["home", "more", "favorites", "sermons", "hymns", "hymn", "notes"].includes(r) && !document.activeElement?.matches?.("textarea,input")) render(true);
});

// ------------------------------------------------------------------ start
applyLook();
render(false);
loadBooks().then(() => { if (["home", "readings", "bible", ""].includes(routeName()) && !location.hash.includes("/r/")) render(true); });
loadVotd().then(() => { if (routeName() === "home" || routeName() === "") render(true); });
refreshData();
if (configured) startAccount(C);
if (configured && pushConfigured(C) && pushSupported() && pushPrefs()) setTimeout(() => pushSync(), 4000);   // keeps the phone subscribed (tokens can change)
setTimeout(() => $("#splash").classList.add("gone"), 350);
addEventListener("online", refreshData);
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
