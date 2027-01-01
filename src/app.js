{
  const $ = (i) => document.getElementById(i),
    esc = (s) =>
      String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const KEY = "rep-coach-1",
    today = () => {
      const d = new Date();
      return (
        d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate()
      );
    };
  /* Exercise: g group, d the workouts it is in ('0' = every workout), first = kind: down | up | one (steady) | still | go (timers use hold), v = word for the lift */
  const G = [
    "Warm-up",
    "Cardio",
    "Abs",
    "Back",
    "Biceps",
    "Legs",
    "Shoulders",
    "Chest",
    "Triceps",
    "Forearms",
  ];
  const DAYS = {
    1: "Back + biceps",
    2: "Legs + shoulders",
    3: "Chest + triceps",
    4: "Workout 4",
    5: "Workout 5",
    6: "Workout 6",
    7: "Workout 7",
  };
  const base = [];
  const put0 = (g, d, sets, reps, rest, rows) =>
    rows.forEach(([name, first = "up", v, down = GymLib.speed(name)[0], hold = GymLib.speed(name)[1], up = GymLib.speed(name)[2]]) =>
      base.push({
        id: "p" + d + "-" + name.toLowerCase().replace(/[^a-z]+/g, "-"),
        name,
        g,
        d,
        first,
        v: v || "Lift",
        sets,
        reps: /still|go/.test(first) ? 1 : reps,
        down,
        hold,
        up,
        rest,
        n: base.length,
      }),
    );
  const steady = (u) => ["one", "", 0, 0, u],
    timer = (k, s) => [k, "", 0, s, 0];
  put0("Warm-up", "0", 1, 10, 10, [
    ["Normal walking", ...timer("go", 180)],
    ["Push-up", "down", "Push up"],
    ["Arm circles", ...steady(2)],
    ["Shoulder rolls", ...steady(2)],
    ["Hip circles", ...steady(2)],
  ]);
  put0("Cardio", "0", 1, 1, 60, [
    ["Cross trainer", ...timer("go", 600)],
    ["Cycling", ...timer("go", 600)],
  ]);
  put0("Cardio", "13", 1, 1, 60, [
    ["Treadmill", ...timer("go", 600)],
  ]);
  put0("Abs", "0", 3, 10, 30, [
    ["Russian twist", ...steady(2)],
    ["Mountain climber", ...steady(2)],
    ["Kickback", "up", "Kick"],
    ["Leg raise", "up"],
    ["Ball crunch", "up", "Crunch"],
    ["Plank", ...timer("still", 30)],
  ]);
  put0("Back", "1", 3, 10, 60, [
    ["Chin-up", "up", "Pull"],
    ["Lat pulldown", "up", "Pull"],
    ["Seated row", "up", "Pull"],
  ]);
  put0("Biceps", "1", 3, 10, 60, [
    ["Machine curl", "up", "Curl"],
    ["Preacher curl", "up", "Curl"],
    ["Dumbbell hammer curl", "up", "Curl"],
  ]);
  put0("Legs", "2", 3, 12, 60, [
    ["Lunges", "down", "Push up"],
    ["Machine squat", "down", "Push up"],
    ["Leg extension", "up", "Extend"],
    ["Prone leg curl", "up", "Curl"],
    ["Machine calf raise", "up"],
  ]);
  put0("Shoulders", "2", 3, 12, 60, [
    ["Machine shoulder press", "up", "Press"],
    ["Machine front shoulder press", "up", "Press"],
    ["Machine lateral raise", "up"],
    ["Dumbbell shrug", "up"],
  ]);
  put0("Chest", "3", 3, 12, 60, [
    ["Incline machine chest press", "up", "Press"],
    ["Decline machine chest press", "up", "Press"],
    ["Cable fly, low to high", "up", "Squeeze"],
    ["Pec deck", "up", "Squeeze"],
  ]);
  put0("Triceps", "3", 3, 12, 60, [
    ["Dumbbell overhead extension", "up", "Extend"],
    ["Cable push-down", "up", "Push"],
    ["Dips", "down", "Push up"],
  ]);
  put0("Forearms", "0", 3, 12, 45, [["Wrist curl", "up", "Curl"]]);
  /* added later: they come right after the exercise they were split from, and the others keep their places */
  const next0 = (id) => (base.at(-1).n = base.find((e) => e.id === id).n + 0.5);
  put0("Warm-up", "0", 1, 10, 10, [["Chest opener", "up", "Squeeze"]]);
  next0("p0-push-up");
  put0("Cardio", "13", 3, 1, 60, [["Farmer walk", ...timer("go", 60)]]);
  next0("p13-treadmill");
  /* two entries that each held two exercises: [old id, old name, the two new ones] */
  const SPLIT = [
    ["p0-push-up-chest-opener", "Push-up + chest opener", "p0-push-up", "p0-chest-opener"],
    ["p13-treadmill-or-farmer-walk", "Treadmill or farmer walk", "p13-treadmill", "p13-farmer-walk"],
  ];
  /* the plans a new person can start with, taken from the exercises above. People from before version 38 have no "st" and keep the whole list */
  const FIRST = {
    short: ["Normal walking", "Lat pulldown", "Seated row", "Machine curl", "Dumbbell hammer curl", "Machine squat", "Prone leg curl", "Machine shoulder press", "Machine lateral raise", "Incline machine chest press", "Pec deck", "Cable push-down", "Dumbbell overhead extension", "Plank"],
    own: [],
  };
  FIRST.full = [...FIRST.short, "Cycling", "Leg raise", "Chin-up", "Preacher curl", "Leg extension", "Machine calf raise", "Cable fly, low to high", "Dips"];
  const planBase = (st) => (st ? base.filter((e) => FIRST[st].includes(e.name)).map((e) => (e.name === "Normal walking" ? { ...e, name: "Walking" } : e)) : base),
    plan0 = () => planBase(st);
  const old0 = ["squat", "bench", "row", "curl", "plank"];
  const timed = (e) => e.first === "still" || e.first === "go",
    secs = (e, k) => (k === "one" ? e.up : k === "go" ? e.hold : e[k]);
  let st = "" /* the plan chosen at the start: short, full or own */,
    stAsk = false /* it can still be changed on Today */,
    own = {},
    done = {},
    mine1 = [] /* My plans: every saved plan except the one in use, [{ k: key, t: time, name, s: { st, own, nd, wd, names, pn } }] */,
    planId = "" /* the plan of the library that is in use */,
    was1Name = "" /* the name the person gave to the plan in use */,
    todo1 = {} /* checklist: what the person wants to do today, when it differs from the plan { exercise: [{ n: reps or seconds, w: kg }] } */,
    cur = "",
    dn = 1,
    nd = 3 /* how many different workouts the plan has, 1 to 7. They are done in turn, not tied to weekdays */,
    perWeek = 0 /* on how many days a week the person wants to train; 0 = not chosen yet: as many as there are workouts, until one of the two numbers is changed */,
    mode = "ear" /* ear = a voice leads, coach = the screen counts and waits, list = a checklist without any counting */,
    chg = 30,
    snd = true,
    voice = true,
    ownNames = {} /* day names typed by the person; other days are named by their exercises */,
    gord = [...G] /* order of the muscle groups */,
    who = "bella",
    day = today(),
    pend = new Set(),
    col = null,
    wt = {} /* weight for each exercise, always in kg */,
    unit = "kg",
    lenIs = "cm" /* unit for body measurements */,
    egs = {} /* examples chosen by the person for exercises with their own names */,
    fullOn = false /* the full-screen timer was opened and not closed */,
    lastAt = 0 /* when the last set was finished */,
    log = [];
  /* a workout that runs past midnight stays one workout: a new day starts only after 3 hours without a set */
  const RESTED = 3 * 3600e3;
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (FIRST[s.st]) [st, stAsk] = [s.st, !!s.stq];
    else if (!["rep-coach-1", "rep-coach-guide", "rep-coach-log"].some((k) => localStorage.getItem(k))) [st, stAsk] = ["short", true];
    own = s.own || {};
    cur = s.cur || cur;
    /* "tap" (count each rep yourself) was replaced by the checklist in version 45 */
    mode = !s.ear ? "ear" : s.mode === "tap" ? "list" : /^(ear|coach|list)$/.test(s.mode) ? s.mode : "ear";
    if (s.td && typeof s.td === "object") todo1 = s.td;
    chg = s.chg ?? 30;
    snd = s.snd ?? true;
    voice = s.voice ?? true;
    who = s.who || who;
    /* older versions saved the starting names too: those now follow the exercises */
    for (const k in s.names || {}) if (DAYS[k] && s.names[k] && (s.auto || s.names[k] !== DAYS[k])) ownNames[k] = String(s.names[k]);
    if (s.gord?.length === G.length && G.every((g) => s.gord.includes(g))) gord = s.gord;
    nd = Math.min(7, Math.max(1, Math.round(+s.nd) || 3));
    perWeek = Math.min(7, Math.max(0, Math.round(+s.wd) || 0));
    if (Array.isArray(s.my)) mine1 = s.my.filter((m) => m?.k && m.s?.own);
    planId = typeof s.pn === "string" ? s.pn : "";
    was1Name = s.pw || "";
    dn = Math.min(s.dn || 1, nd);
    done = s.done || {};
    wt = s.wt || {};
    unit = s.unit === "lb" ? "lb" : "kg";
    lenIs = s.len === "in" ? "in" : "cm";
    if (s.eg && typeof s.eg === "object") egs = s.eg;
    fullOn = !!s.full;
    lastAt = s.at || 0;
    if (!s.sp) split();
    /* once on each device: exercises that still have the old speed for everything (2, 1, 1) get their usual speed */
    if (!s.tp)
      for (const e of Object.values(own)) if (/^(up|down)$/.test(e.first) && e.name && e.down === 2 && e.hold === 1 && e.up === 1) [e.down, e.hold, e.up] = GymLib.speed(e.name);
    if (s.day !== day) {
      if (s.day && Date.now() - lastAt < RESTED) day = s.day;
      else roll();
    }
  } catch {}
  /* done once on each device: changes made to the old entry are kept, and so are its old sets in the history */
  function split() {
    for (const [old, name, a, b] of SPLIT) {
      const [x, y] = [a, b].map((i) => base.find((e) => e.id === i));
      for (const id of [old, ...Object.keys(own).filter((i) => i !== old && own[i].name === name)]) {
        const was = own[id];
        /* renamed by the person: it is their own exercise now, so nothing is added next to it */
        if (was?.name && was.name !== name) {
          own[a] = { ...x, gone: true };
          own[b] = { ...y, gone: true };
          continue;
        }
        const [i, j] = id === old ? [a, b] : [id, id + "-b"];
        if (was) {
          const { g, d, n, gone } = { ...x, ...was },
            two = { ...y, id: j, g, d, n: n + 0.5 };
          if (!timed(y)) Object.assign(two, { sets: was.sets ?? y.sets, reps: was.reps ?? y.reps, rest: was.rest ?? y.rest });
          if (gone) two.gone = true;
          own[i] = { ...x, ...was, id: i, name: x.name };
          own[j] = two;
          if (i !== id) delete own[id];
        }
        if (done[id]) {
          done[i] = done[id];
          if (done[id] >= (was?.sets ?? x.sets)) done[j] = own[j]?.sets ?? y.sets;
          if (i !== id) delete done[id];
        }
        if (cur === id) cur = i;
      }
    }
  }
  function roll() {
    /* on a new day the next workout comes up, once something of the current one was done.
       A warm-up that is in every workout does not count, an exercise shared by two of them does */
    const m = [...plan0().map((e) => ({ ...e, ...own[e.id] })), ...Object.values(own)];
    if (m.some((e) => e.d && e.d !== "0" && e.d.includes(dn) && done[e.id]))
      dn = (dn % nd) + 1;
    done = {};
    todo1 = {};
    cur = "";
  }
  /* tells cloud.js that something changed, so the Google backup can follow */
  const changed1 = () => GymCloud.later();
  const save = () => {
    if (GymCloud.frozen) return;
    changed1();
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          st: st || undefined,
          stq: stAsk || undefined,
          own,
          done,
          td: Object.keys(todo1).length ? todo1 : undefined,
          cur,
          dn,
          nd,
          wd: perWeek || undefined,
          my: mine1.length ? mine1 : undefined,
          pn: planId || undefined,
          pw: was1Name || undefined,
          mode,
          chg,
          ear: 1,
          sp: 1,
          tp: 1,
          snd,
          voice,
          who,
          names: ownNames,
          auto: 1,
          gord,
          wt,
          unit,
          len: lenIs,
          eg: egs,
          full: fullOn,
          at: lastAt,
          day,
        }),
      );
    } catch {}
  };
  /* history: kept apart from the plan, so clearing today's progress never touches it */
  const LOG = "rep-coach-log",
    LB = 0.45359237,
    round1 = (v) => Math.round(v * 10) / 10,
    shown = (kg) => (unit === "lb" ? kg / LB : kg),
    toKg = (v) => (unit === "lb" ? v * LB : v),
    fmtW = (kg) => round1(shown(kg)) + " " + unit;
  try {
    const x = JSON.parse(localStorage.getItem(LOG) || "[]");
    if (Array.isArray(x)) log = x.filter((w) => w && w.a && Array.isArray(w.s) && w.s.length);
  } catch {}
  let lastSets = {};
  function saveLog() {
    lastSets = {};
    if (GymCloud.frozen) return;
    changed1();
    try {
      localStorage.setItem(LOG, JSON.stringify(log));
    } catch {
      tell1("This device has no room to save your history. Delete old workouts in History.");
    }
  }
  const hasW = (e) => !timed(e) && (wt[e.id] > 0 || !/Warm-up|Cardio|Abs/.test(e.g)),
    lastSet = (id) => {
      if (!(id in lastSets)) {
        lastSets[id] = null;
        for (let i = log.length - 1; i >= 0 && !lastSets[id]; i--)
          lastSets[id] = log[i].s.findLast?.((s) => s.i === id) || [...log[i].s].reverse().find((s) => s.i === id) || null;
      }
      return lastSets[id];
    },
    todays = () => log.find((w) => w.d === day && w.n === dn);
  /* got = reps or seconds really done; nothing = the whole set was marked as done */
  /* o: from the checklist { w: weight in kg, k: which circle, t: time } */
  function record(e, got, o) {
    const t = o?.t || Date.now(),
      n = got ?? (timed(e) ? e.hold : e.reps);
    let w = todays();
    if (!w) {
      const long = timed(e) ? n : n * order(e).reduce((a, k) => a + secs(e, k), 0);
      w = { d: day, n: dn, name: dayName(dn), a: t - long * 1000, z: t, s: [] };
      log.push(w);
    }
    w.z = lastAt = t;
    /* what the whole day asked for, so Profile can tell how much of it was done */
    w.pl = Object.fromEntries(all().map((x) => [x.id, x.sets]));
    w.s.push({ i: e.id, x: e.name, g: e.g, [timed(e) ? "q" : "r"]: n, w: o ? o.w : hasW(e) ? wt[e.id] || 0 : 0, t, ...(o ? { k: o.k } : {}) });
    /* ticks can come long after the exercise, so they do not tell how long the workout was */
    if (o) w.c = 1;
    saveLog();
  }
  function unrecord(e, set) {
    const w = todays();
    if (!w) return;
    const i = set ? w.s.indexOf(set) : w.s.map((s) => s.i).lastIndexOf(e.id);
    if (i >= 0) w.s.splice(i, 1);
    if (w.s.length) w.e = Date.now();
    else {
      log = log.filter((x) => x !== w);
      GymCloud.drop(w.a);
    }
    saveLog();
  }
  /* days: an exercise keeps days above nd, so they come back when the plan gets longer again */
  const dayKeys = () => Array.from({ length: nd }, (_, i) => String(i + 1)),
    visDays = (e) => dayKeys().filter((k) => e.d === "0" || e.d.includes(k));
  /* every exercise, in order */
  const everyOf = (st, own) => {
    const m = {};
    for (const e of planBase(st)) m[e.id] = e;
    for (const i in own)
      if (!old0.includes(i))
        m[i] = { g: "Warm-up", d: "0", v: "Lift", ...own[i] };
    return Object.values(m)
      .filter((e) => !e.gone)
      .sort((a, b) => gord.indexOf(a.g) - gord.indexOf(b.g) || a.n - b.n);
  };
  const every = () => everyOf(st, own);
  const planOf = (k) => every().filter((e) => e.d === "0" || e.d.includes(k)),
    /* a day is named after the muscles it trains: up to three, or the two with the most exercises when there are more */
    autoName = (k, l = planOf(k)) => {
      const
        n = (g, x) => x.filter((e) => e.g === g).length,
        pick = (gs, x) => gs.filter((g) => n(g, x)),
        some = l.filter((e) => e.d !== "0");
      let t = pick(["Back", "Biceps", "Legs", "Shoulders", "Chest", "Triceps"], l);
      if (t.length > 3) t = t.sort((a, b) => n(b, l) - n(a, l) || gord.indexOf(a) - gord.indexOf(b)).slice(0, 2);
      if (!t.length) t = pick(["Abs", "Forearms"], some);
      if (!t.length) t = pick(["Cardio"], some);
      if (!t.length) return "Workout " + k;
      /* the same order as on the page */
      t.sort((a, b) => gord.indexOf(a) - gord.indexOf(b));
      t = t.map((g, i) => (i ? g.toLowerCase() : g));
      return t.length > 1 ? t.slice(0, -1).join(", ") + " + " + t.at(-1) : t[0];
    },
    dayName = (k) => ownNames[k] || autoName(k),
    all = () => planOf(dn),
    finished = () => {
      const l = all();
      return l.length > 0 && l.every((x) => (done[x.id] || 0) >= x.sets);
    };
  const ex = () =>
    all().find((e) => e.id === cur) ||
    all().find((e) => (done[e.id] || 0) < e.sets) ||
    all()[0];
  const after = (id) => {
    const l = all(),
      i = l.findIndex((e) => e.id === id);
    return [...l.slice(i), ...l.slice(0, i)].find(
      (x) => (done[x.id] || 0) < x.sets,
    );
  };

  /* the person's music comes from another app, such as Spotify */
  const ownApp = () => mp.src === "app";
  /* sound */
  let ac, lock;
  function wake() {
    if (ownApp())
      try {
        navigator.audioSession.type = "ambient"; /* iPhone: play together with other apps */
      } catch {}
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
    } catch {}
    stayOn();
  }
  /* the screen does not go dark */
  function stayOn() {
    try {
      if (!lock || lock.released)
        navigator.wakeLock?.request("screen").then(
          (l) => (lock = l),
          () => {},
        );
    } catch {}
  }
  function beep(f, len = 0.13, at = 0, v = 0.5) {
    if (!snd || !ac) return;
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime + at;
    o.frequency.value = f;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + len);
  }
  /* speaks recorded lines, one after another. later = wait for the line now playing */
  let talk = [],
    talkEnd = 0;
  function say(keys, later) {
    if (!voice || mode === "ear") return;
    speak(keys, later);
  }
  function voiceBuf() {
    if (vbuf) return vbuf;
    vbuf = ac.createBuffer(1, vo.length, SR);
    vbuf.getChannelData(0).set(vo);
    return vbuf;
  }
  /* another app's music cannot be turned down, so over it the coach speaks louder: quiet parts are lifted, peaks are held */
  let loud = null;
  function voiceOut() {
    if (!ownApp()) return ac.destination;
    if (loud) return loud;
    const c = ac.createDynamicsCompressor(),
      g = ac.createGain(),
      w = ac.createWaveShaper(),
      f = new Float32Array(2049);
    /* straight up to 0.7, then bends so it never passes 0.97 */
    for (let i = 0; i < 2049; i++) {
      const x = (i / 1024 - 1) * 2,
        a = Math.abs(x);
      f[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27));
    }
    w.curve = f;
    c.threshold.value = -24;
    c.knee.value = 6;
    c.ratio.value = 12;
    c.attack.value = 0.002;
    c.release.value = 0.12;
    g.gain.value = LOUD / 2; /* the curve covers -2 to 2 */
    c.connect(g).connect(w).connect(ac.destination);
    return (loud = c);
  }
  function speak(keys, later) {
    if (!ac || !vo) return;
    voiceBuf();
    let at = ac.currentTime + 0.03;
    if (later) at = Math.max(at, talkEnd);
    else {
      for (const s of talk)
        try {
          s.stop();
        } catch {}
      talk = [];
    }
    for (const k of keys)
      if (vi[k]) {
        const s = ac.createBufferSource();
        s.buffer = vbuf;
        s.connect(voiceOut());
        s.start(at, vi[k][0], vi[k][1] + 0.05);
        talk.push(s);
        at += vi[k][1] + 0.07;
      }
    talk = talk.slice(-12);
    talkEnd = at;
  }
  /* the word for each part of a rep. The voice leads the movement; the count is on the screen */
  const wordOf = (e, k) => ({ down: /Pull|Lift|Curl|Push up|Press/.test(e.v || "Lift") ? "lower" : "return", hold: "hold", up: slug(e.v || "Lift") })[k];
  /* "Last one" is said at the end of the rep before the final one. A short push gets a little more time, so the words fit before the next beat. Gives the seconds of that part, and how long before its end the words start */
  function lastOne(e, k, n) {
    const l = vi?.["last-one"];
    if (!l || e.reps < 2) return null;
    const w = vi[k === "one" ? e.reps - 1 : wordOf(e, k)],
      before = l[1] + 0.1;
    return { s: Math.max(n, 0.05 + (w ? w[1] : 0) + 0.1 + before), before };
  }
  function cue(p) {
    p.said = false;
    if (p.k === "down") beep(330);
    if (p.k === "up" || p.k === "one") beep(880);
    if (/down|up/.test(p.k)) say([wordOf(ex(), p.k)]);
    if (p.k === "go") {
      beep(880, 0.3);
      say(["go"]);
    }
    if (p.k === "hold") {
      beep(580, 0.1);
      beep(580, 0.1, 0.14);
      say(["hold"]);
    }
  }

  /* run: q = phases, i = index, end = clock time the phase ends */
  let run = null,
    reps = 0,
    lastSec = -1,
    lastTick = 0;
  const now = () => Date.now();
  const order = (e) =>
    ({
      up: ["up", "hold", "down"],
      down: ["down", "hold", "up"],
      one: ["one"],
      still: ["hold"],
      go: ["go"],
    })[e.first].filter((k) => secs(e, k) > 0);
  function begin(q) {
    run = { q, i: 0, end: now() + q[0].s * 1000, left: 0, paused: false };
    lastTick = now();
    lastSec = -1;
    cue(q[0]);
    draw();
  }
  function start() {
    const e = ex();
    if (!e) return;
    if ((done[e.id] || 0) >= e.sets) done[e.id] = 0;
    musicGo();
    reps = 0;
    const q = [{ k: "ready", s: 5, rep: 1 }];
    let o = order(e);
    if (!o.length) o = ["up"];
    for (let r = 1; r <= e.reps; r++)
      o.forEach((k, j) => {
        const last = j === o.length - 1 && !timed(e),
          s = secs(e, k) || 1,
          x = last && r === e.reps - 1 && voice ? lastOne(e, k, s) : null;
        q.push({ k, s: x ? x.s : s, rep: r, last, before: x?.before });
      });
    begin(q);
  }
  function count(quiet) {
    reps++;
    if (!quiet) say(reps === ex().reps - 1 ? [reps, "last-one"] : [reps]);
    if (!voice) beep(1040, 0.08);
  }
  function finish() {
    const e = ex(),
      /* the time was up while the phone slept: the rest began then, not now */
      late = run && !run.paused && timed(e) ? Math.max(0, now() - run.end) : 0;
    record(
      e,
      !run
        ? undefined
        : timed(e)
          ? Math.max(1, Math.round(e.hold - Math.max(0, run.paused ? run.left : run.end - now()) / 1000))
          : reps || undefined,
    );
    done[e.id] = (done[e.id] || 0) + 1;
    let r = e.rest;
    if (done[e.id] >= e.sets) {
      const n = after(e.id);
      if (n) cur = n.id;
      else r = 0;
    }
    save();
    run = null;
    reps = 0;
    beep(660, 0.15);
    beep(990, 0.3, 0.17);
    if (mode === "ear") r = 0;
    if (r) {
      begin([{ k: "rest", s: r }]);
      run.end -= late;
    }
    const next = after(e.id) ? named(ex()) : ["workout-complete-well-done"];
    say(["set-done", ...(r && cur === e.id ? resting(r) : next)], true);
    if (!after(e.id)) musicEnd(5000);
    list();
    draw();
  }
  function step() {
    const p = run.q[run.i];
    if (p.k === "rest") {
      run = null;
      beep(880, 0.15);
      beep(880, 0.15, 0.2);
      beep(1175, 0.4, 0.4);
      say(["rest-over"]);
      draw();
      return;
    }
    if (p.last) count(p.k !== "one" || p.before);
    if (run.i + 1 >= run.q.length) return finish();
    run.i++;
    run.end += run.q[run.i].s * 1000;
    lastSec = -1;
    cue(run.q[run.i]);
    draw();
  }
  function tick() {
    mixer();
    keepRun();
    if (run?.ear) return sync();
    const t = now(),
      gap = t - lastTick;
    lastTick = t;
    if (day !== today() && !run && t - lastAt > RESTED) {
      roll();
      day = today();
      save();
      list();
      draw();
    }
    if (!run || run.paused) return;
    const p = run.q[run.i];
    /* reps wait for the person after the phone slept; a timed exercise follows the clock */
    if (gap > 2000 && !/rest|tap/.test(p.k) && !timed(ex())) {
      run.left = Math.max(200, run.end - t + gap);
      run.paused = true;
      draw();
      return;
    }
    if (p.before && !p.said && t >= run.end - p.before * 1000 && t < run.end) {
      p.said = true;
      say(["last-one"], true);
    }
    if (t >= run.end) step();
    else {
      const s = Math.ceil((run.end - t) / 1000);
      if (s !== lastSec) {
        if (
          lastSec > 0 &&
          ((/ready|rest|go/.test(p.k) && s <= 3) ||
            (p.k === "hold" && (s <= 3 || s % 10 === 0)))
        )
          beep(500, 0.06, 0, 0.25);
        lastSec = s;
        draw();
      }
      ring();
    }
  }
  function ring() {
    let f = 0;
    if (run) {
      const p = run.q[run.i];
      f = 1 - (run.paused ? run.left : run.end - now()) / (p.s * 1000);
    }
    $("ring").setAttribute(
      "stroke-dashoffset",
      100 - 100 * Math.min(1, Math.max(0, f)),
    );
    if (fullShown) $("flBar").style.transform = `scaleX(${Math.min(1, Math.max(0, f))})`;
  }
  const hasHold = (e) => e.first !== "one" && e.hold > 0;
  const mmss = (s) =>
    s >= 60
      ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0")
      : s;
  /* one plain sentence for every moment: what to do now */
  let msg = ""; /* news about the voice, shown in Earbuds mode */
  const secsText = (n) => n + (n === 1 ? " second" : " seconds");
  /* "rep-coach-guide": "2" = tour seen, colours not yet; "1" = both. The first set names the colours, also for someone new who skipped the tour. */
  const GUIDE = "rep-coach-guide";
  let teach = false,
    taught = false;
  try {
    teach = localStorage.getItem(GUIDE) === "2" || (stAsk && !log.length && !localStorage.getItem(GUIDE));
  } catch {}
  function teachColours(on) {
    teach = on;
    taught = false;
    try {
      localStorage.setItem(GUIDE, on ? "2" : "1");
    } catch {}
  }
  /* the look: light, dark or "" (as the device), and the theme color. index.html sets it again at every start */
  const LOOK = "rep-coach-look",
    root = document.documentElement;
  let accent = root.dataset.accent || "yellow",
    lookM = "";
  try {
    lookM = JSON.parse(localStorage.getItem(LOOK))?.m || "";
  } catch {}
  function setLook(m, t) {
    lookM = m;
    accent = t;
    changed1();
    m ? (root.dataset.theme = m) : delete root.dataset.theme;
    t === "yellow" ? delete root.dataset.accent : (root.dataset.accent = t);
    try {
      localStorage.setItem(LOOK, JSON.stringify({ m, t: t === "yellow" ? "" : t }));
    } catch {}
    settingsPage();
    draw();
  }
  const teaching = (e, k) => teach && !timed(e) && !run?.paused && /^(down|hold|up)$/.test(k);
  function tell(e, p, k, fin) {
    if (run?.paused) return "Tap Resume when you are ready to carry on.";
    if (k === "idle") {
      if (fin) return "You finished every set for today. Well done!";
      if (mode === "ear")
        return msg || (ownApp() ? "The coach speaks over your music. Keep this app open and the screen on." : "") || "A voice leads every set and rest, so pocket your phone. Press an earbud to pause, twice to skip.";
      return "Tap Start set, then follow the screen. It counts for you and times your rest.";
    }
    return {
      ready: "Get into position. The set starts at 0.",
      down: "Go slowly for " + secsText(e.down) + ".",
      hold: timed(e) ? "Stay still until the time is up." : "Stay still for " + secsText(e.hold) + ".",
      up: "Steady effort for " + secsText(e.up) + ".",
      one: "One full movement for each count.",
      go: "Keep moving until the time is up.",
      rest: run?.ear ? "Catch your breath. The next set starts by itself." : "Catch your breath. Tap Start set after the beep.",
    }[k];
  }
  let pic = ""; /* the exercise picture now on screen */
  function draw() {
    const e = ex(),
      p = run && run.q[run.i],
      k = p ? p.k : "idle",
      S = $("stage");
    S.dataset.k = k;
    const set = (i, t) => {
      if ($(i).textContent !== String(t)) $(i).textContent = t;
    };
    $("hint").hidden = $("eg").hidden = !e;
    if (!e) {
      $("pic").innerHTML = pic = "";
      set("name", "No exercises yet");
      set("setline", "Add one to your plan to begin");
      set("word", "");
      set("num", "0");
      set("sub", "reps");
      set("main", "Add exercise");
      $("a").hidden = $("b").hidden = true;
      set("upnext", "");
      $("live").hidden = true;
      $("weight").hidden = true;
      delete S.dataset.w;
      drawFull(null, "idle", 0);
      ring();
      return;
    }
    const d = done[e.id] || 0,
      fin = !run && all().every((x) => (done[x.id] || 0) >= x.sets),
      s = run
        ? Math.max(
            0,
            Math.ceil((run.paused ? run.left : run.end - now()) / 1000),
          )
        : 0;
    const looks = e.g + e.name + egOf(e);
    if (pic !== looks) {
      pic = looks;
      $("pic").innerHTML = picOf(e.name, e.g);
    }
    set("name", (k === "rest" ? "Next: " : "") + e.name);
    set(
      "setline",
      fin
        ? "All sets finished"
        : d >= e.sets
          ? "Finished, tap Start to repeat"
          : `${e.g}, set ${d + 1} of ${e.sets}` + (run && k !== "rest" && hasW(e) && wt[e.id] ? ", " + fmtW(wt[e.id]) : ""),
    );
    const one = timed(e) && /hold|go/.test(k),
      V = e.v || "Lift";
    const t1 = tell(e, p, k, fin),
      nameIt = teaching(e, k);
    if (nameIt) taught = true;
    else if (taught && (k === "rest" || k === "idle")) teachColours(false);
    set("hint", nameIt ? { down: "Dark: ", hold: "Red: ", up: accent[0].toUpperCase() + accent.slice(1) + ": " }[k] + t1[0].toLowerCase() + t1.slice(1) : t1);
    $("hint").className = nameIt ? "teach" : "";
    set(
      "word",
      run?.paused
        ? "Paused"
        : {
            idle: fin ? "Workout done" : "Ready?",
            ready: "Get set",
            down: /Pull|Lift|Curl|Push up|Press/.test(V)
              ? "Lower"
              : "Return",
            hold: "Hold",
            up: V,
            one: "Move",
            go: "Keep going",
            rest: "Rest",
          }[k],
    );
    set(
      "num",
      k === "idle"
        ? timed(e)
          ? mmss(e.hold)
          : e.reps
        : k === "ready" || k === "rest" || one
          ? mmss(s)
          : p.rep,
    );
    $("num").className =
      "big" + (["", " mid", " long"][Math.min(2, Math.max(0, $("num").textContent.length - 3))]);
    set(
      "sub",
      k === "idle"
        ? timed(e)
          ? e.hold < 60
            ? "seconds"
            : "minutes"
          : e.reps === 1
            ? "rep"
            : "reps"
        : k === "ready" || k === "rest" || one
          ? s < 60
            ? "seconds"
            : "minutes"
          : `of ${e.reps}, ${s}s left`,
    );
    set(
      "main",
      !run
        ? fin
          ? "Finish workout"
          : "Start set"
        : run.paused
          ? "Resume"
          : "Pause",
    );
    $("a").hidden = false;
    $("b").hidden = !run && !d;
    set(
      "a",
      k === "idle"
        ? fin
          ? "Repeat this exercise"
          : d >= e.sets
          ? "Next exercise"
          : "Mark set as done"
        : one
          ? "Restart timer"
          : k === "rest"
            ? run.ear
              ? "Stop workout"
              : "Add 15 seconds"
            : k === "ready"
              ? "Skip countdown"
              : "Repeat last rep",
    );
    set(
      "b",
      k === "idle"
        ? "Undo a set"
        : k === "rest"
          ? "Skip rest"
          : k === "ready"
            ? "Cancel"
            : "End set",
    );
    const l = all(),
      at = l.findIndex((x) => x.id === e.id),
      then = [...l.slice(at + 1), ...l.slice(0, at)].find((x) => (done[x.id] || 0) < x.sets);
    set("upnext", then && k !== "rest" ? "Next exercise: " + then.name : "");
    const showW = hasW(e) && (k === "rest" || (k === "idle" && !fin));
    $("weight").hidden = !showW;
    showW ? (S.dataset.w = "") : delete S.dataset.w;
    if (showW) {
      const was = lastSet(e.id);
      set("wNum", wt[e.id] ? fmtW(wt[e.id]) : "Add weight");
      set("wLast", was ? "Last set: " + (was.w ? `${was.r} × ${fmtW(was.w)}` : was.r + " reps") : "Tap to type it");
      $("wDown").disabled = !wt[e.id];
    }
    /* small bar on the other pages while a rest or set is going */
    $("live").hidden = !run || page === "workout";
    if (run) set("liveT", (run.paused ? "Paused" : k === "rest" ? "Rest " + mmss(s) : "Set in progress"));
    drawFull(e, k, s);
    ring();
    if (!run || !$("ins").hidden) drawIns();
  }
  function press() {
    if (!ex()) return go("plan/add");
    if (run?.ear) {
      run.paused ? earOn() : earOff();
      return;
    }
    if (!run && finished()) return go("today");
    begins();
  }
  /* starts a set, or pauses or resumes */
  function begins() {
    if (!run && mode === "ear") return earStart();
    wake();
    if (!run) return start();
    const p = run.q[run.i];
    if (run.paused) {
      run.end = now() + run.left;
      run.paused = false;
      lastTick = now();
    } else {
      run.left = run.end - now();
      run.paused = true;
    }
    draw();
  }
  $("main").onclick = $("dial").onclick = press;
  /* keyboard: Space works like the big button */
  document.addEventListener("keydown", (v) => {
    if (
      v.code !== "Space" ||
      v.repeat ||
      page !== "workout" ||
      document.querySelector("dialog[open]") ||
      v.target.closest?.("button,input,select")
    )
      return;
    v.preventDefault();
    press();
  });
  $("a").onclick = () => {
    if (run?.ear) return earA();
    if (mode !== "ear") wake();
    if (!run) {
      const e = ex();
      if (!e) return;
      if (finished()) return begins();
      if ((done[e.id] || 0) < e.sets) finish();
      else {
        cur =
          after(e.id)?.id ||
          all()[
            (all().indexOf(all().find((x) => x.id === e.id)) + 1) %
              all().length
          ].id;
        save();
        list();
        draw();
      }
      return;
    }
    const p = run.q[run.i];
    if (p.k === "rest") {
      p.s += 15;
      run.paused ? (run.left += 15000) : (run.end += 15000);
    } else if (p.k === "ready") {
      run.paused = false;
      run.end = now();
      step();
      return;
    } else {
      const r = Math.max(1, p.rep - 1);
      reps = r - 1;
      run.i = run.q.findIndex((x) => x.rep === r && x.k !== "ready");
      run.paused = false;
      run.end = now() + run.q[run.i].s * 1000;
      lastSec = -1;
      cue(run.q[run.i]);
    }
    draw();
  };
  $("b").onclick = () => {
    if (run?.ear) return earB();
    if (!run) {
      const e = ex();
      done[e.id] = Math.max(0, (done[e.id] || 0) - 1);
      unrecord(e);
      save();
      list();
      draw();
      return;
    }
    const k = run.q[run.i].k;
    if (k === "rest" || k === "ready" || (!reps && !timed(ex()))) {
      run = null;
      reps = 0;
      draw();
    } else finish();
  };
  setInterval(tick, 60);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && run && (!run.ear || ownApp())) wake();
    if (!document.hidden) {
      catchUp();
      tick();
    }
  });

  /* a running timer is also written down, so it goes on when the phone closes the app */
  const RUN = "rep-coach-run";
  let kept2 = null;
  function keepRun() {
    const e = run && ex(),
      p = run?.q[run.i];
    let x = null;
    if (e && timed(e) && /ready|go|hold/.test(p.k) && !(run.ear && run.counted)) {
      const ms = (run.paused ? run.left : run.end - now()) + (p.k === "ready" ? e.hold * 1000 : 0);
      x = { id: e.id, day, set: done[e.id] || 0, hold: e.hold, end: now() + ms, left: run.paused ? ms : 0 };
    }
    if (!x && !kept2) return;
    if (x && kept2 && x.id === kept2.id && x.set === kept2.set && !x.left === !kept2.left && Math.abs(x.left ? x.left - kept2.left : x.end - kept2.end) < 1000) return;
    kept2 = x;
    try {
      x ? localStorage.setItem(RUN, JSON.stringify(x)) : localStorage.removeItem(RUN);
    } catch {}
  }
  function openRun() {
    let x = null;
    try {
      x = JSON.parse(localStorage.getItem(RUN) || "null");
      localStorage.removeItem(RUN);
    } catch {}
    const e = x && all().find((e) => e.id === x.id);
    if (!e || run || !timed(e) || x.day !== day || (done[e.id] || 0) !== x.set || e.hold !== x.hold || !(x.end > now() - RESTED)) return;
    cur = e.id;
    run = { q: [{ k: order(e)[0], s: e.hold, rep: 1 }], i: 0, end: x.end, left: x.left, paused: !!x.left };
    lastTick = now();
    lastSec = -1;
    if (!run.paused && run.end <= now()) {
      finish();
      tell1(`Your time for ${e.name} is up. The set is saved.`);
    }
  }

  /* earbuds: each set and its rest is one real audio track, so it keeps playing with the phone locked.
 Lines are recorded whole ("Set two of three") so they sound natural; joined words are only the fallback */
  const SR = 22050,
    LOUD = 1.8,
    fileAu = new Audio();
  /* the same controls as an audio file, but played piece by piece with Web Audio. An audio file would stop the music of another app; this does not claim the sound */
  class MixAu extends EventTarget {
    constructor() {
      super();
      Object.assign(this, { ev: [], dur: 0, paused: true, ended: false, pos: 0, from: 0, nodes: [], url: "" });
    }
    get src() {
      return this.url;
    }
    set src(u) {
      this.halt();
      Object.assign(this, { url: u, paused: true, ended: false, pos: 0 });
    }
    get currentTime() {
      return this.paused ? this.pos : Math.min(this.dur, Math.max(this.pos, ac.currentTime - this.from));
    }
    set currentTime(t) {
      this.halt();
      this.pos = Math.min(this.dur, Math.max(0, t));
      this.ended = false;
      if (!this.paused) this.lay();
    }
    play() {
      wake();
      if (!ac) return Promise.reject(new Error("no sound"));
      if (!this.paused) return Promise.resolve();
      if (this.ended) this.pos = 0;
      this.paused = this.ended = false;
      this.lay();
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    }
    pause() {
      if (this.paused) return;
      this.pos = this.currentTime;
      this.paused = true;
      this.halt();
      this.dispatchEvent(new Event("pause"));
    }
    halt() {
      for (const n of this.nodes) {
        n.onended = null;
        try {
          n.stop();
        } catch {}
      }
      this.nodes = [];
    }
    /* everything that is still to come, from this.pos on */
    lay() {
      const t0 = ac.currentTime + 0.05,
        p = this.pos;
      this.from = t0 - p;
      for (const [at, k, f, l, v] of this.ev) {
        const len1 = k === null ? l : vi[k] ? vi[k][1] + 0.05 : 0,
          late = Math.max(0, p - at);
        if (late >= len1) continue;
        const t = t0 + Math.max(0, at - p);
        let n;
        if (k === null) {
          const g = ac.createGain();
          n = ac.createOscillator();
          n.frequency.value = f;
          g.gain.setValueAtTime(v * 1.4, t);
          g.gain.linearRampToValueAtTime(0, t + len1 - late);
          n.connect(g).connect(ac.destination);
          n.start(t);
          n.stop(t + len1 - late);
        } else {
          n = ac.createBufferSource();
          n.buffer = voiceBuf();
          n.connect(voiceOut());
          n.start(t, vi[k][0] + late, len1 - late);
        }
        this.nodes.push(n);
      }
      /* a silent source marks the end */
      const z = ac.createConstantSource();
      z.offset.value = 0;
      z.connect(ac.destination);
      z.start(t0);
      z.stop(t0 + Math.max(0.01, this.dur - p));
      z.onended = () => {
        this.nodes = [];
        this.pos = this.dur;
        this.paused = this.ended = true;
        this.dispatchEvent(new Event("ended"));
      };
      this.nodes.push(z);
    }
  }
  const mixAu = new MixAu();
  let au = fileAu;
  let vo = null,
    vi = null,
    vbuf = null,
    vload = null,
    cache = {};
  const NOVOICE = "The voice did not load. Check your internet and tap Start again, or use Coach me.";
  /* assets/voices/<id>.js holds one voice. To add one, put its file there, list it here and in sw.js */
  const VOICES = [
    ["bella", "Bella", "Female, high energy"],
    ["grace", "Grace", "Female, warm"],
    ["leo", "Leo", "Male, high energy"],
    ["max", "Max", "Male, steady"],
  ];
  if (!VOICES.some((v) => v[0] === who)) who = "bella";
  const inbox = {};
  window.GymVoice = (id, index, mp3) => (inbox[id] = [index, mp3]);
  const fetchVoice = (id) =>
    new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = "assets/voices/" + id + ".js";
      s.onload = () => {
        s.remove();
        const got = inbox[id];
        delete inbox[id];
        got ? ok(got) : no();
      };
      s.onerror = () => {
        s.remove();
        no();
      };
      document.head.append(s);
    });
  async function decodeVoice(id) {
    const [index, mp3] = await fetchVoice(id),
      raw = atob(mp3),
      bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const c = new (
      window.OfflineAudioContext || window.webkitOfflineAudioContext
    )(1, 1, SR);
    const sound = await new Promise((ok, no) => c.decodeAudioData(bytes.buffer, ok, no));
    return [index, sound.getChannelData(0)];
  }
  function useVoice([index, sound]) {
    vi = index;
    vo = sound;
    vbuf = null;
  }
  function loadVoice() {
    return (vload =
      vload ||
      (async () => {
        try {
          const id = who,
            v = await decodeVoice(id);
          if (id === who) useVoice(v);
        } catch {
          vload = null;
          msg = NOVOICE;
          if (!run) draw();
        }
      })());
  }
  let wanted = "";
  async function pickVoice(id) {
    wanted = id;
    wake();
    try {
      const v = id === who && vo ? null : await decodeVoice(id);
      if (wanted !== id) return;
      if (v) useVoice(v);
      who = id;
      msg = "";
      save();
      list();
      draw();
      if (run) $("note").textContent = "The new voice starts with your next set.";
      else speak(["hello"]);
    } catch {
      if (wanted === id) $("note").textContent = "That voice did not load. Check your internet and try again.";
    }
  }
  $("who").onclick = (v) => {
    const b = v.target.closest("[data-w]");
    if (b) pickVoice(b.dataset.w);
  };
  const slug = (t) =>
      t
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    /* the recorded name; "DB curls" is said as the exercise it means, "Dumbbell curl" */
    clip = (e) => {
      const k = [e.name, byKey.get(nameKey(e.name))?.name].map((n) => n && "n-" + slug(n)).find((k) => k && vi[k]);
      return k ? [k] : null;
    };
  const dur = (t) => {
    const m = Math.floor(t / 60),
      x = t % 60,
      o = [];
    if (m) o.push(m, m > 1 ? "minutes" : "minute");
    if (m && x) o.push("and");
    if (x) o.push(x, x > 1 ? "seconds" : "second");
    return o;
  };
  const len = (ks) =>
    ks.reduce((a, k) => a + (vi[k] ? vi[k][1] + 0.07 : 0), 0);
  /* a whole recorded line when there is one, otherwise its words joined */
  const line = (whole, ...parts) => (vi && vi[whole] ? [whole] : parts),
    resting = (r) => line("x-" + r, "rest", ...dur(r)),
    named = (e) => (vi && clip(e) ? ["next", ...clip(e)] : ["next-exercise"]);
  function build() {
    const e = ex(),
      d = done[e.id] || 0,
      key = JSON.stringify([e, d, dn, chg, who, ownApp()]);
    if (cache.key === key) return cache;
    const ev = [],
      q = [],
      o = order(e).length ? order(e) : ["up"];
    let t = 0;
    const spk = (at, ...ks) => {
        for (const k of ks)
          if (vi[k]) {
            ev.push([at, k]);
            at += vi[k][1] + 0.07;
          }
        return at;
      },
      tone = (at, f, l = 0.09, v = 0.22) => ev.push([at, null, f, l, v]);
    const seg = (k, n, x = {}) => {
      q.push({ k, s: n, t, ...x });
      t += n;
    };
    /* introduction */
    let a = 0.4;
    if (!d) a = spk(a, ...(clip(e) || ["next-exercise"])) + 0.25;
    if (e.sets > 1)
      a =
        (d === e.sets - 1
          ? spk(a, "last-set")
          : spk(a, ...line(`s-${d + 1}-${e.sets}`, "set", d + 1, "of", e.sets))) + 0.2;
    a = spk(a, ...(timed(e) ? line("d-" + e.hold, ...dur(e.hold)) : line("r-" + e.reps, e.reps, "reps"))) + 0.35;
    a = spk(a, "get-ready") + 0.5;
    for (const n of [3, 2, 1]) {
      spk(a, n);
      a += 1;
    }
    seg("ready", a, { rep: 1 });
    /* the set */
    if (timed(e)) {
      const T = e.hold,
        k = o[0],
        b = t;
      tone(b, 880, 0.25);
      spk(b + 0.2, k === "go" ? "go" : "hold");
      if (T >= 40) spk(b + T / 2, "halfway");
      const every = T > 300 ? 120 : 60;
      for (let m = every; m < T - 20; m += every)
        if (Math.abs(T / 2 - (T - m)) > 4)
          spk(b + T - m, ...line("l-" + m, ...dur(m), "left"));
      if (T > 120 && T / 2 !== 60)
        if (every !== 60) spk(b + T - 60, ...line("l-60", 1, "minute", "left"));
      if (T >= 20) spk(b + T - 10, "10-seconds-left");
      for (const n of [3, 2, 1]) if (T >= 8) spk(b + T - n, n);
      seg(k, T, { rep: 1 });
    } else
      for (let r = 1; r <= e.reps; r++)
        o.forEach((k, j) => {
          let n = Math.max(1, secs(e, k));
          const x = r === e.reps - 1 && j === o.length - 1 ? lastOne(e, k, n) : null;
          if (x) {
            n = x.s;
            spk(t + n - x.before, "last-one");
          }
          tone(t, k === "down" ? 330 : k === "hold" ? 580 : 880);
          if (k === "hold") tone(t + 0.13, 580);
          /* steady moves, such as arm circles, have no words to follow: there the number keeps the beat */
          spk(t + 0.05, k === "one" ? r : wordOf(e, k));
          seg(k, n, { rep: r });
        });
    const setEnd = t;
    /* the rest, and what comes next */
    done[e.id] = d + 1;
    const n = d + 1 < e.sets ? e : after(e.id);
    if (d) done[e.id] = d;
    else delete done[e.id];
    tone(t, 660, 0.15, 0.3);
    tone(t + 0.17, 990, 0.3, 0.3);
    let z = spk(t + 0.6, "set-done") + 0.25;
    if (n) {
      let r = e.rest;
      if (n !== e && (n.g !== e.g || !/Warm-up|Abs/.test(e.g))) r += chg;
      if (r >= 20) z = spk(z, ...resting(r)) + 0.3;
      if (n !== e)
        z = spk(
          z,
          ...named(n),
        );
      r = Math.max(r, Math.ceil(z - t));
      if (r >= 25) spk(t + r - 10, "10-seconds-left");
      seg("rest", r);
    } else {
      z = spk(z, "workout-complete-well-done");
      seg("rest", Math.ceil(z - t) + 1);
    }
    /* over another app's music the pieces are played one by one, so no file is needed */
    if (ownApp()) {
      if (cache.url && cache.url !== au.src) URL.revokeObjectURL(cache.url);
      return (cache = { key, q, setEnd, ev, dur: t, url: "" });
    }
    /* mix to a WAV file */
    const N = Math.ceil(t * SR),
      buf = new ArrayBuffer(44 + N * 2),
      w = new DataView(buf),
      P = new Int16Array(buf, 44),
      str = (p, x) =>
        [...x].forEach((c, i) => w.setUint8(p + i, c.charCodeAt(0)));
    str(0, "RIFF");
    w.setUint32(4, 36 + N * 2, true);
    str(8, "WAVEfmt ");
    w.setUint32(16, 16, true);
    w.setUint16(20, 1, true);
    w.setUint16(22, 1, true);
    w.setUint32(24, SR, true);
    w.setUint32(28, SR * 2, true);
    w.setUint16(32, 2, true);
    w.setUint16(34, 16, true);
    str(36, "data");
    w.setUint32(40, N * 2, true);
    const add = (i, v) => {
      if (i < N)
        P[i] = Math.max(-32767, Math.min(32767, P[i] + v * 32767));
    };
    for (const [at, k, f, l, v] of ev) {
      const p = Math.round(at * SR);
      if (k !== null) {
        const b = Math.round(vi[k][0] * SR),
          c = Math.min(vo.length - b, Math.round((vi[k][1] + 0.05) * SR));
        for (let i = 0; i < c; i++) add(p + i, vo[b + i] * 0.95);
      } else {
        const c = Math.round(l * SR);
        for (let i = 0; i < c; i++)
          add(
            p + i,
            Math.sin((6.2832 * f * i) / SR) *
              v *
              Math.min(1, i / 80) *
              (1 - i / c),
          );
      }
    }
    if (cache.url && cache.url !== au.src) URL.revokeObjectURL(cache.url);
    return (cache = {
      key,
      q,
      setEnd,
      ev,
      url: URL.createObjectURL(new Blob([buf], { type: "audio/wav" })),
    });
  }
  function media() {
    const m = navigator.mediaSession,
      e = ex();
    if (!m || !e) return;
    try {
      m.metadata = new MediaMetadata({
        title: e.name,
        artist: `${e.g}, set ${Math.min(e.sets, (done[e.id] || 0) + 1)} of ${e.sets}`,
        album: "Gymrep",
      });
    } catch {}
    const h = {
      play: () => (run?.ear ? earOn() : au.play()),
      pause: () => (run?.ear ? earOff() : au.pause()),
      nexttrack: skip,
      previoustrack: () => {
        if (run?.ear) seek(run.q[run.i].k === "rest" ? run.setEnd : 0);
      },
    };
    for (const k in h)
      try {
        m.setActionHandler(k, h[k]);
      } catch {}
  }
  function earStart() {
    const e = ex();
    if (!e) return;
    if (!vo) {
      loadVoice().then(() => {
        msg = vo ? "The voice is ready. Tap Start set." : NOVOICE;
        draw();
      });
      msg = "Loading the voice…";
      draw();
      return;
    }
    msg = "";
    try {
      navigator.audioSession.type = ownApp() ? "ambient" : "playback";
    } catch {}
    const use = ownApp() ? mixAu : fileAu;
    if (use !== au) {
      au.pause();
      au = use;
    }
    if ((done[e.id] || 0) >= e.sets) done[e.id] = 0;
    const T = build(),
      old = au.src;
    run = {
      ear: 1,
      q: T.q,
      setEnd: T.setEnd,
      ev: T.ev,
      i: 0,
      end: now() + T.q[0].s * 1000,
      left: T.q[0].s * 1000,
      paused: false,
      counted: false,
      pos: 0,
      at: now(),
    };
    musicGo();
    if (au === mixAu) Object.assign(mixAu, { ev: T.ev, dur: T.dur });
    au.src = T.url;
    au.play().catch(() => sync());
    if (old && old !== T.url && old.startsWith("blob:"))
      URL.revokeObjectURL(old);
    if (!ownApp()) media();
    draw();
  }
  function stop() {
    if (mOn) pauseSong();
    run = null;
    reps = 0;
    au.pause();
    songMedia();
    list();
    draw();
  }
  function seek(t) {
    toAudio(t + 0.01);
    sync();
  }
  function toAudio(t) {
    try {
      au.currentTime = t;
    } catch {}
    run.pos = t;
    run.at = now();
  }
  /* pause and go on, by the person: on the screen, with an earbud or on the lock screen */
  function earOff() {
    const c = place();
    run.hand = true;
    au.pause();
    if (Math.abs(au.currentTime - c) > 0.5) toAudio(c);
    sync();
  }
  function earOn() {
    const c = place();
    run.hand = false;
    if (Math.abs(au.currentTime - c) > 0.5) toAudio(c);
    run.pos = c;
    run.at = now();
    au.play().catch(() => {});
    sync();
  }
  /* timed exercises and rests follow the real clock once the sound has started: a phone that sleeps or stops the sound does not stop the time */
  const clocked = () => run.went && !run.hand && (timed(ex()) || run.q[run.i].k === "rest");
  const total1 = () => run.q.at(-1).t + run.q.at(-1).s;
  /* where the set is now, in seconds from its start */
  function place() {
    const c = au.currentTime,
      t = run.pos + (now() - run.at) / 1000;
    if (c > 0.2) run.went = true;
    /* the clock is set by the sound only while the sound is really moving */
    if (clocked()) {
      const moved = c !== run.heard;
      run.heard = c;
      if (au.paused || t - c > 1.5) return Math.max(t, c);
      if (!moved) return c;
    }
    run.pos = c;
    run.at = now();
    return c;
  }
  /* back on the screen: the voice goes on from where the clock is */
  function catchUp() {
    if (!run?.ear || !clocked()) return;
    const t = place();
    if (t >= total1()) return;
    if (t - au.currentTime > 1.5) toAudio(t);
    if (au.paused) au.play().catch(() => {});
  }
  function skip() {
    if (!run?.ear) return;
    if (run.counted) next();
    else {
      const p = run.q[run.i];
      if (p.k !== "ready") run.got = Math.max(1, timed(ex()) ? Math.round(p.s - run.left / 1000) : p.rep - 1);
      seek(run.setEnd);
      au.play().catch(() => {});
    }
  }
  function next() {
    const e = ex();
    if (e && (done[e.id] || 0) < e.sets) earStart();
    else stop();
  }
  function credit() {
    if (run.counted) return;
    const e = ex();
    run.counted = true;
    record(e, run.got);
    done[e.id] = (done[e.id] || 0) + 1;
    let more = true;
    if (done[e.id] >= e.sets) {
      const n = after(e.id);
      if (n) cur = n.id;
      else more = false;
    }
    save();
    list();
    if (more) build();
  }
  function sync() {
    if (!run?.ear) return;
    const c = place(),
      q = run.q;
    let i = q.length - 1;
    while (i && c < q[i].t) i--;
    run.i = i;
    run.left = Math.max(0, (q[i].t + q[i].s - c) * 1000);
    run.end = now() + run.left;
    run.paused = au.paused && !au.ended && !clocked();
    if (c >= run.setEnd) credit();
    /* the rest is over but no sound says so: soon after, go on; much later, wait for the person */
    if (c >= total1() + 0.5) return c > total1() + 10 ? stop() : next();
    draw();
  }
  for (const x of [fileAu, mixAu]) {
    for (const k of ["timeupdate", "pause", "play"]) x.addEventListener(k, sync);
    x.addEventListener("ended", () => {
      if (run?.ear && au === x) {
        credit();
        next();
      }
    });
  }
  function earA() {
    const p = run.q[run.i];
    if (p.k === "rest") stop();
    else if (p.k === "ready" || timed(ex())) seek(run.q[1].t);
    else
      seek(
        run.q.find(
          (x) => x.k !== "ready" && x.rep === Math.max(1, p.rep - 1),
        ).t,
      );
  }
  function earB() {
    const p = run.q[run.i];
    if (p.k === "rest") next();
    else if (p.k === "ready" || (p.rep === 1 && !timed(ex()))) stop();
    else skip();
  }
  $("chg").onclick = (v) => {
    const b = v.target.closest("[data-v]");
    if (!b) return;
    chg = +b.dataset.v;
    save();
    list();
  };
  loadVoice();

  /* plan */
  const full = (e) => desc(e) + (hasW(e) && wt[e.id] ? ", " + fmtW(wt[e.id]) : "");
  const desc = (e) =>
    timed(e)
      ? `${e.sets > 1 ? e.sets + " sets of " : ""}${e.hold < 60 ? e.hold + " seconds" : +(e.hold / 60).toFixed(1) + (e.hold === 60 ? " minute" : " minutes")}`
      : `${e.sets} ${e.sets === 1 ? "set" : "sets"} of ${e.reps} reps` +
        (hasHold(e) ? `, ${e.hold}s hold` : "");
  /* minutes for the sets that are left, or (whole) for all of them */
  const left = (l, whole) =>
    Math.round(
      l.reduce(
        (a, e) =>
          a +
          Math.max(0, e.sets - (whole ? 0 : done[e.id] || 0)) *
            (5 +
              e.rest +
              e.reps * order(e).reduce((x, k) => x + secs(e, k), 0)),
        0,
      ) /
        60 +
        (mode === "ear"
          ? (l.filter(
              (e) =>
                (done[e.id] || 0) < e.sets && !/Warm-up|Abs/.test(e.g),
            ).length *
              chg) /
            60
          : 0),
    );
  /* ---------- PAGES ----------
     Each page has its own address (#today, #workout, #plan, #plan/<exercise>, #music, #history, #history/<workout or exercise>, #profile, #profile/<new, day or measurement>, #settings), so the Back button works.
     They live in one document on purpose: loading a new document would stop the timer and the voice. */
  const PAGES = ["today", "workout", "plan", "music", "history", "profile", "settings"],
    TITLES = { today: "Today", workout: "Workout", plan: "Plan", music: "Music", history: "History", profile: "Profile", settings: "Settings" };
  let page = "",
    sub = "" /* the exercise being edited, or "new" */,
    pd = dn /* the day shown on the Plan page */,
    planOf1 = 0 /* the training day when Plan was last opened */,
    dirty = false,
    libAt = "" /* library: "", my, home, dumb or gym */,
    kept = null /* Add page: what was chosen before leaving to create an exercise */,
    moving = false /* Plan: changing the order */,
    sel = null /* Plan: ids being selected, or null */;
  const wide = matchMedia("(min-width: 900px)"),
    inSet = () => !!run && run.q[run.i].k !== "rest",
    tell1 = (t) => {
      $("note").textContent = "";
      $("note").textContent = t;
    };
  /* every page opens again where it was left. Kept until the app is closed, and through a reload */
  const POS = "rep-coach-scroll";
  let pos = {};
  try {
    history.scrollRestoration = "manual";
    pos = JSON.parse(sessionStorage.getItem(POS)) || {};
  } catch {}
  const keepPos = () => {
    if (page && (!sub || wide.matches)) pos[page] = Math.round(scrollY);
  };
  addEventListener("pagehide", () => {
    keepPos();
    try {
      sessionStorage.setItem(POS, JSON.stringify(pos));
    } catch {}
  });
  /* tapping the page you are on goes to its top */
  document.querySelector("nav").addEventListener("click", (v) => {
    const a = v.target.closest("a");
    if (a && !sub && a.hash === "#" + page) scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  /* the way of counting, on Today: the same three as in Settings */
  function modeMenu(on) {
    $("modeM").hidden = !on;
    $("modeB").setAttribute("aria-expanded", on);
    if (on) $("modeM").querySelector("[aria-pressed=true]").focus();
  }
  $("modeB").onclick = () => modeMenu($("modeM").hidden);
  $("modeM").onclick = (v) => {
    const b = v.target.closest("[data-to]");
    if (!b) return;
    modeMenu(false);
    if (b.dataset.to !== mode) document.querySelector(`.mode[data-m="${b.dataset.to}"]`).click();
    $("modeB").focus();
  };
  addEventListener("pointerdown", (v) => v.target.closest?.("#how2") || modeMenu(false));
  addEventListener("keydown", (v) => {
    if (v.key !== "Escape" || $("modeM").hidden) return;
    modeMenu(false);
    $("modeB").focus();
  });
  function go(to, replace) {
    if (location.hash === "#" + to) return route();
    replace ? location.replace("#" + to) : (location.hash = to);
  }
  function route() {
    closeEg();
    for (const i of ["tour", "first"]) if ($(i).open) $(i).close();
    let h = location.hash.slice(1);
    try {
      h = decodeURIComponent(h);
    } catch {}
    const cut = h.indexOf("/"),
      p = cut < 0 ? h : h.slice(0, cut),
      to = PAGES.includes(p) ? p : "today";
    let s = ["plan", "history", "profile"].includes(to) && cut > 0 ? h.slice(cut + 1) : "";
    if (to === "history" && s && !validSub(s)) s = "";
    if (to === "profile" && s && !validBody(s)) s = "";
    if (to === "plan" && s && !(/^lib(\/|$)/.test(s) ? validLib(s) : ["new", "add", "paste"].includes(s)) && !every().some((e) => e.id === s)) s = "";
    if (to === "workout" && mode === "list" && !run) return location.replace("#today");
    if (to === page && s === sub) return;
    if (page === "workout" && inSet()) {
      location.replace("#workout");
      return askLeave(to);
    }
    if (dirty) {
      if (!confirm("Leave without saving your changes?")) {
        location.replace("#" + page + "/" + encodeURIComponent(sub));
        return;
      }
      dirty = false;
    }
    if (sel) endSel();
    if (to !== "plan" || !/^(new|add)$/.test(s)) kept = null;
    const first = !page,
      from = page,
      wasSub = sub;
    keepPos();
    modeMenu(false);
    page = to;
    sub = s;
    for (const x of PAGES) $("p-" + x).hidden = x !== to;
    document.body.dataset.page = to;
    /* adding uses the whole phone screen: no menu */
    s ? (document.body.dataset.sub = to === "plan" && /^(add|paste|lib.*)$/.test(s) ? "full" : "") : delete document.body.dataset.sub;
    /* History and Music are opened from Profile, so Profile stays marked in the menu */
    const tab = to === "history" || to === "music" ? "profile" : to;
    for (const a of document.querySelectorAll("nav a"))
      a.hash === "#" + tab ? a.setAttribute("aria-current", tab === to ? "page" : "true") : a.removeAttribute("aria-current");
    document.title = TITLES[to] + " - Gymrep";
    if (to === "plan") {
      /* the day you were looking at stays, until you train another day */
      if (planOf1 !== dn) pd = planOf1 = dn;
      openForm();
    }
    if (to === "profile") openBody();
    list();
    draw();
    const samePlan = from === to; /* a list and its detail page */
    if (!(samePlan && wide.matches)) scrollTo(0, s || (to === "today" && finished()) ? 0 : pos[to] || 0);
    if (!first) (s ? $(to === "plan" ? (/^lib/.test(s) ? "lT" : /^(add|paste)$/.test(s) ? "adT" : "dt") : to === "history" ? "hT" : s[0] === "m" ? "bT" : "bfT") : $("p-" + to).querySelector("h1")).focus({ preventScroll: true });
  }
  addEventListener("hashchange", route);
  $("x").onclick = () => go("today");
  $("live").onclick = () => go("workout");
  $("start").onclick = () => {
    if (!ex()) return go("plan/add");
    if (!run && finished()) return go("history/" + encodeURIComponent("w/" + todays()?.a));
    if (!run) begins();
    go("workout");
  };

  /* leaving in the middle of a set: pause it and ask */
  function askLeave(to) {
    if ($("leave").open) return;
    const p = run.q[run.i],
      paused = run.paused;
    let stopIt = false;
    if (!paused) {
      if (run.ear) earOff();
      else {
        run.left = run.end - now();
        run.paused = true;
      }
      draw();
    }
    $("stay").onclick = () => $("leave").close();
    $("quit").onclick = () => {
      stopIt = true;
      $("leave").close();
    };
    $("leave").onclose = () => {
      if (stopIt) {
        stop();
        go(to, true);
      } else if (!paused && run) press();
    };
    $("leave").showModal();
  }

  /* ---------- LISTS ---------- */
  const groups = (l) => gord.map((g) => [g, l.filter((e) => e.g === g)]).filter((x) => x[1].length),
    tile = (e) => `<span class="pic">${picOf(e.name, e.g)}</span>`,
    dayTabs = (sel, withNames) =>
      dayKeys()
        .map(
          (k) =>
            `<button data-d="${k}" aria-pressed="${+k === sel}">${nd > 5 ? `<b aria-label="Workout ${k}">${k}</b>` : nd > 3 ? `<b class="dm"><small>Workout</small> ${k}</b>` : `<b>Workout ${k}</b>`}${withNames ? esc(dayName(k)) : ""}</button>`,
        )
        .join("");
  /* Groups fold. Wide screens show them all; phones show only the current one. Tapping a heading overrides that. */
  const folds = {};
  let lastG = "",
    lastSide = "";
  wide.addEventListener("change", () => list());
  function list() {
    const e = ex(),
      l = all(),
      fin = finished(),
      sum = (m, f) => m.reduce((a, x) => a + f(x), 0),
      did = (x) => Math.min(x.sets, done[x.id] || 0);
    if (e?.g !== lastG) {
      delete folds[e?.g];
      lastG = e?.g;
    }
    /* today */
    const sets = sum(l, (x) => x.sets),
      ok = sum(l, did),
      m = left(l);
    const ck = mode === "list",
      /* before = nothing done yet: the card shows the workout. After that it shows the next exercise */
      before = !ok && !run && !fin,
      open1 = l.filter((x) => did(x) < x.sets).length;
    $("modeName").textContent = { ear: "Earbuds", coach: "Coach me", list: "Checklist" }[mode];
    $("modeB").setAttribute("aria-label", "Way of counting: " + $("modeName").textContent);
    for (const b of $("modeM").children) b.setAttribute("aria-pressed", b.dataset.to === mode);
    $("tdays").innerHTML = dayTabs(dn);
    $("dayname").textContent = $("lname").textContent = dayName(dn);
    $("dayname").hidden = !!e && !before && (!ck || fin);
    $("prog").innerHTML = `<i style="width:${sets ? (100 * ok) / sets : 0}%"></i>`;
    $("sum").textContent = `${ok} of ${sets} sets done${ck ? (open1 ? `, ${count1(open1, "exercise")} left` : "") : m ? `, about ${m} minutes left` : ""}`;
    $("prog").hidden = $("sum").hidden = !e || fin || (before && !ck);
    $("card").innerHTML = !e
      ? "<p>No exercises yet. Add some to this workout to begin.</p>"
      : fin
        ? wellDone(ok)
        : before
          ? numbers3([[l.length, l.length === 1 ? "exercise" : "exercises"], [sets, sets === 1 ? "set" : "sets"], [Math.max(1, left(l, true)), "minutes"]])
          : `<div class="upn">${tile(e)}<div><small>Up next</small><h2>${esc(e.name)}</h2><p>${did(e) ? `Set ${Math.min(e.sets, did(e) + 1)} of ${e.sets}, ${work(e)}` : `${e.sets} × ${work(e)}`}${timed(e) ? "" : " reps"}${kgOf(e) ? ", " + kgOf(e) : ""}</p></div>${ASK(e)}</div>`;
    drawNew();
    /* the checklist needs no start button: the list is the workout */
    const quiet = ck && !!e && !fin;
    $("hero").classList.toggle("slim", quiet);
    $("card").hidden = quiet;
    $("todayTip").textContent = fin || !e ? "" : ck ? (ok ? "" : "Tick what you have done. Tap a name to see the move.") : before ? "Tap an exercise to start with it." : "";
    $("start").hidden = quiet || (fin && !run && !todays());
    $("start").textContent = !e ? "Add an exercise" : fin && !run ? "See this workout" : run || ok ? "Continue workout" : "Start workout";
    $("nextUp").hidden = !fin || nd < 2;
    $("nextUp").innerHTML = `<span>Next time</span><b>Workout ${(dn % nd) + 1}, ${esc(dayName((dn % nd) + 1))}</b>`;
    const html = groups(l)
      .map(([g, x]) => {
        const t = sum(x, (y) => y.sets),
          d = sum(x, did),
          open = folds[g] ?? (g === e?.g || (wide.matches && d < t));
        return (
          `<li class="grp"><details${open ? " open" : ""}><summary class="g" data-f="${g}"><h3>${g}</h3><span>${d >= t ? "Done" : `${d} of ${t} sets`}</span></summary><ul>` +
          x
            .map((y) => {
              const n = did(y),
                on = y.id === e?.id && !fin;
              return `<li class="${on ? "on" : ""}${n >= y.sets ? " full" : ""}"><button class="pick" data-p="${esc(y.id)}" aria-current="${on}">${tile(y)}<span><b>${esc(y.name)}${on ? '<i class="now">Now</i>' : ""}</b>${esc(full(y))}</span></button><span class="count" role="img" aria-label="${n} of ${y.sets} sets done">${n >= y.sets ? "✓<small>done</small>" : n + "/" + y.sets + "<small>sets</small>"}</span>${ASK(y)}</li>`;
            })
            .join("") +
          "</ul></details></li>"
        );
      })
      .join("");
    $("sideList").innerHTML = html;
    if (ck) checks(l, did);
    else $("list").innerHTML = todayList(l, did, fin ? "" : e?.id, before);
    /* on wide screens, bring the current exercise into view when it changes */
    const here = page === "workout" && $("sideList").querySelector(".on");
    if (here && e.id !== lastSide) {
      lastSide = e.id;
      $("side").scrollTop += here.getBoundingClientRect().top - $("side").getBoundingClientRect().top - 140;
    }
    planPage();
    drawDoors();
    settingsPage();
    if (page === "music") drawMusic();
    if (page === "history") historyPage();
    if (page === "profile") profilePage();
  }
  const numbers3 = (a) => `<div class="nums">${a.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("")}</div>`;
  const bestOf = (l) => l.reduce((a, s) => (beats(s, a) ? s : a));
  /* the best set of the workout before this one. Kept until the history changes */
  function lastTime(id) {
    const t = todays(),
      key = `${id}/${t?.a || ""}`;
    if (!(key in lastSets)) {
      lastSets[key] = null;
      for (let i = log.length - 1; i >= 0 && !lastSets[key]; i--) {
        const s = log[i] === t ? [] : log[i].s.filter((x) => x.i === id);
        if (s.length) lastSets[key] = bestOf(s);
      }
    }
    return lastSets[key];
  }
  function wellDone(ok) {
    const w = todays(),
      kg = w ? Math.round(shown(lifted(w.s))) : 0,
      nb = w ? [...(newBests().get(w.a) || [])] : [],
      best = (id) => bestOf(w.s.filter((s) => s.i === id)),
      /* the heaviest first */
      top = nb.sort((a, b) => (best(b).w || 0) - (best(a).w || 0)).slice(0, 2),
      row = (i) => `<p class="nbs"><em>New best</em><span><b>${esc(best(i).x)}</b>, ${setText(best(i))}</span></p>`;
    return (
      "<small>Workout done</small><h2>Well done!</h2>" +
      numbers3([...(w && minutes(w) ? [[minutes(w), minutes(w) === 1 ? "minute" : "minutes"]] : [[all().length, all().length === 1 ? "exercise" : "exercises"]]), [ok, ok === 1 ? "set" : "sets"], ...(kg ? [[kg.toLocaleString("en"), unit + " lifted"]] : [])]) +
      top.map(row).join("") +
      (nb.length > 2 ? `<p class="more">and ${count1(nb.length - 2, "more new best")}</p>` : "")
    );
  }
  /* every exercise keeps its place; a finished one gets a tick, like in the checklist */
  const tfolds = {};
  function todayList(l, did, now1, before) {
    const row = (e) => {
      const n = did(e),
        full1 = n >= e.sets,
        on = e.id === now1,
        was = lastTime(e.id),
        kg = kgOf(e),
        mine = full1 && todays()?.s.filter((s) => s.i === e.id),
        small = full1
          ? mine?.length ? "Today: " + setText(bestOf(mine)) : "Done"
          : [n && `${n} of ${e.sets} sets done`, kg && was?.w !== wt[e.id] && kg, was ? "last time: " + setText(was) : on && before && "first up"].filter(Boolean).join(", ") || (e.rest ? "rest " + span(e.rest) : "no rest");
      return `<li class="${on ? "on" : ""}${full1 ? " full" : ""}"><button class="pick" data-p="${esc(e.id)}" aria-current="${on}" aria-label="${esc(`${e.name}: ${full(e)}; ${full1 && mine?.length ? "done, " : ""}${small}`)}">${tile(e)}<span><b>${esc(e.name)}</b>${esc(small[0].toUpperCase() + small.slice(1))}</span><i class="${full1 ? "okb" : "bv"}">${full1 ? CHECK : (timed(e) && e.sets === 1 ? "" : e.sets + " × ") + work(e)}</i></button>${ASK(e)}</li>`;
    };
    return groups(l)
      .map(([g, x]) => `<li class="grp"><details${(tfolds[g] ?? true) ? " open" : ""}><summary class="g" data-f="${g}"><h3>${g}</h3>${x.every((e) => did(e) >= e.sets) ? "<span>Done</span>" : ""}</summary><ul>${x.map(row).join("")}</ul></details></li>`)
      .join("");
  }
  /* ---------- CHECKLIST ----------
     Like a shopping list: a circle for each set, a box for the whole exercise. No voice, no timer.
     A tick saves what was planned; the numbers can be changed for each set. */
  const plan1 = (e, i) => todo1[e.id]?.[i] ?? { n: timed(e) ? e.hold : e.reps, w: hasW(e) ? wt[e.id] || 0 : 0 };
  /* which circles are ticked: the saved set, or {} when it was done but its entry is not in this workout */
  function slots(e) {
    const n = Math.min(e.sets, done[e.id] || 0),
      out = Array(e.sets).fill(null),
      saved = n ? (todays()?.s.filter((s) => s.i === e.id) || []).slice(-n) : [],
      rest = [];
    for (const s of saved) s.k >= 0 && s.k < e.sets && !out[s.k] ? (out[s.k] = s) : rest.push(s);
    for (const s of [...rest, ...Array(n - saved.length).fill({})]) out[out.indexOf(null)] = s;
    return out;
  }
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.6 4.6L19 7.5" /></svg>';
  let popped = "" /* the circle or box that was just ticked: only this one moves */,
    lastCk = ""; /* the exercise that was ticked last keeps its circles, so a wrong tick is easy to take back */
  function checks(l, did) {
    const at = $("list").contains(document.activeElement) && document.activeElement.dataset.c;
    $("list").innerHTML = groups(l)
      .map(([g, x]) => {
        const t = x.reduce((a, e) => a + e.sets, 0),
          d = x.reduce((a, e) => a + did(e), 0);
        return `<li class="grp"><details${(folds[g] ?? true) ? " open" : ""}><summary class="g" data-f="${g}"><h3>${g}</h3><span>${d >= t ? "Done" : `${d} of ${t} sets`}</span></summary><ul>${x.map((e) => checkRow(e, did(e))).join("")}</ul></details></li>`;
      })
      .join("");
    popped = "";
    if (at) [...$("list").querySelectorAll("[data-c]")].find((b) => b.dataset.c === at)?.focus({ preventScroll: true });
  }
  function checkRow(e, n) {
    const id = esc(e.id),
      name = esc(e.name),
      kg = kgOf(e),
      pop = (c) => (popped === c ? " pop" : ""),
      all1 = n >= e.sets,
      small = all1 && lastCk !== e.id;
    return `<li class="ck${all1 ? " full" : ""}${small ? " small" : ""}"><button class="ckb${pop(e.id)}" data-box="${id}" data-c="${id}" role="checkbox" aria-checked="${all1 ? "true" : n ? "mixed" : "false"}" aria-label="${name}, whole exercise"><i>${all1 ? CHECK : ""}</i></button><div class="ckm"><button class="ckh" data-eg="${id}" aria-label="How to do ${name}"><b>${name}</b><i aria-hidden="true">?</i></button><button class="ckn" data-num="${id}" data-c="${id}/n" aria-label="Change reps or weight of ${name}"><span>${e.sets} × ${work(e)}${timed(e) || e.sets > 1 ? "" : " reps"}${kg ? ", " + kg : ""}</span>${hasW(e) && !kg ? "<em>Add weight</em>" : ""}</button></div>${e.sets < 2 ? "" : `<div class="cks${e.sets > 3 ? " many" : ""}">${slots(e)
      .map((s, i) => {
        const v = s && (s.q ?? s.r),
          other = v && v !== (timed(e) ? e.hold : e.reps),
          text = other ? (timed(e) ? mmss(v) : v) : "";
        return `<button class="ckc${s ? " on" : ""}${pop(e.id + "/" + i)}" data-set="${id}" data-k="${i}" data-c="${id}/${i}" role="checkbox" aria-checked="${!!s}" aria-label="${name}, set ${i + 1}${text ? ", " + text : ""}"><i>${s ? text || CHECK : i + 1}</i></button>`;
      })
      .join("")}</div>`}</li>`;
  }
  /* tick or untick. ks = the circles, on = the new state */
  function tickSets(e, ks, on) {
    const now1 = slots(e),
      was = finished();
    let t = Date.now();
    /* sets saved by a coach get a fixed circle too, so the others stay where they are */
    now1.forEach((s, i) => s?.i && (s.k = i));
    for (const k of ks) {
      if (!!now1[k] === on) continue;
      if (on) {
        const p = plan1(e, k);
        record(e, p.n, { w: p.w, k, t: t++ });
        done[e.id] = Math.min(e.sets, (done[e.id] || 0) + 1);
      } else {
        /* ticked again after a mistake, it has the same numbers as before */
        const s = now1[k],
          keep = s.i && { n: s.q ?? s.r, w: s.w || 0 },
          p = plan1(e, k);
        if (keep && (keep.n !== p.n || keep.w !== p.w)) (todo1[e.id] ||= [])[k] = keep;
        if (s.i) unrecord(e, s);
        done[e.id] = Math.max(0, (done[e.id] || 0) - 1);
      }
    }
    /* another way of counting goes on where the list was left */
    cur = (done[e.id] || 0) >= e.sets ? after(e.id)?.id || e.id : e.id;
    save();
    list();
    draw();
    if (!was && finished()) scrollTo({ top: 0, behavior: still.matches ? "auto" : "smooth" });
  }
  const byId = (id) => all().find((e) => e.id === id);
  function clickCheck(b) {
    if (run) return tell1("Finish or stop the set or rest first.");
    const e = byId(b.dataset.box ?? b.dataset.set ?? b.dataset.num);
    if (!e) return;
    if (b.dataset.num) return askNums(e);
    popped = b.dataset.c;
    lastCk = e.id;
    if (b.dataset.box) tickSets(e, [...Array(e.sets).keys()], (done[e.id] || 0) < e.sets);
    else tickSets(e, [+b.dataset.k], !slots(e)[+b.dataset.k]);
  }
  /* the numbers of each set. A change is copied to the later sets that are not ticked and were not typed in */
  function askNums(e) {
    const now1 = slots(e),
      kg1 = !timed(e),
      min1 = timed(e) && e.hold >= 60,
      show = (n) => (min1 ? +(n / 60).toFixed(2) : n),
      first = now1.map((s, i) => (s?.i ? { n: s.q ?? s.r, w: s.w || 0 } : { ...plan1(e, i) })),
      fw = (w) => (w ? round1(shown(w)) : "");
    $("ckT").textContent = e.name;
    $("ckH").innerHTML = `<span></span><span>${timed(e) ? (min1 ? "Minutes" : "Seconds") : "Reps"}</span>${kg1 ? `<span>Weight, ${unit}</span>` : ""}`;
    $("ckL").className = kg1 ? "" : "one";
    $("ckL").innerHTML = first
      .map((p, i) => `<div><b>Set ${i + 1}${now1[i] ? CHECK : ""}</b><input data-n type="number" inputmode="${min1 ? "decimal" : "numeric"}" min="${min1 ? 0.1 : 1}" max="${min1 ? 120 : 7200}" step="${min1 ? "any" : 1}" required value="${show(p.n)}" aria-label="Set ${i + 1}, ${timed(e) ? (min1 ? "minutes" : "seconds") : "reps"}" />${kg1 ? `<input data-w type="number" inputmode="decimal" min="0" max="1000" step="any" value="${fw(p.w)}" aria-label="Set ${i + 1}, weight in ${unit}" />` : ""}</div>`)
      .join("");
    $("ckP").textContent = kg1 ? "The last weight is used next time too." : "Only for today. Change it for every time in Plan.";
    const rows = [...$("ckL").children],
      typed = new Set();
    $("ckL").oninput = (v) => {
      const at = rows.indexOf(v.target.parentNode),
        sel1 = "n" in v.target.dataset ? "[data-n]" : "[data-w]";
      typed.add(v.target);
      rows.slice(at + 1).forEach((r, i) => {
        const x = r.querySelector(sel1);
        if (!now1[at + 1 + i] && !typed.has(x)) x.value = v.target.value;
      });
    };
    $("ckF").onsubmit = (v) => {
      v.preventDefault();
      const w = todays();
      let fixed = false;
      const next = rows.map((r, i) => {
        const a = r.querySelector("[data-n]").value,
          b = r.querySelector("[data-w]")?.value;
        return {
          n: a === String(show(first[i].n)) ? first[i].n : Math.max(1, Math.round(+a * (min1 ? 60 : 1))),
          w: b === undefined || b === String(fw(first[i].w)) ? first[i].w : Math.min(1000, toKg(+b || 0)),
        };
      });
      next.forEach((p, i) => {
        const s = now1[i];
        if (!s?.i || (p.n === first[i].n && p.w === first[i].w)) return;
        s[timed(e) ? "q" : "r"] = p.n;
        s.w = p.w;
        fixed = true;
      });
      if (fixed) {
        w.e = Date.now();
        saveLog();
      }
      const top = next.at(-1).w;
      if (kg1 && top !== first.at(-1).w) top ? (wt[e.id] = top) : delete wt[e.id];
      /* only what differs from the plan is remembered for today */
      delete todo1[e.id];
      const diff = next.map((p, i) => (p.n === plan1(e, i).n && p.w === plan1(e, i).w ? null : p));
      if (diff.some(Boolean)) todo1[e.id] = diff;
      $("ck").close();
      save();
      list();
      draw();
    };
    $("ck").showModal();
    $("ckT").focus();
  }
  $("ckX").onclick = () => $("ck").close();
  /* The first visit: Today opens with the short plan ready, and the tour shows the page.
     "Change plan" stays until the first finished workout, or until the person changes the plan. People from before version 38 have no "st" */
  const noSets = () => !run && !log.length && !Object.keys(done).length,
    isFirst = () => !!st && noSets(),
    /* the starting plan can be swapped, there is nothing of the person in it yet */
    choosing = () => stAsk && noSets() && !Object.keys(own).length;
  let pick1 = ""; /* what is chosen in the "Change your plan" window: short, full, lib or own */
  function drawNew() {
    const lib = untouched() && libPlan(planId),
      ready1 = !Object.keys(own).length;
    $("myP").hidden = $("myPc").hidden = !st || !!run || !(ready1 || lib) || finished() || log.some((w) => w.d !== day);
    $("myPn").textContent = was1Name || lib ? planName() : { short: "Short", full: "Full", own: "Empty" }[st] || "";
  }
  function firstCard() {
    const now1 = pick1;
    for (const b of $("firstP").children) {
      const k = b.dataset.v;
      b.setAttribute("aria-pressed", k === now1);
      if (k === "lib") b.querySelector("small").textContent = `${GymPlans.list.length} ready plans for home and gym`;
      else if (k !== "own") {
        const days = dayKeys().map((d) => everyOf(k, {}).filter((e) => e.d === "0" || e.d.includes(d))),
          mid = (f) => days.reduce((a, l) => a + f(l), 0) / nd;
        b.querySelector("small").textContent = `${Math.round(mid((l) => l.length))} exercises a workout, about ${Math.round(mid((l) => left(l, true)) / 5) * 5} minutes`;
      }
    }
    $("firstOk").textContent = now1 === "lib" ? "See the plans" : now1 === "own" ? "Add exercises" : "Use this plan";
  }
  $("firstP").onclick = (v) => {
    const b = v.target.closest("[data-v]");
    if (!b) return;
    pick1 = b.dataset.v;
    firstCard();
  };
  $("myPc").onclick = () => {
    /* sets are done already, or a ready plan is in use: My plans keeps what was there */
    if (!choosing()) return go("plan/lib");
    pick1 = st;
    firstCard();
    $("first").showModal();
  };
  $("firstX").onclick = () => $("first").close();
  $("firstOk").onclick = () => {
    $("first").close();
    if (pick1 === "lib") return go("plan/lib");
    if (!choosing()) return;
    st = pick1;
    cur = "";
    save();
    list();
    draw();
    if (st === "own") return go("plan/add");
    scrollTo(0, 0);
    $("start").focus({ preventScroll: true });
  };
  $("tdays").onclick = (v) => {
    const b = v.target.closest("[data-d]");
    if (!b) return;
    if (run) return tell1("Finish or stop the set or rest before switching workout.");
    dn = +b.dataset.d;
    cur = "";
    cur = ex()?.id;
    save();
    list();
    draw();
  };
  $("list").onclick = $("sideList").onclick = (v) => {
    const s = v.target.closest("summary"),
      p = v.target.closest("[data-p]"),
      q = v.target.closest("[data-eg]"),
      c = v.target.closest("[data-c]");
    if (c) return clickCheck(c);
    if (q) return askEg(all().find((x) => x.id === q.dataset.eg));
    if (s) (v.currentTarget.id === "list" && mode !== "list" ? tfolds : folds)[s.dataset.f] = !s.parentNode.open;
    if (!p) return;
    if (inSet()) return tell1("End this set before switching exercise.");
    if (run?.ear) stop(); /* the voice track already leads to another exercise */
    cur = p.dataset.p;
    save();
    list();
    draw();
    go("workout");
  };

  /* ---------- PLAN PAGE ----------
     Three ways to use the list: tap to edit, "Change order" (moving), and "Select" (sel = the chosen exercise ids).
     Press and hold a row to start selecting. Swipe a row to see its delete button. */
  const BIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></svg>';
  /* groups fold. A long warm-up starts folded on a phone, so the main exercises are the first thing to see */
  const pfolds = {},
    isOpen = (g, x, n) => pfolds[g] ?? (wide.matches || g !== "Warm-up" || x.length < 4 || n < 2 || x.some((e) => e.id === sub));
  let addTo = ""; /* the muscle group whose + was tapped */
  function planPage() {
    const l = planOf(pd),
      gs = groups(l),
      arrows = (attr, id, name, i, n) =>
        `<button class="mv" ${attr}="${esc(id)}" data-by="-1" aria-label="Move ${esc(name)} up"${i ? "" : " disabled"}>↑</button><button class="mv" ${attr}="${esc(id)}" data-by="1" aria-label="Move ${esc(name)} down"${i < n - 1 ? "" : " disabled"}>↓</button>`;
    openRow = null;
    $("pdays").innerHTML = dayTabs(pd);
    $("pname").textContent = dayName(pd);
    $("mSel").disabled = $("mOrder").disabled = !l.length;
    $("mPdf").disabled = $("mCopy").disabled = !every().length;
    $("libS").textContent = planName() === "My plan" ? "" : planName();
    $("pnums").innerHTML = l.length
      ? [[l.length, l.length === 1 ? "exercise" : "exercises"], [l.reduce((a, e) => a + e.sets, 0), "sets"], [Math.max(1, left(l, true)), "minutes"]].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join("")
      : "";
    $("plist").innerHTML = !l.length
      ? '<li><button class="line" data-lib>Choose a ready plan</button></li>'
      : gs
          .map(([g, x], gi) => {
            const always = nd > 1 && x.every((e) => e.d === "0"),
              open = moving || isOpen(g, x, gs.length),
              rows = x.map((e, i) => {
                const words = `<i class="tick" aria-hidden="true"></i>${tile(e)}<span><b>${esc(e.name)}</b>${esc([kgOf(e), e.rest ? "rest " + span(e.rest) : "no rest", nd > 1 && e.d === "0" && !always && "every workout"].filter(Boolean).join(", ").replace(/^[rn]/, (c) => c.toUpperCase()))}</span><i class="bv">${timed(e) && e.sets === 1 ? "" : e.sets + " × "}${work(e)}</i>`;
                return `<li class="${e.id === sub ? "on" : ""}">${moving ? `<div class="pick">${words}</div>${arrows("data-mv", e.id, e.name, i, x.length)}` : `<button class="bin" data-bin="${esc(e.id)}" aria-label="Delete ${esc(e.name)}" hidden>${BIN}</button><button class="pick chev" data-e="${esc(e.id)}" aria-label="${esc(`${e.name}: ${full(e)}${nd > 1 && e.d === "0" ? ", every workout" : ""}; ${e.rest ? "rest " + span(e.rest) : "no rest"}`)}">${words}</button>`}</li>`;
              }),
              top = `<b>${g}</b><small>${count1(x.length, "exercise")}${always ? ", every workout" : ""}</small>`;
            return (
              `<li class="grp"><div class="g"><h3>${moving ? top : `<button class="gf" data-gf="${g}" aria-expanded="${open}">${top}</button>`}</h3>` +
              (moving
                ? arrows("data-mg", g, g, gi, gs.length)
                : `<button class="gsel quiet" data-sg="${g}"></button><button class="gadd" data-ag="${g}" aria-label="Add to ${g}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>`) +
              "</div>" +
              (open ? `<ul>${rows.join("")}</ul>` : `<div class="pics" data-gf="${g}" aria-hidden="true">${x.slice(0, x.length > 6 ? 5 : 6).map(tile).join("")}${x.length > 6 ? `<span>+${x.length - 5}</span>` : ""}</div>`) +
              "</li>"
            );
          })
          .join("");
    marks();
  }
  /* shows what is selected without building the list again, so a finger that is still down keeps its row */
  function marks() {
    const l = planOf(pd);
    if (sel) for (const id of sel) if (!l.some((e) => e.id === id)) sel.delete(id);
    const n = sel ? sel.size : 0;
    planChrome(l);
    sel ? (document.body.dataset.sel = "") : delete document.body.dataset.sel;
    $("selbar").hidden = !sel;
    $("selN").textContent = n ? n + " selected" : "None selected";
    $("selDel").disabled = $("selEd").disabled = !n;
    $("allSel").textContent = n && n === l.length ? "Select none" : "Select all";
    for (const b of $("plist").querySelectorAll("[data-e]")) {
      const on = !!sel && sel.has(b.dataset.e);
      sel ? b.setAttribute("aria-pressed", on) : b.removeAttribute("aria-pressed");
      b.parentNode.classList.toggle("sel", on);
    }
    for (const b of $("plist").querySelectorAll("[data-sg]")) {
      const g = l.filter((e) => e.g === b.dataset.sg);
      b.textContent = sel && g.every((e) => sel.has(e.id)) ? "Clear" : "Select all";
      b.setAttribute("aria-label", b.textContent + " " + b.dataset.sg);
      b.closest(".grp").classList.toggle("all", b.textContent === "Clear");
    }
  }
  /* selecting adds one step to the browser history, so the phone's Back button leaves it */
  function startSel(id) {
    if (moving) return;
    shut();
    sel = new Set(id ? [id] : []);
    try {
      history.pushState({ sel: 1 }, "");
    } catch {}
    marks();
  }
  function endSel() {
    sel = null;
    marks();
  }
  /* everything around the list */
  function planChrome(l) {
    const busy = moving || !!sel;
    $("moreWrap").hidden = $("toLib").hidden = $("add").hidden = busy;
    $("moved").hidden = !moving;
    $("allSel").hidden = !sel;
    /* the card keeps its size: a row under a finger must not move */
    $("rename").classList.toggle("off", busy);
    $("psum").hidden = !busy && l.length > 0;
    $("psum").textContent = moving ? "Use the arrows to change the order, then tap Done." : sel ? "Tap exercises to select them." : "No exercises in this workout yet.";
    $("phint").hidden = busy || !l.length;
    $("phint").textContent = "Tap an exercise to change it. " + (matchMedia("(pointer: coarse)").matches ? "Press and hold to select several. Swipe to delete." : "Use the ••• menu to select several.");
  }
  function leaveSel() {
    endSel();
    if (history.state?.sel) history.back();
  }
  addEventListener("popstate", () => sel && endSel());
  const flip = (ids) => {
    const all1 = ids.every((i) => sel.has(i));
    for (const i of ids) all1 ? sel.delete(i) : sel.add(i);
    marks();
  };
  $("allSel").onclick = () => flip(planOf(pd).map((e) => e.id));
  $("selX").onclick = leaveSel;
  $("selDel").onclick = () => drop([...sel]);
  addEventListener("keydown", (v) => {
    if (v.key !== "Escape" || document.querySelector("dialog[open]")) return;
    if (!$("menu").hidden) {
      menu(false);
      $("more").focus();
    } else if (openRow) shut();
    else if (sel) leaveSel();
  });

  /* the More menu */
  function menu(on) {
    $("menu").hidden = !on;
    $("more").setAttribute("aria-expanded", on);
    if (on) $("menu").querySelector("button:not(:disabled)")?.focus();
  }
  $("more").onclick = () => menu($("menu").hidden);
  addEventListener("pointerdown", (v) => {
    if (!v.target.closest?.("#moreWrap")) menu(false);
    if (openRow && !openRow.contains(v.target)) shut();
  });
  $("menu").onclick = (v) => {
    const b = v.target.closest("button");
    if (!b) return;
    menu(false);
    if (b.id === "mSel") {
      startSel();
      $("allSel").focus();
    } else if (b.id === "mPaste") go("plan/paste");
    else if (b.id === "mOrder") {
      moving = true;
      planPage();
      $("moved").focus();
    } else openExport(b.id === "mPdf" ? "pdf" : "text");
  };
  $("moved").onclick = () => {
    moving = false;
    planPage();
    $("more").focus();
  };
  $("pdays").onclick = (v) => {
    const b = v.target.closest("[data-d]");
    if (!b) return;
    pd = +b.dataset.d;
    sel?.clear();
    planPage();
    if (sub === "add" || sub === "paste") {
      aDays = String(pd);
      drawAdd();
    }
  };

  /* press and hold, and swipe */
  let openRow = null /* the row whose delete button shows */,
    touch = null /* the finger that is down */,
    swallow = false /* this press already did something, so it is not a tap too */;
  const BINW = 84;
  function slide(li, x, glide) {
    const pick = li.querySelector(".pick"),
      bin = li.querySelector(".bin");
    li.classList.toggle("glide", !!glide);
    pick.style.transform = x ? `translateX(${x}px)` : "";
    bin.hidden = !x;
    bin.style.width = Math.abs(x) + "px";
    li.classList.toggle("fromLeft", x > 0);
  }
  function shut() {
    if (openRow) slide(openRow, 0);
    openRow = null;
  }
  const letGo = () => {
    clearTimeout(touch?.hold);
    touch = null;
  };
  $("plist").onpointerdown = (v) => {
    swallow = false;
    letGo();
    binDown = v.isPrimary && !v.button ? v.target.closest("[data-bin]") : null;
    const pick = v.target.closest("[data-e]");
    if (!pick || !v.isPrimary || v.button || moving) return;
    const li = pick.parentNode,
      was = openRow === li ? li.offX : 0;
    if (openRow) swallow = true; /* a tap beside an open delete button only closes it */
    touch = { id: v.pointerId, x: v.clientX, y: v.clientY, li, was, pick };
    if (!sel && !openRow)
      touch.hold = setTimeout(() => {
        letGo();
        swallow = true;
        navigator.vibrate?.(15);
        startSel(pick.dataset.e);
      }, 500);
  };
  $("plist").onpointermove = (v) => {
    const t = touch;
    if (!t || v.pointerId !== t.id) return;
    const dx = v.clientX - t.x,
      dy = v.clientY - t.y;
    if (!t.swipe) {
      if (Math.hypot(dx, dy) < 10) return;
      clearTimeout(t.hold);
      /* the edges of the screen belong to the phone's own Back swipe */
      const edge = t.x < 24 || t.x > innerWidth - 24;
      if (sel || edge || v.pointerType === "mouse" || Math.abs(dx) < Math.abs(dy) * 1.2) return letGo();
      t.swipe = swallow = true;
      if (openRow !== t.li) shut();
      try {
        t.pick.setPointerCapture(v.pointerId);
      } catch {}
    }
    t.at = Math.max(-BINW - 16, Math.min(BINW + 16, t.was + dx));
    slide(t.li, t.at);
  };
  /* right after a swipe, a browser may not turn a tap into a click. If no click comes, the lifted finger counts as one.
     The short wait keeps a late click from landing on the pop-up that opens next. */
  let binDown = null,
    binT;
  function tapBin(b) {
    clearTimeout(binT);
    binDown = null;
    if (b.isConnected) drop([b.dataset.bin]);
  }
  $("plist").onpointerup = (v) => {
    const b = binDown;
    if (b && v.target.closest("[data-bin]") === b) {
      clearTimeout(binT);
      binT = setTimeout(() => tapBin(b), 350);
      return;
    }
    const t = touch;
    letGo();
    if (!t) return;
    if (!t.swipe) return shut();
    const far = Math.abs(t.at) > BINW / 2 && (!t.was || Math.sign(t.at) === Math.sign(t.was));
    t.li.offX = far ? Math.sign(t.at) * BINW : 0;
    slide(t.li, t.li.offX, far);
    openRow = far ? t.li : null;
  };
  $("plist").onpointercancel = () => {
    const t = touch;
    letGo();
    if (t?.swipe) {
      slide(t.li, 0);
      openRow = null;
    }
  };
  /* a held finger must not open the phone's own menu */
  $("plist").oncontextmenu = (v) => v.target.closest("[data-e]") && !moving && v.preventDefault();
  addEventListener("scroll", () => !touch?.swipe && shut(), { passive: true });

  $("plist").onclick = (v) => {
    const bin = v.target.closest("[data-bin]"),
      e = v.target.closest("[data-e]"),
      b = v.target.closest(".mv");
    if (bin) return tapBin(bin);
    if (swallow && v.detail) {
      swallow = false;
      return;
    }
    const fold = v.target.closest("[data-gf]")?.dataset.gf,
      plus = v.target.closest("[data-ag]")?.dataset.ag;
    if (fold) {
      const x = groups(planOf(pd));
      pfolds[fold] = !isOpen(fold, x.find((y) => y[0] === fold)[1], x.length);
      planPage();
      return $("plist").querySelector(`button[data-gf="${fold}"]`).focus({ preventScroll: true });
    }
    if (plus) {
      addTo = plus;
      return go("plan/add");
    }
    if (v.target.closest("[data-lib]")) return go("plan/lib");
    if (sel) {
      if (e) return flip([e.dataset.e]);
      const g = v.target.closest(".g")?.querySelector("[data-sg]")?.dataset.sg;
      return g && flip(planOf(pd).filter((x) => x.g === g).map((x) => x.id));
    }
    if (e) return go("plan/" + encodeURIComponent(e.dataset.e));
    if (!b) return;
    if (inSet()) return tell1("End this set before changing the plan.");
    const by = +b.dataset.by,
      gs = groups(planOf(pd));
    let same;
    if (b.dataset.mg) {
      /* put this group on the other side of its neighbour */
      const g = b.dataset.mg,
        to = gs[gs.findIndex((x) => x[0] === g) + by]?.[0];
      if (!to) return;
      gord = gord.filter((x) => x !== g);
      gord.splice(gord.indexOf(to) + (by > 0 ? 1 : 0), 0, g);
      same = `[data-mg="${CSS.escape(g)}"]`;
      save();
      list();
      draw();
    } else {
      const id = b.dataset.mv,
        x = gs.map((y) => y[1]).find((y) => y.some((e) => e.id === id)),
        i = x.findIndex((e) => e.id === id),
        a = x[i],
        c = x[i + by];
      if (!c) return;
      same = `[data-mv="${CSS.escape(id)}"]`;
      put({ ...a, n: c.n }, { ...c, n: a.n });
    }
    /* keep the finger or keyboard on the same item */
    const again = [...$("plist").querySelectorAll(same)];
    (again.find((y) => y.dataset.by === b.dataset.by && !y.disabled) || again.find((y) => !y.disabled))?.focus();
  };
  $("rename").onclick = () => {
    $("renT").textContent = "Rename workout " + pd;
    $("renI").value = dayName(pd);
    $("renI").placeholder = autoName(pd);
    $("renAuto").hidden = !ownNames[pd];
    $("renTip").textContent = ownNames[pd] ? "This is your own name for the workout." : "This name follows your exercises. Type your own to keep it fixed.";
    $("ren").showModal();
    $("renI").select();
  };
  $("renAuto").onclick = () => {
    delete ownNames[pd];
    save();
    $("ren").close();
    list();
  };
  $("renX").onclick = () => $("ren").close();
  $("renF").onsubmit = (v) => {
    v.preventDefault();
    const t = $("renI").value.trim();
    /* empty, or the same as the automatic name: the day is named by its exercises */
    if (!t || t === autoName(pd)) delete ownNames[pd];
    else ownNames[pd] = t;
    save();
    $("ren").close();
    list();
  };

  /* ---------- EDIT EXERCISE PAGE ---------- */
  const F = {
    name: "fName",
    g: "fGroup",
    sets: "fSets",
    reps: "fReps",
    first: "fFirst",
    down: "fDown",
    hold: "fHold",
    up: "fUp",
    rest: "fRest",
  };
  let fd = "1" /* the days chosen in the form */,
    typed = false /* numbers changed by hand: a known name no longer fills them in */,
    fv = "Lift" /* the word for lifting this exercise */,
    wasKind = "" /* the type before it was changed */;
  $("fGroup").innerHTML = G.map((g) => `<option>${g}</option>`).join("");
  function openForm() {
    dirty = false;
    const full1 = sub === "add" || sub === "paste",
      lib1 = /^lib/.test(sub);
    $("lib").hidden = !lib1;
    $("editor").hidden = !sub || full1 || lib1;
    $("picker").hidden = !full1;
    $("empty").hidden = !!sub;
    if (!sub) return;
    if (lib1) return openLib();
    if (full1) return openAdd();
    const e = every().find((x) => x.id === sub) || {
      ...tplOf(newName || "-", newName ? "" : dayGroups()[0]),
      name: newName,
      d: kept?.d || String(pd),
    };
    newName = "";
    typed = false;
    if (!visDays(e).includes(String(pd))) pd = +(visDays(e)[0] || pd);
    fd = e.d;
    dayChips("fDays", fd);
    $("fMore").open = false;
    $("again").hidden = sub !== "new";
    for (const k in F) $(F[k]).value = e[k];
    $("fKg").value = wt[e.id] ? round1(shown(wt[e.id])) : "";
    $("lKg").textContent = `Weight, ${unit}`;
    fv = e.v || "Lift";
    kind();
    $("dt").textContent = sub === "new" ? "Create your own exercise" : "Edit exercise";
    $("del").hidden = sub === "new";
    $("planEdit").scrollTop = 0;
  }
  function kind() {
    const k = $("fFirst").value,
      t = /still|go/.test(k),
      one = k === "one",
      h = (i, x) => ($(i).closest(".sp, label").hidden = x);
    h("fReps", t);
    h("fUp", t);
    h("fHold", one);
    h("fKg", t);
    /* a timer shows its time in place of the reps */
    const [d, o, u] = ["fDown", "fHold", "fUp"].map((i) => $(i).closest(".sp"));
    t ? $("fReps").closest("label").after(o) : $("fSpRow").append(...(k === "up" ? [u, o, d] : [d, o, u]));
    h("fDown", t || one);
    $("fSpeed").hidden = t;
    $("fMoreT").textContent = "Type of exercise: " + (t ? "timer" : one ? "steady" : k === "down" ? "lower first" : fv.toLowerCase() + " first");
    [$("lDown").textContent, $("lHold").textContent, $("lUp").textContent] = t ? ["", "Time, seconds", ""] : [downWord(fv), "Hold", one ? "One rep" : fv];
    wasKind = k;
    for (const b of $("fSpRow").querySelectorAll("[data-by]"))
      b.setAttribute("aria-label", b.closest(".sp").querySelector("label").textContent + (b.dataset.by > 0 ? ": one second more" : ": one second less"));
    $("fHelp").textContent = {
      down: "You go down first, hold, then push back up.",
      up: "You lift or pull first, hold, then lower slowly.",
      one: "The same movement again and again, with no hold.",
      still: "You stay in one position until the time is up.",
      go: "You keep moving until the time is up.",
    }[k];
    total();
  }
  const downWord = (v) => (/Pull|Lift|Curl|Push up|Press/.test(v) ? "Lower" : "Return"),
    usualFor = (name, k) => (k === "one" ? [0, 0, 2] : GymLib.speed(name)),
    SP = ["fDown", "fHold", "fUp"];
  function usualSpeed() {
    usualFor($("fName").value, $("fFirst").value).forEach((x, i) => ($(SP[i]).value = x));
  }
  /* are these the usual seconds, or the person's own? */
  function speedNote() {
    const k = $("fFirst").value,
      us = usualFor($("fName").value, k),
      same = us.every((x, i) => (k === "one" && i < 2) || $(SP[i]).value === String(x)),
      parts = [[$("lDown").textContent, us[0]], ["Hold", us[1]], [$("lUp").textContent, us[2]]];
    $("fUsual").hidden = same;
    $("fSpT").textContent = same
      ? "This is the usual speed for this type of exercise. Change it if you like."
      : "Your own speed. Usual: " + (k === "one" ? "2 seconds" : (k === "up" ? parts.reverse() : parts).map(([w, n]) => w + " " + n).join(", ")) + ".";
  }
  $("fUsual").onclick = () => {
    usualSpeed();
    dirty = true;
    total();
    $("fSpRow").querySelector("[data-by]").focus({ preventScroll: true });
  };
  $("fSpRow").onclick = (v) => {
    const b = v.target.closest("[data-by]");
    if (!b) return;
    const i = b.closest(".sp").querySelector("input");
    i.value = clampN((+i.value || 0) + +b.dataset.by, 0, 30);
    dirty = typed = true;
    total();
  };
  /* tells the person what their numbers add up to */
  function total() {
    const v = (i) => Math.max(0, +$(i).value || 0),
      k = $("fFirst").value,
      t = /still|go/.test(k),
      each = t ? v("fHold") : k === "one" ? v("fUp") || 1 : v("fDown") + v("fHold") + v("fUp"),
      set = t ? each : each * v("fReps"),
      say = (s) => (s < 60 ? secsText(s) : Math.floor(s / 60) + " min" + (s % 60 ? " " + (s % 60) + " sec" : ""));
    speedNote();
    $("fSum").textContent =
      (t ? "" : `Each rep takes ${say(each)}. `) +
      `One set takes ${say(set)}. With rest, the whole exercise takes about ${say(v("fSets") * (set + v("fRest")))}.`;
  }
  $("editor").addEventListener("input", (v) => {
    dirty = true;
    if (v.target.id !== "fName") typed = true;
    total();
  });
  $("fDays").onclick = (v) => {
    const k = v.target.closest("[data-k]")?.dataset.k;
    if (!k) return;
    fd = flipDay(fd, k);
    dirty = true;
    dayChips("fDays", fd);
    $("fDays").querySelector(`[data-k="${k}"]`).focus();
  };
  /* a new exercise with a name the app knows fills in the rest by itself */
  $("fName").onchange = () => {
    const name = $("fName").value.trim();
    if (sub !== "new" || typed || !name) return;
    const e = tplOf(name);
    for (const k in F) if (k !== "name") $(F[k]).value = e[k];
    fv = e.v;
    kind();
  };
  $("fFirst").onchange = () => {
    const k = $("fFirst").value;
    /* up first and down first share their seconds; the other kinds need new ones */
    if (/still|go/.test(k)) {
      if (!/still|go/.test(wasKind)) $("fHold").value = 30;
    } else if (!(/up|down/.test(k) && /up|down/.test(wasKind))) usualSpeed();
    kind();
  };
  $("add").onclick = () => go("plan/add");
  $("cancel").onclick = $("back").onclick = () => go(kept ? "plan/add" : "plan");
  function put(...es) {
    for (const e of es) {
      own[e.id] = e;
      pend.add(e.id);
    }
    save();
    flush();
    list();
    draw();
  }
  $("editor").onsubmit = (v) => {
    v.preventDefault();
    const more = v.submitter === $("again");
    if (inSet()) return tell1("End this set before changing the plan.");
    const old = every().find((x) => x.id === sub),
      e = {
        v: old ? "Lift" : tplOf($("fName").value).v,
        ...old,
        d: fd,
        id: old ? old.id : "x" + Date.now().toString(36),
        n: old ? old.n : Date.now(),
      };
    for (const k in F)
      e[k] = ["name", "first", "g"].includes(k) ? $(F[k]).value.trim() : Math.round(+$(F[k]).value);
    if (!e.name) return;
    if (timed(e)) e.reps = 1;
    if (e.first === "one" && !e.up) e.up = 1;
    if (timed(e) && !e.hold) e.hold = 30;
    if (!timed(e) && !e.down && !e.hold && !e.up) e.up = 1;
    dirty = false;
    if (!visDays(e).includes(String(pd))) pd = +visDays(e)[0];
    if (!timed(e) && $("fKg").value !== String(wt[e.id] ? round1(shown(wt[e.id])) : "")) {
      if (+$("fKg").value > 0) wt[e.id] = toKg(+$("fKg").value);
      else delete wt[e.id];
    }
    put(e);
    if (more) {
      openForm();
      scrollTo(0, 0);
      $("fName").focus();
    } else go(kept?.m.size ? "plan/add" : "plan");
    tell1(old ? "Saved." : e.name + " added to your plan.");
  };
  /* ---------- FINDING AND READING EXERCISES ----------
     tplOf(name) gives a ready exercise for a name; readLine("bench press 4x10 60kg") also reads the numbers. */
  const USUAL = { "Warm-up": [1, 10, 10], Cardio: [1, 1, 60], Abs: [3, 10, 30], Back: [3, 10, 60], Biceps: [3, 10, 60], Legs: [3, 12, 60], Shoulders: [3, 12, 60], Chest: [3, 12, 60], Triceps: [3, 12, 60], Forearms: [3, 12, 45] },
    SHORT = { db: "dumbbell", dbs: "dumbbell", bb: "barbell", kb: "kettlebell", ohp: "overhead press", tricep: "triceps", bicep: "biceps", mc: "machine" },
    wordsOf = (t) =>
      String(t)
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
        .trim()
        .split(" ")
        .flatMap((w) => (SHORT[w] || w).split(" ")),
    one1 = (w) => (w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w),
    /* "Push-ups", "push up" and "pushup" are the same name */
    nameKey = (t) => one1(wordsOf(t).map(one1).join(""));
  function template(name, g, first, v, hold) {
    const [sets, reps, rest] = USUAL[g],
      sp = GymLib.speed(name),
      t = first === "still" || first === "go";
    return { name, g, first, v: v || "Lift", sets, reps: t ? 1 : reps, rest, down: t || first === "one" ? 0 : sp[0], hold: t ? hold || 30 : first === "one" ? 0 : sp[1], up: t ? 0 : first === "one" ? 2 : sp[2] };
  }
  const FIELDS = ["name", "g", "first", "v", "sets", "reps", "rest", "down", "hold", "up"],
    pickOf = (e) => Object.fromEntries(FIELDS.map((k) => [k, e[k]])),
    LIB = [...base.filter((e) => !GymLib.own.includes(e.name) && !GymLib.list.some((x) => x.name === e.name)).map((e) => ({ ...pickOf(e), also: (GymLib.more[e.name] || "").split(", ").filter(Boolean) })), ...GymLib.list.map((x) => ({ ...template(x.name, x.g, x.first, x.v, x.hold), also: x.also }))],
    byKey = new Map();
  for (const x of LIB) byKey.set(nameKey(x.name), x);
  for (const x of LIB) for (const a of x.also) if (!byKey.has(nameKey(a))) byKey.set(nameKey(a), x);
  /* the person's own exercises are found too */
  const ownList = () => every().filter((e, i, l) => !byKey.has(nameKey(e.name)) && l.findIndex((x) => nameKey(x.name) === nameKey(e.name)) === i).map((e) => ({ ...pickOf(e), also: [] })),
    lookup = (name) => byKey.get(nameKey(name)) || ownList().find((e) => nameKey(e.name) === nameKey(name));
  /* a name nobody knows: guess the muscle group and the kind of movement from its words */
  const GUESS = [
    [/plank|\bhold\b|\bhang/, "Abs", "still"],
    [/\bwalk|\brun|\bjog|cycl|\bbike|treadmill|cardio|stairs|swim/, "Cardio", "go"],
    [/stretch|warm|mobility/, "Warm-up", "one"],
    [/leg curl|hamstring/, "Legs", "up", "Curl"],
    [/wrist|forearm|grip/, "Forearms", "up", "Curl"],
    [/curl|bicep/, "Biceps", "up", "Curl"],
    [/squat|lunge/, "Legs", "down", "Push up"],
    [/crunch|sit.?up|\babs?\b|twist|\bcore\b/, "Abs", "up", "Crunch"],
    [/tricep|push.?down|skull/, "Triceps", "up", "Extend"],
    [/\bdips?\b/, "Triceps", "down", "Push up"],
    [/bench|chest|\bpec|push.?up/, "Chest", "down", "Press"],
    [/\bfl(y|ye|ie)s?\b|crossover/, "Chest", "up", "Squeeze"],
    [/\blegs?\b|calf|calves|glute|\bhip|thigh|deadlift|step.?up/, "Legs", "up", "Lift"],
    [/shoulder|lateral|overhead|delt|press/, "Shoulders", "up", "Press"],
    [/shrug|raise/, "Shoulders", "up", "Lift"],
    [/\brow|pull|\blats?\b|\bback\b/, "Back", "up", "Pull"],
  ];
  function tplOf(name, g) {
    const x = lookup(name);
    /* an exercise under the heading it has in the starting plan stays there: a push-up can be a warm-up */
    const own0 = g && base.find((e) => e.g === g && nameKey(e.name) === nameKey(name));
    if (own0) return pickOf(own0);
    if (x) return pickOf(x);
    const t = wordsOf(name).join(" "),
      [, g1, first, v] = GUESS.find((r) => r[0].test(t)) || [0, dayGroups()[0] || "Back", "up", "Lift"];
    return template(String(name).slice(0, 40), g || g1, first, v, first === "go" ? 600 : 30);
  }
  /* muscle groups named in the day's name, such as "Legs + shoulders" */
  const dayGroups = () => G.filter((g) => nameKey(dayName(pd)).includes(nameKey(g)));

  /* ---------- HOW TO DO AN EXERCISE ----------
     The ? buttons open a moving example (moves.js). A running set waits until it is closed. */
  const ASK = (e) => `<button class="ask" data-eg="${esc(e.id)}" aria-label="How to do ${esc(e.name)}"><i>?</i></button>`,
    still = matchMedia("(prefers-reduced-motion: reduce)"),
    /* the example for an exercise: chosen by the person, or found by its name */
    egOf = (e) => [egs[nameKey(e.name)], e.name, byKey.get(nameKey(e.name))?.name].find((n) => n && GymMoves.get(n)) || "";
  /* the small picture of an exercise: from its example, or the usual one for its muscle group */
  function picOf(name, g) {
    const n = egOf({ name });
    return n ? GymMoves.thumb(n) : GymArt.of(name, g);
  }
  let egE = null,
    egT = 0,
    egBack = null;
  function askEg(e) {
    if (!e || $("egd").open) return;
    egE = e;
    egBack = null;
    const p = run && run.q[run.i];
    /* a rest may run on, unless the voice would start the next set by itself */
    if (p && !run.paused && (run.ear || p.k !== "rest")) {
      if (run.ear) earOff();
      else {
        run.left = run.end - now();
        run.paused = true;
      }
      draw();
      egBack = () => run?.paused && press();
    }
    $("egWait").hidden = !egBack;
    showEg(egOf(e));
    $("egd").showModal();
    $("egd").scrollTop = 0;
  }
  function showEg(n) {
    cancelAnimationFrame(egT);
    $("egT").textContent = egE.name;
    $("egShow").hidden = !n;
    $("egPick").hidden = !!n;
    if (!n) return pickEg();
    const mv = GymMoves.get(n),
      same = nameKey(n) === nameKey(egE.name);
    $("egAs").hidden = same;
    $("egAsT").textContent = "Example shown: " + n;
    $("egFeel").textContent = mv.feel;
    $("egSteps").innerHTML = mv.steps.map((s) => `<li>${esc(s)}</li>`).join("");
    const box = $("egFig"),
      svg = (t) => `<svg class="move" viewBox="0 0 200 165" aria-hidden="true">${GymMoves.frame(n, t).svg}</svg>`,
      li = [...$("egSteps").children];
    box.setAttribute("aria-label", "Example of " + n);
    if (still.matches) {
      box.className = "both";
      box.innerHTML = GymMoves.ends(n).map(svg).join("");
      return;
    }
    box.className = "";
    box.innerHTML = svg(0);
    let from = 0,
      was = -2;
    const next = (t) => {
      from ||= t;
      const f = GymMoves.frame(n, (t - from) / 1000);
      box.firstChild.innerHTML = f.svg;
      if (f.step !== was) {
        was = f.step;
        li.forEach((x, i) => x.classList.toggle("on", i === was));
      }
      egT = requestAnimationFrame(next);
    };
    egT = requestAnimationFrame(next);
  }
  /* no example has this name: the person picks the one that looks like it, once */
  function pickEg() {
    const words = new Set(wordsOf(egE.name).map(one1)),
      hits = (x) => wordsOf(x.name).filter((w) => w.length > 2 && words.has(one1(w))).length,
      near = LIB.filter(hits).sort((a, b) => hits(b) - hits(a) || (b.g === egE.g) - (a.g === egE.g)),
      few = (near.length ? near : LIB.filter((x) => x.g === egE.g)).slice(0, 4);
    $("egNear").innerHTML = few.map((x) => `<li><button class="pick chev" data-n="${esc(x.name)}">${tile(x)}<span><b>${esc(x.name)}</b>${x.g}</span></button></li>`).join("");
    $("egAll").innerHTML =
      '<option value="">Choose from all examples</option>' +
      G.map((g) => `<optgroup label="${g}">${LIB.filter((x) => x.g === g).map((x) => `<option>${esc(x.name)}</option>`).join("")}</optgroup>`).join("");
  }
  const takeEg = (n) => {
    if (!GymMoves.get(n)) return;
    egs[nameKey(egE.name)] = n;
    save();
    list();
    draw();
    if (page === "plan" && sub === "add") drawFound();
    showEg(n);
    $("egd").scrollTop = 0;
    $("egOk").focus();
  };
  $("egNear").onclick = (v) => {
    const b = v.target.closest("[data-n]");
    if (b) takeEg(b.dataset.n);
  };
  $("egAll").onchange = () => takeEg($("egAll").value);
  $("egOther").onclick = () => {
    showEg("");
    $("egNear").querySelector("button")?.focus();
  };
  const endEg = () => {
    const f = egBack;
    egBack = null;
    cancelAnimationFrame(egT);
    f?.();
  };
  $("egd").onclose = endEg;
  $("egOk").onclick = $("egX").onclick = () => $("egd").close();
  $("egd").onclick = (v) => {
    const r = $("egd").getBoundingClientRect();
    if (v.target === $("egd") && (v.clientX < r.left || v.clientX > r.right || v.clientY < r.top || v.clientY > r.bottom)) $("egd").close();
  };
  /* the phone's Back button: route() calls this first, so the set runs again before it asks about leaving */
  function closeEg() {
    if (!$("egd").open) return;
    endEg();
    $("egd").close();
  }
  $("eg").onclick = () => askEg(ex());
  $("card").onclick = (v) => v.target.closest("[data-eg]") && askEg(ex());

  const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(v))),
    DUR = "(\\d+):(\\d\\d)|(\\d+(?:[.,]\\d+)?)\\s*(?:minutes|minute|mins|min|m)\\b\\.?(?:\\s*(\\d+)\\s*(?:seconds|second|secs|sec|s)\\b)?|(\\d+)\\s*(?:seconds|second|secs|sec|s\\b|[\"″])",
    durOf = (m, i) => (m[i] ? +m[i] * 60 + +m[i + 1] : m[i + 2] ? +m[i + 2].replace(",", ".") * 60 + (+m[i + 3] || 0) : +m[i + 4]),
    RE = {
      rest: new RegExp(`(?:\\brest(?:ing)?\\b\\s*(?:for|of|[:=-])?\\s*(?:${DUR}|(\\d+)))|(?:(?:${DUR})\\s*rest\\b)`, "i"),
      kg: /@?\s*(\d+(?:[.,]\d+)?)\s*(kgs?|kilos?|lbs?|pounds?)\b/i,
      timed: new RegExp(`(\\d+)\\s*(?:sets?\\s*(?:of|x|×|\\*)?|x|×|\\*)\\s*(?:${DUR})`, "i"),
      reps: /(\d+)\s*(?:sets?\s*(?:of|x|×|\*|,)?|x|×|\*)\s*(\d+)(?:\s*[-–/]\s*(\d+))?\s*(?:reps?\b|times\b)?/i,
      dur: new RegExp(DUR, "i"),
      sets: /(\d+)\s*sets?\b/i,
      only: /(\d+)\s*reps?\b/i,
    };
  /* gives { name, over } where over holds only the numbers that were written */
  function readLine(text) {
    let t = " " + text.replace(/[\u00a0\t]/g, " ") + " ",
      m;
    const over = {},
      take = (re) => {
        m = t.match(re);
        if (m) t = t.slice(0, m.index) + " , " + t.slice(m.index + m[0].length);
        return m;
      };
    if (take(RE.rest)) over.rest = clampN(m[6] !== undefined ? +m[6] : m[1] || m[3] || m[5] ? durOf(m, 1) : durOf(m, 7), 0, 900);
    if (take(RE.kg)) over.w = Math.min(500, +m[1].replace(",", ".") * (/^(lb|p)/i.test(m[2]) ? LB : 1));
    if (take(RE.timed)) {
      over.sets = clampN(+m[1], 1, 20);
      over.hold = clampN(durOf(m, 2), 1, 7200);
    } else if (take(RE.reps)) {
      over.sets = clampN(+m[1], 1, 20);
      over.reps = clampN(Math.max(+m[2], +m[3] || 0), 1, 100);
    } else {
      if (take(RE.sets)) over.sets = clampN(+m[1], 1, 20);
      if (take(RE.only)) over.reps = clampN(+m[1], 1, 100);
      else if (take(RE.dur)) over.hold = clampN(durOf(m, 1), 1, 7200);
    }
    m = t.match(/(\d+)\s*[x×*]\s*(?:failure|max|amrap)\b/i);
    if (m) {
      over.sets = clampN(+m[1], 1, 20);
      t = t.replace(m[0], " , ");
    }
    const name = t
      .replace(/\b(?:each|per)\s+(?:leg|side|arm|hand)s?\b/i, " , ")
      .replace(/\(\s*[,\s]*\)/g, " ")
      .replace(/\s+/g, " ")
      .replace(/^[\s,:;@|•·*–—-]+|[\s,:;@|•·*(–—-]+$/g, "")
      .replace(/\s*,(\s*,)+\s*/g, ", ")
      .slice(0, 40)
      .trim();
    return { name, over };
  }
  /* a ready exercise with the written numbers, or with a goal (sets, reps and rest for every lift) */
  function withNumbers(tpl, over = {}, goal) {
    const e = { ...tpl };
    if (goal && !timed(e) && !/Warm-up|Cardio/.test(e.g)) Object.assign(e, goal);
    if (over.hold && !over.reps && !timed(e)) Object.assign(e, { first: "still", reps: 1, down: 0, up: 0 });
    if (over.reps && timed(e)) Object.assign(e, { first: "one", down: 0, hold: 0, up: 2 });
    for (const k of ["sets", "reps", "rest", "hold"]) if (over[k] !== undefined && (k !== "hold" || timed(e))) e[k] = over[k];
    return e;
  }
  const WEEK = /^(mon|tues?|wed(nes)?|thu(rs)?|fri|sat(ur)?|sun)(day)?\b\s*[:.,–—-]*\s*(.*)$/i,
    HEADS = { core: "Abs", arm: "Biceps", leg: "Legs", glute: "Legs", warmup: "Warm-up", conditioning: "Cardio", tricep: "Triceps", bicep: "Biceps", stretching: "Warm-up" };
  /* a whole plan as text: day lines, muscle groups and exercises, in any mix */
  function readPlan(text) {
    const days = {},
      skipped = [];
    let k = "",
      g = "",
      last = 0,
      week = "" /* a weekday that has no exercise yet: rest days do not count */;
    const start = (n, name) => {
      k = String(n);
      g = "";
      last = n;
      week = "";
      days[k] ??= { name: "", l: [] };
      if (name) days[k].name = name.slice(0, 30);
    };
    for (const raw of text.slice(0, 40000).split(/\r?\n/)) {
      const bullet = /^\s*([-*•·–—]|\d+[.)])\s+/.test(raw),
        line = raw.replace(/\*+/g, (s, at) => (/\d\s*$/.test(raw.slice(0, at)) && /^\s*\d/.test(raw.slice(at + s.length)) ? s : "")).replace(/^\s*([-•·–—]+|\d+[.)])\s+/, "").replace(/_/g, " ").trim();
      if (!/[\p{L}]/u.test(line)) continue;
      /* "Day 1", "Workout 2: Back", and with letters as many trainers write it: "Workout A - Push" */
      let m = line.match(/^(?:day|workout|session)\s*(\d+\b|[a-g](?=\s*(?:$|[:.,–—()-])))\s*[:.,–—()-]*\s*(.*?)\)?$/i);
      if (m) {
        if (/[a-g]/i.test(m[1])) m[1] = m[1].toLowerCase().charCodeAt(0) - 96;
        if (+m[1] < 1 || +m[1] > 7) {
          k = "x";
          skipped.push(line);
        } else start(+m[1], m[2]);
        continue;
      }
      m = !bullet && line.match(WEEK);
      if (m && !/\d\s*[x×*]\s*\d/i.test(line)) {
        week = m[6] || line.match(/^\w+/)[0];
        g = "";
        continue;
      }
      if (k === "x" && !week) {
        skipped.push(line);
        continue;
      }
      const hk = nameKey(line),
        head = G.find((x) => nameKey(x) === hk) || HEADS[hk];
      if (head && !bullet) {
        g = G.includes(head) && nameKey(head) === hk ? head : "";
        continue;
      }
      const { name, over } = readLine(line);
      if (!name || (!Object.keys(over).length && !lookup(name))) {
        skipped.push(line);
        continue;
      }
      if (week) {
        if (last > 6) {
          skipped.push(line);
          continue;
        }
        const was = g;
        start(last + 1, week);
        g = was;
      }
      const at = k || "?";
      days[at] ??= { name: "", l: [] };
      days[at].l.push({ name, over, g });
    }
    for (const d in days) if (!days[d].l.length) delete days[d];
    return { days, skipped };
  }

  /* ---------- PUTTING EXERCISES IN THE PLAN ----------
     items = [{ name, d: days, e: exercise, over, w }]. The same exercise on more days becomes one entry, so its history stays together.
     clear = days that are emptied first. Returns how many were added; Undo puts everything back. */
  const sameWork = (a, b) => a.first === b.first && a.sets === b.sets && a.rest === b.rest && (timed(a) ? a.hold === b.hold : a.reps === b.reps),
    joinDays = (a, b) => (a === "0" || b === "0" ? "0" : [...new Set(a + b)].sort().join("")),
    without = (e, ks) => {
      const d = [...(e.d === "0" ? dayKeys().join("") : e.d)].filter((k) => !ks.includes(k)).join("");
      return d ? { ...e, d } : { ...e, gone: true };
    };
  function addItems(items, clear = [], change) {
    if (inSet()) return void tell1("End this set before changing the plan.");
    const was = { ownNames: { ...ownNames }, nd, dn, pd, cur, wt: { ...wt } },
      all1 = {},
      now1 = {};
    change?.();
    for (const e of plan0()) all1[e.id] = e;
    for (const i in own) if (!old0.includes(i)) all1[i] = { g: "Warm-up", d: "0", v: "Lift", ...own[i] };
    const get = (id) => now1[id] || all1[id],
      list1 = () => [...new Set([...Object.keys(all1), ...Object.keys(now1)])].map(get),
      on = (e, ks) => visDays(e).some((k) => ks.includes(k));
    for (const e of list1()) if (!e.gone && clear.length && on(e, clear)) now1[e.id] = without(e, clear);
    const mine = new Set(); /* entries made just now: two lines for one exercise on one day stay two */
    let n = 0,
      t = Date.now();
    for (const it of items) {
      const ks = it.d === "0" ? dayKeys() : [...it.d],
        key = nameKey(it.e.name),
        same = list1().filter((e) => nameKey(e.name) === key),
        live = same.filter((e) => !e.gone && !mine.has(e.id)),
        fixed = !it.usual;
      let e = same.find((x) => !x.gone && (fixed || !mine.has(x.id)) && (!fixed || sameWork(x, it.e)));
      if (e) {
        if (ks.every((k) => visDays(e).includes(k)) && !it.w) continue;
        now1[e.id] = { ...e, d: joinDays(e.d, it.d) };
      } else {
        /* the old numbers leave these days; if nothing is left of the old entry, it is changed instead of doubled */
        for (const x of live) if (on(x, ks)) now1[x.id] = without(x, ks);
        const free = same.map((x) => get(x.id)).find((x) => x.gone && !mine.has(x.id));
        e = { ...free, ...it.e, d: it.d, id: free ? free.id : "x" + t.toString(36), n: free && !clear.length ? free.n : t };
        delete e.gone;
        now1[e.id] = e;
      }
      if (clear.length) now1[e.id] = { ...now1[e.id], n: t };
      mine.add(e.id);
      if (it.w) wt[e.id] = it.w;
      t++;
      n++;
    }
    const ch = Object.values(now1);
    if (!ch.length) {
      save();
      list();
      return 0;
    }
    put(...ch);
    endEmpty();
    offerUndo(n ? `${count1(n, "exercise")} added.` : "Plan changed.", () => {
      ({ ownNames, nd, dn, pd, cur, wt } = was);
      put(...ch.map((e) => all1[e.id] || { ...e, gone: true }));
    });
    return n;
  }

  /* ---------- ADD EXERCISES PAGE ----------
     #plan/add: tap exercises, then Add. #plan/paste: a whole plan as text. Sets, reps and days wait in a pop-up. */
  const GOALS = [
      ["", "Usual", null],
      ["s", "Strength 5 × 5", { sets: 5, reps: 5, rest: 120 }],
      ["m", "Muscle 4 × 10", { sets: 4, reps: 10, rest: 60 }],
      ["e", "Endurance 3 × 15", { sets: 3, reps: 15, rest: 30 }],
    ],
    SHOW = ["Chest", "Back", "Shoulders", "Legs", "Biceps", "Triceps", "Abs", "Forearms", "Cardio", "Warm-up"],
    mouse = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
  let aGroup = "",
    aGoal = "",
    aDays = "1",
    aHits = [],
    newName = "",
    pasted = "",
    chosen = new Map() /* name key: { name, over } */;
  const dayWords = (d) => {
      if (d === "0") return "every workout";
      const l = [...d].filter((k) => +k <= nd);
      return l.length > 2 ? l.length + " workouts" : l.map((k) => "Workout " + k).join(" and ");
    },
    goalNow = () => GOALS.find((x) => x[0] === aGoal)[2],
    chosenEx = (c) => withNumbers(tplOf(c.name), c.over, goalNow()),
    numbers = (e) => `${e.sets} × ${work(e)}`,
    /* muscles this day already trains come first */
    showOrder = () => [...new Set([...dayGroups(), ...SHOW])];
  function openAdd() {
    chosen = new Map();
    aDays = String(pd);
    aGoal = $("aq").value = "";
    aGroup = addTo;
    addTo = "";
    if (kept) {
      chosen = kept.m;
      aDays = kept.d;
      aGoal = kept.goal;
      kept = null;
    }
    $("aText").value = pasted;
    pasted = "";
    drawAdd();
    $("planEdit").scrollTop = $("aGroups").scrollLeft = 0;
    if (aGroup) $("aGroups").scrollLeft = $("aGroups").querySelector("[aria-pressed=true]").offsetLeft - 60;
    if (mouse()) setTimeout(() => sub === "add" && $("aq").focus({ preventScroll: true }));
  }
  function drawAdd() {
    const list1 = sub === "add";
    $("aFind").hidden = $("aPick").hidden = !list1;
    $("aPaste").hidden = list1;
    $("adT").textContent = list1 ? "Add to " + dayWords(aDays) : "Paste a plan";
    $("aGroups").innerHTML = ["", ...showOrder()].map((g) => `<button data-g="${g}" aria-pressed="${g === aGroup}">${g || "All"}</button>`).join("");
    if (list1) drawFound();
    else {
      dayChips("aDays", aDays);
      drawPaste();
    }
  }
  function drawFound() {
    const { name, over } = readLine($("aq").value),
      q = wordsOf(name).filter(Boolean),
      key = nameKey(name),
      here = aDays === "0" ? dayKeys() : [...aDays],
      inPlan = new Set(every().filter((e) => here.every((k) => visDays(e).includes(k))).map((e) => nameKey(e.name))),
      mine = ownList(),
      pool = [...LIB, ...mine];
    for (const c of chosen.values()) if (!pool.some((x) => nameKey(x.name) === nameKey(c.name))) {
      const x = { ...tplOf(c.name), also: [] };
      mine.unshift(x);
      pool.unshift(x);
    }
    const rank = (x) => {
      const n = x.name.toLowerCase(),
        k = nameKey(x.name);
      if (k === key) return 0;
      if (x.also.some((a) => nameKey(a) === key)) return 1;
      if (k.startsWith(key)) return 2;
      const all1 = wordsOf([n, x.g, ...x.also].join(" "));
      return q.every((w) => all1.some((y) => y.startsWith(one1(w)))) ? 3 + n.length / 100 : q.every((w) => all1.join(" ").includes(w)) ? 5 : 9;
    };
    aHits = q.length ? pool.map((x) => [rank(x), x]).filter((x) => x[0] < 9).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, 30) : pool;
    const exact = key && aHits.some((x) => rank(x) < 2),
      row = (x) => {
        const k = nameKey(x.name),
          c = chosen.get(k),
          written = q.length && Object.keys(over).length,
          small = c ? numbers(chosenEx(c)) + (c.over.w ? ", " + fmtW(c.over.w) : "") : written ? numbers(withNumbers(x, over, goalNow())) : inPlan.has(k) ? "Already in your plan" : q.length ? x.g : GymMoves.get(egOf(x))?.feel || x.g;
        return `<li class="${c ? "sel" : ""}"><button class="pick" data-n="${esc(x.name)}" aria-pressed="${!!c}">${tile(x)}<span><b>${esc(x.name)}</b>${small}</span><i class="mk" aria-hidden="true"></i></button><button class="ask" data-how="${esc(x.name)}" aria-label="How to do ${esc(x.name)}"><i>?</i></button></li>`;
      },
      make = key && !exact ? `<li><button class="pick" data-n="${esc(name)}" data-new>${tile(tplOf(name))}<span><b>Create “${esc(name)}”</b>${tplOf(name).g}, ${numbers(withNumbers(tplOf(name), over, goalNow()))}</span><i class="mk" aria-hidden="true"></i></button></li>` : "";
    $("aGroups").hidden = q.length > 0;
    $("aOwn").hidden = !make;
    $("aList").innerHTML = q.length
      ? `<li class="grp"><ul>${aHits.map(row).join("")}${make}</ul></li>`
      : `<li class="grp"><ul><li><button id="aMake" class="pick chev"><span class="pic"><i class="mk"></i></span><span><b>Create your own exercise</b>Any name, your own sets and reps</span></button></li></ul></li>` +
        [["Your own exercises", mine.filter((x) => !aGroup || x.g === aGroup)], ...(aGroup ? [aGroup] : showOrder()).map((g) => [g, aHits.filter((x) => x.g === g && !mine.includes(x))])]
          .map(([t, l]) => (l.length ? `<li class="grp"><div class="g"><h3>${t}</h3></div><ul>${l.map(row).join("")}</ul></li>` : ""))
          .join("");
    drawCount();
  }
  function drawCount() {
    const n = sub === "add" ? chosen.size : 0;
    $("aBar").hidden = !n;
    $("aGo").textContent = "Add " + n;
    $("aGo").setAttribute("aria-label", "Add " + count1(n, "exercise"));
    $("aSay").textContent = n ? n + " chosen" : "";
    dirty = n > 0 || (sub === "paste" && !!$("aText").value.trim());
  }
  function choose(name, over, force) {
    const x = lookup(name),
      k = nameKey(x?.name || name);
    if (chosen.has(k) && !force) chosen.delete(k);
    else chosen.set(k, { name: x?.name || name, over });
  }
  $("aList").onclick = (v) => {
    const how = v.target.closest("[data-how]")?.dataset.how;
    if (how) return askEg(tplOf(how));
    if (v.target.closest("#aMake")) return makeOwn("");
    const b = v.target.closest("[data-n]");
    if (!b) return;
    const typed1 = $("aq").value.trim(),
      keep = b.dataset.n;
    choose(keep, typed1 ? readLine(typed1).over : {});
    if (typed1) {
      $("aq").value = "";
      if (mouse()) $("aq").focus();
    }
    drawFound();
    if (!typed1) [...$("aList").querySelectorAll("[data-n]")].find((y) => y.dataset.n === keep)?.focus({ preventScroll: true });
  };
  const toTop = () => {
    $("planEdit").scrollTop = 0;
    if (!wide.matches) scrollTo(0, 0);
  };
  $("aq").oninput = () => {
    drawFound();
    toTop();
  };
  $("aq").onkeydown = (v) => {
    if (v.key !== "Enter" || v.isComposing) return;
    v.preventDefault();
    const { name, over } = readLine($("aq").value);
    if (!name) return;
    choose(aHits[0]?.name || name, over, true);
    $("aq").value = "";
    drawFound();
  };
  /* several lines pasted into the search box are a whole plan */
  $("aq").onpaste = (v) => {
    const t = v.clipboardData?.getData("text") || "";
    if (t.trim().split("\n").length < 2) return;
    v.preventDefault();
    pasted = t;
    go("plan/paste");
  };
  $("aGroups").onclick = (v) => {
    const b = v.target.closest("[data-g]");
    if (!b) return;
    aGroup = b.dataset.g;
    for (const x of $("aGroups").children) x.setAttribute("aria-pressed", x === b);
    drawFound();
    toTop();
  };
  /* a mouse wheel moves the row of muscles sideways */
  $("aGroups").addEventListener(
    "wheel",
    (v) => {
      const r = $("aGroups");
      if (r.scrollWidth <= r.clientWidth || Math.abs(v.deltaY) < Math.abs(v.deltaX)) return;
      v.preventDefault();
      r.scrollLeft += v.deltaY;
    },
    { passive: false },
  );
  $("aGo").onclick = () => {
    const l = [...chosen.values()].map((c) => ({ e: chosenEx(c), d: aDays, w: c.over.w, usual: !aGoal && !Object.keys(c.over).some((k) => k !== "w") }));
    const n = addItems(l);
    if (n === undefined) return;
    dirty = false;
    go("plan");
    if (!n) tell1("These are already in your plan.");
  };
  $("aX").onclick = () => go("plan");
  /* the full form; what is already chosen is still there afterwards */
  function makeOwn(name) {
    newName = name;
    kept = { m: chosen, d: aDays, goal: aGoal };
    dirty = false;
    go("plan/new");
  }
  $("aOwn").onclick = () => makeOwn(readLine($("aq").value).name);

  /* sets, reps and days for the chosen exercises */
  function drawSets() {
    $("sGoals").innerHTML = GOALS.map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === aGoal && ![...chosen.values()].some((c) => c.over.sets || c.over.reps)}">${t}</button>`).join("");
    const step = (k, f, label, n, name) =>
      `<div class="one"><span>${label}</span><div class="step"><button class="line" data-k="${esc(k)}" data-f="${f}" data-by="-1" aria-label="${esc(name)}: less ${label.toLowerCase()}">−</button><b>${n}</b><button class="line" data-k="${esc(k)}" data-f="${f}" data-by="1" aria-label="${esc(name)}: more ${label.toLowerCase()}">+</button></div></div>`;
    $("sList").innerHTML = [...chosen]
      .map(([k, c]) => {
        const e = chosenEx(c);
        return `<li><b>${esc(e.name)}</b><div class="pair">${step(k, "sets", "Sets", e.sets, e.name)}${timed(e) ? step(k, "hold", "Time", e.hold < 60 ? e.hold + "s" : mmss(e.hold), e.name) : step(k, "reps", "Reps", e.reps, e.name)}</div></li>`;
      })
      .join("");
    dayChips("sDays", aDays);
  }
  $("aSet").onclick = () => {
    drawSets();
    $("setd").showModal();
    $("setd").scrollTop = 0;
  };
  $("setd").addEventListener("close", () => sub === "add" && drawAdd());
  $("sOk").onclick = () => $("setd").close();
  $("setd").onclick = (v) => {
    const b = v.target.closest("[data-k]");
    if (!b) return;
    const k = b.dataset.k,
      box = b.parentNode.id;
    if (box === "sGoals") {
      aGoal = k;
      for (const c of chosen.values()) for (const f of ["sets", "reps", "rest"]) delete c.over[f];
    } else if (box === "sDays") aDays = flipDay(aDays, k);
    else {
      const c = chosen.get(k),
        e = chosenEx(c),
        f = b.dataset.f,
        by = +b.dataset.by * (f !== "hold" ? 1 : e.hold + +b.dataset.by >= 120 ? 60 : 5);
      c.over = { ...c.over, [f]: clampN(e[f] + by, 1, { sets: 20, reps: 100, hold: 7200 }[f]) };
    }
    drawSets();
    [...$("setd").querySelectorAll("[data-k]")].find((x) => x.dataset.k === k && x.dataset.f === b.dataset.f && x.dataset.by === b.dataset.by && (b.dataset.f || x.parentNode.id === box))?.focus({ preventScroll: true });
  };
  $("aDays").onclick = (v) => {
    const k = v.target.closest("[data-k]")?.dataset.k;
    if (!k) return;
    aDays = flipDay(aDays, k);
    drawAdd();
    $("aDays").querySelector(`[data-k="${k}"]`).focus();
  };

  /* paste a list */
  let read1 = null;
  function drawPaste() {
    const t = $("aText").value;
    read1 = readPlan(t);
    const ks = Object.keys(read1.days),
      n = ks.reduce((a, k) => a + read1.days[k].l.length, 0),
      withDays = ks.some((k) => k !== "?");
    $("aWhere").hidden = !n || withDays;
    $("aRead").innerHTML = !t.trim()
      ? ""
      : ks
          .map((k) => {
            const d = read1.days[k];
            return `<h3>${k === "?" ? `For ${dayWords(aDays)}` : `Workout ${k}${d.name ? ": " + esc(d.name) : ""}`}</h3><ul class="plain">${d.l.map((x) => ((e) => `<li><b>${esc(e.name)}</b><span>${numbers(e)}${x.over.w && !timed(e) ? ", " + fmtW(x.over.w) : ""}, ${e.g}</span></li>`)(withNumbers(tplOf(x.name, x.g), x.over))).join("")}</ul>`;
          })
          .join("") + (read1.skipped.length ? `<p class="tip"><b>Not added, no exercise found:</b> ${esc(read1.skipped.slice(0, 6).join("; "))}${read1.skipped.length > 6 ? ` and ${read1.skipped.length - 6} more` : ""}</p>` : "");
    $("aPut").disabled = $("aSwap").disabled = !n;
    $("aPut").textContent = n ? `Add ${count1(n, "exercise")}` : "Add";
    $("aSwap").textContent = withDays && ks.length > 1 ? "Replace these workouts" : "Replace this workout";
    drawCount();
  }
  $("aText").oninput = drawPaste;
  function usePaste(swap) {
    const ks = Object.keys(read1.days),
      top = Math.max(nd, ...ks.map((k) => +k || 0)),
      m = new Map(),
      where = (k) => (k === "?" ? aDays : k);
    for (const k of ks)
      for (const x of read1.days[k].l) {
        const e = withNumbers(tplOf(x.name, x.g), x.over),
          id = JSON.stringify([nameKey(e.name), e.sets, e.reps, e.hold, e.rest, e.g]),
          o = m.get(id);
        if (o) {
          o.d = joinDays(o.d, where(k));
          o.w ||= x.over.w;
        } else m.set(id, { e, d: where(k), w: timed(e) ? 0 : x.over.w, usual: !Object.keys(x.over).some((y) => y !== "w") });
      }
    const target = [...new Set(ks.flatMap((k) => (where(k) === "0" ? dayKeys() : [...where(k)])))],
      n = addItems([...m.values()], swap ? target : [], () => {
        if (top !== nd) perWeek = weekGoal();
        nd = top;
        for (const k of ks) if (k !== "?" && read1.days[k].name && (swap || +k > was1)) ownNames[k] = read1.days[k].name;
        if (target.length && !target.includes(String(pd))) pd = +target[0];
      });
    if (n === undefined) return;
    /* a pasted name that only says what the exercises say stays automatic */
    for (const k of ks) if (ownNames[k] && nameKey(ownNames[k]) === nameKey(autoName(k))) delete ownNames[k];
    save();
    list();
    dirty = false;
    go("plan");
    if (!n) tell1("These are already in your plan.");
  }
  let was1 = 7;
  $("aPut").onclick = () => ((was1 = nd), usePaste(false));
  $("aSwap").onclick = () => ((was1 = nd), usePaste(true));

  /* ---------- CHOOSING DAYS ---------- */
  function dayChips(id, d) {
    $(id).innerHTML =
      `<button type="button" data-k="0" aria-pressed="${d === "0"}"><b>Every workout</b></button>` +
      dayKeys()
        .map((k) => `<button type="button" data-k="${k}" aria-pressed="${d !== "0" && d.includes(k)}"><b>Workout ${k}</b><span>${esc(dayName(k))}</span></button>`)
        .join("");
  }
  /* at least one day stays chosen */
  const flipDay = (d, k) => {
    if (k === "0") return "0";
    if (d === "0") return k;
    const x = d.includes(k) ? d.replace(k, "") : [...d, k].sort().join("");
    return [...x].some((y) => +y <= nd) ? x : d;
  };

  /* ---------- CHANGE SEVERAL AT ONCE ---------- */
  let beDays = "";
  $("selEd").onclick = () => {
    if (inSet()) return tell1("End this set before changing the plan.");
    const l = every().filter((e) => sel?.has(e.id));
    if (!l.length) return;
    const t = l.every(timed),
      now1 = (f) => (l.every((e) => f(e) === f(l[0])) ? "Now " + f(l[0]) : "Keep as is");
    beDays = "";
    $("beT").textContent = "Change " + count1(l.length, "exercise");
    $("beRL").textContent = t ? "Time, seconds" : "Reps";
    $("beR").max = t ? 7200 : 100;
    for (const i of ["beS", "beR", "beP", "beL", "beH", "beU"]) $(i).value = "";
    const reps1 = l.filter((e) => /up|down/.test(e.first));
    $("beSp").hidden = !reps1.length;
    $("beN").checked = false;
    for (const [i, k] of [["beL", "down"], ["beH", "hold"], ["beU", "up"]]) {
      $(i).disabled = false;
      $(i).placeholder = reps1.length && reps1.every((e) => e[k] === reps1[0][k]) ? reps1[0][k] : "Mixed";
    }
    $("beS").placeholder = now1((e) => e.sets);
    $("beR").placeholder = t ? now1((e) => e.hold) : "Keep as is";
    if (!t) {
      const m = l.filter((e) => !timed(e));
      if (m.every((e) => e.reps === m[0].reps)) $("beR").placeholder = "Now " + m[0].reps;
    }
    $("beP").placeholder = now1((e) => e.rest);
    const chips = () => {
      $("beD").innerHTML = dayKeys()
        .map((k) => {
          const on = l.every((e) => visDays(e).includes(k));
          return `<button type="button" data-k="${k}" aria-pressed="${on || beDays.includes(k)}"${on ? " disabled" : ""}><b>Workout ${k}</b><span>${on ? "Already there" : esc(dayName(k))}</span></button>`;
        })
        .join("");
    };
    chips();
    $("beD").onclick = (v) => {
      const k = v.target.closest("[data-k]")?.dataset.k;
      if (!k) return;
      beDays = beDays.includes(k) ? beDays.replace(k, "") : beDays + k;
      chips();
      $("beD").querySelector(`[data-k="${k}"]`).focus();
    };
    $("beF").onsubmit = (v) => {
      v.preventDefault();
      const s = $("beS").value,
        r = $("beR").value,
        p = $("beP").value,
        n1 = $("beN").checked,
        sp = [["down", $("beL").value], ["hold", $("beH").value], ["up", $("beU").value]].filter((x) => x[1] !== ""),
        ch = l.map((e) => {
          const x = { ...e };
          if (s) x.sets = Math.round(+s);
          if (r && (t || !timed(e))) x[t ? "hold" : "reps"] = Math.round(+r);
          if (p) x.rest = Math.round(+p);
          if (/up|down/.test(e.first)) {
            if (n1) [x.down, x.hold, x.up] = GymLib.speed(e.name);
            else for (const [k, y] of sp) x[k] = Math.round(+y);
            if (!x.down && !x.hold && !x.up) x.up = 1;
          }
          if (beDays) x.d = joinDays(e.d, beDays);
          return x;
        });
      $("be").close();
      if (!s && !r && !p && !beDays && !n1 && !sp.length) return;
      if (inSet()) return tell1("End this set before changing the plan.");
      put(...ch);
      leaveSel();
      offerUndo(`${count1(l.length, "exercise")} changed.`, () => put(...l));
    };
    $("be").showModal();
  };
  $("beN").onchange = () => ["beL", "beH", "beU"].forEach((i) => ($(i).disabled = $("beN").checked));
  $("beX").onclick = () => $("be").close();

  /* ---------- HOW MANY WORKOUTS, AND HOW MANY DAYS A WEEK (in Settings) ----------
     Two different things: a plan of 3 workouts can be trained on 5 days a week (1, 2, 3, 1, 2, then 3...) */
  const weekGoal = () => perWeek || nd;
  function setWeek(n) {
    perWeek = clampN(n, 1, 7);
    save();
    list();
    draw();
  }
  $("goUp").onclick = () => setWeek(weekGoal() + 1);
  $("goDown").onclick = () => setWeek(weekGoal() - 1);
  function setDays(n) {
    if (run) return tell1("Finish or stop the set or rest before changing this.");
    n = clampN(n, 1, 7);
    if (n === nd) return;
    const lost = n < nd ? every().filter((e) => e.d !== "0" && [...e.d].some((k) => +k > n && +k <= nd)).length : 0;
    perWeek = weekGoal(); /* the goal stays as it is when the number of workouts changes */
    nd = n;
    if (dn > nd) dn = 1;
    if (pd > nd) pd = nd;
    save();
    list();
    draw();
    tell1(lost ? `Workout ${n + 1} is hidden. Its exercises are kept and come back if you add it again.` : `${count1(n, "workout")} in your plan.`);
  }
  $("ndUp").onclick = () => setDays(nd + 1);
  $("ndDown").onclick = () => setDays(nd - 1);

  /* ---------- DELETE AND UNDO ---------- */
  const shared = (e) => visDays(e).length > 1;
  function drop(ids) {
    if (inSet()) return tell1("End this set before changing the plan.");
    const l = every().filter((e) => ids.includes(e.id)),
      many = l.filter(shared);
    if (!l.length) return;
    if (!many.length) return remove(l);
    /* an exercise can be on more than one day: ask once for all of them */
    const n = many.map((e) => e.name),
      who1 = n.length < 4 ? n.join(n.length === 2 ? " and " : ", ") : n.slice(0, 2).join(", ") + ` and ${n.length - 2} others`;
    $("shT").textContent = l.length === 1 ? `Delete ${l[0].name}?` : `Delete ${l.length} exercises?`;
    $("shP").textContent = `${who1} ${n.length > 1 ? "are" : "is"} also in other workouts. Where do you want to delete ${n.length > 1 ? "them" : "it"}?`;
    $("shDay").textContent = "Only workout " + pd;
    $("shDay").onclick = () => ($("sh").close(), remove(l, pd));
    $("shAll").onclick = () => ($("sh").close(), remove(l));
    $("sh").showModal();
  }
  $("shX").onclick = () => $("sh").close();
  let undoT,
    undoDo = null;
  /* only = a day: shared exercises stay on their other days */
  function remove(l, only) {
    if (inSet()) return tell1("End this set before changing the plan.");
    const curWas = cur,
      gone = l.map((e) => without(e, only && shared(e) ? [String(only)] : dayKeys())),
      closing = sub && page === "plan" && gone.some((e) => e.id === sub),
      from = !!history.state?.sel;
    dirty = dirty && !closing;
    put(...gone);
    endEmpty();
    if (sel) endSel();
    if (closing) go("plan", from);
    else if (from) history.back();
    offerUndo(`${l.length === 1 ? l[0].name : l.length + " exercises"} deleted${only ? " from workout " + only : ""}.`, () => {
      cur = curWas;
      put(...l);
    });
  }
  /* nothing left to do today: end the rest that was running */
  function endEmpty() {
    if (!run || ex()) return;
    au.pause();
    run = null;
    list();
    draw();
  }
  function offerUndo(text, back) {
    tell1("");
    $("undoT").textContent = text;
    $("undo").hidden = false;
    undoDo = back;
    const wait = () => {
      clearTimeout(undoT);
      undoT = setTimeout(() => ($("undo").contains(document.activeElement) ? wait() : hideUndo()), 8000);
    };
    wait();
  }
  function hideUndo() {
    clearTimeout(undoT);
    $("undo").hidden = true;
    undoDo = null;
  }
  $("undoB").onclick = () => {
    if (inSet()) return tell1("End this set, then tap Undo.");
    undoDo?.();
    hideUndo();
    tell1("Restored.");
  };
  $("del").onclick = () => sub && drop([sub]);

  /* ---------- PLANS ----------
     #plan/lib = all plans, #plan/lib/<id> = a ready plan (plans.js), #plan/lib/my-<n> = a saved plan of the person.
     Using a plan never loses anything: the plan until now stays in "My plans", weights and history stay. */
  const MOSTP = 20 /* saved plans next to the one in use. Together with the size they always fit in the backup */,
    planNow = () => ({ st, own: st === "own" ? Object.fromEntries(Object.entries(own).filter(([, e]) => !e.gone)) : own, nd, wd: perWeek || undefined, names: { ...ownNames }, gord: [...gord], pn: planId || undefined }),
    libPlan = (id) => GymPlans.list.find((p) => p.id === id),
    myPlan = (id) => mine1.find((m) => "my-" + m.k === id),
    validLib = (s) => s === "lib" || !!libPlan(s.slice(4)) || !!myPlan(s.slice(4)),
    /* "Plank | 2 x 20s | 45" as an exercise */
    libEx = (line) => {
      const [name, work1, rest] = line.split(" | "),
        [, sets, n, s] = work1.match(/^(\d+) x (\d+)(s?)$/),
        x = byKey.get(nameKey(name)) || LIB.find((y) => y.name === name);
      return withNumbers(pickOf(x), { sets: +sets, [s ? "hold" : "reps"]: +n, rest: +rest });
    },
    /* the exercises of a ready plan. The same exercise in two workouts is one entry, so its history stays together */
    libItems = (p) => {
      const m = new Map(),
        add = (line, d, warm) => {
          const o = m.get(line);
          o ? (o.d = joinDays(o.d, d)) : m.set(line, { ...libEx(line), ...(warm && { g: "Warm-up" }), d });
        };
      for (const x of p.warm) add(x, "0", true);
      p.w.forEach((w, i) => w.slice(1).forEach((x) => add(x, String(i + 1))));
      return [...m.values()].map((e, i) => ({ ...e, d: e.d.length === p.w.length && p.w.length > 1 ? "0" : e.d, n: i }));
    },
    /* big muscles first, core and cardio last: right for every workout of every ready plan */
    ORDER = ["Warm-up", "Legs", "Chest", "Back", "Shoulders", "Triceps", "Biceps", "Forearms", "Abs", "Cardio"],
    sortPlan = (l, o) => l.sort((a, b) => o.indexOf(a.g) - o.indexOf(b.g) || a.n - b.n),
    /* two plans with the same exercises, numbers and workouts */
    planKey = (l, n) => JSON.stringify([n, l.map((e) => [nameKey(e.name), e.g, e.sets, e.reps, timed(e) ? e.hold : 0, e.rest, e.d].join()).sort()]),
    untouched = () => !!libPlan(planId) && gord.join() === ORDER.join() && planKey(every(), nd) === planKey(libItems(libPlan(planId)), libPlan(planId).w.length),
    /* what a plan is called, also the one in the backup */
    nameOfP = (p, same) => p.pw || (libPlan(p.pn) ? libPlan(p.pn).name + (same ? "" : ", changed") : /^(short|full)$/.test(p.st) && !Object.keys(p.own || {}).length ? "Starter plan" : "My plan"),
    planName = () => nameOfP({ st, own, pn: planId, pw: was1Name }, untouched()),
    /* a name that no other plan has */
    freeName = (name, but) => {
      const taken = [...(but === "now" ? [] : [planName()]), ...mine1.filter((m) => m !== but).map((m) => m.name)].map((x) => x.toLowerCase());
      let n = name;
      for (let i = 2; taken.includes(n.toLowerCase()); i++) n = name.slice(0, 36) + " " + i;
      return n;
    },
    tooMany = (n = mine1.length) => (n >= MOSTP || JSON.stringify(mine1).length > 280000) && (tell1(`My plans is full. Delete one of the ${mine1.length} saved plans first.`), true),
    onDay = (l, k) => l.filter((e) => e.d === "0" || e.d.includes(k)),
    minsOf = (l) => Math.max(5, Math.round(l.reduce((a, e) => a + (e.g === "Warm-up" ? 0 : 60) + e.sets * (5 + e.rest + e.reps * order(e).reduce((x, k) => x + secs(e, k), 0)), 0) / 300) * 5),
    /* one shape for a ready plan and for a plan of the person */
    libView = (id) => {
      const p = libPlan(id),
        m = !p && myPlan(id);
      if (p) return { p, id, name: p.name, n: p.w.length, l: sortPlan(libItems(p), ORDER), names: Object.fromEntries(p.w.map((w, i) => [i + 1, w[0]])) };
      return m && { m, id, name: m.name, n: m.s.nd, l: sortPlan(everyOf(m.s.st, m.s.own), m.s.gord || gord), names: m.s.names };
    };
  function openLib() {
    $("lib").scrollTop = $("planEdit").scrollTop = 0;
    drawLib();
  }
  function drawLib() {
    const one = sub !== "lib" && libView(sub.slice(4));
    $("libL").hidden = !!one;
    $("libO").hidden = !one;
    $("lX").setAttribute("aria-label", one ? "Back to all plans" : "Close");
    $("lX").innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${one ? "M15 5l-7 7 7 7" : "M5 5l14 14M19 5L5 19"}" /></svg>`;
    $("lT").textContent = one ? one.name : "Plans";
    one ? drawPlan1(one) : drawPlans();
  }
  const DOTS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" /></svg>';
  function drawPlans() {
    const kinds = [["", "All"], ...Object.entries(GymPlans.AT)],
      main = (l) => l.find((e) => !/Warm-up|Cardio/.test(e.g)) || l[0] || { name: "", g: "Chest" },
      /* k = the key of a saved plan, "now" = the plan in use */
      mine = (k, name, n, l) =>
        `<li${k === "now" ? ' class="on"' : ""}><button class="pick" data-l="${k === "now" ? k : "my-" + k}"><span class="pic">${picOf(main(l).name, main(l).g)}</span><span><b>${esc(name)}${k === "now" ? '<i class="now">In use</i>' : ""}</b>${count1(n, "workout")}, ${l.length ? count1(l.length, "exercise") : "no exercises yet"}</span></button><button class="dots" data-m="${k}" aria-label="Change ${esc(name)}">${DOTS}</button></li>`;
    $("lMine").innerHTML =
      `<li class="grp"><div class="g"><h3>My plans</h3><span>${count1(mine1.length + 1, "plan")}</span></div><ul>` +
      mine("now", planName(), nd, every()) +
      [...mine1].reverse().map((m) => mine(m.k, m.name, m.s.nd, everyOf(m.s.st, m.s.own))).join("") +
      "</ul></li>";
    planSafe();
    $("lKinds").innerHTML = kinds.map(([k, t]) => `<button data-k="${k}" aria-pressed="${k === libAt}">${t}</button>`).join("");
    $("lList").innerHTML = kinds
      .slice(1)
      .filter(([k]) => !libAt || k === libAt)
      .map(([k, t]) => `<li class="grp"><div class="g"><h3>${t}</h3></div><ul>${GymPlans.list
        .filter((p) => p.at === k)
        .map((p) => ((x) => `<li><button class="pick chev" data-l="${p.id}"><span class="pic">${picOf(x.name, x.g)}</span><span><b>${esc(p.name)}</b>${p.level}, ${p.days} days a week</span></button></li>`)(byKey.get(nameKey(p.pic))))
        .join("")}</ul></li>`)
      .join("");
  }
  /* says honestly where the plans are */
  function planSafe() {
    const c = GymCloud.st,
      s = GymCloud.state,
      n = mine1.length + 1,
      off = !c.uid || s === "kill",
      wait = !off && (!c.rev || GymCloud.unsaved().includes("changes in your plan")),
      [text, todo] = off
        ? [`Your ${n === 1 ? "plan is" : "plans are"} only on this ${device}. A backup keeps ${n === 1 ? "it" : "them"} safe if you lose it.`, "Turn on backup"]
        : s === "sign"
          ? ["The backup has stopped. Sign in again to go on.", "Sign in"]
          : s === "work"
            ? ["Backing up…", ""]
            : wait
              ? [`Your last changes are not in the backup yet.${navigator.onLine ? "" : " There is no internet."}`, navigator.onLine ? "Back up now" : ""]
              : [n === 1 ? "Your plan is in your Google backup." : `All ${n} plans are in your Google backup.`, ""];
    $("lSafe").hidden = !/^https?:$/.test(location.protocol);
    $("lSafe").classList.toggle("ok", !off && !wait && !/^(sign|work)$/.test(s));
    $("lSafeT").textContent = text;
    $("lSafeB").textContent = todo;
    $("lSafeB").hidden = !todo;
  }
  $("lSafeB").onclick = () => (!GymCloud.st.uid ? gSign() : $("gNow").click());
  function drawPlan1(v) {
    const { p, m, l, n } = v,
      ks = Array.from({ length: n }, (_, i) => String(i + 1)),
      using = !!p && p.id === planId,
      same = using && untouched(),
      times = ks.map((k) => minsOf(onDay(l, k))),
      lo = Math.min(...times),
      hi = Math.max(...times);
    $("libO").innerHTML =
      (p ? `<p class="lead">${p.text}</p>` : `<p class="lead">Saved on ${dateText(m.t, { day: "numeric", month: "long" })}.</p>`) +
      `<div class="stats sum3"><div><b>${n}</b><span>${n === 1 ? "workout" : "workouts"}</span></div><div><b>${p ? p.days : m.s.wd || n}</b><span>days a week</span></div><div><b>${lo === hi ? lo : lo + " to " + hi}</b><span>minutes</span></div></div>` +
      (p ? `<p class="tip"><b>${p.level}.</b> ${p.note}</p>` : "") +
      ks
        .map((k) => `<div class="grp"><div class="g"><h3>Workout ${k}</h3><span>${l.length ? esc(v.names[k] || autoName(k, onDay(l, k))) : "No exercises yet"}</span></div><ul>${onDay(l, k)
          .map((e) => `<li><div class="pick">${tile(e)}<span><b>${esc(e.name)}</b>${e.sets} × ${work(e)}${timed(e) ? "" : " reps"}</span></div><button class="ask" data-how="${esc(e.name)}" aria-label="How to do ${esc(e.name)}"><i>?</i></button></li>`)
          .join("")}</ul></div>`)
        .join("") +
      (p
        ? `<div class="src"><h3 class="lab">Based on this advice</h3><ul>${p.src.map((s) => `<li><a href="${GymPlans.SOURCES[s][1]}" target="_blank" rel="noopener">${GymPlans.SOURCES[s][0]}</a></li>`).join("")}</ul><p class="soft">Gymrep made this plan. These organisations did not check it. Pain, illness or pregnancy? Ask a doctor first.</p></div>`
        : '<button id="lMore" class="quiet">Rename, copy or delete</button>') +
      `<div class="pfoot lfoot">${p?.extra ? '<button id="lAdd" class="line">Add to my plan</button>' : ""}<button id="lUse" class="yes"${same ? " disabled" : ""}>${same ? "You use this plan" : using ? "Start it fresh" : "Use this plan"}</button></div>`;
  }
  $("lX").onclick = () => go(sub === "lib" ? "plan" : "plan/lib");
  $("lKinds").onclick = (v) => {
    const b = v.target.closest("[data-k]");
    if (!b) return;
    libAt = b.dataset.k;
    drawPlans();
    $("lKinds").querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  };
  $("lList").onclick = (v) => {
    const b = v.target.closest("[data-l]");
    if (b) go("plan/lib/" + b.dataset.l);
  };
  $("lMine").onclick = (v) => {
    const b = v.target.closest("[data-l]"),
      m = v.target.closest("[data-m]");
    if (m) return planMenu(m.dataset.m);
    if (b) go(b.dataset.l === "now" ? "plan" : "plan/lib/" + b.dataset.l);
  };
  $("libO").onclick = (v) => {
    const how = v.target.closest("[data-how]")?.dataset.how,
      view = libView(sub.slice(4));
    if (how) return askEg(view.l.find((e) => e.name === how));
    if (v.target.id === "lUse") usePlan(view);
    if (v.target.id === "lAdd") addPlan(view.p);
    if (v.target.id === "lMore") planMenu(view.m.k);
  };
  /* ---------- rename, copy, delete, new ---------- */
  let pmK = "", // the plan of the small menu: "now" or the key of a saved plan
    npHow = ""; // "New plan" starts with: copy, empty or paste. "" = the window only renames
  const pmPlan = () => mine1.find((m) => m.k === pmK),
    after1 = () => {
      save();
      list();
      if (page === "plan" && /^lib/.test(sub)) drawLib();
    };
  function planMenu(k) {
    pmK = k;
    $("pmT").textContent = k === "now" ? planName() : pmPlan().name;
    $("pmD").hidden = k === "now";
    $("pmS").hidden = k !== "now";
    $("pm").showModal();
  }
  $("pmX").onclick = () => $("pm").close();
  $("pmR").onclick = () => {
    $("pm").close();
    nameWin("");
  };
  $("pmC").onclick = () => {
    $("pm").close();
    if (tooMany()) return;
    const m = pmPlan(),
      t = Date.now(),
      name = freeName((m ? m.name : planName()).slice(0, 35) + " copy");
    mine1 = [...mine1, { k: t.toString(36), t, name, s: JSON.parse(JSON.stringify({ ...(m ? m.s : planNow()), pn: undefined })) }];
    after1();
    tell1(`"${name}" is in My plans.`);
  };
  $("pmD").onclick = () => {
    const m = pmPlan();
    $("pm").close();
    mine1 = mine1.filter((x) => x !== m);
    after1();
    if (sub !== "lib") go("plan/lib");
    offerUndo(`"${m.name}" deleted. Your history stays.`, () => {
      if (!mine1.some((x) => x.k === m.k)) mine1 = [...mine1, m].sort((a, b) => a.t - b.t);
      after1();
    });
  };
  function nameWin(how) {
    npHow = how;
    $("npT").textContent = how ? "New plan" : "Rename plan";
    $("npN").value = how ? "" : pmK === "now" ? planName() : pmPlan().name;
    $("npW").hidden = !how;
    $("npOk").textContent = how ? "Create plan" : "Save";
    if (how) newHow(how);
    $("np").showModal();
    /* a phone keyboard would cover the choices of a new plan */
    if (how && matchMedia("(pointer: coarse)").matches) return $("npT").focus();
    $("npN").focus();
    $("npN").select();
  }
  function newHow(how) {
    npHow = how;
    for (const b of $("npP").children) b.setAttribute("aria-pressed", b.dataset.v === how);
    $("npC").textContent = `${planName()}. Change it as you like`;
    $("npP").firstElementChild.hidden = !every().length;
    $("npS").textContent = !every().length && !was1Name ? "" : untouched() && !was1Name ? "The plan you use now stays under Ready plans." : "The plan you use now stays in My plans.";
  }
  $("lNew").onclick = () => {
    if (run) return tell1("Finish or stop the set or rest before changing the plan.");
    if (!tooMany()) nameWin(every().length ? "copy" : "empty");
  };
  $("npP").onclick = (v) => {
    const b = v.target.closest("[data-v]");
    if (b) newHow(b.dataset.v);
  };
  $("npX").onclick = () => $("np").close();
  $("npF").onsubmit = (v) => {
    v.preventDefault();
    const typed1 = $("npN").value.trim().replace(/\s+/g, " ");
    $("np").close();
    if (npHow) return newPlan(typed1, npHow);
    const m = pmPlan(),
      old = m ? m.name : planName();
    if (!typed1 || typed1 === old) return;
    const name = freeName(typed1, m || "now");
    m ? (mine1 = mine1.map((x) => (x === m ? { ...m, name } : x))) : (was1Name = name);
    after1();
    tell1(name === typed1 ? "Plan renamed." : `Another plan has this name, so this one is "${name}".`);
  };
  /* everything that changes when another plan is used, to take it back */
  function planUndo() {
    const was = { st, stAsk, own, nd, dn, pd, cur, perWeek, ownNames, mine1, planId, todo1, gord, was1Name };
    return () => {
      ({ st, stAsk, own, nd, dn, pd, cur, perWeek, ownNames, mine1, planId, todo1, gord, was1Name } = was);
      after1();
      draw();
    };
  }
  /* the plan in use goes to My plans. JSON: the saved one must not change with the one in use */
  function putAway(t) {
    mine1 = [...mine1, { k: t.toString(36), t, name: freeName(planName(), "now"), s: JSON.parse(JSON.stringify(planNow())) }];
  }
  function newPlan(name, how) {
    if (run) return tell1("Finish or stop the set or rest before changing the plan.");
    const undo = planUndo();
    if ((every().length || was1Name) && (was1Name || !untouched())) putAway(Date.now());
    was1Name = freeName(name || "New plan", "now");
    planId = "";
    stAsk = false;
    todo1 = {};
    if (how === "copy") own = JSON.parse(JSON.stringify(own));
    else {
      st = "own";
      own = {};
      nd = 3;
      perWeek = 0;
      ownNames = {};
      gord = [...ORDER];
      dn = pd = 1;
      cur = "";
    }
    after1();
    draw();
    go(how === "paste" ? "plan/paste" : "plan");
    offerUndo(`You use "${was1Name}" now.`, () => {
      undo();
      go("plan");
    });
  }
  /* an exercise keeps the id it had before, in this plan, in a saved one or in the history: so its weight and its progress go on */
  function idsByName() {
    const m = new Map(),
      add = (id, name) => m.set(nameKey(name), id);
    for (const w of log) for (const s of w.s) add(s.i, s.x);
    for (const x of mine1) for (const e of everyOf(x.s.st, x.s.own)) add(e.id, e.name);
    for (const e of base) if (!own[e.id]?.name || nameKey(own[e.id].name) === nameKey(e.name)) add(e.id, e.name);
    for (const e of every()) add(e.id, e.name);
    return m;
  }
  function usePlan(v) {
    if (run) return tell1("Finish or stop the set or rest before changing the plan.");
    const undo = planUndo(),
      /* nothing to keep: no exercises, a ready plan without changes, or a new person who has not chosen yet */
      keep = was1Name || (every().length && !untouched() && !(stAsk && !log.length && !Object.keys(own).length));
    if (keep && tooMany(mine1.length - (v.m ? 1 : 0))) return;
    const ids = idsByName(),
      t = Date.now();
    mine1 = mine1.filter((m) => m !== v.m);
    if (keep) putAway(t);
    if (v.p) {
      const used = new Set();
      own = {};
      libItems(v.p).forEach((e, i) => {
        let id = ids.get(nameKey(e.name));
        if (!id || used.has(id)) id = "x" + (t + i).toString(36);
        used.add(id);
        own[id] = { ...e, id, n: t + i };
      });
      st = "own";
      nd = v.p.w.length;
      perWeek = v.p.week === nd ? 0 : v.p.week;
      ownNames = { ...v.names };
      gord = [...ORDER];
      planId = v.p.id;
      was1Name = "";
    } else {
      ({ st, nd } = v.m.s);
      own = { ...v.m.s.own };
      perWeek = v.m.s.wd || 0;
      ownNames = { ...v.m.s.names };
      if (v.m.s.gord?.length === ORDER.length) gord = [...v.m.s.gord];
      planId = v.m.s.pn || "";
      was1Name = v.m.name;
    }
    stAsk = false;
    dn = pd = 1;
    cur = "";
    todo1 = {};
    save();
    list();
    draw();
    go("plan");
    offerUndo(`You use ${v.name} now.${keep ? " The old plan is in My plans." : ""}`, undo);
  }
  /* a small plan next to the one the person has: its workouts take turns in the chosen workouts */
  let adDays = "0";
  function addPlan(p) {
    const say = () => {
      dayChips("adL", adDays);
      const ks = adDays === "0" ? dayKeys() : [...adDays].filter((k) => +k <= nd);
      $("adP").textContent = ks.map((k, i) => `Workout ${k} gets ${p.w[i % p.w.length][0]}`).join(". ") + ".";
      return ks;
    };
    adDays = "0";
    $("adH").textContent = `Add ${p.name}`;
    say();
    $("adL").onclick = (v) => {
      const k = v.target.closest("[data-k]")?.dataset.k;
      if (!k) return;
      adDays = flipDay(adDays, k);
      say();
      $("adL").querySelector(`[data-k="${k}"]`).focus();
    };
    $("adOk").onclick = () => {
      const m = new Map();
      say().forEach((k, i) =>
        p.w[i % p.w.length].slice(1).forEach((x) => {
          const o = m.get(x);
          o ? (o.d = joinDays(o.d, k)) : m.set(x, { e: libEx(x), d: k, usual: true });
        }),
      );
      $("ad").close();
      const n = addItems([...m.values()]);
      if (n === undefined) return;
      go("plan");
      if (!n) tell1("These are already in your plan.");
    };
    $("ad").showModal();
  }
  $("adX").onclick = () => $("ad").close();
  $("toLib").onclick = () => go("plan/lib");

  /* ---------- PDF AND TEXT ---------- */
  let exKind = "pdf",
    exAll = false;
  const span = (s) => (s < 60 ? s + " sec" : Math.floor(s / 60) + " min" + (s % 60 ? ` ${s % 60} sec` : "")),
    work = (e) => (timed(e) ? span(e.hold) : String(e.reps)),
    restOf = (e) => (e.rest ? span(e.rest) : "None"),
    kgOf = (e) => (!timed(e) && wt[e.id] ? fmtW(wt[e.id]) : ""),
    daysOut = () => (exAll ? dayKeys() : [String(pd)]).map((k) => ({ k, name: dayName(k), g: groups(planOf(k)) })).filter((d) => d.g.length);
  const planText = () =>
    daysOut()
      .map(
        (d) =>
          `WORKOUT ${d.k}: ${d.name}\n\n` +
          d.g
            .map(([g, x]) => `${g}\n` + x.map((e) => `- ${e.name}: ${[`${e.sets} × ${work(e)}`, kgOf(e), e.rest && "rest " + span(e.rest)].filter(Boolean).join(", ")}`).join("\n"))
            .join("\n\n"),
      )
      .join("\n\n\n");
  function openExport(kind) {
    exKind = kind;
    exAll = !planOf(pd).length;
    $("exT").textContent = kind === "pdf" ? "Save as PDF" : "Copy as text";
    exDraw();
    $("exd").showModal();
  }
  const canShare = () => {
    try {
      return matchMedia("(pointer: coarse)").matches && navigator.canShare({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] });
    } catch {
      return false;
    }
  };
  function exDraw() {
    const day = planOf(pd).length;
    $("exScope").innerHTML = `<button data-s="day" aria-pressed="${!exAll}"${day ? "" : " disabled"}><b>This workout</b>${esc(dayName(pd))}</button><button data-s="all" aria-pressed="${exAll}"><b>Whole plan</b>${count1(dayKeys().filter((k) => planOf(k).length).length, "workout")}</button>`;
    const text = exKind === "text";
    $("exText").hidden = !text;
    if (text) $("exText").textContent = planText();
    $("exP").textContent = text ? "Paste it into a message or a note." : "Sets, reps, rest and weights on A4 pages.";
    $("exGo").textContent = text ? "Copy" : "Save PDF";
    $("exShare").hidden = text || !canShare();
  }
  $("exScope").onclick = (v) => {
    const b = v.target.closest("[data-s]");
    if (!b) return;
    exAll = b.dataset.s === "all";
    exDraw();
    $("exScope").querySelector("[aria-pressed=true]").focus();
  };
  $("exX").onclick = () => $("exd").close();
  $("exGo").onclick = async () => {
    if (exKind === "pdf") {
      savePdf();
      $("exd").close();
      return tell1("PDF made. Look in your downloads.");
    }
    const t = planText();
    let ok = false;
    try {
      await navigator.clipboard.writeText(t);
      ok = true;
    } catch {
      /* pages without https cannot use the clipboard directly */
      const a = document.createElement("textarea");
      a.value = t;
      a.readOnly = true;
      a.style.cssText = "position:fixed;top:0;opacity:0";
      $("exd").append(a);
      a.select();
      try {
        ok = document.execCommand("copy");
      } catch {}
      a.remove();
    }
    if (!ok) {
      getSelection().selectAllChildren($("exText"));
      $("exP").textContent = "This browser blocked copying. The text is selected: copy it by hand.";
      return;
    }
    $("exd").close();
    tell1("Copied. You can paste it anywhere.");
  };
  $("exShare").onclick = () => {
    const f = pdfFile();
    navigator.share({ files: [f], title: "Workout plan" }).then(
      () => $("exd").close(),
      (e) => {
        if (e?.name === "AbortError") return;
        savePdf(f);
        $("exd").close();
        tell1("Sharing did not work, so the PDF was saved instead.");
      },
    );
  };
  const pdfFile = () => new File([makePdf(planSheets(daysOut()))], exAll ? "workout-plan.pdf" : `workout-${pd}.pdf`, { type: "application/pdf" });
  function savePdf(f = pdfFile()) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(f);
    a.download = f.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  /* A page is a list of things to draw, in points from the top left of an A4 page (595 x 842):
     { x, y, w, h, c } is a filled box; { x, y, t, s, c, b, w } is text with size, color, bold and the most width it may use. */
  function planSheets(days) {
    const INK = "#18181a",
      inkY = getComputedStyle(root).getPropertyValue("--y").trim(),
      SOFT = "#5b5b60",
      LINE = "#dcdcde",
      L = 48,
      R = 547,
      COL = [L, 304, 344, 414, 486],
      pages = [];
    let p, y;
    const text = (x, y1, t, s, c, w, b) => p.push({ x, y: y1, t, s, c, w, b }),
      box = (x, y1, w, h, c) => p.push({ x, y: y1, w, h, c });
    for (const d of days) {
      const sheet = (more) => {
        pages.push((p = []));
        box(0, 0, 595, 92, "#1c1c1f");
        box(L, 88, 40, 4, inkY);
        text(L, 36, `WORKOUT ${d.k}${more ? ", CONTINUED" : ""}`, 12, inkY, 400, 1);
        text(L, 66, d.name, 25, "#ffffff", R - L, 1);
        ["Exercise", "Sets", "Reps or time", "Rest", "Weight"].forEach((t, i) => text(COL[i], 118, t, 9.5, SOFT, 90));
        box(L, 126, R - L, 1, INK);
        y = 126;
      };
      /* a day that is only a little too long gets tighter rows, so it stays on one page */
      const room = 664 / d.g.reduce((a, [, x]) => a + 35 + 22 * x.length, 0),
        k = room >= 0.74 ? Math.min(1, room) : 1,
        row = 22 * k;
      sheet();
      for (const [g, x] of d.g) {
        /* keep a heading together with its first row */
        if (y + 31 * k + row > 791) sheet(true);
        text(L, y + 23 * k, g, 14, INK, 300, 1);
        y += 31 * k;
        for (const e of x) {
          if (y + row > 791) sheet(true);
          [e.name, String(e.sets), work(e), restOf(e), kgOf(e) || "-"].forEach((t, i) => text(COL[i], y + 14.5 * k, t, k < 0.85 ? 10 : 11, INK, (COL[i + 1] || R) - COL[i] - 8));
          y += row;
          box(L, y - 1, R - L, 0.6, LINE);
        }
        y += 4 * k;
      }
    }
    pages.forEach((q, i) => {
      p = q;
      text(L, 816, `Workout plan, ${dateText(Date.now(), { day: "numeric", month: "long", year: "numeric" })}`, 9, SOFT, 300);
      text(R - 58, 816, `Page ${i + 1} of ${pages.length}`, 9, SOFT, 80);
    });
    return pages;
  }

  /* A small PDF writer. The fonts built into every PDF reader cover western letters only,
     so a page with any other script (Bangla, Hindi, Arabic...) is drawn as a picture instead. */
  const WIN = Object.fromEntries([..."€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ"].map((c, i) => [c, [128, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 142, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 158, 159][i]])),
    winCode = (c) => {
      const n = c.codePointAt(0);
      return (n > 31 && n < 127) || (n > 159 && n < 256) ? n : WIN[c];
    },
    WIDE1 = "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584".split(" ").map(Number),
    helv = (t, s, b) => ([...t].reduce((a, c) => a + (WIDE1[winCode(c) - 32] || 667), 0) / 1000) * s * (b ? 1.08 : 1);
  /* smaller letters first, then cut with dots */
  function fit(o, wide1) {
    let { t, s } = o;
    while (s > o.s * 0.75 && wide1(t, s, o.b) > o.w) s -= 0.5;
    if (wide1(t, s, o.b) > o.w) {
      const c = [...t];
      while (c.length > 1 && wide1(c.join("") + "…", s, o.b) > o.w) c.pop();
      t = c.join("").trimEnd() + "…";
    }
    return { t, s };
  }
  function makePdf(pages) {
    const out = [],
      add = (s) => out.push(s),
      n2 = (v) => +v.toFixed(2),
      rgb = (c) => [1, 3, 5].map((i) => +(parseInt(c.slice(i, i + 2), 16) / 255).toFixed(3)).join(" "),
      hex = (a) => "<" + a.map((n) => n.toString(16).padStart(2, "0")).join("") + ">",
      stream = (dict, s) => `<< ${dict} /Length ${s.length} >>\nstream\n${s}\nendstream`;
    /* objects: 1 catalog, 2 pages, 3 and 4 fonts, 5 info, then two or three for each page */
    const kids = [];
    for (const p of pages) {
      const plain = p.every((o) => !o.t || [...o.t].every(winCode)),
        at = 6 + out.length;
      let res, body1;
      if (plain) {
        body1 = p
          .map((o) => {
            if (!o.t) return `${rgb(o.c)} rg ${n2(o.x)} ${n2(842 - o.y - o.h)} ${n2(o.w)} ${n2(o.h)} re f`;
            const { t, s } = fit(o, helv);
            return `BT /${o.b ? "B" : "A"} ${s} Tf ${rgb(o.c)} rg ${n2(o.x)} ${n2(842 - o.y)} Td ${hex([...t].map(winCode))} Tj ET`;
          })
          .join("\n");
        res = "/Font << /A 3 0 R /B 4 0 R >>";
      } else {
        const K = 2.5,
          cv = document.createElement("canvas"),
          g = cv.getContext("2d");
        cv.width = Math.round(595 * K);
        cv.height = Math.round(842 * K);
        g.scale(K, K);
        g.fillStyle = "#fff";
        g.fillRect(0, 0, 595, 842);
        const font = (s, b) => `${b ? 600 : 400} ${s}px Barlow, system-ui, sans-serif`,
          m = (t, s, b) => ((g.font = font(s, b)), g.measureText(t).width);
        for (const o of p) {
          g.fillStyle = o.c;
          if (!o.t) {
            g.fillRect(o.x, o.y, o.w, o.h);
            continue;
          }
          const { t, s } = fit(o, m);
          g.font = font(s, o.b);
          g.fillText(t, o.x, o.y);
        }
        body1 = "q 595 0 0 842 0 0 cm /I Do Q";
        res = `/XObject << /I ${at + 2} 0 R >>`;
        p.pic = stream(`/Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, atob(cv.toDataURL("image/jpeg", 0.9).split(",")[1]));
      }
      add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << ${res} >> /Contents ${at + 1} 0 R >>`);
      add(stream("", body1));
      if (p.pic) add(p.pic);
      kids.push(at + " 0 R");
    }
    const font = (b) => `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica${b} /Encoding /WinAnsiEncoding >>`,
      objs = ["<< /Type /Catalog /Pages 2 0 R /Lang (en) >>", `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${kids.length} >>`, font(""), font("-Bold"), "<< /Title (Workout plan) /Producer (Gymrep) >>", ...out];
    let s = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n";
    const where = objs.map((o, i) => {
        const w = s.length;
        s += `${i + 1} 0 obj\n${o}\nendobj\n`;
        return w;
      }),
      xref = s.length;
    s += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${where.map((w) => String(w).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return Uint8Array.from(s, (c) => c.charCodeAt(0));
  }

  /* ---------- HISTORY PAGE ----------
     log = workouts, oldest first: { d: day, n: plan day, name, a: start, z: end, s: sets }
     set = { i: exercise id, x: name, g: group, r: reps or q: seconds, w: weight in kg, t: time } */
  let hTab = "w",
    hMon = 0, // first day of the month on show, 0 = the month of the last workout
    hSeen = "", // the workout the month was last moved to
    hHtml = "",
    hTrail = []; // pages opened from inside another page of History, for the back button
  const amount = (s) => (s.q ? (s.q < 60 ? s.q + " sec" : mmss(s.q) + " min") : s.r + (s.r === 1 ? " rep" : " reps")),
    setText = (s) => (s.w ? `${s.r} × ${fmtW(s.w)}` : amount(s)),
    lifted = (l) => l.reduce((a, s) => a + (s.w || 0) * (s.r || 0), 0),
    dateText = (t, o = { weekday: "short", day: "numeric", month: "short" }) => new Date(t).toLocaleDateString("en", o),
    count1 = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`,
    /* 0 = not known: ticked in the checklist */
    minutes = (w) => (w.c ? 0 : Math.max(1, Math.round((w.z - w.a) / 60000))),
    findW = (a) => log.find((w) => String(w.a) === a);
  /* every workout that has this exercise: its date and its sets */
  const sessions = (id) =>
    log.map((w) => ({ a: w.a, s: w.s.filter((s) => s.i === id) })).filter((w) => w.s.length);
  const validSub = (s) =>
    s.startsWith("w/") ? !!findW(s.slice(2)) : s.startsWith("x/") && sessions(s.slice(2)).length > 0;

  /* better = more weight, or the same weight with more reps or seconds */
  const beats = (s, b) => (s.w || 0) > (b.w || 0) || ((s.w || 0) === (b.w || 0) && (s.q || s.r || 0) > (b.q || b.r || 0));
  /* new bests: for each workout, the exercises that went better than ever before. A first time is not a best */
  function newBests() {
    const best = {},
      out = new Map();
    for (const w of log) {
      const now = {};
      for (const s of w.s) if (!now[s.i] || beats(s, now[s.i])) now[s.i] = s;
      out.set(w.a, new Set(Object.keys(now).filter((i) => best[i] && beats(now[i], best[i]))));
      for (const i in now) if (!best[i] || beats(now[i], best[i])) best[i] = now[i];
    }
    return out;
  }
  const monthOf = (t, n = 0) => {
      const d = new Date(t);
      return new Date(d.getFullYear(), d.getMonth() + n, 1).getTime();
    },
    inMonth = () => log.filter((w) => monthOf(w.a) === hMon),
    long1 = (min) => (min < 60 ? `${min}\u00a0min` : `${Math.floor(min / 60)}\u00a0h${min % 60 ? ` ${min % 60}\u00a0min` : ""}`),
    /* a wide screen has room for one from the start: the last workout of the month, or the last exercise */
    hNow = () => {
      if (sub || !wide.matches || !log.length) return sub;
      const w = hTab === "w" ? inMonth().at(-1) : log.at(-1);
      return !w ? "" : hTab === "w" ? "w/" + w.a : "x/" + w.s.at(-1).i;
    };

  function historyPage() {
    const none = !log.length;
    $("hEmpty").hidden = !none;
    $("hSome").hidden = none;
    if (!none) {
      /* the calendar follows the workout that is opened */
      if (sub[0] === "w" && sub !== hSeen) hMon = monthOf(findW(sub.slice(2)).a);
      hSeen = sub;
      const first = monthOf(log[0].a),
        end = Math.max(monthOf(Date.now()), monthOf(log.at(-1).a));
      if (!hMon || hMon < first || hMon > end) hMon = monthOf(log.at(-1).a);
      $("hPrev").disabled = hMon <= first;
      $("hNext").disabled = hMon >= end;
      calendar();
    }
    for (const b of $("hTabs").children) b.setAttribute("aria-pressed", b.dataset.t === hTab);
    $("hCard").hidden = hTab !== "w";
    $("hItems").innerHTML = none ? "" : hTab === "w" ? workoutRows() : exerciseRows();
    detail();
  }
  /* one month: every training day is a glass of water, as on Profile. Tap a day to open its workout */
  function calendar() {
    const l = inMonth(),
      did = dayShares(l),
      of = {},
      d = new Date(hMon),
      gap = (d.getDay() + 6) % 7,
      days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    for (const w of l) of[dayKey(new Date(w.a))] = w;
    let h = [...Array(7)].map((_, i) => `<b class="wd" aria-hidden="true">${dateText(new Date(2024, 0, 1 + i), { weekday: "short" })}</b>`).join("");
    for (let i = 1; i <= days; i++) {
      const t = new Date(d.getFullYear(), d.getMonth(), i),
        k = dayKey(t),
        w = of[k],
        c = (k === dayKey() ? "tdy" : t > Date.now() ? "next" : "") + (w ? " did" : ""),
        at = i === 1 ? ` style="grid-column-start:${gap + 1}"` : "";
      h += w
        ? `<button class="${c}"${at} data-h="w/${w.a}" aria-label="${dateText(t, { weekday: "long", day: "numeric", month: "long" })}, ${esc(w.name)}, ${Math.round(100 * did[k])} percent done">${glass(i, did[k], 0)}</button>`
        : `<span class="${c}"${at}>${glass(i, 0, 0)}</span>`;
    }
    /* drawn again only when something changed, so the water does not jump */
    if (h !== hHtml) $("hCal").innerHTML = hHtml = h;
    $("hM").textContent = dateText(hMon, { month: "long", year: "numeric" });
    const n = Object.values(did).filter((r) => r >= 0.5).length,
      kg = l.reduce((a, w) => a + lifted(w.s), 0);
    $("hStats").innerHTML = [
      [n, n === 1 ? "day trained" : "days trained"],
      [long1(l.reduce((a, w) => a + minutes(w), 0)), "in the gym"],
      [Math.round(shown(kg)).toLocaleString("en"), unit + " lifted"],
    ]
      .filter((_, i) => i !== 1 || !l.length || l.some(minutes))
      .map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`)
      .join("");
    $("hHalf").hidden = n === Object.keys(did).length;
  }
  function workoutRows() {
    const now = hNow(),
      nb = newBests(),
      l = inMonth().reverse();
    if (!l.length) return '<li class="empty">No workouts in this month.</li>';
    return `<li class="grp"><ul>${l
      .map((w) => {
        const b = nb.get(w.a).size;
        return `<li class="${now === "w/" + w.a ? "on" : ""}"><button class="pick chev" data-h="w/${w.a}"><span class="date"><b>${new Date(w.a).getDate()}</b>${dateText(w.a, { weekday: "short" })}</span><span><b>${esc(w.name)}</b><span class="sb">${count1(w.s.length, "set")}${minutes(w) ? ", " + long1(minutes(w)) : ""}${b ? `<em class="nbest">${count1(b, "new best")}</em>` : ""}</span></span></button></li>`;
      })
      .join("")}</ul></li>`;
  }
  /* sorted by muscle, the one trained last comes first */
  function exerciseRows() {
    const now = hNow(),
      m = new Map(),
      gs = new Map();
    for (const w of log)
      for (const s of w.s) {
        const o = m.get(s.i) || { first: w.a, best: s, days: new Map() },
          top = o.days.get(w.a);
        if (!top || beats(s, top)) o.days.set(w.a, s);
        m.set(s.i, { ...o, x: s.x, g: s.g, i: s.i, t: w.a, best: beats(s, o.best) ? s : o.best });
      }
    for (const o of [...m.values()].sort((a, b) => b.t - a.t)) gs.set(o.g, [...(gs.get(o.g) || []), o]);
    return [...gs]
      .map(
        ([g, l]) =>
          `<li class="grp"><div class="g"><h3>${esc(g)}</h3></div><ul>${l
            .map((o) => {
              const d = [...o.days.values()],
                up = gain(d[0], d.at(-1));
              return `<li class="${now === "x/" + o.i ? "on" : ""}"><button class="pick chev" data-h="${esc("x/" + o.i)}"><span class="pic">${picOf(o.x, o.g)}</span><span><b>${esc(o.x)}</b>${up ? `${up} since ${dateText(o.first, { day: "numeric", month: "short" })}` : "Last " + dateText(o.t, { day: "numeric", month: "short" })}</span><span class="bv">${o.best.w ? fmtW(o.best.w) : amount(o.best)}</span></button></li>`;
            })
            .join("")}</ul></li>`,
      )
      .join("");
  }
  /* how much better the second set is, as text. Nothing when it is not better */
  function gain(a, b) {
    const v = round1(shown(b.w || 0) - shown(a.w || 0));
    if (v) return v > 0 ? `+${v} ${unit}` : "";
    const n = (b.q || b.r || 0) - (a.q || a.r || 0);
    return n > 0 && !a.q === !b.q ? "+" + amount(b.q ? { q: n } : { r: n }) : "";
  }
  /* 10, 9, 8 × 40 kg: the weight is written once when it stays the same */
  const setsText = (l) =>
    l.length > 1 && l[0].w && l.every((s) => s.w === l[0].w)
      ? `<span class="nb">${l.map((s) => s.r).join(", ")} × ${fmtW(l[0].w)}</span>`
      : l.map((s) => `<span class="nb">${setText(s)}</span>`).join(", ");
  /* the chart on the open page (History or Profile): its points, and a goal line if there is one */
  let chartOf = null,
    chartGoal = null;
  function detail() {
    chartOf = chartGoal = null;
    const now = hNow();
    while (hTrail.length && hTrail.at(-1).at !== sub) hTrail.pop();
    const from = hTrail.at(-1)?.from;
    $("hBack").textContent = "‹ " + (!from ? "History" : from[0] === "w" ? "Workout" : "Exercise");
    $("hBack").classList.toggle("inner", !!from);
    $("hNone").hidden = !!now || !log.length;
    $("hBox").hidden = !now;
    if (!now) return;
    const id = now.slice(2);
    if (now[0] === "w") {
      const w = findW(id),
        kg = lifted(w.s),
        nb = newBests().get(w.a),
        want = w.pl && dayPart(w),
        by = new Map();
      w.s.forEach((s, i) => by.set(s.i, [...(by.get(s.i) || []), [s, i]]));
      $("hT").textContent = w.name;
      $("hBody").innerHTML =
        `<p class="soft">${dateText(w.a, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p><div class="stats sum3"><div><b>${want ? `${want[0]} of ${want[1]}` : w.s.length}</b><span>${!want && w.s.length === 1 ? "set" : "sets"}</span></div>${minutes(w) ? `<div><b>${long1(minutes(w))}</b><span>time</span></div>` : ""}${kg ? `<div><b>${Math.round(shown(kg)).toLocaleString("en")}</b><span>${unit} lifted</span></div>` : ""}</div><p class="tip">Tap a set to correct it. Tap an exercise to see its progress.</p>` +
        [...by.values()]
          .map(
            (l) =>
              `<div class="hx"><button class="pick chev" data-h="${esc("x/" + l[0][0].i)}"><span class="pic">${picOf(l[0][0].x, l[0][0].g)}</span><span><b>${esc(l[0][0].x)}</b>${nb.has(l[0][0].i) ? '<em class="nbest">New best</em>' : count1(l.length, "set")}</span></button><div class="row">${l.map(([s, i]) => `<button class="line chip" data-s="${i}">${setText(s)}</button>`).join("")}</div></div>`,
          )
          .join("") +
        '<button id="hDel" class="quiet">Delete this workout</button>';
      return;
    }
    const l = sessions(id),
      last = l.at(-1).s.at(-1),
      weighted = l.some((w) => w.s.some((s) => s.w)),
      secs1 = !!last.q,
      val = (s) => (weighted ? s.w || 0 : s.q || s.r || 0),
      top = (w) => w.s.reduce((a, s) => (val(s) > val(a) || (val(s) === val(a) && (s.r || 0) > (a.r || 0)) ? s : a)),
      tops = l.map((w) => ({ a: w.a, s: top(w) })),
      best = tops.reduce((a, w) => (beats(w.s, a.s) ? w : a)),
      up = gain(tops[0].s, tops.at(-1).s),
      shownVal = (s) => (weighted ? Math.round(shown(val(s)) * 10) / 10 : val(s));
    $("hT").textContent = last.x;
    $("hBody").innerHTML =
      `<div class="stats two2"><div><b>${setText(best.s)}</b><span>Best set, ${dateText(best.a, { day: "numeric", month: "short" })}</span></div><div><b>${setText(tops.at(-1).s)}</b><span>Last, ${dateText(tops.at(-1).a, { day: "numeric", month: "short" })}</span></div></div>` +
      (up ? `<p class="upto"><b>${up}</b> since your first workout, ${dateText(tops[0].a, { day: "numeric", month: "short" })}</p>` : "") +
      (tops.length > 1
        ? `<h3 class="ct">${weighted ? "Heaviest weight each workout, " + unit : secs1 ? "Longest set each workout, seconds" : "Most reps in a set, each workout"}</h3><div class="chart"></div>`
        : '<p class="tip">Do this exercise in one more workout to see your progress line.</p>') +
      `<h3 class="ct">All workouts</h3><ul class="vals">${[...l]
        .reverse()
        .map((w) => `<li><button class="pick chev" data-h="w/${w.a}"><span><b>${dateText(w.a)}${w.a === best.a && l.length > 1 ? '<em class="nbest">Best</em>' : ""}</b>${setsText(w.s)}</span></button></li>`)
        .join("")}</ul>`;
    if (tops.length > 1) {
      chartOf = tops.map((w) => ({ a: w.a, v: shownVal(w.s), text: setText(w.s) }));
      chart();
      sizeWatch.disconnect();
      sizeWatch.observe($("hBody").querySelector(".chart"));
    }
  }
  /* one line: ink for the line, yellow only on the latest point. The list below it holds the same numbers */
  const sizeWatch = new ResizeObserver(() => chart());
  function chart() {
    const box = $("p-" + page).querySelector(".chart");
    if (!box || !chartOf) return;
    const W = Math.round(box.clientWidth);
    if (!W || box.dataset.w === String(W)) return;
    box.dataset.w = W;
    const P = chartOf,
      H = 200,
      L = 44,
      R = 22,
      T = 26,
      B = 28,
      vs = P.map((p) => p.v),
      all1 = chartGoal === null ? vs : [...vs, chartGoal],
      lo0 = Math.min(...all1),
      hi0 = Math.max(...all1),
      raw = (hi0 - lo0 || Math.max(1, hi0 * 0.2)) / 2,
      mag = 10 ** Math.floor(Math.log10(raw)),
      step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((k) => k >= raw),
      lo = Math.max(0, Math.floor(lo0 / step) * step - (hi0 === lo0 && lo0 >= step ? step : 0)),
      hi = Math.max(Math.ceil(hi0 / step) * step, lo + step),
      t0 = P[0].a,
      t1 = P.at(-1).a,
      x = (p) => L + ((p.a - t0) / (t1 - t0 || 1)) * (W - L - R),
      y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B),
      ticks = [];
    for (let v = lo; v <= hi + step / 100; v += step) ticks.push(+v.toFixed(2));
    const end = P.at(-1),
      day1 = (p) => dateText(p.a, { day: "numeric", month: "short" });
    box.innerHTML =
      `<svg width="${W}" height="${H}" role="img" aria-label="From ${P[0].v} on ${day1(P[0])} to ${end.v} on ${day1(end)}. Highest ${Math.max(...vs)}.${chartGoal === null ? "" : ` Goal ${chartGoal}.`}">` +
      ticks
        .map((v) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`)
        .join("") +
      `<text x="${L}" y="${H - 6}">${day1(P[0])}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${day1(end)}</text>` +
      (chartGoal === null ? "" : `<line class="aim" x1="${L}" x2="${W - R}" y1="${y(chartGoal)}" y2="${y(chartGoal)}"/>`) +
      `<line class="cross" y1="${T}" y2="${H - B}" visibility="hidden"/>` +
      `<polyline class="ln" points="${P.map((p) => x(p).toFixed(1) + "," + y(p.v).toFixed(1)).join(" ")}"/>` +
      (P.length <= 24 ? P.slice(0, -1).map((p) => `<circle class="pt" cx="${x(p)}" cy="${y(p.v)}" r="4"/>`).join("") : "") +
      `<circle class="end" cx="${x(end)}" cy="${y(end.v)}" r="6.5"/><text class="val" x="${x(end) + 8}" y="${y(end.v) - 13}" text-anchor="end">${end.v}</text>` +
      (chartGoal === null ? "" : `<text class="aimt" x="${L + 6}" y="${y(chartGoal) + (y(chartGoal) > H / 2 ? -7 : 17)}">Goal ${chartGoal}</text>`) +
      `<circle class="pick1" r="7" visibility="hidden"/></svg><div class="tipbox" hidden></div>`;
    const svg = box.firstChild,
      tip = box.lastChild,
      cross = svg.querySelector(".cross"),
      dot = svg.querySelector(".pick1");
    svg.onpointermove = svg.onpointerdown = (v) => {
      const at = v.clientX - svg.getBoundingClientRect().left,
        p = P.reduce((a, q) => (Math.abs(x(q) - at) < Math.abs(x(a) - at) ? q : a));
      for (const [k, n] of [["x1", x(p)], ["x2", x(p)], ["visibility", "visible"]]) cross.setAttribute(k, n);
      for (const [k, n] of [["cx", x(p)], ["cy", y(p.v)], ["visibility", "visible"]]) dot.setAttribute(k, n);
      tip.hidden = false;
      tip.textContent = `${p.text}, ${day1(p)}`;
      tip.style.left = Math.min(W - tip.offsetWidth, Math.max(0, x(p) - tip.offsetWidth / 2)) + "px";
    };
    svg.onpointerleave = () => {
      tip.hidden = true;
      cross.setAttribute("visibility", "hidden");
      dot.setAttribute("visibility", "hidden");
    };
  }
  $("hTabs").onclick = (v) => {
    const b = v.target.closest("[data-t]");
    if (!b) return;
    hTab = b.dataset.t;
    historyPage();
  };
  const hOpen = (s) => go("history/" + encodeURIComponent(s));
  $("hItems").onclick = $("hCal").onclick = (v) => {
    const b = v.target.closest("[data-h]");
    if (b) hOpen(b.dataset.h);
  };
  /* another month: on a wide screen its last workout is shown beside it */
  const hStep = (n) => () => {
    hMon = monthOf(hMon, n);
    if (sub) go("history");
    else historyPage();
  };
  $("hPrev").onclick = hStep(-1);
  $("hNext").onclick = hStep(1);
  $("hBack").onclick = () => {
    const from = hTrail.pop()?.from;
    if (from && validSub(from)) hOpen(from);
    else go("history");
  };
  $("hBody").onclick = (v) => {
    const to = v.target.closest("[data-h]")?.dataset.h,
      b = v.target.closest("[data-s]"),
      now = hNow(),
      w = now[0] === "w" && findW(now.slice(2));
    if (to) {
      hTrail.push({ at: to, from: now });
      return hOpen(to);
    }
    if (!w) return;
    if (b) return fixSet(w, +b.dataset.s);
    if (v.target.id === "hDel" && confirm("Delete this workout from your history? This cannot be undone.")) {
      log = log.filter((x) => x !== w);
      GymCloud.drop(w.a);
      saveLog();
      go("history");
      if (!sub) historyPage();
      tell1("Workout deleted.");
    }
  };
  /* correct a set that was saved with the wrong reps or weight */
  function fixSet(w, i) {
    const s = w.s[i],
      was = s.w ? round1(shown(s.w)) : "";
    $("sdT").textContent = s.x;
    $("sdL").textContent = s.q ? "Seconds" : "Reps";
    $("sdN").value = s.q || s.r;
    $("sdW").value = was;
    $("sdWL").textContent = "Weight, " + unit;
    $("sdW").closest("label").hidden = !!s.q;
    $("sdF").onsubmit = (v) => {
      v.preventDefault();
      s[s.q ? "q" : "r"] = Math.max(1, Math.round(+$("sdN").value));
      if (!s.q && $("sdW").value !== String(was)) s.w = toKg(+$("sdW").value || 0);
      done1("Saved.");
    };
    $("sdDel").onclick = () => {
      w.s.splice(i, 1);
      if (!w.s.length) {
        log = log.filter((x) => x !== w);
        GymCloud.drop(w.a);
        go("history");
      }
      done1("Set deleted.");
    };
    const done1 = (t) => {
      $("sd").close();
      w.e = Date.now(); /* the corrected one wins over an older copy on another device */
      saveLog();
      if (w.s.length || !sub) historyPage();
      draw();
      tell1(t);
    };
    $("sd").showModal();
  }
  $("sdX").onclick = () => $("sd").close();

  /* ---------- WEIGHT ON THE WORKOUT PAGE ---------- */
  function setWeight(e, v) {
    v = Math.min(1000, Math.max(0, round1(v)));
    if (v) wt[e.id] = toKg(v);
    else delete wt[e.id];
    delete todo1[e.id];
    save();
    list();
    draw();
  }
  const bump = (dir) => {
    const e = ex(),
      by = unit === "lb" ? 5 : 2.5,
      v = shown(wt[e.id] || 0) / by;
    /* go to the next full step, so 21 becomes 22.5 and then 25 */
    setWeight(e, (dir > 0 ? Math.floor(v + 1 + 1e-6) : Math.ceil(v - 1 - 1e-6)) * by);
  };
  $("wUp").onclick = () => bump(1);
  $("wDown").onclick = () => bump(-1);
  $("wSet").onclick = () => {
    const e = ex();
    $("wdT").textContent = "Weight for " + e.name;
    $("wdL").textContent = "Weight, " + unit;
    $("wdN").value = wt[e.id] ? round1(shown(wt[e.id])) : "";
    $("wdF").onsubmit = (v) => {
      v.preventDefault();
      $("wd").close();
      setWeight(e, +$("wdN").value || 0);
    };
    $("wd").showModal();
    $("wdN").select();
  };
  $("wdX").onclick = () => $("wd").close();
  $("unit").onclick = (v) => {
    const b = v.target.closest("[data-v]");
    if (!b) return;
    unit = b.dataset.v;
    save();
    list();
    draw();
  };

  /* ---------- PROFILE PAGE ----------
     body = { h: height in cm, g: { key: { v: goal, from: value when the goal was set } }, m: entries, oldest first }
     entry = { d: "2026-12-28", v: { key: value } }, one for each day. Weight is kept in kg and lengths in cm, whatever unit is shown. */
  const BODY = "rep-coach-body",
    PARTS = [
      ["Weight and body fat", [["weight", "Weight"], ["fat", "Body fat"]]],
      ["Upper body", [["neck", "Neck"], ["shoulders", "Shoulders"], ["chest", "Chest"], ["waist", "Waist"], ["armL", "Left arm"], ["armR", "Right arm"]]],
      ["Lower body", [["hips", "Hips"], ["thighL", "Left thigh"], ["thighR", "Right thigh"], ["calfL", "Left calf"], ["calfR", "Right calf"]]],
    ],
    PART = Object.fromEntries(PARTS.flatMap((p) => p[1])),
    LIMIT = { weight: [20, 400], fat: [1, 75] } /* everything else: 5 to 300 cm */,
    dayKey = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`,
    noon = (d) => new Date(d + "T12:00:00").getTime(),
    isKey = (k) => Object.hasOwn(PART, k),
    num = (v) => typeof v === "number" && isFinite(v) && v > 0;
  let body = { h: 0, g: {}, m: [] },
    bTab = "m";
  try {
    const x = JSON.parse(localStorage.getItem(BODY) || "{}") || {},
      seen = new Set();
    if (num(x.h)) body.h = x.h;
    for (const k in x.g || {}) if (isKey(k) && num(x.g[k]?.v)) body.g[k] = { v: x.g[k].v, from: num(x.g[k].from) ? x.g[k].from : x.g[k].v };
    for (const e of Array.isArray(x.m) ? x.m : []) {
      if (!e || !/^\d{4}-\d\d-\d\d$/.test(e.d) || isNaN(noon(e.d)) || seen.has(e.d)) continue;
      const v = Object.fromEntries(Object.entries(e.v || {}).filter(([k, n]) => isKey(k) && num(n)));
      if (!Object.keys(v).length) continue;
      seen.add(e.d);
      body.m.push({ d: e.d, v });
    }
    body.m.sort((a, b) => (a.d < b.d ? -1 : 1));
  } catch {}
  function saveBody() {
    if (GymCloud.frozen) return true;
    changed1();
    try {
      localStorage.setItem(BODY, JSON.stringify(body));
      return true;
    } catch {
      tell1("This device has no room to save your measurements. Delete old workouts in History.");
      return false;
    }
  }
  const unitOf = (k) => (k === "weight" ? unit : k === "fat" ? "%" : lenIs),
    bShown = (k, v) => round1(k === "weight" ? shown(v) : k === "fat" || lenIs === "cm" ? v : v / 2.54),
    bBase = (k, v) => (k === "weight" ? toKg(v) : k === "fat" || lenIs === "cm" ? v : v * 2.54),
    withUnit = (k, n) => n + (k === "fat" ? "%" : " " + unitOf(k)),
    fmtB = (k, v) => withUnit(k, bShown(k, v)),
    shortDay = (d) => dateText(noon(d), { day: "numeric", month: "short", ...(d.slice(0, 4) === dayKey().slice(0, 4) ? {} : { year: "numeric" }) }),
    valuesOf = (k) => body.m.filter((e) => e.v[k]).map((e) => ({ d: e.d, v: e.v[k] })),
    entry = (d) => body.m.find((e) => e.d === d),
    height = () => {
      if (!body.h) return "Not added yet";
      if (lenIs === "cm") return round1(body.h) + " cm";
      const n = Math.round(body.h / 2.54);
      return `${Math.floor(n / 12)} ft ${n % 12} in`;
    };
  function moved(k, l) {
    const by = round1(bShown(k, l.at(-1).v) - bShown(k, l[0].v));
    return by ? (by > 0 ? "+" : "−") + withUnit(k, Math.abs(by)) : "No change";
  }
  function goalText(k, now) {
    const g = body.g[k];
    if (!g) return "";
    const left = round1(Math.abs(bShown(k, now) - bShown(k, g.v)));
    return !left || (g.from >= g.v ? now <= g.v : now >= g.v)
      ? `Goal of ${fmtB(k, g.v)} reached`
      : `${withUnit(k, left)} to your goal of ${fmtB(k, g.v)}`;
  }
  const validBody = (s) => s === "new" || (s.startsWith("d/") ? !!entry(s.slice(2)) : s.startsWith("m/") && isKey(s.slice(2)) && valuesOf(s.slice(2)).length > 0);

  /* a front view of the body, as in a mirror, with a yellow tape on the part that is measured */
  const TAPE = {
    neck: "M45 21H55",
    shoulders: "M31 28H69",
    chest: "M35 36H65",
    waist: "M39 51H61",
    hips: "M37 62H63",
    armL: "M25 38L35 41",
    armR: "M75 38L65 41",
    thighL: "M35 73L49 74",
    thighR: "M65 73L51 74",
    calfL: "M34 88H47",
    calfR: "M66 88H53",
  };
  function bodyArt(k) {
    if (k === "weight")
      return '<svg class="bod" viewBox="0 0 64 64" aria-hidden="true"><rect class="b1" x="7" y="7" width="50" height="50" rx="12"/><path class="tp fillt" d="M17 31a15 15 0 0 1 30 0z"/><path class="nd" d="M32 30l5-9"/></svg>';
    if (k === "fat")
      return '<svg class="bod" viewBox="0 0 64 64" aria-hidden="true"><path class="b1" d="M32 5C43 19 51 28 51 40a19 19 0 0 1-38 0C13 28 21 19 32 5z"/><path class="tp" style="stroke-width:4" d="M39 31L25 49"/><circle class="tp fillt" cx="26" cy="34" r="3.6"/><circle class="tp fillt" cx="38" cy="46" r="3.6"/></svg>';
    const low = /hips|thigh|calf/.test(k);
    return `<svg class="bod" viewBox="${low ? "22 44 56 56" : "20 1 60 60"}" aria-hidden="true"><circle class="b1" cx="50" cy="11" r="8"/><path class="b1" d="M46 17h8v7l12 3q3 1 2 5l-5 17 1 16H36l1-16-5-17q-1-4 2-5l12-3z"/><path class="lm" style="stroke-width:9" d="M35 30L29 44 26 60M65 30l6 14 3 16"/><path class="lm" style="stroke-width:12" d="M43 65L41 82M57 65l2 17"/><path class="lm" style="stroke-width:9" d="M41 80L40 97M59 80l1 17"/><path class="tp" d="${TAPE[k]}"/></svg>`;
  }

  /* how much of its day a workout did: [sets done, sets asked]. Extra sets of one exercise do not count for another.
     Workouts from before version 36 did not save the plan, so the plan of today is used for them */
  function dayPart(w) {
    if (w.pl) {
      const n = {};
      for (const s of w.s) n[s.i] = (n[s.i] || 0) + 1;
      return Object.entries(w.pl).reduce(([a, b], [i, sets]) => [a + Math.min(sets, n[i] || 0), b + sets], [0, 0]);
    }
    const of = planOf(w.n).reduce((a, x) => a + x.sets, 0) || w.s.length;
    return [Math.min(of, w.s.length), of];
  }
  /* how full each day is, 0 to 1. Two workouts on one day are added */
  function dayShares(l) {
    const did = {};
    for (const w of l) {
      const [a, b] = dayPart(w),
        k = dayKey(new Date(w.a));
      if (a) did[k] = Math.min(1, (did[k] || 0) + a / b);
    }
    return did;
  }
  const wave = '<svg viewBox="0 0 96 60" preserveAspectRatio="none"><path d="M0 3.6Q12 -3.6 24 3.6T48 3.6T72 3.6T96 3.6V60H0z" /></svg>';
  /* a round glass with a number or a check mark, filled to the share r after a wait of ms */
  function glass(mark, r, ms) {
    r = r && Math.max(0.1, r);
    return `<i${r ? ` style="--y1:${(100 - 116 * r).toFixed(1)}%;--y2:${(100 * (1 - r)).toFixed(1)}%;--d:${ms}ms"` : ""}><b>${mark}</b>${r ? `<em>${wave}${wave}</em><b class="wet">${mark}</b>` : ""}</i>`;
  }
  /* Monday to Sunday: each day is a glass of water. It fills with the sets done, and counts from half of them */
  let weekHtml = "";
  function weekStrip() {
    const mon = new Date();
    mon.setHours(12, 0, 0, 0);
    mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    const did = dayShares(log.slice(-60));
    const days = [...Array(7)].map((_, i) => {
        const t = new Date(mon);
        t.setDate(mon.getDate() + i);
        const r = did[dayKey(t)] || 0;
        return { t, k: dayKey(t), r, on: r >= 0.5 };
      }),
      n = days.filter((d) => d.on).length,
      last = log.at(-1),
      now1 = last && dayKey(new Date(last.a)) === dayKey() ? dayPart(last) : [0, 0],
      half = Math.ceil(now1[1] / 2);
    /* extra days are welcome, but nobody needs to read "4 of 3" */
    const goal = weekGoal();
    $("wkN").textContent = n > goal ? `${n} training days this week` : `${n} of ${count1(goal, "training day")} this week`;
    $("pRing").style.strokeDasharray = `${Math.min(100, (100 * n) / goal)} 100`;
    $("pRing").style.opacity = n ? 1 : 0;
    $("wkT").textContent = now1[0] ? `Today: ${now1[0]} of ${now1[1]} sets. ${now1[0] < half ? `Counts from ${half}.` : now1[0] < now1[1] ? "Well done, it counts!" : "All done!"}` : last ? `Last: ${last.name}, ${shortDay(dayKey(new Date(last.a)))}` : "Your training days will show here.";
    const html = days
        .map((d, i) => {
          const mark = d.on ? '<svg viewBox="0 0 24 24"><path d="M5.5 12.5l4 4L18.5 8" /></svg>' : d.t.getDate();
          return `<span class="${d.on ? "did" : ""}${d.k === dayKey() ? " tdy" : ""}${d.k > dayKey() ? " next" : ""}">${glass(mark, d.r, i * 80)}${dateText(d.t, { weekday: "short" })}</span>`;
        })
        .join("");
    /* drawn again only when something changed, so the water does not jump */
    if (html !== weekHtml) $("wkD").innerHTML = weekHtml = html;
    $("wkD").setAttribute("aria-label", days.filter((d) => d.r).map((d) => `${dateText(d.t, { weekday: "long" })} ${Math.round(100 * d.r)} percent`).join(", ") || "No training days this week");
  }
  /* how far from the number at the start to the goal */
  function goalBar(k, now) {
    const g = body.g[k];
    if (!g || g.from === g.v) return "";
    const p = Math.max(0, Math.min(1, (g.from - now) / (g.from - g.v)));
    return `<div class="gbar" role="img" aria-label="${Math.round(100 * p)} percent of the way to your goal"><div><i style="width:${100 * p}%"></i></div><p><span>Start ${fmtB(k, g.from)}</span><span>Goal ${fmtB(k, g.v)}</span></p></div>`;
  }
  /* the measurement now shown in detail; a wide screen has room for one from the start */
  const partNow = () => (sub[0] === "m" ? sub.slice(2) : !sub && wide.matches && body.m.length ? Object.keys(PART).find((k) => valuesOf(k).length) : "");
  function profilePage() {
    const some = body.m.length > 0,
      part = partNow();
    weekStrip();
    const first = log[0];
    $("pSub").textContent = first ? `${count1(log.length, "workout")} since ${dateText(first.a, { month: "short", year: "numeric" })}` : "Your training starts here";
    $("bHead").className = some ? "" : "none";
    $("bPic").innerHTML = bodyArt("weight");
    $("bSome").hidden = !some;
    for (const b of $("bTabs").children) b.setAttribute("aria-pressed", b.dataset.t === bTab);
    $("bItems").innerHTML = bTab === "m" ? partRows() : dayRows();
    const not = bTab === "m" ? Object.keys(PART).filter((k) => !valuesOf(k).length) : [];
    $("bNot").hidden = !not.length;
    $("bNot").innerHTML = `<b>Measure more</b><span>${not.slice(0, 3).map((k) => PART[k]).join(", ")}${not.length > 3 ? ` and ${not.length - 3} more` : ""}</span>`;
    $("bH").textContent = height();
    $("bHset").textContent = body.h ? "Change" : "Add";
    $("bNone").hidden = !!sub || !!part;
    $("bNone").textContent = some ? "Choose a measurement to see its progress." : "Your progress will show here after you add measurements.";
    $("bBox").hidden = !part;
    $("bForm").hidden = !sub || sub[0] === "m";
    if (part) partDetail(part);
  }
  function partRows() {
    const part = partNow();
    return `<li class="grp"><ul>${PARTS.map(([, l]) => {
      const rows = l
        .map(([k, name]) => [k, name, valuesOf(k)])
        .filter((x) => x[2].length)
        .map(
          ([k, name, v]) =>
            `<li class="${part === k ? "on" : ""}"><button class="pick chev" data-b="m/${k}"><span class="pic">${bodyArt(k)}</span><span><b>${name}</b>${v.length > 1 ? `${moved(k, v)} since ${shortDay(v[0].d)}` : shortDay(v[0].d)}</span><span class="bv">${fmtB(k, v.at(-1).v)}</span>${goalBar(k, v.at(-1).v)}</button></li>`,
        )
        .join("");
      return rows;
    }).join("")}</ul></li>`;
  }
  function dayRows() {
    let month = "",
      h = "";
    for (const e of [...body.m].reverse()) {
      const t = noon(e.d),
        m = dateText(t, { month: "long", year: "numeric" }),
        ks = Object.keys(PART).filter((k) => e.v[k]);
      if (m !== month) h += `${month ? "</ul></li>" : ""}<li class="grp"><div class="g"><h3>${m}</h3></div><ul>`;
      month = m;
      h += `<li class="${sub === "d/" + e.d ? "on" : ""}"><button class="pick chev" data-b="d/${e.d}"><span class="date"><b>${new Date(t).getDate()}</b>${dateText(t, { weekday: "short" })}</span><span><b>${count1(ks.length, "measurement")}</b>${ks.slice(0, 2).map((k) => `${PART[k]} ${fmtB(k, e.v[k])}`).join(", ")}${ks.length > 2 ? ` and ${ks.length - 2} more` : ""}</span></button></li>`;
    }
    return h + (h ? "</ul></li>" : "");
  }
  function partDetail(k) {
    const l = valuesOf(k),
      now = l.at(-1),
      g = body.g[k];
    $("bT").textContent = PART[k];
    $("bBody").innerHTML =
      `<div class="stats two2"><div><b>${fmtB(k, now.v)}</b><span>Latest, ${shortDay(now.d)}</span></div><div><b>${l.length > 1 ? moved(k, l) : "First one"}</b><span>${l.length > 1 ? "Since " + shortDay(l[0].d) : "Your starting point"}</span></div></div>` +
      `<div class="goal"><div><b>Goal</b><span>${g ? goalText(k, now.v) : "Add one if you are working toward a number"}</span></div><button id="bGoal" class="line">${g ? "Change" : "Add goal"}</button></div>` +
      goalBar(k, now.v) +
      (l.length > 1 ? `<h3 class="ct">${PART[k]}, ${unitOf(k)}</h3><div class="chart"></div>` : '<p class="tip">Measure it on one more day to see your progress line.</p>') +
      `<h3 class="ct">All measurements</h3><p class="soft">Tap one to correct it.</p><ul class="vals">${[...l]
        .reverse()
        .map((x) => `<li><button class="pick chev" data-b="d/${x.d}"><b>${dateText(noon(x.d), { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</b><span class="bv">${fmtB(k, x.v)}</span></button></li>`)
        .join("")}</ul>`;
    chartOf = null;
    if (l.length > 1) {
      chartOf = l.map((x) => ({ a: noon(x.d), v: bShown(k, x.v), text: fmtB(k, x.v) }));
      chartGoal = g ? bShown(k, g.v) : null;
      chart();
      sizeWatch.disconnect();
      sizeWatch.observe($("bBody").querySelector(".chart"));
    }
  }

  /* the form to add a day, or correct one */
  function openBody() {
    dirty = false;
    if (sub !== "new" && sub[0] !== "d") return;
    const e = sub === "new" ? null : entry(sub.slice(2));
    $("bfT").textContent = e ? "Edit measurements" : "Add measurements";
    $("bfDay").max = dayKey();
    $("bfDay").value = e ? e.d : dayKey();
    $("bfDel").hidden = !e;
    $("bfTip").textContent = e ? "Empty a field to remove that measurement." : "Fill in only what you measured. Leave the rest empty.";
    $("bfAll").innerHTML = PARTS.map(
      ([g, l]) =>
        `<fieldset><legend>${g}</legend><div class="f">${l
          .map(([k, name]) => {
            const [lo, hi] = LIMIT[k] || [5, 300],
              last = valuesOf(k).at(-1),
              was = e?.v[k] ? bShown(k, e.v[k]) : "";
            return `<label${k === "hips" ? ' class="w"' : ""}>${name}, ${unitOf(k)}<input data-k="${k}" data-was="${was}" value="${was}" type="number" inputmode="decimal" step="any" min="${Math.ceil(bShown(k, lo))}" max="${Math.floor(bShown(k, hi))}" placeholder="${!e && last ? "Last: " + bShown(k, last.v) : ""}" /></label>`;
          })
          .join("")}</div></fieldset>`,
    ).join("");
    $("bPane").scrollTop = 0;
  }
  $("bForm").oninput = () => (dirty = true);
  $("bForm").onsubmit = (v) => {
    v.preventDefault();
    const old = sub === "new" ? null : entry(sub.slice(2)),
      d = $("bfDay").value,
      got = {};
    for (const i of $("bfAll").querySelectorAll("input"))
      if (i.value !== "") got[i.dataset.k] = old && i.value === i.dataset.was ? old.v[i.dataset.k] : bBase(i.dataset.k, +i.value);
    if (!Object.keys(got).length) {
      tell1(old ? "Fill in at least one, or tap Delete." : "Fill in at least one measurement.");
      $("bfAll").querySelector("input").focus();
      return;
    }
    const before = body.m,
      same = entry(d);
    /* one entry for each day: a second one on the same day is added to the first */
    const joined = same && same !== old;
    body.m = [...before.filter((x) => x !== old && x !== same), { d, v: joined ? { ...same.v, ...got } : got }].sort((a, b) => (a.d < b.d ? -1 : 1));
    if (!saveBody()) return void (body.m = before);
    GymCloud.drop(d, false);
    if (old && old.d !== d) GymCloud.drop(old.d);
    dirty = false;
    go("profile");
    tell1(joined ? `Added to your measurements of ${shortDay(d)}.` : "Measurements saved.");
  };
  $("bfX").onclick = () => {
    dirty = false;
    go("profile");
  };
  $("bfDel").onclick = () => {
    const e = entry(sub.slice(2));
    if (!confirm(`Delete all measurements of ${shortDay(e.d)}? This cannot be undone.`)) return;
    body.m = body.m.filter((x) => x !== e);
    GymCloud.drop(e.d);
    saveBody();
    dirty = false;
    go("profile");
    tell1("Measurements deleted.");
  };
  $("bAdd").onclick = $("bNot").onclick = () => go("profile/new");
  $("bBack").onclick = () => go("profile");
  $("bTabs").onclick = (v) => {
    const b = v.target.closest("[data-t]");
    if (!b) return;
    bTab = b.dataset.t;
    profilePage();
  };
  $("bItems").onclick = (v) => {
    const b = v.target.closest("[data-b]");
    if (b) go("profile/" + b.dataset.b);
  };
  $("bBody").onclick = (v) => {
    const b = v.target.closest("[data-b]");
    if (b) return go("profile/" + b.dataset.b);
    if (v.target.id === "bGoal") askGoal(partNow());
  };

  /* one small pop-up for a goal and for height; height in inches uses two fields */
  function ask(title, tip, fields, done) {
    $("bdT").textContent = title;
    $("bdTip").textContent = tip;
    $("bdAll").innerHTML = fields
      .map(([name, value, lo, hi, step]) => `<label${fields.length < 2 ? ' class="w"' : ""}>${name}<input type="number" inputmode="decimal" step="${step}" min="${lo}" max="${hi}" value="${value}" /></label>`)
      .join("");
    const inputs = [...$("bdAll").querySelectorAll("input")];
    $("bdF").onsubmit = (v) => {
      v.preventDefault();
      $("bd").close();
      done(...inputs.map((i) => i.value));
      saveBody();
      profilePage();
    };
    $("bd").showModal();
    inputs[0].select();
  }
  function askGoal(k) {
    const g = body.g[k],
      was = g ? String(bShown(k, g.v)) : "",
      [lo, hi] = LIMIT[k] || [5, 300];
    ask("Goal for " + PART[k].toLowerCase(), "Leave it empty for no goal.", [[`Goal, ${unitOf(k)}`, was, Math.ceil(bShown(k, lo)), Math.floor(bShown(k, hi)), "any"]], (x) => {
      if (x === was) return;
      if (x) body.g[k] = { v: bBase(k, +x), from: valuesOf(k).at(-1).v };
      else delete body.g[k];
    });
  }
  $("bHset").onclick = () => {
    const tip = "Leave it empty to remove your height.",
      inch = Math.round(body.h / 2.54);
    if (lenIs === "cm")
      ask("Your height", tip, [["Height, cm", body.h ? round1(body.h) : "", 50, 260, "any"]], (x) => {
        if (x !== String(round1(body.h))) body.h = +x || 0;
      });
    else
      ask("Your height", tip, [["Feet", body.h ? Math.floor(inch / 12) : "", 1, 8, 1], ["Inches", body.h ? inch % 12 : "", 0, 11, 1]], (f, i) => {
        const n = f ? +f * 12 + (+i || 0) : 0;
        if (n !== inch) body.h = n * 2.54;
      });
  };
  $("bdX").onclick = () => $("bd").close();
  $("lenU").onclick = (v) => {
    const b = v.target.closest("[data-v]");
    if (!b) return;
    lenIs = b.dataset.v;
    save();
    list();
  };

  /* ---------- FULL-SCREEN TIMER ----------
     Only for exercises that keep going until the time is up (treadmill, bike ...), when the phone can stand in front of you.
     It shows the same set as the workout page, so nothing here counts time by itself. Once opened it comes back for the next such exercise, until it is closed. */
  const realFull = (on) => {
      const d = document;
      try {
        if (on && !d.fullscreenElement) d.documentElement.requestFullscreen?.({ navigationUI: "hide" })?.catch(() => {});
        if (!on && d.fullscreenElement) d.exitFullscreen().catch(() => {});
      } catch {}
    },
    clock = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"),
    keepsGoing = (e) => e?.first === "go";
  let fullShown = false;
  function setFull(on) {
    fullOn = on;
    save();
    if (on) realFull(true);
    draw();
    $(on ? "flMain" : "bigT").focus({ preventScroll: true });
  }
  function drawFull(e, k, s) {
    $("bigT").hidden = !keepsGoing(e);
    keepsGoing(e) && k !== "rest" ? ($("stage").dataset.go = "") : delete $("stage").dataset.go;
    const on = fullOn && page === "workout" && keepsGoing(e);
    if (on !== fullShown) {
      fullShown = on;
      $("full").hidden = !on;
      $("stage").inert = on;
      on ? stayOn() : realFull(false);
    }
    if (!on) return;
    const set = (i, t) => {
        if ($(i).textContent !== t) $(i).textContent = t;
      },
      t = k === "idle" ? clock(e.hold) : k === "ready" ? String(s) : clock(s);
    $("full").dataset.k = k;
    set("flName", $("name").textContent);
    set("flSet", $("setline").textContent);
    set("flWord", $("word").textContent);
    set("flNum", t);
    $("flNum").style.setProperty("--n", Math.max(3, t.length));
    set("flDone", k === "go" ? `${clock(Math.max(0, e.hold - s))} done of ${clock(e.hold)}` : k === "idle" ? $("hint").textContent : "");
    set("flMain", $("main").textContent);
    set("flB", $("b").textContent);
    $("flB").hidden = $("b").hidden;
  }
  $("bigT").onclick = () => setFull(true);
  $("flX").onclick = () => setFull(false);
  $("flMain").onclick = $("flTime").onclick = () => {
    realFull(true);
    press();
  };
  $("flB").onclick = () => $("b").onclick();
  $("flTurn").hidden = !(screen.orientation?.lock && document.documentElement.requestFullscreen && matchMedia("(pointer: coarse)").matches);
  $("flTurn").onclick = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      await screen.orientation.lock(innerHeight > innerWidth ? "landscape" : "portrait");
    } catch {
      tell1("Turn your phone by hand. If the picture does not turn, switch on auto-rotate.");
    }
  };
  /* the phone's Back button or Esc leaves the browser's full screen: leave ours too */
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && fullShown) setFull(false);
  });
  document.addEventListener("keydown", (v) => {
    if (v.key === "Escape" && fullShown && !document.querySelector("dialog[open]")) setFull(false);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && fullShown) stayOn();
  });

  /* ---------- MUSIC ----------
     The person's own songs, kept on this device (IndexedDB), so they play without internet.
     mOn = the person wants music now. The workout only holds it back: a paused set pauses the music, and the coach's voice makes it quieter. */
  const MUS = "rep-coach-music",
    mu = new Audio(),
    canVol = (() => {
      const a = new Audio();
      a.volume = 0.5;
      return a.volume === 0.5;
    })() /* an iPhone does not let a page change the volume */,
    mp = { auto: true, shuf: false, rep: "all" /* or "one", or "" = stop after the last song */, now: "", src: "files", list: "" /* the playlist: a folder, LOOSE, or "" for all songs */ };
  let songs = [],
    queue = [] /* ids in playing order */,
    mOn = false,
    mOff = false /* paused by hand: do not start again by itself */,
    mUrl = "",
    mUrlOf = "",
    mBad = 0,
    mHeld = false,
    mDb = null,
    mBusy = "",
    mDrag = null,
    mAll = false; /* the whole song list is shown */
  try {
    Object.assign(mp, JSON.parse(localStorage.getItem(MUS) || "{}"));
    delete mp.vol; /* before v48 the player had its own volume. Now the phone's buttons do it */
    if (!["all", "one", ""].includes(mp.rep)) mp.rep = "all";
  } catch {}
  const saveMp = () => {
      try {
        localStorage.setItem(MUS, JSON.stringify(mp));
      } catch {}
    },
    song = () => songs.find((s) => s.id === mp.now) || songs.find((s) => s.id === queue[0]) || songs[0];
  /* playlists: each folder is one. LOOSE holds the songs that were added one by one. */
  const LOOSE = "/",
    dirOf = (s) => s.dir || LOOSE,
    inList = (s, k = mp.list) => !k || dirOf(s) === k;
  function listsNow() {
    const dirs = [...new Set(songs.map(dirOf))].filter((d) => d !== LOOSE).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
      last = (d) => d.split("/").pop();
    if (!dirs.length) return [];
    return [
      ["", "All songs"],
      /* two folders with the same name also show the folder they are in */
      ...dirs.map((d) => [d, dirs.some((x) => x !== d && last(x) === last(d)) ? d.split("/").slice(-2).join(" / ") : last(d)]),
      ...(songs.some((s) => !s.dir) ? [[LOOSE, "Other songs"]] : []),
    ];
  }
  function openDb() {
    return (mDb ||= new Promise((ok, no) => {
      const r = indexedDB.open(MUS, 1);
      r.onupgradeneeded = () => r.result.createObjectStore("songs", { keyPath: "id" });
      r.onsuccess = () => ok(r.result);
      r.onerror = () => no(r.error);
    }).catch((e) => {
      mDb = null;
      throw e;
    }));
  }
  /* one job on the store: f gets the store and returns a request */
  async function inDb(write, f) {
    const db = await openDb();
    return new Promise((ok, no) => {
      const t = db.transaction("songs", write ? "readwrite" : "readonly"),
        r = f(t.objectStore("songs"));
      t.oncomplete = () => ok(r.result);
      t.onabort = t.onerror = () => no(t.error || r.error);
    });
  }
  function order2() {
    /* folders by name with their songs in file order (1, 2, 10), then the songs added one by one */
    const nat = (a, b) => a.localeCompare(b, undefined, { numeric: true });
    songs.sort((a, b) => !a.dir - !b.dir || (a.dir ? nat(a.dir, b.dir) || nat(a.file, b.file) : a.n - b.n));
    if (!songs.some((s) => inList(s))) mp.list = "";
    queue = songs.filter((s) => inList(s)).map((s) => s.id);
    if (!mp.shuf) return;
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    /* the song of now comes first, so every other song still gets its turn */
    if (queue.includes(mp.now)) queue = [mp.now, ...queue.filter((id) => id !== mp.now)];
  }
  function playSong(id) {
    const s = songs.find((x) => x.id === id) || song();
    if (!s) return;
    mOn = true;
    mOff = false;
    if (mUrlOf !== s.id) {
      mp.now = mUrlOf = s.id;
      saveMp();
      const was = mUrl;
      mu.src = mUrl = URL.createObjectURL(s.blob);
      if (was) URL.revokeObjectURL(was);
    }
    try {
      navigator.audioSession.type = "playback";
    } catch {}
    level(true);
    mu.play().catch((e) => {
      if (e.name === "NotAllowedError") mOn = false;
      drawPlayer();
    });
    songMedia();
    drawPlayer();
  }
  function pauseSong(byHand) {
    mOn = false;
    if (byHand) mOff = true;
    mu.pause();
    drawPlayer();
  }
  function pickList(k, quiet) {
    mp.list = k;
    order2();
    /* a song that is playing now may finish first */
    if (!queue.includes(mp.now)) {
      if (mu.paused) {
        const on = mOn; /* a paused set keeps its music waiting */
        dropSong();
        mOn = on;
        mp.now = queue[0] || "";
      } else if (!quiet) tell1(`“${listsNow().find((x) => x[0] === mp.list)?.[1]}” starts after this song.`);
    }
    saveMp();
    drawMusic();
  }
  function dropSong() {
    pauseSong();
    mUrlOf = "";
    mu.removeAttribute("src");
  }
  function nextSong(by) {
    if (!songs.length) return;
    const i = queue.indexOf(song().id),
      id = queue[i < 0 ? (by > 0 ? 0 : queue.length - 1) : (i + by + queue.length) % queue.length];
    if (id === mUrlOf) mu.currentTime = 0;
    playSong(id);
  }
  /* called inside the tap that starts a set, so the phone allows the sound */
  function musicGo() {
    if (ownApp() || !songs.length || !mu.paused) return;
    if (mOn || (mp.auto && !mOff)) playSong();
  }
  function musicEnd(ms) {
    if (!mOn) return;
    setTimeout(() => !run && mOn && pauseSong(), ms);
  }
  /* is the coach speaking now, or about to? */
  function talking() {
    if (ac?.state === "running" && ac.currentTime < talkEnd + 0.4) return true;
    if (!run?.ear || au.paused) return false;
    const c = au.currentTime;
    return run.ev.some(([at, k]) => k !== null && c > at - 0.35 && c < at + (vi[k]?.[1] || 0.5) + 0.6);
  }
  function level(now1) {
    if (!canVol) return;
    const to = talking() ? 0.22 : 1,
      v = mu.volume;
    if (Math.abs(v - to) > 0.004) mu.volume = now1 ? to : to < v ? Math.max(to, v - 0.2) : Math.min(to, v + 0.04);
  }
  /* runs with the workout clock */
  function mixer() {
    const held = !!run?.paused;
    if (held !== mHeld) {
      mHeld = held;
      if (held) mu.pause();
      else if (mOn && mu.paused) playSong();
    }
    if (!mu.paused) level();
  }
  /* lock screen and earbud buttons: they belong to the workout while a voice leads it, otherwise to the music */
  function songMedia() {
    const m = navigator.mediaSession,
      s = song();
    if (!m || !s || run?.ear || ownApp()) return;
    try {
      m.metadata = new MediaMetadata({ title: s.name, artist: "My music", album: "Gymrep" });
    } catch {}
    const h = { play: () => playSong(), pause: () => pauseSong(true), nexttrack: () => nextSong(1), previoustrack: () => back1() };
    for (const k in h)
      try {
        m.setActionHandler(k, h[k]);
      } catch {}
  }
  const back1 = () => (mu.currentTime > 3 ? (mu.currentTime = 0) : nextSong(-1));
  mu.onplaying = () => (mBad = 0);
  mu.onended = () => {
    const i = queue.indexOf(mp.now);
    /* a song that is not in the chosen playlist only finishes: then the playlist starts */
    if (i >= 0 && mp.rep === "one") {
      mu.currentTime = 0;
      return playSong(mp.now);
    }
    if (i < queue.length - 1 || mp.rep) return nextSong(1);
    /* the end of the list: ready to start again from the first song */
    pauseSong(true);
    dropSong();
    mp.now = queue[0] || "";
    saveMp();
    drawPlayer();
  };
  mu.onplay = mu.onpause = () => drawPlayer();
  mu.ontimeupdate = mu.onloadedmetadata = () => drawTime();
  mu.onerror = () => {
    if (!mUrlOf) return;
    mUrlOf = "";
    if (!mOn) return;
    tell1(`“${song()?.name}” could not be played.`);
    if (++mBad < queue.length) nextSong(1);
    else pauseSong();
  };

  /* the same player on the Music page, in the workout pop-up and on the full-screen timer */
  const ICO = {
      back: '<path d="M18 5v14L8 12zM5 5h2.5v14H5z" />',
      play: '<path d="M7 4.5v15L20 12z" />',
      pause: '<path d="M6 5h4.5v14H6zM13.5 5H18v14h-4.5z" />',
      next: '<path d="M6 5v14l10-7zM16.5 5H19v14h-2.5z" />',
      shuf: '<path d="M3 7h3.5l8 10H20M3 17h3.5l2.5-3M12 10l2.5-3H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5" />',
      all: '<path d="M17 2.5L20.5 6 17 9.5M20.5 6H7a3.5 3.5 0 0 0-3.5 3.5V11M7 21.5L3.5 18 7 14.5M3.5 18H17a3.5 3.5 0 0 0 3.5-3.5V13" />',
      one: '<path d="M17 2.5L20.5 6 17 9.5M20.5 6H7a3.5 3.5 0 0 0-3.5 3.5V11M7 21.5L3.5 18 7 14.5M3.5 18H17a3.5 3.5 0 0 0 3.5-3.5V13M10.8 10.6l1.7-1.1v5.2" />',
    },
    ico = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
  for (const p of document.querySelectorAll(".player"))
    p.innerHTML =
      (p.closest("#p-music") ? `<span class="cover" aria-hidden="true">${"<i></i>".repeat(4)}</span>` : "") +
      `<div class="pt"><b data-t></b><span data-c></span></div>` +
      (p.dataset.small === undefined ? '<input type="range" data-seek min="0" max="1000" value="0" aria-label="Place in the song" />' : "") +
      `<div class="pb">${p.dataset.small === undefined ? `<button data-m="shuf" class="po" aria-label="Shuffle">${ico("shuf")}</button>` : ""}<button data-m="back" aria-label="Previous song">${ico("back")}</button><button data-m="play"></button><button data-m="next" aria-label="Next song">${ico("next")}</button>${p.dataset.small === undefined ? '<button data-m="rep" class="po"></button>' : ""}</div>`;
  const each = (q, f) => document.querySelectorAll(".player " + q).forEach(f);
  function drawTime() {
    const d = isFinite(mu.duration) && mUrlOf ? mu.duration : song()?.len || 0,
      c = mUrlOf ? mu.currentTime : 0;
    each("[data-seek]", (x) => {
      if (x === mDrag) return;
      x.value = d ? (1000 * c) / d : 0;
      x.style.setProperty("--p", x.value / 10 + "%");
      x.setAttribute("aria-valuetext", clock(Math.floor(c)) + " of " + clock(Math.floor(d)));
    });
    each("[data-c]", (x) => (x.textContent = d ? `${clock(Math.floor(c))} / ${clock(Math.floor(d))}` : ""));
  }
  function drawPlayer() {
    const s = song(),
      on = !mu.paused;
    for (const p of document.querySelectorAll(".player")) {
      p.hidden = !s || ownApp();
      p.classList.toggle("playing", on);
    }
    $("ton").hidden = ownApp();
    each("[data-t]", (x) => (x.textContent = s?.name || ""));
    each('[data-m="play"]', (x) => {
      if (x.dataset.on === String(on)) return;
      x.dataset.on = on;
      x.innerHTML = ico(on ? "pause" : "play");
      x.setAttribute("aria-label", on ? "Pause music" : "Play music");
    });
    each('[data-m="shuf"]', (x) => x.setAttribute("aria-pressed", !!mp.shuf));
    each('[data-m="rep"]', (x) => {
      x.setAttribute("aria-pressed", !!mp.rep);
      if (x.dataset.rep === mp.rep) return;
      x.dataset.rep = mp.rep;
      x.innerHTML = ico(mp.rep || "all");
      x.setAttribute("aria-label", "Repeat: " + { all: "all songs", one: "this song", "": "off" }[mp.rep]);
    });
    $("mdT").textContent = s ? "Music" : "No music yet";
    $("mdNo").hidden = !!s;
    $("ton").dataset.on = on;
    for (const r of $("mList").querySelectorAll("li")) {
      const me = r.dataset.s === s?.id && (on || !!mUrlOf);
      r.classList.toggle("on", me);
      r.classList.toggle("playing", me && on);
      r.querySelector(".pick").setAttribute("aria-current", me);
    }
    drawTime();
  }
  /* the two buttons on the Profile page */
  function drawDoors() {
    for (const x of document.querySelectorAll('.mode[data-m="ear"] .tx span')) x.textContent = "A voice leads. The next set starts by itself." + (ownApp() ? " Keep the screen on." : "");
    $("dHist").textContent = log.length ? count1(log.length, "workout") : "No workouts";
    $("dMus").textContent = ownApp() ? "My music app" : songs.length ? count1(songs.length, "song") : "Add songs";
  }
  function drawMusic() {
    drawDoors();
    const app = ownApp();
    for (const b of $("mSrc").children) b.setAttribute("aria-pressed", b.dataset.src === mp.src);
    $("mApp").hidden = !app;
    $("mOwnTip").hidden = app;
    $("mEar").hidden = mode !== "ear";
    $("mEmpty").hidden = app || songs.length > 0 || !!mBusy;
    $("mHas").hidden = app || !songs.length;
    $("mWait").textContent = mBusy;
    const lists = listsNow(),
      shown1 = songs.filter((s) => inList(s)),
      mb = shown1.reduce((a, s) => a + (s.blob?.size || 0), 0) / 1e6;
    $("mN").innerHTML = count1(shown1.length, "song") + (mb >= 1 ? ` <small>${Math.round(mb)} MB</small>` : "");
    $("mDelAll").hidden = !mp.list || mp.list === LOOSE;
    for (const x of document.querySelectorAll(".mpl")) {
      const at = x.scrollLeft;
      x.hidden = app || !lists.length;
      x.innerHTML = lists
        .map(([k, name]) => `<button data-l="${esc(k)}" aria-pressed="${k === mp.list}"><b>${esc(name)}</b> ${songs.filter((s) => inList(s, k)).length}</button>`)
        .join("");
      x.scrollLeft = at;
    }
    $("mAuto").setAttribute("aria-checked", !!mp.auto);
    /* a long list starts short, so everything else on the page stays near */
    const few = !mAll && shown1.length > 9 ? 8 : shown1.length;
    $("mAll").hidden = few === shown1.length;
    $("mAll").textContent = `Show all ${shown1.length} songs`;
    $("mDuck").textContent = canVol
      ? "The music gets quieter when the coach speaks, and stops when you pause a set."
      : "The music stops when you pause a set. This phone does not let an app make music quieter, so if you cannot hear the coach, pause the music.";
    $("mList").innerHTML = shown1
      .slice(0, few)
      .map(
        (s) =>
          `<li data-s="${esc(s.id)}"><button class="pick"><span class="pic"><svg viewBox="0 0 24 24" aria-hidden="true">${NOTE}</svg><span class="cover">${"<i></i>".repeat(4)}</span></span><span><b>${esc(s.name)}</b>${s.len ? clock(Math.round(s.len)) : ""}${s.dir && !mp.list ? (s.len ? ", " : "") + esc(lists.find((x) => x[0] === s.dir)?.[1] || "") : ""}</span></button><button class="mdel" aria-label="Remove ${esc(s.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button></li>`,
      )
      .join("");
    drawPlayer();
  }
  const NOTE = '<path d="M9 18V6l11-2.5V16" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />';
  document.addEventListener("click", (v) => {
    const b = v.target.closest?.(".player [data-m]");
    if (!b) return;
    if (b.dataset.m === "shuf") {
      mp.shuf = !mp.shuf;
      saveMp();
      order2();
      drawPlayer();
    } else if (b.dataset.m === "rep") {
      mp.rep = { "": "all", all: "one", one: "" }[mp.rep];
      saveMp();
      drawPlayer();
    } else if (b.dataset.m === "play") mu.paused ? playSong() : pauseSong(true);
    else b.dataset.m === "next" ? nextSong(1) : back1();
  });
  document.addEventListener("input", (v) => {
    const x = v.target;
    if (x.dataset?.seek !== undefined) {
      mDrag = x;
      x.style.setProperty("--p", x.value / 10 + "%");
    }
  });
  document.addEventListener("change", (v) => {
    const x = v.target;
    if (x.dataset?.seek === undefined) return;
    mDrag = null;
    if (mUrlOf && isFinite(mu.duration)) mu.currentTime = (mu.duration * x.value) / 1000;
    drawTime();
  });
  /* can this device play the file, and how long is it? null = no */
  const probe = (blob) =>
    new Promise((ok) => {
      const a = new Audio(),
        u = URL.createObjectURL(blob),
        end = (x) => {
          clearTimeout(t);
          a.removeAttribute("src");
          URL.revokeObjectURL(u);
          ok(x);
        },
        t = setTimeout(() => end(0), 8000);
      a.preload = "metadata";
      a.onloadedmetadata = () => end(isFinite(a.duration) ? a.duration : 0);
      a.onerror = () => end(null);
      a.src = u;
    });
  async function addSongs(files) {
    if (mBusy || !files.length) return;
    const dirs = new Set();
    let n = 0,
      again = 0,
      kept1 = true,
      full2 = false;
    const bad = [];
    for (const [i, f] of files.entries()) {
      mBusy = `Adding ${i + 1} of ${files.length}…`;
      $("mWait").textContent = mBusy;
      $("mEmpty").hidden = true;
      const dir = (f.webkitRelativePath || "").split("/").slice(0, -1).join("/"),
        twin = songs.filter((s) => s.file === f.name && s.blob.size === f.size),
        had = twin.find((s) => !dir || s.dir === dir) || twin.find((s) => !s.dir);
      if (dir) dirs.add(dir);
      if (had) {
        /* it was added on its own before: now it belongs to the folder */
        if (dir && !had.dir) {
          had.dir = dir;
          await inDb(true, (o) => o.put(had)).catch(() => {});
        }
        again++;
        continue;
      }
      const len = await probe(f);
      if (len === null) {
        bad.push(f.name);
        continue;
      }
      const s = {
        id: Date.now().toString(36) + i.toString(36) + Math.random().toString(36).slice(2, 6),
        name: f.name.replace(/\.[^.]{1,5}$/, "").replace(/_+/g, " ").trim() || "Song",
        file: f.name,
        dir,
        len,
        n: Date.now() + i / 1000,
        blob: f,
      };
      try {
        await inDb(true, (o) => o.put(s));
      } catch (e) {
        if (e?.name === "QuotaExceededError") {
          full2 = true;
          break;
        }
        kept1 = false;
      }
      songs.push(s);
      n++;
    }
    mBusy = "";
    const got = [...dirs].filter((d) => songs.some((s) => s.dir === d));
    if (got.length) pickList(got.length === 1 ? got[0] : "", true);
    order2();
    drawMusic();
    navigator.storage?.persist?.().catch(() => {});
    tell1(
      [
        n && count1(n, "song") + " added.",
        again && count1(again, "song") + (again > 1 ? " were" : " was") + " already here.",
        bad.length && (bad.length > 1 ? `${bad.length} files` : `“${bad[0]}”`) + " cannot be played on this phone.",
        full2 && "There is no more room on this phone.",
        !kept1 && "This browser cannot keep songs. They go away when you close the app.",
      ]
        .filter(Boolean)
        .join(" "),
    );
  }
  $("mFile").onchange = () => {
    const l = [...$("mFile").files];
    addSongs(l).finally(() => ($("mFile").value = ""));
  };
  $("mDir").onchange = () => {
    const all = [...$("mDir").files],
      l = all
        .filter((f) => !f.name.startsWith(".") && (/^audio\//.test(f.type) || /\.(mp3|m4a|m4b|m4p|aac|ogg|oga|opus|wav|flac|aiff?|wma)$/i.test(f.name)))
        .sort((a, b) => (a.webkitRelativePath || a.name).localeCompare(b.webkitRelativePath || b.name, undefined, { numeric: true }));
    if (!l.length) tell1("There are no music files in this folder.");
    addSongs(l).finally(() => ($("mDir").value = ""));
  };
  /* a browser that cannot open folders only offers single songs */
  const canDir = "webkitdirectory" in HTMLInputElement.prototype;
  for (const b of document.querySelectorAll("[data-add]")) {
    if (!canDir && b.dataset.add === "dir") b.hidden = true;
    b.onclick = () => $(b.dataset.add === "dir" ? "mDir" : "mFile").click();
  }
  for (const x of document.querySelectorAll(".mpl"))
    x.onclick = (v) => {
      const k = v.target.closest("[data-l]")?.dataset.l;
      if (k === undefined) return;
      mAll = false;
      pickList(k);
      [...x.children].find((b) => b.dataset.l === k)?.focus({ preventScroll: true });
    };
  function removeSongs(out, text) {
    const was = songs,
      list1 = mp.list;
    if (out.some((s) => s.id === mUrlOf)) dropSong();
    if (out.some((s) => s.id === mp.now)) mp.now = "";
    songs = songs.filter((x) => !out.includes(x));
    order2();
    saveMp();
    drawMusic();
    /* the files themselves go only when Undo is no longer offered */
    const gone = setTimeout(() => out.forEach((s) => inDb(true, (o) => o.delete(s.id)).catch(() => {})), 9000);
    offerUndo(text, () => {
      clearTimeout(gone);
      songs = was.filter((x) => out.includes(x) || songs.includes(x)).concat(songs.filter((x) => !was.includes(x)));
      out.forEach((s) => inDb(true, (o) => o.put(s)).catch(() => {}));
      mp.list = list1;
      order2();
      saveMp();
      drawMusic();
    });
  }
  $("mAll").onclick = () => {
    mAll = true;
    drawMusic();
    $("mList").children[8]?.querySelector("button").focus({ preventScroll: true });
  };
  $("mDelAll").onclick = () => {
    const l = songs.filter((s) => inList(s));
    if (mp.list && mp.list !== LOOSE) removeSongs(l, `Folder removed from this app (${count1(l.length, "song")}).`);
  };
  $("mList").onclick = (v) => {
    const id = v.target.closest("[data-s]")?.dataset.s;
    if (!id) return;
    if (!v.target.closest(".mdel")) return id === mUrlOf && !mu.paused ? pauseSong(true) : playSong(id);
    removeSongs(songs.filter((x) => x.id === id), "Song removed.");
  };
  $("mSrc").onclick = (v) => {
    const b = v.target.closest("[data-src]");
    if (!b || b.dataset.src === mp.src) return;
    if (run) return tell1("Finish or stop the set or rest before changing this.");
    mp.src = b.dataset.src;
    saveMp();
    if (ownApp()) {
      pauseSong();
      try {
        navigator.audioSession.type = "ambient";
        navigator.mediaSession.metadata = null;
      } catch {}
    }
    drawMusic();
    draw();
  };
  /* lets the person hear at once whether both sounds play together on this phone */
  $("mTry").onclick = async () => {
    wake();
    if (!vo) await loadVoice();
    vo ? speak(["hello"]) : tell1(NOVOICE);
  };
  $("mAuto").onclick = () => {
    mp.auto = !mp.auto;
    saveMp();
    drawMusic();
  };
  $("ton").onclick = () => $("md").showModal();
  $("mdX").onclick = () => $("md").close();
  $("md").onclick = (v) => v.target === $("md") && $("md").close();
  inDb(false, (o) => o.getAll())
    .then((l) => {
      songs = l.sort((a, b) => a.n - b.n);
      order2();
      drawMusic();
    })
    .catch(() => {});

  /* ---------- SETTINGS PAGE ---------- */
  function settingsPage() {
    const pick = (i, now) => {
      for (const b of $(i).children) b.setAttribute("aria-pressed", b.dataset.v === String(now));
    };
    $("goN").textContent = weekGoal();
    $("goDown").disabled = weekGoal() < 2;
    $("goUp").disabled = weekGoal() > 6;
    $("ndN").textContent = nd;
    $("ndDown").disabled = nd < 2;
    $("ndUp").disabled = nd > 6;
    $("snd").setAttribute("aria-checked", !!snd);
    $("voice").setAttribute("aria-checked", !!voice);
    pick("unit", unit);
    pick("lenU", lenIs);
    pick("chg", chg);
    pick("lookM", lookM);
    pick("acc", accent);
    $("who").innerHTML = VOICES.map(
      ([id, name, about]) =>
        `<button data-w="${id}" aria-pressed="${id === who}"><b>${name}</b><span>${about}</span></button>`,
    ).join("");
    $("who").closest("section").hidden = mode === "list";
    $("chg").parentNode.hidden = mode !== "ear";
    $("snd").parentNode.hidden = $("voice").parentNode.hidden = mode === "ear";
    for (const b of document.querySelectorAll(".mode")) b.setAttribute("aria-pressed", b.dataset.m === mode);
  }
  for (const b of document.querySelectorAll(".mode"))
    b.onclick = () => {
      if (run) return tell1("Finish or stop the set or rest before changing this.");
      mode = b.dataset.m;
      save();
      list();
      draw();
    };
  $("lookM").onclick = (v) => {
    const b = v.target.closest("[data-v]");
    if (b) setLook(b.dataset.v, accent);
  };
  $("acc").onclick = (v) => {
    const b = v.target.closest("[data-v]");
    if (b) setLook(lookM, b.dataset.v);
  };
  $("snd").onclick = () => {
    snd = !snd;
    wake();
    beep(660);
    save();
    list();
  };
  $("voice").onclick = () => {
    voice = !voice;
    wake();
    say(["hello"]);
    save();
    list();
  };
  $("over").onclick = () => {
    if (!confirm("Clear today's progress? All sets go back to 0. Your exercises, history and measurements stay.")) return;
    au.pause();
    run = null;
    reps = 0;
    done = {};
    todo1 = {};
    cur = "";
    save();
    list();
    draw();
    tell1("Today's progress is cleared.");
  };

  /* plan sync between devices; the page works without it */
  let busy = false;
  async function flush() {
    if (!col || busy) return;
    busy = true;
    try {
      for (const i of [...pend]) {
        const v = own[i];
        await col.doc(i).set(v);
        if (own[i] === v) pend.delete(i);
      }
    } catch {
      $("note").textContent = "Saved on this device only for now.";
    }
    busy = false;
  }
  (async () => {
    try {
      const db = await window.claude?.use?.("db");
      if (!db) return;
      col = db.collection("exercises");
      col.onSnapshot(
        (s) => {
          for (const d of s.docs)
            if (!pend.has(d.id)) own[d.id] = { ...d.data(), id: d.id };
          save();
          list();
          if (!run) draw();
        },
        () => {},
      );
      flush();
    } catch {}
  })();

  /* offline: sw.js keeps every file on the device. A new version waits until "Update app" is tapped, so a set is never interrupted */
  (async () => {
    const sw = navigator.serviceWorker,
      say = (t) => ($("off").textContent = t);
    if (!sw || !/^https?:$/.test(location.protocol)) return;
    try {
      let tapped = false;
      const r = await sw.register("sw.js", { updateViaCache: "none" });
      const offer = () => {
        if (r.waiting && sw.controller) {
          $("upd").hidden = false;
          document.body.dataset.update = "";
          say("A new version is ready.");
        }
      };
      const watch = (w) =>
        w?.addEventListener("statechange", () => {
          if (w.state === "installed") offer();
          if (w.state === "redundant" && !r.active)
            say(
              "Offline setup did not finish. Open the app again with internet.",
            );
        });
      offer();
      watch(r.installing);
      r.addEventListener("updatefound", () => watch(r.installing));
      $("upd").onclick = () => {
        if (run) {
          $("updT").textContent = "Finish or cancel the set or rest, then update.";
          return;
        }
        tapped = true;
        r.waiting?.postMessage("update");
      };
      sw.addEventListener("controllerchange", () => {
        if (tapped) location.reload();
      });
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) r.update().catch(() => {});
      });
      await sw.ready;
      if ($("upd").hidden) say("Ready to use offline.");
      navigator.storage?.persist?.().catch(() => {});
    } catch {
      say("Offline use is not available in this browser.");
    }
  })();

  const hot = window.claude?.hot;
  /* pop-up messages go away by themselves */
  let noteT;
  new MutationObserver(() => {
    clearTimeout(noteT);
    if ($("note").textContent) noteT = setTimeout(() => ($("note").textContent = ""), 6000);
  }).observe($("note"), { childList: true });

  /* INSTALL. Android and desktop Chrome or Edge hand us their own install window ("beforeinstallprompt").
     iPhones have none, so they get a short guide. "rep-coach-install" = { n: times "Not now", t: when, w: trained once, g: the sign-in row was removed, p: the slide was shown once } */
  const INS = "rep-coach-install",
    UA = navigator.userAgent,
    ios = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1),
    android = /Android/.test(UA),
    /* a page opened inside another app, such as Instagram, can not be installed */
    inside = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|BytedanceWebview|Snapchat|Pinterest|LinkedInApp|; wv\)/.test(UA),
    asApp = () => navigator.standalone === true || ["standalone", "fullscreen", "minimal-ui"].some((m) => matchMedia(`(display-mode: ${m})`).matches),
    device = ios ? (/iPhone|iPod/.test(UA) ? "iPhone" : "iPad") : android ? "phone" : "computer";
  let ready = false,
    insAsk = null /* the browser's own install window, when it offers one */,
    insDone = false,
    ins = {};
  try {
    ins = JSON.parse(localStorage.getItem(INS)) || {};
  } catch {}
  const keepIns = () => {
      try {
        localStorage.setItem(INS, JSON.stringify(ins));
      } catch {}
    },
    notNow = () => {
      ins.n = (ins.n || 0) + 1;
      ins.t = Date.now();
      keepIns();
      drawIns();
    };
  function drawIns() {
    if (!ready) return;
    /* one whole workout done, today or on an earlier day */
    if (!ins.w && (finished() || log.some((w) => w.d !== day))) {
      ins.w = 1;
      keepIns();
    }
    drawCloud();
    const gone = insDone || asApp(),
      quiet = ins.n > 1 || (ins.n && Date.now() - ins.t < 14 * 864e5);
    $("insSet").hidden = OLD || gone;
    /* iPhones and in-app pages keep data apart from the installed app, so they are asked before there is much to lose */
    $("ins").hidden = OLD || gone || quiet || !!run || (isFirst() && !seenIt()) || !$("keep").hidden || $("tour").open || !(ios || inside || (insAsk && ins.w) || (st && !log.some((w) => w.d !== day)));
    peek();
  }
  const IC = {
      share: '<path d="M12 15V3M8 6.5L12 3l4 3.5M8 10H5.5v11h13V10H16" />',
      dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4" />',
      plus: '<rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8.5v7M8.5 12h7" />',
      ok: '<path d="M5 12.5l4.5 4.5L19 7.5" />',
      out: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />',
    },
    GUIDES = {
      inside: ["Open it in your browser first", ["dots", "Open this app's menu", "Often three dots in a corner."], ["out", ios ? "Tap <b>Open in Safari</b> or <b>Open in browser</b>" : "Tap <b>Open in Chrome</b> or <b>Open in browser</b>", "No such button? Copy the link and paste it there."], ["plus", "Install Gymrep from there", "Go to Settings, then Install Gymrep."]],
      ios: ["Add it to your " + device, ["share", "Tap <b>Share</b>", "Can't see it? Tap the three dots first."], ["plus", "Tap <b>Add to Home Screen</b>", "Scroll down the list to find it."], ["ok", "Tap <b>Add</b>", "If you see Open as Web App, keep it on."]],
      android: ["Add it to your phone", ["dots", "Open the browser menu", "The three dots, or three lines."], ["plus", "Tap <b>Install app</b> or <b>Add to Home screen</b>", "Already installed? Look for Gymrep among your apps."]],
      mac: ["Add it to your Mac", ["share", "In Safari, tap <b>Share</b>"], ["plus", "Choose <b>Add to Dock</b>"]],
      desk: ["Install it on your computer", ["out", "Open Gymrep in <b>Chrome</b> or <b>Edge</b>"], ["plus", "Click the install button in the address bar", "Already installed? Look for Gymrep among your apps."]],
    };
  function insGuide() {
    const [t, ...l] = GUIDES[inside ? "inside" : ios ? "ios" : android ? "android" : /Macintosh/.test(UA) && !/Chrome|Firefox/.test(UA) ? "mac" : "desk"];
    $("insdT").textContent = t;
    $("insL").innerHTML = l.map(([i, a, b]) => `<li><i><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg></i><span>${a}${b ? `<small>${b}</small>` : ""}</span></li>`).join("");
    $("insW").hidden = !((ios || inside) && (log.length || Object.keys(own).length || body.m.length));
    $("insC").hidden = !inside;
    $("insM").textContent = "";
    $("insd").showModal();
  }
  async function install() {
    if (!insAsk) return insGuide();
    const ask = insAsk;
    insAsk = null; /* a browser allows each window only once */
    try {
      await ask.prompt();
      if ((await ask.userChoice).outcome === "accepted") insDone = true;
      else return notNow();
    } catch {
      insGuide();
    }
    drawIns();
  }
  addEventListener("beforeinstallprompt", (v) => {
    v.preventDefault();
    insAsk = v;
    insDone = false;
    drawIns();
  });
  addEventListener("appinstalled", () => {
    insDone = true;
    insAsk = null;
    drawIns();
    tell1("Gymrep is installed. Open it from your apps.");
  });
  $("insB").onclick = install;
  let fromCard = false;
  $("insGo").onclick = () => {
    fromCard = !insAsk;
    install();
  };
  /* The rows under the workout card: slide one to the left to remove it, or stop halfway and tap Remove. With a mouse there is also an X.
     Removed = it does not come back. Both stay in Settings */
  for (const el of document.querySelectorAll(".slip")) {
    const row = el.querySelector(".in"),
      OPEN = 96;
    let x0 = 0,
      y0 = 0,
      from = 0,
      at = 0,
      on = false,
      moved = false;
    const put = (x) => {
        at = x;
        row.style.transform = x ? `translateX(${x}px)` : "";
        el.classList.toggle("out", !!x);
      },
      drop1 = () => {
        const was = { ...ins };
        put(-el.offsetWidth);
        setTimeout(() => {
          if (el.id === "used") ins.g = 1;
          else [ins.n, ins.t] = [2, Date.now()];
          keepIns();
          drawIns();
          put(0);
          $("start").focus({ preventScroll: true });
          offerUndo("Removed. You can still find it in Settings.", () => {
            if (el.id === "used") ins.g = was.g;
            else [ins.n, ins.t] = [was.n, was.t];
            keepIns();
            drawIns();
          });
        }, 180);
      };
    row.onpointerdown = (v) => {
      if (!v.isPrimary || v.button) return;
      [x0, y0, from, on, moved] = [v.clientX, v.clientY, at, true, false];
      el.classList.remove("peek");
    };
    row.onpointermove = (v) => {
      if (!on) return;
      const dx = v.clientX - x0;
      if (!moved) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(v.clientY - y0)) return;
        moved = true;
        row.setPointerCapture(v.pointerId);
        el.classList.add("drag");
      }
      put(Math.min(0, from + dx));
    };
    row.onpointerup = row.onpointercancel = (v) => {
      if (!on) return;
      on = false;
      el.classList.remove("drag");
      if (!moved) return;
      setTimeout(() => (moved = false), 60);
      if (v.type === "pointerup" && at < -el.offsetWidth * 0.5) drop1();
      else put(at < -OPEN / 2 ? -OPEN : 0);
    };
    /* the browser must not make its own swipe of a slide: it would ignore the next tap, for example on Undo */
    row.addEventListener("touchmove", (v) => moved && v.cancelable && v.preventDefault(), { passive: false });
    /* the end of a slide is not a tap, and a tap on an open row closes it */
    row.addEventListener(
      "click",
      (v) => {
        if (!moved && !at) return;
        v.stopPropagation();
        v.preventDefault();
        if (!moved) put(0);
        moved = false;
      },
      true,
    );
    el.querySelector(".rm").onclick = el.querySelector(".rx").onclick = drop1;
    /* with a keyboard or a screen reader */
    el.querySelector(".rm").onfocus = () => !at && put(-OPEN);
    el.addEventListener("focusout", (v) => v.target.className === "rm" && at === -OPEN && !on && put(0));
  }
  /* once, on a touch screen: the first row moves a little, so people see that it can slide */
  function peek() {
    const el = [...document.querySelectorAll(".slip")].find((x) => x.offsetHeight);
    if (ins.p || !el || $("tour").open || (isFirst() && !seenIt()) || !matchMedia("(pointer: coarse)").matches) return;
    ins.p = 1;
    keepIns();
    el.classList.add("peek");
    el.onanimationend = () => el.classList.remove("peek");
  }
  $("insOk").onclick = () => $("insd").close();
  /* after reading the guide the card rests too */
  $("insd").addEventListener("close", () => {
    if (fromCard) notNow();
    fromCard = false;
  });
  $("insC").onclick = async () => {
    const link = location.href.split("#")[0];
    try {
      await navigator.clipboard.writeText(link);
      $("insM").textContent = "Link copied.";
    } catch {
      $("insM").textContent = "Copy this link: " + link;
    }
  };

  /* GOOGLE BACKUP (cloud.js does the work). Asked once after the first finished workout; "Not now" twice = never again */
  /* the first letters of the first and the last word, in any script */
  const initials = (name) => {
    const w = name.split(/\s+/).map((x) => x.match(/\p{L}\p{M}*/u)?.[0]).filter(Boolean);
    return [w[0], w.length > 1 && w.at(-1)].filter(Boolean).join("").toUpperCase();
  };
  /* THE OLD ADDRESS. A browser keeps data for each address apart, so the Google backup carries it over.
     Nothing on this device is deleted */
  const OLD = location.hostname === "gymrep.fahadpatwary.com",
    NEW = "gymrep.alekkho.com";
  function drawMoved() {
    $("movC").hidden = !OLD || !!run;
    if (!OLD) return;
    const c = GymCloud.st,
      s = GymCloud.state,
      /* a new visitor has nothing to take along */
      some = s !== "kill" && (!!c.uid || !isFirst() || Object.keys(own).length > 0 || body.m.length > 0),
      ok = !!c.uid && s === "ok",
      noBody = !!c.uid && !c.bo && body.m.length > 0;
    $("movP").textContent = !some
      ? ""
      : !c.uid
        ? "Sign in with Google here first to back up your training, then sign in on the new address."
        : ok
          ? `Your training is backed up. Open ${NEW} and sign in with the same Google account.`
          : s === "work"
            ? "Backing up…"
            : `Your last changes are not backed up yet.${s === "offline" ? " There is no internet." : ""} Back up first, then open ${NEW}.`;
    $("movN").textContent = !some
      ? ""
      : !c.uid
        ? "Songs do not move. Body measurements move only if you switch on their backup."
        : (noBody ? "Your body measurements are not in the backup. " : "") + "Songs do not move. " + (asApp() ? "Install the new app too, and keep this one until you see your training there." : "Everything here stays too.");
    $("movN").hidden = !some;
    $("movG").hidden = !some || !!c.uid;
    $("movB").hidden = !c.uid || ok || s === "work" || s === "offline";
    $("movB").textContent = s === "sign" ? "Sign in" : "Back up now";
    $("movA").hidden = some && !ok;
    $("movM").hidden = !noBody || !ok;
  }
  $("movB").onclick = () => $("gNow").click();
  $("movM").onclick = () => GymCloud.backUpBody(true);
  function drawCloud() {
    const c = GymCloud.st,
      s = GymCloud.state,
      web = /^https?:$/.test(location.protocol),
      quiet = c.n > 1 || (c.n && Date.now() - c.t < 14 * 864e5);
    drawMoved();
    if (page === "plan" && sub === "lib") planSafe();
    $("keep").hidden = OLD || !web || !!c.uid || inside || quiet || !!run || $("tour").open || !(finished() || log.some((w) => w.d !== day));
    $("gBox").hidden = !web;
    /* signed in: the person's own name is the heading of Profile */
    const name = (c.uid && c.name) || "";
    $("pName").textContent = name || "Your profile";
    $("pName").className = name.length > 16 ? "long" : "";
    $("pIni").innerHTML = esc(initials(name)) || '<svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="3.8" /><path d="M4.8 19.5c.9-3.6 3.6-5.3 7.2-5.3s6.3 1.7 7.2 5.3" /></svg>';
    $("pIn").hidden = !web || inside || !!c.uid;
    $("gOut").hidden = !!c.uid;
    $("gIn").hidden = !c.uid;
    $("used").hidden = OLD || !web || inside || !!c.uid || !isFirst() || !!ins.g;
    $("priv").textContent = c.uid ? "Your data is on this device and in your Google backup. Other people using Gymrep cannot see it." : "Everything you enter is saved on this device only.";
    $("gGone").hidden = !c.gone;
    if (!c.uid) return;
    $("gBod").setAttribute("aria-checked", !!c.bo);
    $("gBodS").textContent = c.bo ? "Included in the backup" : c.bh ? "Off. Changes made here are not backed up" : "Only on this device";
    $("gBodW").hidden = s === "kill";
    $("gMail").textContent = c.mail || "Google account";
    const at = c.at && new Date(c.at),
      when = at && (dayKey(at) === dayKey() ? "today, " : dateText(c.at, { day: "numeric", month: "short" }) + ", ") + at.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", hour12: false });
    const wait1 = /^(soon|offline)$/.test(s) ? GymCloud.unsaved() : [],
      waits = `${c.at ? `Last backup: ${when}.` : "Not backed up yet."}${wait1.length ? ` Waiting: ${wait1.length > 1 ? wait1.slice(0, -1).join(", ") + " and " + wait1.at(-1) : wait1[0]}.` : ""}`;
    $("gSay").textContent = { work: "Backing up…", ok: "Backed up " + when, soon: waits, offline: waits + " There is no internet.", later: "Not backed up yet. It will try again.", no: "The backup did not work. It will try again.", sign: "The backup has stopped. Sign in again to go on.", kill: "Your backup is deleted. One step is left: your account entry at Google Firebase." }[s];
    $("gSay").classList.toggle("bad", /^(later|no|sign|kill)$/.test(s));
    $("gNow").textContent = { sign: "Sign in", kill: "Finish deleting" }[s] || "Back up now";
    $("gNow").disabled = s === "work";
    $("gDel").hidden = s === "kill";
  }
  const gSign = () => {
    if (run) return tell1("Finish or stop the set or rest first.");
    if (inside) return insGuide();
    GymCloud.signIn(ios && asApp());
  };
  for (const b of document.querySelectorAll(".gbtn")) b.onclick = gSign;
  $("firstG").onclick = $("pIn").onclick = gSign;
  $("keepNo").onclick = () => {
    GymCloud.keep({ n: (GymCloud.st.n || 0) + 1, t: Date.now() });
    drawIns();
    $("start").focus({ preventScroll: true });
  };
  $("gNow").onclick = () => (GymCloud.state === "sign" ? gSign() : GymCloud.state === "kill" ? GymCloud.wipe(ios && asApp()) : GymCloud.now());
  $("gBod").onclick = () => GymCloud.backUpBody(!GymCloud.st.bo);
  /* one question with three answers: "a", "b" or "" (cancel). d = { t, p, a, b, x, red }, texts are ready for the page */
  const words = (l) => esc(l.length > 1 ? l.slice(0, -1).join(", ") + " and " + l.at(-1) : l[0]),
    ask3 = (d) =>
      new Promise((ok) => {
        $("cwT").textContent = d.t;
        $("cwP").innerHTML = d.p;
        for (const [id, v] of [["cwA", "a"], ["cwB", "b"], ["cwX", ""]]) {
          const [t, s] = v ? d[v] : [];
          $(id).innerHTML = v ? `<b>${t}</b><span>${s}</span>` : d.x || "Cancel";
          $(id).onclick = () => {
            ok(v);
            $("cw").close();
          };
        }
        $("cwB").className = d.red ? "line bad1" : "line";
        /* the event of an earlier question can arrive when the next one is open already */
        $("cw").onclose = () => $("cw").open || ok("");
        $("cw").showModal();
        $("cwT").focus();
      });
  /* works without internet too. Whatever is in no backup is named before it can go */
  $("gBye").onclick = async () => {
    $("gBye").disabled = true;
    await GymCloud.lastTry();
    $("gBye").disabled = false;
    if (!GymCloud.st.uid) return;
    const dev = "this " + device,
      stays = ["Keep data on " + dev, "Sign in later to go on with the backup"];
    for (;;) {
      const now = GymCloud.unsaved(),
        how = await ask3({
          t: "Sign out?",
          p: (now.length ? `<b class="bad">Not backed up yet: ${words(now)}.</b> ${navigator.onLine ? "" : "There is no internet. "}` : "") + (GymCloud.state === "kill" ? "Your backup is deleted, but your account entry is not yet." : "Your Google backup stays."),
          a: stays,
          b: ["Remove data from " + dev, "Your plan, history and measurements. Songs and settings stay"],
        });
      if (!how) return GymCloud.stay();
      if (how === "a") return GymCloud.signOut();
      if (run) return GymCloud.stay(), tell1("Finish or stop the set or rest first.");
      const lost = GymCloud.unsaved(true),
        sure = lost.length
          ? await ask3({ t: "Not everything is saved", p: `Not in any backup: <b>${words(lost)}</b>. If you remove it, this is deleted for good.`, a: stays, b: ["Delete and sign out", "This cannot be undone"], x: "Go back", red: true })
          : "b";
      if (sure) return GymCloud.signOut(sure === "b");
    }
  };
  $("gDel").onclick = () => confirm("Delete your Google backup and your Gymrep account entry? Everything stays on this device. Google may ask you to sign in once more.") && GymCloud.wipe(ios && asApp());
  const planSay = (p) => {
    const n = Math.min(7, Math.max(1, +p.nd || 3)),
      l = Object.entries(p.own || {}).filter(([, e]) => !e.gone).length;
    return `${count1(n, "workout")}${p.wd ? `, ${count1(+p.wd, "day")} a week` : ""}${l ? `, ${count1(l, "exercise")} changed or added` : p.st ? `, the ${{ short: "Short", full: "Full", own: "empty" }[p.st]} plan` : ""}`;
  };
  GymCloud.start({
    /* new data waits for the end of the set, and until a window or a form with changes is closed */
    finished,
    /* how long until 30 minutes have passed since the last set of a workout that is not finished */
    rest: () => (todays() && !finished() ? Math.max(0, lastAt + 30 * 60e3 - Date.now()) : 0),
    busy: () => !!run || dirty || !!document.querySelector("dialog[open]"),
    say: tell1,
    changed: () => ready && drawIns(),
    connecting: (on) => {
      for (const b of document.querySelectorAll(".gbtn")) {
        b.disabled = on;
        b.lastElementChild.textContent = on ? "Connecting…" : "Continue with Google";
      }
      $("gDel").disabled = on;
      $("firstG").disabled = $("pIn").disabled = on;
    },
    /* another account on this device: "add", "without" or nothing (cancel) */
    other: async ({ mail, was, lost, saved }) => {
      const add = ["Add it to the new account", "Your workouts from both are joined"];
      for (;;) {
        const how = await ask3({
          t: "Add this device's data?",
          p: `This device has data from <b>${esc(was)}</b>. You are signing in as <b>${esc(mail)}</b>.`,
          a: add,
          b: ["Continue without it", "Removes it from this device." + (saved ? " The backup in the old account stays" : "")],
        });
        if (how !== "b") return how && "add";
        const sure = lost.length ? await ask3({ t: "Not everything is saved", p: `Not in any backup: <b>${words(lost)}</b>. If you continue without it, this is deleted for good.`, a: add, b: ["Delete and continue", "This cannot be undone"], x: "Go back", red: true }) : "b";
        if (sure) return sure === "a" ? "add" : "without";
      }
    },
    /* the same account, but its backup was deleted on another device. true = make a new one */
    askNew: async (mail) => (await ask3({ t: "Start a new backup?", p: `The backup of <b>${esc(mail)}</b> was deleted on another device.`, a: ["Start a new backup", "Saves this device's plan and history again"], b: ["Do not back up", "Everything stays only on this device"] })) === "a",
    /* two different plans: the person decides. true = the one from the backup */
    planName: (p) => nameOfP(p, true),
    askPlan: (mine, there, at) =>
      new Promise((ok) => {
        $("cpMine").textContent = planSay(mine);
        $("cpSaved").textContent = `${planSay(there)}. Saved ${dateText(at, { day: "numeric", month: "short", year: "numeric" })}`;
        for (const [id, v] of [["cpA", false], ["cpB", true]])
          $(id).onclick = () => {
            $("cp").close();
            ok(v);
          };
        $("cp").oncancel = (v) => v.preventDefault();
        /* a browser may close it anyway: this phone's plan stays */
        $("cp").onclose = () => ok(false);
        $("cp").showModal();
      }),
    /* the page loads again behind the soft cover (index.html) */
    cover: (text) => softCover(text),
    uncover: () => softCover.off(),
    reload: (text, fresh) => {
      if (fresh) history.replaceState(null, "", "#today");
      /* the data is saved already: an animation must never be in its way */
      try {
        softCover.load(text);
      } catch {
        location.reload();
      }
    },
  });

  /* The tour: 4 short steps on the real Today page. Shown once by itself on the first visit, and again from Settings. */
  const isNew = () => !run && !all().some((x) => done[x.id]),
    STEPS = [
      { at: () => document.querySelector('nav a[href="#plan"]'), t: () => "Make it yours", p: () => "Change your workouts and exercises here." },
      { at: () => [...document.querySelectorAll("#card .ask, #list .ask, #list .ckh")].find((b) => b.offsetHeight), t: () => "Not sure how?", p: () => (mode === "list" ? "Tap a name to see the move." : "Tap ? to see the move.") },
      {
        at: () => $("how2"),
        t: () => (mode === "ear" ? "A voice leads you" : "Your way to count"),
        p: () => (mode === "ear" ? "Want to watch the screen or only tick a list? Change it here." : "Voice, screen or checklist. Change it here."),
      },
      { at: () => document.querySelector("#list .ckb"), t: () => "Tick what is done", p: () => "The box is the whole exercise. A circle is one set." },
      { at: () => $("start"), t: () => "Ready?", p: () => (isNew() ? "Tap Start workout to begin your first exercise." : "This button always takes you to what comes next.") },
    ],
    seenIt = () => {
      try {
        return localStorage.getItem(GUIDE);
      } catch {}
    };
  let steps = [],
    stepN = 0,
    toured = false;
  function placeTour() {
    if (!$("tour").open) return;
    const r = steps[stepN].at().getBoundingClientRect(),
      c = getComputedStyle($("tour")),
      pad = (s) => parseFloat(c["padding" + s]),
      W = $("tour").clientWidth,
      H = $("tour").clientHeight,
      b = $("tourBub"),
      w = b.offsetWidth,
      h = b.offsetHeight,
      gap = 16,
      /* the hole, a little bigger than the real part but never off the screen */
      x1 = Math.max(3, r.left - 5),
      y1 = Math.max(3, r.top - 5),
      x2 = Math.min(W - 3, r.right + 5),
      y2 = Math.min(H - 3, r.bottom + 5),
      room = { below: H - pad("Bottom") - y2 - gap - h, above: y1 - gap - h - pad("Top"), right: W - pad("Right") - x2 - gap - w, left: x1 - gap - w - pad("Left") },
      order = r.right < W / 3 ? ["right", "below", "above", "left"] : ["below", "above", "right", "left"],
      side = order.find((s) => room[s] >= 0) || order.reduce((a, s) => (room[s] > room[a] ? s : a)),
      fit = (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
      flat = side === "below" || side === "above",
      left = fit(flat ? (x1 + x2 - w) / 2 : side === "right" ? x2 + gap : x1 - gap - w, pad("Left"), W - pad("Right") - w),
      top = fit(flat ? (side === "below" ? y2 + gap : y1 - gap - h) : (y1 + y2 - h) / 2, pad("Top"), H - pad("Bottom") - h),
      put = (id, o) => {
        for (const k in o) $(id).style[k] = o[k] + "px";
      };
    put("tourS", { left: x1, top: y1, width: x2 - x1, height: y2 - y1 });
    put("tourBub", { left, top });
    put("tourA", {
      left: flat ? fit((x1 + x2) / 2 - left, 24, w - 24) : side === "right" ? 0 : w,
      top: flat ? (side === "below" ? 0 : h) : fit((y1 + y2) / 2 - top, 24, h - 24),
    });
  }
  function tourStep(n) {
    const s = steps[(stepN = n)],
      last = n === steps.length - 1;
    $("tourT").textContent = s.t();
    $("tourP").textContent = s.p();
    $("tourDots").setAttribute("aria-label", `Step ${n + 1} of ${steps.length}`);
    [...$("tourDots").children].forEach((d, i) => {
      d.hidden = i >= steps.length;
      d.className = i === n ? "at" : "";
    });
    $("tourB").hidden = !n;
    $("tourX").hidden = last;
    $("tourN").textContent = last ? "Done" : "Next";
    if (!$("tour").contains(document.activeElement) || document.activeElement.hidden) $("tourT").focus();
    showStep();
  }
  function showStep() {
    if (!$("tour").open) return;
    const a = steps[stepN].at();
    /* on a low screen the part goes to the top, so the bubble has room below it */
    if (!a.closest("nav")) a.scrollIntoView({ block: innerHeight < 620 ? "start" : "center" });
    placeTour();
  }
  function openTour() {
    if ($("tour").open || document.querySelector("dialog[open]")) return;
    toured = true;
    steps = STEPS.filter((s) => s.at()?.offsetHeight);
    $("tour").classList.remove("move");
    $("ins").hidden = true;
    $("tour").showModal();
    tourStep(0);
    requestAnimationFrame(() => $("tour").classList.add("move"));
  }
  const firstTour = () => page === "today" && !toured && isFirst() && !seenIt() && openTour();
  $("how").onclick = () => {
    addEventListener("hashchange", openTour, { once: true });
    pos.today = 0;
    go("today");
  };
  $("tourN").onclick = () => (stepN < steps.length - 1 ? tourStep(stepN + 1) : $("tour").close());
  $("tourB").onclick = () => tourStep(stepN - 1);
  $("tourX").onclick = () => $("tour").close();
  /* the bright part can be tapped too: it goes on, and Start really starts */
  $("tour").onclick = (v) => {
    const r = $("tourS").getBoundingClientRect();
    if (v.target.closest("#tourBub") || v.clientX < r.left || v.clientX > r.right || v.clientY < r.top || v.clientY > r.bottom) return;
    const real = steps[stepN].at();
    $("tourN").onclick();
    if (real === $("start")) real.click();
  };
  $("tour").addEventListener("close", () => {
    /* Chrome can keep a closed tour over the page until its class changes */
    $("tour").classList.remove("move");
    teachColours(true);
    drawNew();
    drawIns();
    if (page === "today") $("start").focus({ preventScroll: true });
  });
  addEventListener("resize", showStep);
  addEventListener("scroll", placeTour, { passive: true });
  document.fonts?.ready.then(placeTour);
  addEventListener("hashchange", firstTour);

  const boot = () => {
    if (stAsk) save(); /* so the next visit does not look like someone from before */
    openRun();
    list();
    draw();
    route();
    ready = true;
    drawIns();
    const came = GymCloud.back();
    /* the loading screen is written in index.html. The message comes when the page can be seen */
    bootEnd(() => {
      welcome(came);
      firstTour();
    });
  };
  const welcome = (came) => {
    if (came === "bye") tell1("Signed out. Your data was removed from this device.");
    else if (came === "join") tell1("Updated with the changes from your other device.");
    else if (came === "new") tell1("You are signed in. Your first plan is ready.");
    else if (came !== null) tell1(+came ? `Welcome back! ${count1(+came, "workout")} and your plan are here.` : "Welcome back! Your plan is here.");
  };
  cssReady(() => (hot?.ready ? hot.ready(boot) : boot(hot?.data)));
}
