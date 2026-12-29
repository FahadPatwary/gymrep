/* Google backup: an optional copy of the plan, history and measurements in the person's own cloud place (Firebase).
   The phone stays in charge and works without it. Nothing here contacts Google before the person taps "Continue with Google".
   Cloud:  users/{uid}                  { v, rev, at, plan, body, look }   each part is the saved text of this device
           users/{uid}/months/{2026-12} { d }                              the workouts of one month
   rev is a new random word at every backup. If it is not the one we wrote, another device was here: join first, then write. */
const GymCloud = (() => {
  /* these values are public in every Firebase web app. docs/firestore.rules decides who can read what */
  const HOME = "gymrep.fahadpatwary.com",
    CONF = {
      apiKey: "AIzaSyDHiKEIUO_JSYg1diaQccjc3aqMlvQcmo0",
      /* on our own address the sign-in helper is in the folder __/auth, or iPhones would block it */
      authDomain: globalThis.location?.hostname === HOME ? HOME : "gymrep-ba325.firebaseapp.com",
      projectId: "gymrep-ba325",
      appId: "1:1084896123575:web:ea45a098f9ed74a03a8b32",
    },
    SDK = "https://www.gstatic.com/firebasejs/13.5.1/firebase-",
    KEY = "rep-coach-cloud",
    PART = { plan: "rep-coach-1", body: "rep-coach-body", look: "rep-coach-look" },
    LOG = "rep-coach-log",
    BACK = "rep-coach-back";

  /* ---------- small pure helpers ---------- */
  const parse = (t, no) => {
      try {
        return JSON.parse(t) ?? no;
      } catch {
        return no;
      }
    },
    hash = (t) => {
      let a = 0xdeadbeef,
        b = 0x41c6ce57;
      for (let i = 0; i < t.length; i++) {
        const c = t.charCodeAt(i);
        a = Math.imul(a ^ c, 2654435761);
        b = Math.imul(b ^ c, 1597334677);
      }
      return ((a ^ (b >>> 15)) >>> 0).toString(36) + ((b ^ (a >>> 13)) >>> 0).toString(36);
    },
    okW = (w) => w && w.a > 0 && Array.isArray(w.s) && w.s.length,
    /* UTC, so a trip to another time zone does not move a workout to another month */
    months = (log) => {
      const m = {};
      for (const w of log) (m[new Date(w.a).toISOString().slice(0, 7)] ||= []).push(w);
      return Object.fromEntries(Object.entries(m).map(([k, l]) => [k, JSON.stringify(l)]));
    },
    /* every workout from both sides. The same workout on both: the one that went on longer, or else this phone's */
    joinLog = (here, there) => {
      const m = new Map(there.map((w) => [w.a, w]));
      for (const w of here) if (!m.has(w.a) || (w.z || 0) >= (m.get(w.a).z || 0)) m.set(w.a, w);
      return [...m.values()].sort((a, b) => a.a - b.a);
    },
    joinBody = (here, there) => {
      const m = new Map((there.m || []).map((e) => [e.d, e]));
      for (const e of here.m || []) m.set(e.d, { ...e, v: { ...m.get(e.d)?.v, ...e.v } });
      return { ...there, ...here, h: here.h || there.h || 0, g: { ...there.g, ...here.g }, m: [...m.values()].sort((a, b) => (a.d < b.d ? -1 : 1)) };
    },
    sorted = (x) => (Array.isArray(x) ? x.map(sorted) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sorted(x[k])])) : x),
    /* only what makes a plan a plan: not the voice, not today's sets */
    planText = (p) => JSON.stringify(sorted({ st: p.st || "", own: p.own || {}, nd: p.nd || 3, names: p.names || {}, gord: p.gord || 0 })),
    /* a phone that never changed the order of the muscles has not saved it: that is not a different plan */
    samePlan = (a, b) => planText({ ...a, gord: a.gord || b.gord }) === planText({ ...b, gord: b.gord || a.gord }),
    same = (a, b) => a === b || (!!a && !!b && JSON.stringify(sorted(parse(a, 0))) === JSON.stringify(sorted(parse(b, 1)))),
    untouched = (p, log) => !log.length && !Object.keys(p.own || {}).length;

  /* ---------- what we remember ---------- */
  const store = globalThis.localStorage,
    get = (k) => {
      try {
        return store.getItem(k);
      } catch {
        return null;
      }
    };
  let st = parse(get(KEY), {}),
    ui = {},
    lib = null,
    work = null,
    again = false,
    timer = 0,
    err = "",
    last = 0;
  const keep = (o) => {
      st = { ...st, ...o };
      try {
        store.setItem(KEY, JSON.stringify(st));
      } catch {}
    },
    api = { frozen: false },
    here = () => ({ log: parse(get(LOG), []).filter(okW), plan: get(PART.plan) || "", body: get(PART.body) || "", look: get(PART.look) || "" }),
    headHash = (x) => hash(x.plan + "|" + x.body + "|" + x.look),
    /* what is not in the cloud yet */
    todo = (x) => {
      const m = months(x.log),
        h = st.h || {},
        put = Object.keys(m).filter((k) => h[k] !== hash(m[k])),
        out = Object.keys(h).filter((k) => k !== "head" && !(k in m));
      return { m, put, out, any: put.length + out.length > 0 || h.head !== headHash(x) };
    },
    show = () => ui.changed?.();

  /* Google's code is loaded only when it is needed */
  async function load() {
    if (lib) return lib;
    const [a, u, f] = await Promise.all(["app", "auth", "firestore-lite"].map((n) => import(SDK + n + ".js"))),
      app = a.getApps()[0] || a.initializeApp(CONF),
      auth = u.initializeAuth(app, { persistence: [u.indexedDBLocalPersistence, u.browserLocalPersistence], popupRedirectResolver: u.browserPopupRedirectResolver });
    await auth.authStateReady();
    return (lib = { u, f, auth, db: f.getFirestore(app) });
  }
  const place = (uid) => ({ head: lib.f.doc(lib.db, "users", uid), months: lib.f.collection(lib.db, "users", uid, "months"), month: (k) => lib.f.doc(lib.db, "users", uid, "months", k) });

  /* ---------- signing in ---------- */
  async function signIn(byPage) {
    err = "";
    ui.connecting?.(true);
    try {
      await load();
      const g = new lib.u.GoogleAuthProvider();
      g.setCustomParameters({ prompt: "select_account" });
      const move = () => {
        keep({ wait: 1 });
        return lib.u.signInWithRedirect(lib.auth, g);
      };
      if (byPage) return await move();
      let r;
      try {
        r = await lib.u.signInWithPopup(lib.auth, g);
      } catch (e) {
        if (/popup-blocked|operation-not-supported/.test(e.code)) return await move();
        throw e;
      }
      await begin(r.user);
    } catch (e) {
      if (!/popup-closed|cancelled/.test(e.code)) ui.say?.(why(e));
    } finally {
      ui.connecting?.(false);
      show();
    }
  }
  const why = (e) =>
    !navigator.onLine || /network|fetch|import/i.test(e.code + e.message)
      ? "No connection to Google. Check your internet and try again."
      : /quota|storage/i.test(e.name)
        ? "This phone has no room for your backup."
        : "Google sign-in did not work. Please try again later.";
  async function begin(user) {
    if (st.was && st.was !== user.uid && here().log.length && !(await ui.other(user.email || "this account"))) {
      await lib.u.signOut(lib.auth);
      return;
    }
    keep({ uid: user.uid, mail: user.email || "", wait: 0, ...(st.was === user.uid ? {} : { rev: "", h: {}, at: 0 }), was: user.uid });
    show();
    await sync(true);
  }

  /* ---------- backing up and bringing back ---------- */
  function sync(now) {
    if (work) return (again = true), work;
    work = run1(now)
      .catch((e) => {
        err = /permission|unauth/.test(e.code) ? "no" : /sign/.test(e.message) ? "sign" : "later";
        if (now) ui.say?.(err === "later" ? why(e) : "The backup did not work. Please try again later.");
      })
      .finally(() => {
        work = null;
        show();
        if (again) later(4000);
        again = false;
      });
    show();
    return work;
  }
  async function run1(now) {
    if (!st.uid || api.frozen) return;
    if (!now && !todo(here()).any) return void (err = "");
    if (!navigator.onLine) return;
    await load();
    if (lib.auth.currentUser?.uid !== st.uid) throw Error("sign");
    const p = place(st.uid);
    for (let i = 0; i < 3; i++) {
      const s = await lib.f.getDoc(p.head),
        c = s.exists() ? s.data() : null;
      if (c && c.rev !== st.rev) {
        if (ui.busy()) return void later(60000);
        if (await join(c, p)) return; /* the page starts again with everything */
      } else if (!c && st.rev) keep({ rev: "", h: {} }); /* the cloud copy was deleted somewhere else: write all of it */
      if (await write(p, c?.rev || "")) return;
    }
    throw Error("busy");
  }
  /* bring the cloud copy together with this phone. Returns true when the page is being loaded again */
  async function join(c, p) {
    const text = {};
    (await lib.f.getDocs(p.months)).forEach((d) => (text[d.id] = d.data().d));
    const there = { log: Object.values(text).flatMap((t) => parse(t, [])).filter(okW), plan: parse(c.plan, {}) };
    let x = here(),
      mine = parse(x.plan, {}),
      take = !x.plan || untouched(mine, x.log);
    if (c.plan && !take && !samePlan(mine, there.plan)) {
      take = await ui.askPlan(mine, there.plan, c.at);
      x = here(); /* nothing done while the question was open is lost */
      mine = parse(x.plan, {});
    }
    const log = joinLog(x.log, there.log),
      next = {
        [LOG]: JSON.stringify(log),
        [PART.plan]: c.plan && take ? c.plan : x.plan && JSON.stringify({ ...mine, wt: { ...there.plan.wt, ...mine.wt } }),
        [PART.body]: x.body || c.body ? JSON.stringify(joinBody(parse(x.body, {}), parse(c.body, {}))) : "",
        [PART.look]: x.look || c.look,
      },
      old = Object.fromEntries(Object.keys(next).map((k) => [k, get(k)])),
      news = Object.keys(next).filter((k) => next[k] && !same(next[k], old[k]) && !(k === LOG && !log.length && !old[k]));
    try {
      for (const k of news) store.setItem(k, next[k]);
    } catch (e) {
      for (const k of news) old[k] === null ? store.removeItem(k) : store.setItem(k, old[k]);
      throw e;
    }
    /* what the cloud has now. Months that got something new from this phone are written after this */
    keep({ rev: c.rev, at: c.at, h: { head: hash((c.plan || "") + "|" + (c.body || "") + "|" + (c.look || "")), ...Object.fromEntries(Object.entries(text).map(([k, t]) => [k, hash(t)])) } });
    if (!news.length) return false;
    api.frozen = true; /* the running page still has the old data: it must not save it again */
    try {
      sessionStorage.setItem(BACK, String(log.length));
    } catch {}
    ui.reload();
    return true;
  }
  /* writes only the months that changed. False = another device was faster */
  async function write(p, rev) {
    const x = here(),
      t = todo(x);
    if (!t.any && rev) return (err = ""), (last = Date.now()), true;
    const next = { v: 1, rev: hash(Math.random() + "" + Date.now()), at: Date.now(), plan: x.plan, body: x.body, look: x.look },
      ok = await lib.f.runTransaction(lib.db, async (tr) => {
        const s = await tr.get(p.head);
        if ((s.exists() ? s.data().rev : "") !== rev) return false;
        tr.set(p.head, next);
        for (const k of t.put) tr.set(p.month(k), { d: t.m[k] });
        for (const k of t.out) tr.delete(p.month(k));
        return true;
      });
    if (!ok) return false;
    keep({ rev: next.rev, at: next.at, h: { head: headHash(x), ...Object.fromEntries(Object.entries(t.m).map(([k, d]) => [k, hash(d)])) } });
    err = "";
    last = Date.now();
    return true;
  }
  /* a little after the last change; during a workout at most every 3 minutes */
  function later(ms = 4000) {
    if (!st.uid || api.frozen) return;
    clearTimeout(timer);
    timer = setTimeout(() => (ui.busy() && Date.now() - last < 180000 ? later(60000) : sync()), ms);
  }

  /* ---------- leaving ---------- */
  async function signOut() {
    try {
      await load();
      await lib.u.signOut(lib.auth);
    } catch {
      return ui.say("No connection to Google. Check your internet and try again.");
    }
    keep({ uid: "", mail: "" });
    show();
    ui.say("Signed out. Everything is still on this device.");
  }
  async function wipe() {
    try {
      await work;
      await load();
      const user = lib.auth.currentUser;
      if (user?.uid !== st.uid) throw Error("sign");
      const p = place(st.uid),
        b = lib.f.writeBatch(lib.db);
      (await lib.f.getDocs(p.months)).forEach((d) => b.delete(d.ref));
      b.delete(p.head);
      await b.commit();
      /* Google may ask for a new sign-in before the account entry itself can go. The data is gone already */
      await user.delete().catch(() => lib.u.signOut(lib.auth));
    } catch {
      return ui.say("The backup was not deleted. Check your internet and try again.");
    }
    keep({ uid: "", mail: "", was: "", rev: "", h: {}, at: 0 });
    show();
    ui.say("Your Google backup is deleted. Everything is still on this device.");
  }

  /* st and state are read fresh every time, so they can not go through Object.assign */
  Object.defineProperties(api, {
    st: { get: () => st },
    state: { get: () => (!st.uid ? "out" : work ? "work" : err ? err : !navigator.onLine && todo(here()).any ? "offline" : st.at ? "ok" : "work") },
  });
  return Object.assign(api, {
    test: { months, joinLog, joinBody, samePlan, hash },
    signIn,
    signOut,
    wipe,
    sync,
    later,
    keep,
    /* how many workouts came back, asked once after the page was loaded again */
    back() {
      try {
        const n = sessionStorage.getItem(BACK);
        sessionStorage.removeItem(BACK);
        return n;
      } catch {
        return null;
      }
    },
    start(hooks) {
      ui = hooks;
      if (!store || !/^https?:$/.test(location.protocol)) return;
      /* this device lost its data but remembers the backup: join again, never delete the cloud copy */
      const had = Object.keys(st.h || {}).length > 1;
      if (st.rev && (parse(get(PART.plan), null) === null || (had && !Array.isArray(parse(get(LOG), null))))) keep({ rev: "", h: {} });
      addEventListener("online", () => later(1000));
      addEventListener("offline", show);
      if (st.wait) {
        keep({ wait: 0 });
        ui.connecting(true);
        load()
          .then(() => lib.u.getRedirectResult(lib.auth))
          .then((r) => r && begin(r.user))
          .catch((e) => ui.say(why(e)))
          .finally(() => (ui.connecting(false), show()));
      } else later(3000);
    },
  });
})();
