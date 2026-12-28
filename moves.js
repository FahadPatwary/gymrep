/* Moving examples: how each exercise is done.
   A jointed figure moves between two poses, A and B (or round a loop), on a 200 by 165 grid with the floor at y 155.
   Angles are directions: 0 down, 90 forward (outward in the front view), 180 up, 270 or -90 back.
   Pose: h hip, t torso direction, n head direction, a [upper arm, forearm], l [thigh, shin], H hand and F foot (joints are worked out),
   2 = the far side (H2, l2 ...), L = the left side in the front view, as / ls limb lengths seen at an angle (as "straight": the arm points at H), w wrist, c bent back,
   u raised shoulders, q moving equipment, o moving circles, hh hands at the head. ed / kd say which way elbows and knees point.
   Every example has three short steps: get ready, the first half, the second half. */
const GymMoves = (() => {
  const RAD = Math.PI / 180,
    dir = (a) => [Math.sin(a * RAD), Math.cos(a * RAD)],
    go = (p, a, n) => [p[0] + n * Math.sin(a * RAD), p[1] + n * Math.cos(a * RAD)],
    mix = (a, b, f) => (typeof a === "number" ? a + (b - a) * f : Array.isArray(a) ? a.map((x, i) => mix(x, b[i], f)) : a),
    lerp = (A, B, f) => Object.fromEntries(Object.keys(A).map((k) => [k, k in B ? mix(A[k], B[k], f) : A[k]])),
    TORSO = 40, ARM = 21, LEG = 28;
  /* a limb of two parts from r to T, bending towards d */
  function bend(r, T, l1, l2, d) {
    let x = T[0] - r[0], y = T[1] - r[1], D = Math.hypot(x, y) || 0.01;
    const far = Math.max(0, D - l1 - l2, Math.abs(l1 - l2) - D),
      M = Math.min(l1 + l2 - 0.01, Math.max(Math.abs(l1 - l2) + 0.01, D));
    x /= D; y /= D;
    const a = (l1 * l1 - l2 * l2 + M * M) / (2 * M), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)),
      s = -y * d[0] + x * d[1] >= 0 ? 1 : -1;
    return { m: [r[0] + a * x - s * h * y, r[1] + a * y + s * h * x], e: [r[0] + M * x, r[1] + M * y], far };
  }
  const limb = (r, ang, T, n, sc, d) => {
    const [a, b] = Array.isArray(sc) ? sc : [1, 1];
    if (T && sc === "straight") return { m: [(r[0] + T[0]) / 2 + 2, (r[1] + T[1]) / 2 + 4], e: T, far: 0 };
    if (T) return bend(r, T, n * a, n * b, d);
    const m = go(r, ang[0], n * a);
    return { m, e: go(m, ang[1], n * b), far: 0 };
  };
  /* all joints of a pose */
  function joints(p, front) {
    const hip = p.h, tl = p.tl ?? TORSO, sc = go(hip, p.t, tl), J = { hip, sc, far: 0 };
    J.head = go(sc, p.n ?? p.t, p.hl ?? 14);
    const arm = (r, s, m) => {
        const T = p["H" + s] || (p["a" + s] ? null : p.hh ? [J.head[0], J.head[1] + 3] : s && !front ? p.H : p.H),
          ang = p["a" + s] || p.a, d = p["ed" + s] || p.ed || (front ? [1, 0.6] : [-1, 0]);
        return m ? flip(limb(flipP(r), ang, p["H" + s] ? flipP(T) : T, ARM, p.asL || p.as, d)) : limb(r, ang, T, ARM, p.as, d);
      },
      leg = (r, s, m) => {
        const T = p["F" + s] || (p["l" + s] ? null : p.F), ang = p["l" + s] || p.l, d = p["kd" + s] || p.kd || (front ? [1, 0] : [1, 0]);
        return m ? flip(limb(flipP(r), ang, p["F" + s] ? flipP(T) : T, LEG, p.ls, d)) : limb(r, ang, T, LEG, p.ls, d);
      };
    if (front) {
      const w = p.sw ?? 14, k = [Math.cos((p.t - 180) * RAD), -Math.sin((p.t - 180) * RAD)], up = p.u || 0;
      J.sR = [sc[0] + w * k[0], sc[1] + w * k[1] - up]; J.sL = [sc[0] - w * k[0], sc[1] - w * k[1] - up];
      J.hR = [hip[0] + 7, hip[1]]; J.hL = [hip[0] - 7, hip[1]];
      J.arm = arm(J.sR, ""); J.armL = arm(J.sL, "L", 1); J.leg = leg(J.hR, ""); J.legL = leg(J.hL, "L", 1);
    } else {
      J.sR = sc; J.hR = hip;
      J.arm = arm(sc, ""); J.leg = leg(hip, "");
      if (p.a2 || p.H2) J.arm2 = arm(sc, "2");
      if (p.l2 || p.F2) J.leg2 = leg(hip, "2");
    }
    J.far = Math.max(...["arm", "arm2", "armL", "leg", "leg2", "legL"].map((k) => J[k]?.far || 0));
    return J;
  }
  const flipP = (p) => p && [200 - p[0], p[1]], flip = (l) => ({ m: flipP(l.m), e: flipP(l.e), far: l.far });

  /* ---------- drawing ---------- */
  const n1 = (v) => Math.round(v * 10) / 10,
    pl = (a, c = "") => `<polyline${c && ` class="${c}"`} points="${a.map((p) => n1(p[0]) + "," + n1(p[1])).join(" ")}"/>`,
    ci = (p, r, c = "") => `<circle${c && ` class="${c}"`} cx="${n1(p[0])}" cy="${n1(p[1])}" r="${r}"/>`,
    pairs = (a) => a.reduce((o, v, i) => (i % 2 ? o[o.length - 1].push(v) : o.push([v]), o), []);
  /* a dumbbell through point p in direction a */
  const bell = (p, a, n = 7) => {
    const s = go(p, a, n), e = go(p, a, -n), c = (q) => pl([go(q, a + 90, 4), go(q, a - 90, 4)], "blk");
    return pl([s, e], "rod") + c(s) + c(e);
  };
  function paint(mv, p, plain) {
    const F = mv.v === "f", J = joints(p, F), M = (!plain && mv.m) || [], on = (k) => M.includes(k);
    let s = "", held = "", back = "";
    const bk1 = dir(p.t - 90),
      hand = p.w === undefined ? J.arm.e : go(J.arm.e, p.w, 8), handL = J.armL?.e;
    for (const d of (mv.s || "").split("|")) if (d) back += `<polyline points="${d}"/>`;
    for (const x of p.q || []) { back += pl(pairs(x)); if (F) back += pl(pairs(x).map(flipP)); }
    for (const x of p.o || []) back += ci(x, n1(x[2]));
    if (!mv.nf) back += '<path class="floor" d="M8 157H192"/>';
    for (const k of mv.p || []) {
      const [w, x] = k.split(":"), at = x && x.split(",").map(Number), hands = F ? [hand, handL] : [hand];
      if (w === "plate") held += ci(hand, at?.[0] || 11, "blk2") + ci(hand, 2.5, "hub");
      else if (w === "db") held += F ? hands.map((q) => bell(q, 90)).join("") : ci(hand, 6, "blk2") + ci(hand, 2, "hub");
      else if (w === "dbh") held += bell(hand, at ? at[0] : (p.a?.[1] ?? 0) + 90);
      else if (w === "grip") held += hands.map((q) => ci(q, 4, "blk2")).join("");
      else if (w === "db1") held += bell(hand, 90);
      else if (w === "grip1") held += ci(hand, 4, "blk2");
      else if (w === "cable1") back += pl([hand, at], "wire");
      else if (w === "cross") hands.forEach((q, i) => (back += pl([q, i ? at : flipP(at)], "wire")));
      else if (w === "leg") back += pl([J.leg.e, at], "wire");
      else if (w === "disc") held += hands.map((q) => ci([q[0], q[1] + 8], 10, "blk2") + ci([q[0], q[1] + 8], 2.5, "hub")).join("");
      else if (w === "hang") held += bell([(hand[0] + handL[0]) / 2, hand[1] + 9], 0, 8);
      else if (w === "floorbar") held += pl([go(handL, 270, 46), go(hand, 90, 46)], "rod") + [[handL, 270], [hand, 90]].map(([q, a]) => [35, 41].map((n) => pl([go(go(q, a, n), 0, 18), go(go(q, a, n), 180, 18)], "blk")).join("")).join("");
      else if (w === "wave") back += pl(Array.from({ length: 25 }, (_, i) => { const x = i / 24; return [mix(hand[0], 190, x), mix(hand[1], 152, Math.min(1, x * 1.25)) + 9 * Math.sin(TAU * (x * 2.5 - p.v)) * Math.sin(Math.PI * x)]; }));
      else if (w === "bar") held += pl([go(handL, 270, at?.[0] ?? 18), go(hand, 90, at?.[0] ?? 18)], "rod") + (at ? "" : [[handL, 270], [hand, 90]].map(([q, a]) => [14, 19].map((n, i) => pl([go(go(q, a, n), 0, 10 - i * 3), go(go(q, a, n), 180, 10 - i * 3)], "blk")).join("")).join(""));
      else if (w === "band") held += pl([handL, hand], "rod");
      else if (w === "cable") hands.forEach((q, i) => (back += pl([q, i ? flipP(at) : at], "wire")));
      else if (w === "mid") back += pl([[(hand[0] + handL[0]) / 2, (hand[1] + handL[1]) / 2], at], "wire");
      else if (w === "wheel") held += ci(hand, 8, "ring") + ci(hand, 2.5, "hub");
      else if (w === "ball") held += ci([(hand[0] + (handL || hand)[0]) / 2, hand[1]], 8, "blk2");
      else if (w === "gob") held += bell(go(hand, 90, 2), 0, 6);
      else if (w === "back") held += ci([J.sc[0] - 5 * bk1[0], J.sc[1] - 5 * bk1[1]], 11, "blk2") + ci([J.sc[0] - 5 * bk1[0], J.sc[1] - 5 * bk1[1]], 2.5, "hub");
      else if (w === "frontbar") held += ci([J.sc[0] + 9, J.sc[1] - 3], 11, "blk2") + ci([J.sc[0] + 9, J.sc[1] - 3], 2.5, "hub");
      else if (w === "hipbar") held += ci([J.hip[0] + 2, J.hip[1] - 9], 11, "blk2") + ci([J.hip[0] + 2, J.hip[1] - 9], 2.5, "hub");
      else if (w === "shin") held += ci(go(J.leg.e, at[0] + 0, 7), 5, "blk2");
      else if (w === "knee") held += ci([J.leg.m[0] - 5, J.leg.m[1] - 8], 5, "blk2");
      else if (w === "thigh") [J.leg.m, J.legL.m].forEach((q, i) => (held += pl([[q[0] + (i ? -at[0] : at[0]), q[1] - 7], [q[0] + (i ? -at[0] : at[0]), q[1] + 8]], "blk")));
      else if (w === "fore") [J.arm.m, J.armL.m].forEach((q) => (held += ci([q[0], q[1] + 5], 5, "blk2")));
      else if (w === "pads") held += pl([[J.sc[0] - 8, J.sc[1] - 7], [J.sc[0] + 10, J.sc[1] - 7]], "blk");
      else if (w === "rope") back += `<path class="wire" d="M${n1(handL[0])} ${n1(handL[1])}Q100 ${n1(2 * p.r - hand[1])} ${n1(hand[0])} ${n1(hand[1])}"/>`;
    }
    const foot = (L, a, c = "") => pl([L.e, go(L.e, a, 10)], c + " ft"),
      ft = p.ft ?? 78, legOf = (r, L, a, c) => pl([r, L.m, L.e], c) + foot(L, a, c),
      hot = (a, c = "") => pl(a, "hot " + c), part = (a, b, x, y) => [mix(a, b, x), mix(a, b, y)];
    if (F) {
      const legs = ["leg", "legL"].map((k, i) => { const r = i ? J.hL : J.hR, L = J[k]; return pl([r, L.m, L.e]) + pl([L.e, [L.e[0] + (i ? -5 : 5), L.e[1] + 3]], "ft") + (on("th") ? hot(part(r, L.m, 0.15, 0.85)) : "") + (on("sh") ? hot(part(L.m, L.e, 0.15, 0.8)) : ""); }).join(""),
        body = `<polygon points="${[J.sL, J.sR, J.hR, J.hL].map((q) => n1(q[0]) + "," + n1(q[1])).join(" ")}"/>` +
          (on("ch") ? hot([mix(J.sL, J.hL, 0.2), mix(J.sR, J.hR, 0.2)], "fat") : "") + (on("ab") ? hot([mix(J.sc, J.hip, 0.45), mix(J.sc, J.hip, 0.9)], "fat") : "") +
          (on("bk") ? hot([mix(J.sL, J.hL, 0.25), mix(J.sL, J.hL, 0.7)]) + hot([mix(J.sR, J.hR, 0.25), mix(J.sR, J.hR, 0.7)]) : "") + (on("ne") ? hot([J.sL, mix(J.sc, J.head, 0.35), J.sR]) : ""),
        arms = ["arm", "armL"].map((k, i) => { const r = i ? J.sL : J.sR, L = J[k]; return pl([r, L.m, L.e], "cut") + pl([r, L.m, L.e]) + (on("ua") ? hot(part(r, L.m, 0.15, 0.9)) : "") + (on("fa") ? hot(part(L.m, L.e, 0.1, 0.85)) : "") + (on("de") ? ci(r, 4.5, "hotc") : ""); }).join("");
      s = legs + body + ci(J.head, 9, "hd") + arms;
    } else {
      const f = dir(p.t - 90).map((v) => v * (p.fl ? -1 : 1)), off = (q, d) => [q[0] + f[0] * d, q[1] + f[1] * d], b = p.c || 0,
        mid = off(mix(J.sc, J.hip, 0.5), -b * 2),
        curve = (d, x, y, c) => { const P = Array.from({ length: 7 }, (_, i) => { const u = x + ((y - x) * i) / 6; return off([0, 1].map((k) => (1 - u) * (1 - u) * J.sc[k] + 2 * u * (1 - u) * mid[k] + u * u * J.hip[k]), d); }); return pl(P, c); };
      s = `<g class="far">${J.leg2 ? legOf(J.hip, J.leg2, p.ft2 ?? ft) : ""}${J.arm2 ? pl([J.sc, J.arm2.m, J.arm2.e]) : ""}</g>` +
        curve(0, 0, 1, "tor") + (on("ch") ? curve(3.2, 0.08, 0.45, "hot") : "") + (on("ab") ? curve(3.2, 0.45, 0.95, "hot") : "") + (on("bk") ? curve(-3.2, 0.05, 0.75, "hot") : "") + (on("lb") ? curve(-3.2, 0.5, 1, "hot") : "") +
        legOf(J.hip, J.leg, ft) + (on("th") ? hot(part(J.hip, J.leg.m, 0.1, 0.9)) : "") + (on("sh") ? hot(part(J.leg.m, J.leg.e, 0.1, 0.75)) : "") + (on("gl") ? ci(off(J.hip, -3), 5, "hotc") : "") +
        ci(J.head, 9, "hd") + ["cut", "arm"].map((c) => pl([J.sc, J.arm.m, J.arm.e].concat(p.w === undefined ? [] : [hand]), c)).join("") + (on("ua") ? hot(part(J.sc, J.arm.m, 0.15, 0.95)) : "") + (on("fa") ? hot(part(J.arm.m, J.arm.e, 0.05, 0.9)) : "") + (on("de") ? ci(J.sc, 4.5, "hotc") : "");
    }
    return { svg: `<g class="eq">${back}</g><g class="man">${s}</g><g class="held">${held}</g>`, J };
  }

  /* ---------- the exercises ---------- */
  const X = {},
    /* add(names, view, A, changes for B or a loop, more) */
    add = (names, v, A, B, more) => {
      const mv = typeof A === "function" ? { v, loop: A, sec: B, ...more } : { v, A, B: { ...A, ...B }, k: "u", ...more };
      const [t, m] = mv.t.split("//"); mv.steps = t.split("|").map((x) => x.trim()); mv.feel = (m || "").trim();
      for (const n of names.split("|")) X[n] = mv;
    },
    TAU = Math.PI * 2, C = (u) => Math.cos(TAU * u), Z = (u) => Math.sin(TAU * u),
    swing = (A, B) => { const E = { ...A, ...B }; return (u) => lerp(A, E, (1 - C(u)) / 2); },
    stand = { h: [95, 94.6], t: 180, F: [97, 150], F2: [91, 150] },
    sit = { h: [80, 122], t: 180, F: [108, 150], F2: [105, 150] },
    CHAIR = "64,130 100,130|82,130 82,155|68,130 66,84",
    STOOL = "62,130 100,130|82,130 82,155",
    frontUp = { h: [100, 94.6], t: 180, F: [110, 150.3] },
    frontSit = { h: [100, 122], t: 180, F: [114, 151], ls: [0.4, 1] },
    SEATF = "82,130 118,130|100,130 100,155",
    four = { h: [68, 122], t: 110, H: [106, 150], l: [0, -90], l2: [0, -90], ft: -90, n: 105, ed: [-1, 0] };

  /* walking and running */
  const pace = (u, amp, stance, lift) => { const v = ((u % 1) + 1) % 1; if (v < stance) return [amp - (2 * amp * v) / stance, 0]; const w = (v - stance) / (1 - stance); return [-amp * Math.cos(Math.PI * w), lift * Math.sin(Math.PI * w)]; },
    steps = (u, x, y, amp, stance, lift, more) => { const a = pace(u, amp, stance, lift), b = pace(u + 0.5, amp, stance, lift), c = C(u); return { h: [x, y - 1.5 * Math.abs(Z(u))], t: 176, F: [x + a[0], 150 - a[1]], F2: [x + b[0], 150 - b[1]], a: [-26 * c, -26 * c + 14], a2: [26 * c, 26 * c + 14], ...more?.(c) }; },
    run = (u) => steps(u, 95, 99, 20, 0.4, 24, (c) => ({ t: 170, a: [-38 * c - 4, -38 * c + 82], a2: [38 * c - 4, 38 * c + 82] }));
  add("Normal walking", "s", (u) => steps(u, 95, 98, 17, 0.6, 9), 1.3, { m: ["th"], t: "Stand tall and look ahead.|Step out and land on your heel.|Swing your arms and breathe easily.//Legs, heart" });
  add("Treadmill|Treadmill or farmer walk", "s", (u) => steps(u, 90, 98, 17, 0.6, 9, () => ({})), 1.2, { m: ["th"], s: "40,154 146,154|146,154 140,82 124,82", t: "Clip on the safety key. Start slowly.|Walk in the middle of the belt.|Let your arms swing. Do not lean on the rails.//Legs, heart" });
  add("Farmer walk", "s", (u) => steps(u, 95, 98, 14, 0.6, 7, () => ({ t: 180, a: [0, 0], a2: [0, 0] })), 1.2, { m: ["fa", "th"], p: ["dbh:90"], t: "Pick up two heavy weights with a flat back.|Stand tall, shoulders back.|Take short, quick steps. Do not let the weights swing.//Grip, shoulders, legs" });
  add("Light jog|Running", "s", run, 0.8, { m: ["th"], t: "Stand tall and lean forward a little.|Land softly under your body.|Keep your elbows bent and your shoulders loose.//Legs, heart" });
  add("High knees", "s", (u) => { const a = Math.max(0, Z(u)), b = Math.max(0, -Z(u)); return { h: [95, 96], t: 178, F: [98 + 12 * a, 150 - 34 * a], F2: [96 + 12 * b, 150 - 34 * b], a: [-30 * a + 25 * b, 70 - 30 * a + 25 * b], a2: [-30 * b + 25 * a, 70 - 30 * b + 25 * a] }; }, 0.8, { m: ["th", "ab"], t: "Stand tall, feet under your hips.|Lift one knee as high as your hip.|Switch quickly. Stay on the balls of your feet.//Legs, abs, heart" });
  add("Jumping jacks", "f", swing({ ...frontUp, F: [105, 150], a: [8, 6] }, { h: [100, 100], F: [124, 150], a: [162, 172] }), 1.1, { m: ["de", "th"], t: "Stand with your feet together and arms down.|Jump your feet wide and swing your arms up.|Jump back. Land softly with loose knees.//Whole body, heart" });
  add("Arm circles", "f", (u) => ({ ...frontUp, a: [90 + 15 * Z(u), 90 + 15 * Z(u)], as: [0.95 + 0.05 * C(u), 0.95 + 0.05 * C(u)] }), 1.4, { m: ["de"], t: "Hold your arms straight out to the sides.|Draw small circles with your hands.|Make them bigger, then change direction.//Shoulders" });
  add("Shoulder rolls", "f", (u) => ({ ...frontUp, u: 5 + 6 * Z(u), sw: 14 + 2 * C(u), a: [10, 6] }), 1.8, { m: ["ne"], t: "Stand tall with loose arms.|Lift your shoulders up towards your ears.|Roll them back and down in a slow circle.//Neck, shoulders" });
  add("Hip circles", "f", (u) => ({ ...frontUp, F: [114, 150], h: [100 + 9 * C(u), 97 + 2 * Z(u)], t: 180 + 13 * C(u), a: [38, -42] }), 2, { m: ["ab"], t: "Hands on your hips, feet wide.|Push your hips round in a big circle.|Keep your head still. Change direction halfway.//Hips, lower back" });
  add("Leg swings", "s", (u) => ({ ...stand, F: undefined, h: [95, 94], l: [36 * Z(u), 34 * Z(u) - 6], H2: [130, 72], a: [-15, 0] }), 1.6, { m: ["th"], s: "134,40 134,155", t: "Hold a wall or a post.|Swing one leg forward.|Swing it back. Keep your body still, then change legs.//Hips, thighs" });
  add("Cat-cow stretch", "s", swing({ ...four, c: 7, n: 45 }, { c: -6, n: 135 }), 3.4, { m: ["lb"], t: "Go on your hands and knees.|Round your back up and look at your belly.|Let your belly drop and look up. Move slowly.//Back" });
  add("Band pull-apart", "f", { ...frontUp, a: [90, 88], as: [0.14, 0.14] }, { a: [90, 90], as: [1, 1] }, { m: ["de", "bk"], p: ["band"], t: "Hold the band in front of your chest, arms straight.|Pull it apart until your arms are wide.|Come back slowly.//Back of the shoulders, upper back" });

  /* cardio machines */
  add("Cross trainer", "s", (u) => { const x = 16 * C(u), y = 7 * Z(u); return { h: [93, 90], t: 178, F: [94 + x, 135 + y], F2: [94 - x, 135 - y], H: [119 - x * 0.5, 74], H2: [119 + x * 0.5, 74], q: [[119 - x * 0.55, 66, 122, 112], [119 + x * 0.55, 66, 122, 112], [86 + x, 140 + y, 109 + x, 140 + y, 122, 128], [86 - x, 140 - y, 109 - x, 140 - y, 122, 128]] }; }, 1.6, { m: ["th"], s: "122,112 122,155|64,155 142,155", t: "Stand tall with your whole foot on each pedal.|Push one pedal down as you pull its handle back.|Keep a smooth, even speed.//Whole body, heart" });
  add("Cycling|Exercise bike", "s", (u) => { const x = 11 * Z(u), y = -11 * C(u); return { h: [78, 88], t: 148, F: [95 + x, 124 + y], F2: [95 - x, 124 - y], H: [130, 76], q: [[95 + x, 126 + y, 95 - x, 126 - y]], o: [[95, 126, 5]] }; }, 1.1, { m: ["th", "sh"], s: "66,95 88,95|78,95 82,152 126,152|124,74 134,74|130,74 124,130|66,155 140,155", p: [], t: "Set the seat so your knee stays a little bent at the bottom.|Push down with the front of your foot.|Keep your hips still and your shoulders loose.//Thighs, heart" });
  add("Rowing machine", "s", swing({ h: [96, 134], t: 158, F: [130, 130], H: [148, 112], kd: [0, -1], ed: [0, 1], ft: 130 }, { h: [77, 134], t: 200, H: [84, 110] }), 2.4, { m: ["bk", "th"], s: "34,146 172,146|40,146 40,155|166,146 166,155|128,142 140,122", p: ["cable:166,112", "grip"], t: "Strap in your feet. Sit tall, arms straight.|Push with your legs first, then pull to your ribs.|Go back in order: arms, body, then knees.//Back, legs, heart" });
  add("Stair climber", "s", (u) => { const y = 9 * Z(u); return { h: [92, 88], t: 172, F: [106, 133 + y], F2: [104, 133 - y], H: [121, 80], ed: [-1, 0.5], q: [[96, 138 + y, 120, 138 + y], [94, 138 - y, 118, 138 - y]] }; }, 1.5, { m: ["th", "gl"], s: "122,80 138,155|112,80 128,80|80,155 142,155", t: "Stand tall and hold the rails lightly.|Push the step down with your whole foot.|Change legs. Do not hang on the rails.//Thighs, glutes, heart" });
  add("Skipping rope", "f", (u) => { const j = 9 * Math.max(0, C(u)); return { ...frontUp, h: [100, 97 - j], F: [106, 151 - j], a: [28, 62], r: 87 + 70 * C(u) }; }, 0.75, { m: ["sh"], p: ["rope", "grip"], t: "Hold the handles beside your hips.|Turn the rope with your wrists, not your arms.|Jump low, on the front of your feet.//Calves, heart" });

  /* abs */
  add("Russian twist", "f", (u) => { const x = 23 * Z(u); return { h: [100, 138], t: 180 - x / 5, tl: 38, F: [113, 151], ls: [0.65, 0.9], kd: [0.4, -1], H: [102 + x, 122], HL: [98 + x, 122], ed: [1, 0.8] }; }, 2.4, { m: ["ab"], p: ["ball"], t: "Sit, lean back a little and bend your knees.|Turn your chest and take the weight to one side.|Turn to the other side. Move your body, not only your arms.//Sides of the abs" });
  add("Mountain climber", "s", (u) => { const a = (1 + C(u)) / 2, f = (s) => [38 + 50 * s, 145 - 2 * s]; return { h: [88, 122], t: 107, H: [128, 150], F: f(a), F2: f(1 - a), kd: [1, 0.2], ft: 25, n: 105 }; }, 1, { m: ["ab", "th"], t: "Start in a push-up position, arms straight.|Pull one knee towards your chest.|Switch legs quickly. Keep your hips low.//Abs, heart" });
  add("Kickback", "s", four, { l: [-98, -108] }, { m: ["gl", "th"], t: "Go on your hands and knees.|Kick one leg back and up until it is in line with your body.|Lower it slowly. Do not bend your lower back.//Glutes" });
  const lying = { h: [105, 148], t: -90, n: -92, ft: 170 };
  add("Leg raise", "s", { ...lying, a: [92, 92], l: [88, 88] }, { l: [168, 172] }, { m: ["ab"], t: "Lie on your back, legs straight, hands by your hips.|Lift both legs until they point up.|Lower slowly. Keep your lower back on the floor.//Lower abs" });
  add("Ball crunch", "s", { h: [112, 113], t: -94, n: -92, F: [140, 150], kd: [0.6, -1], hh: 1, ed: [0, -1], o: [[98, 135, 20]] }, { t: -128, n: -140 }, { m: ["ab"], t: "Lie with your lower back on the ball, feet wide on the floor.|Curl your chest up towards your hips.|Go back slowly until your abs stretch.//Abs" });
  const low = { h: [85, 133], t: 96, a: [0, 90], F: [31, 146], ft: 30, kd: [0, -1], n: 98 };
  add("Plank", "s", low, { h: [85, 131.5], t: 95 }, { k: "s", m: ["ab"], t: "Put your elbows under your shoulders.|Lift your hips so your body is one straight line.|Squeeze your abs and glutes. Keep breathing.//Abs, whole core" });
  add("Side plank", "s", { h: [90, 144], t: 112, a: [150, 170], a2: [0, 90], F: [36, 149], n: 114, ft: 60 }, { h: [90, 132], t: 96, n: 96, a: [180, 180] }, { k: "s", m: ["ab"], t: "Lie on your side, elbow under your shoulder.|Lift your hips until your body is straight.|Hold and breathe. Then change sides.//Sides of the abs" });
  const floorKnees = { ...lying, F: [133, 150], ft: 80, kd: [0, -1], hh: 1, ed: [0, -1] };
  add("Crunch", "s", floorKnees, { t: -114, n: -128 }, { m: ["ab"], t: "Lie on your back with your knees bent, hands by your head.|Lift your shoulders off the floor.|Lower slowly. Do not pull on your neck.//Upper abs" });
  add("Sit-up", "s", floorKnees, { t: -168, n: -172 }, { m: ["ab"], t: "Lie on your back with your knees bent.|Sit all the way up.|Go down slowly, one part of your back at a time.//Abs" });
  add("Bicycle crunch", "s", (u) => { const a = (1 + C(u)) / 2, f = (s) => [102 + 74 * s, 96 + 2 * s]; return { ...lying, t: -114, n: -126, hh: 1, ed: [0, -1], l: f(a), l2: f(1 - a), ft: 140 }; }, 1.8, { m: ["ab"], t: "Lie down, hands by your head, shoulders up.|Bring one knee in and turn the opposite elbow to it.|Switch sides slowly, like pedalling.//Abs, sides" });
  add("Hanging leg raise", "s", { h: [97, 97], t: 178, H: [100, 17], l: [0, -28], ed: [1, 0], ft: 40 }, { h: [93, 97], t: 169, l: [92, 88], ft: 170 }, { nf: 1, m: ["ab"], p: ["grip"], s: "100,17 100,2", t: "Hang from the bar with straight arms.|Lift your legs until they are level with your hips.|Lower slowly. Do not swing.//Lower abs" });
  add("Cable crunch", "s", { h: [82, 122], t: 168, n: 165, l: [0, -90], ft: -90, hh: 1, ed: [1, 0.4], c: 0 }, { t: 122, n: 80, c: 5 }, { m: ["ab"], s: "130,8 145,8 145,155", p: ["cable:130,10"], t: "Kneel and hold the rope beside your head.|Curl down, bringing your elbows to your thighs.|Come up slowly. Keep your hips still.//Abs" });
  add("Ab wheel rollout", "s", { h: [68, 122], t: 114, H: [110, 143], l: [0, -90], ft: -90, ed: [0, -1], n: 100 }, { h: [84, 127], t: 100, H: [157, 143], l: [-35, -90] }, { k: "d", m: ["ab"], p: ["wheel"], t: "Kneel and hold the wheel under your shoulders.|Roll forward as far as your back stays flat.|Pull back with your abs.//Abs" });
  add("Dead bug", "s", (u) => { const a = Math.max(0, Z(u)), b = Math.max(0, -Z(u)); return { ...lying, a: [180 + 78 * a, 180 + 80 * a], a2: [180 + 78 * b, 180 + 80 * b], l: [180 - 82 * b, 90 + 4 * b], l2: [180 - 82 * a, 90 + 4 * a], ft: 160 }; }, 3.6, { m: ["ab"], t: "Lie on your back, arms up, knees over your hips.|Lower one arm and the opposite leg.|Come back and switch. Keep your lower back on the floor.//Deep abs" });
  add("Heel taps", "s", (u) => { const a = (1 + Z(u)) / 2; return { ...lying, t: -124, n: -134, F: [121, 150], ft: 80, kd: [0, -1], H: [100 + 9 * a, 143], H2: [109 - 9 * a, 143], ed: [0, 1] }; }, 1.4, { m: ["ab"], t: "Lie with your knees bent and lift your shoulders.|Reach one hand down to touch your heel.|Reach to the other side.//Sides of the abs" });

  /* back */
  const BAR = "34,16 166,16", hang = { h: [100, 95], t: 180, l: [4, -4] };
  add("Pull-up", "f", { ...hang, H: [131, 18], ed: [1, 1] }, { h: [100, 64] }, { nf: 1, m: ["bk", "ua"], s: BAR, t: "Hang with your hands wider than your shoulders, palms away.|Pull your chest up until your chin is over the bar.|Lower slowly until your arms are straight.//Back, biceps" });
  add("Chin-up", "s", { h: [102, 97], t: 180, H: [108, 18], l: [0, -25], ed: [1, 1], ft: 40 }, { h: [94, 66], t: 175, l: [10, -30] }, { nf: 1, m: ["bk", "ua"], p: ["grip"], s: "108,18 108,3", t: "Hang with your palms facing you, hands shoulder-wide.|Pull up until your chin is over the bar.|Lower slowly until your arms are straight.//Back, biceps" });
  add("Dead hang", "f", { ...hang, H: [124, 18] }, { h: [100, 96] }, { k: "s", nf: 1, m: ["fa", "bk"], s: BAR, t: "Hold the bar with both hands, shoulder-wide.|Hang with straight arms and pull your shoulders down a little.|Breathe and hold on until the time is up.//Grip, shoulders" });
  add("Lat pulldown", "f", { ...frontSit, H: [131, 45], ed: [0.6, 1] }, { H: [131, 84] }, { m: ["bk", "ua"], s: SEATF + "|84,112 116,112", p: ["bar:12", "mid:100,4"], t: "Sit with your thighs under the pad. Hold the bar wide.|Pull the bar down to your upper chest.|Let it up slowly until your arms are straight.//Back, biceps" });
  add("Seated row|Cable row", "s", { h: [68, 122], t: 168, F: [120, 137], H: [115, 98], ft: 150, kd: [0, -1], ed: [-1, 0.6] }, { t: 184, H: [84, 103] }, { m: ["bk", "ua"], s: "44,130 92,130|68,130 68,155|126,128 122,148|166,155 166,92", p: ["cable:166,102", "grip"], t: "Sit tall, knees a little bent, arms straight.|Pull the handle to your belly. Squeeze your shoulder blades.|Let it go forward slowly. Do not rock your body.//Middle back, biceps" });
  const hinge = { h: [78, 102], t: 118, F: [98, 150], F2: [92, 150], n: 125, ed: [-0.4, -1] };
  add("Deadlift", "s", { h: [72, 111], t: 125, a: [0, 0], F: [97, 150], n: 135 }, { h: [95, 95], t: 180, a: [6, 7], n: 180 }, { m: ["gl", "lb", "th"], p: ["plate:20"], t: "Stand with the bar over your feet. Flat back, chest up.|Push the floor away and stand up tall.|Push your hips back and lower the bar close to your legs.//Glutes, back, hamstrings" });
  add("Barbell row", "s", { ...hinge, H: [113, 123] }, { H: [98, 100] }, { m: ["bk", "ua"], p: ["plate"], t: "Bend at your hips with a flat back, arms hanging.|Pull the bar to your belly.|Lower it slowly. Keep your body still.//Back, biceps" });
  add("T-bar row", "s", { ...hinge, H: [113, 122], q: [[24, 153, 113, 122, 126, 117]] }, { H: [101, 101], q: [[24, 153, 101, 101, 113, 95]] }, { m: ["bk", "ua"], p: ["plate"], t: "Stand over the bar, bend at your hips, back flat.|Pull the handle to your chest.|Lower it slowly until your arms are straight.//Middle back, biceps" });
  add("Dumbbell row", "s", { h: [80, 105], t: 105, F: [84, 150], F2: [92, 150], H: [117, 134], H2: [131, 124], n: 110, ed: [-0.4, -1] }, { H: [101, 107] }, { m: ["bk", "ua"], p: ["dbh:90"], s: "116,129 172,129|124,129 124,155|164,129 164,155", t: "Put one hand on a bench. Keep your back flat.|Pull the dumbbell up to your hip.|Lower it slowly. Then change arms.//Back, biceps" });
  add("Face pull", "s", { ...stand, H: [133, 48], ed: [-1, -0.1] }, { H: [106, 42] }, { m: ["de", "bk"], s: "168,155 168,30", p: ["cable:168,45", "grip"], t: "Set the rope at face height. Step back, arms straight.|Pull the rope to your face, elbows high and wide.|Go back slowly.//Back of the shoulders" });
  add("Straight-arm pulldown", "s", { ...stand, t: 163, a: [128, 128] }, { a: [16, 16] }, { m: ["bk"], s: "150,10 168,10 168,155", p: ["cable:150,12", "grip"], t: "Hold the bar with almost straight arms. Lean forward a little.|Push the bar down to your thighs.|Let it rise slowly to eye height.//Sides of the back" });
  add("Back extension", "s", { h: [92, 98], t: 62, F: [57, 141], hh: 1, ed: [0.4, 1], n: 62, ft: 60, kd: [-1, -1] }, { t: 141, n: 141 }, { m: ["lb", "gl"], s: "82,106 104,106|94,106 94,155|44,146 66,150|50,155 110,155", t: "Put your hips on the pad and lock your feet.|Lift your body until it is in line with your legs.|Bend down slowly with a flat back.//Lower back, glutes" });
  add("Inverted row", "s", { h: [117.2, 127.8], t: -111.7, H: [90, 73], F: [170, 148], ed: [-1, 0.5], kd: [0, -1], ft: 170, n: -112 }, { h: [130.5, 111.3], t: -131.8, n: -132 }, { m: ["bk", "ua"], p: ["grip"], s: "90,73 90,155", t: "Hang under a low bar with your body straight.|Pull your chest to the bar.|Lower slowly. Keep your hips up.//Back, biceps" });

  /* biceps */
  const curl = { ...stand, a: [0, 8] }, up1 = { a: [6, 142] }, CT = "Elbows stay close to your body.";
  add("Dumbbell curl", "s", curl, up1, { m: ["ua"], p: ["db"], t: `Stand tall, palms forward. ${CT}|Curl the weights up to your shoulders.|Lower them slowly until your arms are straight.//Biceps` });
  add("Barbell curl", "s", curl, up1, { m: ["ua"], p: ["plate:12"], t: `Hold the bar with your palms up. ${CT}|Curl the bar up to your chest.|Lower it slowly. Do not swing your back.//Biceps` });
  add("Reverse curl", "s", curl, up1, { m: ["fa", "ua"], p: ["plate:9"], t: `Hold the bar with your palms down. ${CT}|Curl the bar up. Keep your wrists straight.|Lower it slowly.//Forearms, biceps` });
  add("Cable curl", "s", { ...curl, a: [0, 25] }, up1, { m: ["ua"], p: ["cable:132,150", "grip"], s: "132,152 150,152 150,40", t: `Hold the low handle with your palms up. ${CT}|Curl it up to your shoulders.|Let it down slowly.//Biceps` });
  add("Dumbbell hammer curl|Hammer curl", "s", curl, up1, { m: ["ua", "fa"], p: ["dbh"], t: `Hold the dumbbells with your palms facing in. ${CT}|Curl them up with your thumbs on top.|Lower them slowly.//Biceps, forearms` });
  const pad = { ...sit, h: [70, 122], F: [98, 150], F2: [95, 150], t: 170, a: [52, 50] }, PAD = "52,130 90,130|70,130 70,155|82,93 104,110|97,105 97,155";
  add("Machine curl", "s", pad, { a: [52, 168] }, { m: ["ua"], p: ["grip"], s: PAD, t: "Sit with the backs of your arms flat on the pad.|Curl the handles up towards your shoulders.|Lower them slowly. Keep your arms on the pad.//Biceps" });
  add("Preacher curl", "s", pad, { a: [52, 160] }, { m: ["ua"], p: ["plate:9"], s: PAD, t: "Sit with your upper arms flat on the pad, palms up.|Curl the bar up.|Lower it slowly until your arms are almost straight.//Biceps" });
  add("Concentration curl", "s", { ...sit, h: [75, 122], t: 140, a: [0, 5], F: [106, 150], n: 130 }, { a: [0, 142] }, { m: ["ua"], p: ["db"], s: "57,130 93,130|75,130 75,155", t: "Sit and rest your elbow on the inside of your thigh.|Curl the dumbbell up to your shoulder.|Lower it slowly. Then change arms.//Biceps" });
  add("Incline dumbbell curl", "s", { h: [95, 120], t: 214, a: [0, 4], F: [128, 150] }, { a: [4, 140] }, { m: ["ua"], p: ["db"], s: "98,130 60,76|92,130 122,130|100,130 100,155", t: "Sit back on a sloped bench, arms hanging down.|Curl the weights up. Keep your elbows still.|Lower them slowly to a full stretch.//Biceps" });

  /* legs */
  const down = { h: [70, 122], t: 146 }, sq = { ...stand, F: [95, 150], F2: [90, 150], h: [92, 95] }, SQ = "Push through your whole foot and stand up.";
  add("Squat", "s", { ...sq, a: [-10, 165] }, down, { k: "d", m: ["th", "gl"], p: ["back"], t: `Bar on your upper back, feet shoulder-wide.|Sit down and back until your thighs are level.|${SQ}//Thighs, glutes` });
  add("Front squat", "s", { ...sq, a: [80, 208] }, { h: [73, 122], t: 157 }, { k: "d", m: ["th", "gl"], p: ["frontbar"], t: `Rest the bar on the front of your shoulders, elbows high.|Sit straight down, chest up.|${SQ}//Thighs` });
  add("Goblet squat", "s", { ...sq, a: [12, 148] }, { h: [73, 122], t: 156 }, { k: "d", m: ["th", "gl"], p: ["gob"], t: `Hold one dumbbell against your chest.|Sit down between your knees, chest up.|${SQ}//Thighs, glutes` });
  add("Bodyweight squat", "s", { ...sq, a: [4, 8] }, { ...down, a: [88, 90] }, { k: "d", m: ["th", "gl"], t: `Stand with your feet shoulder-wide.|Sit down and back. Reach your arms forward.|${SQ}//Thighs, glutes` });
  add("Machine squat|Hack squat", "s", { h: [88, 98], t: 199, F: [116, 144], a: [70, 170], ft: 100, q: [[60, 52, 78, 100]] }, { h: [97, 122], q: [[69, 76, 87, 124]] }, { k: "d", m: ["th", "gl"], s: "44,12 98,155|104,153 134,146", p: ["pads"], t: "Back flat on the pad, shoulders under the pads, feet forward.|Lower until your thighs are level. Go slowly.|Push the platform away. Do not lock your knees hard.//Thighs, glutes" });
  const press1 = (x, y) => ({ F: [x, y], q: [[x - 5, y - 15, x + 13, y + 7]] });
  add("Leg press", "s", { h: [70, 128], t: 222, a: [35, 60], kd: [-0.4, -1], ft: 145, ...press1(111, 92) }, press1(90, 110), { k: "d", m: ["th", "gl"], s: "40,88 74,140 96,140|84,140 84,155|84,146 160,80", t: "Sit back, feet shoulder-wide on the plate.|Bend your knees and lower the weight slowly.|Push it back. Keep your lower back on the seat.//Thighs, glutes" });
  add("Romanian deadlift", "s", { ...stand, a: [6, 7] }, { h: [77, 98], t: 106, a: [-14, -14], n: 115 }, { k: "d", m: ["th", "gl", "lb"], p: ["plate:12"], t: "Stand tall and hold the bar at your thighs.|Push your hips back and slide the bar down your legs.|Push your hips forward and stand up.//Back of the thighs, glutes" });
  add("Hip thrust", "s", { h: [96, 139], t: -126, n: -128, F: [126, 150], H: [92, 128], kd: [0, -1], ed: [0, 1] }, { h: [101, 113], t: -92, n: -110, H: [96, 105] }, { m: ["gl", "th"], p: ["hipbar"], s: "36,120 60,120 60,155 36,155 36,120", t: "Rest your upper back on a bench, bar over your hips.|Push your hips up until your body is flat.|Lower slowly. Keep your chin down.//Glutes" });
  add("Glute bridge", "s", { h: [102, 148], t: -90, n: -92, F: [130, 150], a: [90, 90], kd: [0, -1] }, { h: [98, 129], t: -62 }, { m: ["gl", "th"], t: "Lie on your back, knees bent, feet flat.|Squeeze your glutes and lift your hips.|Lower slowly to the floor.//Glutes" });
  const split = { h: [93, 98], t: 180, F: [111, 150], F2: [73, 147], ft2: 45, a: [0, 0] };
  add("Lunges", "s", split, { h: [93, 119] }, { k: "d", m: ["th", "gl"], t: "Take a long step and stand tall.|Bend both knees until the back knee is near the floor.|Push through your front heel to come up.//Thighs, glutes" });
  add("Walking lunges", "s", split, { h: [93, 119] }, { k: "d", m: ["th", "gl"], p: ["dbh:90"], t: "Take a long step forward and stand tall.|Bend both knees until the back knee is near the floor.|Push up and step through with the other leg.//Thighs, glutes" });
  add("Bulgarian split squat", "s", { h: [95, 98], t: 176, F: [106, 150], F2: [58, 119], ft2: -70, kd2: [0.4, 1], a: [0, 0] }, { h: [90, 119], t: 168 }, { k: "d", m: ["th", "gl"], p: ["dbh:90"], s: "30,126 68,126|38,126 38,155|60,126 60,155", t: "Put your back foot on a bench behind you.|Lower straight down until your front thigh is level.|Push through your front heel. Then change legs.//Thighs, glutes" });
  add("Step-up", "s", { h: [90, 96], t: 172, F: [114, 123], F2: [90, 150], a: [0, 0] }, { h: [112, 68], t: 180, F2: [109, 123] }, { m: ["th", "gl"], s: "104,129 150,129 150,155|104,129 104,155", t: "Put your whole foot on the box.|Push through that heel and step up.|Step down slowly with the same leg working.//Thighs, glutes" });
  const kneeSeat = { h: [75, 118], t: 188, a: [22, 6], ft: 85 }, KS = "54,126 98,126|58,126 50,76|78,126 78,155";
  add("Leg extension", "s", { ...kneeSeat, l: [90, -4] }, { l: [90, 84], ft: 165 }, { m: ["th"], s: KS, p: ["shin:120"], t: "Sit back, the pad on the front of your ankles.|Straighten your legs. Squeeze for a moment.|Lower slowly.//Front of the thighs" });
  add("Seated leg curl", "s", { ...kneeSeat, l: [90, 78], ft: 160 }, { l: [90, -14], ft: 70 }, { m: ["th"], s: KS, p: ["shin:-60"], t: "Sit back, the pad behind your ankles, legs out.|Pull your heels down and under the seat.|Let them come up slowly.//Back of the thighs" });
  add("Prone leg curl", "s", { h: [100, 108], t: -90, n: -92, fl: 1, l: [90, 88], a: [20, -40], ft: 20 }, { l: [90, 192], ft: 110 }, { m: ["th"], s: "46,116 124,116|60,116 60,155|112,116 112,155", p: ["shin:180"], t: "Lie face down, the pad just above your heels.|Curl your heels towards your glutes.|Lower slowly. Keep your hips down.//Back of the thighs" });
  const heel = { h: [94, 92], t: 180, F: [95, 146], ft: 100 }, toes = { h: [97, 83.5], F: [98.4, 138], ft: 40 }, BLOCK = "98,150 124,150 124,155|98,150 98,155";
  add("Standing calf raise", "s", { ...heel, a: [0, 0] }, toes, { m: ["sh"], p: ["dbh:90"], s: BLOCK, t: "Stand with the front of your feet on a step.|Rise up on your toes as high as you can.|Lower your heels below the step, slowly.//Calves" });
  add("Machine calf raise", "s", { ...heel, a: [60, 160] }, toes, { m: ["sh"], p: ["pads"], s: BLOCK, t: "Shoulders under the pads, front of your feet on the step.|Rise up on your toes. Hold for a moment.|Lower your heels slowly for a full stretch.//Calves" });
  add("Seated calf raise", "s", { h: [75, 118], t: 180, F: [102, 146], ft: 100, a: [30, 75] }, { F: [105, 137], ft: 40 }, { m: ["sh"], p: ["knee"], s: "57,126 92,126|75,126 75,155|106,150 128,150 128,155|106,150 106,155", t: "Sit with the pad on your knees, front of your feet on the step.|Push your heels up as high as you can.|Lower them slowly.//Calves" });
  const shut1 = { l: [8, 0], ls: [0.35, 1] }, wide = { l: [72, 10], ls: [0.85, 1] }, hips = { h: [100, 114], t: 180, a: [14, 4] };
  add("Hip abduction machine", "f", { ...hips, ...shut1 }, wide, { m: ["gl", "th"], p: ["thigh:7"], s: "82,122 118,122|100,122 100,155", t: "Sit back, the pads on the outside of your knees.|Push your knees apart.|Bring them together slowly.//Outside of the hips" });
  add("Hip adduction machine", "f", { ...hips, ...wide }, shut1, { m: ["th"], p: ["thigh:-6"], s: "82,122 118,122|100,122 100,155", t: "Sit back with your legs wide, the pads inside your knees.|Squeeze your knees together.|Let them open slowly.//Inside of the thighs" });

  /* shoulders */
  const arms1 = (x, y) => ({ H: [x, y], q: [[x + 5, y, 160, y, 160, y + 24]] });
  add("Machine shoulder press", "f", { ...frontSit, ed: [0.5, 1], ...arms1(129, 78) }, arms1(120, 42), { m: ["de", "ua"], s: SEATF, p: ["grip"], t: "Sit with your back on the pad, handles at shoulder height.|Press up until your arms are almost straight.|Lower slowly to your shoulders.//Shoulders, triceps" });
  add("Dumbbell shoulder press", "f", { ...frontSit, H: [131, 76], ed: [0.5, 1] }, { H: [118, 42] }, { m: ["de", "ua"], s: SEATF, p: ["db"], t: "Sit tall, dumbbells beside your shoulders.|Press them up over your head.|Lower slowly until your elbows are level with your shoulders.//Shoulders, triceps" });
  add("Arnold press", "f", { ...frontSit, H: [116, 77], as: [0.6, 0.75], ed: [0.3, 1] }, { H: [118, 42], as: [1, 1] }, { m: ["de", "ua"], s: SEATF, p: ["db"], t: "Hold the dumbbells in front of your chin, palms facing you.|Turn your palms forward as you press up.|Turn them back as you lower.//Shoulders, triceps" });
  add("Overhead press", "f", { ...frontUp, H: [125, 52], ed: [0.5, 1] }, { H: [122, 16] }, { m: ["de", "ua"], p: ["bar"], t: "Hold the bar at your upper chest, hands shoulder-wide.|Press it straight up over your head.|Lower it slowly to your chest. Keep your abs tight.//Shoulders, triceps" });
  add("Machine front shoulder press", "s", { ...sit, H: [96, 77], ed: [0, 1], q: [[96, 77, 128, 70, 128, 155]] }, { H: [92, 43], q: [[92, 43, 128, 48, 128, 155]] }, { m: ["de", "ua"], s: CHAIR, p: ["grip"], t: "Sit with your back on the pad, handles in front of your shoulders.|Press up until your arms are almost straight.|Lower slowly. Keep your back on the pad.//Front of the shoulders, triceps" });
  add("Lateral raise", "f", { ...frontUp, a: [8, 4] }, { a: [84, 88] }, { m: ["de"], p: ["db"], t: "Stand with the dumbbells by your sides, elbows a little bent.|Lift your arms out to shoulder height.|Lower them slowly. Do not swing.//Side of the shoulders" });
  add("Machine lateral raise", "f", { ...frontSit, a: [10, 20], as: [1, 0.4] }, { a: [86, 88] }, { m: ["de"], s: SEATF, p: ["fore"], t: "Sit with your arms against the pads, elbows bent.|Push out with your elbows to shoulder height.|Lower slowly.//Side of the shoulders" });
  add("Front raise", "s", { ...stand, a: [8, 8] }, { a: [88, 90] }, { m: ["de"], p: ["db"], t: "Stand tall, dumbbells in front of your thighs.|Lift your arms forward to shoulder height.|Lower them slowly. Do not lean back.//Front of the shoulders" });
  add("Rear delt fly", "f", { ...frontUp, h: [100, 94], tl: 18, hl: 1, a: [2, 2] }, { a: [86, 84] }, { m: ["de"], p: ["db"], t: "Bend forward with a flat back, arms hanging down.|Lift your arms out to the sides.|Lower them slowly.//Back of the shoulders" });
  add("Upright row", "f", { ...frontUp, H: [109, 95], ed: [1, -0.5] }, { H: [109, 62] }, { m: ["de", "ne"], p: ["bar"], t: "Hold the bar in front of your thighs.|Pull it up to your chest, elbows leading.|Lower it slowly. Stop if your shoulders hurt.//Shoulders, upper back" });
  add("Dumbbell shrug", "f", { ...frontUp, a: [8, 3], u: 0 }, { u: 9 }, { m: ["ne"], p: ["db"], t: "Stand tall, a dumbbell in each hand.|Lift your shoulders straight up to your ears.|Lower them slowly. Do not roll them.//Traps, upper back" });
  add("Barbell shrug", "f", { ...frontUp, a: [6, 2], u: 0 }, { u: 9 }, { m: ["ne"], p: ["bar"], t: "Stand tall and hold the bar at your thighs.|Lift your shoulders straight up to your ears.|Lower them slowly. Keep your arms straight.//Traps, upper back" });

  /* chest */
  const lever = (x, y) => ({ H: [x, y], q: [[x, y, 130, 22]] }), PV = "130,22 150,22 150,155";
  add("Machine chest press", "s", { ...sit, t: 185, ed: [-0.6, 0.6], ...lever(92, 92) }, lever(116, 90), { m: ["ch", "ua"], s: CHAIR + "|" + PV, p: ["grip"], t: "Sit with the handles level with the middle of your chest.|Push forward until your arms are almost straight.|Come back slowly. Keep your shoulders down.//Chest, triceps" });
  const lean = { h: [80, 122], t: 200, F: [110, 150], F2: [106, 150], ed: [-0.3, 1] };
  add("Incline machine chest press", "s", { ...lean, ...lever(82, 88) }, lever(98, 58), { m: ["ch", "ua"], s: "68,130 50,76|64,130 102,130|82,130 82,155|" + PV, p: ["grip"], t: "Sit back, handles level with your upper chest.|Push up and forward until your arms are almost straight.|Come back slowly.//Upper chest, triceps" });
  add("Decline machine chest press", "s", { ...sit, t: 186, ed: [-1, 0.2], ...lever(92, 98) }, lever(109, 106), { m: ["ch", "ua"], s: CHAIR + "|" + PV, p: ["grip"], t: "Sit back, handles level with your lower chest.|Push forward and down until your arms are almost straight.|Come back slowly.//Lower chest, triceps" });
  const bench = { h: [112, 108], t: -90, n: -92, F: [138, 150], kd: [1, -0.6], H: [75, 67], ed: [0.4, 1] }, FLAT = "46,117 122,117|56,117 56,155|112,117 112,155";
  add("Bench press", "s", bench, { H: [81, 97] }, { k: "d", m: ["ch", "ua"], s: FLAT, p: ["plate:14"], t: "Lie down, feet flat, shoulder blades squeezed together.|Lower the bar slowly to the middle of your chest.|Press it up until your arms are straight.//Chest, triceps" });
  add("Close-grip bench press", "s", bench, { H: [86, 98], ed: [0.8, 1] }, { k: "d", m: ["ua", "ch"], s: FLAT, p: ["plate:14"], t: "Lie down and hold the bar with your hands shoulder-wide.|Lower it to your lower chest, elbows close to your body.|Press it up.//Triceps, chest" });
  add("Dumbbell bench press", "s", bench, { H: [79, 98] }, { k: "d", m: ["ch", "ua"], s: FLAT, p: ["db"], t: "Lie down, dumbbells over your chest, palms forward.|Lower them slowly to the sides of your chest.|Press them up.//Chest, triceps" });
  const slope = { h: [108, 118], t: -130, F: [140, 150], H: [81, 52], ed: [0.1, 1] }, SLOPE = "110,128 64,88|106,128 134,128|116,128 116,155|76,99 76,155";
  add("Incline bench press", "s", slope, { H: [90, 84] }, { k: "d", m: ["ch", "ua"], s: SLOPE, p: ["plate:14"], t: "Lie on a sloped bench, bar over your upper chest.|Lower the bar slowly to your upper chest.|Press it straight up.//Upper chest, triceps" });
  add("Incline dumbbell press", "s", slope, { H: [88, 84] }, { k: "d", m: ["ch", "ua"], s: SLOPE, p: ["db"], t: "Lie on a sloped bench, dumbbells over your chest.|Lower them slowly to the sides of your upper chest.|Press them up.//Upper chest, triceps" });
  const push = { h: [86, 125.2], t: 112.3, H: [126, 150], F: [35, 146], ft: 25, n: 108, ed: [-1, -0.2], kd: [0, 1] }, pushB = { h: [89.8, 140.6], t: 95.4, n: 98 };
  add("Push-up", "s", push, pushB, { k: "d", m: ["ch", "ua"], t: "Hands a little wider than your shoulders, body in one line.|Lower your chest until it is near the floor.|Push up. Do not let your hips drop.//Chest, triceps" });
  add("Push-up + chest opener", "s", (u) => {
    const f = (a, b) => Math.min(1, Math.max(0, (u - a) / (b - a))), e = (x) => (1 - Math.cos(Math.PI * x)) / 2,
      d = e(f(0.04, 0.24)) - e(f(0.3, 0.44)), o = e(f(0.5, 0.68)) - e(f(0.8, 0.96)), P = lerp(push, { ...push, ...pushB }, d);
    /* the straight arm goes from the floor, forward and up to the ceiling */
    return o ? { ...P, H2: P.H, H: undefined, a: [4 + 174 * o, 4 + 178 * o] } : { ...P, H2: P.H };
  }, 5, { m: ["ch", "de"], t: "Start at the top of a push-up.|Lower your chest, then push up.|Lift one arm to the ceiling and open your chest. Change arms each time.//Chest, shoulders" });
  add("Dumbbell fly", "f", { h: [100, 118], t: 180, tl: 9, hl: 1, F: [120, 151], ls: [0.6, 0.9], a: [172, 184] }, { a: [84, 118] }, { k: "d", m: ["ch"], p: ["db"], s: "84,124 116,124|100,124 100,155", t: "Lie on a bench, arms up, elbows a little bent.|Open your arms wide until your chest stretches.|Bring them together over your chest, like a hug.//Chest" });
  add("Cable fly, low to high", "f", { ...frontUp, H: [142, 82], as: "straight" }, { H: [103, 50] }, { m: ["ch"], p: ["cable:188,150", "grip"], s: "188,155 188,20|12,155 12,20", t: "Stand between the low cables, elbows a little bent.|Bring your hands up and together at face height.|Go back slowly until your chest stretches.//Upper chest" });
  add("Cable crossover", "f", { ...frontUp, H: [146, 34], as: "straight" }, { H: [103, 92] }, { m: ["ch"], p: ["cable:188,12", "grip"], s: "188,155 188,12|12,155 12,12", t: "Stand between the high cables, one foot in front.|Bring your hands down and together in front of your hips.|Go back slowly until your chest stretches.//Lower chest" });
  add("Pec deck", "f", { ...frontSit, a: [92, 180], as: [1, 1], q: [[139, 52, 139, 88]] }, { as: [0.2, 1], q: [[122, 52, 122, 88]] }, { m: ["ch"], s: SEATF, p: ["grip"], t: "Sit with your back flat, arms on the pads.|Squeeze the pads together in front of your chest.|Open slowly until your chest stretches.//Chest" });

  /* triceps */
  add("Dumbbell overhead extension", "s", { ...stand, a: [176, 304] }, { a: [178, 180] }, { m: ["ua"], p: ["db"], t: "Hold one dumbbell behind your head, elbows pointing up.|Straighten your arms over your head.|Lower it slowly behind your head.//Triceps" });
  add("Cable overhead extension", "s", { h: [95, 97], t: 166, F: [112, 150], F2: [76, 148], ft2: 50, a: [150, 282] }, { a: [146, 146] }, { m: ["ua"], p: ["cable:36,60", "grip"], s: "36,155 36,20", t: "Stand with your back to the cable, hands behind your head.|Straighten your arms forward and up.|Bend slowly. Keep your elbows still.//Triceps" });
  const pd = { ...stand, t: 173, a: [6, 118] }, PD = "126,10 146,10 146,155";
  add("Cable push-down", "s", pd, { a: [4, 10] }, { m: ["ua"], p: ["cable:126,12", "grip"], s: PD, t: "Hold the bar at chest height, elbows by your sides.|Push the bar down until your arms are straight.|Let it up slowly. Keep your elbows still.//Triceps" });
  add("Rope push-down", "s", pd, { a: [2, 2] }, { m: ["ua"], p: ["cable:126,12", "grip"], s: PD, t: "Hold the rope at chest height, elbows by your sides.|Push down and pull the ends apart.|Let it up slowly. Keep your elbows still.//Triceps" });
  add("Skull crusher", "s", { ...bench, H: undefined, a: [184, 182] }, { a: [190, 288] }, { k: "d", m: ["ua"], s: FLAT, p: ["plate:8"], t: "Lie down, arms straight over your chest.|Bend only your elbows and lower the bar towards your forehead.|Straighten your arms.//Triceps" });
  add("Triceps kickback", "s", { ...hinge, t: 112, a: [-78, 2] }, { a: [-78, -82] }, { m: ["ua"], p: ["dbh"], t: "Bend forward, upper arm level with your back.|Straighten your arm behind you.|Bend it slowly. Keep your elbow still.//Triceps" });
  add("Bench dips", "s", { h: [87, 106], t: 182, H: [76, 106], F: [118, 150], ed: [-1, 0], kd: [1, -1], ft: 100 }, { h: [90, 131] }, { k: "d", m: ["ua", "ch"], s: "34,111 80,111|42,111 42,155|72,111 72,155", t: "Put your hands on the edge of a bench, hips in front of it.|Bend your elbows and lower your hips.|Push up until your arms are straight.//Triceps" });
  add("Dips", "s", { h: [95, 96], t: 175, H: [100, 97], l: [0, -72], ed: [-1, 0], ft: -40 }, { h: [87, 114], t: 156, l: [0, -92] }, { k: "d", m: ["ua", "ch"], s: "66,101 140,101|76,101 76,155|130,101 130,155", t: "Hold yourself up on the bars with straight arms.|Lean forward a little and lower until your elbows are bent square.|Push up until your arms are straight.//Triceps, chest" });

  /* forearms */
  const wrist = { ...sit, h: [75, 122], F: [103, 150], F2: [100, 150], t: 150, a: [-8, 78], n: 140, w: 38 };
  add("Wrist curl", "s", wrist, { w: 142 }, { m: ["fa"], p: ["plate:8"], s: "57,130 93,130|75,130 75,155", t: "Rest your forearms on your thighs, palms up.|Curl your hands up. Move only your wrists.|Lower them slowly.//Forearms" });
  add("Reverse wrist curl", "s", wrist, { w: 142 }, { m: ["fa"], p: ["plate:7"], s: "57,130 93,130|75,130 75,155", t: "Rest your forearms on your thighs, palms down.|Lift the backs of your hands up.|Lower them slowly.//Top of the forearms" });

  /* ---------- more exercises ---------- */
  /* seq([pose, seconds, step], ...): goes from pose to pose, each keeping what it does not change */
  const seq = (...l) => {
      const P = []; l.forEach(([p], i) => P.push(i ? { ...P[i - 1], ...p } : p));
      const T = l.reduce((a, x) => a + x[1], 0);
      const f = (u) => { let t = (u % 1) * T, i = 0; while (i < l.length - 1 && t >= l[i][1]) t -= l[i++][1]; const from = P[(i + l.length - 1) % l.length], to = P[i], k = Math.min(1, t / (l[i][1] * 0.85)); return { ...lerp({ ...to, ...from }, to, (1 - Math.cos(Math.PI * k)) / 2), step: l[i][2] }; };
      f.T = T; return f;
    },
    play = (names, v, f, more) => add(names, v, f, f.T, more),
    onHip = [38, -42];

  /* chest */
  const drop = { h: [112, 101], t: -75, n: -76, F: [140, 128], kd: [0.3, -1], H: [76, 70], ed: [0.4, 1] }, DROP = "50,128 122,109|58,126 58,155|114,111 114,155|134,136 148,132";
  add("Decline bench press", "s", drop, { H: [84, 99] }, { k: "d", pic: 0, m: ["ch", "ua"], s: DROP, p: ["plate:14"], t: "Lock your legs in and lie back, head lower than your hips.|Lower the bar slowly to your lower chest.|Press it up until your arms are straight.//Lower chest, triceps" });
  add("Decline dumbbell press", "s", drop, { H: [82, 100] }, { k: "d", pic: 0, m: ["ch", "ua"], s: DROP, p: ["db"], t: "Lock your legs in and lie back, dumbbells over your chest.|Lower them slowly to the sides of your lower chest.|Press them up.//Lower chest, triceps" });
  add("Smith machine bench press", "s", { ...bench, H: [80, 68] }, { H: [80, 97] }, { k: "d", pic: 0, m: ["ch", "ua"], s: FLAT + "|80,12 80,155", p: ["plate:12"], t: "Lie with the bar over the middle of your chest. Unhook it.|Lower it slowly to your chest.|Press up. Hook the bar again when you finish.//Chest, triceps" });
  add("Smith machine incline press", "s", { ...slope, H: [86, 52] }, { H: [86, 84] }, { k: "d", pic: 0, m: ["ch", "ua"], s: SLOPE + "|86,12 86,155", p: ["plate:12"], t: "Set a sloped bench under the bar. Unhook it.|Lower it slowly to your upper chest.|Press up. Hook the bar again when you finish.//Upper chest, triceps" });
  add("Dumbbell pullover", "s", { ...bench, H: undefined, a: [184, 178] }, { a: [246, 256] }, { k: "d", m: ["ch"], s: FLAT, p: ["gob"], t: "Lie on a bench and hold one dumbbell over your chest with both hands.|Lower it slowly behind your head, elbows a little bent.|Pull it back over your chest.//Chest, sides of the back" });
  add("Incline dumbbell fly", "f", { h: [100, 122], t: 180, tl: 24, hl: 9, F: [118, 151], ls: [0.5, 1], a: [172, 184] }, { a: [84, 118] }, { k: "d", m: ["ch"], p: ["db"], s: "84,128 116,128|100,128 100,155|88,122 88,84 112,84 112,122", t: "Lie on a sloped bench, arms up, elbows a little bent.|Open your arms wide until your chest stretches.|Bring them together over your chest, like a hug.//Upper chest" });
  add("Cable chest press", "s", { h: [92, 97], t: 172, F: [112, 150], F2: [76, 148], ft2: 50, H: [106, 66], ed: [-1, 0.4] }, { H: [138, 62] }, { m: ["ch", "ua"], s: "22,155 22,20", p: ["cable:22,62", "grip"], t: "Stand with your back to the cables, one foot in front.|Push the handles forward until your arms are almost straight.|Come back slowly.//Chest, triceps" });
  add("Incline push-up", "s", { h: [84, 112.6], t: 127.4, H: [140, 119], F: [40, 146], ft: 30, n: 122, ed: [-1, 1], as: [1, 1], kd: [0, 1] }, { h: [91, 125.4], t: 112, as: [0.6, 0.6] }, { k: "d", m: ["ch", "ua"], s: "128,125 176,125|136,125 136,155|168,125 168,155", t: "Put your hands on a bench, body in one straight line.|Lower your chest to the edge.|Push up until your arms are straight.//Chest, triceps" });
  add("Decline push-up", "s", { h: [90.8, 113.4], t: 94.8, H: [134, 150], F: [36, 118], ft: 25, n: 96, ed: [-1, -0.2], as: [1, 1], kd: [0, 1] }, { h: [89.8, 127], t: 84, n: 88, as: [0.7, 0.7] }, { k: "d", m: ["ch", "ua"], s: "18,127 50,127|24,127 24,155|44,127 44,155", t: "Put your feet on a bench and your hands on the floor.|Lower your chest until it is near the floor.|Push up. Keep your body straight.//Upper chest, triceps" });
  add("Knee push-up", "s", { h: [92.6, 133.5], t: 126, l: [-54, -100], ft: -120, H: [128, 150], n: 118, ed: [-1, -0.2] }, { h: [97.5, 144.6], t: 101, l: [-79, -105], n: 100 }, { k: "d", m: ["ch", "ua"], t: "Kneel with your hands a little wider than your shoulders.|Lower your chest, body straight from head to knees.|Push up until your arms are straight.//Chest, triceps" });
  add("Chest dips", "s", { h: [90, 96], t: 164, H: [102, 97], l: [-8, -75], ed: [-1, 0], ft: -40 }, { h: [80, 111], t: 138, l: [-8, -92] }, { k: "d", m: ["ch", "ua"], s: "66,101 140,101|76,101 76,155|130,101 130,155", t: "Hold yourself up on the bars and lean well forward.|Lower slowly until you feel your chest stretch.|Push up, still leaning forward.//Lower chest, triceps" });

  /* back */
  const PULLEY = STOOL + "|104,6 150,6|150,6 150,155|92,114 116,114|116,114 150,114";
  add("Assisted pull-up", "f", { h: [100, 95], t: 180, l: [6, 0], ls: [1, 0.2], H: [128, 18], ed: [1, 1], q: [[82, 127, 100, 127, 100, 150]] }, { h: [100, 65], q: [[82, 97, 100, 97, 100, 150]] }, { m: ["bk", "ua"], s: BAR, t: "Kneel on the pad and hold the bar. More weight makes it easier.|Pull up until your chin is over the bar.|Lower slowly until your arms are straight.//Back, biceps" });
  add("Close-grip pulldown", "s", { ...sit, t: 176, H: [99, 43], ed: [0.5, 1] }, { t: 184, n: 182, H: [95, 86] }, { m: ["bk", "ua"], s: PULLEY, p: ["grip", "cable:104,6"], t: "Hold the narrow handle, palms facing each other.|Pull it down to your upper chest, elbows close.|Let it up slowly until your arms are straight.//Back, biceps" });
  add("Underhand pulldown", "s", { ...sit, t: 176, H: [97, 43], ed: [0.5, 1] }, { t: 184, n: 182, H: [92, 86] }, { m: ["bk", "ua"], s: PULLEY, p: ["grip", "cable:104,6"], t: "Hold the bar shoulder-wide with your palms facing you.|Pull it down to your upper chest.|Let it up slowly until your arms are straight.//Back, biceps" });
  const prone = { h: [78, 118], t: 130, F: [46, 148], kd: [1, 1], ft: 40, n: 134 }, PRONE = "80,129 122,94|101,112 101,155|84,155 118,155";
  add("Chest-supported row", "s", { ...prone, H: [112, 132], ed: [-0.4, -1] }, { H: [97, 111] }, { m: ["bk", "ua"], s: PRONE, p: ["dbh:90"], t: "Lie with your chest on a sloped bench, arms hanging.|Pull the dumbbells up to your sides. Squeeze your shoulder blades.|Lower them slowly.//Middle back, biceps" });
  add("Machine row", "s", { ...sit, h: [70, 122], F: [98, 150], F2: [95, 150], H: [111, 92], ed: [-1, 0.3], q: [[111, 92, 132, 150]] }, { H: [86, 97], q: [[86, 97, 132, 150]] }, { m: ["bk", "ua"], s: "52,130 90,130|70,130 70,155|84,72 84,106|84,106 112,130 112,155|112,155 140,155", p: ["grip"], t: "Sit with your chest on the pad, arms straight.|Pull the handles towards you. Squeeze your shoulder blades.|Let them go forward slowly.//Middle back, biceps" });
  add("Rack pull", "s", { h: [82, 98], t: 142, a: [0, 0], F: [97, 150], n: 150 }, { h: [95, 95], t: 180, a: [6, 7], n: 180 }, { pic: 0, m: ["lb", "gl"], s: "90,127 124,127|118,155 118,40", p: ["plate:16"], t: "Set the bar on the rack just below your knees. Flat back.|Push your hips forward and stand up tall.|Lower the bar slowly to the rack.//Lower back, glutes, traps" });
  add("Sumo deadlift", "f", { h: [100, 114], t: 180, tl: 24, hl: 11, H: [107, 131], F: [128, 150] }, { h: [100, 100], tl: 40, hl: 14, H: [107, 101] }, { pic: 0, m: ["gl", "th"], p: ["floorbar"], t: "Feet very wide, toes out. Hold the bar between your legs.|Push the floor away and stand up tall.|Lower the bar slowly with a flat back.//Glutes, inner thighs, back" });
  add("Trap bar deadlift", "s", { h: [74, 115], t: 138, a: [0, 0], F: [97, 150], n: 146 }, { h: [95, 95], t: 180, a: [0, 0], n: 180 }, { pic: 0, m: ["th", "gl"], p: ["plate:20"], t: "Stand inside the bar and hold both handles. Chest up.|Push the floor away and stand up tall.|Lower it slowly with a flat back.//Thighs, glutes, back" });
  add("Superman", "s", { h: [90, 148], t: 90, n: 90, a: [90, 90], l: [-90, -90], ft: -90 }, { t: 105, n: 116, a: [100, 103], l: [-101, -104] }, { m: ["lb", "gl"], t: "Lie on your belly, arms straight in front.|Lift your arms, chest and legs off the floor.|Lower slowly. Look at the floor.//Lower back, glutes" });

  /* shoulders */
  const oneArm = { ...frontUp, aL: onHip };
  add("Cable lateral raise", "f", { ...oneArm, a: [-6, -10] }, { a: [84, 88] }, { m: ["de"], s: "22,155 22,30", p: ["cable1:22,150", "grip1"], t: "Stand side-on to the low cable. Hold it with your far hand.|Lift your arm out to shoulder height.|Lower it slowly. Then change arms.//Side of the shoulders" });
  add("Cable front raise", "s", { ...stand, a: [4, 4] }, { a: [88, 90] }, { m: ["de"], s: "36,155 36,30", p: ["cable:36,150", "grip"], t: "Stand with your back to the low cable.|Lift your arm forward to shoulder height.|Lower it slowly. Do not lean back.//Front of the shoulders" });
  add("Smith machine shoulder press", "s", { ...sit, H: [89, 74], ed: [0.3, 1] }, { H: [89, 42] }, { m: ["de", "ua"], s: CHAIR + "|89,12 89,155", p: ["plate:12"], t: "Sit under the bar with your back on the pad. Unhook it.|Press up until your arms are almost straight.|Lower it slowly to your upper chest.//Shoulders, triceps" });
  add("Seated barbell press", "f", { ...frontSit, H: [127, 77], ed: [0.5, 1] }, { H: [123, 42] }, { m: ["de", "ua"], s: SEATF, p: ["bar"], t: "Sit tall, the bar at your upper chest.|Press it straight up over your head.|Lower it slowly to your upper chest.//Shoulders, triceps" });
  play("Push press", "f", seq([{ ...frontUp, H: [125, 52], ed: [0.5, 1] }, 0.9, 0], [{ h: [100, 103], H: [125, 60] }, 0.5, 1], [{ h: [100, 94.6], H: [122, 16] }, 0.5, 2], [{}, 0.6, 2], [{ H: [125, 52] }, 1.1, 0]), { pic: 0.5, m: ["de", "th"], p: ["bar"], t: "Hold the bar on the front of your shoulders.|Bend your knees a little.|Push up hard with your legs and press the bar overhead.//Shoulders, legs, triceps" });
  add("Reverse pec deck", "f", { ...frontSit, a: [90, 90], as: [0.12, 0.12] }, { a: [92, 91], as: [1, 1] }, { m: ["de", "bk"], s: SEATF, p: ["grip"], t: "Sit facing the machine, chest on the pad, arms in front.|Open your arms wide, elbows a little bent.|Come back slowly.//Back of the shoulders" });
  add("Cable rear delt fly", "f", { ...frontUp, H: [88, 52], as: "straight" }, { H: [153, 60] }, { m: ["de", "bk"], s: "188,155 188,16|12,155 12,16", p: ["cross:188,20", "grip"], t: "Hold the left cable in your right hand and the right one in your left.|Open your arms out and back.|Come back slowly until your arms cross.//Back of the shoulders" });
  add("Landmine press", "s", { h: [90, 97], t: 172, F: [108, 150], F2: [74, 148], ft2: 50, H: [106, 65], ed: [-0.4, 1], q: [[106, 65, 180, 153]] }, { t: 162, H: [137, 42], q: [[137, 42, 180, 153]] }, { m: ["de", "ch", "ua"], p: ["plate:8"], t: "Hold the end of the bar at your shoulder, one foot in front.|Press it up and forward until your arm is straight.|Lower it slowly to your shoulder.//Shoulders, upper chest" });
  add("Cable external rotation", "f", { ...oneArm, a: [3, 88], as: [1, -0.75], asL: [1, 1] }, { as: [1, 0.95] }, { m: ["de"], s: "22,155 22,30", p: ["cable1:22,76", "grip1"], t: "Elbow bent and held against your side, hand across your belly.|Turn your hand outward. Your elbow stays still.|Come back slowly. Use a light weight.//Deep shoulder muscles" });
  add("Pike push-up", "s", { h: [84, 104], t: 62, n: 48, F: [52, 148], ft: 25, H: [146, 150], ed: [-0.4, -1] }, { h: [91, 110], t: 54, n: 40 }, { k: "d", m: ["de", "ua"], t: "Hands and feet on the floor, hips high like an upside-down V.|Bend your elbows and lower your head towards the floor.|Push up until your arms are straight.//Shoulders, triceps" });

  /* biceps */
  add("EZ-bar curl", "s", curl, up1, { m: ["ua"], p: ["plate:9"], t: `Hold the bent parts of the bar, palms up. ${CT}|Curl the bar up to your chest.|Lower it slowly until your arms are straight.//Biceps` });
  add("Seated dumbbell curl", "s", { ...sit, a: [0, 6] }, up1, { m: ["ua"], p: ["db"], s: STOOL, t: "Sit tall, arms hanging down.|Curl the weights up. Your elbows stay still.|Lower them slowly until your arms are straight.//Biceps" });
  add("Alternating dumbbell curl", "s", (u) => { const s = (x) => Math.max(0, x) ** 0.8, a = s(Z(u)), b = s(-Z(u)); return { ...stand, a: [6 * a, 6 + 136 * a], a2: [6 * b, 6 + 136 * b] }; }, 4.4, { m: ["ua"], p: ["db"], t: `Stand tall with a dumbbell in each hand. ${CT}|Curl one arm up and lower it slowly.|Then do the other arm.//Biceps` });
  add("Rope hammer curl", "s", { ...curl, a: [0, 25] }, up1, { m: ["ua", "fa"], p: ["cable:132,150", "grip"], s: "132,152 150,152 150,40", t: `Hold the low rope with your palms facing in. ${CT}|Curl it up to your shoulders.|Let it down slowly.//Biceps, forearms` });
  add("Cross-body hammer curl", "f", { ...frontUp, a: [6, 2], aL: [6, 4] }, { a: [6, -132] }, { m: ["ua", "fa"], p: ["db1"], t: "Hold the dumbbells by your sides, palms facing in.|Curl one up across your body to the other shoulder.|Lower it slowly. Then change arms.//Biceps, forearms" });
  add("Spider curl", "s", { ...prone, a: [0, 4] }, { a: [4, 142] }, { m: ["ua"], s: PRONE, p: ["plate:9"], t: "Lie with your chest on a sloped bench, arms hanging down.|Curl the weight up. Your upper arms stay still.|Lower it slowly until your arms are straight.//Biceps" });
  add("Zottman curl", "s", curl, up1, { m: ["ua", "fa"], p: ["db"], t: `Stand tall, palms up. ${CT}|Curl the dumbbells up, then turn your palms down.|Lower them slowly with your palms down.//Biceps, forearms` });
  add("Bayesian curl", "s", { h: [94, 96], t: 172, F: [110, 150], F2: [78, 148], ft2: 50, a: [-30, -18] }, { a: [-18, 138] }, { m: ["ua"], s: "30,155 30,30", p: ["cable:30,150", "grip"], t: "Stand with your back to the low cable, arm behind you.|Curl the handle up. Your elbow stays behind your body.|Let it back slowly. Then change arms.//Biceps" });
  add("High cable curl", "f", { ...frontUp, a: [90, 88] }, { a: [90, 226] }, { m: ["ua"], s: "188,155 188,30|12,155 12,30", p: ["cable:188,50", "grip"], t: "Stand between two high cables, arms out, palms up.|Curl your hands towards your head.|Open slowly. Your elbows stay at shoulder height.//Biceps" });

  /* triceps */
  add("Dumbbell skull crusher", "s", { ...bench, H: undefined, a: [184, 182] }, { a: [190, 288] }, { k: "d", m: ["ua"], s: FLAT, p: ["db"], t: "Lie down, dumbbells over your chest, palms facing in.|Bend only your elbows and lower them beside your head.|Straighten your arms.//Triceps" });
  add("One-arm cable push-down", "s", pd, { a: [2, 4] }, { m: ["ua"], p: ["cable:126,12", "grip"], s: PD, t: "Hold one handle, elbow by your side.|Push down until your arm is straight.|Let it up slowly. Then change arms.//Triceps" });
  add("Reverse-grip push-down", "s", pd, { a: [4, 10] }, { m: ["ua"], p: ["cable:126,12", "grip"], s: PD, t: "Hold the bar with your palms up, elbows by your sides.|Push the bar down until your arms are straight.|Let it up slowly.//Triceps" });
  add("Diamond push-up", "s", { ...push, H: [122, 150] }, { ...pushB, H: [122, 150] }, { k: "d", m: ["ua", "ch"], t: "Put your hands together under your chest, like a diamond.|Lower your chest, elbows close to your body.|Push up until your arms are straight.//Triceps, chest" });
  add("Machine dip", "s", { ...sit, H: [92, 97], ed: [-1, 0], q: [[92, 97, 124, 112, 124, 155]] }, { H: [92, 120], q: [[92, 120, 124, 126, 124, 155]] }, { m: ["ua", "ch"], s: CHAIR, p: ["grip"], t: "Sit with your back on the pad, elbows close to your sides.|Push the handles down until your arms are almost straight.|Let them up slowly.//Triceps, chest" });
  add("Machine triceps extension", "s", { ...pad, t: 174, a: [56, 168] }, { a: [54, 54] }, { m: ["ua"], p: ["grip"], s: PAD, t: "Sit with the backs of your arms on the pad.|Push the handles down until your arms are straight.|Let them up slowly.//Triceps" });

  /* legs */
  add("Smith machine squat", "s", { h: [93, 95.5], t: 180, F: [102, 150], F2: [98, 150], a: [-10, 170] }, { h: [76, 121], t: 155 }, { k: "d", m: ["th", "gl"], p: ["back"], s: "88,12 88,155", t: `Bar on your upper back, feet a little in front. Unhook it.|Sit down until your thighs are level.|${SQ}//Thighs, glutes` });
  add("Box squat", "s", { ...sq, a: [-10, 170] }, down, { k: "d", m: ["th", "gl"], p: ["back"], s: "44,131 80,131 80,155|44,131 44,155", t: `Stand in front of a box or bench, bar on your upper back.|Push your hips back and sit down softly on the box.|${SQ}//Thighs, glutes` });
  add("Sumo squat", "f", { h: [100, 102], t: 180, F: [130, 150], H: [104, 103] }, { h: [100, 124], H: [104, 125] }, { k: "d", m: ["th", "gl"], p: ["hang"], t: "Feet wide, toes out. Hold one dumbbell between your legs.|Bend your knees out to the sides and go straight down.|Push through your heels and stand up.//Inner thighs, glutes" });
  play("Jump squat", "s", seq([{ ...stand, h: [94, 95], a: [4, 8] }, 0.5, 0], [{ h: [74, 118], t: 148, a: [-30, -20] }, 0.7, 1], [{ h: [95, 78], t: 178, F: [97, 134], F2: [92, 134], a: [20, 24], ft: 45 }, 0.3, 2], [{ h: [90, 102], t: 168, F: [97, 150], F2: [91, 150], ft: 78 }, 0.35, 2]), { pic: 0.5, m: ["th", "gl"], t: "Stand with your feet shoulder-wide.|Sit down into a half squat.|Jump straight up. Land softly with bent knees.//Thighs, glutes, calves" });
  add("Wall sit", "s", { h: [68, 108], t: 180, F: [97, 150], a: [8, 12] }, { h: [68, 122] }, { k: "s", m: ["th"], s: "58,20 58,155", t: "Stand with your back flat on a wall, feet in front.|Slide down until your thighs are level.|Hold and breathe. Keep your heels down.//Thighs" });
  add("Split squat", "s", split, { h: [93, 119] }, { k: "d", m: ["th", "gl"], p: ["dbh:90"], t: "Stand with one foot well in front. Your feet stay there.|Go straight down until the back knee is near the floor.|Push up. Finish one leg, then change.//Thighs, glutes" });
  add("Reverse lunge", "s", { h: [101, 95], t: 180, F: [104, 150], F2: [98, 150], ft2: 78, a: [0, 0] }, { h: [89, 119], F2: [67, 147], ft2: 45 }, { k: "d", m: ["th", "gl"], p: ["dbh:90"], t: "Stand tall with your feet together.|Step back and bend both knees.|Push through your front heel and step forward again.//Thighs, glutes" });
  add("Side lunge", "f", { h: [100, 100], t: 180, F: [128, 150], FL: [72, 150], a: [26, -130] }, { h: [117, 119], t: 176 }, { k: "d", m: ["th", "gl"], t: "Stand with your feet wide.|Bend one knee and push your hips back. The other leg stays straight.|Push back up. Then change sides.//Thighs, glutes" });
  add("Dumbbell Romanian deadlift", "s", { ...stand, a: [6, 7] }, { h: [77, 98], t: 106, a: [-14, -14], n: 115 }, { k: "d", m: ["th", "gl", "lb"], p: ["dbh:90"], t: "Stand tall, dumbbells in front of your thighs.|Push your hips back, dumbbells close to your legs, back flat.|Push your hips forward and stand up.//Back of the thighs, glutes" });
  add("Single-leg Romanian deadlift", "s", { h: [96, 95], t: 180, F: [98, 150], l2: [0, -8], a: [2, 2] }, { h: [88, 97], t: 100, n: 108, l2: [-84, -90], ft2: -20, a: [-4, -4] }, { k: "d", m: ["th", "gl"], p: ["dbh:90"], t: "Stand on one leg, knee a little bent.|Bend at your hip and let the other leg go straight back.|Stand up again. Keep your hips level. Then change legs.//Back of the thighs, glutes" });
  add("Good morning", "s", { ...stand, a: [-10, 170] }, { h: [77, 98], t: 106, a: [-30, 150], n: 112 }, { k: "d", m: ["th", "lb"], p: ["back"], t: "Bar on your upper back, knees a little bent.|Push your hips back and bend forward with a flat back.|Push your hips forward and stand up. Start light.//Back of the thighs, lower back" });
  add("Nordic curl", "s", { h: [62, 122], t: 180, l: [0, -90], ft: -90, a: [12, 100] }, { h: [86.2, 136], t: 120, l: [-60, -90], a: [30, 80], n: 122 }, { k: "d", m: ["th"], s: "40,142 40,155|34,142 46,142", t: "Kneel with your feet held down.|Lean forward slowly, straight from knees to head.|Pull back up. Help with your hands if you need to.//Back of the thighs" });
  add("Standing leg curl", "s", { h: [92, 95], t: 164, F2: [94, 150], l: [4, -4], H: [132, 82], ft: 60 }, { l: [2, -96], ft: 0 }, { m: ["th"], s: "134,60 134,155|126,80 140,80|104,96 104,122|104,110 134,110", p: ["shin:-90"], t: "Stand at the machine, the pad behind your ankle.|Curl your heel up towards your glutes.|Lower it slowly. Then change legs.//Back of the thighs" });
  add("Cable pull-through", "s", { h: [76, 100], t: 112, n: 118, F: [96, 150], F2: [90, 150], H: [84, 114] }, { h: [95, 95], t: 180, n: 180, H: [99, 96] }, { m: ["gl", "th"], s: "20,155 20,60", p: ["cable:20,146", "grip"], t: "Stand with your back to the low cable, rope between your legs.|Push your hips forward and stand up. Squeeze your glutes.|Bend at your hips and let the rope go back.//Glutes, back of the thighs" });
  add("Cable glute kickback", "s", { h: [92, 95], t: 166, F2: [94, 150], l: [6, -4], H: [134, 78], ft: 70 }, { l: [-46, -58], ft: 20 }, { m: ["gl", "th"], s: "150,155 150,30|134,76 150,76", p: ["leg:150,150"], t: "Face the low cable with the strap on your ankle. Hold the frame.|Push your leg back and squeeze your glutes.|Bring it back slowly. Then change legs.//Glutes" });
  add("Cable hip abduction", "f", { ...frontUp, F: undefined, l: [-10, -8], FL: [92, 150], a: onHip, aL: [60, 100] }, { l: [38, 38] }, { m: ["gl"], s: "22,155 22,30", p: ["leg:22,150"], t: "Stand side-on to the low cable, strap on your far ankle.|Lift that leg out to the side.|Bring it back slowly. Then change legs.//Outside of the hips" });
  add("Side-lying leg raise", "s", { h: [105, 146], t: -90, n: -104, l: [90, 90], l2: [90, 90], H: [86, 150], ed: [0, -1], ft: 90 }, { l: [126, 126], ft: 126 }, { m: ["gl"], t: "Lie on your side with your legs straight.|Lift your top leg. Your toes point forward.|Lower it slowly. Then change sides.//Outside of the hips" });
  add("Glute kickback", "s", four, { l: [-112, -176], ft: -100 }, { m: ["gl"], t: "Go on your hands and knees.|Push one heel up to the ceiling, knee bent.|Lower it slowly. Do not bend your lower back.//Glutes" });
  add("Single-leg glute bridge", "s", { h: [102, 148], t: -90, n: -92, F: [130, 150], a: [90, 90], kd: [0, -1], l2: [122, 118], ft2: 170 }, { h: [98, 129], t: -62 }, { m: ["gl", "th"], t: "Lie on your back, one foot on the floor, the other leg up.|Push through your heel and lift your hips.|Lower slowly. Then change legs.//Glutes" });
  add("Kettlebell swing", "s", { h: [78, 102], t: 116, n: 124, F: [97, 150], F2: [90, 150], a: [-36, -38] }, { h: [95, 95], t: 180, n: 180, a: [86, 88] }, { k: "f", m: ["gl", "th"], p: ["gob"], t: "Bend at your hips, back flat, weight between your legs.|Push your hips forward fast. The weight swings up by itself.|Let it swing back and bend at your hips again.//Glutes, back of the thighs" });
  add("Calf press", "s", { h: [70, 128], t: 222, a: [35, 60], kd: [-0.4, -1], F: [108, 91], ft: 172, q: [[108, 76, 126, 98]] }, { F: [111, 89], ft: 128, q: [[114, 69, 132, 91]] }, { m: ["sh"], s: "40,88 74,140 96,140|84,140 84,155|84,146 160,80", t: "Sit in the leg press, legs straight, toes on the low edge.|Push the plate away with your toes.|Let your toes come back slowly until your calves stretch.//Calves" });
  add("Single-leg calf raise", "s", { ...heel, l2: [22, -60], a: [0, 0] }, toes, { m: ["sh"], p: ["dbh:90"], s: BLOCK, t: "Stand on one foot on a step. Hold something if you need to.|Rise up on your toes.|Lower your heel below the step, slowly. Then change.//Calves" });
  add("Tibialis raise", "s", { h: [72, 97], t: 180, F: [87, 150], a: [2, 2], ft: 84 }, { ft: 128 }, { m: ["sh"], s: "62,20 62,155", t: "Lean your back on a wall, feet one step in front, legs straight.|Lift your toes as high as you can. Stay on your heels.|Lower them slowly.//Front of the shins" });
  play("Thruster", "f", seq([{ ...frontUp, F: [116, 150], h: [100, 96], H: [122, 52], ed: [0.5, 1] }, 0.6, 0], [{ h: [100, 122], H: [122, 79] }, 1.2, 1], [{ h: [100, 96], H: [120, 16] }, 0.8, 2], [{}, 0.4, 2], [{ H: [122, 52] }, 0.8, 0]), { pic: 0.5, m: ["th", "de"], p: ["db"], t: "Hold the dumbbells at your shoulders.|Squat down until your thighs are level.|Stand up fast and press the weights overhead.//Legs, shoulders" });

  /* abs */
  add("Bird dog", "s", (u) => { const a = Math.max(0, Z(u)) ** 0.6, b = Math.max(0, -Z(u)) ** 0.6; return { ...four, H: undefined, a: [2 + 96 * a, 2 + 98 * a], a2: [2 + 96 * b, 2 + 98 * b], l: [-90 * b, -90 - 2 * b], l2: [-90 * a, -90 - 2 * a] }; }, 5, { m: ["ab", "lb"], t: "Go on your hands and knees, back flat.|Reach one arm forward and the opposite leg back. Hold a moment.|Come back and switch. Keep your hips level.//Abs, lower back, glutes" });
  add("Reverse crunch", "s", { ...lying, a: [92, 92], l: [176, 92] }, { h: [101, 139], t: -76, l: [216, 128] }, { m: ["ab"], t: "Lie on your back, knees over your hips.|Pull your knees to your chest and lift your hips.|Lower your hips slowly.//Lower abs" });
  add("Flutter kicks", "s", (u) => ({ ...lying, a: [92, 92], n: -104, l: [107 + 9 * Z(u), 107 + 9 * Z(u)], l2: [107 - 9 * Z(u), 107 - 9 * Z(u)], ft: 120 }), 0.8, { m: ["ab"], t: "Lie on your back, legs straight and just off the floor.|Kick your legs up and down in small, quick moves.|Keep your lower back on the floor.//Lower abs" });
  add("V-up", "s", { ...lying, a: [268, 268], l: [90, 90] }, { t: -132, n: -140, l: [140, 142], a: [122, 122] }, { m: ["ab"], t: "Lie flat, arms straight behind your head.|Lift your arms and legs together and reach for your feet.|Lower slowly to the floor.//Abs" });
  add("Toe touches", "s", { ...lying, l: [178, 178], a: [160, 160] }, { t: -116, n: -126, a: [148, 148] }, { m: ["ab"], t: "Lie on your back with your legs straight up.|Lift your shoulders and reach for your toes.|Lower your shoulders slowly.//Upper abs" });
  add("Machine crunch", "s", { ...sit, t: 186, hh: 1, ed: [1, 0.2], n: 184 }, { t: 142, n: 118, c: 5 }, { m: ["ab"], s: CHAIR, t: "Sit and hold the handles beside your head.|Bend forward and bring your chest to your hips.|Come back slowly. Pull with your abs, not your arms.//Abs" });
  add("Decline sit-up", "s", { h: [98, 120], t: -72, n: -74, F: [128, 131], kd: [0.2, -1], hh: 1, ed: [0, -1], ft: 95 }, { t: -166, n: -172 }, { m: ["ab"], s: "44,146 106,127|52,144 52,155|102,128 102,155|102,128 138,140|132,124 132,142", t: "Hook your feet and lie back, head lower than your hips.|Sit up until your chest is near your knees.|Go down slowly.//Abs" });
  add("Hanging knee raise", "s", { h: [97, 97], t: 178, H: [100, 17], l: [0, -28], ed: [1, 0], ft: 40 }, { h: [94, 97], t: 171, l: [104, 4], ft: 70 }, { nf: 1, m: ["ab"], p: ["grip"], s: "100,17 100,2", t: "Hang from the bar with straight arms.|Pull your knees up to your chest.|Lower them slowly. Do not swing.//Lower abs" });
  add("Captain's chair knee raise", "s", { h: [94, 96], t: 180, a: [4, 90], l: [0, -20], ft: 60 }, { l: [106, 6], ft: 80 }, { m: ["ab"], s: "82,40 82,155|82,83 124,83|82,155 130,155", p: ["grip"], t: "Rest your forearms on the pads, back flat, legs hanging.|Pull your knees up to your chest.|Lower them slowly. Do not swing.//Lower abs" });
  add("Cable wood chop", "f", { ...frontUp, F: [116, 150], h: [100, 97], H: [143, 34], HL: [139, 36], as: "straight", t: 178 }, { H: [66, 104], HL: [61, 101], t: 184 }, { m: ["ab"], s: "188,155 188,8", p: ["cable1:188,12", "grip1"], t: "Stand side-on to the high cable, arms straight.|Pull down and across to the outside of your other knee.|Go back slowly. Then change sides.//Sides of the abs" });
  add("Pallof press", "f", { ...frontUp, H: [103, 70], as: [0.75, 0.75], ed: [1, 0.6] }, { H: [102, 80], as: [0.62, 0.62] }, { m: ["ab"], s: "188,155 188,30", p: ["cable1:188,74", "grip"], t: "Stand side-on to the cable, both hands at your chest.|Push the handle straight out in front of you.|Bring it back slowly. Do not let your body turn.//Deep abs, sides" });
  add("Side bend", "f", { ...frontUp, t: 158, a: [0, 0], aL: onHip }, { t: 186 }, { m: ["ab"], p: ["db1"], t: "Hold one dumbbell and bend slowly to that side.|Pull yourself up straight with the other side of your belly.|Lower again. Then change sides.//Sides of the abs" });
  add("Hollow hold", "s", { ...lying, a: [268, 268], l: [90, 90] }, { h: [103, 148], t: -106, n: -116, a: [246, 246], l: [106, 106] }, { k: "s", m: ["ab"], t: "Lie on your back, arms behind your head.|Lift your arms, shoulders and legs a little.|Hold and breathe. Press your lower back into the floor.//Deep abs" });

  /* forearms */
  add("Plate pinch", "f", { ...frontUp, a: [8, 2] }, { h: [100, 95.4] }, { k: "s", m: ["fa"], p: ["disc"], t: "Hold weight plates with only your fingers and thumbs.|Stand tall with your arms by your sides.|Squeeze and hold until the time is up.//Grip, forearms" });
  add("Wrist roller", "s", (u) => { const y = 100 + 32 * C(u); return { ...stand, a: [86, 90], q: [[137, 56, 137, y]], o: [[137, y + 7, 7]] }; }, 4, { m: ["fa", "de"], p: ["grip"], t: "Hold the stick in front of you, arms straight.|Roll it with your wrists until the weight is at the top.|Roll it down slowly.//Forearms" });
  add("Behind-the-back wrist curl", "s", { ...stand, a: [-14, -10], w: 10 }, { w: -78 }, { m: ["fa"], p: ["plate:8"], t: "Stand and hold a bar behind you, palms facing back.|Curl your hands up. Move only your wrists.|Lower them slowly.//Forearms" });

  /* cardio */
  add("Walking", "s", (u) => steps(u, 95, 98, 17, 0.6, 9), 1.2, { m: ["th"], t: "Stand tall and look ahead.|Step out and land on your heel.|Swing your arms and keep a brisk speed.//Legs, heart" });
  add("Incline walk", "s", (u) => { const p = steps(u, 88, 94, 16, 0.6, 9), f = ([x, y]) => [x, y - (x - 60) * 0.2]; return { ...p, t: 170, F: f(p.F), F2: f(p.F2), ft: 88 }; }, 1.3, { m: ["th", "gl"], s: "36,155 148,132|148,155 148,132 140,70 124,70", t: "Start flat and slow, then raise the slope.|Lean forward a little and take full steps.|Do not hold the rails. Lower the slope at the end.//Glutes, calves, heart" });
  play("Burpee", "s", seq([{ h: [92, 95], t: 180, H: [98, 96], F: [94, 150], ft: 78, ed: [-1, -0.2], n: 180 }, 0.5, 0], [{ h: [80, 130], t: 118, H: [122, 150], n: 118 }, 0.6, 1], [{ h: [82, 125.2], t: 112.3, F: [31, 146], ft: 25, n: 108 }, 0.5, 1], [{}, 0.25, 1], [{ h: [80, 130], t: 118, F: [94, 150], ft: 78, n: 118 }, 0.5, 2], [{ h: [95, 80], t: 180, H: [103, 6], F: [95, 135], ft: 45, n: 180 }, 0.5, 2], [{ h: [92, 97], H: [98, 96], F: [94, 150], ft: 78 }, 0.4, 0]), { pic: 0.42, m: ["th", "ch"], t: "Stand tall with your feet shoulder-wide.|Put your hands on the floor and jump your feet back.|Jump your feet in, then jump up with your arms high.//Whole body, heart" });
  add("Battle ropes", "s", (u) => ({ h: [80, 104], t: 158, F: [100, 150], F2: [90, 150], a: [28 + 24 * Z(u), 62 + 34 * Z(u)], a2: [28 - 24 * Z(u), 62 - 34 * Z(u)], v: u }), 0.55, { m: ["de", "ua"], p: ["wave"], t: "Bend your knees a little and hold one rope in each hand.|Lift one arm while the other goes down.|Make quick, even waves. Keep your back flat.//Shoulders, arms, heart" });
  play("Box jump", "s", seq([{ h: [66, 95], t: 180, F: [68, 150], ft: 78, a: [0, 4] }, 0.8, 0], [{ h: [50, 116], t: 146, a: [-42, -30] }, 0.6, 0], [{ h: [100, 74], t: 168, F: [112, 114], a: [70, 90] }, 0.35, 1], [{ h: [118, 98], t: 150, F: [134, 123], a: [40, 60] }, 0.3, 1], [{ h: [132, 68], t: 180, a: [0, 4] }, 0.6, 2], [{}, 0.5, 2], [{ h: [66, 95], F: [68, 150] }, 1, 2]), { pic: 0.33, m: ["th", "gl"], s: "118,129 166,129 166,155|118,129 118,155", t: "Stand one step in front of a strong box. Bend your knees.|Swing your arms and jump. Land softly with your whole foot.|Stand up tall, then step down. Do not jump down.//Legs, heart" });
  add("Sled push", "s", (u) => ({ ...steps(u, 66, 101, 17, 0.55, 12), h: [66, 103], t: 126, a: undefined, a2: undefined, H: [136, 88], ft: 45, n: 124 }), 0.9, { m: ["th", "gl"], s: "138,64 138,148|124,151 186,151|150,148 180,148|152,142 178,142|154,136 176,136", t: "Hold the poles, arms almost straight, and lean in.|Push with strong, short steps.|Keep your back flat and your hips low.//Legs, glutes, heart" });
  add("Air bike", "s", (u) => { const x = 11 * Z(u), y = -11 * C(u), k = 9 * Z(u); return { h: [74, 88], t: 160, F: [91 + x, 124 + y], F2: [91 - x, 124 - y], H: [118 + k, 66], H2: [118 - k, 66], q: [[91 + x, 126 + y, 91 - x, 126 - y], [118 + k, 58, 120, 128], [118 - k, 58, 120, 128]], o: [[91, 126, 5], [146, 126, 20], [146, 126, 5]] }; }, 1, { m: ["th", "de"], s: "62,95 84,95|74,95 78,152|60,155 166,155|146,146 146,155", t: "Set the seat so your knee stays a little bent at the bottom.|Push with your legs and pull the handles together.|Go harder for more resistance.//Whole body, heart" });
  add("Recumbent bike", "s", (u) => { const x = 9 * Z(u), y = -9 * C(u); return { h: [66, 120], t: 202, F: [112 + x, 122 + y], F2: [112 - x, 122 - y], kd: [0, -1], ft: 150, a: [30, 60], q: [[112 + x, 124 + y, 112 - x, 124 - y]], o: [[112, 124, 5]] }; }, 1.2, { m: ["th"], s: "48,129 84,129|50,126 36,82|66,129 66,152|46,155 150,155|112,129 112,152|132,70 132,152|126,70 138,70", t: "Set the seat so your knee stays a little bent when far.|Push the pedals with an even speed.|Keep your back on the pad.//Thighs, heart" });
  add("Shadow boxing", "s", (u) => { const a = Math.max(0, Z(u)) ** 0.7, b = Math.max(0, -Z(u)) ** 0.7; return { h: [90, 97], t: 172 - 5 * a, F: [106, 150], F2: [76, 148], ft2: 50, a: [28 + 60 * a, 152 - 60 * a], a2: [28 + 60 * b, 152 - 60 * b] }; }, 1.1, { m: ["de"], t: "One foot in front, hands up by your chin.|Punch straight out, then bring the hand back quickly.|Change hands. Stay light on your feet.//Shoulders, core, heart" });
  add("Ski machine", "s", { ...stand, h: [94, 95], t: 172, a: [128, 160] }, { h: [82, 102], t: 134, n: 140, a: [-4, -16] }, { m: ["bk", "ab", "ua"], s: "146,155 146,6 128,6", p: ["cable:130,8", "grip"], t: "Stand with your hands above your head, elbows a little bent.|Bend at your hips and pull the handles down to your thighs.|Stand up tall and let your arms rise.//Back, triceps, abs, heart" });
  add("Swimming", "s", (u) => ({ h: [86, 104], t: 92, n: 92, a: [90 - 360 * u, 90 - 360 * u], a2: [270 - 360 * u, 270 - 360 * u], l: [-90 + 8 * Math.sin(3 * TAU * u), -92 + 8 * Math.sin(3 * TAU * u)], l2: [-90 - 8 * Math.sin(3 * TAU * u), -92 - 8 * Math.sin(3 * TAU * u)], ft: -90 }), 2.2, { nf: 1, m: ["bk", "de"], s: "8,96 24,92 40,96 56,92 72,96 88,92 104,96 120,92 136,96 152,92 168,96 184,92 192,94", t: "Stretch out long and flat in the water.|Reach one arm forward and pull the water back to your hip.|Kick with small moves. Turn your head to breathe.//Whole body, heart" });

  /* warm-up and stretches */
  add("Butt kicks", "s", (u) => { const a = Math.max(0, Z(u)), b = Math.max(0, -Z(u)); return { h: [95, 94 - 2 * Math.abs(Z(u))], t: 177, l: [4 - 10 * a, 2 - 128 * a], l2: [4 - 10 * b, 2 - 128 * b], a: [-30 * b + 20 * a, 80 - 30 * b], a2: [-30 * a + 20 * b, 80 - 30 * a], ft: 60, ft2: 60 }; }, 0.7, { m: ["th"], t: "Stand tall, feet under your hips.|Jog in place and kick your heels up to your glutes.|Keep your knees pointing down.//Back of the thighs, heart" });
  add("Chest opener", "f", { ...frontUp, a: [84, 86], as: [0.22, 0.12] }, { a: [100, 104], as: [1, 1] }, { m: ["ch", "de"], t: "Stand tall, arms straight in front of you, palms together.|Open your arms wide and squeeze your shoulder blades together.|Bring your arms slowly back to the front.//Chest, shoulders, upper back" });
  add("Arm swings", "f", (u) => { const s = 0.28 + 0.72 * C(u); return { ...frontUp, a: [92, 90], as: [s, s] }; }, 1.4, { m: ["ch", "de"], t: "Hold your arms straight out to the sides.|Swing them across your chest, like a hug.|Swing them open again. Change the top arm each time.//Chest, shoulders" });
  add("Torso twists", "f", (u) => { const s = Z(u); return { ...frontUp, F: [114, 150], sw: 14 - 5 * s * s, H: [103 + 11 * s, 76], HL: [97 + 11 * s, 76], ed: [1, 1] }; }, 2, { m: ["ab"], t: "Feet wide, hands together in front of your chest.|Turn your chest to one side.|Turn to the other side. Your hips stay forward.//Back, sides of the abs" });
  play("Inchworm", "s", seq([{ h: [38, 94.8], t: 180, H: [42, 96], F: [36, 149], ft: 60, kd: [0, 1], n: 180, ed: [0, -1] }, 0.6, 0], [{ h: [33, 95], t: 44, H: [66, 150], n: 30 }, 1.1, 0], [{ h: [58, 103], t: 66, H: [100, 150], n: 60 }, 0.8, 1], [{ h: [86, 125.2], t: 112.3, H: [126, 150], F: [35, 146], ft: 25, n: 108 }, 0.9, 1], [{}, 0.4, 1], [{ h: [58, 103], t: 66, H: [100, 150], F: [36, 149], n: 60 }, 0.8, 2], [{ h: [33, 95], t: 44, H: [66, 150], F: [36, 149], ft: 60, n: 30 }, 1.4, 2], [{ h: [38, 94.8], t: 180, H: [42, 96], n: 180 }, 1, 2]), { pic: 0.22, m: ["th", "ab"], t: "Stand tall, bend down and put your hands on the floor.|Walk your hands forward until your body is straight.|Walk back to your feet and stand up.//Back of the thighs, abs" });
  add("World's greatest stretch", "s", { h: [88, 124], t: 118, n: 122, F: [122, 150], F2: [48, 147], ft2: 40, a: [4, 4], H2: [130, 149] }, { a: [178, 180], n: 140 }, { m: ["th", "bk"], t: "Take a very long step, back leg straight, hands on the floor.|Turn your chest and lift one arm to the ceiling.|Bring it down slowly. Then change sides.//Hips, thighs, upper back" });
  add("Standing hamstring stretch", "s", { ...stand, H: [99, 96] }, { h: [84, 96], t: 60, n: 48, H: [109, 148] }, { k: "s", m: ["th"], t: "Stand with your feet together, knees soft.|Bend slowly at your hips and reach for your toes.|Hold and breathe. Do not bounce.//Back of the thighs" });
  add("Quad stretch", "s", { h: [95, 94.6], t: 180, F2: [96, 150], l: [0, -6], H: [96, 95], H2: [130, 72] }, { l: [-5, -165], H: [86, 95], ft: -150 }, { k: "s", m: ["th"], s: "134,30 134,155", t: "Stand near a wall and hold it with one hand.|Bend one knee and hold that foot behind you.|Hold and breathe, knees together. Then change legs.//Front of the thighs" });
  add("Calf stretch", "s", { h: [82, 96.5], t: 172, F: [70, 150], F2: [100, 150], H: [124, 72], ft: 84, kd: [1, 0] }, { h: [92, 102.5], t: 160, H: [140, 70], H2: [140, 70] }, { k: "s", m: ["sh"], s: "146,20 146,155", t: "Stand facing a wall, one foot well behind the other.|Lean forward. Keep your back heel down and that leg straight.|Hold and breathe. Then change legs.//Calves" });
  add("Hip flexor stretch", "s", { h: [80, 122], t: 180, l: [0, -90], ft: -90, F2: [114, 150], a: [16, 60] }, { h: [92, 125], l: [-25, -90], t: 184 }, { k: "s", m: ["th"], t: "Kneel on one knee, the other foot in front.|Move your hips forward, chest up.|Hold and breathe. Then change legs.//Front of the hips" });
  add("Doorway chest stretch", "s", { h: [89, 97], t: 180, F: [101, 150], F2: [78, 148], ft2: 60, a: [-90, 180], as: [0.05, 1] }, { h: [103, 99], F: [116, 150], as: [0.7, 1] }, { k: "s", m: ["ch"], s: "88,14 88,155", t: "Put your forearms on the sides of a doorway, elbows at shoulder height.|Step through until your chest stretches.|Hold and breathe. Keep your shoulders down.//Chest, front of the shoulders" });
  add("Cross-body shoulder stretch", "f", { ...frontUp, a: [6, 2], aL: [6, 2] }, { a: [-94, -92], aL: [22, -168] }, { k: "s", m: ["de"], t: "Stand tall with loose shoulders.|Bring one arm across your chest and pull it in with the other.|Hold and breathe. Then change arms.//Back of the shoulders" });
  add("Overhead triceps stretch", "f", { ...frontUp, a: [168, 180], HL: [94, 34] }, { a: [166, 334], HL: [116, 34] }, { k: "s", m: ["ua"], t: "Lift one arm straight up.|Drop that hand behind your head and pull the elbow in gently.|Hold and breathe. Then change arms.//Triceps" });
  add("Child's pose", "s", { h: [72, 122], t: 108, l: [0, -90], H: [112, 150], ed: [0, -1], ft: -90, n: 105 }, { h: [50, 133], t: 78, l: [52, -90], H: [129, 150], n: 72 }, { k: "s", m: ["lb", "bk"], t: "Go on your hands and knees.|Sit back on your heels and reach your arms forward.|Rest your forehead down and breathe slowly.//Back, hips" });
  add("Cobra stretch", "s", { h: [84, 148], t: 93, n: 92, l: [-90, -90], ft: -90, H: [116, 149], ed: [-0.3, -1], c: 0 }, { t: 134, n: 158, c: -5, H: [114, 149] }, { k: "s", m: ["ab"], t: "Lie on your belly, hands under your shoulders.|Push up slowly and lift your chest. Your hips stay down.|Hold and breathe. Stop if your back hurts.//Front of the body, lower back" });
  add("Seated hamstring stretch", "s", { h: [66, 147], t: 180, l: [90, 91], a: [30, 60], ft: 170 }, { t: 128, n: 124, a: [82, 80] }, { k: "s", m: ["th", "lb"], t: "Sit on the floor with your legs straight in front.|Bend forward from your hips and reach for your feet.|Hold and breathe. Do not bounce.//Back of the thighs" });
  add("Butterfly stretch", "f", { h: [100, 138], t: 180, F: [104, 151], ls: [0.9, 0.95], kd: [1, 0], H: [104, 141], ed: [1, 0] }, { h: [100, 139.5], tl: 34, hl: 11 }, { k: "s", m: ["th"], t: "Sit with the bottoms of your feet together.|Let your knees drop to the sides and lean forward a little.|Hold and breathe. Do not push your knees down hard.//Inner thighs" });
  add("Neck stretch", "f", { ...frontUp, n: 180, a: [6, 3] }, { n: 142 }, { k: "s", m: ["ne"], t: "Stand or sit tall with loose shoulders.|Let your ear drop towards your shoulder.|Hold and breathe. Then change sides. Never pull hard.//Neck" });

  /* ---------- time ---------- */
  const PLAN = { u: [0.6, 1.2, 0.7, 1.9], d: [0.6, 1.9, 0.4, 1.2], s: [0.8, 1.3, 4, 1.3], f: [0.15, 0.6, 0.15, 0.7] },
    soft = (x) => (1 - Math.cos(Math.PI * x)) / 2;
  /* the pose after t seconds, and which step it belongs to (0 to 2, or -1 in a loop) */
  function at(mv, t) {
    if (mv.loop) {
      const pose = mv.loop((t / mv.sec) % 1);
      return { pose, step: pose.step ?? -1 };
    }
    const p = PLAN[mv.k], T = p.reduce((a, b) => a + b);
    let x = t % T;
    const L = (f) => lerp(mv.A, mv.B, f);
    if (x < p[0]) return { pose: L(0), step: 0 };
    if ((x -= p[0]) < p[1]) return { pose: L(soft(x / p[1])), step: 1 };
    if ((x -= p[1]) < p[2]) return { pose: L(1), step: mv.k === "s" ? 2 : 1 };
    x -= p[2];
    return { pose: L(1 - soft(x / p[3])), step: mv.k === "s" ? 0 : 2 };
  }
  /* movements that end alike: their small picture shows the start */
  for (const n of ["Arnold press", "Reverse curl", "Split squat", "Reverse-grip push-down", "Rope hammer curl", "Zottman curl", "Hack squat"]) X[n] = { ...X[n], pic: 0 };
  for (const [n, u] of [["Butt kicks", 0.25], ["Jumping jacks", 0.5], ["Alternating dumbbell curl", 0.25], ["Swimming", 0.1]]) X[n].pic = u;
  const small = {};
  return {
    names: Object.keys(X),
    get: (n) => (Object.hasOwn(X, n) ? X[n] : null),
    /* one picture of the exercise after t seconds */
    frame(n, t) {
      const { pose, step } = at(X[n], t);
      return { svg: paint(X[n], pose).svg, step };
    },
    /* a small still picture, cut to the figure, for the lists */
    thumb(n) {
      if (small[n]) return small[n];
      const mv = X[n], L = mv.loop ? mv.sec * (mv.pic ?? (["Leg swings", "High knees"].includes(n) ? 0.25 : 0)) : PLAN[mv.k][0] * 0.5 + (mv.pic === 0 ? 0 : PLAN[mv.k][0] * 0.5 + PLAN[mv.k][1]),
        { svg, J } = paint(mv, at(mv, L).pose, true),
        pts = ["arm", "armL", "arm2", "leg", "legL", "leg2"].flatMap((k) => (J[k] ? [J[k].m, J[k].e] : [])).concat([J.hip, J.sc, [J.head[0] - 6, J.head[1] - 6], [J.head[0] + 6, J.head[1] + 6]]),
        lo = [0, 1].map((i) => Math.min(...pts.map((p) => p[i])) - 7), hi = [0, 1].map((i) => Math.max(...pts.map((p) => p[i])) + 7),
        w = Math.max(hi[0] - lo[0], hi[1] - lo[1], 84);
      return (small[n] = `<svg class="move thumb" viewBox="${n1((lo[0] + hi[0] - w) / 2)} ${n1((lo[1] + hi[1] - w) / 2)} ${n1(w)} ${n1(w)}" aria-hidden="true">${svg}</svg>`);
    },
    /* the two ends of the movement, for people who switch animations off */
    ends(n) {
      const mv = X[n], far = (a, b) => { const [p, q] = [a, b].map((u) => joints(mv.loop(u), mv.v === "f")); return ["arm", "leg", "head"].reduce((t, k) => t + Math.hypot(...[0, 1].map((i) => (p[k].e || p[k])[i] - (q[k].e || q[k])[i])), 0); };
      if (mv.loop) return (far(0, 0.5) >= far(0.25, 0.75) ? [0, 0.5] : [0.25, 0.75]).map((u) => u * mv.sec);
      return [0, PLAN[mv.k][0] + PLAN[mv.k][1]];
    },
    _: { X, at, joints },
  };
})();
