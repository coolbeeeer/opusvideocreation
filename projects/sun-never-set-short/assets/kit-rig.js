/* kit-kola.js: core helpers and the character rig for "Did Soviet scientists drill into hell?".
   Load after kit.js and kit-plus.js; kit-kola-world.js (sets and props) loads after this file.
   Seek-safe: everything is built once and redrawn from numbers the scene computes from the timeline time.

   Colour rule: the legend burns red; the real hole is cold Arctic blue, and it turns warm only where the rock
   really heats up.

   KO.stage(R, p, bg)        screen background, a camera-driven world, a screen overlay, a UI layer
   KO.person(parents, p, o)  front-facing character: head that turns (three-quarter), eyes with lids, brows, mouth
                             shapes, hats and hair; torso with outfits; two-bone IK arms; hands with a palm, four
                             fingers and a thumb (KO.hand); optional legs with IK knees and boots
   KO.hand(parent, L, o)     a hand: per-finger curl and spread, thumb curl, palm or back toward camera, a slot for
                             a held prop between the palm and the fingers
   KO.POSE                   hand poses: open, relax, fist, point, grip, pinch, thumb, wave, claw, flat
   KO.pill(ui, o)            pill badges: yellow = number, teal = mechanism, cream = date
*/
(function () {
  const K = window.KIT, f = K.f;
  const KO = (window.RIG = {});
  const sm = (x) => x * x * (3 - 2 * x), cl = (x) => Math.max(0, Math.min(1, x));
  KO.sm = sm; KO.cl = cl; KO.f = f;
  KO.lerp = (a, b, u) => a + (b - a) * u;
  KO.ramp = (t, a, b) => (b <= a ? (t >= a ? 1 : 0) : sm(cl((t - a) / (b - a))));
  KO.pulse = (t, a, up, hold, down) => KO.ramp(t, a, a + up) * (1 - KO.ramp(t, a + up + hold, a + up + hold + down));
  KO.keys = (KS, t) => {
    if (t <= KS[0][0]) return KS[0].slice(1);
    for (let i = 0; i < KS.length - 1; i++) if (t <= KS[i + 1][0]) {
      const u = sm(cl((t - KS[i][0]) / (KS[i + 1][0] - KS[i][0])));
      return KS[i].slice(1).map((v, k) => v + (KS[i + 1][k + 1] - v) * u);
    }
    return KS[KS.length - 1].slice(1);
  };
  /* overshooting ease for pops: 0 -> 1 with a little bounce */
  KO.back = (u, s = 1.7) => { u = cl(u); const v = u - 1; return 1 + v * v * ((s + 1) * v + s); };
  /* a gesture with anticipation and overshoot: dips to -a just before t0, rises to 1 over dur with an overshoot */
  KO.gest = (t, t0, dur = 0.35, a = 0.12) => {
    if (t < t0 - 0.14) return 0;
    if (t < t0) return -a * Math.sin(Math.PI * 0.5 * (t - (t0 - 0.14)) / 0.14);
    const u = cl((t - t0) / dur);
    return -a + (1 + a) * KO.back(u, 2.2);
  };
  /* gesture in, hold, out */
  KO.gio = (t, t0, t1, dur = 0.35) => KO.gest(t, t0, dur) * (1 - KO.ramp(t, t1, t1 + dur));
  /* ---- motion v2 (fridge film): no overshoot whips, arcs instead of straight lines, staggered fingers ----
     smootherstep: zero velocity and acceleration at both ends (moves start and land softly) */
  const ss = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  KO.ss = ss;
  /* keyed values with holds: keys [[t, v0, v1, ...], ...]; each move eases over its own interval */
  KO.kv = (KS, t, ease = ss) => {
    if (t <= KS[0][0]) return KS[0].slice(1);
    for (let i = 0; i < KS.length - 1; i++) if (t <= KS[i + 1][0]) {
      const u = ease((t - KS[i][0]) / Math.max(1e-6, KS[i + 1][0] - KS[i][0]));
      return KS[i].slice(1).map((v, k) => v + (KS[i + 1][k + 1] - v) * u);
    }
    return KS[KS.length - 1].slice(1);
  };
  /* a hand path: keys [[t, x, y, arc?]]; between keys the hand travels on an arc (arc = sideways bulge as a share
     of the distance, sign picks the side) and lands with a 3 % settle, like a real reach */
  KO.path = (KS, t) => {
    if (t <= KS[0][0]) return [KS[0][1], KS[0][2]];
    for (let i = 0; i < KS.length - 1; i++) if (t <= KS[i + 1][0]) {
      const a = KS[i], b = KS[i + 1], raw = cl((t - a[0]) / Math.max(1e-6, b[0] - a[0])), u = ss(raw);
      const dx = b[1] - a[1], dy = b[2] - a[2], d = Math.hypot(dx, dy) || 1, arc = (b[3] ?? 0.12) * d * Math.sin(Math.PI * u);
      const settle = 0.03 * Math.sin(Math.PI * cl((raw - 0.7) / 0.3)) * (raw > 0.7 ? 1 : 0);
      return [a[1] + dx * (u + settle) - dy / d * arc, a[2] + dy * (u + settle) + dx / d * arc];
    }
    const z = KS[KS.length - 1];
    return [z[1], z[2]];
  };
  KO.lerpAng = (a, b, u) => { let d = ((b - a) % 360 + 540) % 360 - 180; return a + d * u; };
  /* hand poses over time: keys [[t, pose], ...]; each change blends over `dur`, the fingers one after another
     (index first when closing, little finger first when opening), with a faint idle drift so hands never freeze */
  KO.poseAt = (KS, t, o = {}) => {
    const dur = o.dur || 0.22, stag = o.stag ?? 0.035, seed = o.seed || 0;
    const P = (q) => (typeof q === "string" ? KO.POSE[q] : q);
    const c = [0, 0, 0, 0, 0];
    let spread = 0;
    for (let f2 = 0; f2 < 5; f2++) {
      let cur = P(KS[0][1]).c[f2], sp = P(KS[0][1]).spread;
      for (let i = 1; i < KS.length; i++) {
        const A2 = P(KS[i - 1][1]), B2 = P(KS[i][1]), closing = B2.c[f2] > A2.c[f2];
        const delay = (f2 === 4 ? 0.5 : closing ? f2 : 3 - f2) * stag;
        const u = ss((t - KS[i][0] - delay) / dur);
        if (u <= 0) break;
        cur = A2.c[f2] + (B2.c[f2] - A2.c[f2]) * u; sp = A2.spread + (B2.spread - A2.spread) * u;
        if (u < 1) break;
      }
      c[f2] = cur + 0.025 * Math.sin(t * 1.3 + f2 * 0.9 + seed);
      if (f2 === 0) spread = sp;
    }
    return { c, spread: spread + 0.03 * Math.sin(t * 0.9 + seed) };
  };
  /* the voice's mouth shapes at film time T (lipsync.py): { open, oh } */
  KO.talk = (T) => {
    const M = window.MOUTH;
    if (!M) return { open: 0, oh: 0 };
    const x = T * M.fps, i = Math.floor(x), u = x - i, at = (arr) => (arr[i] ?? 0) * (1 - u) + (arr[i + 1] ?? 0) * u;
    return { open: at(M.open), oh: at(M.round) };
  };
  /* smooth deterministic wobble in -1..1 */
  KO.wob = (t, seed = 1, sp = 1) => 0.55 * Math.sin(t * 1.13 * sp + seed * 1.7) + 0.3 * Math.sin(t * 2.31 * sp + seed * 4.1) + 0.15 * Math.sin(t * 3.77 * sp + seed * 0.3);
  /* automatic blinks: a blink every 2.2-4.6 s (seeded), plus forced ones at `extra` times. returns lid closure 0..1 */
  KO.blink = (t, seed = 1, extra = []) => {
    const R = K.rng(seed * 7919 + 3);
    let tb = 0.6 + R() * 1.6, m = 0;
    while (tb < t + 1) { m = Math.max(m, KO.pulse(t, tb, 0.05, 0.04, 0.1)); tb += 2.2 + R() * 2.4; }
    for (const b of extra) m = Math.max(m, KO.pulse(t, b, 0.05, 0.04, 0.1));
    return m;
  };
  /* eye darts: small jumps of gaze every 0.7-1.9 s around (0, 0); returns [lx, ly] */
  KO.dart = (t, seed = 1, amp = 0.25) => {
    const R = K.rng(seed * 104729 + 11);
    let t0 = 0, x0 = 0, y0 = 0, x1 = (R() - 0.5) * 2 * amp, y1 = (R() - 0.5) * amp;
    let t1 = 0.7 + R() * 1.2;
    while (t1 < t) { t0 = t1; x0 = x1; y0 = y1; x1 = (R() - 0.5) * 2 * amp; y1 = (R() - 0.5) * amp; t1 += 0.7 + R() * 1.2; }
    const u = sm(cl((t - t0) / 0.07));
    return [x0 + (x1 - x0) * u * (t >= t0 ? 1 : 0), y0 + (y1 - y0) * u * (t >= t0 ? 1 : 0)];
  };
  KO.breath = (t, period = 3.6, ph = 0) => 0.5 - 0.5 * Math.cos((t + ph) * 2 * Math.PI / period);
  const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  KO.mix = (a, b, t) => "#" + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * cl(t)).toString(16).padStart(2, "0")).join("");

  // Nunito Black advance widths (em), measured from the font file with fontTools: lay out text without the browser
  KO.ADV = {"a":0.568,"b":0.62,"c":0.484,"d":0.62,"e":0.555,"f":0.402,"g":0.626,"h":0.606,"i":0.281,"j":0.287,"k":0.58,"l":0.348,"m":0.902,"n":0.606,"o":0.602,"p":0.62,"q":0.62,"r":0.434,"s":0.496,"t":0.426,"u":0.601,"v":0.542,"w":0.868,"x":0.572,"y":0.541,"z":0.487,"A":0.763,"B":0.702,"C":0.688,"D":0.786,"E":0.636,"F":0.611,"G":0.765,"H":0.786,"I":0.322,"J":0.488,"K":0.729,"L":0.585,"M":0.948,"N":0.792,"O":0.802,"P":0.676,"Q":0.802,"R":0.705,"S":0.637,"T":0.644,"U":0.775,"V":0.748,"W":1.088,"X":0.731,"Y":0.692,"Z":0.629,"0":0.6,"1":0.6,"2":0.6,"3":0.6,"4":0.6,"5":0.6,"6":0.6,"7":0.6,"8":0.6,"9":0.6," ":0.286,"?":0.478,".":0.268,",":0.268,";":0.268,":":0.268,")":0.334,"(":0.334,"'":0.234,"!":0.322,"-":0.398,"%":0.9,"°":0.4};
  KO.width = (s, size) => [...s].reduce((w, ch) => w + (KO.ADV[ch] ?? 0.58), 0) * size;

  KO.C = {
    ink: "#141433",
    pill: { yellow: ["#ffd23f", "#1b1f4d", "#c99f17"], teal: ["#13a1a6", "#ffffff", "#0b6a6e"], cream: ["#fff1d6", "#1b1f4d", "#d8c49c"] },
    legend: { sky: "#2a0b1e", deep: "#12030c", rock: ["#4a1424", "#5a1a2a", "#6a1f30", "#7a2636"], fire: "#ff5a2a", ember: "#ffb03c" },
    arctic: { sky1: "#13254f", sky2: "#2b4f8e", snow: "#dfe9fb", snowSh: "#a9bde6", hill1: "#2e4a86", hill2: "#22396c", steel: "#8aa2cc", steelSh: "#5f789f" },
    rock: ["#33407a", "#3a4686", "#414d8e", "#4a5196", "#56559a", "#62589c", "#6f5a9a", "#7e5b94", "#8a5b8c", "#985e82", "#a6627a", "#b46a70", "#c27566"],
  };

  // ------------------------------------------------------------------ stage
  KO.defs = (defs, p) => {
    const rg = (id, stops, o = {}) => {
      const g = K.el("radialGradient", Object.assign({ id: `${p}-${id}`, cx: 0.5, cy: 0.5, r: 0.5 }, o), defs);
      stops.forEach(([of, c, a]) => K.el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, g));
      return g;
    };
    const glow = (id, c, c2) => rg(id, [[0, "#ffffff", 0.95], [0.12, c, 0.85], [0.4, c2 || c, 0.35], [0.72, c2 || c, 0.08], [1, c2 || c, 0]]);
    glow("warm", "#ffcf6e", "#ff9d4d");
    glow("gold", "#ffe08a", "#ffb43c");
    glow("cool", "#8fd8ff", "#4f8de6");
    glow("teal", "#9ff7f0", "#20b8b0");
    glow("red", "#ff9b7a", "#ff3a2a");
    glow("fire", "#ffd27a", "#ff4a1a");
    glow("green", "#b8ffcf", "#3fdc8a");
    glow("white", "#ffffff", "#c9dcff");
    rg("soft", [[0, "#ffffff", 0.5], [1, "#ffffff", 0]]);
    rg("shadow", [[0, "#0a0a24", 0.55], [0.65, "#0a0a24", 0.22], [1, "#0a0a24", 0]]);
    rg("facelight", [[0, "#ff9a6a", 0.8], [0.45, "#ff5a3a", 0.35], [1, "#ff3a2a", 0]], { cx: 0.5, cy: 1.05, r: 0.85 });
    rg("screenlight", [[0, "#cfe8ff", 0.75], [0.5, "#8fc0ff", 0.3], [1, "#8fc0ff", 0]], { cx: 0.5, cy: 1.05, r: 0.85 });
    rg("fridgelight", [[0, "#eaf6ff", 0.8], [0.45, "#a8d8ff", 0.35], [1, "#a8d8ff", 0]], { cx: 0.5, cy: 0.38, r: 0.9 });
  };
  KO.stage = (R, p, bg) => {
    const W = 1080, H = 1920;
    const stage = document.createElement("div");
    stage.className = "stage";
    stage.style.cssText = `position:absolute;inset:0;overflow:hidden;background:${bg[bg.length - 1]}`;
    R.appendChild(stage);
    const svg = K.el("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: "position:absolute;inset:0;overflow:hidden" });
    stage.appendChild(svg);
    const defs = K.el("defs", {}, svg);
    KO.defs(defs, p);
    const g = K.el("linearGradient", { id: `${p}-bg`, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    bg.forEach((c, i) => K.el("stop", { offset: i / Math.max(1, bg.length - 1), "stop-color": c }, g));
    const bgRect = K.el("rect", { x: 0, y: 0, width: W, height: H, fill: `url(#${p}-bg)` }, svg);
    const world = K.g(svg, { "data-layout-allow-overflow": "true" }), over = K.g(svg, { "data-layout-allow-overflow": "true" });
    const ui = document.createElement("div");
    ui.className = "ui";
    ui.style.cssText = "position:absolute;inset:0;";
    stage.appendChild(ui);
    return { W, H, p, stage, svg, defs, bgRect, world, over, ui };
  };
  KO.cam = (g, c) => g.setAttribute("transform", `translate(${f(540 + (c.sx || 0))},${f(960 + (c.sy || 0))}) rotate(${f(c.rot || 0)}) scale(${Math.round(c.s * 10000) / 10000}) translate(${f(-c.px)},${f(-c.py)})`);
  KO.toScreen = (c, x, y) => [(x - c.px) * c.s + 540 + (c.sx || 0), (y - c.py) * c.s + 960 + (c.sy || 0)];
  KO.glow = (parent, p, r, color = "warm") => {
    const e = K.el("circle", { r: f(r), fill: `url(#${p}-${color})`, opacity: 0 }, parent);
    return { e, set: (x, y, k, rr) => { e.setAttribute("cx", f(x)); e.setAttribute("cy", f(y)); e.setAttribute("r", f((rr || r) * (0.6 + 0.4 * cl(k)))); e.setAttribute("opacity", f(cl(k))); } };
  };
  KO.text = (parent, s, x, y, size, o = {}) => {
    const e = K.el("text", { x: f(x), y: f(y), "font-family": "Nunito, sans-serif", "font-weight": o.w || 900, "font-size": size, fill: o.fill || KO.C.ink, "text-anchor": o.anchor || "start" }, parent);
    if (o.ignore) e.setAttribute("data-layout-ignore", "true");
    if (o.edge) e.setAttribute("data-layout-allow-safe-zone", "true");
    if (o.ls) e.setAttribute("letter-spacing", o.ls);
    if (o.stroke) { e.setAttribute("stroke", o.stroke); e.setAttribute("stroke-width", o.sw || 8); e.setAttribute("paint-order", "stroke"); e.setAttribute("stroke-linejoin", "round"); }
    e.textContent = s;
    return e;
  };
  KO.starD = (cx, cy, n, r1, r2, rot = 0) => "M " + K.star(cx, cy, n, r1, r2, rot).split(" ").join(" L ") + " Z";
  KO.bar = (parent, x, y, w, h = 14, fill = "#c3cce6") => K.el("rect", { x: f(x), y: f(y - h / 2), width: f(w), height: f(h), rx: f(h / 2), fill }, parent);
  /* a closed outline from its right half (x >= 0, listed top to bottom); mirrored to make the left half */
  const sym = (half) => half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
  KO.sym = sym;
  const taper = (a, ra, b, rb) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
    // both end caps bulge outward (sweep flag 0); with flag 1 they bit into the limb, and the knee disc (r 31) left
    // a 1-unit ring of background showing round each knee
    return `M ${f(a[0] + nx * ra)} ${f(a[1] + ny * ra)} L ${f(b[0] + nx * rb)} ${f(b[1] + ny * rb)} A ${f(rb)} ${f(rb)} 0 0 0 ${f(b[0] - nx * rb)} ${f(b[1] - ny * rb)} L ${f(a[0] - nx * ra)} ${f(a[1] - ny * ra)} A ${f(ra)} ${f(ra)} 0 0 0 ${f(a[0] + nx * ra)} ${f(a[1] + ny * ra)} Z`;
  };
  KO.taper = taper;
  /* two-bone IK: shoulder S, target H, bone lengths, bend side (+1 / -1). returns [elbow, wrist] */
  const ik = (S, H, l1, l2, out) => {
    let dx = H[0] - S[0], dy = H[1] - S[1], d = Math.hypot(dx, dy);
    const reach = (l1 + l2) * 0.995, dmin = (l1 + l2) * 0.3;   // a folded arm can't bring the wrist closer than this
    if (d > reach) { dx *= reach / d; dy *= reach / d; d = reach; }
    if (d < dmin) { if (d < 1e-3) { dx = 0; dy = 1; d = 1; } dx *= dmin / d; dy *= dmin / d; d = dmin; }
    const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d || 1))));
    const th = Math.atan2(dy, dx) + out * a;
    return [[S[0] + Math.cos(th) * l1, S[1] + Math.sin(th) * l1], [S[0] + dx, S[1] + dy]];
  };
  KO.ik = ik;
  /* 3D two-bone IK. S shoulder, H wrist target, l1/l2 bone lengths, pole = the direction the elbow points.
     The elbow is placed on the side of the shoulder-wrist line given by the pole, so the forearm always folds
     the anatomical way (toward the front of the upper arm); it can never bend inward or backward.
     Returns [elbow, wrist] in 3D; the wrist stops short when the target is out of reach. */
  const ik3 = (S, H, l1, l2, pole, fallback) => {
    const d = [H[0] - S[0], H[1] - S[1], H[2] - S[2]], L = Math.hypot(d[0], d[1], d[2]) || 1e-6;
    const Lc = Math.min(Math.max(L, (l1 + l2) * 0.3), (l1 + l2) * 0.995);
    const n = d.map((v) => v / L), W = [S[0] + n[0] * Lc, S[1] + n[1] * Lc, S[2] + n[2] * Lc];
    const a = (l1 * l1 - l2 * l2 + Lc * Lc) / (2 * Lc), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    let q = pole.slice(), pd = q[0] * n[0] + q[1] * n[1] + q[2] * n[2];
    q = [q[0] - pd * n[0], q[1] - pd * n[1], q[2] - pd * n[2]];
    let ql = Math.hypot(q[0], q[1], q[2]);
    // the pole lies along the arm: its direction is undefined, so lean on the fallback (fallback = 6th arg, default down)
    if (ql < 0.35) {
      const fb = fallback || [0, 1, 0], fd = fb[0] * n[0] + fb[1] * n[1] + fb[2] * n[2];
      const r = [fb[0] - fd * n[0], fb[1] - fd * n[1], fb[2] - fd * n[2]], rl = Math.hypot(r[0], r[1], r[2]) || 1, k = 1 - ql / 0.35;
      q = [q[0] / (ql || 1) * (1 - k) + r[0] / rl * k, q[1] / (ql || 1) * (1 - k) + r[1] / rl * k, q[2] / (ql || 1) * (1 - k) + r[2] / rl * k];
      ql = Math.hypot(q[0], q[1], q[2]) || 1;
    }
    q = q.map((v) => v / ql);
    return [[S[0] + n[0] * a + q[0] * h, S[1] + n[1] * a + q[1] * h, S[2] + n[2] * a + q[2] * h], W];
  };
  KO.ik3 = ik3;

  // ------------------------------------------------------------------ pill badges (HTML)
  KO.pill = (ui, o) => {
    const [bg, fg, drop] = KO.C.pill[o.kind || "yellow"], size = o.size || 60;
    const el = document.createElement("div");
    el.style.cssText = `position:absolute;left:${o.x}px;top:${o.y}px;opacity:0;white-space:nowrap;`;
    el.innerHTML = `<div style="background:${bg};color:${fg};font:900 ${size}px/1 Nunito,sans-serif;padding:${Math.round(size * 0.26)}px ${Math.round(size * 0.55)}px ${Math.round(size * 0.3)}px;border-radius:${size}px;box-shadow:0 ${Math.round(size * 0.12)}px 0 ${drop};display:flex;align-items:center;gap:${Math.round(size * 0.24)}px">${o.text}</div>`;
    ui.appendChild(el);
    el.style.transform = "translate(-50%,-50%) scale(0.5)";
    return { el, set: (k) => { const kk = cl(k); el.style.opacity = f(Math.min(1, kk * 3)); el.style.transform = `translate(-50%,-50%) scale(${f(kk <= 0 ? 0.5 : 0.5 + 0.5 * KO.back(kk))})`; } };
  };
  KO.pillK = (t, t0, t1 = 1e9) => cl((t - t0) / 0.28) * (1 - KO.ramp(t, t1, t1 + 0.2));
  /* a pill whose text flips (scaleY through 0) when the value changes; vals = [[t, html], ...] */
  KO.flipPill = (ui, o, vals) => {
    const pl = KO.pill(ui, Object.assign({}, o, { text: '<span class="v"></span>' }));
    const v = pl.el.querySelector(".v"), inner = pl.el.firstChild;
    pl.at = (t) => {
      let i = 0;
      for (let k = 0; k < vals.length; k++) if (t >= vals[k][0]) i = k;
      const t0 = vals[i][0], u = cl((t - t0) / 0.24);
      const flipping = i > 0 && u < 1;
      v.innerHTML = flipping && u < 0.5 ? vals[i - 1][1] : vals[i][1];
      inner.style.transform = flipping ? `scaleY(${f(Math.abs(Math.cos(Math.PI * u)))})` : "";
    };
    return pl;
  };
  /* the title as HTML words laid out with the measured widths; words light while spoken.
     lines: [{ y (baseline), size, items: [[text, key, endColor], ...], color }]. */
  KO.title = (ui, lines, o = {}) => {
    const ink = o.ink || "#120f38", CX = o.cx || 504, hot = o.hot || "#ffc95a", glowRGB = o.glow || "255,120,50";
    const outline = (px) => [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1], [-1, 0], [1, 0]].map(([x, y]) => `${x * px}px ${y * px}px 0 ${ink}`).join(",");
    const words = [];
    lines.forEach((L) => {
      const z = L.size, gap = z * KO.ADV[" "], ws = L.items.map(([s]) => KO.width(s, z));
      let x = CX - (ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1)) / 2;
      L.items.forEach(([s, key, endCol], i) => {
        const el = document.createElement("div");
        el.textContent = s;
        el.style.cssText = `position:absolute;left:${f(x)}px;top:${f(L.y - 0.829 * z)}px;font:900 ${z}px/1 Nunito,sans-serif;white-space:nowrap;color:${L.color || "#fff1d6"};transform-origin:${f(ws[i] / 2)}px ${f(0.48 * z)}px;`;
        ui.appendChild(el);
        words.push({ el, key, size: z, base: L.color || "#fff1d6", end: endCol || L.color || "#fff1d6", outline: outline(Math.max(4, z * 0.055)) });
        x += ws[i] + gap;
      });
    });
    const api = { words };
    api.update = (t, times, fade) => {
      for (const w of words) {
        const tw = times[w.key], k = tw === undefined ? 0 : KO.ramp(t, tw - 0.04, tw + 0.08) * (1 - KO.ramp(t, tw + 0.35, tw + 0.85));
        const settled = tw !== undefined && t > tw + 0.5 ? KO.ramp(t, tw + 0.5, tw + 0.9) : 0;
        const base = KO.mix(w.base, w.end, settled);
        w.el.style.color = KO.mix(base, hot, k);
        w.el.style.textShadow = w.outline + `,0 0 ${f(34 * k)}px rgba(${glowRGB},${f(0.9 * k)})`;
        w.el.style.transform = `scale(${f(1 + 0.06 * k)})`;
        w.el.style.opacity = f(fade);
      }
    };
    return api;
  };

  // ------------------------------------------------------------------ hands
  /* Finger curl is drawn as a 2.5D projection: each finger has two segments that fold toward the camera (palm
     view) or away from it (back view). Folded tips cross the palm in the palm view and hide behind it in the back
     view, so a fist reads as a fist from either side. Hand-local frame: wrist at (0, 0), fingers toward -y.
     curls: [index, middle, ring, little, thumb] 0 straight .. 1 curled; spread 0 together .. 1 natural .. 1.6 fanned */
  KO.POSE = {
    open: { c: [0, 0, 0, 0, 0], spread: 1.25 },
    relax: { c: [0.3, 0.36, 0.42, 0.48, 0.3], spread: 0.4 },
    flat: { c: [0, 0, 0, 0, 0.15], spread: 0.25 },
    fist: { c: [1, 1, 1, 1, 0.85], spread: 0.4 },
    point: { c: [0, 1, 1, 1, 0.8], spread: 0.5 },
    grip: { c: [0.82, 0.86, 0.9, 0.92, 0.62], spread: 0.35 },
    pinch: { c: [0.5, 0.72, 0.84, 0.9, 0.5], spread: 0.45 },
    thumb: { c: [1, 1, 1, 1, -0.25], spread: 0.4 },
    wave: { c: [0, 0, 0.05, 0.1, 0], spread: 1.45 },
    claw: { c: [0.55, 0.55, 0.6, 0.62, 0.35], spread: 1.5 },
    peace: { c: [0, 0, 1, 1, 0.8], spread: 1.3 },
    cup: { c: [0.35, 0.38, 0.4, 0.44, 0.3], spread: 0.35 },
  };
  KO.poseMix = (a, b, u) => {
    const A = typeof a === "string" ? KO.POSE[a] : a, B = typeof b === "string" ? KO.POSE[b] : b;
    return { c: A.c.map((v, i) => v + (B.c[i] - v) * u), spread: A.spread + (B.spread - A.spread) * u };
  };
  KO.hand = (parent, L, o = {}) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" });   // a hand turns about the wrist, not its centre
    const behind = K.g(g), slotB = K.g(g), palmG = K.g(g), slot = K.g(g), front = K.g(g);
    const skin = L.skin, shade = L.skinShade, hi = L.skinHi;
    const sep = KO.mix(skin, shade, 0.75);
    const palm = K.el("path", { fill: skin, stroke: sep, "stroke-width": 2, "stroke-linejoin": "round" }, palmG);
    const palmSh = K.el("path", { fill: shade, opacity: 0.28 }, palmG);
    const pad = K.el("ellipse", { rx: 9, ry: 13, fill: shade, opacity: 0 }, palmG);
    const palmLine = K.el("path", { fill: "none", stroke: shade, "stroke-width": 3.2, "stroke-linecap": "round", opacity: 0.7 }, palmG);
    const knuck = K.el("path", { fill: "none", stroke: shade, "stroke-width": 2.6, "stroke-linecap": "round", opacity: 0.6 }, palmG);
    const mk = (par) => ({ u: K.el("path", { fill: "none", stroke: sep, "stroke-linecap": "round", "stroke-linejoin": "round" }, par), s: K.el("path", { fill: "none", stroke: skin, "stroke-linecap": "round", "stroke-linejoin": "round" }, par) });
    // four fingers + thumb, each with a proximal and a distal part in front and behind layers
    const F = [0, 1, 2, 3, 4].map(() => ({ pF: mk(front), dF: mk(front), dB: mk(behind), pB: mk(behind) }));
    const nails = [0, 1, 2, 3, 4].map(() => K.el("ellipse", { rx: 2.6, ry: 3.2, fill: hi, opacity: 0 }, front));
    const BASE = [[14.5, -38, 34, 11.2, 8], [5, -41, 37.5, 11.6, 2], [-4.6, -39, 34.5, 11.2, -5], [-13.8, -34, 27.5, 9.8, -13]];
    const api = { g, slot, slotB, x: 0, y: 0, ang: 0, s: 1, sx: 1, pose: "relax", palm: false, ts: 1, flipY: false };
    const seg = (P, d, w, a, b) => {
      if (!d) { P.u.setAttribute("d", ""); P.s.setAttribute("d", ""); return; }
      const D = `M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}`;
      P.u.setAttribute("d", d ? D : ""); P.s.setAttribute("d", d ? D : "");
      P.u.setAttribute("stroke-width", f(w + 2)); P.s.setAttribute("stroke-width", f(w));
    };
    api.update = () => {
      const P = typeof api.pose === "string" ? KO.POSE[api.pose] : api.pose, ts = api.ts >= 0 ? 1 : -1, pv = !!api.palm;
      g.setAttribute("transform", `translate(${f(api.x)},${f(api.y)}) rotate(${f(api.ang)}) scale(${f(api.s * api.sx)},${f(api.s)})`);
      // palm: wider at the knuckles, narrow at the wrist; a little bulge on the thumb side
      const sp = P.spread;
      const pts = [[-13 * ts, 6], [13 * ts, 6], [19 * ts, -12], [22 * ts, -30], [16 * ts, -41], [0, -44], [-14 * ts, -40], [-21 * ts, -30], [-18 * ts, -12]];
      palm.setAttribute("d", K.smooth(pts, true));
      palmLine.setAttribute("d", pv ? `M ${f(-15 * ts)} -24 Q ${f(0)} ${f(-16)} ${f(12 * ts)} -28` : "");
      palmSh.setAttribute("d", `M ${f(-13 * ts)} 6 L ${f(-18 * ts)} -12 L ${f(-21 * ts)} -30 L ${f(-14 * ts)} -40 Q ${f(-8 * ts)} -20 ${f(-6 * ts)} 6 Z`);
      pad.setAttribute("cx", f(11 * ts)); pad.setAttribute("cy", -12); pad.setAttribute("opacity", pv ? 0.22 : 0);
      knuck.setAttribute("d", "");
      const kd = [];
      for (let i = 0; i < 4; i++) {
        const [bx, by, len, w, a0] = BASE[i], c = cl(P.c[i]);
        const a = (a0 * sp + (i === 0 ? 2 : 0)) * Math.PI / 180;
        const ux = Math.sin(a) * ts, uy = -Math.cos(a);
        const th1 = c * 82 * Math.PI / 180, th2 = th1 + c * 98 * Math.PI / 180;
        const l1 = len * 0.56 * Math.cos(th1), l2 = len * 0.44 * Math.cos(th2);
        const b = [bx * ts, by + 2], j = [b[0] + ux * l1, b[1] + uy * l1];
        // folded tips drift toward the middle of the palm
        const conv = c * (0 - b[0]) * 0.18;
        const tip = [j[0] + ux * l2 + conv, j[1] + uy * l2];
        const Fi = F[i], fold = l2 < 0;
        const wN = w * (1 - 0.1 * c);
        if (pv) {   // palm toward camera: everything in front; folded tips cross the palm
          seg(Fi.pF, true, wN, b, j); seg(Fi.dF, true, wN * 0.96, j, tip); seg(Fi.dB, false); seg(Fi.pB, false);
        } else {    // back toward camera: folded tips go behind the palm
          seg(Fi.pF, true, wN, b, j); seg(Fi.dF, !fold, wN * 0.96, j, tip); seg(Fi.dB, fold, wN * 0.96, j, tip); seg(Fi.pB, false);
          if (c > 0.5) kd.push(`M ${f(b[0] - 4)} ${f(b[1] + 3)} Q ${f(b[0])} ${f(b[1] - 1)} ${f(b[0] + 4)} ${f(b[1] + 3)}`);
        }
        nails[i].setAttribute("opacity", !pv && !fold && c < 0.45 ? 0.3 : 0);
        nails[i].setAttribute("cx", f(tip[0] - ux * 4)); nails[i].setAttribute("cy", f(tip[1] - uy * 4));
        nails[i].setAttribute("transform", `rotate(${f(Math.atan2(ux, -uy) * 180 / Math.PI)} ${f(tip[0] - ux * 4)} ${f(tip[1] - uy * 4)})`);
      }
      knuck.setAttribute("d", kd.join(" "));
      // thumb: swings in the picture plane from out (58 deg) to across the palm (curl 1) or along the hand (curl < 0)
      const tc = P.c[4];
      let phiDeg = tc >= 0 ? 52 - 80 * tc : 52 + 38 * cl(-tc * 4);   // thumbs-up: the thumb stands out at a right angle to the fist
      const across = tc > 0.45;
      if (!pv && across) phiDeg = 14 - 10 * (tc - 0.45);          // back view: the curled thumb hugs the index finger
      const bendDeg = tc > 0 ? (pv ? 36 : 10) * tc : 0;
      const up = tc < 0 ? 1 + 0.12 * cl(-tc * 4) : 1;             // thumbs-up: a straight thumb, a little longer
      const a1 = phiDeg * Math.PI / 180, a2 = (phiDeg - bendDeg) * Math.PI / 180;
      const tb = [13 * ts, tc < 0 ? -22 : -12], ux = Math.sin(a1) * ts, uy = -Math.cos(a1);
      const tj = [tb[0] + ux * 19 * up, tb[1] + uy * 19 * up];
      const ux2 = Math.sin(a2) * ts, uy2 = -Math.cos(a2);
      const tt = [tj[0] + ux2 * 15 * up, tj[1] + uy2 * 15 * up];
      const T = F[4];
      if (pv || !across) { seg(T.pF, true, 15.5, tb, tj); seg(T.dF, true, 13.6, tj, tt); seg(T.dB, false); seg(T.pB, false); }
      else { seg(T.pF, true, 15.5, tb, tj); seg(T.dF, false); seg(T.dB, true, 13.6, tj, tt); seg(T.pB, false); }
      nails[4].setAttribute("opacity", !pv && !across ? 0.3 : 0);
      nails[4].setAttribute("cx", f(tt[0] - ux2 * 4)); nails[4].setAttribute("cy", f(tt[1] - uy2 * 4));
      nails[4].setAttribute("transform", `rotate(${f(Math.atan2(ux2, -uy2) * 180 / Math.PI)} ${f(tt[0] - ux2 * 4)} ${f(tt[1] - uy2 * 4)})`);
    };
    if (o.pose) api.pose = o.pose;
    api.update();
    return api;
  };

  // ------------------------------------------------------------------ the character rig (front view)
  KO.LOOKS = {
    /* the legend's driller (a made-up character in a made-up story) */
    azakov: { skin: "#f0b48c", skinShade: "#d38f6b", skinHi: "#ffd2b0", cheek: "#ee8a7e", lip: "#a8485a", mouth: "#5a1c2e", tongue: "#e2707c",
      hair: "#3a2a26", hairHi: "#5a443c", brow: "#2e201c", iris: "#3a2a1e", top: "#4f6b3a", topShade: "#3c532c", topHi: "#6a8a4e", pants: "#2e3a24",
      hair_style: "crew", mustache: "#2e201c", hat: "hardhat", hatC: "#ff8a1e", hatShade: "#d9650e", quilt: true, build: 1.12 },
    /* a Norwegian teacher (not a likeness of anyone) */
    teacher: { skin: "#f6c6a4", skinShade: "#dfa07e", skinHi: "#ffe0c8", cheek: "#f29a8e", lip: "#b25462", mouth: "#5a1c2e", tongue: "#e2707c",
      hair: "#c9894a", hairHi: "#e3a868", brow: "#a86a34", iris: "#3a6a9a", top: "#2f5fa8", topShade: "#244a86", topHi: "#4a7cc6", knit: "#f2ead8", knit2: "#c8434e",
      hair_style: "side", glasses: "round", beard: "#b97a40" },
    /* a Soviet geologist at the real borehole */
    geo: { skin: "#eab08c", skinShade: "#cc8c6a", skinHi: "#fbd2b4", cheek: "#ec8a86", lip: "#b04a62", mouth: "#5a1c2e", tongue: "#e2707c",
      hair: "#2c2236", hairHi: "#4a3c58", brow: "#2c2236", iris: "#3a2a22", top: "#f2f5fb", topShade: "#cdd6e8", topHi: "#ffffff", under: "#2a7f8f", pants: "#2a3350",
      hair_style: "bun", lashes: true, coat: true, hat: "hardhat", hatC: "#f4f6fb", hatShade: "#c7d0e2" },
    /* you, today */
    you: { skin: "#c98e6a", skinShade: "#a86e4e", skinHi: "#e2ad8a", cheek: "#ef7a7a", lip: "#8a3a4a", mouth: "#4a1626", tongue: "#e2707c",
      hair: "#1f1a2e", hairHi: "#3a3252", brow: "#1f1a2e", iris: "#2a1a12", top: "#1fa39a", topShade: "#16807a", topHi: "#3fc4b8", pants: "#2a3350",
      hair_style: "curly", hood: true },
    /* mosquito film: "you", the mosquito magnet (black T-shirt), and your friend (green T-shirt); not likenesses */
    magnet: { skin: "#c68863", skinShade: "#a56a48", skinHi: "#e0a985", cheek: "#ef7a7a", lip: "#8a3a4a", mouth: "#4a1626", tongue: "#e2707c",
      hair: "#1b1726", hairHi: "#3a3350", brow: "#1b1726", iris: "#2a1a12", top: "#26232e", topShade: "#17151d", topHi: "#3d3948", pants: "#2a3350",
      hair_style: "curly", short: true, crew: true, hood: false },
    friend: { skin: "#8d5b3d", skinShade: "#6f4229", skinHi: "#a8734f", cheek: "#d0645e", lip: "#6e2a36", mouth: "#3e1220", tongue: "#d8606c",
      hair: "#15111c", hairHi: "#352c42", brow: "#15111c", iris: "#24140c", top: "#43a25a", topShade: "#2f7c43", topHi: "#6cc47f", pants: "#2a3350",
      hair_style: "bun", lashes: true, short: true, crew: true },
  };
  /* parents: { body, head, arms } (svg groups, may be the same); o: { look, x, y, s, legs, lookOver, tint }.
     Units: head radius 100. Origin = head centre. Shoulders y 150, torso to y 420, legs (o.legs) to y 780.
     Set these fields, then call update():
       x, y, s, rot; lean (deg, upper body about the hips); shrug (0..1); breath (0..1)
       turn (-1..1 head turns screen-left .. screen-right), tilt (deg), nod (-1..1), hdx, hdy
       lidT, lidB (0 open .. 1 closed), lx, ly (-1..1 pupils), pupil (size), brow (-1 low .. 1 raised), browL/browR (extra per side),
       worry, angry (0..1), smile (-1..1), open (0..1), oh (0..1 round mouth), mouthW, blush, faceLight, sweat (0..1)
       hands: [[x, y], [x, y]] wrist targets; hp: [pose, pose] (names or KO.poseMix results); hrot: [deg, deg]
       hang: [deg|null, deg|null] absolute hand angle; palm: [bool, bool]; elbow: [+1|-1, ...]; armFront: [bool, bool]
       feet: [[x, y], [x, y]] (legs only); hat (bool), phones (0..1 headphones) */
  KO.person = (parents, p, o = {}) => {
    const L0 = Object.assign({}, KO.LOOKS[o.look || "you"], o.lookOver || {});
    const L = {};
    for (const k in L0) L[k] = typeof L0[k] === "string" && L0[k][0] === "#" && o.tint ? KO.mix(L0[k], o.tint[0], o.tint[1]) : L0[k];
    const pr = typeof parents.appendChild === "function" ? { body: parents, head: parents, arms: parents } : parents;
    const id = `${p}-ps${KO._n = (KO._n || 0) + 1}`;
    const B = L.build || 1;
    // the whole figure leans/sways about its hips and feet on purpose (not about its box centre)
    const rootB = K.g(pr.body, { "data-layout-allow-orbit": "true" }), rootH = K.g(pr.head, { "data-layout-allow-orbit": "true" }), rootA = K.g(pr.arms, { "data-layout-allow-orbit": "true" });
    // L.bag (its colour): a backpack. The bag peeks out behind the shoulders; the straps (in deco) run down the chest.
    const bagG = L.bag ? K.g(rootB) : null;
    if (bagG) {
      const bs = KO.mix(L.bag, "#000000", 0.28);
      K.el("rect", { x: -150, y: 116, width: 300, height: 284, rx: 46, fill: bs }, bagG);
      K.el("rect", { x: -142, y: 108, width: 284, height: 272, rx: 42, fill: L.bag }, bagG);
      K.el("path", { d: "M -104 150 Q 0 122 104 150", fill: "none", stroke: bs, "stroke-width": 10, "stroke-linecap": "round" }, bagG);
    }
    const armsBack = K.g(rootB);
    // legs (behind the torso)
    const legsG = K.g(rootB, { display: o.legs ? "inline" : "none" });
    const legs = [-1, 1].map((sd) => {
      const lg = K.g(legsG);
      const th = K.el("path", { fill: L.pants || L.topShade }, lg), sh = K.el("path", { fill: L.pants || L.topShade }, lg);
      const knee = K.el("circle", { r: 31, fill: L.pants || L.topShade }, lg);
      const boot = K.g(lg);
      K.el("path", { d: `M -30 -26 L 30 -26 L 34 4 Q ${sd * 64} 6 ${sd * 66} 22 Q ${sd * 60} 34 ${sd * 20} 34 L -34 34 Q -40 10 -30 -26 Z`, fill: "#2a2432" }, boot);
      K.el("path", { d: `M -34 24 L ${sd * 64} 24 L ${sd * 62} 34 L -34 34 Z`, fill: "#17131f" }, boot);
      K.el("rect", { x: -30, y: -30, width: 60, height: 12, rx: 6, fill: "#3a3444" }, boot);
      return { sd, th, sh, knee, boot };
    });
    // torso
    const torso = K.g(rootB);
    const torsoPath = K.el("path", { fill: L.top }, torso);
    const torsoShade = K.el("path", { fill: L.topShade, opacity: 0.9 }, torso);
    const deco = K.g(torso);
    const neck = K.el("path", { fill: L.skinShade }, torso);
    const collar = K.g(torso);
    // head
    const head = K.g(rootH), headIn = K.g(head);
    const hairBack = K.el("path", { fill: L.hair }, headIn);
    const ears = [-1, 1].map((sd) => {
      const e = K.g(headIn);
      K.el("ellipse", { rx: 20, ry: 27, fill: L.skinShade }, e);
      K.el("ellipse", { cx: sd * -3, rx: 11, ry: 16, fill: L.skin }, e);
      return e;
    });
    const faceHalf = [[0, -100], [58, -93], [90, -60], [99, -10], [94, 40], [74, 80], [40, 100], [0, 106]];
    const faceD = K.smooth(sym(faceHalf), true);
    const cpId = `${id}-face`;
    const cp = K.el("clipPath", { id: cpId }, headIn);
    const cpPath = K.el("path", { d: faceD }, cp);
    const face = K.el("path", { d: faceD, fill: L.skin }, headIn);
    const faceIn = K.g(headIn, { "clip-path": `url(#${cpId})` });
    const jawShade = K.el("path", { fill: L.skinShade, opacity: 0.42 }, faceIn);
    const sideShade = K.el("path", { fill: L.skinShade, opacity: 0 }, faceIn);
    const faceLight = K.el("rect", { x: -110, y: -110, width: 220, height: 230, fill: `url(#${p}-facelight)`, opacity: 0 }, faceIn);
    const screenLight = K.el("rect", { x: -110, y: -110, width: 220, height: 230, fill: `url(#${p}-screenlight)`, opacity: 0 }, faceIn);
    const fridgeLight = K.el("rect", { x: -110, y: -110, width: 220, height: 230, fill: `url(#${p}-fridgelight)`, opacity: 0 }, faceIn);
    const cheeks = [-1, 1].map(() => K.el("ellipse", { rx: 19, ry: 11, fill: L.cheek, opacity: 0.35 }, faceIn));
    const beard = L.beard ? K.el("path", { fill: L.beard }, faceIn) : null;
    const eyes = [-1, 1].map((sd) => {
      const eg = K.g(faceIn);
      const ecp = K.el("clipPath", { id: `${id}-e${sd}` }, eg);
      K.el("ellipse", { rx: 19, ry: 23 }, ecp);
      const inside = K.g(eg, { "clip-path": `url(#${id}-e${sd})` });
      K.el("ellipse", { rx: 19, ry: 23, fill: "#fdfaf6" }, inside);
      const iris = K.el("circle", { r: 12.5, fill: L.iris }, inside);
      const pupil = K.el("circle", { r: 7, fill: "#140c18" }, inside);
      const glint = K.el("circle", { r: 4, fill: "#ffffff" }, inside);
      const glint2 = K.el("circle", { r: 2, fill: "#ffffff", opacity: 0.8 }, inside);
      const lidU = K.el("rect", { x: -24, y: -30, width: 48, height: 0, fill: L.skin }, inside);
      const lidD = K.el("rect", { x: -24, y: 30, width: 48, height: 0, fill: L.skin }, inside);
      const lash = K.el("path", { fill: "none", stroke: L.hair, "stroke-width": 4.5, "stroke-linecap": "round" }, eg);
      const lashD = K.el("path", { fill: "none", stroke: L.skinShade, "stroke-width": 2.5, "stroke-linecap": "round", opacity: 0.8 }, eg);
      const flick = L.lashes ? K.el("path", { fill: "none", stroke: L.hair, "stroke-width": 4, "stroke-linecap": "round" }, eg) : null;
      return { sd, eg, iris, pupil, glint, glint2, lidU, lidD, lash, lashD, flick };
    });
    const nose = K.el("path", { fill: "none", stroke: L.skinShade, "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round" }, headIn);
    const mouth = K.g(headIn);
    const mouthIn = K.el("path", { fill: L.mouth }, mouth);
    const tongue = K.el("ellipse", { rx: 12, ry: 7, fill: L.tongue }, mouth);
    const teeth = K.el("rect", { x: -14, y: -6, width: 28, height: 6, rx: 2, fill: "#ffffff" }, mouth);
    const lipLine = K.el("path", { fill: "none", stroke: L.lip, "stroke-width": 5.5, "stroke-linecap": "round" }, mouth);
    const stache = L.mustache ? K.el("path", { fill: L.mustache }, headIn) : null;
    const brows = [-1, 1].map(() => K.el("path", { fill: "none", stroke: L.brow, "stroke-width": L.mustache ? 12 : 9, "stroke-linecap": "round" }, headIn));
    const sweat = K.g(headIn, { opacity: 0 });
    K.el("path", { d: "M 0 -14 Q 9 0 8 6 A 8 8 0 0 1 -8 6 Q -9 0 0 -14 Z", fill: "#bfe6ff" }, sweat);
    K.el("ellipse", { cx: -2, cy: 3, rx: 2.5, ry: 4, fill: "#ffffff", opacity: 0.8 }, sweat);
    const hairFront = K.el("path", { fill: L.hair }, headIn);
    const hairHi = K.el("path", { fill: L.hairHi, opacity: 0.9 }, headIn);
    let glasses = null;
    if (L.glasses) {
      glasses = K.g(headIn);
      [-1, 1].forEach(() => K.el("circle", { r: 27, fill: "#dfeaff", "fill-opacity": 0.16, stroke: "#2c2430", "stroke-width": 5.5 }, glasses));
      K.el("path", { fill: "none", stroke: "#2c2430", "stroke-width": 5 }, glasses);
    }
    const HAIR = {
      crew: {
        back: [[-98, -10], [-100, -60], [-70, -104], [0, -118], [70, -104], [100, -60], [98, -10], [90, -30]],
        front: [[-99, -18], [-100, -64], [-72, -106], [0, -122], [72, -106], [100, -64], [99, -18], [90, -40], [84, -66], [40, -72], [0, -76], [-40, -72], [-84, -66], [-90, -40]],
        hi: [[-50, -108], [0, -116], [50, -108], [0, -106]],
      },
      side: {
        back: [[-100, 10], [-104, -50], [-80, -100], [-20, -118], [50, -112], [92, -86], [104, -40], [100, 10], [90, -10]],
        front: [[-101, 0], [-104, -54], [-80, -102], [-20, -122], [52, -116], [94, -88], [106, -44], [101, 0], [92, -24], [86, -56], [60, -84], [20, -90], [-14, -70], [-50, -80], [-84, -60], [-92, -24]],
        hi: [[-40, -108], [20, -114], [70, -96], [20, -102]],
      },
      bun: {
        back: [[-102, 30], [-106, -40], [-84, -98], [-30, -122], [30, -122], [84, -98], [106, -40], [102, 30], [92, 0]],
        front: [[-103, 10], [-106, -46], [-84, -100], [-30, -126], [30, -126], [84, -100], [106, -46], [103, 10], [94, -20], [88, -54], [56, -78], [8, -84], [-2, -70], [-12, -84], [-56, -78], [-88, -54], [-94, -20]],
        hi: [[-50, -112], [0, -122], [50, -112], [0, -112]],
      },
      // shoulder-length hair: the back falls in two lengths beside the neck (the gap between them leaves the neck
      // and collar showing); the front's side locks hide the ears
      long: {
        back: [[-112, -40], [-96, -104], [-40, -136], [40, -136], [96, -104], [112, -40], [122, 40], [128, 120], [134, 196], [114, 222], [80, 216], [58, 172], [50, 124], [34, 76], [-34, 76], [-50, 124], [-58, 172], [-80, 216], [-114, 222], [-134, 196], [-128, 120], [-122, 40]],
        front: [[-118, 64], [-123, -8], [-113, -70], [-80, -116], [-20, -138], [44, -134], [96, -104], [118, -56], [123, 8], [117, 66], [101, 76], [94, 24], [92, -34], [76, -70], [40, -84], [8, -68], [-10, -88], [-46, -92], [-80, -66], [-94, -22], [-97, 30], [-103, 76]],
        hi: [[-56, -116], [-10, -130], [40, -124], [0, -116]],
      },
      // a high ponytail (ponyG, behind the head, peeking out on the right) and a fringe swept to the right; the
      // fringe stays above the brows (y -40 .. -46)
      pony: {
        back: [[-98, -10], [-102, -62], [-72, -108], [0, -122], [72, -108], [102, -62], [98, -10], [90, -30]],
        front: [[-100, -14], [-102, -64], [-74, -108], [0, -124], [74, -108], [102, -64], [100, -14], [92, -34], [86, -60], [58, -62], [24, -66], [-8, -78], [-44, -86], [-82, -68], [-92, -38]],
        hi: [[-50, -110], [0, -118], [50, -110], [0, -108]],
      },
      curly: {
        back: [[-104, 20], [-116, -40], [-96, -100], [-40, -132], [40, -132], [96, -100], [116, -40], [104, 20], [94, -6]],
        front: [[-106, 0], [-118, -50], [-100, -104], [-50, -136], [10, -142], [64, -130], [104, -100], [118, -48], [106, 0], [94, -26], [96, -56], [74, -60], [64, -80], [40, -70], [24, -88], [2, -72], [-20, -88], [-40, -70], [-62, -82], [-76, -60], [-96, -56], [-94, -26]],
        hi: [[-60, -116], [-20, -130], [30, -128], [0, -118], [-30, -112]],
      },
    }[L.hair_style || "crew"];
    let bunG = null;
    if (L.hair_style === "bun") { bunG = K.el("circle", { r: 44, fill: L.hair }, headIn); headIn.insertBefore(bunG, hairBack); }
    let ponyG = null;
    if (L.hair_style === "pony") {
      ponyG = K.g(headIn);
      K.el("path", { d: K.smooth([[60, -118], [110, -128], [150, -96], [162, -30], [154, 40], [132, 104], [116, 60], [120, -8], [110, -60], [84, -96]], true), fill: L.hair }, ponyG);
      K.el("path", { d: K.smooth([[128, -92], [146, -36], [142, 36]], false), fill: "none", stroke: L.hairHi, "stroke-width": 8, "stroke-linecap": "round", opacity: 0.8 }, ponyG);
      K.el("ellipse", { cx: 100, cy: -112, rx: 17, ry: 12, fill: L.tie || "#ffd23f", transform: "rotate(-35 100 -112)" }, ponyG);
      headIn.insertBefore(ponyG, hairBack);
    }
    // hats and headphones (over the hair)
    const hat = K.g(headIn);
    const hatIn = K.g(hat, { transform: "translate(0,-24)" });
    if (L.hat === "hardhat") {
      K.el("path", { d: "M -112 -50 Q -110 -150 0 -156 Q 110 -150 112 -50 Z", fill: L.hatC }, hatIn);
      K.el("path", { d: "M -16 -154 Q 0 -158 16 -154 L 14 -52 L -14 -52 Z", fill: L.hatShade }, hatIn);
      K.el("path", { d: "M 40 -146 Q 100 -126 110 -60 L 112 -50 L 80 -52 Q 80 -110 40 -146 Z", fill: L.hatShade, opacity: 0.7 }, hatIn);
      K.el("rect", { x: -132, y: -60, width: 264, height: 22, rx: 11, fill: L.hatShade }, hatIn);
      K.el("path", { d: "M -70 -128 Q -40 -146 -6 -148", fill: "none", stroke: "#ffffff", "stroke-width": 8, "stroke-linecap": "round", opacity: 0.45 }, hatIn);
    }
    const phones = K.g(headIn, { opacity: 0 });
    K.el("path", { d: "M -112 -8 Q -118 -150 0 -152 Q 118 -150 112 -8", fill: "none", stroke: "#2a2a36", "stroke-width": 14, "stroke-linecap": "round" }, phones);
    const cups = [-1, 1].map((sd) => {
      const c = K.g(phones);
      K.el("rect", { x: -22, y: -34, width: 44, height: 68, rx: 18, fill: "#30303e" }, c);
      K.el("rect", { x: -14, y: -26, width: 28, height: 52, rx: 12, fill: "#4a4a5e" }, c);
      return c;
    });
    let hood = null;
    if (L.hood) hood = K.el("path", { fill: L.topShade }, collar);
    const crew = L.crew ? K.el("path", { fill: "none", stroke: L.topShade, "stroke-width": 12, "stroke-linecap": "round" }, collar) : null;

    // arms and hands
    const arms = [-1, 1].map((sd) => {
      const ag = K.g(rootA), agB = K.g(armsBack);
      /* L.short: a T-shirt. Bare forearms in skin colour (thinner than a sleeve), the sleeve covers the upper half of
         the upper arm. skin[] collects the bare-arm paths so scenes can recolour them (mosquito vision, heat). */
      const SH = !!L.short;
      const mkArm = (par) => {
        const A2 = {
          sh: K.el("path", { fill: "none", stroke: SH ? L.skinShade : L.topShade, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": (SH ? 44 : 54) * B }, par),
          arm: K.el("path", { fill: "none", stroke: SH ? L.skin : L.top, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": (SH ? 38 : 48) * B }, par),
          cuff: K.el("path", { fill: "none", stroke: L.topShade, "stroke-linecap": "round", "stroke-width": 46 * B, display: SH ? "none" : "inline" }, par),
        };
        if (SH) {
          A2.slvSh = K.el("path", { fill: "none", stroke: L.topShade, "stroke-linecap": "round", "stroke-width": 62 * B }, par);
          A2.slv = K.el("path", { fill: "none", stroke: L.top, "stroke-linecap": "round", "stroke-width": 56 * B }, par);
        }
        A2.bumps = K.g(par);
        A2.hg = K.g(par);
        return A2;
      };
      const A = { sd, ag, agB, F: mkArm(ag), Bk: mkArm(agB) };
      A.handF = KO.hand(A.F.hg, L, {}); A.handB = KO.hand(A.Bk.hg, L, {});
      return A;
    });

    const api = {
      L, x: o.x || 0, y: o.y || 0, s: o.s || 1, rot: 0, lean: 0, shrug: 0, breath: 0,
      turn: 0, tilt: 0, nod: 0, hdx: 0, hdy: 0,
      lidT: 0.08, lidB: 0.02, lx: 0, ly: 0, pupil: 1, brow: 0, browL: 0, browR: 0, worry: 0, angry: 0, smile: 0.25, open: 0, oh: 0, mouthW: 1,
      blush: 0, faceLight: 0, screenLight: 0, sweat: 0, phones: 0, hatOn: true, bites: [[], []],
      hands: [[-150, 400], [150, 400]], hp: ["relax", "relax"], hrot: [0, 0], hang: [null, null], palm: [false, false], elbow: [1, 1], armFront: [null, null],
      pole: [null, null],    // [x, y, z] the way the elbow points; null = out, down and back (raised hands: out and down)
      joints: [null, null],  // [S, E, W] in 3D after update (for the anatomy audit)
      hw: [null, null],      // 0..1: hand angle follows the forearm (0) .. the absolute angle hang[] (1); null = 1 if hang is set
      flip: [null, null],    // 0 back of the hand .. 1 palm to camera, continuous (turns edge-on in between); null = palm[]
      elbowW: [null, null],  // 0 elbow down/out (low hands) .. 1 elbow out/up (raised hands); null = automatic from hand height
      handS: o.handS || 1.28, fridge: 0,
      feet: [[-50, 822], [50, 822]], showArms: o.arms !== false, glint: "#ffffff",
      rootB, rootH, rootA, head, arms,
    };
    api.handOf = (i) => (api.armFront[i] === false ? arms[i].handB : arms[i].handF);
    /* a point on the head (head units, origin the head centre) in the parent's coordinates, as of the last update();
       earPt(sd) is the ear on screen side sd (-1 left, +1 right), where an earbud goes */
    api.headPt = (px, py) => {
      const [hx, hy, ang] = api._hd, a = ang * Math.PI / 180, c = Math.cos(a), s2 = Math.sin(a);
      const lx = c * px - s2 * (py - 90) + hx, ly = s2 * px + c * (py - 90) + 90 + hy;
      const r = api.rot * Math.PI / 180, cr = Math.cos(r), sr = Math.sin(r);
      return [api.x + api.s * (cr * lx - sr * ly), api.y + api.s * (sr * lx + cr * ly)];
    };
    api.earPt = (sd) => api.headPt(sd * 94 - api._hd[3] * 16, 14);
    api.update = () => {
      const tr = `translate(${f(api.x)},${f(api.y)}) rotate(${f(api.rot)}) scale(${f(api.s)})`;
      rootB.setAttribute("transform", tr); rootH.setAttribute("transform", tr); rootA.setAttribute("transform", tr);
      const br = api.breath, lean = api.lean, sh = 150 - 6 * br - 14 * api.shrug;
      // upper body leans about the hips (0, 420)
      const upper = `rotate(${f(lean)} 0 420)`;
      torso.setAttribute("transform", upper);
      if (bagG) bagG.setAttribute("transform", upper);
      const sw = 126 * B;
      torsoPath.setAttribute("d", `M ${f(-sw)} ${f(sh + 60)} C ${f(-sw)} ${f(sh + 8)} ${f(-sw + 22)} ${f(sh - 8)} -60 ${f(sh - 10)} L 60 ${f(sh - 10)} C ${f(sw - 22)} ${f(sh - 8)} ${f(sw)} ${f(sh + 8)} ${f(sw)} ${f(sh + 60)} L ${f(sw - 10)} 424 Q 0 436 ${f(-sw + 10)} 424 Z`);
      torsoShade.setAttribute("d", `M 48 ${f(sh - 9)} L 60 ${f(sh - 10)} C ${f(sw - 22)} ${f(sh - 8)} ${f(sw)} ${f(sh + 8)} ${f(sw)} ${f(sh + 60)} L ${f(sw - 10)} 424 Q ${f(sw - 36)} 428 ${f(sw - 60)} 429 Q ${f(sw - 42)} 300 48 ${f(sh - 9)} Z`);
      neck.setAttribute("d", `M -26 78 L 26 78 L 30 ${f(sh + 4)} Q 0 ${f(sh + 22)} -30 ${f(sh + 4)} Z`);
      if (!deco.childNodes.length) {
        if (L.quilt) { for (let y = 200; y < 420; y += 44) K.el("path", { d: `M ${f(-sw + 6)} ${y} Q 0 ${y + 10} ${f(sw - 6)} ${y}`, fill: "none", stroke: L.topShade, "stroke-width": 6, "stroke-linecap": "round" }, deco); K.el("rect", { x: -6, y: 150, width: 12, height: 276, fill: L.topShade }, deco); [190, 250, 310, 370].forEach((y) => K.el("circle", { cx: 0, cy: y, r: 8, fill: "#2a3020" }, deco)); }
        if (L.knit) { K.el("rect", { x: -sw + 4, y: 196, width: 2 * sw - 8, height: 52, fill: L.knit }, deco); for (let x = -sw + 14; x < sw - 10; x += 26) K.el("path", { d: `M ${x} 236 L ${x + 13} 208 L ${x + 26} 236`, fill: "none", stroke: L.knit2, "stroke-width": 6, "stroke-linejoin": "round" }, deco); K.el("rect", { x: -sw + 4, y: 256, width: 2 * sw - 8, height: 10, fill: L.knit }, deco); }
        if (L.coat) {
          K.el("path", { d: "M -46 136 L 0 214 L 46 136 L 30 132 L 0 180 L -30 132 Z", fill: L.under }, deco);
          K.el("path", { d: `M -60 140 L -6 230 L -10 424 L ${f(-sw + 10)} 424 L ${f(-sw)} 220 Z`, fill: L.top }, deco);
          K.el("path", { d: `M 60 140 L 6 230 L 10 424 L ${f(sw - 10)} 424 L ${f(sw)} 220 Z`, fill: L.top }, deco);
          K.el("path", { d: "M -60 140 L -6 230 L -30 270 L -88 170 Z", fill: L.topShade }, deco);
          K.el("path", { d: "M 60 140 L 6 230 L 30 270 L 88 170 Z", fill: L.topShade }, deco);
          K.el("rect", { x: 50, y: 300, width: 54, height: 44, rx: 6, fill: L.topShade }, deco);
          K.el("rect", { x: 60, y: 284, width: 8, height: 30, rx: 3, fill: "#2a7fd0" }, deco); K.el("rect", { x: 74, y: 288, width: 8, height: 26, rx: 3, fill: "#d04a4a" }, deco);
        }
        if (L.hood) { [-22, 22].forEach((x) => K.el("path", { d: `M ${x} 176 Q ${x * 1.1} 226 ${x * 0.9} 266`, fill: "none", stroke: L.topHi, "stroke-width": 6, "stroke-linecap": "round" }, deco)); K.el("path", { d: "M -70 330 L 70 330 L 80 410 L -80 410 Z", fill: L.topShade, opacity: 0.7 }, deco); }
        if (L.bag) {
          const bs = KO.mix(L.bag, "#000000", 0.28);
          [-1, 1].forEach((sd) => {
            const d = `M ${sd * 64} 138 Q ${sd * 78} 232 ${sd * 72} 334`;
            K.el("path", { d, fill: "none", stroke: bs, "stroke-width": 24, "stroke-linecap": "round" }, deco);
            K.el("path", { d, fill: "none", stroke: L.bag, "stroke-width": 17, "stroke-linecap": "round" }, deco);
            K.el("rect", { x: sd * 74 - 13, y: 282, width: 26, height: 14, rx: 4, fill: "#e4e0ea" }, deco);
          });
        }
        // L.print: a picture on the front of a T-shirt, drawn by KO.PRINTS[name](group, half-width, look) in torso
        // units (chest centre about (0, 270)); it leans with the torso
        if (L.print && KO.PRINTS && KO.PRINTS[L.print]) KO.PRINTS[L.print](K.g(deco), sw, L);
      }
      if (hood) hood.setAttribute("d", `M -74 ${f(sh - 6)} Q 0 ${f(sh + 66)} 74 ${f(sh - 6)} Q 80 ${f(sh - 20)} 62 ${f(sh - 26)} Q 0 ${f(sh + 26)} -62 ${f(sh - 26)} Q -80 ${f(sh - 20)} -74 ${f(sh - 6)} Z`);
      if (crew) crew.setAttribute("d", `M -34 ${f(sh - 7)} Q 0 ${f(sh + 22)} 34 ${f(sh - 7)}`);
      // head: turn shifts the features sideways (three-quarter view), the far ear hides
      const tn = Math.max(-1, Math.min(1, api.turn)), at = Math.abs(tn);
      const hx = api.hdx + lean * 4.2, hy = api.hdy - 3 * br - 14 * api.shrug + 6 * api.nod;
      head.setAttribute("transform", `translate(${f(hx)},${f(hy)}) rotate(${f(api.tilt + lean * 0.6)} 0 90)`);
      ears.forEach((e, i) => {
        const sd = i ? 1 : -1, far = sd * tn > 0;
        e.setAttribute("transform", `translate(${f(sd * 94 - tn * 16)},14) scale(${f(far ? 1 - 0.5 * at : 1)},1)`);
        e.setAttribute("opacity", f(far ? 1 - cl(at * 1.6) : 1));
      });
      const fx = tn * 22;
      cheeks.forEach((c, i) => { const sd = i ? 1 : -1; c.setAttribute("cx", f(sd * 52 + fx * 0.9 - sd * tn * 6)); c.setAttribute("cy", 44); c.setAttribute("opacity", f(0.3 + 0.5 * api.blush)); });
      jawShade.setAttribute("d", K.smooth([[-100, 30], [-40, 92 + 4 * api.nod], [40, 96 + 4 * api.nod], [100, 30], [100, 140], [-100, 140]], true));
      sideShade.setAttribute("d", tn >= 0 ? "M -110 -110 L -70 -110 Q -96 0 -66 110 L -110 110 Z" : "M 110 -110 L 70 -110 Q 96 0 66 110 L 110 110 Z");
      sideShade.setAttribute("opacity", f(0.35 * at));
      faceLight.setAttribute("opacity", f(api.faceLight));
      screenLight.setAttribute("opacity", f(api.screenLight));
      fridgeLight.setAttribute("opacity", f(api.fridge));
      if (beard) beard.setAttribute("d", K.smooth([[-96, 20], [-80, 70], [-40, 104], [0 + fx * 0.3, 112], [40, 104], [80, 70], [96, 20], [70, 60], [30 + fx, 70], [0 + fx, 92], [-30 + fx, 70], [-70, 60]], true));
      for (const e of eyes) {
        const far = e.sd * tn > 0, ex = e.sd * 37 + fx - e.sd * at * 4, sx = far ? 1 - 0.22 * at : 1 + 0.04 * at;
        e.eg.setAttribute("transform", `translate(${f(ex)},${f(4 * api.nod)}) scale(${f(sx)},1)`);
        const lt = cl(Math.max(api.lidT, 0)), lb = cl(api.lidB);
        const px = api.lx * 7.5, py = api.ly * 9, pz = api.pupil;
        e.iris.setAttribute("cx", f(px)); e.iris.setAttribute("cy", f(py)); e.iris.setAttribute("r", f(12.5 * Math.min(1.15, 0.85 + 0.15 * pz)));
        e.pupil.setAttribute("cx", f(px)); e.pupil.setAttribute("cy", f(py)); e.pupil.setAttribute("r", f(7 * pz));
        e.glint.setAttribute("cx", f(px - 4.5)); e.glint.setAttribute("cy", f(py - 5)); e.glint.setAttribute("fill", api.glint);
        e.glint2.setAttribute("cx", f(px + 4)); e.glint2.setAttribute("cy", f(py + 4));
        const yU = -23 + 46 * lt * 0.98, yD = 23 - 46 * lb * 0.98;
        e.lidU.setAttribute("height", f(Math.max(0, yU + 30)));
        e.lidD.setAttribute("y", f(yD)); e.lidD.setAttribute("height", f(Math.max(0, 30 - yD)));
        const half = 19 * Math.sqrt(Math.max(0, 1 - (yU / 23) ** 2)) + (lt > 0.97 ? 19 : 0);
        const w = Math.max(half, 6) + 2, sag = lt > 0.85 ? 5 : -4 * (1 - lt);
        e.lash.setAttribute("d", `M ${f(-w)} ${f(yU + 2)} Q 0 ${f(yU + sag)} ${f(w)} ${f(yU + 2)}`);
        e.lashD.setAttribute("d", lb > 0.05 ? `M -14 ${f(yD - 1)} Q 0 ${f(yD + 3)} 14 ${f(yD - 1)}` : "");
        if (e.flick) e.flick.setAttribute("d", `M ${f(e.sd * w)} ${f(yU + 2)} l ${f(e.sd * 7)} -6`);
      }
      if (glasses) {
        const kids = glasses.childNodes;
        [0, 1].forEach((i) => { const sd = i ? 1 : -1, far = sd * tn > 0; kids[i].setAttribute("cx", f(sd * 37 + fx - sd * at * 4)); kids[i].setAttribute("cy", f(2 + 4 * api.nod)); kids[i].setAttribute("transform", `translate(${f(sd * 37 + fx)},0) scale(${f(far ? 1 - 0.22 * at : 1)},1) translate(${f(-(sd * 37 + fx))},0)`); });
        kids[2].setAttribute("d", `M ${f(-10 + fx)} ${f(-4 + 4 * api.nod)} Q ${f(fx)} ${f(-10 + 4 * api.nod)} ${f(10 + fx)} ${f(-4 + 4 * api.nod)}`);
      }
      brows.forEach((b, i) => {
        const sd = i ? 1 : -1, far = sd * tn > 0, k = far ? 1 - 0.22 * at : 1, cx = sd * 37 + fx - sd * at * 4;
        const extra = i ? api.browR : api.browL;
        const y0 = -40 - 10 * (api.brow + extra) + 4 * api.nod, inner = -12 * api.worry + 10 * api.angry, outer = 4 * api.worry - 4 * api.angry;
        b.setAttribute("d", `M ${f(cx - sd * 17 * k)} ${f(y0 + inner)} Q ${f(cx)} ${f(y0 - 6 + (inner + outer) / 2)} ${f(cx + sd * 19 * k)} ${f(y0 + outer)}`);
      });
      // nose: a soft hook that points where the head turns
      const nx = tn * 30;
      nose.setAttribute("d", at > 0.15 ? `M ${f(nx - tn * 4)} ${f(10 + 4 * api.nod)} L ${f(nx + tn * 12)} ${f(32 + 4 * api.nod)} L ${f(nx - tn * 4)} ${f(38 + 4 * api.nod)}` : `M ${f(nx - 9)} ${f(34 + 4 * api.nod)} Q ${f(nx)} ${f(42 + 4 * api.nod)} ${f(nx + 9)} ${f(34 + 4 * api.nod)}`);
      // mouth: width, smile curve, opening, round "oh"
      mouth.setAttribute("transform", `translate(${f(tn * 24)},${f(64 + 5 * api.nod)})`);
      const oh = cl(api.oh), mw = 26 * api.mouthW * (1 - 0.45 * oh) * (1 - 0.15 * at), op = cl(Math.max(api.open, oh * 0.8)), sc = api.smile * (1 - oh);
      const cy = -sc * 7, yTop = cy + (sc > 0 ? 2 * sc : 12 * sc) - 4 * op - 6 * oh, lo = Math.max(cy, yTop) + op * 34 + Math.max(0, sc) * 10;
      if (op > 0.04) {
        mouthIn.setAttribute("d", `M ${f(-mw)} ${f(cy)} Q 0 ${f(2 * yTop - cy)} ${f(mw)} ${f(cy)} Q ${f(mw * (0.9 + 0.2 * oh))} ${f(lo)} 0 ${f(lo + 4)} Q ${f(-mw * (0.9 + 0.2 * oh))} ${f(lo)} ${f(-mw)} ${f(cy)} Z`);
        mouthIn.setAttribute("opacity", 1);
        tongue.setAttribute("cy", f(lo - 5)); tongue.setAttribute("rx", f(mw * 0.5)); tongue.setAttribute("opacity", f(cl((op - 0.2) * 3)));
        teeth.setAttribute("opacity", f(sc > 0.3 ? cl((op - 0.1) * 4) : 0)); teeth.setAttribute("y", f(cy - 3)); teeth.setAttribute("x", f(-mw * 0.55)); teeth.setAttribute("width", f(mw * 1.1));
        lipLine.setAttribute("d", "");
      } else {
        mouthIn.setAttribute("opacity", 0); tongue.setAttribute("opacity", 0); teeth.setAttribute("opacity", 0);
        lipLine.setAttribute("d", `M ${f(-mw * 0.8)} ${f(-sc * 4)} Q 0 ${f(sc * 12)} ${f(mw * 0.8)} ${f(-sc * 4)}`);
      }
      if (stache) stache.setAttribute("d", `M ${f(tn * 26)} ${f(46 + 4 * api.nod)} C ${f(tn * 26 + 20)} ${f(38)} ${f(tn * 26 + 44)} ${f(40)} ${f(tn * 26 + 50)} ${f(60 - 4 * op)} C ${f(tn * 26 + 30)} ${f(56 - 6 * op)} ${f(tn * 26 + 14)} ${f(56 - 4 * op)} ${f(tn * 26)} ${f(54 - 4 * op)} C ${f(tn * 26 - 14)} ${f(56 - 4 * op)} ${f(tn * 26 - 30)} ${f(56 - 6 * op)} ${f(tn * 26 - 50)} ${f(60 - 4 * op)} C ${f(tn * 26 - 44)} ${f(40)} ${f(tn * 26 - 20)} ${f(38)} ${f(tn * 26)} ${f(46 + 4 * api.nod)} Z`);
      sweat.setAttribute("opacity", f(api.sweat)); sweat.setAttribute("transform", `translate(${f(70 + fx * 0.5)},${f(-50 + 30 * cl(api.sweat))}) scale(1.2)`);
      hairFront.setAttribute("d", K.smooth(HAIR.front.map(([x, y]) => [x + tn * 10 * (1 - Math.abs(x) / 130), y]), true));
      hairBack.setAttribute("d", K.smooth(HAIR.back.map(([x, y]) => [x - tn * 6, y]), true));
      hairHi.setAttribute("d", K.smooth(HAIR.hi.map(([x, y]) => [x + tn * 12, y]), true));
      if (bunG) { bunG.setAttribute("cx", f(-tn * 30)); bunG.setAttribute("cy", -118); }
      if (ponyG) ponyG.setAttribute("transform", `translate(${f(-tn * 30)},0)`);
      api._hd = [hx, hy, api.tilt + lean * 0.6, tn];
      hat.setAttribute("display", api.hatOn ? "inline" : "none"); hat.setAttribute("transform", `translate(${f(tn * 8)},${f(-3 * api.brow)})`);
      phones.setAttribute("opacity", f(api.phones));
      cups.forEach((c, i) => { const sd = i ? 1 : -1, far = sd * tn > 0; c.setAttribute("transform", `translate(${f(sd * 108 - tn * 16)},4) scale(${f(far ? 1 - 0.4 * at : 1)},1)`); c.setAttribute("opacity", f(far ? 1 - 0.5 * at : 1)); });
      // legs: hips under the torso, two-bone IK to the feet, knees bend outward
      if (o.legs) legs.forEach((Lg, i) => {
        const Hp = [Lg.sd * 52, 430], Ft = api.feet[i];
        const [Kn, An] = ik(Hp, [Ft[0], Ft[1] - 30], 190, 180, Lg.sd > 0 ? -1 : 1);
        Lg.th.setAttribute("d", taper(Hp, 40, Kn, 32)); Lg.sh.setAttribute("d", taper(Kn, 32, An, 27));
        Lg.knee.setAttribute("cx", f(Kn[0])); Lg.knee.setAttribute("cy", f(Kn[1]));
        Lg.boot.setAttribute("transform", `translate(${f(An[0])},${f(An[1] + 28)})`);
      });
      // arms: shoulder -> elbow -> wrist, sleeves taper; hands follow the forearm unless hang[] fixes their angle
      const cosL = Math.cos(lean * Math.PI / 180), sinL = Math.sin(lean * Math.PI / 180);
      const rotP = ([x, y]) => [(x) * cosL - (y - 420) * sinL, (x) * sinL + (y - 420) * cosL + 420];
      arms.forEach((A, i) => {
        if (!api.showArms) { A.ag.setAttribute("display", "none"); A.agB.setAttribute("display", "none"); return; }
        const S2 = rotP([A.sd * (sw - 30), sh + 34]), Hh = api.hands[i];
        // the hand's depth (+ toward the camera): given as hands[i][2], or natural: in front of the torso when the
        // hand is over it, beside the body when it is not
        let hz = Hh[2];
        if (hz == null) hz = 12 + 88 * ss((sw + 20 - Math.abs(Hh[0])) / 80);
        // the elbow points out, down and back for low hands, out and down for raised hands; it slides between the two
        const up = api.elbowW[i] != null ? cl(api.elbowW[i]) : ss((S2[1] - Hh[1] + 20) / 170);
        // gravity first: the elbow hangs down, leaning out and back; for raised hands it points out to the side
        const pole = api.pole[i] || [A.sd * (0.3 + 0.75 * up), 1.0 - 0.65 * up, -0.35 + 0.25 * up];
        const [E3, W3] = ik3([S2[0], S2[1], 0], [Hh[0], Hh[1], hz], 132, 128, pole, [A.sd * 0.7, 0.7, -0.2]);
        api.joints[i] = [[S2[0], S2[1], 0], E3, W3];
        const front = api.armFront[i] != null ? api.armFront[i] : W3[2] > -25;
        A.ag.setAttribute("display", front ? "inline" : "none");
        A.agB.setAttribute("display", front ? "none" : "inline");
        const P = front ? A.F : A.Bk, hand = front ? A.handF : A.handB;
        const S = S2, E = [E3[0], E3[1]], W = [W3[0], W3[1]];
        let dx = W[0] - E[0], dy = W[1] - E[1], dd = Math.hypot(dx, dy);
        const fore = Math.min(1, dd / 128);                      // 1 side-on .. 0 forearm pointing at the camera
        if (dd < 6) { dx = W[0] - S[0]; dy = W[1] - S[1]; dd = Math.hypot(dx, dy) || 1; }
        const ux = dx / dd, uy = dy / dd;
        const Wc = [W[0] - ux * 8 * fore, W[1] - uy * 8 * fore];
        const armD = `M ${f(S[0])} ${f(S[1])} L ${f(E[0])} ${f(E[1])} L ${f(Wc[0])} ${f(Wc[1])}`;
        P.arm.setAttribute("d", armD);
        P.sh.setAttribute("d", `M ${f(S[0] + A.sd * 6)} ${f(S[1] + 8)} L ${f(E[0] + A.sd * 5)} ${f(E[1] + 4)} L ${f(Wc[0] + A.sd * 3)} ${f(Wc[1] + 2)}`);
        P.cuff.setAttribute("d", `M ${f(W[0] - ux * (10 + 12 * fore))} ${f(W[1] - uy * (10 + 12 * fore))} L ${f(W[0] - ux * 10 * fore)} ${f(W[1] - uy * 10 * fore)}`);
        if (P.slv) {
          const M = [S[0] + (E[0] - S[0]) * 0.5, S[1] + (E[1] - S[1]) * 0.5];
          P.slv.setAttribute("d", `M ${f(S[0])} ${f(S[1])} L ${f(M[0])} ${f(M[1])}`);
          P.slvSh.setAttribute("d", `M ${f(S[0] + A.sd * 4)} ${f(S[1] + 6)} L ${f(M[0] + A.sd * 4)} ${f(M[1] + 4)}`);
        }
        // mosquito bites on the bare forearm: api.bites[i] = [[u along elbow..wrist, side -1..1, size 0..1], ...]
        const bl = api.bites[i] || [];
        while (P.bumps.childNodes.length < bl.length) {
          const bg2 = K.g(P.bumps);
          K.el("circle", { r: 15, fill: "#e0605e", opacity: 0.55 }, bg2); K.el("circle", { r: 10, fill: "#ec7a76" }, bg2); K.el("circle", { r: 5, cx: -2, cy: -2, fill: "#ffb0aa" }, bg2); K.el("circle", { r: 2.2, cx: 1, cy: 1, fill: "#b8303c" }, bg2);
          P.bumps.appendChild(bg2);
        }
        [...P.bumps.childNodes].forEach((bn, k) => {
          const b = bl[k];
          if (!b || b[2] <= 0.01) { bn.setAttribute("display", "none"); return; }
          const px2 = E[0] + (W[0] - E[0]) * b[0] - uy * b[1] * 13 * B, py2 = E[1] + (W[1] - E[1]) * b[0] + ux * b[1] * 13 * B;
          bn.setAttribute("display", "inline");
          bn.setAttribute("transform", `translate(${f(px2)},${f(py2)}) scale(${f(KO.back(b[2]) * B)})`);
        });
        // hand angle: local -y along (ux, uy) plus the wrist bend
        const follow = Math.atan2(ux, -uy) * 180 / Math.PI + api.hrot[i];
        const hw = api.hw[i] != null ? api.hw[i] : api.hang[i] != null ? 1 : 0;
        const angD = api.hang[i] != null ? KO.lerpAng(follow, api.hang[i], cl(hw)) : follow;
        const fl = api.flip[i] != null ? cl(api.flip[i]) : api.palm[i] ? 1 : 0, pv = fl > 0.5;
        // a 2D hand's handedness is fixed by which hand it is and which side faces the camera (not by its angle):
        // the character's right hand (screen left) seen palm-on has its thumb on local +x
        const ts = -A.sd * (pv ? 1 : -1);
        Object.assign(hand, { x: W[0], y: W[1], ang: angD, s: api.handS * (1 + W3[2] / 700), sx: Math.max(0.14, Math.abs(Math.cos(Math.PI * fl))), pose: api.hp[i], palm: pv, ts });
        hand.update();
      });
    };
    api.update();
    return api;
  };

  // ------------------------------------------------------------------ the character in profile (facing screen right)
  /* Waist-up side view for walking shots. Same units as KO.person (head radius ~100). Head centre at (14, 0),
     shoulder joint (2, 178), hips (0, 470). parents: { back, body, front } (the far arm, the body, the near arm).
     The near arm is the character's right arm (facing right, the right side faces the camera).
     Elbows bend one way only: the elbow sits behind/below the shoulder-wrist line, the forearm folds forward.
     Fields: x, y, s, lean (deg, about the hips), bob, tilt, nod; lid, lidLow, lx, ly, pupil, brow, worry, smile,
     open, oh, blush, light (cold light from the front 0..1), rim (moonlight from behind 0..1);
     armA [deg, deg] upper arm from vertical (+ forward), armB [deg, deg] elbow bend (>= 0, forward);
     reach [[x, y] | null, ...] wrist targets, reachW [0..1, ...]; hp [pose, pose]; hang [deg | null, ...]; hw [0..1, ...] */
  KO.profile = (parents, p, o = {}) => {
    const L = Object.assign({}, KO.LOOKS[o.look || "you"], o.lookOver || {});
    const pr = typeof parents.appendChild === "function" ? { back: parents, body: parents, front: parents } : parents;
    const id = `${p}-pf${KO._n = (KO._n || 0) + 1}`;
    const rootB = K.g(pr.back), rootM = K.g(pr.body), rootF = K.g(pr.front);
    const dk = (c, k) => KO.mix(c, "#0b1030", k);
    const mkArm = (par, far) => {
      const g = K.g(par), c = far ? dk(L.top, 0.3) : L.top, cs = far ? dk(L.topShade, 0.3) : L.topShade;
      const SH = !!L.short, sk = far ? dk(L.skin, 0.25) : L.skin, sks = far ? dk(L.skinShade, 0.25) : L.skinShade;
      const A = {
        g, far,
        sh: K.el("path", { fill: "none", stroke: SH ? sks : cs, "stroke-width": far ? (SH ? 40 : 46) : (SH ? 44 : 50), "stroke-linecap": "round", "stroke-linejoin": "round" }, g),
        arm: K.el("path", { fill: "none", stroke: SH ? sk : c, "stroke-width": far ? (SH ? 34 : 40) : (SH ? 38 : 44), "stroke-linecap": "round", "stroke-linejoin": "round" }, g),
        hi: K.el("path", { fill: "none", stroke: "#dff2ff", "stroke-width": 7, "stroke-linecap": "round", opacity: 0 }, g),
        cuff: K.el("path", { fill: "none", stroke: cs, "stroke-width": far ? 38 : 42, "stroke-linecap": "round", display: SH ? "none" : "inline" }, g),
      };
      if (SH) {
        A.slvSh = K.el("path", { fill: "none", stroke: cs, "stroke-width": far ? 52 : 58, "stroke-linecap": "round" }, g);
        A.slv = K.el("path", { fill: "none", stroke: c, "stroke-width": far ? 46 : 52, "stroke-linecap": "round" }, g);
      }
      A.hand = KO.hand(g, far ? Object.assign({}, L, { skin: dk(L.skin, 0.25), skinShade: dk(L.skinShade, 0.25), skinHi: dk(L.skinHi, 0.25) }) : L, {});
      return A;
    };
    const farArm = mkArm(rootB, true);
    const body = K.g(rootM, { "data-layout-allow-orbit": "true" });   // leans about the hips
    // neck, torso (hoodie), hood, strings, pocket
    K.el("path", { d: "M -6 56 L 40 56 L 46 152 L -20 152 Z", fill: L.skinShade }, body);
    const TORSO = [[20, 134], [46, 150], [64, 190], [72, 252], [74, 320], [82, 392], [74, 460], [70, 640], [-64, 640], [-66, 470], [-60, 380], [-66, 290], [-72, 214], [-66, 164], [-50, 140], [-10, 128]];
    const torsoD = K.smooth(TORSO, true);
    const tcp = K.el("clipPath", { id: `${id}-t` }, body); K.el("path", { d: torsoD }, tcp);
    K.el("path", { d: torsoD, fill: L.top }, body);
    const tIn = K.g(body, { "clip-path": `url(#${id}-t)` });
    K.el("path", { d: K.smooth([[-20, 120], [-60, 140], [-74, 214], [-66, 300], [-62, 400], [-68, 640], [-28, 640], [-32, 470], [-28, 380], [-34, 290], [-38, 214], [-34, 170]], true), fill: L.topShade, opacity: 0.9 }, tIn);
    const lightG = K.el("linearGradient", { id: `${id}-lg`, gradientUnits: "userSpaceOnUse", x1: 96, y1: 0, x2: -10, y2: 0 }, body);
    [[0, "#e6f6ff", 0.85], [0.45, "#a8d8ff", 0.35], [1, "#a8d8ff", 0]].forEach(([of, c, a2]) => K.el("stop", { offset: of, "stop-color": c, "stop-opacity": a2 }, lightG));
    const tLight = K.el("rect", { x: -90, y: 100, width: 190, height: 560, fill: `url(#${id}-lg)`, opacity: 0 }, tIn);
    const rimG = K.el("linearGradient", { id: `${id}-rg`, gradientUnits: "userSpaceOnUse", x1: -80, y1: 0, x2: -40, y2: 0 }, body);
    [[0, "#8fa8ff", 0.6], [1, "#8fa8ff", 0]].forEach(([of, c, a2]) => K.el("stop", { offset: of, "stop-color": c, "stop-opacity": a2 }, rimG));
    const tRim = K.el("rect", { x: -90, y: 100, width: 60, height: 560, fill: `url(#${id}-rg)`, opacity: 0 }, tIn);
    if (L.hood !== false) {   // the hoodie: pocket, waistband, hood and strings (a T-shirt look sets hood: false)
      K.el("path", { d: "M 52 338 Q 70 346 84 374", fill: "none", stroke: L.topShade, "stroke-width": 6, "stroke-linecap": "round" }, tIn);
      K.el("path", { d: "M 56 342 Q 66 400 60 456", fill: "none", stroke: L.topShade, "stroke-width": 6, "stroke-linecap": "round" }, tIn);
      K.el("path", { d: "M -80 470 L 90 470", stroke: L.topShade, "stroke-width": 14 }, tIn);
      K.el("path", { d: K.smooth([[-78, 148], [-74, 108], [-44, 90], [-8, 96], [16, 124], [-2, 144], [-40, 156]], true), fill: L.topShade }, body);
      K.el("path", { d: "M -64 120 Q -40 100 -10 106", fill: "none", stroke: dk(L.topShade, 0.25), "stroke-width": 6, "stroke-linecap": "round" }, body);
      [[30, 140, 38, 238], [20, 144, 26, 228]].forEach(([x1, y1, x2, y2]) => { K.el("path", { d: `M ${x1} ${y1} Q ${x1 + 6} ${(y1 + y2) / 2} ${x2} ${y2}`, fill: "none", stroke: L.topHi, "stroke-width": 5, "stroke-linecap": "round" }, body); K.el("rect", { x: x2 - 4, y: y2, width: 8, height: 14, rx: 3, fill: "#e8eef8" }, body); });
    } else {
      K.el("path", { d: "M -26 142 Q 10 160 48 150", fill: "none", stroke: L.topShade, "stroke-width": 11, "stroke-linecap": "round" }, body);
    }
    // head
    const headG = K.g(body), head = K.g(headG);
    const HEAD = [[-4, -104], [44, -98], [80, -72], [96, -38], [99, -14], [94, -2], [100, 10], [114, 26], [126, 38], [118, 46], [104, 48], [102, 58], [98, 64], [102, 72], [98, 84], [88, 98], [66, 106], [40, 100], [14, 88], [-24, 80], [-60, 62], [-88, 30], [-100, -14], [-90, -60], [-56, -94]];
    const headD = K.smooth(HEAD, true);
    const hcp = K.el("clipPath", { id: `${id}-h` }, head); K.el("path", { d: headD }, hcp);
    K.el("path", { d: headD, fill: L.skin }, head);
    const hIn = K.g(head, { "clip-path": `url(#${id}-h)` });
    K.el("path", { d: K.smooth([[-110, 30], [-40, 96], [40, 108], [120, 70], [130, 140], [-110, 140]], true), fill: L.skinShade, opacity: 0.4 }, hIn);
    const cheek = K.el("ellipse", { cx: 64, cy: 34, rx: 17, ry: 10, fill: L.cheek, opacity: 0.35 }, hIn);
    const hlg = K.el("linearGradient", { id: `${id}-hl`, gradientUnits: "userSpaceOnUse", x1: 130, y1: 0, x2: 20, y2: 0 }, head);
    [[0, "#eaf8ff", 0.8], [0.5, "#a8d8ff", 0.3], [1, "#a8d8ff", 0]].forEach(([of, c, a2]) => K.el("stop", { offset: of, "stop-color": c, "stop-opacity": a2 }, hlg));
    const hLight = K.el("rect", { x: 0, y: -120, width: 140, height: 240, fill: `url(#${id}-hl)`, opacity: 0 }, hIn);
    const hrg = K.el("linearGradient", { id: `${id}-hr`, gradientUnits: "userSpaceOnUse", x1: -104, y1: 0, x2: -70, y2: 0 }, head);
    [[0, "#8fa8ff", 0.6], [1, "#8fa8ff", 0]].forEach(([of, c, a2]) => K.el("stop", { offset: of, "stop-color": c, "stop-opacity": a2 }, hrg));
    const hRim = K.el("rect", { x: -110, y: -120, width: 50, height: 240, fill: `url(#${id}-hr)`, opacity: 0 }, hIn);
    K.el("path", { d: "M 104 32 Q 112 40 106 45", fill: "none", stroke: L.skinShade, "stroke-width": 4.5, "stroke-linecap": "round" }, head);
    // ear
    const ear = K.g(head, { transform: "translate(-16,10)" });
    K.el("ellipse", { rx: 19, ry: 27, fill: L.skinShade }, ear); K.el("ellipse", { cx: 2, rx: 11, ry: 17, fill: L.skin }, ear);
    K.el("path", { d: "M 4 -12 Q -8 -4 2 10", fill: "none", stroke: L.skinShade, "stroke-width": 4, "stroke-linecap": "round" }, ear);
    // eye: white, iris toward the front, upper lid, lashes
    const eyeD = "M 56 -20 C 68 -26 82 -22 88 -10 C 84 2 72 8 58 4 C 52 -2 52 -14 56 -20 Z";
    const ecp = K.el("clipPath", { id: `${id}-e` }, head); K.el("path", { d: eyeD }, ecp);
    const eIn = K.g(head, { "clip-path": `url(#${id}-e)` });
    K.el("path", { d: eyeD, fill: "#fdfaf6" }, eIn);
    const iris = K.el("circle", { r: 10, fill: L.iris }, eIn), pupil = K.el("circle", { r: 5.8, fill: "#140c18" }, eIn), glint = K.el("circle", { r: 2.8, fill: "#ffffff" }, eIn);
    const lidU = K.el("rect", { x: 44, y: -34, width: 52, height: 0, fill: L.skin }, eIn), lidD = K.el("rect", { x: 44, y: 12, width: 52, height: 0, fill: L.skin }, eIn);
    const lash = K.el("path", { fill: "none", stroke: L.hair, "stroke-width": 4.5, "stroke-linecap": "round" }, head);
    K.el("path", { d: "M 60 5 Q 72 9 86 1", fill: "none", stroke: L.skinShade, "stroke-width": 2.5, "stroke-linecap": "round", opacity: 0.8 }, head);
    const brow = K.el("path", { fill: "none", stroke: L.brow, "stroke-width": 9, "stroke-linecap": "round" }, head);
    const mouthO = K.el("ellipse", { fill: L.mouth, opacity: 0 }, head), mouthL = K.el("path", { fill: "none", stroke: L.lip, "stroke-width": 5, "stroke-linecap": "round" }, head);
    // curly hair: a bumpy cap over the top and back, a sideburn in front of the ear
    const hairPts = [];
    for (let k = 0; k <= 14; k++) { const ph = (40 + k * (205 - 40) / 14) * Math.PI / 180, R = k % 2 ? 110 : 124; hairPts.push([-4 + R * Math.cos(ph), -10 - R * Math.sin(ph)]); }
    hairPts.push([-98, 44], [-72, 44], [-48, 18], [-30, -22], [-2, -30], [26, -30], [26, 12], [16, 14], [12, -16], [40, -46], [74, -62], [84, -74]);
    K.el("path", { d: K.smooth(hairPts, true), fill: L.hair }, head);
    K.el("path", { d: K.smooth([[-60, -100], [-10, -116], [40, -104], [10, -100], [-30, -96]], true), fill: L.hairHi, opacity: 0.9 }, head);
    const nearArm = mkArm(rootF, false);
    const api = {
      L, x: o.x || 0, y: o.y || 0, s: o.s || 1, lean: 0, bob: 0, tilt: 0, nod: 0,
      lid: 0.12, lidLow: 0.02, lx: 0, ly: 0, pupil: 1, brow: 0, worry: 0, smile: 0.1, open: 0, oh: 0, blush: 0, light: 0, rim: 0,
      armA: [0, 0], armB: [14, 14], reach: [null, null], reachW: [0, 0], hp: ["relax", "relax"], hang: [null, null], hw: [0, 0], joints: [null, null],
      handS: o.handS || 1.28, rootB, rootM, rootF,
    };
    api.update = () => {
      const tr = `translate(${f(api.x)},${f(api.y)}) scale(${f(api.s)})`;
      [rootB, rootM, rootF].forEach((r) => r.setAttribute("transform", tr));
      body.setAttribute("transform", `translate(0,${f(api.bob)}) rotate(${f(api.lean)} 0 470)`);
      headG.setAttribute("transform", `translate(14,${f(4 * api.nod)}) rotate(${f(api.tilt + 6 * api.nod)} 0 80)`);
      tLight.setAttribute("opacity", f(api.light)); hLight.setAttribute("opacity", f(api.light));
      tRim.setAttribute("opacity", f(api.rim)); hRim.setAttribute("opacity", f(api.rim));
      cheek.setAttribute("opacity", f(0.3 + 0.5 * api.blush));
      const px = 78 + api.lx * 4, py = -8 + api.ly * 5, pz = api.pupil;
      iris.setAttribute("cx", f(px)); iris.setAttribute("cy", f(py)); pupil.setAttribute("cx", f(px + 1)); pupil.setAttribute("cy", f(py)); pupil.setAttribute("r", f(5.8 * pz));
      glint.setAttribute("cx", f(px - 3)); glint.setAttribute("cy", f(py - 4));
      const yU = -24 + 30 * cl(api.lid), yD = 6 - 26 * cl(api.lidLow);
      lidU.setAttribute("height", f(Math.max(0, yU + 34))); lidD.setAttribute("y", f(yD)); lidD.setAttribute("height", f(Math.max(0, 14 - yD)));
      lash.setAttribute("d", `M ${f(54)} ${f(yU + 4)} Q 72 ${f(yU - 2)} 90 ${f(yU + 4)} l 6 -6`);
      const b0 = -36 - 8 * api.brow;
      brow.setAttribute("d", `M 54 ${f(b0 + 2)} Q 72 ${f(b0 - 6)} 92 ${f(b0 - 8 * api.worry + 6 * 0)}`);
      const op = cl(Math.max(api.open, api.oh));
      mouthO.setAttribute("cx", 95); mouthO.setAttribute("cy", 68); mouthO.setAttribute("rx", f(4 + 4 * op)); mouthO.setAttribute("ry", f(2 + 9 * op)); mouthO.setAttribute("opacity", op > 0.05 ? 1 : 0);
      mouthL.setAttribute("d", op > 0.05 ? "" : `M 86 ${f(66 - 5 * api.smile)} Q 94 ${f(68 + 2 * api.smile)} 101 64`);
      // arms: swing angles, or two-bone IK to a reach target; the elbow always sits behind/below (out = +1)
      const la = api.lean * Math.PI / 180, rot = ([x, y]) => [x * Math.cos(la) - (y - 470) * Math.sin(la), x * Math.sin(la) + (y - 470) * Math.cos(la) + 470 + api.bob];
      [nearArm, farArm].forEach((A, i) => {
        const S = rot([i ? -6 : 4, 178]);
        const a = api.armA[i] * Math.PI / 180, b = (api.armA[i] + Math.max(0, api.armB[i])) * Math.PI / 180;
        let E = [S[0] + 136 * Math.sin(a), S[1] + 136 * Math.cos(a)], W = [E[0] + 126 * Math.sin(b), E[1] + 126 * Math.cos(b)];
        const rw = cl(api.reachW[i] || 0);
        if (rw > 0 && api.reach[i]) {
          const T = [W[0] + (api.reach[i][0] - W[0]) * rw, W[1] + (api.reach[i][1] - W[1]) * rw];
          [E, W] = ik(S, T, 136, 126, 1);
        }
        api.joints[i] = [S, E, W];
        const dx = W[0] - E[0], dy = W[1] - E[1], dd = Math.hypot(dx, dy) || 1, ux = dx / dd, uy = dy / dd;
        const Wc = [W[0] - ux * 8, W[1] - uy * 8], D = `M ${f(S[0])} ${f(S[1])} L ${f(E[0])} ${f(E[1])} L ${f(Wc[0])} ${f(Wc[1])}`;
        A.arm.setAttribute("d", D);
        A.sh.setAttribute("d", `M ${f(S[0] - 5)} ${f(S[1] + 6)} L ${f(E[0] - 5)} ${f(E[1] + 3)} L ${f(Wc[0] - 3)} ${f(Wc[1] + 2)}`);
        A.hi.setAttribute("d", `M ${f(S[0] + 16)} ${f(S[1] + 10)} L ${f(E[0] + 14)} ${f(E[1])} L ${f(Wc[0] + 10)} ${f(Wc[1])}`); A.hi.setAttribute("opacity", 0);
        A.cuff.setAttribute("d", `M ${f(W[0] - ux * 22)} ${f(W[1] - uy * 22)} L ${f(W[0] - ux * 10)} ${f(W[1] - uy * 10)}`);
        if (A.slv) {
          const M = [S[0] + (E[0] - S[0]) * 0.45, S[1] + (E[1] - S[1]) * 0.45];
          A.slv.setAttribute("d", `M ${f(S[0])} ${f(S[1])} L ${f(M[0])} ${f(M[1])}`);
          A.slvSh.setAttribute("d", `M ${f(S[0] - 4)} ${f(S[1] + 5)} L ${f(M[0] - 4)} ${f(M[1] + 3)}`);
        }
        const follow = Math.atan2(ux, -uy) * 180 / Math.PI;
        const ang = api.hang[i] != null ? KO.lerpAng(follow, api.hang[i], cl(api.hw[i] ?? 1)) : follow;
        Object.assign(A.hand, { x: W[0], y: W[1], ang, s: api.handS, sx: A.far ? 0.72 : 0.82, pose: api.hp[i], palm: A.far, ts: -1 });
        A.hand.update();
      });
    };
    api.near = nearArm; api.far = farArm;
    api.update();
    return api;
  };

  // ------------------------------------------------------------------ the branded transition: the borehole iris
  /* the frame closes to a round hole with a steel flange (the borehole seen from above) and opens on the next shot.
     set(k): 0 open .. 1 shut. Chapter changes only. */
  KO.iris = (over, p) => {
    const g = K.g(over, { "data-layout-allow-overflow": "true" });
    const mask = K.el("path", { fill: "#0b0d1e", "fill-rule": "evenodd" }, g);
    const rim = K.el("circle", { fill: "none", stroke: "#6f7f9f", "stroke-width": 26 }, g);
    const rimHi = K.el("circle", { fill: "none", stroke: "#a9b8d6", "stroke-width": 6 }, g);
    const bolts = [0, 1, 2, 3, 4, 5, 6, 7].map(() => K.el("circle", { r: 9, fill: "#4a5878" }, g));
    return {
      g,
      set: (k, cx = 540, cy = 860) => {
        const kk = cl(k), r = 1300 * (1 - sm(kk)) + 0.01;
        g.setAttribute("display", kk > 0.001 && kk < 0.999 ? "inline" : kk >= 0.999 ? "inline" : "none");
        mask.setAttribute("d", `M -100 -100 L 1180 -100 L 1180 2020 L -100 2020 Z M ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)} Z`);
        [rim, rimHi].forEach((c) => { c.setAttribute("cx", f(cx)); c.setAttribute("cy", f(cy)); c.setAttribute("r", f(r + 13)); c.setAttribute("opacity", f(kk > 0.02 ? 1 : 0)); });
        rimHi.setAttribute("r", f(r + 4));
        bolts.forEach((b, i) => { const a = i * Math.PI / 4 + 0.3; b.setAttribute("cx", f(cx + Math.cos(a) * (r + 13))); b.setAttribute("cy", f(cy + Math.sin(a) * (r + 13))); b.setAttribute("opacity", f(kk > 0.02 ? 1 : 0)); b.setAttribute("r", f(Math.min(12, 4 + r * 0.02))); });
      },
    };
  };
  /* closing over the last `d` seconds of a scene, opening over the first `d` seconds of the next */
  KO.irisOut = (t, DUR, d = 0.32) => sm(cl((t - (DUR - d)) / d));
  KO.irisIn = (t, d = 0.36) => 1 - sm(cl((t - 0.03) / d));
})();
