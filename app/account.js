// Sign-in, profile and favorites for the web app (Firebase JS SDK, loaded only when needed so the app still opens offline).
const V = "10.14.1";
const CDN = `https://www.gstatic.com/firebasejs/${V}/`;
let M = null, unsubs = [];
let markStarted; const started = new Promise((r) => { markStarted = r; });
export const account = { error: "", ready: false, available: false, authChecked: false, user: null, profile: null, profileLoaded: false, favs: [] };
const listeners = [];
export const onAccount = (f) => listeners.push(f);
const emit = () => listeners.forEach((f) => { try { f(); } catch (e) {} });

export function fbConf(cfg) {
  const conf = { apiKey: cfg.apiKey, authDomain: cfg.authDomain || cfg.projectId + ".firebaseapp.com", projectId: cfg.projectId };
  if (cfg.appId && !/^YOUR_/.test(cfg.appId)) { conf.appId = cfg.appId; const sid = String(cfg.appId).split(":")[1]; if (sid) conf.messagingSenderId = sid; }
  return conf;
}

export async function startAccount(cfg) {
  try {
    const [app, auth, fs] = await Promise.all([import(CDN + "firebase-app.js"), import(CDN + "firebase-auth.js"), import(CDN + "firebase-firestore.js")]);
    const fa = app.getApps().length ? app.getApp() : app.initializeApp(fbConf(cfg));
    M = { auth, fs, a: auth.getAuth(fa), db: fs.getFirestore(fa, cfg.database || "default") };
    account.available = true;
    auth.onAuthStateChanged(M.a, (u) => { account.user = u; account.authChecked = true; watch(u); emit(); });
  } catch (e) { account.available = false; account.error = String((e && (e.code || e.message)) || e).slice(0, 200); }
  account.ready = true; markStarted(); emit();
}

// Public reads through the Firebase SDK (same path the Android app uses). Used when the plain web address is refused.
const plain = (v) => {
  if (v == null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map(plain);
  if (typeof v.toDate === "function") return v.toDate().toISOString();
  if (typeof v.toBase64 === "function") return v.toBase64();
  if (Object.getPrototypeOf(v) === Object.prototype) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)]));
  return v;
};
export async function sdkList(col) {
  await started; if (!M) throw new Error("sdk unavailable");
  const snap = await M.fs.getDocs(M.fs.collection(M.db, col));
  return snap.docs.map((d) => ({ id: d.id, ...plain(d.data()) }));
}
export async function sdkGet(path) {
  await started; if (!M) throw new Error("sdk unavailable");
  const snap = await M.fs.getDoc(M.fs.doc(M.db, ...path.split("/")));
  return snap.exists() ? { id: snap.id, ...plain(snap.data()) } : null;
}

function watch(u) {
  unsubs.forEach((f) => f()); unsubs = [];
  account.profile = null; account.profileLoaded = false; account.favs = [];
  if (!u) { account.profileLoaded = true; return; }
  const { fs, db } = M;
  unsubs.push(fs.onSnapshot(fs.doc(db, "users", u.uid), (snap) => {
    if (!snap.exists() && snap.metadata.fromCache) return;     // offline and nothing saved yet: wait for the server
    account.profile = snap.exists() ? snap.data() : null;
    account.profileLoaded = true; emit();
  }, () => {}));
  unsubs.push(fs.onSnapshot(fs.collection(db, "users", u.uid, "favorites"), (snap) => {
    account.favs = snap.docs.map((d) => d.data()).filter((d) => d.type && d.itemId).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    emit();
  }, () => {}));
}

const errKey = (e) => {
  const c = (e && e.code) || "";
  if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "";
  if (c === "auth/weak-password") return "errWeak";
  if (c === "auth/email-already-in-use") return "errExists";
  if (["auth/user-not-found", "auth/wrong-password", "auth/invalid-credential", "auth/invalid-email"].includes(c)) return "errCred";
  if (c === "auth/network-request-failed") return "errNet";
  if (c === "auth/popup-blocked" || c === "auth/operation-not-supported-in-this-environment") return "errPopup";
  return "errGeneric";
};
async function run(fn) {
  if (!M) return { err: "notCfg" };
  try { await fn(); return { ok: true }; } catch (e) { const k = errKey(e); return k ? { err: k } : { cancelled: true }; }
}
export const signUp = (name, email, pw) => run(async () => { const r = await M.auth.createUserWithEmailAndPassword(M.a, email.trim(), pw); try { await M.auth.updateProfile(r.user, { displayName: name.trim() }); } catch (e) {} });
export const signIn = (email, pw) => run(() => M.auth.signInWithEmailAndPassword(M.a, email.trim(), pw));
export const google = () => run(() => M.auth.signInWithPopup(M.a, new M.auth.GoogleAuthProvider()));
export const resetPassword = (email) => run(() => M.auth.sendPasswordResetEmail(M.a, email.trim()));
export const idToken = () => (M && M.a && M.a.currentUser ? M.a.currentUser.getIdToken().catch(() => "") : Promise.resolve(""));
export const logout = () => run(() => M.auth.signOut(M.a));

/** Deletes the signed-in member: favorites, profile document, then the login itself. Needs a fresh sign-in (password or Google). */
export async function deleteAccount(password) {
  const u = account.user; if (!M || !u) return { err: "notCfg" };
  try {
    const prov = ((u.providerData || [])[0] || {}).providerId;
    if (prov === "password") {
      if (!password) return { err: "errCred" };
      await M.auth.reauthenticateWithCredential(u, M.auth.EmailAuthProvider.credential(u.email, password));
    } else {
      await M.auth.reauthenticateWithPopup(u, new M.auth.GoogleAuthProvider());
    }
    const favs = await M.fs.getDocs(M.fs.collection(M.db, "users", u.uid, "favorites"));
    await Promise.all(favs.docs.map((d) => M.fs.deleteDoc(d.ref)));
    await M.fs.deleteDoc(M.fs.doc(M.db, "users", u.uid));
    await M.auth.deleteUser(u);
    return { ok: true };
  } catch (e) { const k = errKey(e); return k ? { err: k } : { cancelled: true }; }
}
export const accountProvider = () => (((account.user && account.user.providerData) || [])[0] || {}).providerId || "";

export async function saveProfile(p) {
  const u = account.user; if (!M || !u) return { err: "notCfg" };
  const data = { name: p.name.trim(), status: p.status, department: p.department, year: p.year, gender: p.gender || "", email: u.email || "", updatedAt: M.fs.serverTimestamp() };
  account.profile = { ...data }; account.profileLoaded = true; emit();
  M.fs.setDoc(M.fs.doc(M.db, "users", u.uid), data).catch(() => {});
  try { await M.auth.updateProfile(u, { displayName: data.name }); } catch (e) {}
  return { ok: true };
}

const favId = (type, id) => `${type}_${String(id).replace(/\//g, "_")}`;
export const isFav = (type, id) => account.favs.some((f) => f.type === type && f.itemId === id);
export function toggleFav(type, id, titleAm, titleEn, subAm = "", subEn = "") {
  const u = account.user; if (!M || !u) return false;                       // false = guest, ask to sign in
  const ref = M.fs.doc(M.db, "users", u.uid, "favorites", favId(type, id));
  if (isFav(type, id)) { account.favs = account.favs.filter((f) => !(f.type === type && f.itemId === id)); M.fs.deleteDoc(ref).catch(() => {}); }
  else { account.favs = [{ type, itemId: id, titleAm, titleEn, subAm, subEn, ts: Date.now() }, ...account.favs]; M.fs.setDoc(ref, { type, itemId: id, titleAm, titleEn, subAm, subEn, ts: Date.now() }).catch(() => {}); }
  emit(); return true;
}
