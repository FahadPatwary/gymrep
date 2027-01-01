/* Google backup: an optional copy of the plan, history and measurements in the person's own cloud place (Firebase).
   The phone stays in charge and works without it. Nothing here contacts Google before the person taps "Continue with Google".
   Cloud:  users/{uid}                  { v, rev, at, plan, body, look }   each part is the saved text of this device
           users/{uid}/months/{2026-12} { d }                              the workouts of one month, and { a, del } for each deleted one
           body is empty until the person switches measurements on
   rev is a new random word at every backup. If it is not the one we wrote, another device was here: join first, then write. */
const GymCloud = (() => {
  /* these values are public in every Firebase web app. docs/firestore.rules decides who can read what */
  const HOMES = ["gymrep.alekkho.com", "gymrep.fahadpatwary.com"],
    HERE = globalThis.location?.hostname,
    CONF = {
      apiKey: "AIzaSyDHiKEIUO_JSYg1diaQccjc3aqMlvQcmo0",
      /* on our own addresses the sign-in helper is in the folder __/auth, or iPhones would block it */
      authDomain: HOMES.includes(HERE) ? HERE : "gymrep-ba325.firebaseapp.com",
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
    /* the last time something was done or corrected in a workout */
    stamp = (w) => Math.max(w.z || w.a, w.e || 0),
    /* UTC, so a trip to another time zone does not move a workout to another month */
    monthOf = (w) => new Date(w.a).toISOString().slice(0, 7),
    /* a deleted workout leaves { a: its start, del: when }, so that no other device brings it back */
    months = (log, dead) => {
      const m = {},
        gone = Object.entries(dead || {}).filter(([k]) => !k.includes("-"));
      for (const w of [...log, ...gone.map(([a, del]) => ({ a: +a, del })).sort((x, y) => x.a - y.a)]) (m[monthOf(w)] ||= []).push(w);
      return Object.fromEntries(Object.entries(m).map(([k, l]) => [k, JSON.stringify(l)]));
    },
    /* every workout from both sides. The same workout on both: the one that was changed last, or else this phone's */
    joinLog = (here, there) => {
      const m = new Map(there.map((w) => [w.a, w]));
      for (const w of here) if (!m.has(w.a) || stamp(w) >= stamp(m.get(w.a))) m.set(w.a, w);
      return [...m.values()].sort((a, b) => a.a - b.a);
    },
    joinBody = (here, there, dead = {}) => {
      const m = new Map((there.m || []).map((e) => [e.d, e]));
      for (const e of here.m || []) m.set(e.d, { ...e, v: { ...m.get(e.d)?.v, ...e.v } });
      return { ...there, ...here, h: here.h || there.h || 0, g: { ...there.g, ...here.g }, m: [...m.values()].filter((e) => !dead[e.d]).sort((a, b) => (a.d < b.d ? -1 : 1)) };
    },
    /* without the notes that are only for the cloud */
    plainBody = ({ on, x, ...b }) => JSON.stringify(b),
    sorted = (x) => (Array.isArray(x) ? x.map(sorted) : x && typeof x === "object" ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sorted(x[k])])) : x),
    /* only what makes a plan a plan: not the voice, not today's sets */
    planText = (p) => JSON.stringify(sorted({ st: p.st || "", own: p.own || {}, nd: p.nd || 3, names: p.names || {}, gord: p.gord || 0, ...(p.wd ? { wd: p.wd } : {}), ...(p.my?.length ? { my: p.my } : {}), ...(p.pn ? { pn: p.pn } : {}), ...(p.pw ? { pw: p.pw } : {}) })),
    savedPlans = (a, b, other) => {
      const alone = (p) => ({ ...p, my: 0, pw: "" }),
        all = new Map([...(b.my || []), ...(a.my || [])].map((m) => [m.k, m]));
      if (!samePlan(alone(a), alone(b)) && (other.st !== "own" || Object.keys(other.own || {}).length)) {
        const { st = "", own = {}, nd = 3, wd, names = {}, gord, pn } = other,
          s = { st, own, nd, wd, names, gord, pn },
          k = "b" + hash(planText(s)),
          base = ui.planName(other),
          taken = [...all.values(), { name: (other === a ? b : a).pw }].map((m) => m.name);
        let name = base;
        for (let i = 2; taken.includes(name); i++) name = base + " " + i;
        all.set(k, { k, t: Date.now(), name, s });
      }
      return [...all.values()].sort((x, y) => x.t - y.t);
    },
    /* a phone that never changed the order of the muscles has not saved it: that is not a different plan */
    samePlan = (a, b) => planText({ ...a, gord: a.gord || b.gord }) === planText({ ...b, gord: b.gord || a.gord }),
    same = (a, b) => a === b || (!!a && !!b && JSON.stringify(sorted(parse(a, 0))) === JSON.stringify(sorted(parse(b, 1)))),
    untouched = (p, log) => !log.length && !Object.keys(p.own || {}).length;

  /* ---------- what we remember ----------
     uid, mail, name the account that is signed in
     was, wasG, wasMail  the last account on this device, also after signing out or deleting the backup
     rev, at, h      the cloud copy we know: its word, its time, and a hash of each part
     pl, pw, b       the plan, the weights and the measurements as they were in that copy
     bo, bq          measurements are backed up (off at first); bq = changed here and not in the cloud yet
     bh              another account came to this device: measurements stay off here until the person switches them on,
                     and the ones that account has in the cloud already are left alone
     dl, dp          deleted workouts and measurement days { key: time }; dp = not in the cloud yet
     kill            the backup is deleted, the account entry at Google not yet
     mb              how often "Back up now" made a backup: { d: day, n }
     bye             signed out here without Google's code: finish it when the code is loaded */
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
    leaving = false,
    timer = 0,
    due = 0,
    ended = false,
    err = "";
  /* when a backup is made. It costs nothing when there is nothing new: then Google is not asked at all */
  const SOON = 4000 /* a workout is finished */,
    EDIT = 10 * 60e3 /* after the last change of the plan, a weight or a measurement */,
    AGAIN = 30 * 60e3 /* after a backup that did not work */,
    MOST = 10; /* "Back up now" on one day */
  const keep = (o) => {
      st = { ...st, ...o };
      try {
        store.setItem(KEY, JSON.stringify(st));
      } catch {}
    },
    api = { frozen: false },
    /* forget the cloud copy, but never which workouts were deleted */
    forget = () => ({ rev: "", h: {}, at: 0, pl: "", pw: "", b: "", bo: 0, bq: 0, bh: 0, dp: Object.fromEntries(Object.keys(st.dl || {}).map((k) => [k, 1])) }),
    here = () => ({ log: parse(get(LOG), []).filter(okW), plan: get(PART.plan) || "", body: get(PART.body) || "", look: get(PART.look) || "" }),
    days = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => k.includes("-"))),
    bodyHash = (t) => {
      const { h, g, m } = parse(t, {});
      return hash(JSON.stringify(sorted({ h: h || 0, g: g || {}, m: m || [] })));
    },
    /* the measurements as they go to the cloud. on: 1 says that the person switched this on */
    cloudBody = (x) => (st.bo ? JSON.stringify({ ...parse(x.body, {}), on: 1, x: days(st.dl) }) : ""),
    /* to tell later which side changed since the last backup */
    marks = (x) => {
      const p = parse(x.plan, {});
      return { pl: hash(planText(p)), pw: hash(JSON.stringify(sorted(p.wt || {}))), b: st.bo ? bodyHash(x.body) : st.bh ? st.b : "" };
    },
    /* in words: what is not in the backup. all = also measurements that are not backed up on purpose */
    unsaved = (all) => {
      const x = here(),
        t = todo(x),
        w = t.put.flatMap((k) => parse(t.m[k], [])).filter((w) => okW(w) && stamp(w) > (st.at || 0)).length,
        now = marks(x),
        p = parse(x.plan, {}),
        plan = st.pl ? st.pl !== now.pl || st.pw !== now.pw : t.any && st.h?.head !== headHash(x) && Object.keys({ ...p.own, ...p.wt, ...p.names }).length,
        some = parse(x.body, {}).m?.length;
      return [
        w ? (w === 1 ? "1 workout" : w + " workouts") : t.put.length + t.out.length ? "changes in your history" : "",
        plan ? "changes in your plan" : "",
        some && (st.bo ? st.b !== now.b : all && !(st.bh && st.b === bodyHash(x.body))) ? "body measurements" : "",
      ].filter(Boolean);
    },
    /* only what is worth a backup: not which exercise is open, today's ticks (they are in the history) or this device's voice */
    headHash = (x) => {
      const { done, td, cur, dn, day, at, full, mode, chg, ear, sp, tp, auto, snd, voice, who, stq, ...p } = parse(x.plan, {});
      return hash(JSON.stringify(sorted(p)) + "|" + cloudBody(x) + "|" + x.look);
    },
    /* what is not in the cloud yet */
    todo = (x) => {
      const m = months(x.log, st.dl),
        h = st.h || {},
        put = Object.keys(m).filter((k) => h[k] !== hash(m[k])),
        out = Object.keys(h).filter((k) => k !== "head" && !(k in m));
      return { m, put, out, any: put.length + out.length > 0 || h.head !== headHash(x) };
    },
    show = () => ui.changed?.(),
    nameOf = (user) => (user.displayName || user.providerData?.find((p) => p.displayName)?.displayName || "").trim();

  /* Google's code is loaded only when it is needed */
  async function load() {
    if (lib) return lib;
    const [a, u, f] = await Promise.all(["app", "auth", "firestore-lite"].map((n) => import(SDK + n + ".js"))),
      app = a.getApps()[0] || a.initializeApp(CONF),
      auth = u.initializeAuth(app, { persistence: [u.indexedDBLocalPersistence, u.browserLocalPersistence], popupRedirectResolver: u.browserPopupRedirectResolver });
    await auth.authStateReady();
    if (st.bye) {
      await u.signOut(auth);
      keep({ bye: 0 });
    }
    return (lib = { u, f, auth, db: f.getFirestore(app) });
  }
  const place = (uid) => ({ head: lib.f.doc(lib.db, "users", uid), months: lib.f.collection(lib.db, "users", uid, "months"), month: (k) => lib.f.doc(lib.db, "users", uid, "months", k) }),
    google = () => {
      const g = new lib.u.GoogleAuthProvider();
      g.setCustomParameters({ prompt: "select_account" });
      return g;
    },
    /* in a small window, or on this page where windows do not work (wait tells what to do after coming back) */
    byGoogle = async (byPage, wait, small, page) => {
      const move = () => {
        keep({ wait });
        return page();
      };
      if (byPage) return move();
      try {
        return await small();
      } catch (e) {
        if (/popup-blocked|operation-not-supported/.test(e.code)) return move();
        throw e;
      }
    },
    closed = (e) => /popup-closed|cancelled/.test(e.code);

  /* ---------- signing in ---------- */
  async function signIn(byPage) {
    err = "";
    ui.connecting?.(true);
    try {
      await load();
      const r = await byGoogle(byPage, 1, () => lib.u.signInWithPopup(lib.auth, google()), () => lib.u.signInWithRedirect(lib.auth, google()));
      if (r) await begin(r.user);
    } catch (e) {
      if (!closed(e)) ui.say?.(why(e));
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
    const x = here(),
      mail = user.email || "",
      g = user.providerData?.find((p) => p.providerId === "google.com")?.uid || "",
      some = x.log.length || Object.keys(parse(x.plan, {}).own || {}).length || parse(x.body, {}).m?.length,
      /* after "Delete my backup" the same person gets a new uid. Google's own number stays the same */
      me = st.was === user.uid || (st.wasG && g ? st.wasG === g : !!mail && st.wasMail === mail),
      who = { uid: user.uid, mail, name: nameOf(user), wait: 0, was: user.uid, wasG: g, wasMail: mail, gone: 0, ...(st.was && !me ? { bo: 0, bq: 0, bh: 1 } : {}) };
    if (st.was && !me && some) {
      const how = await ui.other({ mail: mail || "the new account", was: st.wasMail || "another Google account", lost: unsaved(true), saved: !!st.rev });
      if (how === "without") return swap(user, who);
      if (how !== "add") return void (await lib.u.signOut(lib.auth));
    }
    /* the backup was deleted on another device: it comes back only if the person says so */
    if (me && st.rev && !(await lib.f.getDoc(place(user.uid).head)).exists()) {
      if (!(await ui.askNew(mail))) return void (await lib.u.signOut(lib.auth), keep({ uid: "", mail: "", name: "" }));
      keep(forget());
    }
    keep({ ...(st.was === user.uid ? {} : forget()), ...who, kill: 0 });
    show();
    await sync(true);
  }
  async function fetchMonths(p) {
    const text = {};
    (await lib.f.getDocs(p.months)).forEach((d) => (text[d.id] = d.data().d));
    const all = Object.values(text).flatMap((t) => parse(t, []));
    return { text, log: all.filter(okW), dead: Object.fromEntries(all.filter((w) => w?.del).map((w) => [w.a, w.del])) };
  }
  /* write several parts of this device's data, or none of them */
  function put(next, keys = Object.keys(next)) {
    const old = Object.fromEntries(keys.map((k) => [k, get(k)]));
    try {
      for (const k of keys) next[k] ? store.setItem(k, next[k]) : store.removeItem(k);
    } catch (e) {
      for (const k of keys) old[k] === null ? store.removeItem(k) : store.setItem(k, old[k]);
      throw e;
    }
  }
  /* this device gets only what is in c, or a fresh start.
     Voice, units and the way of counting belong to this device and stay */
  function replace(c, log) {
    const mine = parse(get(PART.plan), {}),
      stay = Object.fromEntries(["mode", "chg", "ear", "sp", "tp", "auto", "snd", "voice", "who", "unit", "len"].filter((k) => k in mine).map((k) => [k, mine[k]]));
    put({
      [LOG]: JSON.stringify(log),
      [PART.plan]: JSON.stringify({ ...(c?.plan ? parse(c.plan, {}) : { st: "short", stq: true }), ...stay }),
      [PART.body]: c?.body ? plainBody(parse(c.body, {})) : "",
    });
    api.frozen = true; /* the running page still has the old data: it must not save it again */
  }
  const back = (t) => {
    try {
      sessionStorage.setItem(BACK, t);
    } catch {}
  };
  /* "Continue without this phone's data". Everything is fetched first. If that fails, nothing on this phone changes */
  async function swap(user, who) {
    let c, t, log;
    ui.cover("Changing account…");
    try {
      const p = place(user.uid),
        s = await lib.f.getDoc(p.head);
      c = s.exists() ? s.data() : null;
      t = c ? await fetchMonths(p) : { text: {}, log: [], dead: {} };
      log = joinLog([], t.log);
      replace(c, log);
    } catch (e) {
      ui.uncover();
      await lib.u.signOut(lib.auth).catch(() => {});
      throw e;
    }
    const b = parse(c?.body, {});
    keep({ ...who, kill: 0, rev: c?.rev || "", at: c?.at || 0, b: b.on ? bodyHash(c.body) : "", dl: { ...t.dead, ...b.x }, dp: {}, h: c ? { head: "", ...Object.fromEntries(Object.entries(t.text).map(([k, t]) => [k, hash(t)])) } : {} });
    keep(marks(here()));
    back(c ? String(log.length) : "new");
    ui.reload("Changing account…", !c);
  }

  /* ---------- backing up and bringing back ---------- */
  function sync(now) {
    if (work) return (again = true), work;
    work = run1(now)
      .catch((e) => {
        err = /permission|unauth/.test(e.code) ? "no" : /sign/.test(e.message) ? "sign" : "later";
        plan1(AGAIN);
        if (now) ui.say?.(err === "later" ? why(e) : "The backup did not work. Please try again later.");
      })
      .finally(() => {
        work = null;
        show();
        if (again) plan1(SOON);
        again = false;
      });
    show();
    return work;
  }
  async function run1(now) {
    if (!st.uid || api.frozen) return;
    if (st.kill) return; /* being deleted: nothing goes up any more */
    if (!now && !todo(here()).any) return void (err = "");
    if (!navigator.onLine) return;
    await load();
    if (lib.auth.currentUser?.uid !== st.uid) throw Error("sign");
    const uid = st.uid,
      p = place(uid);
    for (let i = 0; i < 3; i++) {
      const s = await lib.f.getDoc(p.head),
        c = s.exists() ? s.data() : null;
      if (st.uid !== uid) return; /* signed out in the meantime */
      if (!c && st.rev) return gone();
      /* version 39 always saved the measurements. Off means that they leave the cloud, so this phone must have them first */
      const old = c?.body && !parse(c.body, {}).on && !here().body;
      if (c && (c.rev !== st.rev || old)) {
        if (leaving) return;
        if (ui.busy()) return void plan1(60000);
        if (await join(c, p, uid)) return; /* the page starts again with everything */
      }
      if (await write(p, c?.rev || "", uid)) return;
    }
    throw Error("busy");
  }
  /* the backup was deleted on another device. It must not come back by itself */
  async function gone() {
    keep({ ...forget(), uid: "", mail: "", name: "", gone: 1, n: Math.max(st.n || 0, 1), t: Date.now() });
    await lib.u.signOut(lib.auth).catch(() => {});
    ui.say("Your Google backup was deleted on another device. Everything is still on this one.");
  }
  /* bring the cloud copy together with this phone. Returns true when the page is being loaded again.
     A part that did not change here since the last backup simply becomes what the cloud has. That is how
     deleted and corrected workouts arrive. Only what changed on both sides has to be joined */
  async function join(c, p, uid) {
    const there = await fetchMonths(p),
      plan = parse(c.plan, {}),
      cb = parse(c.body, {}),
      first = !st.rev,
      wtHash = (p) => hash(JSON.stringify(sorted(p.wt || {})));
    let x = here(),
      mine = parse(x.plan, {});
    const blank = !x.plan || untouched(mine, x.log),
      sameP = !c.plan || samePlan(mine, plan),
      planHere = !st.pl || hash(planText(mine)) !== st.pl,
      planThere = !st.pl || hash(planText(plan)) !== st.pl;
    let asked = false,
      take = !!c.plan && (blank || (!sameP && !planHere));
    if (!sameP && !take && planThere) {
      take = await ui.askPlan(mine, plan, c.at);
      asked = true;
      x = here(); /* nothing done while the question was open is lost */
      mine = parse(x.plan, {});
    }
    if (st.uid !== uid) return true; /* signed out in the meantime */
    /* deleted on either side. Sets added after that are new work and stay */
    const dead = { ...there.dead, ...cb.x, ...Object.fromEntries(Object.keys(st.dp || {}).filter((k) => st.dl?.[k]).map((k) => [k, st.dl[k]])) },
      local = months(x.log, st.dl),
      changed = x.log.filter((w) => st.h?.[monthOf(w)] !== hash(local[monthOf(w)])),
      log = joinLog(changed, there.log).filter((w) => !(dead[w.a] >= stamp(w))),
      wt = st.pw && wtHash(mine) === st.pw ? plan.wt || {} : take ? { ...mine.wt, ...plan.wt } : { ...plan.wt, ...mine.wt },
      now = take ? { ...mine, ...Object.fromEntries(["st", "stq", "own", "nd", "wd", "names", "gord", "my", "pn", "pw"].map((k) => [k, plan[k]])) } : { ...mine },
      /* both sides changed: My plans gets the saved plans of both, and the plan that was not chosen */
      both = asked && savedPlans(mine, plan, take ? mine : plan),
      body = !c.body || (!x.body && bodyHash(c.body) === bodyHash("")) ? x.body : cb.on && st.b && bodyHash(x.body) === st.b ? plainBody(cb) : plainBody(joinBody(parse(x.body, {}), cb, dead)),
      next = {
        [LOG]: JSON.stringify(log),
        [PART.plan]: c.plan && blank ? c.plan : x.plan && JSON.stringify({ ...now, ...(both && both.length ? { my: both } : {}), wt }),
        [PART.body]: body,
        [PART.look]: x.look || c.look,
      },
      news = Object.keys(next).filter((k) => next[k] && !same(next[k], get(k)) && !(k === LOG && !log.length && !get(k)));
    for (const w of log) delete dead[w.a];
    put(next, news);
    /* what the cloud has now. What this phone has in addition is written after this */
    keep({
      rev: c.rev,
      at: c.at,
      dl: dead,
      ...(st.bq || st.bh ? {} : { bo: cb.on ? 1 : 0 }),
      pl: hash(planText(plan)),
      pw: wtHash(plan),
      b: cb.on ? bodyHash(c.body) : "",
      h: { head: hash((c.plan || "") + "|" + (c.body || "") + "|" + (c.look || "")), ...Object.fromEntries(Object.entries(there.text).map(([k, t]) => [k, hash(t)])) },
    });
    if (!news.length) return false;
    api.frozen = true; /* the running page still has the old data: it must not save it again */
    back(first ? String(log.length) : "join");
    ui.reload(first ? "Getting your workouts…" : "Updating your workouts…");
    return true;
  }
  /* writes only the months that changed. False = another device was faster */
  async function write(p, rev, uid) {
    const x = here(),
      t = todo(x),
      t0 = Date.now(),
      { bq, bh } = st;
    if (!t.any && rev) return (err = ""), true;
    const mark = marks(x),
      head = headHash(x),
      next = { v: 1, rev: hash(Math.random() + "" + t0), at: t0, plan: x.plan, body: cloudBody(x), look: x.look },
      ok = await lib.f.runTransaction(lib.db, async (tr) => {
        const s = await tr.get(p.head);
        if ((s.exists() ? s.data().rev : "") !== rev) return false;
        tr.set(p.head, bh ? { ...next, body: s.exists() ? s.data().body : "" } : next);
        for (const k of t.put) tr.set(p.month(k), { d: t.m[k] });
        for (const k of t.out) tr.delete(p.month(k));
        return true;
      });
    if (!ok) return false;
    if (st.uid !== uid) return true;
    keep({
      rev: next.rev,
      at: next.at,
      h: { head, ...Object.fromEntries(Object.entries(t.m).map(([k, d]) => [k, hash(d)])) },
      ...mark,
      /* deleted or switched while this was on its way: still to do */
      dp: Object.fromEntries(Object.keys(st.dp || {}).filter((k) => st.dl[k] >= t0 || (bh && k.includes("-"))).map((k) => [k, 1])),
      bq: st.bq === bq ? 0 : st.bq,
    });
    err = "";
    return true;
  }
  function plan1(ms) {
    if (!st.uid || api.frozen) return;
    due = Date.now() + ms;
    clearTimeout(timer);
    timer = setTimeout(sync, ms);
  }
  /* something was saved. A finished workout goes up at once, a workout that stopped half way after 30 quiet
     minutes (ui.rest tells how long that still takes), and other changes when the person has stopped changing */
  function later() {
    if (!ui.finished) return;
    const was = ended;
    ended = ui.finished();
    if (ended && !was) return plan1(SOON);
    /* a backup that comes within a minute is not put off */
    if (due - Date.now() > 60e3 || due <= Date.now()) plan1(Math.max(ui.rest(), EDIT));
  }
  /* the app is opened or seen again, or the internet is back: a phone stops the clock of an app that is not on the screen */
  function wake(opened) {
    if (!opened && due > Date.now()) return plan1(due - Date.now());
    plan1(Math.max(ui.rest(), 3000));
  }
  /* the button. Nothing new: nothing is read or written, and it does not count */
  async function backUpNow() {
    const d = new Date().toDateString(),
      n = st.mb?.d === d ? st.mb.n : 0,
      at = st.at;
    if (work) return;
    if (st.rev && !todo(here()).any) return (err = ""), show(), ui.say("Nothing new. Your backup is up to date.");
    if (!navigator.onLine) return ui.say("There is no internet. Everything is safe on this device and is backed up later.");
    if (n >= MOST) return ui.say(`${MOST} backups today already. Everything is safe on this device, and your next workout is backed up by itself.`);
    await sync(true);
    if (st.uid && st.at !== at) keep({ mb: { d, n: n + 1 } });
  }

  /* ---------- leaving ---------- */
  /* before the question: the last changes go up if they can, but nobody has to wait for a bad connection */
  async function lastTry(ms = 8000) {
    if (!navigator.onLine || st.kill || !todo(here()).any) return;
    leaving = true;
    await Promise.race([sync(), new Promise((ok) => setTimeout(ok, ms))]);
  }
  function stay() {
    leaving = false;
    wake(true);
  }
  /* always works, also without internet. remove = this device's data goes too */
  async function signOut(remove) {
    clearTimeout(timer);
    leaving = false;
    if (remove) {
      try {
        replace(null, []);
      } catch {
        return ui.say("This did not work. Nothing was changed.");
      }
      /* the emptied phone must never look like "everything was deleted" */
      keep({ ...forget(), dl: {}, dp: {} });
    }
    keep({ uid: "", mail: "", name: "", kill: 0, bye: 1 });
    err = "";
    show();
    if (lib) await lib.u.signOut(lib.auth).then(() => keep({ bye: 0 }), () => {});
    else {
      /* Google's code is not here: remove its saved sign-in by hand. bye makes sure of it next time */
      try {
        for (const k of Object.keys(store)) if (k.startsWith("firebase:")) store.removeItem(k);
        indexedDB.deleteDatabase("firebaseLocalStorageDb");
      } catch {}
    }
    if (remove) {
      back("bye");
      return ui.reload("Signing out…", true);
    }
    show();
    ui.say("Signed out. Everything is still on this device.");
  }
  /* the backup and the account entry in Firebase. Google wants a sign-in from the last minutes before it deletes an account,
     so that comes first: whoever closes that window has lost nothing */
  async function wipe(byPage) {
    ui.connecting?.(true);
    try {
      await work;
      await load();
      const user = lib.auth.currentUser;
      if (!user || user.uid !== st.uid) throw Error("sign");
      if (Date.now() - Date.parse(user.metadata.lastSignInTime) > 180000 || st.kill) {
        const r = await byGoogle(byPage, 2, () => lib.u.reauthenticateWithPopup(user, google()), () => lib.u.reauthenticateWithRedirect(user, google()));
        if (!r) return;
      }
      await erase(user);
    } catch (e) {
      if (!closed(e)) ui.say(wrong(e));
      else ui.say("Nothing was deleted.");
    } finally {
      ui.connecting?.(false);
      show();
    }
  }
  const wrong = (e) =>
    /mismatch/.test(e.code)
      ? "That was another Google account. Nothing was deleted."
      : /sign/.test(e.message) && !e.code
        ? "Please sign in again first. Nothing was deleted."
        : "The backup was not deleted. Check your internet and try again.";
  async function erase(user) {
    clearTimeout(timer);
    if (!st.kill) {
      const p = place(user.uid);
      /* another device can save a month at the same moment: look again until nothing is left */
      for (let left = 1, i = 0; left && i < 4; i++) {
        const b = lib.f.writeBatch(lib.db);
        (await lib.f.getDocs(p.months)).forEach((d) => b.delete(d.ref));
        b.delete(p.head);
        await b.commit();
        left = (await lib.f.getDocs(p.months)).size;
      }
      keep({ ...forget(), kill: 1 });
    }
    await endAccount();
  }
  async function endAccount() {
    try {
      /* another device may have finished this already */
      if (lib.auth.currentUser) await lib.auth.currentUser.delete().catch((e) => {
        if (!/user-not-found|token-expired/.test(e.code)) throw e;
      });
    } catch {
      return ui.say("Your backup is deleted, but your account entry is not yet. See Settings, Your data.");
    }
    await lib.u.signOut(lib.auth).catch(() => {});
    /* was stays: another account must ask before it gets this device's data */
    keep({ uid: "", mail: "", name: "", kill: 0, n: Math.max(st.n || 0, 1), t: Date.now() });
    show();
    ui.say("Your Google backup and account entry are deleted. Everything is still on this device.");
  }

  /* st and state are read fresh every time, so they can not go through Object.assign */
  Object.defineProperties(api, {
    st: { get: () => st },
    state: { get: () => (!st.uid ? "out" : work ? "work" : st.kill ? "kill" : err ? err : todo(here()).any ? (navigator.onLine ? "soon" : "offline") : "ok") },
  });
  return Object.assign(api, {
    test: { months, joinLog, joinBody, samePlan, hash },
    signIn,
    signOut,
    lastTry,
    stay,
    unsaved,
    wipe,
    sync,
    now: backUpNow,
    later,
    keep,
    /* a workout (its start time) or a day with measurements was deleted by the person. yes = false: the day is filled in again */
    drop(key, yes = true) {
      if (!st.was) return;
      const { [key]: a, ...dl } = st.dl || {},
        { [key]: b, ...dp } = st.dp || {};
      keep(yes ? { dl: { ...dl, [key]: Date.now() }, dp: { ...dp, [key]: 1 } } : { dl, dp });
    },
    backUpBody(on) {
      keep({ bo: on ? 1 : 0, bq: (st.bq || 0) + 1, bh: 0 });
      sync(true);
    },
    /* what happened before the page was loaded again, asked once */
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
      /* since version 58 the name of a plan counts too: that alone is not a change */
      if (st.pl && !st.pv) {
        const p = parse(get(PART.plan), {});
        keep({ pv: 1, ...(st.pl === hash(planText({ ...p, pw: "" })) ? { pl: hash(planText(p)) } : {}) });
      }
      /* this device lost its data but remembers the backup: join again, never delete the cloud copy */
      const had = Object.keys(st.h || {}).length > 1;
      if (st.rev && (parse(get(PART.plan), null) === null || (had && !Array.isArray(parse(get(LOG), null))) || (st.b && st.b !== bodyHash("") && !parse(get(PART.body), null)))) keep({ ...forget(), bo: st.bo, bq: st.bq, bh: st.bh });
      ended = ui.finished();
      addEventListener("online", () => wake());
      document.addEventListener("visibilitychange", () => document.hidden || wake());
      addEventListener("offline", show);
      if (st.wait) {
        const del = st.wait === 2;
        keep({ wait: 0 });
        ui.connecting(true);
        load()
          .then(() => lib.u.getRedirectResult(lib.auth))
          .then((r) => r && (del ? erase(r.user) : begin(r.user)))
          .catch((e) => ui.say(del ? wrong(e) : why(e)))
          .finally(() => (ui.connecting(false), show()));
      } else {
        wake(true);
        /* signed in before version 42, which did not remember the name: ask Google's code once */
        if (st.uid && st.name === undefined && navigator.onLine)
          load()
            .then(() => {
              const user = lib.auth.currentUser;
              if (user && user.uid === st.uid) keep({ name: nameOf(user) });
              show();
            })
            .catch(() => {});
      }
    },
  });
})();
