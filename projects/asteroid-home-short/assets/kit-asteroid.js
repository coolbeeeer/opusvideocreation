/* Asteroid-habitat film kit (window.ASTEROID = AS) for "Could We Live Inside a Hollowed-Out Asteroid?".
   Load after kit.js, kit-plus.js, kit-rig.js, kit-ocean.js, kit-human.js, kit-space.js and kit-rogue.js (it uses
   RO.stage, RO.person, RO.house, RO.id, RO.circ, RO.sector and the helpers there).
   The channel's flat rules: no outlines, 2-3 tones per object, a rim on the side facing the light (top left), glow only on
   things that give light, the camera always drifting, everything a pure function of time.
   Colour rule for this film: dusky mauve rock; cyan for the carbon-nanofibre bag; magenta-pink for cosmic rays; warm
   gold only for homes, lamps and the habitat's sun line. */
(function () {
  const K = window.KIT, KO = window.OCEAN, RG = window.RIG, RO = window.ROGUE;
  const f = K.f, f4 = RO.f4, cl = RO.cl;
  const AS = (window.ASTEROID = {});
  const D2R = Math.PI / 180;
  AS.LIGHT = [-0.62, -0.78];
  AS.C = {
    rock: { base: "#7a6a86", shade: "#5a4b68", deep: "#3e324f", hi: "#a493b0", rim: "#f3e3ff", crater: "#55466a", floor: "#6c5b7c",
      night: "#120b24", cut: "#9a86a4", cutSh: "#86729a", cutHi: "#b4a2bd", hole: "#1a1330", holeRim: "#3b2c5a" },
    peb: ["#7a6a86", "#8b7a95", "#6a5b78", "#9b8aa6", "#5e4f6c", "#84738f"],
    gap: "#211731",
    ball: ["#ff5c6c", "#ffd23f", "#4fb3ff", "#3fdc8a", "#ff9000", "#c77dff"],
    fibre: "#7ff6ff", fibreHi: "#d8fdff",
    ray: "#ff6fd0", rayHi: "#ffe4f6",
    grass: "#5fcf6a", grassSh: "#3f9d55", soil: "#7a4f46", soilSh: "#5e3a36", lake: "#3fa8e8", lakeHi: "#9fd8ff",
  };

  // ------------------------------------------------------------------ shapes
  /* a lumpy asteroid outline: radius R with a few low harmonics, stretched sx x sy. Returns { pts, d, rAt, inside, sx, sy, R } */
  AS.outline = (seed, R, o = {}) => {
    const Rn = K.rng(seed * 13 + 1), N = o.n ?? 40, sx = o.sx ?? 1.16, sy = o.sy ?? 0.9, lump = o.lump ?? 1;
    const H = [[2, 0.07], [3, 0.06], [4, 0.04], [5, 0.025], [7, 0.016], [9, 0.01]].map(([j, a]) => [j, a * lump * (0.6 + 0.8 * Rn()), Rn() * 6.283]);
    const rAt = (th) => R * (1 + H.reduce((s, [j, a, ph]) => s + a * Math.sin(j * th + ph), 0));
    const pts = [];
    for (let i = 0; i < N; i++) { const th = (i / N) * 2 * Math.PI, r = rAt(th); pts.push([Math.cos(th) * r * sx, Math.sin(th) * r * sy]); }
    const inside = (x, y, m = 1) => { const X = x / sx, Y = y / sy; return Math.hypot(X, Y) < rAt(Math.atan2(Y, X)) * m; };
    return { pts, d: K.smooth(pts, true), rAt, inside, sx, sy, R };
  };

  /* one pebble or boulder centred at (0, 0): base, a shade toward the lower right, a lit cap toward the light.
     o.ball: a colour; adds a plastic ball drawn over it (api.ball, opacity 0) for the ball-pit gag. */
  AS.pebble = (parent, r, seed, col, o = {}) => {
    const g = K.g(parent);
    const sx = 1 + ((seed * 37) % 9) / 30, sy = 0.84 + ((seed * 53) % 7) / 30;
    const sh = RO.mix(col, "#1a1030", 0.32), hi = RO.mix(col, "#ffffff", 0.2);
    K.el("path", { d: K.blob(r, 0.2, seed * 0.7, 8, seed, sx, sy), fill: col }, g);
    K.el("path", { d: K.blob(r * 0.66, 0.2, seed * 0.7 + 1, 8, seed + 11, sx, sy), fill: sh, transform: `translate(${f(r * 0.24)},${f(r * 0.24)})` }, g);
    K.el("path", { d: K.blob(r * 0.4, 0.22, seed * 0.7 + 2, 7, seed + 23, sx, sy * 0.8), fill: hi, transform: `translate(${f(-r * 0.3)},${f(-r * 0.34)})` }, g);
    let ball = null;
    if (o.ball) {
      ball = K.g(g, { opacity: 0 });
      K.el("circle", { r: f(r * 0.95), fill: RO.mix(o.ball, "#1a1030", 0.25) }, ball);
      K.el("circle", { cx: f(-r * 0.1), cy: f(-r * 0.1), r: f(r * 0.82), fill: o.ball }, ball);
      K.el("ellipse", { cx: f(-r * 0.34), cy: f(-r * 0.42), rx: f(r * 0.26), ry: f(r * 0.15), fill: "#ffffff", opacity: 0.75, transform: `rotate(-32 ${f(-r * 0.34)} ${f(-r * 0.42)})` }, ball);
    }
    return { g, ball };
  };

  /* world-fixed night shading for a body of outline ol, clipped to it. set(light, lit, a) (a: the body's turn, deg) */
  const shading = (g, defs, ol, id, C, o) => {
    const R = ol.R, clipShape = K.el("path", { d: ol.d }, K.el("clipPath", { id: id + "-c" }, defs));
    const sg = K.g(g, { "clip-path": `url(#${id}-c)` });
    const BIG = `M ${f(-R * 5)} ${f(-R * 5)} H ${f(R * 5)} V ${f(R * 5)} H ${f(-R * 5)} Z`;
    const sh1 = K.el("path", { fill: C.night, "fill-rule": "evenodd", opacity: o.shadeA ?? 0.42 }, sg);
    const sh2 = K.el("path", { fill: C.night, "fill-rule": "evenodd", opacity: o.deepA ?? 0.4 }, sg);
    return (L, lit, a) => {
      const ll = Math.hypot(L[0], L[1]) || 1, lx = L[0] / ll, ly = L[1] / ll;
      clipShape.setAttribute("transform", `rotate(${f(a)})`);
      const RR = R * Math.max(ol.sx, ol.sy), q = 1 - cl(lit), k1 = 0.15 + 1.25 * q + 0.6 * q * q * q * q, k2 = k1 + 0.48;
      sh1.setAttribute("d", BIG + " " + RO.circ(lx * RR * k1, ly * RR * k1, RR * 1.02));
      sh2.setAttribute("d", BIG + " " + RO.circ(lx * RR * k2, ly * RR * k2, RR * 1.06));
      return [lx, ly];
    };
  };

  /* A solid asteroid, centred on (0, 0): rim light, craters, boulders and grit that turn with it, night shading that stays
     with the light. o: r, seed, sx, sy, lump, p, c (colour overrides), craters, boulders, patches, grit, rimA, shadeA, deepA,
     cut { inset | d } (a cut-away face toward the camera, with strata; content goes in api.inside).
     set({ a (turn, deg), light, lit, cut (0..1 opening the cut face) }) */
  AS.rock = (parent, o = {}) => {
    const R = o.r ?? 200, C = Object.assign({}, AS.C.rock, o.c || {}), id = RO.id(o.p || "rk");
    const ol = o.ol || AS.outline(o.seed ?? 3, R, o), Rn = K.rng((o.seed ?? 3) * 31 + 7);
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), defs = K.el("defs", {}, g);
    const rimG = K.g(g), bodyG = K.g(g);
    K.el("path", { d: ol.d, fill: C.rim, opacity: o.rimA ?? 0.7 }, rimG);
    K.el("path", { d: ol.d, fill: C.base }, bodyG);
    const pick = (m) => { for (let k = 0; k < 80; k++) { const x = (Rn() * 2 - 1) * R * ol.sx, y = (Rn() * 2 - 1) * R * ol.sy; if (ol.inside(x, y, m)) return [x, y]; } return [0, 0]; };
    for (let i = 0; i < (o.patches ?? 5); i++) {
      const [x, y] = pick(0.8), s = R * (0.18 + Rn() * 0.22);
      K.el("path", { d: K.blob(s, 0.35, Rn() * 6, 9, 70 + i, 1.3, 0.8), fill: i % 2 ? C.shade : C.hi, opacity: i % 2 ? 0.45 : 0.25, transform: `translate(${f(x)},${f(y)}) rotate(${f(Rn() * 180)})` }, bodyG);
    }
    const craters = [];
    for (let i = 0; i < (o.craters ?? 9); i++) {
      const [x, y] = pick(0.8), s = R * (0.045 + Rn() * 0.1);
      K.el("circle", { cx: f(x), cy: f(y), r: f(s), fill: C.crater }, bodyG);
      craters.push({ x, y, s, floor: K.el("circle", { cx: f(x), cy: f(y), r: f(s * 0.8), fill: C.floor }, bodyG) });
    }
    for (let i = 0; i < (o.boulders ?? 10); i++) {
      const [x, y] = pick(0.9), s = R * (0.025 + Rn() * 0.05);
      K.el("path", { d: K.blob(s, 0.25, Rn() * 6, 8, 120 + i, 1.2, 0.85), fill: C.shade, transform: `translate(${f(x)},${f(y)})` }, bodyG);
      K.el("path", { d: K.blob(s * 0.6, 0.25, Rn() * 6, 8, 160 + i, 1.2, 0.75), fill: C.hi, transform: `translate(${f(x - s * 0.25)},${f(y - s * 0.3)})` }, bodyG);
    }
    for (let i = 0; i < (o.grit ?? 26); i++) { const [x, y] = pick(0.95); K.el("circle", { cx: f(x), cy: f(y), r: f(R * (0.006 + Rn() * 0.01)), fill: C.deep, opacity: 0.55 }, bodyG); }
    const shade = shading(g, defs, ol, id, C, o);
    // the cut face: flat, facing the camera, so it gets no terminator
    const cutG = K.g(g);
    let inside = null, cutD = null;
    if (o.cut) {
      const ci = o.cut.inset ?? 0.84;
      cutD = o.cut.d || K.smooth(ol.pts.map(([x, y]) => [x * ci, y * ci]), true);
      K.el("path", { d: cutD, fill: C.cut }, cutG);
      K.el("path", { d: cutD }, K.el("clipPath", { id: id + "-f" }, defs));
      const strat = K.g(cutG, { "clip-path": `url(#${id}-f)` });
      for (let i = 0; i < 9; i++) {
        const y0 = -R * 1.2 + i * R * 0.3, pts = [];
        for (let j = 0; j <= 10; j++) pts.push([-R * 1.6 + j * R * 0.32, y0 + Math.sin(j * 1.3 + i) * R * 0.04]);
        K.el("path", { d: K.smooth(pts, false) + ` L ${f(R * 1.6)} ${f(y0 + R * 0.15)} L ${f(-R * 1.6)} ${f(y0 + R * 0.15)} Z`, fill: i % 2 ? C.cutSh : C.cutHi, opacity: 0.45 }, strat);
      }
      for (let i = 0; i < 40; i++) {
        const [x, y] = pick(ci * 0.95), s = R * (0.01 + Rn() * 0.03);
        K.el("path", { d: K.blob(s, 0.3, Rn() * 6, 7, 200 + i, 1.2, 0.8), fill: C.cutSh, opacity: 0.8, transform: `translate(${f(x)},${f(y)})` }, strat);
      }
      inside = K.g(cutG, { "clip-path": `url(#${id}-f)` });
    }
    const api = { g, R, ol, C, inside, cutD, craters, bodyG, cutG, defs, id };
    api.set = (s = {}) => {
      const a = s.a ?? 0, L = s.light || o.light || AS.LIGHT, lit = s.lit ?? o.lit ?? 0.6, e = R * 0.045;
      const [lx, ly] = shade(L, lit, a);
      rimG.setAttribute("transform", `translate(${f(lx * e)},${f(ly * e)}) rotate(${f(a)})`);
      bodyG.setAttribute("transform", `rotate(${f(a)})`);
      const ck = s.cut ?? 1, k = RO.outQ(ck);
      cutG.setAttribute("transform", `rotate(${f(a)}) scale(${f4(Math.max(0.001, 0.25 + 0.75 * k))})`);
      cutG.setAttribute("opacity", f(Math.min(1, ck * 3)));
      // crater floors sit away from the light, worked out in the rock's own frame
      const ca = Math.cos(-a * D2R), sa = Math.sin(-a * D2R), bx = -(lx * ca - ly * sa), by = -(lx * sa + ly * ca);
      craters.forEach((c) => { c.floor.setAttribute("cx", f(c.x + bx * c.s * 0.22)); c.floor.setAttribute("cy", f(c.y + by * c.s * 0.22)); });
    };
    api.set({});
    return api;
  };

  /* A rubble-pile asteroid: loose pebbles and boulders packed into an outline, with dark gaps between them.
     o: r, seed, ol (share an outline with an AS.rock), n, rmin, rmax (share of r), balls (ball-pit overlays), shade.
     api.list: [{ x, y, r, p: {g, ball} }] (biggest first); api.place(q, x, y); api.set({ light, lit }) for the shading */
  AS.rubble = (parent, o = {}) => {
    const R = o.r ?? 200, ol = o.ol || AS.outline(o.seed ?? 3, R, o), Rn = K.rng((o.seed ?? 3) * 7 + 5), id = RO.id(o.p || "rb");
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), defs = K.el("defs", {}, g);
    const back = K.el("path", { d: ol.d, fill: AS.C.gap }, g);
    const peb = K.g(g), list = [];
    const rmin = R * (o.rmin ?? 0.045), rmax = R * (o.rmax ?? 0.2), N = o.n ?? 150;
    for (let k = 0; k < 6000 && list.length < N; k++) {
      const r = rmin + (rmax - rmin) * Math.pow(Rn(), 2.6);
      const x = (Rn() * 2 - 1) * R * ol.sx, y = (Rn() * 2 - 1) * R * ol.sy;
      if (!ol.inside(x, y, 1 - 0.55 * r / R)) continue;
      let ok = true;
      for (const q of list) if (Math.hypot(q.x - x, q.y - y) < (q.r + r) * 0.9) { ok = false; break; }
      if (ok) list.push({ x, y, r });
    }
    list.sort((p, q) => q.r - p.r);
    list.forEach((q, i) => {
      q.i = i; q.d = Math.hypot(q.x / ol.sx, q.y / ol.sy); q.ang = Math.atan2(q.y, q.x);
      q.p = AS.pebble(peb, q.r, 3 + i, AS.C.peb[i % AS.C.peb.length], { ball: o.balls ? AS.C.ball[i % AS.C.ball.length] : null });
      q.p.g.setAttribute("transform", `translate(${f(q.x)},${f(q.y)})`);
    });
    const shade = o.shade === false ? null : shading(g, defs, ol, id, AS.C.rock, { shadeA: o.shadeA ?? 0.34, deepA: o.deepA ?? 0.3 });
    const api = { g, back, peb, ol, R, list, rmax };
    api.place = (q, x, y, rot = 0) => q.p.g.setAttribute("transform", `translate(${f(x)},${f(y)})` + (rot ? ` rotate(${f(rot)})` : ""));
    api.set = (s = {}) => { if (shade) shade(s.light || AS.LIGHT, s.lit ?? 0.6, s.a ?? 0); };
    api.set({});
    return api;
  };

  /* A field of pebbles and boulders seen from the side (a close-up of an asteroid's surface): from the curve top(x) down to
     yb, bigger toward the bottom (nearer). Sorted back to front. o: x0, x1, yb, top, n, rmin, rmax, seed, balls, gap,
     yMin/yMax (keep only pebbles whose centre is in that range, to split a field into a back and a front layer) */
  AS.pebbleBand = (parent, o = {}) => {
    const x0 = o.x0 ?? -300, x1 = o.x1 ?? 1380, yb = o.yb ?? 2300, top = o.top || (() => 1400), Rn = K.rng(o.seed ?? 9);
    const g = K.g(parent);
    if (o.gap !== false) {
      let d = `M ${f(x0)} ${f(yb)}`;
      for (let i = 0; i <= 48; i++) { const x = x0 + (x1 - x0) * i / 48; d += ` L ${f(x)} ${f(top(x) + (o.gapDy ?? 14))}`; }
      K.el("path", { d: d + ` L ${f(x1)} ${f(yb)} Z`, fill: o.gapC || "#4a3d5c" }, g);
    }
    const rmin = o.rmin ?? 10, rmax = o.rmax ?? 70, N = o.n ?? 240, list = [], cell = rmax * 2.4, grid = new Map();
    const key = (gx, gy) => gx + "," + gy;
    for (let k = 0; k < (o.tries ?? 14000) && list.length < N; k++) {
      const x = x0 + Rn() * (x1 - x0), ty = top(x), y = ty + Rn() * (yb - ty);
      const depth = cl((y - ty) / Math.max(1, o.depthPx ?? (yb - ty))), r = (rmin + (rmax - rmin) * Math.pow(Rn(), 2.4)) * (0.55 + 0.6 * depth);
      if (y - r * 0.6 < ty) continue;
      const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
      let ok = true;
      for (let i = -1; i <= 1 && ok; i++) for (let j = -1; j <= 1 && ok; j++) for (const q of grid.get(key(gx + i, gy + j)) || []) if (Math.hypot(q.x - x, q.y - y) < (q.r + r) * 0.88) { ok = false; break; }
      if (!ok) continue;
      const q = { x, y, r };
      list.push(q);
      if (!grid.has(key(gx, gy))) grid.set(key(gx, gy), []);
      grid.get(key(gx, gy)).push(q);
    }
    const keep = list.filter((q) => q.y >= (o.yMin ?? -1e9) && q.y < (o.yMax ?? 1e9)).sort((a, b) => a.y - b.y);
    keep.forEach((q, i) => {
      q.i = i;
      q.p = AS.pebble(g, q.r, (o.seed ?? 9) * 100 + i, AS.C.peb[i % AS.C.peb.length], { ball: o.balls ? AS.C.ball[(i * 7) % AS.C.ball.length] : null });
      q.p.g.setAttribute("transform", `translate(${f(q.x)},${f(q.y)})`);
    });
    return { g, list: keep, place: (q, x, y, rot = 0) => q.p.g.setAttribute("transform", `translate(${f(x)},${f(y)})` + (rot ? ` rotate(${f(rot)})` : "")) };
  };

  // ------------------------------------------------------------------ space things
  /* cosmic rays: thin streaks flying in along one direction, each ending in a spark where it hits (stopY(x) gives the
     y of the surface; null lets it fly on). o: n, seed, dir [dx, dy], x0, x1 (start band), y0 (start line), len, speed (px/s),
     period [min, max] s. update(t, k) */
  AS.rays = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 5), list = [];
    const dir = o.dir || [0.4, 1], dl = Math.hypot(dir[0], dir[1]), dx = dir[0] / dl, dy = dir[1] / dl;
    const sp = o.speed ?? 2400, len = o.len ?? 260, P0 = (o.period || [0.9, 2.2])[0], P1 = (o.period || [0.9, 2.2])[1];
    for (let i = 0; i < (o.n ?? 14); i++) {
      const x = o.x0 + Rn() * (o.x1 - o.x0), y = o.y0 - Rn() * 300;
      const tail = K.el("line", { stroke: AS.C.ray, "stroke-width": o.w ?? 7, "stroke-linecap": "round", opacity: 0 }, g);
      const head = K.el("line", { stroke: AS.C.rayHi, "stroke-width": (o.w ?? 7) + 2, "stroke-linecap": "round", opacity: 0 }, g);
      const spark = K.el("circle", { fill: "none", stroke: AS.C.rayHi, "stroke-width": 5, opacity: 0 }, g);
      const dot = K.el("circle", { fill: "#ffffff", opacity: 0 }, g);
      let stopD = 4000;
      if (o.stopY) for (let d = 0; d < 4000; d += 5) { const px = x + dx * d, py = y + dy * d, sy = o.stopY(px); if (sy !== null && py >= sy) { stopD = d; break; } }
      list.push({ x, y, tail, head, spark, dot, stopD, P: P0 + Rn() * (P1 - P0), ph: Rn() });
    }
    return { g, update: (t, k = 1) => list.forEach((q) => {
      const tt = ((t / q.P + q.ph) % 1) * q.P, d = tt * sp;
      const hd = Math.min(d, q.stopD), td = Math.max(0, Math.min(d - len, q.stopD));
      const hx = q.x + dx * hd, hy = q.y + dy * hd, tx = q.x + dx * td, ty = q.y + dy * td;
      const live = d - len < q.stopD ? 1 : 0, flying = d < q.stopD ? 1 : 0;
      q.tail.setAttribute("x1", f(tx)); q.tail.setAttribute("y1", f(ty)); q.tail.setAttribute("x2", f(hx)); q.tail.setAttribute("y2", f(hy));
      q.tail.setAttribute("opacity", f(0.5 * k * live));
      q.head.setAttribute("x1", f(hx - dx * 46)); q.head.setAttribute("y1", f(hy - dy * 46)); q.head.setAttribute("x2", f(hx)); q.head.setAttribute("y2", f(hy));
      q.head.setAttribute("opacity", f(0.95 * k * flying));
      const u = d >= q.stopD ? (d - q.stopD) / (sp * 0.28) : -1;
      q.spark.setAttribute("cx", f(hx)); q.spark.setAttribute("cy", f(hy));
      q.spark.setAttribute("r", f(6 + 34 * cl(u))); q.spark.setAttribute("opacity", f(u >= 0 && u < 1 ? k * (1 - u) : 0));
      q.dot.setAttribute("cx", f(hx)); q.dot.setAttribute("cy", f(hy));
      q.dot.setAttribute("r", f(9 * (1 - cl(u)))); q.dot.setAttribute("opacity", f(u >= 0 && u < 1 ? k * (1 - u) : 0));
    }) };
  };

  /* a sample-return probe (generic: a white box, a gold skirt, two solar wings, a dish, a long sampler arm with a round
     head, four thrusters). Origin: the body centre. set({ arm 0..1, thrust 0..1, t }); api.L = the head's bottom (local y) */
  AS.probe = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), inner = K.g(g, { transform: `scale(${f4(o.s ?? 1)})` });
    for (const sd of [-1, 1]) {
      K.el("rect", { x: sd > 0 ? 60 : -130, y: -9, width: 70, height: 12, fill: "#9aa4bf" }, inner);
      const px = sd > 0 ? 126 : -326;
      K.el("rect", { x: px, y: -64, width: 200, height: 112, rx: 8, fill: "#c9d0e2" }, inner);
      K.el("rect", { x: px + 8, y: -56, width: 184, height: 96, rx: 4, fill: "#2b3d8f" }, inner);
      for (let i = 1; i < 5; i++) K.el("rect", { x: px + 8 + i * 36.8 - 1.5, y: -56, width: 3, height: 96, fill: "#4f68c8" }, inner);
      K.el("rect", { x: px + 8, y: -10, width: 184, height: 3, fill: "#4f68c8" }, inner);
      K.el("rect", { x: px + 14, y: -50, width: 70, height: 12, rx: 6, fill: "#6d86e0", opacity: 0.6 }, inner);
    }
    const arm = K.el("path", { fill: "none", stroke: "#cfd6e6", "stroke-width": 12, "stroke-linecap": "round" }, inner);
    const armSh = K.el("path", { fill: "none", stroke: "#9aa4bf", "stroke-width": 4, "stroke-linecap": "round" }, inner);
    const head = K.g(inner);
    K.el("ellipse", { rx: 36, ry: 19, fill: "#b9c1d6" }, head);
    K.el("ellipse", { cy: 6, rx: 31, ry: 12, fill: "#8f99b3" }, head);
    K.el("ellipse", { cy: -7, rx: 22, ry: 7, fill: "#e9edf6" }, head);
    K.el("rect", { x: -64, y: -70, width: 128, height: 130, rx: 14, fill: "#e9edf6" }, inner);
    K.el("rect", { x: 24, y: -70, width: 40, height: 130, rx: 12, fill: "#c5ccdc" }, inner);
    K.el("rect", { x: -64, y: 22, width: 128, height: 38, rx: 10, fill: "#e3a73f" }, inner);
    K.el("rect", { x: 24, y: 22, width: 40, height: 38, rx: 10, fill: "#c4872a" }, inner);
    K.el("rect", { x: -54, y: -58, width: 40, height: 10, rx: 5, fill: "#ffffff", opacity: 0.7 }, inner);
    K.el("rect", { x: -6, y: -102, width: 12, height: 34, fill: "#9aa4bf" }, inner);
    K.el("path", { d: "M -78 -96 Q 0 -150 78 -96 Q 0 -118 -78 -96 Z", fill: "#f4f6fb" }, inner);
    K.el("path", { d: "M 10 -128 Q 50 -118 78 -96 Q 40 -108 10 -112 Z", fill: "#cfd6e6" }, inner);
    const puffs = [];
    for (const x of [-56, 56]) {
      K.el("path", { d: `M ${x - 9} 58 L ${x + 9} 58 L ${x + 13} 74 L ${x - 13} 74 Z`, fill: "#8f99b3" }, inner);
      const pg = K.g(inner, { opacity: 0 });
      K.el("path", { d: `M ${x - 12} 74 L ${x + 12} 74 L ${x + 44} 200 Q ${x} 222 ${x - 44} 200 Z`, fill: "#dff6ff", opacity: 0.45 }, pg);
      K.el("path", { d: `M ${x - 7} 74 L ${x + 7} 74 L ${x + 18} 144 Q ${x} 156 ${x - 18} 144 Z`, fill: "#ffffff", opacity: 0.8 }, pg);
      puffs.push(pg);
    }
    const api = { g, head, L: 0 };
    api.set = (q = {}) => {
      const L = 40 + (o.armL ?? 300) * cl(q.arm ?? 1);
      arm.setAttribute("d", `M 0 58 L 0 ${f(58 + L)}`);
      armSh.setAttribute("d", `M 4 66 L 4 ${f(52 + L)}`);
      head.setAttribute("transform", `translate(0,${f(58 + L + 14)})`);
      api.L = (58 + L + 33) * (o.s ?? 1);
      puffs.forEach((p, i) => p.setAttribute("opacity", f(cl(q.thrust ?? 0) * (0.75 + 0.25 * Math.sin((q.t || 0) * 40 + i * 2)))));
    };
    api.set({});
    return api;
  };

  /* the carbon-nanofibre bag seen end-on: a woven band of radius R with a faint net across the inside.
     set({ R, a (spin, deg), draw 0..1 (wrapping on, from the top), net 0..1, flash 0..1 (it snaps taut) }) */
  AS.bag = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), id = RO.id("bag"), defs = K.el("defs", {}, g), W = o.w ?? 18;
    const pat = K.el("pattern", { id: id + "-p", patternUnits: "userSpaceOnUse", width: 26, height: 26 }, defs);
    K.el("path", { d: "M -2 -2 L 28 28 M 28 -2 L -2 28", stroke: AS.C.fibre, "stroke-width": 2.6 }, pat);
    const clipP = K.el("path", {}, K.el("clipPath", { id: id + "-k" }, defs));
    const net = K.el("circle", { fill: `url(#${id}-p)`, opacity: 0 }, g);
    const body = K.g(g, { "clip-path": `url(#${id}-k)` });
    const halo = K.el("circle", { fill: "none", stroke: AS.C.fibre, opacity: 0.16 }, body);
    const band = K.el("path", { fill: `url(#${id}-p)`, "fill-rule": "evenodd" }, body);
    const e1 = K.el("circle", { fill: "none", stroke: AS.C.fibreHi, "stroke-width": 4 }, body);
    const e2 = K.el("circle", { fill: "none", stroke: AS.C.fibre, "stroke-width": 3, opacity: 0.85 }, body);
    const flashC = K.el("circle", { fill: "none", stroke: "#ffffff", opacity: 0 }, g);
    const api = { g, W };
    api.set = (s = {}) => {
      const R = s.R ?? 300, a = s.a ?? 0, dr = cl(s.draw ?? 1);
      pat.setAttribute("patternTransform", `rotate(${f(a + 45)})`);
      band.setAttribute("d", RO.circ(0, 0, R + W / 2) + " " + RO.circ(0, 0, R - W / 2));
      e1.setAttribute("r", f(R + W / 2)); e2.setAttribute("r", f(R - W / 2));
      halo.setAttribute("r", f(R)); halo.setAttribute("stroke-width", f(W * 3));
      net.setAttribute("r", f(R - W / 2)); net.setAttribute("opacity", f(0.2 * cl(s.net ?? 0)));
      clipP.setAttribute("d", dr >= 0.999 ? RO.circ(0, 0, R + W * 2) : dr <= 0.001 ? "M 0 0 Z" : RO.sector(0, R + W * 2, a - 90, a - 90 + 359.9 * dr));
      const fl = cl(s.flash ?? 0);
      flashC.setAttribute("r", f(R + 70 * fl)); flashC.setAttribute("stroke-width", f(14 * (1 - fl) + 2));
      flashC.setAttribute("opacity", f(fl > 0 && fl < 1 ? 0.85 * (1 - fl) : 0));
    };
    api.set({});
    return api;
  };

  /* a small thruster unit (for spinning the bagged asteroid up); its jet points along +x. set(k, t) */
  AS.jet = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" });
    const fl = K.g(g, { opacity: 0 });
    const glow = KO.glow(fl, { x: 70, y: 0, r: 56, color: "cyan", p: o.p, core: 0, k: 0.9 });
    K.el("path", { d: "M 30 -11 L 128 0 L 30 11 Z", fill: "#dffcff" }, fl);
    K.el("path", { d: "M 30 -5 L 86 0 L 30 5 Z", fill: "#ffffff" }, fl);
    K.el("rect", { x: -24, y: -18, width: 48, height: 36, rx: 9, fill: "#c3cbe0" }, g);
    K.el("rect", { x: 6, y: -18, width: 18, height: 36, rx: 7, fill: "#9aa4bf" }, g);
    K.el("path", { d: "M 22 -11 L 36 -15 L 36 15 L 22 11 Z", fill: "#7d87a3" }, g);
    return { g, set: (k, t = 0) => { fl.setAttribute("opacity", f(cl(k) * (0.85 + 0.15 * Math.sin(t * 47)))); glow.k = 0.9 * cl(k); glow.update(); } };
  };

  // ------------------------------------------------------------------ the habitat
  /* a round tree, origin at the foot of its trunk */
  AS.tree = (parent, x, y, s = 1, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(x)},${f(y)}) scale(${f4(s)})` });
    K.el("rect", { x: -9, y: -74, width: 18, height: 76, rx: 7, fill: o.trunk || "#6b4a3a" }, g);
    K.el("circle", { cx: 0, cy: -116, r: 58, fill: o.c || "#3fbf6a" }, g);
    K.el("circle", { cx: 18, cy: -102, r: 40, fill: o.sh || "#2f9d55" }, g);
    K.el("circle", { cx: -19, cy: -134, r: 24, fill: o.hi || "#6fe08a", opacity: 0.85 }, g);
    return g;
  };

  /* the inside of the habitat cylinder, end-on: a ring of ground of inner radius R (soil, then grass toward the centre),
     with houses, trees and lakes standing on it pointing at the axis, and the sun line glowing along the axis.
     o: R, ground, n, seed, p. set({ a (spin, deg), build 0..1, lights 0..1, sun 0..1, t }) */
  AS.habitat = (parent, o = {}) => {
    const R = o.R ?? 360, GH = o.ground ?? 30, Rn = K.rng(o.seed ?? 12), p = o.p, n = o.n ?? 26;
    const g = K.g(parent), spinG = K.g(g, { "data-layout-allow-orbit": "true" });
    const ground = K.g(spinG);
    K.el("path", { d: RO.circ(0, 0, R + 2) + " " + RO.circ(0, 0, R - GH), fill: AS.C.soil, "fill-rule": "evenodd" }, ground);
    K.el("path", { d: RO.circ(0, 0, R - GH + 10) + " " + RO.circ(0, 0, R - GH), fill: AS.C.grass, "fill-rule": "evenodd" }, ground);
    const feats = [], kinds = ["house", "tree", "tree", "house", "lake", "tree", "house", "tree"];
    for (let i = 0; i < n; i++) {
      const th = (i / n) * 360 + (Rn() - 0.5) * 5, kind = kinds[i % kinds.length];
      const fg = K.g(spinG, { transform: `rotate(${f(th - 90)}) translate(0,${f(R - GH)})` }), fin = K.g(fg);
      const q = { kind, fin, d: Rn(), th };
      if (kind === "house") {
        const c = ["#3c4f8f", "#4a3f86", "#36508a", "#5a4a8a"][i % 4];
        q.h = RO.house(K.g(fin, { transform: `scale(${f4(o.houseS ?? 0.24)})` }), { wall: c, wallSh: RO.mix(c, "#000000", 0.25), roof: "#2a2f5e" });
      } else if (kind === "tree") AS.tree(fin, 0, 2, (o.treeS ?? 0.28) * (0.8 + Rn() * 0.4));
      else {
        K.el("ellipse", { cx: 0, cy: 4, rx: 44, ry: 9, fill: AS.C.lake }, fin);
        K.el("ellipse", { cx: -12, cy: 2, rx: 18, ry: 3, fill: AS.C.lakeHi, opacity: 0.8 }, fin);
      }
      feats.push(q);
    }
    const sun = KO.glow(g, { x: 0, y: 0, r: R * 0.62, color: "warm", p, core: 0, k: 0 });
    const sunCore = K.el("circle", { r: 15, fill: "#fff3c9", opacity: 0 }, g);
    const api = { g, spinG, R, GH, feats };
    api.set = (s = {}) => {
      spinG.setAttribute("transform", `rotate(${f(s.a ?? 0)})`);
      const b = s.build ?? 1, lt = cl(s.lights ?? 1), t = s.t || 0;
      feats.forEach((q, i) => {
        const k = RO.outQ(cl((b * 1.4 - q.d * 0.4 - (i / n) * 0.0) / 1));
        q.fin.setAttribute("transform", `scale(${f4(Math.max(0.001, k))})`);
        if (q.h) q.h.set(lt, i);
      });
      const sk = cl(s.sun ?? 1);
      sun.k = sk * (0.8 + 0.05 * Math.sin(t * 2.1)); sun.update();
      sunCore.setAttribute("opacity", f(sk));
    };
    api.set({});
    return api;
  };

  /* the habitat's land floor, unrolled into a strip W x H (px): grass, a river, fields, lakes, clusters of houses and trees.
     Origin: the top centre. api.reveal(k) unrolls it from the top. */
  AS.strip = (parent, o = {}) => {
    const W = o.w ?? 186, H = o.h ?? 1169, Rn = K.rng(o.seed ?? 4), id = RO.id("st");
    const g = K.g(parent), defs = K.el("defs", {}, g);
    const clipR = K.el("rect", { x: f(-W / 2 - 4), y: -4, width: f(W + 8), height: f(H + 8), rx: 22 }, K.el("clipPath", { id: id + "-r" }, defs));
    const shape = K.el("rect", { x: f(-W / 2), y: 0, width: f(W), height: f(H), rx: 18 }, K.el("clipPath", { id: id + "-s" }, defs));
    const inner = K.g(K.g(g, { "clip-path": `url(#${id}-r)` }), { "clip-path": `url(#${id}-s)` });
    K.el("rect", { x: f(-W / 2), y: 0, width: f(W), height: f(H), fill: AS.C.grass }, inner);
    for (let i = 0; i < 14; i++) K.el("rect", { x: f(-W / 2 + Rn() * W * 0.7), y: f(Rn() * H), width: f(30 + Rn() * 60), height: f(40 + Rn() * 90), rx: 6, fill: i % 2 ? AS.C.grassSh : "#7fdc6a", opacity: 0.8 }, inner);
    const river = [];
    for (let i = 0; i <= 14; i++) river.push([Math.sin(i * 0.9 + 1) * W * 0.24, (H * i) / 14]);
    K.el("path", { d: K.smooth(river, false), fill: "none", stroke: AS.C.lake, "stroke-width": 11, "stroke-linecap": "round" }, inner);
    for (let i = 0; i < 4; i++) K.el("ellipse", { cx: f((Rn() - 0.5) * W * 0.6), cy: f(H * (0.15 + i * 0.22)), rx: f(18 + Rn() * 16), ry: f(12 + Rn() * 10), fill: AS.C.lake }, inner);
    for (let c = 0; c < 9; c++) {
      const cx = (Rn() - 0.5) * W * 0.7, cy = H * (0.06 + c * 0.11);
      for (let k = 0; k < 7; k++) {
        const x = cx + (Rn() - 0.5) * 50, y = cy + (Rn() - 0.5) * 50;
        K.el("rect", { x: f(x - 5), y: f(y - 4), width: 10, height: 8, rx: 2, fill: "#f3ecdf" }, inner);
        K.el("rect", { x: f(x - 5), y: f(y - 6), width: 10, height: 4, rx: 2, fill: "#d8574a" }, inner);
      }
    }
    for (let i = 0; i < 60; i++) K.el("circle", { cx: f((Rn() - 0.5) * W * 0.92), cy: f(Rn() * H), r: f(4 + Rn() * 5), fill: "#2f9d55" }, inner);
    const api = { g, W, H, reveal: (k) => clipR.setAttribute("height", f(Math.max(0, (H + 8) * cl(k)))) };
    api.reveal(1);
    return api;
  };

  /* Manhattan's outline (rough, from map points), turned so its long axis is upright, north at the top, at km px per km.
     Origin: the island's centre. api.area (km2), api.top/bottom (px), with Central Park in green. */
  AS.MANHATTAN = [[-74.0165, 40.7005], [-74.0010, 40.7060], [-73.9965, 40.7085], [-73.9750, 40.7110], [-73.9720, 40.7300], [-73.9710, 40.7440],
    [-73.9680, 40.7490], [-73.9580, 40.7590], [-73.9450, 40.7700], [-73.9420, 40.7760], [-73.9380, 40.7840], [-73.9300, 40.7920], [-73.9300, 40.8020],
    [-73.9330, 40.8120], [-73.9300, 40.8300], [-73.9240, 40.8420], [-73.9120, 40.8620], [-73.9180, 40.8780], [-73.9290, 40.8730], [-73.9360, 40.8590],
    [-73.9480, 40.8500], [-73.9540, 40.8320], [-73.9640, 40.8180], [-73.9790, 40.7960], [-73.9900, 40.7810], [-73.9970, 40.7710], [-74.0050, 40.7600],
    [-74.0110, 40.7470], [-74.0120, 40.7400], [-74.0180, 40.7150]];
  AS.CENTRAL_PARK = [[-73.9730, 40.7644], [-73.9819, 40.7681], [-73.9580, 40.8003], [-73.9497, 40.7968]];
  AS.manhattan = (parent, o = {}) => {
    const km = o.km ?? 56, lat0 = 40.785, lon0 = -73.965, kx = 111.32 * Math.cos(lat0 * D2R), ky = 110.95;
    const toKm = ([lo, la]) => [(lo - lon0) * kx, -(la - lat0) * ky];
    const P = AS.MANHATTAN.map(toKm);
    let mx = 0, my = 0;
    P.forEach(([x, y]) => { mx += x; my += y; });
    mx /= P.length; my /= P.length;
    let sxx = 0, syy = 0, sxy = 0;
    P.forEach(([x, y]) => { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); });
    const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    let phi = Math.PI / 2 - ang;
    const rot = (ph) => ([x, y]) => [(x - mx) * Math.cos(ph) - (y - my) * Math.sin(ph), (x - mx) * Math.sin(ph) + (y - my) * Math.cos(ph)];
    if (rot(phi)(P[17])[1] > rot(phi)(P[0])[1]) phi += Math.PI;      // Inwood (north) goes to the top
    const Q = P.map(rot(phi));
    let area = 0;
    for (let i = 0; i < Q.length; i++) { const [x0, y0] = Q[i], [x1, y1] = Q[(i + 1) % Q.length]; area += x0 * y1 - x1 * y0; }
    area = Math.abs(area) / 2;
    const px = Q.map(([x, y]) => [x * km, y * km]);
    const g = K.g(parent), id = RO.id("mh"), defs = K.el("defs", {}, g);
    const d = K.smooth(px, true);
    K.el("path", { d }, K.el("clipPath", { id: id + "-c" }, defs));
    const inner = K.g(g, { "clip-path": `url(#${id}-c)` });
    K.el("path", { d, fill: o.c || "#8f9ab8" }, inner);
    const Rn = K.rng(9);
    const ys = px.map((p) => p[1]), top = Math.min(...ys), bot = Math.max(...ys);
    for (let i = 0; i < 260; i++) {
      const x = (Rn() - 0.5) * 4.5 * km, y = top + Rn() * (bot - top), w = 6 + Rn() * 9, h = 6 + Rn() * 9;
      K.el("rect", { x: f(x), y: f(y), width: f(w), height: f(h), rx: 2, fill: i % 3 ? "#a9b3cc" : "#6f7a98" }, inner);
    }
    K.el("path", { d: "M " + AS.CENTRAL_PARK.map(toKm).map(rot(phi)).map(([x, y]) => `${f(x * km)} ${f(y * km)}`).join(" L ") + " Z", fill: "#5fcf6a" }, inner);
    K.el("path", { d, fill: "none", stroke: "#c9d0e2", "stroke-width": 4, opacity: 0.8 }, g);
    return { g, area, top, bot, h: bot - top };
  };

  // ------------------------------------------------------------------ props and diagrams
  /* a movie spaceship, nose to +x, about 160 long; its engine glows */
  AS.ship = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" });
    const flame = KO.glow(g, { x: -78, y: 0, r: 64, color: "cyan", p: o.p, core: 5, k: 0.9 });
    K.el("path", { d: "M 10 -62 L 32 -24 L -30 -22 L -44 -52 Z", fill: "#c94c5e" }, g);
    K.el("path", { d: "M 10 62 L 32 24 L -30 22 L -44 52 Z", fill: "#a83a4c" }, g);
    K.el("path", { d: "M 84 0 L 22 -27 L -62 -22 L -72 0 L -62 22 L 22 27 Z", fill: "#e3e8f4" }, g);
    K.el("path", { d: "M 84 0 L 22 27 L -62 22 L -72 0 Z", fill: "#b8c1d8" }, g);
    K.el("path", { d: "M 56 -5 Q 44 -17 26 -15 L 26 -3 Z", fill: "#7ff6ff" }, g);
    return { g, flame };
  };

  /* curved arrows around a centre showing a turn (clockwise on screen). set(a deg, k opacity) */
  AS.spinArrows = (parent, R, o = {}) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), n = o.n ?? 3, c = o.color || "#fff1d6", w = o.w ?? 14, span = o.span ?? 58;
    for (let i = 0; i < n; i++) {
      const a0 = (i * 360) / n, a1 = a0 + span, P = (a) => [R * Math.cos(a * D2R), R * Math.sin(a * D2R)];
      const [x0, y0] = P(a0), [x1, y1] = P(a1);
      K.el("path", { d: `M ${f(x0)} ${f(y0)} A ${f(R)} ${f(R)} 0 0 1 ${f(x1)} ${f(y1)}`, fill: "none", stroke: c, "stroke-width": w, "stroke-linecap": "round" }, g);
      const tx = -Math.sin(a1 * D2R), ty = Math.cos(a1 * D2R), nx = Math.cos(a1 * D2R), ny = Math.sin(a1 * D2R), hs = w * 1.9;
      K.el("path", { d: `M ${f(x1 + tx * hs)} ${f(y1 + ty * hs)} L ${f(x1 + nx * hs * 0.85)} ${f(y1 + ny * hs * 0.85)} L ${f(x1 - nx * hs * 0.85)} ${f(y1 - ny * hs * 0.85)} Z`, fill: c }, g);
    }
    return { g, set: (a, k) => { g.setAttribute("transform", `rotate(${f(a)})`); g.setAttribute("opacity", f(cl(k))); } };
  };

  /* a dimension line with end ticks. set(k): draws on from the first end */
  AS.dim = (parent, x0, y0, x1, y1, o = {}) => {
    const g = K.g(parent), c = o.color || "#fff1d6", w = o.w ?? 6, L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, tk = o.tick ?? 22;
    const line = K.el("path", { d: `M ${f(x0)} ${f(y0)} L ${f(x1)} ${f(y1)}`, stroke: c, "stroke-width": w, "stroke-linecap": "round", fill: "none", "stroke-dasharray": `${f(L)} ${f(L)}` }, g);
    const ticks = [[x0, y0], [x1, y1]].map(([x, y]) => K.el("path", { d: `M ${f(x - nx * tk)} ${f(y - ny * tk)} L ${f(x + nx * tk)} ${f(y + ny * tk)}`, stroke: c, "stroke-width": w, "stroke-linecap": "round" }, g));
    return { g, set: (k) => {
      const kk = cl(k);
      line.setAttribute("stroke-dashoffset", f(L * (1 - kk)));
      ticks[0].setAttribute("opacity", f(kk > 0 ? 1 : 0)); ticks[1].setAttribute("opacity", f(kk >= 0.98 ? 1 : 0));
      g.setAttribute("opacity", f(kk > 0 ? 1 : 0));
    } };
  };

  /* a glass dome of radius r sitting on its base line (origin at the middle of the base) */
  AS.dome = (parent, r) => {
    const g = K.g(parent);
    K.el("path", { d: `M ${f(-r)} 0 A ${f(r)} ${f(r)} 0 0 1 ${f(r)} 0 Z`, fill: "#bfe6ff", opacity: 0.14 }, g);
    K.el("path", { d: `M ${f(-r)} 0 A ${f(r)} ${f(r)} 0 0 1 ${f(r)} 0`, fill: "none", stroke: "#eaf6ff", "stroke-width": 7, opacity: 0.75 }, g);
    K.el("path", { d: `M ${f(-r * 0.74)} ${f(-r * 0.42)} A ${f(r * 0.86)} ${f(r * 0.86)} 0 0 1 ${f(-r * 0.22)} ${f(-r * 0.84)}`, fill: "none", stroke: "#ffffff", "stroke-width": 10, "stroke-linecap": "round", opacity: 0.55 }, g);
    K.el("rect", { x: f(-r - 8), y: -7, width: f(2 * r + 16), height: 16, rx: 8, fill: "#c3cbe0" }, g);
    return g;
  };

  /* a space helmet for RO.person: update(P) follows the rig's head (P.x, P.y, P.s) */
  AS.helmet = (parent) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" });
    K.el("circle", { r: 152, fill: "#bfe6ff", opacity: 0.16 }, g);
    K.el("circle", { r: 152, fill: "none", stroke: "#eef7ff", "stroke-width": 12, opacity: 0.85 }, g);
    K.el("path", { d: "M -106 -80 A 130 130 0 0 1 2 -140", fill: "none", stroke: "#ffffff", "stroke-width": 16, "stroke-linecap": "round", opacity: 0.6 }, g);
    K.el("rect", { x: -112, y: 122, width: 224, height: 38, rx: 19, fill: "#cfd7ea" }, g);
    K.el("rect", { x: -112, y: 122, width: 224, height: 12, rx: 6, fill: "#eef2fb" }, g);
    return { g, update: (P) => g.setAttribute("transform", `translate(${f(P.x)},${f(P.y)}) scale(${f4(P.s)})`) };
  };
  /* the spacesuit look for RO.person's lookOver */
  AS.SUIT = { top: "#eef2fb", topShade: "#c6cfe3", topHi: "#ffffff", pants: "#d3dae9", hood: false, crew: true, bag: "#c3cbe0" };
  /* recolour a rig person's hands as gloves (both hand drawings of both arms) */
  AS.gloves = (P, look, c = ["#e8edf7", "#c3cbdd", "#ffffff"]) => {
    const L = RG.LOOKS[look], map = {};
    map[L.skin.toLowerCase()] = c[0]; map[L.skinShade.toLowerCase()] = c[1];
    if (L.skinHi) map[L.skinHi.toLowerCase()] = c[2];
    map[RG.mix(L.skin, L.skinShade, 0.75).toLowerCase()] = RG.mix(c[0], c[1], 0.75);
    const keep = P.armFront.slice();
    [true, false].forEach((side) => [0, 1].forEach((i) => {
      P.armFront[i] = side;
      P.handOf(i).g.querySelectorAll("*").forEach((e) => ["fill", "stroke"].forEach((at) => { const v = (e.getAttribute(at) || "").toLowerCase(); if (map[v]) e.setAttribute(at, map[v]); }));
    }));
    P.armFront[0] = keep[0]; P.armFront[1] = keep[1];
  };

  /* a phone centred at (0, 0), 120 x 230. side(1) shows its back (someone reading it), glow(k) the screen light spilling
     past its edges. (The cringe and memory films' phone.) */
  AS.phone = (parent) => {
    const g = K.g(parent);
    const front = K.g(g);
    K.el("rect", { x: -60, y: -115, width: 120, height: 230, rx: 20, fill: "#1c1a26" }, front);
    K.el("rect", { x: -50, y: -100, width: 100, height: 196, rx: 12, fill: "#cfeaff" }, front);
    const back = K.g(g, { display: "none" });
    K.el("rect", { x: -60, y: -115, width: 120, height: 230, rx: 20, fill: "#3a3f5e" }, back);
    K.el("rect", { x: -54, y: -109, width: 108, height: 218, rx: 16, fill: "#4a5076" }, back);
    K.el("path", { d: "M -46 -96 L -46 80", stroke: "#6a72a0", "stroke-width": 6, "stroke-linecap": "round", opacity: 0.7 }, back);
    K.el("rect", { x: 4, y: -102, width: 44, height: 56, rx: 12, fill: "#2a2e46" }, back);
    [[26, -88], [26, -62]].forEach(([x, y]) => { K.el("circle", { cx: x, cy: y, r: 9, fill: "#11131f" }, back); K.el("circle", { cx: x - 3, cy: y - 3, r: 3, fill: "#8a90b8" }, back); });
    const spill = K.el("rect", { x: -66, y: -121, width: 132, height: 242, rx: 24, fill: "none", stroke: "#bfe6ff", "stroke-width": 6, opacity: 0 }, g);
    const api = { g, front, back, spill };
    api.side = (s) => { front.setAttribute("display", s ? "none" : "inline"); back.setAttribute("display", s ? "inline" : "none"); };
    api.glow = (k) => spill.setAttribute("opacity", f(0.45 * cl(k)));
    return api;
  };
  /* a paper plane, nose to +x, centred at (0, 0), about 100 long */
  AS.plane = (parent) => {
    const g = K.g(parent);
    K.el("path", { d: "M -50 -6 L 52 -2 L -34 28 Z", fill: "#ffffff" }, g);
    K.el("path", { d: "M -50 -6 L 52 -2 L -18 -34 Z", fill: "#dfe8ff" }, g);
    K.el("path", { d: "M -34 28 L -10 4 L 52 -2", fill: "none", stroke: "#b8c4e8", "stroke-width": 3 }, g);
    return g;
  };
})();
