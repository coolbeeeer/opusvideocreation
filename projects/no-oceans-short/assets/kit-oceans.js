/* No-oceans film kit: plankton, bubbles, vapour, lungs, dunes, a whale skeleton, coral rubble,
   a fish skeleton, a rusted anchor, a rain gauge, shells and footprints. All seek-safe: every
   value comes from frame(t). The user's instruction for this film: background and foreground
   very detailed in every shot, so the kit gives dense texture pieces, not bare shapes. */
(function () {
  const K = window.KIT, RG = window.RIG, RO = window.ROGUE, f = K.f;
  const D2R = Math.PI / 180;
  const OC = window.OCEANS = {};

  /* Glowing plankton drifting in the water: small cells with a bright core and a soft halo.
     update(t, k): k fades the whole field in and out. */
  OC.plankton = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 3), list = [];
    const n = o.n ?? 26, x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y0 = o.y0 ?? 0, y1 = o.y1 ?? 1920;
    for (let i = 0; i < n; i++) {
      const cg = K.g(g), r = 6 + Rn() * 16;
      K.el("circle", { cx: 0, cy: 0, r: f(r * 2.2), fill: o.halo || "#7ff6ff", opacity: 0.18 }, cg);
      K.el("circle", { cx: 0, cy: 0, r: f(r), fill: o.c || "#b8fff2", opacity: 0.85 }, cg);
      K.el("circle", { cx: f(-r * 0.3), cy: f(-r * 0.3), r: f(r * 0.45), fill: "#ffffff", opacity: 0.9 }, cg);
      K.el("circle", { cx: f(r * 0.35), cy: f(r * 0.3), r: f(r * 0.25), fill: o.core || "#2a9d8f", opacity: 0.8 }, cg);
      list.push({ g: cg, x: x0 + Rn() * (x1 - x0), y: y0 + Rn() * (y1 - y0), r, sp: 0.2 + Rn() * 0.5, ph: Rn() * 6, amp: 10 + Rn() * 26 });
    }
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const x = q.x + Math.sin(t * q.sp + q.ph) * q.amp, y = q.y + Math.sin(t * q.sp * 0.7 + q.ph * 2) * q.amp * 0.6 - t * 4 * q.sp;
      const yy = ((y - y0) % (y1 - y0) + (y1 - y0)) % (y1 - y0) + y0;
      q.g.setAttribute("transform", `translate(${f(x)},${f(yy)}) scale(${f(0.9 + 0.15 * Math.sin(t * 1.4 + q.ph))})`);
      q.g.setAttribute("opacity", f(RO.cl(k) * (0.55 + 0.45 * Math.sin(t * 1.1 + q.ph * 2))));
    }) };
    api.update(0, 0);
    return api;
  };

  /* Rising bubbles: circles that grow as they climb. update(t, k) */
  OC.bubbles = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 5), list = [];
    const n = o.n ?? 22, x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y0 = o.y0 ?? 300, y1 = o.y1 ?? 1900;
    for (let i = 0; i < n; i++) list.push({ e: K.el("circle", { fill: "none", stroke: "#dff6ff", "stroke-width": 3, opacity: 0 }, g),
      h: K.el("circle", { fill: "#ffffff", opacity: 0 }, g),
      x: x0 + Rn() * (x1 - x0), r: 3 + Rn() * 11, sp: 0.25 + Rn() * 0.6, ph: Rn() * 6 });
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const u = ((t * q.sp * 0.3 + q.ph) % 1 + 1) % 1, y = y1 - u * (y1 - y0);
      q.e.setAttribute("cx", f(q.x + 12 * Math.sin(t * 1.5 + q.ph * 3))); q.e.setAttribute("cy", f(y));
      q.e.setAttribute("r", f(q.r * (0.6 + 0.7 * u))); q.e.setAttribute("opacity", f(RO.cl(k) * 0.7 * Math.sin(Math.PI * Math.min(1, u * 1.2))));
      q.h.setAttribute("cx", f(q.x + 12 * Math.sin(t * 1.5 + q.ph * 3) - q.r * 0.3)); q.h.setAttribute("cy", f(y - q.r * 0.3));
      q.h.setAttribute("r", f(q.r * 0.25)); q.h.setAttribute("opacity", f(RO.cl(k) * 0.6 * Math.sin(Math.PI * Math.min(1, u * 1.2))));
    }) };
    api.update(0, 0);
    return api;
  };

  /* Vapour wisps rising off the sea: soft ellipses that grow and fade. update(t, k) */
  OC.vapour = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 7), list = [];
    const n = o.n ?? 14, x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y = o.y ?? 1500;
    for (let i = 0; i < n; i++) list.push({ e: K.el("ellipse", { fill: o.c || "#cfe6ff", opacity: 0 }, g),
      x: x0 + Rn() * (x1 - x0), w: 40 + Rn() * 70, sp: 0.15 + Rn() * 0.3, ph: Rn() * 6 });
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const u = ((t * q.sp + q.ph) % 1 + 1) % 1;
      q.e.setAttribute("cx", f(q.x + 20 * Math.sin(t + q.ph))); q.e.setAttribute("cy", f(y - u * 420));
      q.e.setAttribute("rx", f(q.w * (0.6 + u))); q.e.setAttribute("ry", f(q.w * 0.35 * (0.6 + u)));
      q.e.setAttribute("opacity", f(RO.cl(k) * 0.4 * Math.sin(Math.PI * u)));
    }) };
    api.update(0, 0);
    return api;
  };

  /* A lungs diagram: trachea, two lungs, a fill that shows how much air they hold. set(u, col) */
  OC.lungs = (parent, o = {}) => {
    const s = o.s ?? 1, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(s)})` });
    K.el("path", { d: "M -18 -260 L -18 -160 Q -18 -130 -60 -120 M 18 -260 L 18 -160 Q 18 -130 60 -120", fill: "none", stroke: "#e8cfa4", "stroke-width": 26, "stroke-linecap": "round" }, g);
    K.el("rect", { x: -22, y: -300, width: 44, height: 60, rx: 10, fill: "#e8cfa4" }, g);
    const L = K.el("path", { d: "M -60 -120 Q -150 -90 -160 40 Q -150 150 -70 160 Q -30 120 -40 20 Q -44 -60 -60 -120 Z", fill: "#ff8a7a" }, g);
    const Rr = K.el("path", { d: "M 60 -120 Q 150 -90 160 40 Q 150 150 70 160 Q 30 120 40 20 Q 44 -60 60 -120 Z", fill: "#ff8a7a" }, g);
    const Ld = K.el("path", { d: "M -60 -120 Q -150 -90 -160 40 Q -150 150 -70 160 Q -30 120 -40 20 Q -44 -60 -60 -120 Z", fill: "#d94a3a", opacity: 0.45 }, g);
    const Rd = K.el("path", { d: "M 60 -120 Q 150 -90 160 40 Q 150 150 70 160 Q 30 120 40 20 Q 44 -60 60 -120 Z", fill: "#d94a3a", opacity: 0.45 }, g);
    const api = { g, set: (u, col) => {
      const k = RO.cl(u);
      L.setAttribute("fill", RO.mix("#8a3a30", col || "#ff8a7a", k));
      Rr.setAttribute("fill", RO.mix("#8a3a30", col || "#ff8a7a", k));
      Ld.setAttribute("opacity", f(0.15 + 0.3 * k)); Rd.setAttribute("opacity", f(0.15 + 0.3 * k));
      g.setAttribute("transform", `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(s * (0.94 + 0.06 * k))})`);
    } };
    api.set(1);
    return api;
  };

  /* Rolling dune ridges with pebble texture. Static; the camera gives the motion. */
  OC.dunes = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 11), x0 = o.x0 ?? -400, x1 = o.x1 ?? 1480;
    (o.rows || [[-40, "#e8c48a", 60], [40, "#d9a860", 80], [130, "#c48a44", 100]]).forEach(([dy, c, amp], ri) => {
      const pts = [];
      for (let i = 0; i <= 14; i++) pts.push([x0 + (x1 - x0) * i / 14, (o.y || 1500) + dy + (Rn() - 0.5) * amp]);
      K.el("path", { d: K.smooth(pts, false) + ` L ${f(x1)} ${f((o.y || 1500) + 1500)} L ${f(x0)} ${f((o.y || 1500) + 1500)} Z`, fill: c }, g);
      for (let i = 0; i < 24; i++) K.el("ellipse", { cx: f(x0 + Rn() * (x1 - x0)), cy: f((o.y || 1500) + dy + Rn() * 220), rx: f(4 + Rn() * 10), ry: f(2 + Rn() * 4), fill: RO.mix(c, "#7a4a26", 0.35), opacity: 0.6 }, g);
    });
    return g;
  };

  /* A whale skeleton half-buried in the sand: spine, ribs, skull. Origin at the spine centre. */
  OC.whaleSkeleton = (parent, o = {}) => {
    const s = o.s ?? 1, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(s)})` });
    const bone = o.c || "#efe6d0", sh = RO.mix(bone, "#8a7a5a", 0.35);
    K.el("path", { d: "M -260 0 Q -120 -34 0 -20 Q 140 -8 260 10", fill: "none", stroke: bone, "stroke-width": 22, "stroke-linecap": "round" }, g);
    for (let i = 0; i < 9; i++) { const x = -220 + i * 52; K.el("path", { d: `M ${f(x)} ${f(-14 - i * 1.5)} Q ${f(x - 26)} ${f(70 + i * 4)} ${f(x - 44)} ${f(120 + i * 6)}`, fill: "none", stroke: bone, "stroke-width": 12, "stroke-linecap": "round" }, g); }
    for (let i = 0; i < 9; i++) { const x = -220 + i * 52; K.el("circle", { cx: f(x), cy: f(-16 - i * 1.5), r: 13, fill: sh }, g); }
    K.el("path", { d: "M 260 10 Q 330 -30 380 -10 Q 400 10 380 34 Q 330 44 260 26 Z", fill: bone }, g);
    K.el("circle", { cx: 330, cy: 8, r: 10, fill: "#2a1a10" }, g);
    K.el("path", { d: "M -260 0 Q -310 -20 -340 6 Q -310 22 -260 14 Z", fill: bone }, g);
    return g;
  };

  /* Coral rubble: a few bleached coral chunks. */
  OC.coral = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 13);
    const cols = ["#f2e8d8", "#e8d8c0", "#d9c8a8"];
    for (let i = 0; i < (o.n ?? 7); i++) {
      const x = (o.x0 ?? 0) + Rn() * ((o.x1 ?? 1080) - (o.x0 ?? 0)), y = (o.y0 ?? 1700) + Rn() * ((o.y1 ?? 1900) - (o.y0 ?? 1700)), s = 0.5 + Rn() * 0.9;
      const cg = K.g(g, { transform: `translate(${f(x)},${f(y)}) scale(${f(s)}) rotate(${f(Rn() * 60 - 30)})` });
      for (let b = 0; b < 4; b++) K.el("path", { d: `M ${f(-30 + b * 20)} 0 Q ${f(-26 + b * 20)} ${f(-46 - Rn() * 30)} ${f(-8 + b * 20)} ${f(-58 - Rn() * 26)} Q ${f(6 + b * 20)} ${f(-30)} ${f(2 + b * 20)} 0 Z`, fill: cols[i % 3], opacity: 0.92 }, cg);
      K.el("ellipse", { cx: 0, cy: 4, rx: 44, ry: 10, fill: RO.mix(cols[i % 3], "#7a5a3c", 0.3) }, cg);
    }
    return g;
  };

  /* A small fish skeleton on the sand. */
  OC.fishSkeleton = (parent, o = {}) => {
    const s = o.s ?? 1, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(s)}) rotate(${f(o.rot || 0)})` });
    const bone = "#efe6d0";
    K.el("path", { d: "M -60 0 L 60 0", stroke: bone, "stroke-width": 8, "stroke-linecap": "round" }, g);
    for (let i = 0; i < 6; i++) { const x = -44 + i * 18; K.el("path", { d: `M ${f(x)} 0 L ${f(x - 10)} ${f(-26)} M ${f(x)} 0 L ${f(x - 10)} 26`, stroke: bone, "stroke-width": 5, "stroke-linecap": "round", fill: "none" }, g); }
    K.el("path", { d: "M 60 0 L 92 -22 L 92 22 Z", fill: bone }, g);
    K.el("circle", { cx: -58, cy: -6, r: 7, fill: bone }, g);
    K.el("circle", { cx: -60, cy: -8, r: 3, fill: "#2a1a10" }, g);
    return g;
  };

  /* A rusted anchor half-buried in sand. Origin at the top of the shank. */
  OC.anchor = (parent, o = {}) => {
    const s = o.s ?? 1, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(s)}) rotate(${f(o.rot || 0)})` });
    const rust = o.c || "#8a4a2a", dark = RO.mix(rust, "#3a1a10", 0.4);
    K.el("rect", { x: -10, y: 0, width: 20, height: 170, rx: 8, fill: rust }, g);
    K.el("circle", { cx: 0, cy: -22, r: 20, fill: "none", stroke: rust, "stroke-width": 12 }, g);
    K.el("rect", { x: -52, y: 34, width: 104, height: 16, rx: 8, fill: dark }, g);
    K.el("path", { d: "M -10 170 Q -90 190 -110 120 Q -60 150 -10 150 Z", fill: rust }, g);
    K.el("path", { d: "M 10 170 Q 90 190 110 120 Q 60 150 10 150 Z", fill: rust }, g);
    K.el("path", { d: "M -110 120 L -128 96 L -96 104 Z M 110 120 L 128 96 L 96 104 Z", fill: dark }, g);
    return g;
  };

  /* A rain gauge on a post, reading empty. set(u): 0 empty, 1 full. */
  OC.rainGauge = (parent, o = {}) => {
    const s = o.s ?? 1, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f(s)})` });
    K.el("rect", { x: -8, y: -40, width: 16, height: 240, fill: "#5a4030" }, g);
    K.el("rect", { x: -34, y: -260, width: 68, height: 230, rx: 10, fill: "#dff0ff", opacity: 0.85 }, g);
    K.el("rect", { x: -34, y: -260, width: 68, height: 230, rx: 10, fill: "none", stroke: "#3a5a7a", "stroke-width": 5 }, g);
    const water = K.el("rect", { x: -28, y: -40, width: 56, height: 0, fill: "#3a88d8" }, g);
    for (let i = 0; i < 5; i++) K.el("rect", { x: -34, y: f(-220 + i * 44), width: 18, height: 5, fill: "#3a5a7a" }, g);
    const api = { g, set: (u) => { const h = 214 * RO.cl(u); water.setAttribute("y", f(-40 - h)); water.setAttribute("height", f(h)); } };
    api.set(0);
    return api;
  };

  /* Scattered shells, a starfish and pebbles on sand. */
  OC.shells = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 17);
    const cols = ["#ffd9c0", "#ffb36b", "#f2e8d8", "#e8a8b8", "#c9d6f2"];
    for (let i = 0; i < (o.n ?? 12); i++) {
      const x = (o.x0 ?? 0) + Rn() * ((o.x1 ?? 1080) - (o.x0 ?? 0)), y = (o.y0 ?? 1600) + Rn() * ((o.y1 ?? 1900) - (o.y0 ?? 1700)), s = 0.6 + Rn() * 0.9;
      const sg = K.g(g, { transform: `translate(${f(x)},${f(y)}) scale(${f(s)}) rotate(${f(Rn() * 360)})` });
      if (Rn() < 0.3) { // starfish
        for (let a = 0; a < 5; a++) K.el("path", { d: `M 0 0 L ${f(26 * Math.cos(a * 1.2566))} ${f(26 * Math.sin(a * 1.2566))} L ${f(9 * Math.cos((a + 0.5) * 1.2566))} ${f(9 * Math.sin((a + 0.5) * 1.2566))} Z`, fill: "#ff9a6a" }, sg);
        K.el("circle", { cx: 0, cy: 0, r: 7, fill: "#ff7a4a" }, sg);
      } else { // shell fan
        K.el("path", { d: "M -24 10 Q -24 -26 0 -26 Q 24 -26 24 10 Q 0 20 -24 10 Z", fill: cols[i % cols.length] }, sg);
        for (let r = -1; r <= 1; r++) K.el("path", { d: `M ${f(r * 12)} -24 Q ${f(r * 10)} 0 ${f(r * 14)} 8`, fill: "none", stroke: RO.mix(cols[i % cols.length], "#8a5a3c", 0.4), "stroke-width": 3 }, sg);
      }
    }
    for (let i = 0; i < (o.pebbles ?? 20); i++) K.el("ellipse", { cx: f((o.x0 ?? 0) + Rn() * ((o.x1 ?? 1080) - (o.x0 ?? 0))), cy: f((o.y0 ?? 1600) + Rn() * ((o.y1 ?? 1900) - (o.y0 ?? 1700))), rx: f(4 + Rn() * 9), ry: f(3 + Rn() * 5), fill: ["#c9b8a0", "#a89078", "#e0d0b8"][i % 3], opacity: 0.8 }, g);
    return g;
  };

  /* Footprints in the sand: a trail of paired ovals. */
  OC.footprints = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 19);
    const n = o.n ?? 7, x0 = o.x0 ?? 200, y0 = o.y0 ?? 1700, dx = (o.dx ?? 60), dy = (o.dy ?? 26);
    for (let i = 0; i < n; i++) {
      const x = x0 + i * dx + (Rn() - 0.5) * 10, y = y0 + i * dy;
      K.el("ellipse", { cx: f(x + (i % 2 ? 16 : -16)), cy: f(y), rx: 12, ry: 22, fill: "#c9a878", opacity: 0.75, transform: `rotate(${f(i % 2 ? 8 : -8)} ${f(x + (i % 2 ? 16 : -16))} ${f(y)})` }, g);
    }
    return g;
  };

  /* A sea band with rolling foam lines: the foam edge is a pure function of t. update(t) */
  OC.sea = (parent, o = {}) => {
    const g = K.g(parent), y = o.y ?? 1400, Rn = K.rng(o.seed ?? 23);
    K.el("path", { d: `M -400 ${f(y)} L 1480 ${f(y)} L 1480 ${f(y + 520)} L -400 ${f(y + 520)} Z`, fill: o.c || "#2a7fc8" }, g);
    K.el("path", { d: `M -400 ${f(y)} L 1480 ${f(y)} L 1480 ${f(y + 240)} L -400 ${f(y + 240)} Z`, fill: o.c2 || "#3a94dc" }, g);
    const lines = [];
    for (let i = 0; i < (o.lines ?? 5); i++) lines.push({ e: K.el("path", { fill: "none", stroke: "#dff2ff", "stroke-width": f(5 + Rn() * 4), "stroke-linecap": "round", opacity: 0.55 }, g), yy: y + 60 + i * 90, ph: Rn() * 6, sp: 0.5 + Rn() * 0.7, amp: 14 + Rn() * 12 });
    const api = { g, update: (t) => lines.forEach((q) => {
      const pts = [];
      for (let x = -100; x <= 1180; x += 80) pts.push([x, q.yy + Math.sin(x * 0.012 + t * q.sp + q.ph) * q.amp]);
      q.e.setAttribute("d", "M " + pts.map(([a, b]) => `${f(a)} ${f(b)}`).join(" L "));
    }) };
    api.update(0);
    return api;
  };
})();
