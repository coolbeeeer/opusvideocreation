/* Rogue-planet film kit (window.ROGUE = RO). Load after kit.js, kit-plus.js, kit-rig.js, kit-ocean.js, kit-human.js,
   kit-space.js. The channel's flat style: no outlines, 2-3 tones per object (base, a deeper shade of the same hue, a small
   highlight), a flat rim on the side facing the light, glow only on things that emit light, and a camera that never
   stops drifting. Everything is a pure function of time (no randomness at render time, no timers).
   Colour rule for this film: cold starlight blue-violet for the dead world (#8fb4ff rims, #2b2f63 rogue rock), white
   and lilac for ice (#f6f1fd / #dcd0fc), warm orange-gold only for heat (the core, vents, homes, #ff9000 accent). */
(function () {
  const K = window.KIT, KP = window.KITPLUS, KO = window.OCEAN, KS = window.SPACE, RG = window.RIG;
  const f = K.f;
  const RO = (window.ROGUE = {});
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
  const f4 = (v) => (Math.round(v * 10000) / 10000).toString();
  RO.cl = cl; RO.sm = sm; RO.f4 = f4;
  RO.ramp = (t, a, b) => (b <= a ? (t >= a ? 1 : 0) : sm((t - a) / (b - a)));
  RO.pulse = (t, a, b, c, d) => RO.ramp(t, a, b) * (1 - RO.ramp(t, c, d));
  RO.lerp = (a, b, u) => a + (b - a) * u;
  RO.mix = (a, b, u) => RG.mix(a, b, u);
  RO.wob = (t, s = 1, sp = 1) => RG.wob(t, s, sp);
  RO.outQ = (u) => 1 - Math.pow(1 - cl(u), 3);
  RO.inQ = (u) => Math.pow(cl(u), 2.2);
  /* keyed values: keys [[t, v0, v1, ...], ...] -> eased (smoothstep) between keys */
  RO.keys = (keys) => (t) => {
    if (t <= keys[0][0]) return keys[0].slice(1);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t <= b[0]) {
        const u = sm((t - a[0]) / Math.max(1e-6, b[0] - a[0]));
        return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
      }
    }
    return keys[keys.length - 1].slice(1);
  };
  let n = 0;
  RO.id = (p) => `${p}-r${++n}`;
  RO.rgrad = (defs, id, stops, o = {}) => {
    const g = K.el("radialGradient", Object.assign({ id, cx: 0.5, cy: 0.5, r: 0.5 }, o), defs);
    stops.forEach(([of, c, a]) => K.el("stop", { offset: of, "stop-color": c, "stop-opacity": a ?? 1 }, g));
    return `url(#${id})`;
  };
  RO.lgrad = (defs, id, stops, o = {}) => {
    const g = K.el("linearGradient", Object.assign({ id, x1: 0, y1: 0, x2: 0, y2: 1 }, o), defs);
    stops.forEach(([of, c, a]) => K.el("stop", { offset: of, "stop-color": c, "stop-opacity": a ?? 1 }, g));
    return `url(#${id})`;
  };
  /* the house glow: near-white core -> saturated ring -> wide soft halo */
  RO.glowFill = (defs, id, c, c2) =>
    RO.rgrad(defs, id, [[0, "#ffffff", 0.92], [0.14, c, 0.8], [0.42, c2 || c, 0.32], [0.74, c2 || c, 0.08], [1, c2 || c, 0]]);
  const circ = (cx, cy, r) => `M ${f(cx + r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx - r)} ${f(cy)} A ${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)} Z`;
  RO.circ = circ;

  // extra pill colours (kit-rig's pills: yellow = numbers, teal = mechanism, cream = dates/names)
  RG.C.pill.red = ["#ff6f7d", "#ffffff", "#b8394f"];
  RG.C.pill.blue = ["#6f96ff", "#ffffff", "#3651b0"];
  RG.C.pill.orange = ["#ff9000", "#ffffff", "#c96400"];
  RG.C.pill.ice = ["#eaf2ff", "#1b1f4d", "#a9bde6"];

  // ------------------------------------------------------------------ stage and camera
  /* RO.stage(R, p, o): a kit-rig stage (bg gradient, glow defs `${p}-warm|gold|cool|teal|red|fire|green|white`) plus the
     ocean kit's glows (`${p}-gl-cyan|blue|green|red|warm|white`), parallax layers and a camera.
     o: bg [colours top..bottom], layers (depth factors, default [0.25, 0.55, 1, 1.45]), space (nebula + 2 starfields + dust),
        seed, stars (count scale), nebulaA, vig (vignette strength). Set S.cam.{s, px, py, sx, sy} and call S.apply(). */
  RO.stage = (R, p, o = {}) => {
    const S = RG.stage(R, p, o.bg || ["#2a1f66", "#140f3f", "#07051c"]);
    KO.glowDefs(S.defs, p);
    const ds = o.layers || [0.25, 0.55, 1, 1.45];
    S.L = ds.map((d) => ({ d, g: K.g(S.world) }));
    S.far = S.L[0].g; S.mid = S.L[Math.min(1, ds.length - 1)].g; S.act = S.L[Math.min(2, ds.length - 1)].g; S.near = S.L[ds.length - 1].g;
    S.cam = { s: 1, px: 540, py: 960, sx: 0, sy: 0 };
    S.apply = () => RO.camL(S.L, S.cam);
    S.sky = { update: () => {} };
    if (o.space) {
      const box = { x0: -700, x1: 1780, y0: -1100, y1: 3020 }, sd = o.seed ?? 1, k = o.stars ?? 1;
      if (o.nebula !== false) {
        KS.nebula(S.far, Object.assign({ seed: sd + 1, n: 7, a: o.nebulaA ?? 0.5 }, box));
        KS.wisps(S.far, Object.assign({ seed: sd + 4, n: 16, a: o.nebulaA ?? 0.5 }, box));
      }
      const s1 = KS.stars(S.far, Object.assign({ seed: sd + 2, n: Math.round(900 * k), a: 0.8, bigShare: 0.04 }, box));
      const s2 = KS.stars(S.mid, Object.assign({ seed: sd + 3, n: Math.round(240 * k), a: 1, bigShare: 0.16, rmin: 1.4, rmax: 3.4, halo: 0.12, p }, box));
      if (o.dust !== false) KS.dust(S.near, { seed: sd + 5, n: 12, p });
      S.sky = { s1, s2, update: (t) => { s1.update(t); s2.update(t); } };
    }
    S.vig = KP.vignette(S.stage, o.vig ?? 0.55, o.vigC || "6,4,20");
    S.vig.setAttribute("data-layout-ignore", "true");
    S.stage.insertBefore(S.vig, S.ui);
    S.apply();
    return S;
  };
  RO.camL = (L, c) => L.forEach(({ d, g }) => {
    const s = 1 + (c.s - 1) * d, px = 540 + (c.px - 540) * d, py = 960 + (c.py - 960) * d;
    g.setAttribute("transform", `translate(${f(540 + (c.sx || 0))},${f(960 + (c.sy || 0))}) scale(${f4(s)}) translate(${f(-px)},${f(-py)})`);
  });
  /* world point on layer d -> screen (for pinning HTML labels) */
  RO.toScreen = (c, x, y, d = 1) => {
    const s = 1 + (c.s - 1) * d, px = 540 + (c.px - 540) * d, py = 960 + (c.py - 960) * d;
    return [540 + (c.sx || 0) + (x - px) * s, 960 + (c.sy || 0) + (y - py) * s];
  };
  /* scene-end fade to the next shot's colour */
  RO.fadeLayer = (S, color = "#05040f") => {
    const d = document.createElement("div");
    d.setAttribute("data-layout-ignore", "true");
    d.style.cssText = `position:absolute;inset:0;background:${color};opacity:0;pointer-events:none;`;
    S.stage.insertBefore(d, S.ui);
    return { el: d, set: (k) => (d.style.opacity = f(cl(k))) };
  };

  // ------------------------------------------------------------------ planets
  /* RO.planet(parent, o) -> { g, set(s) }. Centred on 0,0.
     o: r, p, base, shade, deep, rim, rimA, light [lx, ly] (toward the light), lit (0..1 of the disc lit), glint (0..1),
        atm (halo colour), atmA, atmW (halo width / r), seed, spin (surface px/s),
        land {color, shade, n, size}, clouds {color, n, a}, ice {color, shade}, craters {n, color, hi},
        cracks {n, color, a}, bands [[y/r, h/r, colour, alpha], ...]
     set({ light, lit, rimA, ice (0..1 caps), frost (0..1 land whitening), clouds (0..1), t (turns the surface) }) */
  RO.planet = (parent, o) => {
    const r = o.r, id = RO.id(o.p || "pl"), g = K.g(parent), defs = K.el("defs", {}, g), R0 = K.rng(o.seed ?? 3);
    const api = { g, r };
    let halo = null;
    if (o.atm) {
      const w = o.atmW ?? 0.22, RR = r * (1 + w), e = r / RR, a = o.atmA ?? 0.6;
      halo = K.el("circle", { r: f(RR), fill: RO.rgrad(defs, id + "-atm", [[0, o.atm, a], [e, o.atm, a], [e + (1 - e) * 0.3, o.atm, a * 0.35], [1, o.atm, 0]]) }, g);
    }
    K.el("circle", { r: f(r) }, K.el("clipPath", { id: id + "-c" }, defs));
    const body = K.g(g, { "clip-path": `url(#${id}-c)` });
    K.el("circle", { r: f(r + 2), fill: o.base }, body);
    if (o.bands) for (const [y, h, c, a] of o.bands) K.el("ellipse", { cx: 0, cy: f(y * r), rx: f(r * 1.4), ry: f(h * r), fill: c, opacity: a ?? 1 }, body);
    const W = r * 2.6;
    const strip = K.g(body), cstrip = K.g(body);
    const specs = [];
    if (o.land) for (let i = 0; i < (o.land.n ?? 5); i++) specs.push({ k: "land", x: -W / 2 + (i + R0() * 0.6) * (W / (o.land.n ?? 5)), y: (R0() - 0.5) * r * 1.3, s: r * (o.land.size ?? 0.36) * (0.6 + R0() * 0.6), ph: R0() * 6, seed: 40 + i });
    if (o.craters) for (let i = 0; i < (o.craters.n ?? 8); i++) specs.push({ k: "crater", x: -W / 2 + R0() * W, y: (R0() - 0.5) * r * 1.8, s: r * (0.04 + R0() * 0.1) });
    if (o.cracks) for (let i = 0; i < (o.cracks.n ?? 7); i++) {
      const x = -W / 2 + R0() * W, y = (R0() - 0.5) * r * 1.7, pts = [[x, y]];
      let a = R0() * 6.28;
      for (let j = 0; j < 4; j++) { a += (R0() - 0.5) * 1.4; const L = r * (0.12 + R0() * 0.2); pts.push([pts[j][0] + Math.cos(a) * L, pts[j][1] + Math.sin(a) * L * 0.7]); }
      specs.push({ k: "crack", pts, w: r * (0.012 + R0() * 0.012) });
    }
    const landEls = [];
    for (const dx of [-W, 0, W]) {
      const gg = K.g(strip, { transform: `translate(${f(dx)},0)` });
      for (const s of specs) {
        if (s.k === "land") {
          landEls.push(K.el("path", { d: K.blob(s.s, 0.4, s.ph, 10, s.seed, 1.3, 0.85), fill: o.land.color, transform: `translate(${f(s.x)},${f(s.y)})` }, gg));
          landEls.push(K.el("path", { d: K.blob(s.s * 0.55, 0.42, s.ph + 1, 9, s.seed + 7, 1.25, 0.8), fill: o.land.shade, transform: `translate(${f(s.x + s.s * 0.2)},${f(s.y + s.s * 0.16)})` }, gg));
        } else if (s.k === "crater") {
          // flat crater: a dark bowl with its lit floor offset away from the light, leaving a shadow crescent
          K.el("circle", { cx: f(s.x), cy: f(s.y), r: f(s.s), fill: o.craters.color }, gg);
          K.el("circle", { cx: f(s.x + s.s * 0.17), cy: f(s.y + s.s * 0.17), r: f(s.s * 0.8), fill: o.craters.floor || RO.mix(o.base, o.craters.color, 0.45) }, gg);
        } else if (s.k === "crack") {
          K.el("path", { d: "M " + s.pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(" L "), fill: "none", stroke: o.cracks.color, "stroke-width": f(s.w), "stroke-linecap": "round", "stroke-linejoin": "round", opacity: o.cracks.a ?? 0.7 }, gg);
        }
      }
    }
    const cloudEls = [];
    if (o.clouds) {
      const cs = [];
      for (let i = 0; i < (o.clouds.n ?? 9); i++) cs.push({ x: -W / 2 + R0() * W, y: (R0() - 0.5) * r * 1.6, w: r * (0.18 + R0() * 0.4), h: r * (0.05 + R0() * 0.04) });
      for (const dx of [-W, 0, W]) {
        const gg = K.g(cstrip, { transform: `translate(${f(dx)},0)` });
        for (const c of cs) {
          cloudEls.push(K.el("path", { d: K.blob(c.w * 0.5, 0.32, c.x * 0.01, 9, 60 + Math.round(c.x), 1.9, 0.42), fill: o.clouds.color || "#f4f8ff", opacity: o.clouds.a ?? 0.9, transform: `translate(${f(c.x)},${f(c.y)})` }, gg));
          cloudEls.push(K.el("path", { d: K.blob(c.w * 0.26, 0.3, c.y * 0.01, 8, 90 + Math.round(c.y), 1.7, 0.5), fill: o.clouds.color || "#f4f8ff", opacity: (o.clouds.a ?? 0.9) * 0.9, transform: `translate(${f(c.x + c.w * 0.22)},${f(c.y - c.h * 1.6)})` }, gg));
        }
      }
    }
    let iceN, iceS, iceNf, iceSf;
    if (o.ice) {
      const ig = K.g(body);
      iceNf = K.el("path", { fill: o.ice.shade, opacity: 0.85 }, ig);
      iceSf = K.el("path", { fill: o.ice.shade, opacity: 0.85 }, ig);
      iceN = K.el("path", { fill: o.ice.color }, ig);
      iceS = K.el("path", { fill: o.ice.color }, ig);
    }
    const cap = (y0, edge, ph) => {
      let d = `M ${f(-r - 6)} ${f(y0)}`;
      for (let i = 0; i <= 28; i++) {
        const x = -r - 6 + (2 * r + 12) * i / 28;
        d += ` L ${f(x)} ${f(edge + Math.sin(x / r * 5.3 + ph) * r * 0.035 + Math.sin(x / r * 12.1 + ph * 2.3) * r * 0.014)}`;
      }
      return d + ` L ${f(r + 6)} ${f(y0)} Z`;
    };
    const BIG = `M ${f(-r * 4)} ${f(-r * 4)} H ${f(r * 4)} V ${f(r * 4)} H ${f(-r * 4)} Z`;
    // the night side darkens what is under it (ice, land, clouds stay readable in shadow) instead of painting over it
    const night = o.night || "#070927";
    const sh1 = K.el("path", { fill: night, "fill-rule": "evenodd", opacity: o.shadeA ?? 0.42 }, body);
    const sh2 = K.el("path", { fill: night, "fill-rule": "evenodd", opacity: o.deepA ?? 0.42 }, body);
    const rim = K.el("path", { fill: o.rim || "#ffffff", "fill-rule": "evenodd" }, body);
    const glint = K.el("ellipse", { fill: "#ffffff", opacity: 0 }, body);
    api.halo = halo;
    api.set = (s = {}) => {
      const L = s.light || o.light || [-0.62, -0.78], lit = s.lit ?? o.lit ?? 0.6;
      const ll = Math.hypot(L[0], L[1]) || 1, lx = L[0] / ll, ly = L[1] / ll;
      const q = 1 - cl(lit), k1 = 0.15 + 1.25 * q + 0.6 * q * q * q * q, k2 = k1 + 0.48;
      sh1.setAttribute("d", BIG + " " + circ(lx * r * k1, ly * r * k1, r * 1.02));
      sh2.setAttribute("d", BIG + " " + circ(lx * r * k2, ly * r * k2, r * 1.06));
      rim.setAttribute("d", circ(0, 0, r + 2) + " " + circ(-lx * r * 0.07, -ly * r * 0.07, r + 1));
      rim.setAttribute("opacity", f((s.rimA ?? o.rimA ?? 0.55)));
      const gA = (o.glint ?? 0.18) * cl(lit * 1.4);
      glint.setAttribute("cx", f(lx * r * 0.52)); glint.setAttribute("cy", f(ly * r * 0.52));
      glint.setAttribute("rx", f(r * 0.17)); glint.setAttribute("ry", f(r * 0.085));
      glint.setAttribute("transform", `rotate(${f(Math.atan2(ly, lx) * 57.3 + 90)} ${f(lx * r * 0.52)} ${f(ly * r * 0.52)})`);
      glint.setAttribute("opacity", f(gA));
      if (o.ice) {
        const k = cl(s.ice ?? 0), front = r * 0.09 * Math.min(1, k * 4) * (1 - k * 0.6);
        const eN = -r - 6 + (r + 8) * k * 1.04, eS = r + 6 - (r + 8) * k * 1.04;
        iceN.setAttribute("d", k > 0.002 ? cap(-r - 8, eN, 0.4) : "");
        iceS.setAttribute("d", k > 0.002 ? cap(r + 8, eS, 2.1) : "");
        iceNf.setAttribute("d", k > 0.002 ? cap(-r - 8, eN + front, 0.9) : "");
        iceSf.setAttribute("d", k > 0.002 ? cap(r + 8, eS - front, 2.6) : "");
      }
      if (s.frost !== undefined && o.land) {
        landEls.forEach((e, i) => e.setAttribute("fill", RO.mix(i % 2 ? o.land.shade : o.land.color, i % 2 ? "#cfd8f6" : "#eef2ff", cl(s.frost))));
      }
      if (s.clouds !== undefined) cstrip.setAttribute("opacity", f(cl(s.clouds)));
      if (s.t !== undefined) {
        const sp = o.spin ?? 0;
        strip.setAttribute("transform", `translate(${f(-((s.t * sp) % W))},0)`);
        cstrip.setAttribute("transform", `translate(${f(-((s.t * sp * 1.35) % W))},0)`);
      }
    };
    api.set({});
    return api;
  };
  /* look presets */
  RO.ROGUE = { base: "#3d4594", night: "#090a2b", shadeA: 0.46, deepA: 0.5, rim: "#b4ccff", rimA: 0.62, glint: 0,
    cracks: { color: "#6571c4", n: 9, a: 0.8 }, craters: { color: "#2d3478", hi: "#7180d6", n: 9 } };
  RO.EARTH = { base: "#2f86e0", night: "#06123a", shadeA: 0.45, deepA: 0.48, rim: "#bfe6ff", rimA: 0.6, glint: 0.16,
    land: { color: "#6cc46e", shade: "#3f9d55", n: 5, size: 0.38 }, clouds: { color: "#f4f8ff", n: 10 }, ice: { color: "#f6f1fd", shade: "#dcd0fc" } };

  /* a star (the Sun, or the passing red dwarf): core, corona, wide halo. set(scale, k) */
  RO.sun = (parent, o = {}) => {
    const r = o.r ?? 70, id = RO.id(o.p || "sun"), g = K.g(parent), defs = K.el("defs", {}, g), inner = K.g(g);
    const halo = K.el("circle", { r: f(r * (o.haloK ?? 6)), fill: RO.glowFill(defs, id + "-h", o.c1 || "#ffe08a", o.c2 || "#ff9d4d") }, inner);
    K.el("circle", { r: f(r * 1.35), fill: o.ring || "#ffd23f", opacity: 0.45 }, inner);
    K.el("circle", { r: f(r), fill: o.disc || "#fff2c2" }, inner);
    K.el("circle", { r: f(r * 0.6), fill: "#ffffff", opacity: 0.6 }, inner);
    const api = { g, halo, set: (s = 1, k = 1) => { inner.setAttribute("transform", `scale(${f4(Math.max(0.001, s))})`); inner.setAttribute("opacity", f(cl(k))); } };
    api.set(1, 1);
    return api;
  };
  /* a dashed orbit */
  RO.orbit = (parent, cx, cy, rx, ry, o = {}) => K.el("ellipse", { cx: f(cx), cy: f(cy), rx: f(rx), ry: f(ry), fill: "none", stroke: o.color || "#9aa8ff", "stroke-width": o.w || 5, "stroke-dasharray": o.dash || "2 20", "stroke-linecap": "round", opacity: o.a ?? 0.45 }, parent);
  /* dots along a path, revealed with set(u, fadeTail) */
  RO.dots = (parent, d, o = {}) => {
    const g = K.g(parent), probe = K.el("path", { d, fill: "none", stroke: "none" }, g), L = probe.getTotalLength(), N = o.n ?? 40, list = [];
    for (let i = 0; i < N; i++) {
      const p = probe.getPointAtLength((i / (N - 1)) * L);
      list.push(K.el("circle", { cx: f(p.x), cy: f(p.y), r: f(o.r ?? 5), fill: o.color || "#cfe0ff", opacity: 0 }, g));
    }
    return { g, L, set: (u, a = 0.7) => list.forEach((c, i) => c.setAttribute("opacity", f(i / (N - 1) <= u ? a * (o.fade ? 0.3 + 0.7 * (i / (N - 1)) / Math.max(u, 1e-3) : 1) : 0))), point: (u) => probe.getPointAtLength(cl(u) * L) };
  };

  // ------------------------------------------------------------------ the frozen surface
  /* thermometer, origin at the bulb centre, tube going up h px. set(u 0..1 level, colour) */
  RO.thermo = (parent, o = {}) => {
    const h = o.h ?? 520, w = o.w ?? 78, br = o.br ?? 62, g = K.g(parent);
    K.el("rect", { x: f(-w / 2), y: f(-h), width: f(w), height: f(h), rx: f(w / 2), fill: "#e9f0ff", opacity: 0.22 }, g);
    K.el("circle", { r: f(br), fill: "#e9f0ff", opacity: 0.22 }, g);
    K.el("rect", { x: f(-w * 0.3), y: f(-h + w * 0.2), width: f(w * 0.6), height: f(h), rx: f(w * 0.3), fill: "#141739" }, g);
    K.el("circle", { r: f(br * 0.78), fill: "#141739" }, g);
    const liq = K.el("rect", { x: f(-w * 0.2), width: f(w * 0.4), rx: f(w * 0.2) }, g);
    const bulb = K.el("circle", { r: f(br * 0.62) }, g);
    const hi = K.el("rect", { x: f(-w * 0.12), y: f(-h + w * 0.4), width: f(w * 0.1), height: f(h * 0.7), rx: f(w * 0.05), fill: "#ffffff", opacity: 0.35 }, g);
    for (let i = 0; i < 9; i++) K.el("rect", { x: f(w * 0.52), y: f(-h + w * 0.6 + i * (h - w * 1.2) / 8 - 3), width: f(i % 2 ? 16 : 26), height: 6, rx: 3, fill: "#e9f0ff", opacity: 0.55 }, g);
    const api = { g, set: (u, col) => {
      const top = -br * 0.3 - (h - w * 0.5 - br * 0.3) * cl(u);
      liq.setAttribute("y", f(top)); liq.setAttribute("height", f(Math.max(0, -top)));
      liq.setAttribute("fill", col); bulb.setAttribute("fill", col);
    } };
    api.set(0.8, "#ff4a5c");
    return api;
  };
  /* a terraced house; origin at the middle of its base. set(k) = window lights 0..1 */
  RO.house = (parent, o = {}) => {
    const w = o.w ?? 220, h = o.h ?? 190, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)})` });
    const wall = o.wall || "#3c4f8f", wsh = o.wallSh || "#2d3c73", roof = o.roof || "#2a2f5e";
    K.el("rect", { x: f(-w / 2), y: f(-h), width: f(w), height: f(h), fill: wall }, g);
    K.el("rect", { x: f(w * 0.28), y: f(-h), width: f(w * 0.22), height: f(h), fill: wsh }, g);
    K.el("path", { d: `M ${f(-w / 2 - 18)} ${f(-h)} L 0 ${f(-h - w * 0.42)} L ${f(w / 2 + 18)} ${f(-h)} Z`, fill: roof }, g);
    K.el("path", { d: `M ${f(-w / 2 - 22)} ${f(-h + 4)} L 0 ${f(-h - w * 0.42 - 8)} L ${f(w / 2 + 22)} ${f(-h + 4)} L ${f(w / 2 + 6)} ${f(-h + 4)} L 0 ${f(-h - w * 0.42 + 22)} L ${f(-w / 2 - 6)} ${f(-h + 4)} Z`, fill: "#eef3ff" }, g);
    K.el("rect", { x: f(w * 0.16), y: f(-h - w * 0.38), width: 30, height: f(w * 0.2), fill: roof }, g);
    K.el("rect", { x: f(w * 0.16 - 4), y: f(-h - w * 0.38 - 10), width: 38, height: 14, rx: 7, fill: "#eef3ff" }, g);
    const wins = [];
    for (const [x, y] of [[-w * 0.3, -h * 0.68], [w * 0.04, -h * 0.68], [-w * 0.3, -h * 0.3]]) {
      const glow = K.el("rect", { x: f(x - 8), y: f(y - 8), width: 66, height: 70, rx: 12, fill: "#ffcf6e", opacity: 0 }, g);
      const win = K.el("rect", { x: f(x), y: f(y), width: 50, height: 54, rx: 6, fill: "#1a1d40" }, g);
      K.el("rect", { x: f(x - 4), y: f(y + 50), width: 58, height: 10, rx: 5, fill: "#eef3ff" }, g);
      wins.push({ glow, win });
    }
    K.el("rect", { x: f(w * 0.06), y: f(-h * 0.36), width: 52, height: f(h * 0.36), rx: 8, fill: "#22285a" }, g);
    const api = { g, set: (k, seed = 0) => wins.forEach((wn, i) => {
      const kk = cl(k * 3 - ((i + seed) % 3) * 0.9);
      wn.win.setAttribute("fill", RO.mix("#1a1d40", "#ffcf6e", kk));
      wn.glow.setAttribute("opacity", f(0.35 * kk));
    }) };
    api.set(1);
    return api;
  };
  /* a pine with snow on its tiers; origin at its base */
  RO.pine = (parent, x, y, s = 1, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(x)},${f(y)}) scale(${f4(s)})` });
    const c = o.color || "#1d3f66", sh = o.shade || "#152f50";
    K.el("rect", { x: -9, y: -40, width: 18, height: 40, fill: "#2a2440" }, g);
    [[0, 150, 220], [-90, 120, 180], [-170, 90, 140]].forEach(([dy, hw, hh]) => {
      K.el("path", { d: `M ${-hw} ${dy - 30} L 0 ${dy - 30 - hh} L ${hw} ${dy - 30} Z`, fill: c }, g);
      K.el("path", { d: `M 0 ${dy - 30 - hh} L ${hw} ${dy - 30} L ${hw * 0.35} ${dy - 30} Z`, fill: sh }, g);
      K.el("path", { d: `M ${-hw * 0.55} ${dy - 30 - hh * 0.42} L 0 ${dy - 30 - hh} L ${hw * 0.55} ${dy - 30 - hh * 0.42} L ${hw * 0.2} ${dy - 30 - hh * 0.5} L 0 ${dy - 30 - hh * 0.38} L ${-hw * 0.25} ${dy - 30 - hh * 0.5} Z`, fill: "#eef3ff" }, g);
    });
    return g;
  };
  /* falling snow: update(t, k) */
  RO.snowfall = (parent, o = {}) => {
    const Rn = K.rng(o.seed ?? 21), g = K.g(parent), list = [];
    const x0 = o.x0 ?? -200, x1 = o.x1 ?? 1280, y0 = o.y0 ?? -200, y1 = o.y1 ?? 2120;
    for (let i = 0; i < (o.n ?? 90); i++) {
      const r = (o.rmin ?? 2.5) + Rn() * ((o.rmax ?? 7) - (o.rmin ?? 2.5));
      list.push({ e: K.el("circle", { r: f(r), fill: o.color || "#f3f6ff" }, g), x: x0 + Rn() * (x1 - x0), y: Rn() * (y1 - y0), v: (o.v ?? 90) * (0.6 + Rn() * 0.8) * (r / 5), ph: Rn() * 6.28, a: 0.45 + Rn() * 0.5 });
    }
    return { g, update: (t, k = 1) => list.forEach((s) => {
      const y = y0 + ((s.y + s.v * t) % (y1 - y0)), x = s.x + Math.sin(t * 0.9 + s.ph) * 22;
      s.e.setAttribute("cx", f(x)); s.e.setAttribute("cy", f(y)); s.e.setAttribute("opacity", f(s.a * k));
    }) };
  };

  // ------------------------------------------------------------------ the food chain
  /* a crop plant, origin at its base. set(w 0 alive .. 1 dead) */
  RO.plant = (parent, o = {}) => {
    const s = o.s ?? 1, g = K.g(parent, { "data-layout-allow-orbit": "true", transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f4(s)})` });
    const stem = K.el("path", { fill: "none", "stroke-width": 14, "stroke-linecap": "round" }, g);
    const leaves = [[-1, 60, 1.0], [1, 100, 0.95], [-1, 140, 0.85], [1, 178, 0.7]].map(([side, y, k]) => {
      const lg = K.g(g), leaf = K.el("path", { d: `M 0 0 Q ${side * 50} -38 ${side * 112 * k} -16 Q ${side * 56} 18 0 0 Z` }, lg);
      const vein = K.el("path", { d: `M 0 0 Q ${side * 50} -14 ${side * 100 * k} -16`, fill: "none", "stroke-width": 4, "stroke-linecap": "round", opacity: 0.5 }, lg);
      return { lg, leaf, vein, side, y };
    });
    const head = K.g(g);
    const grains = [];
    for (let i = 0; i < 7; i++) grains.push(K.el("ellipse", { cx: f((i % 2 ? 10 : -10)), cy: f(-i * 15), rx: 12, ry: 17 }, head));
    const api = { g, set: (w) => {
      const ww = cl(w), bend = 70 * ww, topX = bend, topY = -230 + 60 * ww;
      stem.setAttribute("d", `M 0 0 Q ${f(bend * 0.1)} -120 ${f(topX)} ${f(topY)}`);
      const green = RO.mix("#5fcf6a", "#8a6b3c", ww), dark = RO.mix("#2f9d4f", "#5e4526", ww), gold = RO.mix("#ffd23f", "#8a6b3c", ww);
      stem.setAttribute("stroke", dark);
      leaves.forEach((L, i) => {
        const u = L.y / 230, x = bend * u * u, y = -L.y + 60 * ww * u;
        L.lg.setAttribute("transform", `translate(${f(x)},${f(y)}) rotate(${f(L.side * 55 * ww)})`);
        L.leaf.setAttribute("fill", i % 2 ? green : RO.mix(green, dark, 0.25)); L.vein.setAttribute("stroke", dark);
      });
      head.setAttribute("transform", `translate(${f(topX)},${f(topY)}) rotate(${f(70 * ww)})`);
      grains.forEach((e) => e.setAttribute("fill", gold));
    } };
    api.set(0);
    return api;
  };
  /* a sheep, origin at its feet. set(k 0 fine .. 1 lying down, cold) */
  /* a sheep, origin at its feet. set(k): 0 fine, 0..0.4 shivering, then its legs fold under it and it lies down in
     place (body lowers, head droops, eye closes). No rotation, so it never tips onto its neighbours. */
  RO.sheep = (parent, o = {}) => {
    const s = o.s ?? 1, outer = K.g(parent, { "data-layout-allow-orbit": "true", transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f4(s)})` }), g = K.g(outer);
    const legG = K.g(g), body = K.g(g);
    const LEG = 66;
    const legs = [[-58, "#2e2538"], [-26, "#3b3046"], [30, "#2e2538"], [62, "#3b3046"]].map(([x, c]) => K.el("rect", { x: x - 9, y: -LEG, width: 18, height: LEG, rx: 9, fill: c }, legG));
    const woolBase = "#f3ecdf", woolSh = "#d8ccb8", woolHi = "#ffffff", cold = "#a3b0d4";
    const wool = [];
    // back row in the shade tone, front row in the base tone, two highlight puffs toward the light (top left)
    [[-50, -82, 44, 1], [0, -86, 50, 1], [48, -82, 44, 1], [-70, -100, 46, 0], [-30, -118, 52, 0], [20, -120, 52, 0], [62, -104, 46, 0]]
      .forEach(([x, y, r, sh]) => wool.push({ e: K.el("circle", { cx: x, cy: y, r, fill: sh ? woolSh : woolBase }, body), sh }));
    const hiP = [[-44, -128, 18], [-4, -146, 20]].map(([x, y, r]) => K.el("circle", { cx: x, cy: y, r, fill: woolHi, opacity: 0.55 }, body));
    const head = K.g(body);
    K.el("ellipse", { cx: -18, cy: -8, rx: 16, ry: 9, fill: "#2e2538", transform: "rotate(-30 -18 -8)" }, head);
    K.el("ellipse", { cx: 0, cy: 0, rx: 30, ry: 38, fill: "#3b3046" }, head);
    K.el("ellipse", { cx: 8, cy: 10, rx: 18, ry: 22, fill: "#4a3e58" }, head);
    const tuft = K.el("circle", { cx: -2, cy: -30, r: 18, fill: woolBase }, head);
    const eye = K.el("ellipse", { cx: 10, cy: -4, rx: 5.5, ry: 5.5, fill: "#ffffff" }, head);
    const api = { g, outer, set: (k) => {
      const kk = cl(k), c = RO.ramp(kk, 0.38, 1), shiver = kk > 0 && kk < 0.42 ? Math.sin(kk * 150) * 3.2 : 0;
      const hgt = LEG * (1 - 0.8 * c), drop = LEG - hgt;
      legs.forEach((e) => { e.setAttribute("y", f(-hgt)); e.setAttribute("height", f(hgt)); });
      g.setAttribute("transform", `translate(${f(shiver)},0)`);
      body.setAttribute("transform", `translate(0,${f(drop)}) scale(${f4(1 + 0.04 * c)},${f4(1 - 0.05 * c)})`);
      head.setAttribute("transform", `translate(96,${f(-122 + 26 * c)}) rotate(${f(32 * c)} -20 20)`);
      eye.setAttribute("ry", f(5.5 * (1 - 0.82 * c)));
      const frost = kk * 0.65;
      wool.forEach((w) => w.e.setAttribute("fill", RO.mix(w.sh ? woolSh : woolBase, cold, frost)));
      tuft.setAttribute("fill", RO.mix(woolBase, cold, frost));
      hiP.forEach((e) => e.setAttribute("opacity", f(0.55 * (1 - 0.6 * kk))));
    } };
    api.set(0);
    return api;
  };
  /* a small person (front view, no face but two dots), origin at the feet. set({walk, phase, cold, arms}) */
  RO.mini = (parent, o = {}) => {
    const s = o.s ?? 1, outer = K.g(parent, { "data-layout-allow-orbit": "true", transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f4(s)})` }), g = K.g(outer);
    const skin = o.skin || "#e8b48f", top = o.top || "#ff9000", topSh = o.topSh || RO.mix(top, "#000000", 0.25), pants = o.pants || "#2a3350", hair = o.hair || "#2a2236";
    const legL = K.el("rect", { x: -26, y: -96, width: 22, height: 96, rx: 11, fill: pants }, g);
    const legR = K.el("rect", { x: 4, y: -96, width: 22, height: 96, rx: 11, fill: pants }, g);
    const armL = K.el("rect", { x: -54, y: -196, width: 20, height: 88, rx: 10, fill: topSh }, g);
    const armR = K.el("rect", { x: 34, y: -196, width: 20, height: 88, rx: 10, fill: topSh }, g);
    K.el("path", { d: "M -40 -90 L -44 -170 Q -44 -206 0 -208 Q 44 -206 44 -170 L 40 -90 Z", fill: top }, g);
    K.el("path", { d: "M 10 -90 L 14 -200 Q 40 -196 44 -170 L 40 -90 Z", fill: topSh }, g);
    const head = K.g(g);
    K.el("circle", { cx: 0, cy: -250, r: 40, fill: skin }, head);
    K.el("path", { d: o.hood ? "M -48 -238 Q -50 -300 0 -302 Q 50 -300 48 -238 Q 40 -282 0 -284 Q -40 -282 -48 -238 Z" : "M -42 -252 Q -44 -294 0 -294 Q 44 -294 42 -252 Q 30 -276 0 -274 Q -26 -276 -42 -252 Z", fill: o.hood ? top : hair }, head);
    K.el("circle", { cx: -13, cy: -248, r: 5, fill: "#1b1530" }, head);
    K.el("circle", { cx: 13, cy: -248, r: 5, fill: "#1b1530" }, head);
    const api = { g, outer, place: (x, y, sx = s, sy = Math.abs(sx)) => outer.setAttribute("transform", `translate(${f(x)},${f(y)}) scale(${f4(sx)},${f4(sy)})`), set: (q = {}) => {
      const ph = (q.phase || 0) * 2 * Math.PI, w = q.walk || 0, cold = q.cold || 0;
      const bob = -Math.abs(Math.sin(ph)) * 8 * w + (cold ? Math.sin((q.t || 0) * 60) * 2.5 * cold : 0);
      g.setAttribute("transform", `translate(0,${f(bob)})`);
      legL.setAttribute("transform", `rotate(${f(Math.sin(ph) * 18 * w)} -15 -96)`);
      legR.setAttribute("transform", `rotate(${f(-Math.sin(ph) * 18 * w)} 15 -96)`);
      const hug = cold * 40;
      armL.setAttribute("transform", `rotate(${f(-Math.sin(ph) * 16 * w - hug)} -44 -190)`);
      armR.setAttribute("transform", `rotate(${f(Math.sin(ph) * 16 * w + hug)} 44 -190)`);
      head.setAttribute("transform", `translate(0,${f(cold * 10)})`);
    } };
    api.set({});
    return api;
  };
  /* an arrow that can break in the middle: set(crack 0..1) */
  RO.arrow = (parent, x0, y0, x1, y1, o = {}) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), a = Math.atan2(y1 - y0, x1 - x0) * 57.2958, L = Math.hypot(x1 - x0, y1 - y0), w = o.w ?? 18, c = o.color || "#fff1d6";
    const base = K.g(g, { transform: `translate(${f(x0)},${f(y0)}) rotate(${f(a)})` });
    const left = K.g(base), right = K.g(base);
    K.el("rect", { x: 0, y: f(-w / 2), width: f(L / 2 - 4), height: f(w), rx: f(w / 2), fill: c }, left);
    K.el("rect", { x: f(L / 2 + 4), y: f(-w / 2), width: f(L / 2 - w * 1.6), height: f(w), rx: f(w / 2), fill: c }, right);
    K.el("path", { d: `M ${f(L)} 0 L ${f(L - w * 2.4)} ${f(-w * 1.6)} L ${f(L - w * 2.4)} ${f(w * 1.6)} Z`, fill: c, "stroke-linejoin": "round" }, right);
    const api = { g, L, set: (k, show = 1) => {
      const kk = RO.outQ(k);
      left.setAttribute("transform", `translate(${f(-14 * kk)},${f(30 * kk * kk)}) rotate(${f(-24 * kk)} ${f(L / 2)} 0)`);
      right.setAttribute("transform", `translate(${f(14 * kk)},${f(44 * kk * kk)}) rotate(${f(30 * kk)} ${f(L / 2)} 0)`);
      g.setAttribute("opacity", f(cl(show) * (1 - 0.6 * kk)));
    } };
    api.set(0);
    return api;
  };

  // ------------------------------------------------------------------ the ocean
  /* the sea ice seen from the side: from y0 (above the frame) down to a wavy underside. set(bottom, t) */
  /* translucent blue sea ice from y0 down to a wavy underside, coloured by depth (pale at the top, deep blue lower down),
     with growth bands laid down as it thickens, trapped bubbles and cracks. set(bottom, t). o.deep = y of the deepest
     colour, o.alpha = slab opacity (things behind it stay faintly visible). */
  RO.iceSlab = (parent, o = {}) => {
    const g = K.g(parent), id = RO.id(o.p || "ice"), defs = K.el("defs", {}, g);
    const x0 = o.x0 ?? -300, x1 = o.x1 ?? 1380, y0 = o.y0 ?? -600, deep = o.deep ?? 1700, Rn = K.rng(o.seed ?? 31);
    const fill = RO.lgrad(defs, id + "-g", [[0, "#eef8ff"], [0.3, "#cfe8fb"], [0.7, "#93c3ef"], [1, "#6c9fe0"]], { gradientUnits: "userSpaceOnUse", x1: 0, y1: y0 + 600, x2: 0, y2: deep });
    const slab = K.el("path", { fill, opacity: o.alpha ?? 0.9 }, g);
    const bands = K.g(g), cracks = K.g(g), bubbles = K.g(g);
    const lip = K.el("path", { fill: "#bfe3ff", opacity: 0.95 }, g), lipHi = K.el("path", { fill: "none", stroke: "#ffffff", "stroke-width": 5, "stroke-linecap": "round", opacity: 0.7 }, g);
    const wavy = (y, ph, amp = 10) => {
      let d = "";
      for (let i = 0; i <= 30; i++) { const x = x0 + (x1 - x0) * i / 30; d += `${i ? " L" : "M"} ${f(x)} ${f(y + Math.sin(x * 0.009 + ph) * amp + Math.sin(x * 0.027 + ph * 2) * amp * 0.4)}`; }
      return d;
    };
    const bd = [];
    for (let y = y0 + 700; y < deep + 200; y += 115) {
      const ph = Rn() * 6;
      bd.push({ y, a: K.el("path", { d: wavy(y, ph), fill: "none", stroke: "#ffffff", "stroke-width": 5, opacity: 0 }, bands), b: K.el("path", { d: wavy(y + 12, ph), fill: "none", stroke: "#5d8fd6", "stroke-width": 7, opacity: 0 }, bands) });
    }
    const cr = [];
    for (let i = 0; i < (o.cracks ?? 14); i++) {
      const x = x0 + Rn() * (x1 - x0), y = y0 + 300 + Rn() * 2600, pts = [[x, y]];
      let a = 1.57 + (Rn() - 0.5) * 1.2;
      for (let j = 0; j < 3; j++) { a += (Rn() - 0.5) * 1.1; pts.push([pts[j][0] + Math.cos(a) * 60, pts[j][1] + Math.sin(a) * 70]); }
      cr.push({ y, e: K.el("path", { d: "M " + pts.map(([px, py]) => `${f(px)} ${f(py)}`).join(" L "), fill: "none", stroke: "#ffffff", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }, cracks) });
    }
    const bb = [];
    for (let i = 0; i < 70; i++) bb.push({ y: y0 + 200 + Rn() * 2800, e: K.el("circle", { cx: f(x0 + Rn() * (x1 - x0)), cy: 0, r: f(3 + Rn() * 7), fill: "#ffffff" }, bubbles) });
    bb.forEach((b) => b.e.setAttribute("cy", f(b.y)));
    const edge = (bottom, t, dy) => {
      let d = "";
      for (let i = 0; i <= 40; i++) {
        const x = x1 - (x1 - x0) * i / 40;
        d += ` L ${f(x)} ${f(bottom + dy + Math.sin(x * 0.011 + t * 0.4) * 16 + Math.sin(x * 0.031 + 1.3) * 7)}`;
      }
      return d;
    };
    const api = { g, set: (bottom, t = 0) => {
      slab.setAttribute("d", `M ${f(x0)} ${f(y0)} L ${f(x1)} ${f(y0)}` + edge(bottom, t, 0) + " Z");
      lip.setAttribute("d", `M ${f(x0)} ${f(bottom - 22)} L ${f(x1)} ${f(bottom - 22)}` + edge(bottom, t, 0) + " Z");
      lipHi.setAttribute("d", "M" + edge(bottom, t, -24).slice(2));
      bd.forEach((q) => { const k = q.y < bottom - 50 ? 1 : 0; q.a.setAttribute("opacity", f(0.32 * k)); q.b.setAttribute("opacity", f(0.22 * k)); });
      cr.forEach((c) => c.e.setAttribute("opacity", c.y < bottom - 60 ? "0.55" : "0"));
      bb.forEach((b) => b.e.setAttribute("opacity", b.y < bottom - 30 ? "0.6" : "0"));
    } };
    api.set(o.bottom ?? 400);
    return api;
  };
  /* a dark sea floor silhouette across x0..x1 with its top near y */
  RO.seafloor = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 41), x0 = o.x0 ?? -400, x1 = o.x1 ?? 1480, y = o.y ?? 1600;
    for (const [dy, c, amp] of [[-60, o.far || "#0c1d45", 90], [0, o.near || "#071230", 60]]) {
      const pts = [];
      for (let i = 0; i <= 16; i++) pts.push([x0 + (x1 - x0) * i / 16, y + dy + (Rn() - 0.5) * amp]);
      K.el("path", { d: K.smooth(pts, false) + ` L ${f(x1)} ${f(y + 1400)} L ${f(x0)} ${f(y + 1400)} Z`, fill: c }, g);
    }
    for (let i = 0; i < (o.rocks ?? 14); i++) K.el("ellipse", { cx: f(x0 + Rn() * (x1 - x0)), cy: f(y + 30 + Rn() * 200), rx: f(10 + Rn() * 30), ry: f(6 + Rn() * 14), fill: o.rock || "#13244f" }, g);
    return g;
  };
  /* a black smoker chimney, origin at its base. update(t) moves the plume */
  RO.chimney = (parent, o = {}) => {
    const h = o.h ?? 520, w = o.w ?? 150, Rn = K.rng(o.seed ?? 51), g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)})` });
    const p = o.p, id = RO.id(p || "ch"), defs = K.el("defs", {}, g), PH = o.plumeH ?? 1000;
    // the plume sits behind the chimney: one continuous column, warm-lit at the mouth, thinning out as it rises
    const plume = K.g(g);
    const colFill = RO.lgrad(defs, id + "-pl", [[0, "#2c2744", 0], [0.45, "#3a3152", 0.7], [0.85, "#5a3d58", 0.92], [1, "#b0664c", 1]], { gradientUnits: "userSpaceOnUse", x1: 0, y1: -h - PH, x2: 0, y2: -h });
    const col = K.el("path", { fill: colFill }, plume);
    const core = K.el("path", { fill: RO.lgrad(defs, id + "-pc", [[0, "#1f1a33", 0], [0.6, "#2a2240", 0.55], [1, "#3a2a44", 0.9]], { gradientUnits: "userSpaceOnUse", x1: 0, y1: -h - PH * 0.8, x2: 0, y2: -h }) }, plume);
    const puffs = [];
    for (let i = 0; i < 9; i++) puffs.push({ e: K.el("circle", { fill: i % 2 ? "#4a3d5e" : "#56466a" }, plume), ph: i / 9 + Rn() * 0.05, side: i % 2 ? 1 : -1 });
    const glowB = KO.glow(g, { x: 0, y: -20, r: w * 1.8, color: "warm", p, core: 0, k: 0.55 });
    const left = [], right = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10, half = (w / 2) * (1 - 0.55 * u) + (Rn() - 0.5) * 16;
      left.push([-half, -h * u]); right.unshift([half * (0.92 + Rn() * 0.16), -h * u]);
    }
    K.el("path", { d: K.smooth(left.concat(right), true), fill: o.color || "#2b1a3a" }, g);
    K.el("path", { d: K.smooth(right.map(([x, y]) => [x, y]).concat([[0, -h], [w * 0.08, 0]]), true), fill: o.shade || "#1d1229" }, g);
    for (let i = 1; i < 6; i++) {
      const u = i / 6.5, half = (w / 2) * (1 - 0.55 * u);
      K.el("path", { d: `M ${f(-half)} ${f(-h * u)} Q 0 ${f(-h * u + 14)} ${f(half * 0.9)} ${f(-h * u - 4)}`, fill: "none", stroke: o.band || "#5a3346", "stroke-width": 8, "stroke-linecap": "round", opacity: 0.6 }, g);
    }
    K.el("path", { d: K.smooth(left.slice(0, 9).map(([x, y]) => [x + 14, y]).concat([[-w * 0.12, -h * 0.8], [-w * 0.18, 0]]), true), fill: o.hi || "#4a2f5c", opacity: 0.8 }, g);
    const lipG = KO.glow(g, { x: 0, y: -h + 6, r: w * 0.7, color: "red", p, core: 0, k: 0.7 });
    K.el("ellipse", { cx: 0, cy: f(-h + 4), rx: f(w * 0.24), ry: 10, fill: "#ffb36b" }, g);
    const sway = (u, t) => Math.sin(t * 0.55 + u * 3.2 + (o.seed ?? 1)) * 46 * u;
    const half = (u, t) => w * 0.2 + w * 1.25 * Math.pow(u, 0.75) + Math.sin(t * 1.3 + u * 9) * 10 * u;
    const api = { g, update: (t) => {
      const L = [], Rr = [], C1 = [], C2 = [];
      for (let i = 0; i <= 14; i++) {
        const u = i / 14, y = -h + 4 - u * PH, cx = sway(u, t), hw = half(u, t);
        L.push([cx - hw, y]); Rr.unshift([cx + hw * (0.94 + 0.06 * Math.sin(t + i)), y]);
        C1.push([cx - hw * 0.45, y]); C2.unshift([cx + hw * 0.35, y]);
      }
      col.setAttribute("d", K.smooth(L.concat(Rr), true));
      core.setAttribute("d", K.smooth(C1.concat(C2), true));
      puffs.forEach((pf) => {
        const u = (pf.ph + t * 0.09) % 1, y = -h - u * PH * 0.95, x = sway(u, t) + pf.side * half(u, t) * 0.55;
        pf.e.setAttribute("cx", f(x)); pf.e.setAttribute("cy", f(y)); pf.e.setAttribute("r", f(w * 0.22 + w * 0.75 * u));
        pf.e.setAttribute("opacity", f(0.6 * (1 - u) * Math.min(1, u * 5)));
      });
      glowB.k = 0.5 + 0.08 * Math.sin(t * 3.1); glowB.update();
      lipG.k = 0.65 + 0.1 * Math.sin(t * 4.3 + 1); lipG.update();
    } };
    api.update(0);
    return api;
  };
  /* a giant tube worm, origin at its base. update(t) */
  RO.worm = (parent, o = {}) => {
    const h = o.h ?? 260, s = o.s ?? 1, ph = o.ph ?? 0, g = K.g(parent, { "data-layout-allow-orbit": "true", transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f4(s)})` });
    const tube = K.el("path", { fill: o.tube || "#e3d6c3" }, g), tsh = K.el("path", { fill: o.tubeSh || "#b3a189" }, g), plume = K.g(g);
    const pl = K.el("path", { d: K.blob(34, 0.35, ph, 9, 7 + Math.round(ph * 10), 0.9, 1.25), fill: "#ff3b4a" }, plume);
    K.el("path", { d: K.blob(20, 0.35, ph + 1, 8, 9 + Math.round(ph * 10), 0.9, 1.2), fill: "#c41f3a", transform: "translate(8,10)" }, plume);
    K.el("path", { d: K.blob(12, 0.3, ph + 2, 7, 11, 1, 1.2), fill: "#ff8a8a", transform: "translate(-10,-14)" }, plume);
    const api = { g, update: (t) => {
      const sw = Math.sin(t * 1.3 + ph * 5) * 18, tx = sw, ty = -h;
      tube.setAttribute("d", `M -14 0 Q ${f(sw * 0.4 - 12)} ${f(-h * 0.5)} ${f(tx - 10)} ${f(ty)} L ${f(tx + 10)} ${f(ty)} Q ${f(sw * 0.4 + 14)} ${f(-h * 0.5)} 14 0 Z`);
      tsh.setAttribute("d", `M 4 0 Q ${f(sw * 0.4 + 4)} ${f(-h * 0.5)} ${f(tx + 2)} ${f(ty)} L ${f(tx + 10)} ${f(ty)} Q ${f(sw * 0.4 + 14)} ${f(-h * 0.5)} 14 0 Z`);
      plume.setAttribute("transform", `translate(${f(tx)},${f(ty - 22)}) rotate(${f(sw * 0.5)}) scale(${f4(1 + 0.06 * Math.sin(t * 2.2 + ph * 3))})`);
    } };
    api.update(0);
    return api;
  };
  /* a pale vent crab, origin at its feet */
  RO.crab = (parent, x, y, s = 1, flip = 1) => {
    const g = K.g(parent, { transform: `translate(${f(x)},${f(y)}) scale(${f4(s * flip)},${f4(s)})` });
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) K.el("path", { d: `M ${sd * 20} -22 Q ${sd * (44 + i * 6)} ${-34 + i * 8} ${sd * (56 + i * 6)} 0`, fill: "none", stroke: "#d9d2c8", "stroke-width": 6, "stroke-linecap": "round" }, g);
    K.el("ellipse", { cx: 0, cy: -28, rx: 40, ry: 22, fill: "#f2ede4" }, g);
    K.el("ellipse", { cx: 6, cy: -22, rx: 28, ry: 12, fill: "#d9d2c8" }, g);
    K.el("circle", { cx: -46, cy: -46, r: 14, fill: "#f2ede4" }, g);
    K.el("circle", { cx: 46, cy: -46, r: 14, fill: "#f2ede4" }, g);
    return g;
  };
  /* rising bubbles in a column: update(t) */
  RO.bubbles = (parent, o = {}) => {
    const Rn = K.rng(o.seed ?? 61), g = K.g(parent), list = [];
    for (let i = 0; i < (o.n ?? 14); i++) {
      const r = 4 + Rn() * 10, b = K.g(g);
      K.el("circle", { r: f(r), fill: "#9fe8ff", opacity: 0.28 }, b);
      K.el("circle", { cx: f(-r * 0.35), cy: f(-r * 0.35), r: f(r * 0.3), fill: "#ffffff", opacity: 0.7 }, b);
      list.push({ b, ph: Rn(), dx: (Rn() - 0.5) * (o.spread ?? 70), v: 0.5 + Rn() * 0.5 });
    }
    const H = o.h ?? 900;
    return { g, update: (t) => list.forEach((q) => {
      const u = (q.ph + t * 0.22 * q.v) % 1;
      q.b.setAttribute("transform", `translate(${f((o.x || 0) + q.dx + Math.sin(t * 2 + q.ph * 9) * 10)},${f((o.y || 0) - u * H)})`);
      q.b.setAttribute("opacity", f(Math.min(1, u * 6) * (1 - u)));
    }) };
  };

  // ------------------------------------------------------------------ air
  /* a two-atom molecule (oxygen red, nitrogen blue); origin at its centre */
  RO.molecule = (parent, kind = "o2", s = 1) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), c = kind === "o2" ? ["#ff6f7d", "#d9485a", "#ffc2c8"] : ["#6f96ff", "#4a6fd6", "#c9d8ff"];
    const inner = K.g(g, { transform: `scale(${f4(s)})` });
    for (const x of [-17, 17]) {
      K.el("circle", { cx: x, cy: 0, r: 22, fill: c[0] }, inner);
      K.el("path", { d: `M ${x - 12} 14 A 22 22 0 0 0 ${x + 20} 6 A 26 26 0 0 1 ${x - 12} 14 Z`, fill: c[1] }, inner);
      K.el("circle", { cx: x - 7, cy: -8, r: 6, fill: c[2], opacity: 0.85 }, inner);
    }
    return g;
  };
  /* a six-armed snowflake; origin at its centre */
  RO.flake = (parent, r = 18, c = "#f4f7ff") => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" });
    for (let i = 0; i < 6; i++) {
      const a = i * 60;
      K.el("path", { d: `M 0 0 L 0 ${f(-r)} M 0 ${f(-r * 0.55)} L ${f(r * 0.28)} ${f(-r * 0.78)} M 0 ${f(-r * 0.55)} L ${f(-r * 0.28)} ${f(-r * 0.78)}`, stroke: c, "stroke-width": f(Math.max(2.5, r * 0.18)), "stroke-linecap": "round", fill: "none", transform: `rotate(${a})` }, g);
    }
    return g;
  };

  // ------------------------------------------------------------------ the inside of the Earth
  /* sector path between radii r0 < r1 and angles a0 < a1 (degrees, SVG: 0 = +x, 90 = down) */
  const sector = (r0, r1, a0, a1) => {
    const p = (r, a) => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = p(r1, a0), [x1, y1] = p(r1, a1), big = a1 - a0 > 180 ? 1 : 0;
    if (r0 <= 0) return `M 0 0 L ${f(x0)} ${f(y0)} A ${f(r1)} ${f(r1)} 0 ${big} 1 ${f(x1)} ${f(y1)} Z`;
    const [x2, y2] = p(r0, a1), [x3, y3] = p(r0, a0);
    return `M ${f(x3)} ${f(y3)} L ${f(x0)} ${f(y0)} A ${f(r1)} ${f(r1)} 0 ${big} 1 ${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)} A ${f(r0)} ${f(r0)} 0 ${big} 0 ${f(x3)} ${f(y3)} Z`;
  };
  RO.sector = sector;
  /* the frozen Earth with a wedge cut out (angles a0..a1) showing ice, crust, mantle, outer and inner core.
     set({open 0..1, heat 0..1, t}) */
  RO.cutaway = (parent, o = {}) => {
    const r = o.r ?? 360, p = o.p, id = RO.id(p || "cut"), g = K.g(parent), defs = K.el("defs", {}, g);
    const a0 = o.a0 ?? -95, a1 = o.a1 ?? -5;
    const globe = RO.planet(g, Object.assign({}, RO.EARTH, { r, p, base: "#dfe6fb", shade: "#a9b6e6", deep: "#7f8cc6", rim: "#ffffff", rimA: 0.5, land: { color: "#eef2ff", shade: "#cfd8f6", n: 5, size: 0.36 }, clouds: null, ice: null, seed: 5, glint: 0.2 }));
    globe.set({ lit: 0.55, frost: 1 });
    const wedge = K.g(g), inner = K.g(wedge);
    K.el("path", { d: sector(0, r + 1, a0, a1) }, K.el("clipPath", { id: id + "-w" }, defs));
    const mantle = RO.rgrad(defs, id + "-m", [[0, "#ffd36b"], [0.45, "#ff8a3d"], [1, "#c9362a"]]);
    K.el("path", { d: sector(0, r, a0, a1), fill: "#0d0b26" }, inner);
    K.el("path", { d: sector(r * 0.955, r, a0, a1), fill: "#f6f1fd" }, inner);
    K.el("path", { d: sector(r * 0.9, r * 0.955, a0, a1), fill: "#6a5478" }, inner);
    K.el("path", { d: sector(r * 0.55, r * 0.9, a0, a1), fill: mantle }, inner);
    const waves = K.g(inner, { "clip-path": `url(#${id}-w)` }), wl = [];
    for (let i = 0; i < 4; i++) wl.push(K.el("path", { fill: "none", stroke: "#ffe7a8", "stroke-width": 10, "stroke-linecap": "round" }, waves));
    K.el("path", { d: sector(r * 0.3, r * 0.55, a0, a1), fill: "#ffb93c" }, inner);
    const coreGlow = K.el("circle", { r: f(r * 0.55), fill: RO.glowFill(defs, id + "-cg", "#fff3b8", "#ffb43c"), "clip-path": `url(#${id}-w)` }, inner);
    K.el("path", { d: sector(0, r * 0.3, a0, a1), fill: "#fff3c9" }, inner);
    // the two cut faces get a flat shade each so the wedge reads as a solid slice
    K.el("path", { d: sector(r * 0.3, r, a0, a0 + 3.5), fill: "#000000", opacity: 0.16 }, inner);
    const api = { g, globe, set: (s = {}) => {
      const op = cl(s.open ?? 1), heat = cl(s.heat ?? 1), t = s.t || 0;
      wedge.setAttribute("opacity", f(Math.min(1, op * 3)));
      inner.setAttribute("transform", `translate(${f(Math.cos((a0 + a1) / 2 * Math.PI / 180) * r * 0.12 * (1 - op))},${f(Math.sin((a0 + a1) / 2 * Math.PI / 180) * r * 0.12 * (1 - op))}) scale(${f4(0.82 + 0.18 * RO.outQ(op))})`);
      wl.forEach((e, i) => {
        const u = ((t * 0.18 + i / 4) % 1), rr = r * (0.56 + 0.33 * u);
        const pa = (a) => `${f(rr * Math.cos(a * Math.PI / 180))} ${f(rr * Math.sin(a * Math.PI / 180))}`;
        e.setAttribute("d", `M ${pa(a0 + 6)} A ${f(rr)} ${f(rr)} 0 0 1 ${pa(a1 - 6)}`);
        e.setAttribute("opacity", f(0.65 * heat * Math.sin(Math.PI * u)));
      });
      coreGlow.setAttribute("opacity", f(0.55 + 0.45 * heat));
    } };
    api.set({ open: 0 });
    return api;
  };

  // ------------------------------------------------------------------ underground
  /* rock strata: wavy horizontal bands from y0 to y1 across x0..x1, colours from cold (top) to warm (deep) */
  RO.strata = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 71), x0 = o.x0 ?? -500, x1 = o.x1 ?? 1580, y0 = o.y0 ?? 400, y1 = o.y1 ?? 3200;
    const cols = o.colors || RG.C.rock, nB = cols.length, bh = (y1 - y0) / nB;
    for (let i = 0; i < nB; i++) {
      const top = y0 + i * bh, pts = [];
      for (let j = 0; j <= 14; j++) pts.push([x0 + (x1 - x0) * j / 14, top + (i ? (Rn() - 0.5) * bh * 0.35 : 0)]);
      K.el("path", { d: K.smooth(pts, false) + ` L ${f(x1)} ${f(y1 + 400)} L ${f(x0)} ${f(y1 + 400)} Z`, fill: cols[i] }, g);
      for (let k = 0; k < 10; k++) K.el("ellipse", { cx: f(x0 + Rn() * (x1 - x0)), cy: f(top + bh * (0.3 + Rn() * 0.6)), rx: f(6 + Rn() * 16), ry: f(4 + Rn() * 8), fill: RO.mix(cols[i], "#000000", 0.18), opacity: 0.7 }, g);
      // a few boulders per band: base, a shade on the side away from the light, a small lit cap
      for (let k = 0; k < (o.boulders ?? 3); k++) {
        const bx = x0 + Rn() * (x1 - x0), by = top + bh * (0.35 + Rn() * 0.5), br = 16 + Rn() * 26, sd = 200 + i * 10 + k;
        K.el("path", { d: K.blob(br, 0.25, Rn() * 6, 8, sd, 1.35, 0.9), fill: RO.mix(cols[i], "#000000", 0.22), transform: `translate(${f(bx)},${f(by)})` }, g);
        K.el("path", { d: K.blob(br * 0.62, 0.25, Rn() * 6, 8, sd + 50, 1.3, 0.75), fill: RO.mix(cols[i], "#ffffff", 0.12), transform: `translate(${f(bx - br * 0.25)},${f(by - br * 0.22)})` }, g);
      }
    }
    return g;
  };

  // ------------------------------------------------------------------ snow, heat, life
  /* a foreground snowbank: a lumpy top edge lit from the upper left and two deeper bands below it, all flat colour.
     o: x0, x1, y (base of the mounds), h (mound height), n (mounds), seed, c [lit, shade, deep], glints */
  RO.snowbank = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 81), x0 = o.x0 ?? -300, x1 = o.x1 ?? 1380, y = o.y ?? 1500, h = o.h ?? 120, sp = o.spacing ?? 420;
    const C = o.c || ["#f2f6ff", "#d3defa", "#b2c3ee"], id = RO.id("sb"), defs = K.el("defs", {}, g);
    // broad, uneven drifts: a peak somewhere inside each span, shallow dips between them
    const row = (yb, hh, s) => {
      let x = x0 - 260;
      const pts = [[x, yb]], peaks = [];
      while (x < x1 + 260) {
        const w = s * (0.7 + Rn() * 0.8), px = x + w * (0.3 + Rn() * 0.4), py = yb - hh * (0.5 + Rn() * 0.5);
        pts.push([px, py]); peaks.push([px, py, w]);
        x += w;
        pts.push([x, yb - hh * Rn() * 0.14]);
      }
      return { pts, peaks };
    };
    const close = (pts) => K.smooth(pts, false) + ` L ${f(x1 + 500)} ${f(y + 1800)} L ${f(x0 - 500)} ${f(y + 1800)} Z`;
    const back = row(y - h * 0.45, h * 0.85, sp * 0.8), front = row(y, h, sp);
    K.el("path", { d: close(back.pts), fill: C[1] }, g);
    const grad = RO.lgrad(defs, id + "-f", [[0, C[0]], [0.45, C[0]], [1, C[2]]], { gradientUnits: "userSpaceOnUse", x1: 0, y1: y - h, x2: 0, y2: y + (o.fade ?? 520) });
    K.el("path", { d: close(front.pts), fill: grad }, g);
    // a lit rim exactly along the top edge of the front drifts
    K.el("path", { d: K.smooth(front.pts, false), fill: "none", stroke: "#ffffff", "stroke-width": f(Math.max(4, h * 0.045)), opacity: 0.7 }, g);
    for (let i = 0; i < (o.glints ?? 8); i++) {
      const [px, py, w] = front.peaks[Math.floor(Rn() * front.peaks.length)];
      K.el("circle", { cx: f(px + (Rn() - 0.5) * w * 0.5), cy: f(py + 16 + Rn() * 26), r: f(2.5 + Rn() * 2.5), fill: "#ffffff", opacity: 0.85 }, g);
    }
    return g;
  };
  /* heat as short wavy arrows sliding along a track (any path: straight up, or up and back down under a lid).
     o: n (arrows on the track), L (arrow length), speed (track lengths per second), w, color, hi, amp (wiggle), ph.
     update(t, k): k scales opacity. */
  RO.flowArrow = (parent, d, o = {}) => {
    const g = K.g(parent), probe = K.el("path", { d, fill: "none", stroke: "none" }, g), TL = probe.getTotalLength();
    const n = o.n ?? 2, L = o.L ?? 120, w = o.w ?? 16, amp = o.amp ?? 7, c = o.color || "#ff9000", hi = o.hi || "#ffd36b";
    const list = [];
    for (let i = 0; i < n; i++) {
      const a = K.g(g);
      list.push({ a, body: K.el("path", { fill: "none", stroke: c, "stroke-width": f(w), "stroke-linecap": "round", "stroke-linejoin": "round" }, a),
        line: K.el("path", { fill: "none", stroke: hi, "stroke-width": f(w * 0.32), "stroke-linecap": "round", opacity: 0.9 }, a),
        head: K.el("path", { fill: c }, a), ph: i / n });
    }
    const pt = (s) => probe.getPointAtLength(cl(s, 0, TL));
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const u = ((q.ph + (o.ph || 0) + t * (o.speed ?? 0.25)) % 1 + 1) % 1, s1 = u * (TL + L) - L * 0.2, s0 = s1 - L;
      const pts = [];
      for (let j = 0; j <= 10; j++) {
        const s = s0 + (s1 - s0) * j / 10, p = pt(s), p2 = pt(s + 2), nx = -(p2.y - p.y), ny = p2.x - p.x, nl = Math.hypot(nx, ny) || 1;
        const wv = Math.sin(s * 0.09 - t * 6) * amp * (1 - j / 10);
        pts.push([p.x + nx / nl * wv, p.y + ny / nl * wv]);
      }
      const hp = pt(s1), hq = pt(s1 - 6), ang = Math.atan2(hp.y - hq.y, hp.x - hq.x), hs = w * 1.5;
      const poly = "M " + pts.slice(0, 10).map(([x, y]) => `${f(x)} ${f(y)}`).join(" L ");
      q.body.setAttribute("d", poly); q.line.setAttribute("d", poly);
      const tip = [hp.x + Math.cos(ang) * hs * 0.9, hp.y + Math.sin(ang) * hs * 0.9];
      const bl = [hp.x + Math.cos(ang + 2.3) * hs, hp.y + Math.sin(ang + 2.3) * hs], br = [hp.x + Math.cos(ang - 2.3) * hs, hp.y + Math.sin(ang - 2.3) * hs];
      q.head.setAttribute("d", `M ${f(tip[0])} ${f(tip[1])} L ${f(bl[0])} ${f(bl[1])} L ${f(br[0])} ${f(br[1])} Z`);
      const fade = Math.min(1, u * 8, (1 - u) * 6);
      q.a.setAttribute("opacity", f(cl(k) * fade));
    }) };
    api.update(0, 0);
    return api;
  };
  /* a hydrogen molecule: two small white-teal spheres joined; origin at its centre */
  RO.h2 = (parent, s = 1) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), inner = K.g(g, { transform: `scale(${f4(s)})` });
    for (const x of [-12, 12]) {
      K.el("circle", { cx: x, cy: 0, r: 15, fill: "#e8fffb" }, inner);
      K.el("path", { d: `M ${x - 9} 10 A 15 15 0 0 0 ${x + 14} 4 A 18 18 0 0 1 ${x - 9} 10 Z`, fill: "#9fe3da" }, inner);
    }
    return g;
  };
  /* The channel's character (kit-rig's RIG.person, the same rig as the earlier Shorts), set up for this film.
     RO.person(parent, p, o): o = { look, lookOver, x, y (feet on the ground), s, legs (default true) }.
     api.pose(t, q) sets an everyday pose from a few numbers and redraws:
       q.cold 0..1 (arms wrap round the body, shoulders up), q.shiver 0..1, q.look [lx, ly] pupils, q.turn, q.tilt,
       q.worry, q.brow, q.smile, q.open, q.awe 0..1 (looking up, brows up, mouth a little open), q.wave 0..1 (right hand up),
       q.hands / q.hp override the arms, q.feet the feet (rig units), q.rig sets any other rig field before the redraw.
       Breath puffs (q.puffs 0..1) rise from the mouth in the cold. */
  RO.person = (parent, p, o = {}) => {
    const g = K.g(parent), FEET = 856;   // rig units: head centre at 0, boot soles at 856 (legs on)
    const s = o.s ?? 0.3, P = RG.person(g, p, { look: o.look || "you", lookOver: o.lookOver, x: 0, y: 0, s, legs: o.legs !== false });
    const puffG = K.g(parent), puffs = [0, 1, 2].map(() => K.el("circle", { fill: "#eef4ff", opacity: 0 }, puffG));
    const api = { P, g, x: o.x ?? 0, y: o.y ?? 0, s, seed: o.seed ?? 1 };
    api.pose = (t, q = {}) => {
      const cold = q.cold || 0, awe = q.awe || 0, wave = q.wave || 0;
      const sh = (q.shiver || 0) * Math.sin(t * 58 + api.seed);
      const hx = api.x + sh * 1.6, hy = api.y - FEET * api.s;
      // arms: hanging at the sides (rig default) -> hands rubbed together in front of the chest when cold
      const rub = 10 * Math.sin(t * 14 + api.seed) * cold;
      const L0 = [-150, 400, 40], R0 = [150, 400, 40], LC = [-40 + rub, 300, 120], RC = [40 + rub, 300, 120];
      const mixP = (a, b, u) => a.map((v, k) => RO.lerp(v, b[k], u));
      let hands = [mixP(L0, LC, cold), mixP(R0, RC, cold)];
      if (wave > 0) hands[1] = mixP(hands[1], [178 + 18 * Math.sin(t * 9 + api.seed), -20, 60], wave);
      if (q.hands) hands = q.hands;
      Object.assign(P, {
        x: hx, y: hy, s: api.s,
        breath: RG.breath(t + api.seed, 3.2), shrug: 0.7 * cold + 0.1 * Math.abs(sh), lean: q.lean || 0,
        turn: q.turn || 0, tilt: (q.tilt || 0) + 3 * sh, nod: (q.nod || 0) - 0.25 * awe,
        lidT: Math.max(0.04 + 0.12 * cold, RG.blink(t, 3 + api.seed)), lidB: 0.06 + 0.12 * cold,
        lx: (q.look || [0, 0])[0], ly: (q.look || [0, 0])[1] - 0.55 * awe, pupil: 0.95,
        brow: (q.brow ?? 0.15) + 0.6 * awe, worry: (q.worry || 0) + 0.3 * cold, smile: q.smile ?? (0.12 - 0.4 * cold),
        open: (q.open || 0) + 0.25 * awe + 0.1 * cold, oh: 0.4 * awe, mouthW: 1 - 0.2 * cold,
        blush: 0.35 + 0.45 * cold, hands, hp: q.hp || [cold > 0.5 ? "flat" : "relax", wave > 0.5 ? "open" : cold > 0.5 ? "flat" : "relax"],
        hang: [null, null], feet: q.feet || [[-48, FEET - 34], [48, FEET - 34]],
      });
      if (q.rig) Object.assign(P, q.rig);   // any other rig field (hang, hw, flip, screenLight, armFront, ...)
      P.update();
      // breath in the cold: small puffs that drift up and out beside the face (never over it; head radius 100)
      const pk = q.puffs || 0;
      puffs.forEach((c, i) => {
        const u = (t * 0.55 + i / 3 + api.seed * 0.13) % 1;
        c.setAttribute("cx", f(hx + (135 + 70 * u) * api.s)); c.setAttribute("cy", f(hy + (40 - 110 * u) * api.s));
        c.setAttribute("r", f((12 + 26 * u) * api.s)); c.setAttribute("opacity", f(pk * 0.5 * Math.sin(Math.PI * u)));
      });
    };
    return api;
  };
  /* a small glowing microbe (the channel's bacterium with eyes), with a soft halo. o: L, r, p, seed, glow, pal, flagSide */
  RO.microbe = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), L = o.L ?? 120, r = o.r ?? 30;
    const glow = KO.glow(g, { x: 0, y: 0, r: L * 1.05, color: o.glow || "cyan", p: o.p, core: 0, k: 0.8 });
    const b = KP.bact(g, { L, r, seed: o.seed ?? 3, prefix: o.p, flagSide: o.flagSide ?? 1, lidColor: "#147d8a",
      pal: Object.assign({ wall: "#17909c", shade: "#22aeb2", body: "#4fe0cf", hi: "#d6fff6", dot: "#137582", flag: "#4fe0cf", rim: "#c8fff5" }, o.pal || {}) });
    return { g, glow, b };
  };
})();
