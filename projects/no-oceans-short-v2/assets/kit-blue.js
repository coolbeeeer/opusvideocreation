/* Blue-sun film kit: a sun that slides from gold to blue, boiling bubbles, a life bar,
   a superhero cape and a supernova flash. All seek-safe: every value comes from frame(t). */
(function () {
  const K = window.KIT, RG = window.RIG, RO = window.ROGUE, f = K.f;
  const D2R = Math.PI / 180;
  const BLUE = window.BLUE = {};

  /* A sun that crossfades from gold (u = 0) to electric blue (u = 1). set(u, s) */
  BLUE.sun = (parent, o = {}) => {
    const r = o.r ?? 200, g = K.g(parent);
    const gold = RO.sun(K.g(g), { r, p: (o.p || "bs") + "g", haloK: o.haloK ?? 6, c1: "#ffd08a", c2: "#ff7a4a", disc: "#fff2c2", ring: "#ffd23f" });
    const blue = RO.sun(K.g(g), { r, p: (o.p || "bs") + "b", haloK: o.haloK ?? 6, c1: "#8aa8ff", c2: "#2c44a0", disc: "#cfe0ff", ring: "#5f86ff" });
    const api = { g, set: (u, s = 1) => { gold.set(s, 1 - u); blue.set(s, u); } };
    api.set(0);
    return api;
  };

  /* Hard-edged light shafts fanning from (x, y): the same geometry as SN.rays but solid-filled, so each shaft
     edge reads as a line across the sky instead of a soft gradient. Kept faint (a ~0.2) so they stay light, not
     stripes; the edge is what breaks the flat sky for the eye and for the frame_stats gate. update(t, k) */
  BLUE.shafts = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 3), list = [];
    const n = o.n ?? 10, x = o.x ?? 540, y = o.y ?? -200, L = o.L ?? 2400;
    for (let i = 0; i < n; i++) list.push({ e: K.el("path", { fill: o.c || "#ffffff" }, g), a: (o.a0 ?? 90) + ((o.span ?? 160) * (i + Rn() * 0.5)) / n, w: (o.w ?? 3) + Rn() * 2, ph: Rn() * 6, sp: 0.5 + Rn() });
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const a = (q.a + 1.2 * t * (o.spin ?? 0.4)) * D2R, w = q.w * D2R;
      q.e.setAttribute("d", `M ${f(x)} ${f(y)} L ${f(x + Math.cos(a - w) * L)} ${f(y + Math.sin(a - w) * L)} L ${f(x + Math.cos(a + w) * L)} ${f(y + Math.sin(a + w) * L)} Z`);
      q.e.setAttribute("opacity", f(RO.cl(k) * (o.a ?? 0.2) * (0.7 + 0.3 * Math.sin(t * q.sp + q.ph))));
    }) };
    api.update(0, 0);
    return api;
  };

  /* Boiling bubbles rising from y1 to y0 between x0 and x1. update(t, k) */
  BLUE.boil = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 3), list = [];
    const n = o.n ?? 26, x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y0 = o.y0 ?? 1100, y1 = o.y1 ?? 1500;
    for (let i = 0; i < n; i++) list.push({ e: K.el("circle", { fill: "#ffffff", opacity: 0 }, g), x: x0 + Rn() * (x1 - x0), r: 4 + Rn() * 14, sp: 0.5 + Rn() * 0.9, ph: Rn() * 6 });
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const u = ((t * q.sp * 0.35 + q.ph) % 1 + 1) % 1;
      const y = y1 - u * (y1 - y0);
      q.e.setAttribute("cx", f(q.x + 14 * Math.sin(t * 2 + q.ph * 3)));
      q.e.setAttribute("cy", f(y));
      q.e.setAttribute("r", f(q.r * (0.6 + 0.8 * u)));
      q.e.setAttribute("opacity", f(RO.cl(k) * 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.15))));
    }) };
    api.update(0, 0);
    return api;
  };

  /* A horizontal life bar: track and fill, origin at the left end. set(u) drains it. */
  BLUE.lifeBar = (parent, o = {}) => {
    const w = o.w ?? 700, h = o.h ?? 34, g = K.g(parent);
    K.el("rect", { x: 0, y: 0, width: w, height: h, rx: h / 2, fill: "#1b1f4d", opacity: 0.85 }, g);
    const fill = K.el("rect", { x: 4, y: 4, width: w - 8, height: h - 8, rx: (h - 8) / 2, fill: o.c || "#6f96ff" }, g);
    const api = { g, set: (u) => { fill.setAttribute("width", f(Math.max(0, (w - 8) * RO.cl(u)))); fill.setAttribute("fill", RO.mix("#ff3a3a", o.c || "#6f96ff", RO.cl(u))); } };
    api.set(1);
    return api;
  };

  /* A superhero cape behind a person: shoulders at (x, y), flowing to the ground. set(sway) */
  BLUE.cape = (parent, x, y, s = 1, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(x)},${f(y)}) scale(${f(s)})` });
    // a flared cape: narrow at the neck, widening steadily to the hem, so it reads as cloth behind the shoulders
    // rather than a blob. Path spans about -310..+250 vertically at s=1, so scale about 0.64 for a 360 px
    // shoulder-to-ground span; put the origin about 190 px below the shoulders (verify visually).
    const cape = K.el("path", { d: "M -60 -290 Q 0 -310 60 -290 L 190 210 Q 0 250 -190 210 Z", fill: o.c || "#3651b0" }, g);
    K.el("path", { d: "M -60 -290 Q 0 -310 60 -290 L 190 210 Q 0 250 -190 210 Z", fill: "none", stroke: RO.mix(o.c || "#3651b0", "#000000", 0.25), "stroke-width": 6, opacity: 0.5 }, g);
    const api = { g, set: (sway) => cape.setAttribute("transform", `rotate(${f(sway * 3)}) skewX(${f(sway * 4)})`) };
    return api;
  };

  /* A supernova flash: a white disc that grows from the centre. set(u, opacity) */
  BLUE.flash = (parent, x, y, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" });
    const disc = K.el("circle", { cx: f(x), cy: f(y), r: 10, fill: "#ffffff", opacity: 0 }, g);
    const ring = K.el("circle", { cx: f(x), cy: f(y), r: 10, fill: "none", stroke: "#cfe0ff", "stroke-width": 14, opacity: 0 }, g);
    const api = { g, set: (u, a = 1) => {
      disc.setAttribute("r", f(10 + u * (o.R ?? 1600)));
      disc.setAttribute("opacity", f(a * (1 - u * 0.55)));
      ring.setAttribute("r", f(10 + u * (o.R ?? 1600) * 1.05));
      ring.setAttribute("opacity", f(a * 0.7 * (u > 0.05 ? 1 - u : 0)));
    } };
    return api;
  };
})();
