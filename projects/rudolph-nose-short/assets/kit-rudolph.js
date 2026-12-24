// Rudolph's nose kit: the reindeer, the treadmill lab, the thermal view, the vessel
// close-up, the heat-exchanger air, the steam split, the ultraviolet world.
// Built on the DZ.giraffe animal-rig pattern (assets/kit-dizzy.js): profile body, legs
// pivoting at the hip (two-bone IK, planted feet), neck/head rotation about the neck base,
// X-ray-style vessel cutaways from DZ.body / HE.heart. Loaded last, after kit-heart.js
// and kit-dizzy.js (kit-dizzy.js destructures window.HEART at load; never reorder).
(function () {
  "use strict";
  const K = window.KIT, KP = window.KITPLUS, KO = window.OCEAN, KH = window.HUMAN, HE = window.HEART;
  const RG = window.RIG, RO = window.ROGUE, SN = window.SUN;
  const f = K.f;
  const RU = (window.RUDOLPH = {});
  const { rect, circ, ell, path, tube, clamp, sm, mix } = HE;
  const cl = (x) => Math.max(0, Math.min(1, x));
  const D2R = Math.PI / 180;
  const lerp = (a, b, u) => a + (b - a) * u;
  let uid = 0;
  const el = (tag, a, p) => K.el(tag, a, p);

  RU.PAL = {
    coat: "#a06a3c", coatHi: "#c08a52", coatShade: "#7a4a28", coatDark: "#5a3418",
    muzzle: "#8a5a33", hoof: "#3a2415", antler: "#6a3a1a",
    noseCold: "#7a3a1a", noseHot: "#ff3a2a", noseCore: "#ffd23f",
    // thermal palette: cold blue body, the nose burning red and yellow
    thBody: "#2a4a8a", thHi: "#3a5aa8", thShade: "#1a2a5a", thDark: "#12203f", thLeg: "#24407a",
    uv: "#b18cff", uvHi: "#e0ccff", uvDeep: "#5a2a9a",
  };

  // ------------------------------------------------------------------ stars of three sizes
  /* Stars in a box, three sizes (small dots, medium, big with a halo), twinkling. o: { x0, x1, y0, y1, n, seed }.
     update(t): opacity of each star breathes on its own phase. */
  RU.stars = (parent, o = {}) => {
    const Rn = K.rng(o.seed ?? 5), g = K.g(parent), list = [];
    const x0 = o.x0 ?? -400, x1 = o.x1 ?? 1480, y0 = o.y0 ?? -300, y1 = o.y1 ?? 1300, n = o.n ?? 110;
    for (let i = 0; i < n; i++) {
      const r = Rn();
      const size = r < 0.62 ? 1.2 + Rn() * 1.0 : r < 0.9 ? 2.2 + Rn() * 1.2 : 3.4 + Rn() * 1.6;
      const x = x0 + Rn() * (x1 - x0), y = y0 + Rn() * (y1 - y0);
      const sg = K.g(g);
      if (size > 3.2) circ(sg, x, y, size * 2.6, "#ffffff", { opacity: 0.12 });
      const c = circ(sg, x, y, size, "#ffffff", { opacity: 0.9 });
      if (size > 2.2) path(sg, `M ${f(x - size * 2.2)} ${f(y)} L ${f(x + size * 2.2)} ${f(y)} M ${f(x)} ${f(y - size * 2.2)} L ${f(x)} ${f(y + size * 2.2)}`, "#ffffff", { stroke: "#ffffff", "stroke-width": 1.2, opacity: 0.5 });
      list.push({ g: sg, c, ph: Rn() * 6.28, sp: 0.6 + Rn() * 1.4, a: 0.45 + Rn() * 0.5 });
    }
    return { g, update: (t) => list.forEach((s) => s.g.setAttribute("opacity", f(s.a * (0.6 + 0.4 * Math.sin(t * s.sp + s.ph))))) };
  };

  // ------------------------------------------------------------------ dust motes
  /* Slow drifting motes for depth in dark scenes. o: { x0, x1, y0, y1, n, seed, color }. update(t). */
  RU.motes = (parent, o = {}) => {
    const Rn = K.rng(o.seed ?? 9), g = K.g(parent), list = [];
    const x0 = o.x0 ?? -200, x1 = o.x1 ?? 1280, y0 = o.y0 ?? -100, y1 = o.y1 ?? 2000, n = o.n ?? 26;
    for (let i = 0; i < n; i++) {
      const r = 2 + Rn() * 4;
      list.push({ e: circ(g, 0, 0, r, o.color || "#cfe0ff", { opacity: 0.3 }), x: x0 + Rn() * (x1 - x0), y: y0 + Rn() * (y1 - y0), v: 6 + Rn() * 14, ph: Rn() * 6.28, a: 0.12 + Rn() * 0.25 });
    }
    return { g, update: (t) => list.forEach((m) => {
      const y = y0 + (((m.y - y0 + m.v * t) % (y1 - y0)) + (y1 - y0)) % (y1 - y0);
      m.e.setAttribute("cx", f(m.x + 18 * Math.sin(t * 0.4 + m.ph)));
      m.e.setAttribute("cy", f(y));
      m.e.setAttribute("opacity", f(m.a * (0.6 + 0.4 * Math.sin(t * 0.8 + m.ph * 2))));
    }) };
  };

  // ------------------------------------------------------------------ fog wisps
  /* Long soft fog bands drifting across the frame. Drawn as irregular wavy blobs, never
     perfect ellipses: a hard-edged flat ellipse reads as a plate or lens on the horizon.
     o: { x, y, w, seed, color }. set(t, k): k 0..1 opacity. */
  RU.fog = (parent, o = {}) => {
    const Rn = K.rng(o.seed ?? 4), g = K.g(parent), bands = [];
    const n = o.n ?? 4;
    for (let i = 0; i < n; i++) {
      const y = (o.y ?? 900) + i * 260 + (Rn() - 0.5) * 120, w = (o.w ?? 900) * (0.7 + Rn() * 0.6);
      const pts = [];
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2;
        pts.push([Math.cos(a) * (w / 2) * (0.75 + Rn() * 0.5), Math.sin(a) * (46 + Rn() * 30) * (0.6 + Rn() * 0.8)]);
      }
      const e = path(g, K.smooth(pts, true), o.color || "#cdd8f2", { opacity: 0 });
      bands.push({ e, x: (o.x ?? 540) + (Rn() - 0.5) * 500, y, v: 14 + Rn() * 22, ph: Rn() * 6.28, w });
    }
    return { g, set: (t, k = 1) => bands.forEach((b, i) => {
      const x = ((b.x + b.v * t + 400) % 1900) - 400;
      b.e.setAttribute("transform", `translate(${f(x)},${f(b.y)})`);
      b.e.setAttribute("opacity", f(cl(k) * (0.22 + 0.1 * Math.sin(t * 0.5 + b.ph))));
    }) };
  };

  // ------------------------------------------------------------------ the Arctic night
  /* Dresses an RO.stage as a deep blue Arctic night: stars, moon, aurora, hills, pines, snow
     ground with drifts and rocks, falling snow in the near layer, near pines cropped by the frame
     edge, dust motes. o: { seed, moon [x, y], aurora (0..1), snowN, groundY }.
     Returns { update(t) } driving stars, aurora, snowfall and motes. */
  RU.night = (S, o = {}) => {
    const Rn = K.rng(o.seed ?? 11), GY = o.groundY ?? 1560;
    const stars = RU.stars(S.far, { seed: (o.seed ?? 11) + 1, n: 120, y1: 1100 });
    const mx = (o.moon && o.moon[0]) ?? 830, my = (o.moon && o.moon[1]) ?? 320;
    KO.glow(S.far, { x: mx, y: my, r: 420, color: "white", p: S.p, core: 0, k: 0.5 });
    circ(S.far, mx, my, 74, "#fff4d8");
    circ(S.far, mx - 18, my - 12, 12, "#e8d9b0", { opacity: 0.7 });
    circ(S.far, mx + 22, my + 16, 9, "#e8d9b0", { opacity: 0.6 });
    circ(S.far, mx + 8, my - 26, 6, "#e8d9b0", { opacity: 0.5 });
    const aurora = SN.aurora(S.far, { p: S.p, n: 3, y: 300, seed: (o.seed ?? 11) + 3 });
    SN.hills(S.mid, { y: GY - 260, amp: 90, n: 7, seed: (o.seed ?? 11) + 5, c: "#16294f", x0: -600, x1: 1700, yb: GY + 40 });
    SN.hills(S.mid, { y: GY - 120, amp: 70, n: 6, seed: (o.seed ?? 11) + 6, c: "#1d3560", x0: -600, x1: 1700, yb: GY + 40 });
    // AD N4 (rework 3): the centre pine at x 620 sat 80 px higher, so its white snow-cap tip
    // (screen y about 1141-1155) grazed the caption band in the night scenes; dropped 80 px
    // so the tip clears y 1130 everywhere. The other pines were never in the band.
    [[-80, GY - 190, 0.9], [1080, GY - 210, 1.0], [620, GY - 90, 0.7], [240, GY - 150, 0.55], [880, GY - 160, 0.6]].forEach(([x, y, s]) => RO.pine(S.mid, x, y, s, { color: "#142c4e", shade: "#0d1f3a" }));
    // the snow ground: a pale blue field with drifts, sparkles and rocks, so it is never a blank sheet
    rect(S.act, -600, GY - 40, 2300, 500, "#d7e2f7");
    for (let i = 0; i < 12; i++) ell(S.act, -300 + Rn() * 1700, GY + 30 + Rn() * 360, 90 + Rn() * 160, 16 + Rn() * 22, i % 3 ? "#e8effc" : "#b8c8e8", { opacity: 0.55 + Rn() * 0.3 });
    for (let i = 0; i < 40; i++) circ(S.act, -300 + Rn() * 1700, GY + Rn() * 420, 1.5 + Rn() * 2.5, "#ffffff", { opacity: 0.5 + Rn() * 0.4 });
    [[180, GY + 330, 30], [900, GY + 380, 38], [520, GY + 240, 22]].forEach(([x, y, r]) => {
      ell(S.act, x, y, r, r * 0.42, "#a9bde0"); ell(S.act, x - r * 0.2, y - r * 0.14, r * 0.7, r * 0.26, "#c9d6f2");
    });
    // near pines cropped by the frame edge (dark, in the foreground)
    RO.pine(S.near, -90, 2020, 1.35, { color: "#0a1230", shade: "#060b20" });
    RO.pine(S.near, 1180, 2020, 1.5, { color: "#0a1230", shade: "#060b20" });
    const snow = RO.snowfall(S.near, { seed: (o.seed ?? 11) + 8, n: o.snowN ?? 70, v: 110 });
    const motes = RU.motes(S.near, { seed: (o.seed ?? 11) + 9, n: 20 });
    const api = { stars, aurora, snow, motes };
    api.update = (t) => {
      stars.update(t);
      aurora.update(t, o.aurora ?? 0.4);
      snow.update(t, 1);
      motes.update(t);
    };
    api.update(0);
    return api;
  };

  // ------------------------------------------------------------------ the reindeer
  /* Profile reindeer facing +x, hooves on y = 0, about 700 wide and 480 tall (antlers to -480).
     Stocky body with a shoulder hump, short thick near-horizontal neck, big head with a muzzle,
     branched antlers, long legs pivoting at the hip with a real walk cycle (two-bone IK, planted
     feet, body bob). o: { x, y, s, seed, thermal (cold-blue palette for the thermal camera) }.
     set(t, st): st = { phase (walk cycles), walk (0..1 rate), neck (deg, + head up), head (deg nod),
     blink (0..1), eat (0..1 head dip), heat (0..1 nose glow), breath }. */
  RU.reindeer = (parent, o = {}) => {
    const P = o.thermal ? { coat: RU.PAL.thBody, hi: RU.PAL.thHi, shade: RU.PAL.thShade, dark: RU.PAL.thDark, leg: RU.PAL.thLeg, muzzle: RU.PAL.thShade, antler: "#16294f", hoof: "#0a1428" }
      : { coat: RU.PAL.coat, hi: RU.PAL.coatHi, shade: RU.PAL.coatShade, dark: RU.PAL.coatDark, leg: RU.PAL.coat, muzzle: RU.PAL.muzzle, antler: RU.PAL.antler, hoof: RU.PAL.hoof };
    const g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(o.s || 1)})` });
    const id = `ru${++uid}`, defs = el("defs", {}, g);
    // the nose glow: near-white core, red-yellow ring, wide soft halo (the film's one glowing accent)
    const glowGrad = el("radialGradient", { id: id + "-glow", cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    [["0", "#ffffff", 0.95], ["0.18", "#ffd23f", 0.85], ["0.45", "#ff5a2a", 0.5], ["0.75", "#ff3a2a", 0.16], ["1", "#ff3a2a", 0]].forEach(([of, c, a]) => el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, glowGrad));
    const body = K.g(g);
    // far legs first (darker), under the body
    const legs = [];
    const mkLeg = (hx, ph, near) => {
      const lg = K.g(body);
      const up = path(lg, "", near ? P.leg : P.shade), low = path(lg, "", near ? P.leg : P.shade);
      const hoof = path(lg, "", P.hoof);
      legs.push({ lg, up, low, hoof, hx, ph, near });
      return lg;
    };
    mkLeg(-160, 0, false); mkLeg(140, 0.5, false);
    // the body: stocky, with a shoulder hump at the front third
    const BD = K.smooth([[-200, -150], [-190, -196], [-145, -228], [-100, -252], [-55, -238], [0, -222], [100, -216], [170, -200], [200, -168], [194, -130], [162, -100], [65, -88], [-65, -92], [-162, -104]], true);
    const bcp = el("clipPath", { id: id + "-b" }, defs); path(bcp, BD, "#000");
    path(body, BD, P.coat);
    const bIn = K.g(body, { "clip-path": `url(#${id}-b)` });
    ell(bIn, -100, -232, 70, 34, P.coat);                                  // the shoulder hump, same coat
    ell(bIn, 0, -100, 150, 42, P.hi, { opacity: 0.55 });                    // pale belly
    path(bIn, K.smooth([[-200, -150], [-145, -228], [-55, -240], [100, -216], [200, -168], [194, -130], [162, -100], [-65, -92], [-162, -104]], true), P.shade, { opacity: 0.35, transform: "translate(0,18)" });
    // stubby tail tucked against the rump (D3: no more stick tail)
    path(body, "M -198 -172 Q -232 -170 -236 -146 Q -224 -130 -202 -140 Q -194 -156 -198 -172 Z", P.shade);
    path(body, "M -200 -196 Q -110 -252 -40 -232", "none", { stroke: P.hi, "stroke-width": 7, "stroke-linecap": "round", opacity: 0.6 });
    // near legs over the body
    mkLeg(-140, 0.5, true); mkLeg(150, 0, true);
    // the neck and head rotate about the neck base (165, -185)
    const NB = [165, -185];
    const neckG = K.g(body), neckIn = K.g(neckG);
    // neck: short, thick, near-horizontal (about 15 degrees); drawn in neck-local coords (base at 0,0, head at ~150,-40)
    path(neckIn, K.smooth([[-52, 55], [-20, 5], [50, -30], [110, -48], [140, -38], [132, 0], [70, 25], [10, 55]], true), P.coat);
    path(neckIn, K.smooth([[-40, 42], [20, 8], [90, -22], [140, -36]], true), P.hi, { opacity: 0.18, transform: "translate(0,10)" });
    const headG = K.g(neckIn, { transform: "translate(150,-40) scale(1.25)" }), headIn = K.g(headG);
    // head: big skull (25% larger), broad muzzle, ear, branched antlers
    path(headIn, K.smooth([[-38, 6], [-44, -26], [-18, -46], [30, -44], [74, -32], [102, -16], [98, 10], [60, 20], [10, 22]], true), P.coat);
    path(headIn, K.smooth([[48, -30], [102, -16], [98, 10], [56, 22]], true), P.muzzle);
    path(headIn, "M -38 2 Q -52 -18 -38 -34 Q -22 -22 -18 -4 Z", P.shade);   // ear
    path(headIn, "M -38 2 Q -50 -14 -38 -30", "none", { stroke: P.dark, "stroke-width": 4, "stroke-linecap": "round" });
    // branched antlers: thick beams, brow tines, palmation at the tips (no bare twigs)
    const ant = (sx) => {
      const ag = K.g(headIn);
      const beam = `M ${-6 * sx} -38 C ${-2 * sx} -78 ${6 * sx} -110 ${14 * sx} -138`;
      tube(ag, beam, P.antler, 13);
      tube(ag, `M ${-4 * sx} -52 C ${12 * sx} -44 ${28 * sx} -42 ${44 * sx} -44`, P.antler, 8);   // brow tine, forward
      tube(ag, `M ${-2 * sx} -78 C ${-22 * sx} -92 ${-34 * sx} -104 ${-40 * sx} -122`, P.antler, 8);
      tube(ag, `M ${4 * sx} -104 C ${-8 * sx} -118 ${-16 * sx} -132 ${-18 * sx} -148`, P.antler, 7);
      tube(ag, `M ${10 * sx} -122 C ${24 * sx} -134 ${34 * sx} -140 ${40 * sx} -154`, P.antler, 7);
      tube(ag, `M ${14 * sx} -138 C ${12 * sx} -156 ${12 * sx} -168 ${16 * sx} -182`, P.antler, 7);
      ell(ag, 15 * sx, -184, 16, 8, P.antler, { transform: `rotate(${f(28 * sx)} ${f(15 * sx)} -184)` });  // palmation at the tip
      return ag;
    };
    ant(-1); ant(1);
    const eye = ell(headIn, 22, -18, 9, 10, "#1c1233"), eyeHi = circ(headIn, 25, -22, 3, "#ffffff");
    // a small violet glint star centred on the pupil, driven by st.eyeGlint (0..1)
    const eyeGlint = K.g(headIn, { opacity: 0 });
    circ(eyeGlint, 22, -18, 10, "#b18cff", { opacity: 0.3 });
    path(eyeGlint, "M 22 -30 L 25 -21 L 34 -18 L 25 -15 L 22 -6 L 19 -15 L 10 -18 L 19 -21 Z", "#e0ccff");
    const lid = path(headIn, "", P.coat);
    tube(headIn, "M 8 -32 q 14 -8 28 0", P.dark, 4);
    ell(headIn, 88, -2, 5, 3.5, P.dark);                                     // nostril
    const mouth = tube(headIn, "", P.dark, 4);
    // the nose: a warm red dot with the glow halo behind it; the halo sits in the head group
    const glow = circ(headIn, 100, -4, 92, `url(#${id}-glow)`, { opacity: 0 });
    const noseCore = circ(headIn, 100, -4, 20, RU.PAL.noseCore, { opacity: 0 });
    const noseGrad = el("radialGradient", { id: id + "-nose", cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    [["0", "#ffd23f", 1], ["0.55", "#ff5a2a", 1], ["1", "#ff3a2a", 1]].forEach(([of, c, a]) => el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, noseGrad));
    const noseHot = circ(headIn, 100, -4, 13, `url(#${id}-nose)`, { opacity: 0 });
    const nose = circ(headIn, 100, -4, 13, RU.PAL.noseCold);
    // a warm pool of light on the ground under the nose, when the heat is up
    const pool = ell(body, 440, 2, 100, 15, `url(#${id}-glow)`, { opacity: 0 });
    const api = { g, body };
    api.set = (t = 0, st = {}) => {
      const walk = clamp(st.walk ?? 0), phase = st.phase ?? t * 1.4, heat = clamp(st.heat ?? 0);
      const breath = 3 * Math.sin(t * 1.6);
      const bob = walk * 5 * (0.5 - 0.5 * Math.cos(4 * Math.PI * phase));
      body.setAttribute("transform", `translate(0,${f(-bob + breath * 0.3)})`);
      // legs: two-bone IK from the hip; the foot plants for 62% of the cycle and swings forward on an arc
      legs.forEach((L) => {
        const ph = ((phase + L.ph) % 1 + 1) % 1, S2 = 72, LIFT = 20;
        let ax, ay;
        if (ph < 0.62) { const u = ph / 0.62; ax = L.hx + S2 * (0.5 - u); ay = 0; }
        else { const w = (ph - 0.62) / 0.38, e = sm(w); ax = lerp(L.hx - S2 / 2, L.hx + S2 / 2, e); ay = LIFT * Math.sin(Math.PI * w); }
        if (walk < 0.01) { ax = L.hx; ay = 0; } // standing: four straight planted legs
        // the legs live inside the bobbing body group (shift = -bob + breath*0.3), so the IK ankle
        // is raised by the same shift in y-up terms: on screen the hoof stays planted at -ay.
        const shift = -bob + breath * 0.3;
        const hip = [L.hx, 95], ank = [ax, ay + shift];                       // y-up for the IK
        // standing (walk 0): straight vertical columns, knee on the hip-ankle line (D2: no crouch kink)
        const ik = walk < 0.01 ? { knee: [(hip[0] + ank[0]) / 2, (hip[1] + ank[1]) / 2] } : KH.solveLeg(hip, ank, 58, 52);
        const hipY = [hip[0], -95], kneeY = [ik.knee[0], -ik.knee[1]], ankY = [ank[0], -ank[1]];
        L.up.setAttribute("d", KH.taper(hipY, 26, kneeY, 17));
        L.low.setAttribute("d", KH.taper(kneeY, 17, [ankY[0], ankY[1] - 14], 11));
        L.hoof.setAttribute("d", `M ${f(ankY[0] - 13)} ${f(ankY[1])} L ${f(ankY[0] + 15)} ${f(ankY[1])} L ${f(ankY[0] + 10)} ${f(ankY[1] - 16)} L ${f(ankY[0] - 10)} ${f(ankY[1] - 16)} Z`);
      });
      const eat = clamp(st.eat ?? 0);
      const nk = ((st.neck ?? -6) + 26 * eat) * D2R;
      neckG.setAttribute("transform", `translate(${f(NB[0])},${f(NB[1])}) rotate(${f(nk / D2R)})`);
      headG.setAttribute("transform", `translate(150,-40) rotate(${f(-(st.neck ?? -6) * 0.4 + (st.head ?? 0) - 14 * eat)}) scale(1.25)`);
      const bl = clamp(st.blink ?? 0);
      lid.setAttribute("d", bl > 0.01 ? `M 8 -30 L 36 -30 L 36 ${f(-30 + 26 * bl)} Q 22 ${f(-26 + 26 * bl)} 8 ${f(-30 + 26 * bl)} Z` : "");
      eyeGlint.setAttribute("opacity", f(clamp(st.eyeGlint ?? 0)));
      mouth.setAttribute("d", `M 62 16 Q 78 ${f(20 + 4 * Math.sin(t * 2))} 92 12`);
      const flick = 0.85 + 0.15 * Math.sin(t * 3.1);
      glow.setAttribute("opacity", f(heat * 0.85 * flick));
      glow.setAttribute("r", f(60 + 50 * heat));
      noseCore.setAttribute("opacity", f(heat * 0.9));
      noseCore.setAttribute("r", f(12 + 12 * heat));
      noseHot.setAttribute("opacity", f(heat));                              // red-to-yellow radial fill on the disc itself
      nose.setAttribute("opacity", f(1 - heat));                             // the cold dark nose gives way as it heats
      nose.setAttribute("r", f(13 + 4 * heat));
      pool.setAttribute("opacity", f(heat * 0.22));
    };
    api.set(0, {});
    return api;
  };

  // ------------------------------------------------------------------ the reindeer, front-facing
  /* A front head for the twist: the reindeer looks straight at the camera. Centred on (0,0) (the
     bridge of the nose), about 560 tall with antlers. o: { x, y, s, seed }.
     set(st): { blink, eyeGlow (0..1 violet glow in the eyes), look [x, y] }. */
  RU.frontHead = (parent, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(o.s || 1)})` });
    const id = `ruf${++uid}`, defs = el("defs", {}, g);
    const uvGrad = el("radialGradient", { id: id + "-uv", cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    [["0", "#ffffff", 0.9], ["0.25", "#b18cff", 0.7], ["0.6", "#7a2fd6", 0.25], ["1", "#7a2fd6", 0]].forEach(([of, c, a]) => el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, uvGrad));
    const C = RU.PAL;
    // antlers behind the head, beams spread so the inner tines clear each other (no X)
    [-1, 1].forEach((s) => {
      const ag = K.g(g);
      tube(ag, `M ${s * 48} -95 C ${s * 62} -160 ${s * 78} -200 ${s * 88} -240`, C.antler, 14);
      tube(ag, `M ${s * 50} -120 C ${s * 70} -112 ${s * 88} -110 ${s * 104} -116`, C.antler, 9);   // brow tine, outward
      tube(ag, `M ${s * 58} -150 C ${s * 78} -168 ${s * 92} -182 ${s * 102} -200`, C.antler, 9);
      tube(ag, `M ${s * 68} -185 C ${s * 88} -202 ${s * 100} -218 ${s * 106} -238`, C.antler, 8);
      tube(ag, `M ${s * 80} -215 C ${s * 100} -232 ${s * 114} -242 ${s * 126} -252`, C.antler, 8);
      tube(ag, `M ${s * 88} -240 C ${s * 88} -262 ${s * 90} -275 ${s * 96} -290`, C.antler, 8);
      ell(ag, 90 * s, -292, 15, 8, C.antler, { transform: `rotate(${f(30 * s)} ${f(90 * s)} -292)` });  // palmation
    });
    // ears
    path(g, "M -78 -52 Q -118 -84 -104 -122 Q -66 -108 -52 -72 Z", C.coatShade);
    path(g, "M 78 -52 Q 118 -84 104 -122 Q 66 -108 52 -72 Z", C.coatShade);
    // chest and shoulders with real front legs and hooves, so the head does not float on a triangle
    path(g, K.smooth([[-78, 40], [-112, 110], [-98, 180], [-60, 196], [60, 196], [98, 180], [112, 110], [78, 40], [40, 78], [-40, 78]], true), C.coat);
    ell(g, -72, 96, 30, 42, C.coatHi, { opacity: 0.4 });
    ell(g, 72, 96, 30, 42, C.coatHi, { opacity: 0.4 });
    path(g, "M -74 150 L -46 150 L -50 268 L -80 268 Z", C.coat);
    path(g, "M 46 150 L 74 150 L 80 268 L 50 268 Z", C.coat);
    path(g, "M -82 268 L -48 268 L -48 284 L -82 284 Z", C.hoof);
    path(g, "M 48 268 L 82 268 L 82 284 L 48 284 Z", C.hoof);
    ell(g, 0, 210, 78, 60, C.muzzle, { opacity: 0.55 });
    // face and muzzle
    path(g, K.smooth([[-62, -90], [-70, -10], [-52, 60], [-20, 96], [20, 96], [52, 60], [70, -10], [62, -90], [0, -112]], true), C.coat);
    ell(g, 0, 30, 46, 52, C.muzzle);
    ell(g, 0, -52, 10, 24, C.coatHi, { opacity: 0.5 });   // centred blaze, not an asymmetric patch
    const glows = [-1, 1].map((s) => circ(g, s * 32, -22, 44, `url(#${id}-uv)`, { opacity: 0 }));
    const eyes = [-1, 1].map((s) => {
      const eg = K.g(g);
      path(eg, `M ${s * 52} -22 Q ${s * 32} -44 ${s * 12} -22 Q ${s * 32} -2 ${s * 52} -22 Z`, "#ffffff");
      const iris = circ(eg, s * 32, -22, 11, "#1c1233");
      circ(eg, s * 36, -26, 4, "#ffffff");
      const lid = path(eg, "", C.coat);
      return { eg, iris, lid, s };
    });
    ell(g, 0, 62, 20, 14, "#3a1a10");
    ell(g, 0, 58, 8, 5, "#5a2a18");
    tube(g, "M 0 76 Q 0 92 -14 96 M 0 76 Q 0 92 14 96", C.coatDark, 4);
    const api = { g };
    api.set = (st = {}) => {
      const bl = clamp(st.blink ?? 0), eg2 = clamp(st.eyeGlow ?? 0), lk = st.look || [0, 0];
      glows.forEach((gl) => gl.setAttribute("opacity", f(eg2 * 0.85)));
      eyes.forEach((e) => {
        e.iris.setAttribute("cx", f(e.s * 32 + lk[0] * 5));
        e.iris.setAttribute("cy", f(-22 + lk[1] * 4));
        e.iris.setAttribute("fill", mix("#1c1233", "#7a2fd6", eg2 * 0.6));
        e.lid.setAttribute("d", bl > 0.01 ? `M ${f(e.s * 52)} -22 L ${f(e.s * 12)} -22 L ${f(e.s * 12)} ${f(-22 + 24 * bl)} Q ${f(e.s * 32)} ${f(-18 + 24 * bl)} ${f(e.s * 52)} ${f(-22 + 24 * bl)} Z` : "");
      });
    };
    api.set({});
    return api;
  };

  // ------------------------------------------------------------------ the treadmill lab
  /* The lab room dressing for an RO.stage: pale tiled walls, a night window, a bench and a shelf
     of bottles. o: { seed, floorY }. Returns { update(t) } (the window stars twinkle). */
  RU.lab = (S, o = {}) => {
    const Rn = K.rng(o.seed ?? 21), FY = o.floorY ?? 1560;
    // window with the night sky, left of centre
    const WX0 = 120, WX1 = 480, WY0 = 380, WY1 = 900;
    rect(S.far, WX0, WY0, WX1 - WX0, WY1 - WY0, "#0b1640");
    const wst = RU.stars(S.far, { seed: 31, n: 26, x0: WX0 + 20, x1: WX1 - 20, y0: WY0 + 20, y1: WY1 - 20 });
    circ(S.far, 400, 460, 34, "#fff4d8");
    rect(S.mid, WX0 - 22, WY0 - 22, WX1 - WX0 + 44, 22, "#e7dff2");
    rect(S.mid, WX0 - 22, WY1, WX1 - WX0 + 44, 24, "#efe8f7", 4);
    rect(S.mid, WX0 - 22, WY0, 22, WY1 - WY0, "#e7dff2"); rect(S.mid, WX1, WY0, 22, WY1 - WY0, "#d4cbe6");
    rect(S.mid, (WX0 + WX1) / 2 - 8, WY0, 16, WY1 - WY0, "#e7dff2");
    // tiled wall: faint grout lines on the pale wall
    for (let y = 300; y < FY; y += 120) tube(S.mid, `M -600 ${y} L 1700 ${y}`, "#ffffff", 3, { opacity: 0.14 });
    for (let x = -600; x < 1700; x += 160) tube(S.mid, `M ${x} 240 L ${x} ${FY}`, "#ffffff", 3, { opacity: 0.1 });
    // a shelf with bottles on the right wall
    rect(S.mid, 880, 560, 260, 18, "#5f789f", 6);
    [[920, "#ff8a5c", 46], [970, "#3fbf8a", 60], [1020, "#6f96ff", 40], [1075, "#ffd23f", 52]].forEach(([x, c, h]) => {
      rect(S.mid, x, 560 - h, 30, h, c, 6); rect(S.mid, x + 8, 560 - h - 12, 14, 12, "#e9e6f5", 4);
    });
    // a high shelf with jars, so the top band (y 0-300) is not bare wall
    rect(S.mid, 700, 250, 240, 16, "#5f789f", 6);
    [[730, "#8a5a33", 44], [780, "#3fbf8a", 58], [835, "#ff8a5c", 38], [885, "#6f96ff", 50]].forEach(([x, c, h]) => {
      rect(S.mid, x, 250 - h, 28, h, c, 6); rect(S.mid, x + 7, 250 - h - 10, 14, 10, "#e9e6f5", 4);
    });
    // a small framed chart: the BMJ nose, a red dot on a reindeer head
    rect(S.mid, 620, 480, 180, 210, "#e9e6f5", 8); rect(S.mid, 636, 496, 148, 178, "#ffffff");
    circ(S.mid, 710, 560, 44, "#a06a3c"); ell(S.mid, 742, 566, 26, 16, "#a06a3c");
    circ(S.mid, 762, 562, 9, "#ff3a2a");
    tube(S.mid, "M 668 600 L 760 600", "#9aa8c8", 4);
    tube(S.mid, "M 668 628 L 740 628", "#9aa8c8", 4);
    // the bench along the bottom and the floor, with a skirting line and a soft floor shadow
    rect(S.act, -600, FY, 2300, 420, "#8ba0c4");
    rect(S.act, -600, FY - 26, 2300, 26, "#5f789f");
    rect(S.act, -600, FY - 34, 2300, 8, "#4a5f83");
    rect(S.act, -600, FY - 120, 2300, 94, "#aebfd9");
    ell(S.act, 430, FY + 120, 420, 26, "#7d92b8", { opacity: 0.7 });
    for (let i = 0; i < 10; i++) ell(S.act, -400 + Rn() * 1900, FY + 60 + Rn() * 300, 80 + Rn() * 120, 12 + Rn() * 14, "#9fb2d8", { opacity: 0.5 });
    return { update: (t) => wst.update(t) };
  };

  // ------------------------------------------------------------------ the treadmill
  /* A treadmill, belt top at y = 0, about 640 wide. o: { x, y, s }. set(t, speed): the belt dashes
     run and the console screen flickers. */
  RU.treadmill = (parent, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(o.s || 1)})` });
    ell(g, 0, 40, 330, 18, "#0a0a24", { opacity: 0.3 });
    rect(g, -320, 0, 640, 40, "#2a2f4a", 18);
    rect(g, -320, 0, 640, 14, "#3a4066", 8);
    const dashes = [];
    const dashW = [46, 30, 52, 36, 44, 28, 50, 34];   // varied widths, so the scrolling pattern reads as moving
    for (let i = 0; i < 8; i++) dashes.push(rect(g, 0, 14, dashW[i], 10, "#aab8e8", 4, { opacity: 0.85 }));
    circ(g, -300, 20, 26, "#1d2340"); circ(g, 300, 20, 26, "#1d2340");
    circ(g, -300, 20, 12, "#5f789f"); circ(g, 300, 20, 12, "#5f789f");
    // the console post and screen, at the front (+x) end
    rect(g, 258, -260, 22, 262, "#3a4066", 8);
    const scr = K.g(g, { transform: "translate(269,-268) rotate(-8)" });
    rect(scr, -58, -34, 116, 68, "#141739", 10); rect(scr, -50, -26, 100, 52, "#0b1640", 6);
    const trace = tube(scr, "", "#ff5a5c", 4);
    const dot = circ(scr, 0, 0, 5, "#ffd23f");
    const api = { g };
    api.set = (t, speed = 1) => {
      const off = ((t * 260 * speed) % 80 + 80) % 80;
      dashes.forEach((d, i) => d.setAttribute("x", f(-300 + i * 80 - off)));
      let dd = "M -48 10";
      for (let x = -48; x <= 48; x += 8) dd += ` L ${x} ${f(10 - 14 * Math.max(0, Math.sin((x + 48) * 0.12 + t * 6)))}`;
      trace.setAttribute("d", dd);
      dot.setAttribute("cx", f(30 * Math.sin(t * 2.4)));
      dot.setAttribute("opacity", f(0.5 + 0.5 * Math.sin(t * 5)));
    };
    api.set(0, 0);
    return api;
  };

  // ------------------------------------------------------------------ the thermal camera view
  /* The inside of a thermal camera: black field, viewfinder brackets, a temperature scale bar and
     a readout. The thermal reindeer itself is placed inside this group by the scene. o: { nose [x, y] }.
     set(t, st): { readout (0..1, the 24.0 C text fades in), flare (0..1, crosshair pulse) }. */
  RU.thermalView = (parent, o = {}) => {
    const g = K.g(parent, { opacity: 0 });
    rect(g, -100, -100, 1280, 2120, "#05060f");
    const Rn = K.rng(41);
    for (let i = 0; i < 160; i++) circ(g, -80 + Rn() * 1240, -80 + Rn() * 2080, 1.5 + Rn() * 3, ["#0d1a3a", "#12244d", "#0a1230"][Math.floor(Rn() * 3)], { opacity: 0.5 + Rn() * 0.4 });
    // a thermal ground plane under the deer from the first frame, so the 9-11.5 s
    // opening is never a small deer in a black void: dark field, hills, soft heat blobs
    rect(g, -100, 1380, 1280, 640, "#0a1230", 0, { opacity: 0.85 });
    SN.hills(g, { y: 1420, amp: 80, n: 6, seed: 44, c: "#0d1a3a", x0: -600, x1: 1700, yb: 2000 });
    SN.hills(g, { y: 1520, amp: 60, n: 5, seed: 45, c: "#12244d", x0: -600, x1: 1700, yb: 2000 });
    for (let i = 0; i < 10; i++) ell(g, -80 + Rn() * 1240, 1560 + Rn() * 320, 90 + Rn() * 140, 14 + Rn() * 20, "#16294f", { opacity: 0.6 });
    for (let i = 0; i < 8; i++) ell(g, -80 + Rn() * 1240, 1450 + Rn() * 380, 60 + Rn() * 110, 10 + Rn() * 16, "#05060f", { opacity: 0.55 });
    // viewfinder corner brackets
    const br = (x, y, sx, sy) => path(g, `M ${f(x + 46 * sx)} ${f(y)} L ${f(x)} ${f(y)} L ${f(x)} ${f(y + 46 * sy)}`, "none", { stroke: "#ffffff", "stroke-width": 7, "stroke-linecap": "round", opacity: 0.85 });
    br(60, 300, 1, 1); br(1020, 300, -1, 1); br(60, 1620, 1, -1); br(1020, 1620, -1, -1);
    // (the "THERMAL CAMERA" caption is the scene pill, so the view needs no label of its own)
    // temperature scale bar, left edge (same place as the thermal scene's bar, so it never teleports)
    const id = `rut${++uid}`, grad = el("linearGradient", { id, x1: 0, y1: 1, x2: 0, y2: 0 }, el("defs", {}, g));
    [["0", "#1a2a8a"], ["0.35", "#2a6fd6"], ["0.6", "#ffd23f"], ["0.85", "#ff5a2a"], ["1", "#ff1a1a"]].forEach(([of, c]) => el("stop", { offset: of, "stop-color": c }, grad));
    rect(g, 60, 700, 30, 520, `url(#${id})`, 10);
    const tHot = el("text", { x: 100, y: 716, "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 28, fill: "#ffffff" }, g);
    tHot.textContent = "30°";
    const tCold = el("text", { x: 100, y: 1212, "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 28, fill: "#ffffff" }, g);
    tCold.textContent = "0°";
    const nx = (o.nose && o.nose[0]) ?? 700, ny = (o.nose && o.nose[1]) ?? 1000;
    const cross = K.g(g);
    circ(cross, nx, ny, 34, "none", { stroke: "#ffffff", "stroke-width": 4, opacity: 0.8 });
    tube(cross, `M ${nx - 52} ${ny} L ${nx - 38} ${ny} M ${nx + 38} ${ny} L ${nx + 52} ${ny} M ${nx} ${ny - 52} L ${nx} ${ny - 38} M ${nx} ${ny + 38} L ${nx} ${ny + 52}`, "#ffffff", 4);
    // the readout sits by the scale bar, clear of the captions band and the nose
    const read = el("text", { x: 200, y: 770, "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 52, fill: "#ffd23f", opacity: 0 }, g);
    read.textContent = "24.0°C";
    const api = { g };
    api.set = (t = 0, st = {}) => {
      read.setAttribute("opacity", f(cl(st.readout ?? 0)));
      cross.setAttribute("opacity", f(0.7 + 0.3 * Math.sin(t * 4) * clamp(st.flare ?? 0)));
    };
    api.set(0, {});
    return api;
  };

  // ------------------------------------------------------------------ hairpin blood vessels
  /* A close-up of the nose's microcirculation: hairpin capillary loops, red cells pulsing through
     them, one vessel highlighted in gold. Local frame centred on (0,0), about 1000 x 900.
     o: { seed, n (loops) }. set(t, st): { flow (cell speed), highlight (0..1 gold ring),
     pulse (0..1 heartbeat swell) }. */
  RU.vessels = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 7), n = o.n ?? 6;
    // tissue background: deep plum with cells and fibres, never a flat sheet; extends well
    // past the frame top so no hard edge ever enters frame (AN4)
    rect(g, -560, -1400, 1120, 2800, "#3a1030");
    for (let i = 0; i < 60; i++) circ(g, -540 + Rn() * 1080, -500 + Rn() * 1000, 3 + Rn() * 9, ["#4a1a3e", "#571f46", "#2a0a24"][Math.floor(Rn() * 3)], { opacity: 0.5 + Rn() * 0.4 });
    for (let i = 0; i < 8; i++) path(g, K.blob(26 + Rn() * 22, 0.15, Rn() * 6, 8, 50 + i), "#f3c46e", { opacity: 0.16, transform: `translate(${f(-500 + Rn() * 1000)},${f(-460 + Rn() * 920)})` });
    for (let i = 0; i < 5; i++) tube(g, `M ${f(-540 + Rn() * 1080)} ${f(-500 + Rn() * 1000)} q 60 ${f((Rn() - 0.5) * 120)} 120 ${f((Rn() - 0.5) * 60)}`, "#c06a86", 5, { opacity: 0.35 });
    const loops = [];
    const W = 880, step = W / n;
    for (let i = 0; i < n; i++) {
      // varied spacing and heights, so the loops do not read as a picket fence
      const x = -W / 2 + step * (i + 0.5) + (Rn() - 0.5) * 50, wob = (Rn() - 0.5) * 40, top = -330 + (Rn() - 0.5) * 160, bot = 300 + (Rn() - 0.5) * 160;
      // a hairpin: arteriole down in red, the U-turn, venule up in plum
      const dIn = `M ${f(x - 26 + wob)} ${f(top)} C ${f(x - 30)} ${f(top + 220)} ${f(x - 30)} ${f(bot - 120)} ${f(x - 14)} ${f(bot)}`;
      const dTurn = `M ${f(x - 14)} ${f(bot)} Q ${f(x)} ${f(bot + 44)} ${f(x + 14)} ${f(bot)}`;
      const dOut = `M ${f(x + 14)} ${f(bot)} C ${f(x + 30)} ${f(bot - 120)} ${f(x + 30)} ${f(top + 220)} ${f(x + 26 + wob)} ${f(top)}`;
      const lg = K.g(g);
      const mk = (d, c) => {
        tube(lg, d, mix(c, "#2a0a1e", 0.4), 30); tube(lg, d, c, 22);
        tube(lg, d, mix(c, "#ffffff", 0.4), 5, { opacity: 0.7, transform: "translate(-3,-2)" });
      };
      mk(dIn, HE.C.rich); mk(dTurn, HE.C.rich); mk(dOut, HE.C.poor);
      const full = dIn + " " + dTurn.replace("M", "L") + " " + dOut.replace("M", "L");
      const probe = tube(lg, full, "none", 1);
      const L = probe.getTotalLength(), pts = [];
      for (let k = 0; k <= 100; k++) { const q = probe.getPointAtLength((L * k) / 100); pts.push([q.x, q.y]); }
      const cells = [];
      for (let k = 0; k < 8; k++) cells.push(ell(lg, 0, 0, 11, 7, k % 2 ? "#ff8a80" : "#e23a48", { opacity: 0.95 }));
      // the gold highlight ring sits on the upper half of its loop, clear of the caption band
      const ring = ell(lg, x, -150, 64, 150, "none", { stroke: "#ffd23f", "stroke-width": 10, opacity: 0, "stroke-dasharray": "20 10" });
      const ringGlow = ell(lg, x, -150, 64, 150, "#ffd23f", { opacity: 0 });
      loops.push({ lg, L, pts, cells, ring, ringGlow, x, top, bot, ph: Rn() * 6.28 });
    }
    const api = { g };
    api.set = (t = 0, st = {}) => {
      const flow = st.flow ?? 1, hi = clamp(st.highlight ?? 0), pulse = clamp(st.pulse ?? 0);
      const beat = 1 + 0.08 * pulse * Math.sin(t * 7);
      loops.forEach((lp, i) => {
        lp.lg.setAttribute("transform", `scale(${f(beat)})`);
        lp.ring.setAttribute("opacity", f(i === 2 ? hi * (0.6 + 0.4 * Math.sin(t * 3)) : 0));
        lp.ringGlow.setAttribute("opacity", f(i === 2 ? hi * 0.12 : 0));
        lp.cells.forEach((c, k) => {
          const u = (((k / lp.cells.length + t * 0.12 * flow + lp.ph * 0.01) % 1) + 1) % 1;
          const x = u * 100, j = Math.min(99, Math.floor(x)), r = x - j, a = lp.pts[j], b = lp.pts[j + 1];
          c.setAttribute("cx", f(a[0] + (b[0] - a[0]) * r));
          c.setAttribute("cy", f(a[1] + (b[1] - a[1]) * r));
          c.setAttribute("transform", `rotate(${f(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI)} ${f(a[0])} ${f(a[1])})`);
        });
      });
    };
    api.set(0, {});
    return api;
  };

  // ------------------------------------------------------------------ the heat-exchanger airway
  /* A nose passage in cross-section: cold air flows in from the left and warms as it passes the
     vessel bed; warm breath flows out and cools before it leaves. Local frame: passage from
     x -520 to 520 at y 0, the vessel bed in the middle, lungs at the right.
     o: { seed }. set(t, st): { mode (0 = warming in, 1 = cooling out), flow (particle speed) }. */
  RU.airway = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 13);
    const id = `rua${++uid}`, defs = el("defs", {}, g);
    // the passage walls, top and bottom, with a nostril flare at the left
    path(g, K.smooth([[-560, -120], [-300, -150], [0, -140], [300, -150], [520, -120]], false), "none", { stroke: "#c98a62", "stroke-width": 26, "stroke-linecap": "round" });
    path(g, K.smooth([[-560, 120], [-300, 150], [0, 140], [300, 150], [520, 120]], false), "none", { stroke: "#c98a62", "stroke-width": 26, "stroke-linecap": "round" });
    path(g, K.smooth([[-560, -120], [-300, -150], [0, -140]], false), "none", { stroke: "#e8b88a", "stroke-width": 8, "stroke-linecap": "round", opacity: 0.7 });
    // the vessel bed: wavy red lines along the middle of the passage
    const bed = K.g(g);
    for (let k = 0; k < 3; k++) {
      const y = -46 + k * 46;
      tube(bed, `M -260 ${y} C -140 ${y - 26} -20 ${y + 26} 100 ${y - 18} C 180 ${y - 34} 240 ${y + 10} 300 ${y}`, HE.C.rich, 16);
      tube(bed, `M -260 ${y} C -140 ${y - 26} -20 ${y + 26} 100 ${y - 18} C 180 ${y - 34} 240 ${y + 10} 300 ${y}`, mix(HE.C.rich, "#ffffff", 0.35), 4, { opacity: 0.7, transform: "translate(-2,-3)" });
    }
    // the lungs at the right end: two recognisable lobes with a bronchus split between them
    tube(g, "M 500 0 C 540 -8 560 -16 575 -30", HE.C.rich, 12);
    tube(g, "M 500 0 C 540 8 560 16 575 30", HE.C.rich, 12);
    [-1, 1].forEach((s) => {
      path(g, K.smooth([[560, s * 18], [585, s * 34], [640, s * 44], [672, s * 78], [668, s * 118], [636, s * 138], [596, s * 128], [572, s * 96], [566, s * 58]], true), HE.C.lung, { opacity: 0.95 });
      path(g, K.smooth([[600, s * 60], [622, s * 72], [640, s * 92], [636, s * 116], [612, s * 112], [598, s * 88]], true), mix(HE.C.lung, "#ffffff", 0.25), { opacity: 0.6 });
      tube(g, `M 575 ${s * 30} C 595 ${s * 44} 610 ${s * 52} 622 ${s * 66}`, HE.C.rich, 7);
    });
    tube(g, "M 500 -14 C 530 -20 552 -26 570 -34", mix(HE.C.rich, "#ffffff", 0.3), 3, { opacity: 0.7 });
    tube(g, "M 500 14 C 530 20 552 26 570 34", mix(HE.C.rich, "#ffffff", 0.3), 3, { opacity: 0.7 });
    // the outside cold at the left: snow dots and a pale blue wash
    const cold = ell(g, -480, 0, 130, 150, HE.radGrad(defs, id + "-cold", [[0, "#6fb7ff", 0.35], [1, "#6fb7ff", 0]]));
    for (let i = 0; i < 14; i++) circ(g, -580 + Rn() * 140, -140 + Rn() * 280, 3 + Rn() * 5, "#eaf4ff", { opacity: 0.7 });
    // air particles: their colour is a function of x (cold left, warm right); the mode only flips the direction.
    // drawn as wide ellipses in local coords so the scene's non-uniform scale leaves them round on screen
    const dots = [];
    for (let i = 0; i < 34; i++) {
      const r = 9 + Rn() * 5;
      dots.push({ e: ell(g, 0, 0, r * 1.73, r, "#6fb7ff", { opacity: 0.9 }), u0: Rn(), y: -90 + Rn() * 180, ph: Rn() * 6.28, r });
    }
    const chev = (x, y, dir) => path(g, `M ${f(x)} ${f(y - 14)} L ${f(x + 22 * dir)} ${f(y)} L ${f(x)} ${f(y + 14)}`, "none", { stroke: "#ffffff", "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0.55 });
    const inChev = [chev(-420, -190, 1), chev(-360, -190, 1)];
    const outChev = [chev(420, -190, -1), chev(360, -190, -1)];
    const api = { g, inChev, outChev };
    api.set = (t = 0, st = {}) => {
      const mode = clamp(st.mode ?? 0), flow = st.flow ?? 1;
      const dir = mode < 0.5 ? 1 : -1;
      // st.phase (integrated by the scene) is the dots' signed travel: with it the
      // cooling reversal starts exactly at the flip with no teleport. Without it,
      // fall back to the old absolute-time formula.
      const ph = st.phase;
      dots.forEach((d) => {
        const u = ph !== undefined ? (((d.u0 + ph) % 1) + 1) % 1 : (((d.u0 + dir * t * 0.09 * flow) % 1) + 1) % 1;
        const x = -500 + u * 1000;
        const w = clamp((x + 220) / 480);                       // 0 cold at the nose .. 1 warm at the lungs
        d.e.setAttribute("cx", f(x));
        d.e.setAttribute("cy", f(d.y + 10 * Math.sin(t * 2 + d.ph)));
        d.e.setAttribute("fill", mix("#6fb7ff", "#ff5a2a", w));
        d.e.setAttribute("opacity", f(0.55 + 0.35 * Math.sin(t * 3 + d.ph)));
      });
      inChev.forEach((c) => c.setAttribute("opacity", f(0.55 * (1 - mode))));
      outChev.forEach((c) => c.setAttribute("opacity", f(0.55 * mode)));
      cold.setAttribute("opacity", f(1 - mode * 0.4));
    };
    api.set(0, {});
    return api;
  };

  // ------------------------------------------------------------------ a breath puff
  /* A white breath cloud that grows and drifts, for the human side of the steam split.
     o: { x, y, s, seed }. set(k, t): k 0..1 the puff's growth (0 = nothing there). */
  RU.breath = (parent, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(o.s || 1)})` });
    const id = `rub${++uid}`, defs = el("defs", {}, g);
    const haloGrad = el("radialGradient", { id, cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    [["0", "#ffffff", 0.9], ["0.6", "#ffffff", 0.45], ["1", "#ffffff", 0]].forEach(([of, c, a]) => el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, haloGrad));
    // each puff fades to transparent at its own rim (shared radial gradient), so the
    // cloud has soft edges and never reads as a cluster of hard soap bubbles
    const puffGrad = el("radialGradient", { id: id + "-puff", cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    [["0", "#ffffff", 0.95], ["0.55", "#ffffff", 0.75], ["1", "#ffffff", 0]].forEach(([of, c, a]) => el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, puffGrad));
    const halo = ell(g, 30, -12, 95, 58, `url(#${id})`, { opacity: 0 });
    const Rn = K.rng(o.seed ?? 3), puffs = [];
    const spots = [[30, 0, 34], [-8, -14, 26], [68, -10, 28], [14, -34, 22], [52, -30, 20], [82, 8, 18], [-22, 10, 16]];
    spots.forEach(([x, y, r], i) => puffs.push({ e: circ(g, x, y, r, `url(#${id}-puff)`, { opacity: 0 }), x, y, r, ph: Rn() * 6.28 }));
    const api = { g };
    api.set = (k = 0, t = 0) => {
      const kk = clamp(k);
      halo.setAttribute("opacity", f(0.85 * kk));
      halo.setAttribute("cx", f(30 + 26 * kk));
      halo.setAttribute("cy", f(-12 - 14 * kk));
      puffs.forEach((p, i) => {
        const grow = clamp(kk * 1.4 - i * 0.08);
        p.e.setAttribute("cx", f(p.x + 26 * kk + 6 * Math.sin(t * 1.2 + p.ph)));
        p.e.setAttribute("cy", f(p.y - 14 * kk));
        p.e.setAttribute("r", f(p.r * (0.4 + 0.8 * grow)));
        p.e.setAttribute("opacity", f(0.85 * grow * (1 - 0.25 * kk)));
      });
    };
    api.set(0, 0);
    return api;
  };

  // ------------------------------------------------------------------ UV lichen
  /* A glowing violet lichen cluster, as reindeer see it in ultraviolet: an irregular flat mat
     with dot texture, not rimmed circles. o: { x, y, s, seed }. set(t, k): k 0..1 how lit it is. */
  RU.lichen = (parent, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(o.s || 1)})` });
    const Rn = K.rng(o.seed ?? 5);
    // a ragged flat mat: 14 points, radii 0.55..1.15x, so the edge is uneven with
    // notches; one flat fill, no inner blob and no rim, so it cannot read as a bubble
    const pts = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, r = 58 * (0.55 + Rn() * 0.6);
      pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.5]);
    }
    path(g, K.smooth(pts, true), RU.PAL.uv, { opacity: 0.4 });
    // dot texture: many tiny dots kept inside the mat's smallest notch, never big circles
    const dots = [];
    for (let i = 0; i < 26; i++) {
      const a = Rn() * Math.PI * 2, rr = Math.sqrt(Rn());
      dots.push({ e: circ(g, Math.cos(a) * rr * 30, Math.sin(a) * rr * 14, 1.8 + Rn() * 2.6, i % 3 ? RU.PAL.uvHi : RU.PAL.uv), ph: Rn() * 6.28 });
    }
    const api = { g };
    api.set = (t = 0, k = 0) => dots.forEach((d) => d.e.setAttribute("opacity", f(cl(k) * (0.7 + 0.3 * Math.sin(t * 2.4 + d.ph)))));
    api.set(0, 0);
    return api;
  };

  // ------------------------------------------------------------------ UV dark patch
  /* Wolf urine as reindeer see it in UV: an irregular dark stain with a faint violet rim,
     a mark on the snow, not a hole. o: { x, y, rx, ry }. set(k). */
  RU.uvPatch = (parent, o = {}) => {
    const g = K.g(parent, { opacity: 0 });
    const Rn = K.rng((o.x || 0) + (o.y || 0));
    const rx = o.rx || 70, ry = o.ry || 34, pts = [];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, r = 1 + (Rn() - 0.5) * 0.5;
      pts.push([(o.x || 0) + Math.cos(a) * rx * r, (o.y || 0) + Math.sin(a) * ry * r]);
    }
    path(g, K.smooth(pts, true), "#2a1a3a", { stroke: "#7a4a9a", "stroke-width": 5, opacity: 0.9 });
    path(g, K.smooth(pts.map(([x, y]) => [(o.x || 0) + (x - (o.x || 0)) * 0.55, (o.y || 0) + (y - (o.y || 0)) * 0.55]), true), "#1a0f28", { opacity: 0.8 });
    return { g, set: (k) => g.setAttribute("opacity", f(cl(k))) };
  };
})();
