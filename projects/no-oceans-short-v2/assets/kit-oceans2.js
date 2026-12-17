/* No-oceans v2 film kit: every helper is drawn fresh for this rebuild. Nothing is copied from
   kit-oceans.js (v1), the sun film or the blue-sun film: new shapes, new palettes, new poses.
   All seek-safe: every value comes from frame(t). The user's instruction for this film:
   background AND foreground very detailed in every shot, so the kit gives dense texture pieces. */
(function () {
  const K = window.KIT, RG = window.RIG, RO = window.ROGUE, f = K.f;
  const D2R = Math.PI / 180;
  const O2 = window.OCEANS2 = {};

  /* Swirling ocean currents: curved ribbons orbiting a centre, with a flowing dash.
     update(t, k): k fades the whole field in and out. */
  O2.currents = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 11), list = [];
    const n = o.n ?? 9, cx = o.cx ?? 0, cy = o.cy ?? 0, r0 = o.r0 ?? 120, r1 = o.r1 ?? 520;
    for (let i = 0; i < n; i++) {
      const r = r0 + (r1 - r0) * (i / (n - 1)), a0 = Rn() * 360, span = 120 + Rn() * 160;
      const p = K.el("path", {
        d: `M ${f(cx + r * Math.cos(a0 * D2R))} ${f(cy + r * Math.sin(a0 * D2R))} A ${f(r)} ${f(r)} 0 ${span > 180 ? 1 : 0} 1 ${f(cx + r * Math.cos((a0 + span) * D2R))} ${f(cy + r * Math.sin((a0 + span) * D2R))}`,
        fill: "none", stroke: o.c || "#bfe6ff", "stroke-width": f(5 + Rn() * 9), "stroke-linecap": "round",
        "stroke-dasharray": "26 34", opacity: 0.55,
      }, g);
      list.push({ p, sp: (0.5 + Rn() * 0.9) * (i % 2 ? 1 : -1), off: Rn() * 60 });
    }
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      q.p.setAttribute("stroke-dashoffset", f(-t * 34 * q.sp + q.off));
      q.p.setAttribute("opacity", f(RO.cl(k) * 0.55));
    }) };
    api.update(0, 0);
    return api;
  };

  /* Rising evaporation wisps: thin wavy ribbons that climb and fade. update(t, k) */
  O2.vapour2 = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 13), list = [];
    const n = o.n ?? 10, x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y0 = o.y0 ?? 1900, y1 = o.y1 ?? 300;
    for (let i = 0; i < n; i++) {
      const x = x0 + Rn() * (x1 - x0), w = 8 + Rn() * 14, h = 200 + Rn() * 260, ph = Rn() * 6, sp = 0.12 + Rn() * 0.2;
      const pts = [];
      for (let j = 0; j <= 8; j++) pts.push([x + Math.sin(j * 0.9 + ph) * w, y0 - (y0 - y1) * (j / 8) * 0.35 - h * (j / 8) * 0.65]);
      const p = K.el("path", { d: K.smooth(pts, false), fill: "none", stroke: o.c || "#dff3ff", "stroke-width": f(4 + Rn() * 3), "stroke-linecap": "round", opacity: 0 }, g);
      list.push({ p, ph, sp, h });
    }
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const u = ((t * q.sp + q.ph) % 1 + 1) % 1;
      q.p.setAttribute("opacity", f(RO.cl(k) * 0.32 * Math.sin(Math.PI * u)));
      q.p.setAttribute("transform", `translate(0,${f(-u * 120)})`);
    }) };
    api.update(0, 0);
    return api;
  };

  /* Cracked dry ground: a web of dark polygonal cracks over a sand patch. Static art, k fades it in. */
  O2.cracks2 = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 17);
    const x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y0 = o.y0 ?? 1400, y1 = o.y1 ?? 1920, n = o.n ?? 26;
    const pts = [];
    for (let i = 0; i < n; i++) pts.push([x0 + Rn() * (x1 - x0), y0 + Rn() * (y1 - y0)]);
    pts.forEach(([x, y]) => {
      const arms = 2 + Math.floor(Rn() * 2);
      for (let a = 0; a < arms; a++) {
        const ang = Rn() * Math.PI * 2, L = 26 + Rn() * 70;
        K.el("path", {
          d: `M ${f(x)} ${f(y)} Q ${f(x + Math.cos(ang) * L * 0.5 + (Rn() - 0.5) * 30)} ${f(y + Math.sin(ang) * L * 0.5 + (Rn() - 0.5) * 30)} ${f(x + Math.cos(ang) * L)} ${f(y + Math.sin(ang) * L)}`,
          fill: "none", stroke: o.c || "#7a4a28", "stroke-width": f(3 + Rn() * 4), "stroke-linecap": "round", opacity: o.a ?? 0.75,
        }, g);
      }
    });
    // pale salt patches between the cracks
    for (let i = 0; i < (o.patches ?? 8); i++) {
      K.el("ellipse", { cx: f(x0 + Rn() * (x1 - x0)), cy: f(y0 + Rn() * (y1 - y0)), rx: f(30 + Rn() * 70), ry: f(10 + Rn() * 22), fill: o.patch || "#f2e3c2", opacity: 0.5 }, g);
    }
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Sand ripple arcs: rows of curved lines that read as wind-blown sand. Static art. */
  O2.ripples = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 19);
    const rows = o.rows ?? 9, x0 = o.x0 ?? -40, x1 = o.x1 ?? 1120, y0 = o.y0 ?? 1500, y1 = o.y1 ?? 1920;
    for (let r = 0; r < rows; r++) {
      const y = y0 + ((y1 - y0) * r) / (rows - 1), n = 4 + Math.floor(Rn() * 4);
      for (let i = 0; i < n; i++) {
        const x = x0 + ((x1 - x0) * i) / n + (Rn() - 0.5) * 60, w = 90 + Rn() * 130;
        K.el("path", { d: `M ${f(x)} ${f(y)} Q ${f(x + w / 2)} ${f(y - 14 - Rn() * 10)} ${f(x + w)} ${f(y)}`, fill: "none", stroke: o.c || "#c98f4e", "stroke-width": f(3 + Rn() * 2), opacity: 0.55 }, g);
      }
    }
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Heat shimmer: tall wavy vertical lines that wobble. update(t, k) */
  O2.shimmer = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 23), list = [];
    const n = o.n ?? 12, x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y0 = o.y0 ?? 900, y1 = o.y1 ?? 1700;
    for (let i = 0; i < n; i++) {
      const x = x0 + Rn() * (x1 - x0), ph = Rn() * 6, sp = 1.2 + Rn() * 1.6;
      const p = K.el("path", { d: "", fill: "none", stroke: o.c || "#fff3d0", "stroke-width": f(4 + Rn() * 4), "stroke-linecap": "round", opacity: 0 }, g);
      list.push({ p, x, ph, sp, y0, y1 });
    }
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const pts = [];
      for (let j = 0; j <= 6; j++) pts.push([q.x + Math.sin(t * q.sp + q.ph + j * 1.1) * 16, q.y0 + ((q.y1 - q.y0) * j) / 6]);
      q.p.setAttribute("d", K.smooth(pts, false));
      q.p.setAttribute("opacity", f(RO.cl(k) * 0.35));
    }) };
    api.update(0, 0);
    return api;
  };

  /* New plankton field: star diatoms, chain cells and glowing dots, teal/green/gold.
     update(t, k): k fades the field in and out. */
  O2.plankton2 = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 29), list = [];
    const n = o.n ?? 30, x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y0 = o.y0 ?? 0, y1 = o.y1 ?? 1920;
    for (let i = 0; i < n; i++) {
      const kind = i % 3, cg = K.g(g), r = 7 + Rn() * 15, c = ["#8ffce8", "#c8f79a", "#ffd97a"][kind];
      K.el("circle", { cx: 0, cy: 0, r: f(r * 2.4), fill: c, opacity: 0.16 }, cg);
      if (kind === 0) {
        // star diatom: 8-point star with a bright nucleus
        K.el("polygon", { points: K.star(0, 0, 8, r, r * 0.42, Rn() * 3), fill: c, opacity: 0.9 }, cg);
        K.el("circle", { cx: 0, cy: 0, r: f(r * 0.3), fill: "#ffffff", opacity: 0.95 }, cg);
      } else if (kind === 1) {
        // chain of three cells
        [-1, 0, 1].forEach((k) => K.el("ellipse", { cx: f(k * r * 0.9), cy: 0, rx: f(r * 0.62), ry: f(r * 0.85), fill: c, opacity: 0.85 }, cg));
        K.el("circle", { cx: 0, cy: 0, r: f(r * 0.28), fill: "#1e6b4a", opacity: 0.9 }, cg);
      } else {
        // round cell with speckles
        K.el("circle", { cx: 0, cy: 0, r: f(r), fill: c, opacity: 0.85 }, cg);
        K.el("circle", { cx: f(-r * 0.3), cy: f(-r * 0.3), r: f(r * 0.32), fill: "#ffffff", opacity: 0.8 }, cg);
        K.el("circle", { cx: f(r * 0.35), cy: f(r * 0.3), r: f(r * 0.22), fill: "#b8860b", opacity: 0.8 }, cg);
      }
      list.push({ g: cg, x: x0 + Rn() * (x1 - x0), y: y0 + Rn() * (y1 - y0), r, sp: 0.15 + Rn() * 0.45, ph: Rn() * 6, amp: 12 + Rn() * 30, rot: (Rn() - 0.5) * 0.6 });
    }
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const x = q.x + Math.sin(t * q.sp + q.ph) * q.amp, y = q.y + Math.sin(t * q.sp * 0.6 + q.ph * 2) * q.amp * 0.5 - t * 3 * q.sp;
      const yy = ((y - y0) % (y1 - y0) + (y1 - y0)) % (y1 - y0) + y0;
      q.g.setAttribute("transform", `translate(${f(x)},${f(yy)}) rotate(${f(q.rot * t * 8)}) scale(${f(0.9 + 0.14 * Math.sin(t * 1.2 + q.ph))})`);
      q.g.setAttribute("opacity", f(RO.cl(k) * (0.6 + 0.4 * Math.sin(t * 1.3 + q.ph * 2))));
    }) };
    api.update(0, 0);
    return api;
  };

  /* Rising bubbles with a helical wobble and a bright speck. update(t, k) */
  O2.bubbles2 = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 31), list = [];
    const n = o.n ?? 24, x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y0 = o.y0 ?? 300, y1 = o.y1 ?? 1900;
    for (let i = 0; i < n; i++) list.push({
      e: K.el("circle", { fill: "none", stroke: "#d8f4ff", "stroke-width": 3.5, opacity: 0 }, g),
      h: K.el("circle", { fill: "#ffffff", opacity: 0 }, g),
      x: x0 + Rn() * (x1 - x0), r: 4 + Rn() * 13, sp: 0.22 + Rn() * 0.55, ph: Rn() * 6,
    });
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const u = ((t * q.sp * 0.32 + q.ph) % 1 + 1) % 1, y = y1 - u * (y1 - y0), wx = q.x + 18 * Math.sin(t * 2 + q.ph * 4);
      q.e.setAttribute("cx", f(wx)); q.e.setAttribute("cy", f(y));
      q.e.setAttribute("r", f(q.r * (0.55 + 0.8 * u))); q.e.setAttribute("opacity", f(RO.cl(k) * 0.75 * Math.sin(Math.PI * Math.min(1, u * 1.15))));
      q.h.setAttribute("cx", f(wx - q.r * 0.3)); q.h.setAttribute("cy", f(y - q.r * 0.35));
      q.h.setAttribute("r", f(q.r * 0.28)); q.h.setAttribute("opacity", f(RO.cl(k) * 0.65 * Math.sin(Math.PI * Math.min(1, u * 1.15))));
    }) };
    api.update(0, 0);
    return api;
  };

  /* Magnified diatom in a round lens: a big star diatom with nucleus, cilia spikes and
     bubbles inside the lens. update(t, k, flare): flare 0..1 brightens the cell. */
  O2.diatom = (parent, o = {}) => {
    const g = K.g(parent), cx = o.x ?? 540, cy = o.y ?? 900, r = o.r ?? 210;
    const id = `dt${o.p || "a"}`;
    const defs = K.el("defs", {}, g);
    K.el("radialGradient", { id: id + "g", cx: "0.42", cy: "0.38", r: "0.75" }, defs);
    const grad = defs.firstChild;
    [["0", "#123a4a"], ["0.55", "#0e2f3e"], ["1", "#081e2a"]].forEach(([of, c]) => K.el("stop", { offset: of, "stop-color": c }, grad));
    const halo = K.el("circle", { cx: f(cx), cy: f(cy), r: f(r * 1.22), fill: "#7ff6ff", opacity: 0.14 }, g);
    const lens = K.el("circle", { cx: f(cx), cy: f(cy), r: f(r), fill: `url(#${id}g)`, stroke: "#9ffcef", "stroke-width": 7 }, g);
    const cell = K.g(g, { transform: `translate(${f(cx)},${f(cy)})` });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      K.el("path", { d: `M ${f(Math.cos(a) * r * 0.52)} ${f(Math.sin(a) * r * 0.52)} L ${f(Math.cos(a) * r * 0.78)} ${f(Math.sin(a) * r * 0.78)}`, stroke: "#8ffce8", "stroke-width": 5, "stroke-linecap": "round", opacity: 0.8 }, cell);
    }
    K.el("polygon", { points: K.star(0, 0, 10, r * 0.55, r * 0.24, 0.3), fill: "#4fe0c0", opacity: 0.95 }, cell);
    K.el("polygon", { points: K.star(0, 0, 10, r * 0.34, r * 0.16, 0.9), fill: "#a8ffe9", opacity: 0.9 }, cell);
    const nuc = K.el("circle", { cx: 0, cy: 0, r: f(r * 0.17), fill: "#fff6c8", opacity: 0.95 }, cell);
    const nucDot = K.el("circle", { cx: f(-r * 0.05), cy: f(-r * 0.05), r: f(r * 0.07), fill: "#ff9a3d", opacity: 0.9 }, cell);
    const bubs = [0, 1, 2].map((i) => K.el("circle", { fill: "none", stroke: "#dff6ff", "stroke-width": 3, opacity: 0 }, g));
    const api = {
      g, update: (t, k = 1, flare = 0) => {
        g.setAttribute("opacity", f(RO.cl(k)));
        halo.setAttribute("opacity", f(0.14 + 0.5 * RO.cl(flare)));
        halo.setAttribute("r", f(r * (1.22 + 0.12 * RO.cl(flare))));
        cell.setAttribute("transform", `translate(${f(cx)},${f(cy)}) rotate(${f(t * 6)}) scale(${f(1 + 0.1 * RO.cl(flare))})`);
        nuc.setAttribute("r", f(r * (0.17 + 0.05 * Math.sin(t * 2.4))));
        nucDot.setAttribute("opacity", f(0.9 * (0.6 + 0.4 * Math.sin(t * 3.1))));
        bubs.forEach((b, i) => {
          const u = ((t * 0.25 + i / 3) % 1 + 1) % 1, bx = cx + (i - 1) * r * 0.45 + 14 * Math.sin(t * 2 + i * 2), by = cy + r * 0.75 - u * r * 1.3;
          b.setAttribute("cx", f(bx)); b.setAttribute("cy", f(by)); b.setAttribute("r", f(8 + u * 16));
          b.setAttribute("opacity", f(RO.cl(k) * 0.8 * Math.sin(Math.PI * u)));
        });
      },
    };
    api.update(0, 0, 0);
    return api;
  };

  /* Lungs diagram: trachea, two lobes with alveoli dots, a fill level that thins.
     update(t, k, fill): fill 0..1 of the lobes lit. */
  O2.lungs2 = (parent, o = {}) => {
    const g = K.g(parent), x = o.x ?? 0, y = o.y ?? 0, s = o.s ?? 1;
    const W = (v) => v * s;
    K.el("path", { d: `M ${f(x)} ${f(y - 150 * s)} L ${f(x)} ${f(y - 60 * s)}`, stroke: "#e8d9c8", "stroke-width": f(26 * s), "stroke-linecap": "round" }, g);
    const lobe = (sx) => {
      const d = K.smooth([[x + sx * 18 * s, y - 60 * s], [x + sx * 95 * s, y - 30 * s], [x + sx * 118 * s, y + 60 * s], [x + sx * 96 * s, y + 150 * s], [x + sx * 40 * s, y + 158 * s], [x + sx * 12 * s, y + 90 * s]], true);
      return K.el("path", { d, fill: "#e2543e", opacity: 0.92 }, g);
    };
    const lL = lobe(-1), lR = lobe(1);
    const shade = K.el("path", { d: K.smooth([[x - 18 * s, y - 60 * s], [x - 95 * s, y - 30 * s], [x - 118 * s, y + 60 * s], [x - 96 * s, y + 150 * s], [x - 40 * s, y + 158 * s], [x - 12 * s, y + 90 * s]], true), fill: "#b23a2c", opacity: 0.5 }, g);
    const Rn = K.rng(o.seed ?? 37), dots = [];
    for (let i = 0; i < 26; i++) {
      const sx = i % 2 ? 1 : -1;
      dots.push(K.el("circle", { cx: f(x + sx * (25 + Rn() * 75) * s), cy: f(y + (-30 + Rn() * 160) * s), r: f((4 + Rn() * 6) * s), fill: "#ffd9a8", opacity: 0.8 }, g));
    }
    const thin = K.el("path", { d: K.smooth([[x - 18 * s, y - 60 * s], [x - 95 * s, y - 30 * s], [x - 118 * s, y + 60 * s], [x - 96 * s, y + 150 * s], [x - 40 * s, y + 158 * s], [x - 12 * s, y + 90 * s]], true), fill: "#5a4a6a", opacity: 0 }, g);
    const thin2 = thin.cloneNode(); g.appendChild(thin2);
    thin2.setAttribute("transform", `translate(${f(0)},0) scale(-1,1) translate(${f(-2 * x)},0)`);
    const api = {
      g, update: (t, k = 1, fill = 1) => {
        g.setAttribute("opacity", f(RO.cl(k)));
        const th = RO.cl(1 - fill);
        thin.setAttribute("opacity", f(th * 0.85)); thin2.setAttribute("opacity", f(th * 0.85));
        lL.setAttribute("opacity", f(0.92 * (0.45 + 0.55 * fill))); lR.setAttribute("opacity", f(0.92 * (0.45 + 0.55 * fill)));
        const br = 1 + 0.03 * Math.sin(t * 2.2);
        lL.setAttribute("transform", `translate(${f(x)},${f(y)}) scale(${f(br)}) translate(${f(-x)},${f(-y)})`);
        lR.setAttribute("transform", `translate(${f(x)},${f(y)}) scale(${f(br)}) translate(${f(-x)},${f(-y)})`);
        dots.forEach((d, i) => d.setAttribute("opacity", f(0.8 * fill * (0.6 + 0.4 * Math.sin(t * 2 + i)))));
      },
    };
    api.update(0, 0, 1);
    return api;
  };

  /* Thermometer, new design: tall rounded tube on a wooden post, red mercury climbing,
     degree ticks and a bulb. update(t, k, level): level 0..1 mercury height. */
  O2.thermo2 = (parent, o = {}) => {
    const g = K.g(parent), x = o.x ?? 830, y = o.y ?? 900, h = o.h ?? 620, w = o.w ?? 92;
    K.el("rect", { x: f(x - w * 0.9), y: f(y - h / 2 - 90), width: f(w * 1.8), height: f(h + 210), rx: 26, fill: "#6b4a2f", opacity: 0.95 }, g);
    K.el("rect", { x: f(x - w * 0.9), y: f(y - h / 2 - 90), width: f(w * 0.45), height: f(h + 210), rx: 13, fill: "#8a6238", opacity: 0.8 }, g);
    const tube = K.el("rect", { x: f(x - w / 2), y: f(y - h / 2), width: f(w), height: f(h), rx: f(w / 2), fill: "#fdf6e3", stroke: "#d8c9a8", "stroke-width": 5 }, g);
    const bulb = K.el("circle", { cx: f(x), cy: f(y + h / 2 + 58), r: f(w * 0.72), fill: "#e23b2e" }, g);
    const merc = K.el("rect", { x: f(x - w * 0.32), y: f(y + h / 2), width: f(w * 0.64), height: 10, rx: f(w * 0.32), fill: "#e23b2e" }, g);
    const mercTop = K.el("circle", { cx: f(x), cy: f(y + h / 2), r: f(w * 0.32), fill: "#ff6a4d" }, g);
    for (let i = 0; i <= 8; i++) {
      const ty = y - h / 2 + (h * i) / 8;
      K.el("path", { d: `M ${f(x + w / 2 + 8)} ${f(ty)} L ${f(x + w / 2 + (i % 2 ? 26 : 40))} ${f(ty)}`, stroke: "#5a4a3a", "stroke-width": 5, "stroke-linecap": "round" }, g);
    }
    const api = {
      g, update: (t, k = 1, level = 0) => {
        g.setAttribute("opacity", f(RO.cl(k)));
        const lv = RO.cl(level), mh = 10 + (h - 20) * lv, top = y + h / 2 - mh;
        merc.setAttribute("y", f(top)); merc.setAttribute("height", f(mh));
        mercTop.setAttribute("cy", f(top));
        bulb.setAttribute("r", f(w * (0.72 + 0.05 * Math.sin(t * 3))));
      },
    };
    api.update(0, 0, 0);
    return api;
  };

  /* Whale skeleton, new arched pose: the spine dips low in the middle and rises at the head
     and tail, ribs splay out as curved arcs of uneven length, a long skull with an open jaw
     and tooth bumps sits on the left, tail vertebrae trail right. A soft shadow grounds it.
     Static art. */
  O2.whale2 = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), x = o.x ?? 540, y = o.y ?? 1650, s = o.s ?? 1;
    const bone = o.c || "#f2e9d0", shade = "#c9b48a";
    // soft shadow on the sand under the skeleton
    K.el("ellipse", { cx: f(x), cy: f(y + 150 * s), rx: f(380 * s), ry: f(42 * s), fill: "#8a6a42", opacity: 0.35 }, g);
    // spine: a deep arch, low in the middle, rising at the head and higher at the tail
    const spine = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      spine.push([x - 330 * s + 660 * s * u, y + (-60 + 90 * Math.sin(Math.PI * u) - 50 * u * u) * s]);
    }
    K.el("path", { d: K.smooth(spine, false), fill: "none", stroke: shade, "stroke-width": f(34 * s), "stroke-linecap": "round", opacity: 0.6, transform: `translate(0,${f(6 * s)})` }, g);
    K.el("path", { d: K.smooth(spine, false), fill: "none", stroke: bone, "stroke-width": f(26 * s), "stroke-linecap": "round" }, g);
    // spine knobs
    spine.filter((_, i) => i % 2 === 0).forEach(([vx, vy]) => K.el("circle", { cx: f(vx), cy: f(vy), r: f(13 * s), fill: bone }, g));
    // ribs: curved arcs splaying down and out at angles, uneven lengths
    const Rn = K.rng(o.seed ?? 41);
    spine.slice(2, 10).forEach(([vx, vy], i) => {
      const dir = i % 2 ? 1 : -1, len = (120 + Rn() * 70) * s, sw = (34 + i * 9) * dir;
      K.el("path", { d: `M ${f(vx)} ${f(vy)} Q ${f(vx + sw * 0.7)} ${f(vy + len * 0.55)} ${f(vx + sw)} ${f(vy + len)}`, fill: "none", stroke: bone, "stroke-width": f(13 * s), "stroke-linecap": "round" }, g);
    });
    // skull: a long cranium with an open lower jaw and tooth bumps, joined to the head end
    const skull = K.g(g, { transform: `translate(${f(x - 330 * s)},${f(y - 60 * s)}) rotate(-10)` });
    K.el("path", { d: `M 0 0 Q ${f(-60 * s)} ${f(-52 * s)} ${f(-150 * s)} ${f(-38 * s)} Q ${f(-170 * s)} ${f(-6 * s)} ${f(-120 * s)} ${f(18 * s)} Q ${f(-50 * s)} ${f(30 * s)} 0 ${f(26 * s)} Z`, fill: bone }, skull);
    K.el("path", { d: `M ${f(-10 * s)} ${f(46 * s)} Q ${f(-70 * s)} ${f(88 * s)} ${f(-150 * s)} ${f(70 * s)} Q ${f(-160 * s)} ${f(52 * s)} ${f(-120 * s)} ${f(44 * s)} Q ${f(-60 * s)} ${f(52 * s)} ${f(-10 * s)} ${f(46 * s)} Z`, fill: shade }, skull);
    for (let i = 0; i < 5; i++) K.el("circle", { cx: f((-30 - i * 24) * s), cy: f(8 * s), r: f(5 * s), fill: "#fdf6e3" }, skull);
    K.el("circle", { cx: f(-46 * s), cy: f(-22 * s), r: f(13 * s), fill: "#8a6f4d" }, skull);
    // tail vertebrae: shrinking discs rising from the tail end to the right
    for (let i = 0; i < 4; i++) K.el("ellipse", { cx: f(x + 330 * s + i * 46 * s), cy: f(y + (-110 - i * 32) * s), rx: f((20 - i * 4) * s), ry: f((15 - i * 3) * s), fill: bone, opacity: 0.95 - i * 0.12 }, g);
    // scattered vertebrae discs in the sand
    for (let i = 0; i < 5; i++) K.el("ellipse", { cx: f(x - 260 * s + Rn() * 520 * s), cy: f(y + 150 * s + Rn() * 60 * s), rx: f((16 + Rn() * 12) * s), ry: f((10 + Rn() * 8) * s), fill: bone, opacity: 0.85, transform: `rotate(${f(Rn() * 40 - 20)} ${f(x)} ${f(y)})` }, g);
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Rusted anchor, flukes up, ring at the top, half-buried. Static art. */
  O2.anchor2 = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), x = o.x ?? 200, y = o.y ?? 1700, s = o.s ?? 1;
    const rust = "#8a4a26", rustD = "#6e3517", rustL = "#a86432";
    K.el("circle", { cx: f(x), cy: f(y - 150 * s), r: f(26 * s), fill: "none", stroke: rust, "stroke-width": f(14 * s) }, g);
    K.el("path", { d: `M ${f(x)} ${f(y - 128 * s)} L ${f(x)} ${f(y + 60 * s)}`, stroke: rust, "stroke-width": f(20 * s), "stroke-linecap": "round" }, g);
    K.el("path", { d: `M ${f(x - 90 * s)} ${f(y - 96 * s)} L ${f(x + 90 * s)} ${f(y - 96 * s)}`, stroke: rust, "stroke-width": f(16 * s), "stroke-linecap": "round" }, g);
    K.el("path", { d: `M ${f(x - 110 * s)} ${f(y + 60 * s)} Q ${f(x - 120 * s)} ${f(y + 130 * s)} ${f(x - 40 * s)} ${f(y + 118 * s)} L ${f(x)} ${f(y + 78 * s)} L ${f(x + 40 * s)} ${f(y + 118 * s)} Q ${f(x + 120 * s)} ${f(y + 130 * s)} ${f(x + 110 * s)} ${f(y + 60 * s)}`, fill: "none", stroke: rust, "stroke-width": f(18 * s), "stroke-linecap": "round" }, g);
    K.el("path", { d: `M ${f(x - 118 * s)} ${f(y + 52 * s)} L ${f(x - 150 * s)} ${f(y + 96 * s)} L ${f(x - 96 * s)} ${f(y + 110 * s)} Z`, fill: rustD }, g);
    K.el("path", { d: `M ${f(x + 118 * s)} ${f(y + 52 * s)} L ${f(x + 150 * s)} ${f(y + 96 * s)} L ${f(x + 96 * s)} ${f(y + 110 * s)} Z`, fill: rustD }, g);
    K.el("path", { d: `M ${f(x - 10 * s)} ${f(y - 120 * s)} L ${f(x + 10 * s)} ${f(y + 40 * s)}`, stroke: rustL, "stroke-width": 5, opacity: 0.7 }, g);
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Coral rubble: broken branching chunks and a dead brain-coral dome. Static art. */
  O2.coral2 = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 43);
    const n = o.n ?? 7, x0 = o.x0 ?? 60, x1 = o.x1 ?? 1020, y = o.y ?? 1780;
    for (let i = 0; i < n; i++) {
      const cx = x0 + ((x1 - x0) * i) / (n - 1) + (Rn() - 0.5) * 60, s = 0.5 + Rn() * 0.8, c = ["#d8b49a", "#c9a184", "#e3c8ae"][i % 3];
      const cg = K.g(g, { transform: `translate(${f(cx)},${f(y)}) scale(${f(s)})` });
      if (i % 2 === 0) {
        // branching chunk
        for (let b = 0; b < 5; b++) {
          const a = -Math.PI / 2 + (b - 2) * 0.45;
          K.el("path", { d: `M 0 0 L ${f(Math.cos(a) * 46)} ${f(Math.sin(a) * 46)}`, stroke: c, "stroke-width": 13, "stroke-linecap": "round" }, cg);
          K.el("circle", { cx: f(Math.cos(a) * 52), cy: f(Math.sin(a) * 52), r: 9, fill: c }, cg);
        }
      } else {
        // brain-coral dome with grooves
        K.el("path", { d: K.smooth([[-52, 0], [-40, -38], [0, -52], [40, -38], [52, 0]], true), fill: c }, cg);
        for (let b = 0; b < 4; b++) K.el("path", { d: `M ${f(-30 + b * 20)} ${f(-6)} Q ${f(-30 + b * 20 + 8)} ${f(-30)} ${f(-24 + b * 20)} ${f(-46)}`, fill: "none", stroke: "#a87f60", "stroke-width": 3, opacity: 0.7 }, cg);
      }
    }
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Dune ridges with wind-combed crests, layered far to near. Static art. */
  O2.dunes2 = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 47);
    const rows = o.rows ?? [[1500, "#e8c489", 0.9], [1620, "#dfb273", 1], [1760, "#c99a58", 1.1]];
    rows.forEach(([y, c, amp], ri) => {
      const pts = [];
      for (let i = 0; i <= 10; i++) pts.push([-200 + (i / 10) * 1500, y + Math.sin(i * 1.7 + ri * 2.1) * 46 * amp]);
      K.el("path", { d: K.smooth(pts, false) + ` L 1500 2400 L -200 2400 Z`, fill: c }, g);
      for (let i = 0; i < 7; i++) {
        const x = -100 + Rn() * 1300, w = 60 + Rn() * 120;
        K.el("path", { d: `M ${f(x)} ${f(y + 26 + Rn() * 40)} Q ${f(x + w / 2)} ${f(y + 12 + Rn() * 30)} ${f(x + w)} ${f(y + 26 + Rn() * 40)}`, fill: "none", stroke: "#b3854a", "stroke-width": 3, opacity: 0.5 }, g);
      }
    });
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Rain gauge, new design: glass tube on a wooden post with red measurement lines,
     bone dry. update(t, k, level): level 0..1 water in the tube. */
  O2.gauge2 = (parent, o = {}) => {
    const g = K.g(parent), x = o.x ?? 850, y = o.y ?? 1750, s = o.s ?? 1;
    K.el("rect", { x: f(x - 16 * s), y: f(y - 330 * s), width: f(32 * s), height: f(330 * s), fill: "#7a5230" }, g);
    K.el("rect", { x: f(x - 16 * s), y: f(y - 330 * s), width: f(10 * s), height: f(330 * s), fill: "#9a6c40" }, g);
    K.el("rect", { x: f(x - 52 * s), y: f(y - 330 * s - 26 * s), width: f(104 * s), height: f(30 * s), rx: 8, fill: "#8a5c34" }, g);
    const tube = K.el("rect", { x: f(x - 42 * s), y: f(y - 300 * s), width: f(84 * s), height: f(300 * s), rx: f(20 * s), fill: "#eaf6ff", opacity: 0.85, stroke: "#9db8cc", "stroke-width": 4 }, g);
    const water = K.el("rect", { x: f(x - 36 * s), y: f(y - 6 * s), width: f(72 * s), height: 4, rx: 4, fill: "#3a94dc" }, g);
    for (let i = 0; i <= 5; i++) {
      const ty = y - 300 * s + (300 * s * i) / 5;
      K.el("path", { d: `M ${f(x + 42 * s)} ${f(ty)} L ${f(x + 42 * s + (i % 2 ? 18 : 30) * s)} ${f(ty)}`, stroke: "#c23b2e", "stroke-width": 4, "stroke-linecap": "round" }, g);
    }
    K.el("path", { d: `M ${f(x - 42 * s)} ${f(y - 300 * s)} Q ${f(x)} ${f(y - 340 * s)} ${f(x + 42 * s)} ${f(y - 300 * s)}`, fill: "none", stroke: "#9db8cc", "stroke-width": 4 }, g);
    const api = {
      g, update: (t, k = 1, level = 0) => {
        g.setAttribute("opacity", f(RO.cl(k)));
        const lv = RO.cl(level), hh = 4 + 288 * s * lv;
        water.setAttribute("y", f(y - 6 * s - hh)); water.setAttribute("height", f(hh));
      },
    };
    api.update(0, 0, 0);
    return api;
  };

  /* Beached boats: a tilted trawler and a small rowboat sitting on sand. Static art. */
  O2.beachedBoat = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), x = o.x ?? 300, y = o.y ?? 1700, s = o.s ?? 1;
    const kind = o.kind || "trawler";
    if (kind === "trawler") {
      const hull = K.g(g, { transform: `translate(${f(x)},${f(y)}) rotate(${f(o.tilt ?? -7)}) scale(${f(s)})` });
      K.el("path", { d: K.smooth([[-190, -40], [-150, 60], [150, 60], [190, -40], [120, -70], [-120, -70]], true), fill: o.hull || "#3d6b8e" }, hull);
      K.el("path", { d: "M -190 -40 L -150 60 L 150 60 L 190 -40 L 170 -20 L -170 -20 Z", fill: "#2c4f6b" }, hull);
      K.el("path", { d: "M -120 -70 L 120 -70 L 100 -140 L -100 -140 Z", fill: "#e8e0cc" }, hull);
      K.el("rect", { x: -60, y: -190, width: 120, height: 54, fill: "#c96a3a" }, hull);
      K.el("path", { d: "M 0 -190 L 0 -260", stroke: "#5a4a3a", "stroke-width": 7 }, hull);
      K.el("path", { d: "M 0 -260 L 44 -238 L 0 -224 Z", fill: "#e2543e" }, hull);
      for (let i = -2; i <= 2; i++) K.el("circle", { cx: f(i * 62), cy: 12, r: 11, fill: "#f2e9d0" }, hull);
      K.el("ellipse", { cx: 0, cy: 78, rx: 200, ry: 16, fill: "#8a6a42", opacity: 0.5 }, hull);
    } else {
      const hull = K.g(g, { transform: `translate(${f(x)},${f(y)}) rotate(${f(o.tilt ?? 5)}) scale(${f(s)})` });
      K.el("path", { d: K.smooth([[-120, -20], [-90, 44], [90, 44], [120, -20], [80, -34], [-80, -34]], true), fill: o.hull || "#b5763a" }, hull);
      K.el("path", { d: "M -120 -20 L -90 44 L 90 44 L 120 -20 L 100 -6 L -100 -6 Z", fill: "#8a5527" }, hull);
      K.el("rect", { x: -70, y: -8, width: 140, height: 10, fill: "#6e421e" }, hull);
      K.el("path", { d: "M -150 -30 L -40 10 M 150 -30 L 40 10", stroke: "#7a5230", "stroke-width": 8, "stroke-linecap": "round" }, hull);
      K.el("ellipse", { cx: 0, cy: 56, rx: 130, ry: 10, fill: "#8a6a42", opacity: 0.5 }, hull);
    }
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Closed fish market: a stucco building with an awning, crates, and a sign centred on
     the building face, well clear of the frame edges. Static art. */
  O2.market2 = (parent, o = {}) => {
    const g = K.g(parent), x = o.x ?? 540, y = o.y ?? 1560, s = o.s ?? 1;
    K.el("rect", { x: f(x - 300 * s), y: f(y - 300 * s), width: f(600 * s), height: f(300 * s), fill: "#e8d9b8" }, g);
    K.el("rect", { x: f(x - 300 * s), y: f(y - 300 * s), width: f(600 * s), height: f(26 * s), fill: "#c9a86a" }, g);
    // awning stripes
    for (let i = 0; i < 8; i++) K.el("path", { d: `M ${f(x - 300 * s + i * 75 * s)} ${f(y - 190 * s)} L ${f(x - 300 * s + (i + 1) * 75 * s)} ${f(y - 190 * s)} L ${f(x - 300 * s + (i + 1) * 75 * s - 12 * s)} ${f(y - 130 * s)} L ${f(x - 300 * s + i * 75 * s - 12 * s)} ${f(y - 130 * s)} Z`, fill: i % 2 ? "#e2543e" : "#fdf3dd" }, g);
    // sign board, centred on the building, text via SVG text element
    const board = K.el("rect", { x: f(x - 250 * s), y: f(y - 286 * s), width: f(500 * s), height: f(84 * s), rx: 10, fill: "#2e4a68", stroke: "#f2e9d0", "stroke-width": 4 }, g);
    const t1 = K.el("text", { x: f(x), y: f(y - 246 * s), "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": f(44 * s), fill: "#fdf3dd" }, g);
    t1.textContent = "FISH MARKET";
    const t2 = K.el("text", { x: f(x), y: f(y - 208 * s), "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": f(30 * s), fill: "#ffb347" }, g);
    t2.textContent = "CLOSED";
    // shuttered door and window
    K.el("rect", { x: f(x - 70 * s), y: f(y - 120 * s), width: f(140 * s), height: f(120 * s), fill: "#7a6a55" }, g);
    for (let i = 0; i < 5; i++) K.el("path", { d: `M ${f(x - 70 * s)} ${f(y - 120 * s + i * 26 * s)} L ${f(x + 70 * s)} ${f(y - 120 * s + i * 26 * s)}`, stroke: "#5d4f40", "stroke-width": 4 }, g);
    K.el("rect", { x: f(x - 260 * s), y: f(y - 110 * s), width: f(110 * s), height: f(80 * s), fill: "#4a6a8a", stroke: "#c9a86a", "stroke-width": 5 }, g);
    K.el("path", { d: `M ${f(x - 260 * s)} ${f(y - 70 * s)} L ${f(x - 150 * s)} ${f(y - 70 * s)} M ${f(x - 205 * s)} ${f(y - 110 * s)} L ${f(x - 205 * s)} ${f(y - 30 * s)}`, stroke: "#c9a86a", "stroke-width": 4 }, g);
    // crates and a fallen sign in front
    [[-240, 40], [-180, 90], [210, 60]].forEach(([dx, dy], i) => {
      const cg = K.g(g, { transform: `translate(${f(x + dx * s)},${f(y + dy * s)}) rotate(${f((i - 1) * 8)})` });
      K.el("rect", { x: -34 * s, y: -30 * s, width: 68 * s, height: 60 * s, fill: "#a8763e", stroke: "#7a5230", "stroke-width": 3 }, cg);
      K.el("path", { d: `M ${f(-34 * s)} ${f(-10 * s)} L ${f(34 * s)} ${f(-10 * s)} M ${f(-34 * s)} ${f(10 * s)} L ${f(34 * s)} ${f(10 * s)}`, stroke: "#7a5230", "stroke-width": 3 }, cg);
    });
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Tide pools: shallow reflective pools with pebbles and a tiny crab. Static art. */
  O2.tidepool = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 53);
    const n = o.n ?? 3, x0 = o.x0 ?? 80, x1 = o.x1 ?? 1000, y0 = o.y0 ?? 1600, y1 = o.y1 ?? 1880;
    for (let i = 0; i < n; i++) {
      const cx = x0 + ((x1 - x0) * (i + 0.5)) / n + (Rn() - 0.5) * 80, cy = y0 + Rn() * (y1 - y0), rx = 90 + Rn() * 80, ry = 26 + Rn() * 18;
      K.el("ellipse", { cx: f(cx), cy: f(cy), rx: f(rx), ry: f(ry), fill: "#2a6a8a", opacity: 0.9 }, g);
      K.el("ellipse", { cx: f(cx - rx * 0.25), cy: f(cy - ry * 0.3), rx: f(rx * 0.5), ry: f(ry * 0.45), fill: "#7fc4e8", opacity: 0.5 }, g);
      K.el("ellipse", { cx: f(cx + rx * 0.3), cy: f(cy + ry * 0.25), rx: f(rx * 0.3), ry: f(ry * 0.3), fill: "#ff9a6a", opacity: 0.35 }, g);
      for (let p = 0; p < 4; p++) K.el("circle", { cx: f(cx + (Rn() - 0.5) * rx * 1.4), cy: f(cy + (Rn() - 0.5) * ry), r: f(4 + Rn() * 6), fill: ["#8a6a42", "#6a5a4a", "#b09a7a"][p % 3] }, g);
    }
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Driftwood log with bleached branches. Static art. */
  O2.driftwood = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), x = o.x ?? 200, y = o.y ?? 1800, s = o.s ?? 1, rot = o.rot ?? -6;
    const lg = K.g(g, { transform: `translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s)})` });
    K.el("path", { d: K.smooth([[-190, 0], [-80, -26], [60, -18], [190, 6], [120, 26], [-60, 30], [-190, 0]], true), fill: "#b09a7a" }, lg);
    K.el("path", { d: "M -190 0 L 190 6", stroke: "#8a6a42", "stroke-width": 4, opacity: 0.6 }, lg);
    K.el("path", { d: "M -120 -22 L -150 -90 L -110 -70 M 40 -20 L 90 -96 L 110 -60 M 130 -4 L 180 -70", fill: "none", stroke: "#b09a7a", "stroke-width": 12, "stroke-linecap": "round" }, lg);
    K.el("path", { d: "M -150 -90 L -170 -110 M 90 -96 L 70 -120", fill: "none", stroke: "#b09a7a", "stroke-width": 8, "stroke-linecap": "round" }, lg);
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Kapok rainforest tree: buttress roots, tall trunk, broad canopy of leaf clusters,
     hanging vines. Static art, canopy sways via update. */
  O2.kapok = (parent, o = {}) => {
    const g = K.g(parent), x = o.x ?? 300, y = o.y ?? 1500, s = o.s ?? 1;
    const Rn = K.rng(o.seed ?? 59);
    // buttress roots
    for (let i = -2; i <= 2; i++) {
      K.el("path", { d: `M ${f(x + i * 26 * s)} ${f(y)} Q ${f(x + i * 70 * s)} ${f(y - 40 * s)} ${f(x + i * 120 * s)} ${f(y + 26 * s)} L ${f(x + i * 120 * s)} ${f(y + 60 * s)} L ${f(x + i * 26 * s)} ${f(y + 60 * s)} Z`, fill: "#6e4a2a", opacity: 0.9 }, g);
    }
    K.el("path", { d: `M ${f(x - 34 * s)} ${f(y)} L ${f(x - 22 * s)} ${f(y - 620 * s)} L ${f(x + 22 * s)} ${f(y - 620 * s)} L ${f(x + 34 * s)} ${f(y)} Z`, fill: "#7a5230" }, g);
    K.el("path", { d: `M ${f(x - 34 * s)} ${f(y)} L ${f(x - 22 * s)} ${f(y - 620 * s)}`, stroke: "#5d3a20", "stroke-width": 6, opacity: 0.6 }, g);
    // branches
    for (let i = -2; i <= 2; i++) {
      const bx = x + i * 90 * s, by = y - 620 * s - Math.abs(i) * 30 * s;
      K.el("path", { d: `M ${f(x + i * 14 * s)} ${f(y - 600 * s)} Q ${f(bx)} ${f(by + 60 * s)} ${f(bx + i * 40 * s)} ${f(by)}`, fill: "none", stroke: "#7a5230", "stroke-width": f(14 * s), "stroke-linecap": "round" }, g);
    }
    // canopy: clusters in 4 greens
    const greens = ["#2e7d46", "#3a9a55", "#1e5c34", "#57b06a"];
    const canopy = K.g(g);
    for (let i = 0; i < 22; i++) {
      const a = Rn() * Math.PI * 2, rr = Rn() * 210 * s;
      const cx = x + Math.cos(a) * rr * 1.5, cy = y - 700 * s + Math.sin(a) * rr * 0.55 - 40 * s;
      K.el("circle", { cx: f(cx), cy: f(cy), r: f((34 + Rn() * 46) * s), fill: greens[i % 4], opacity: 0.92 }, canopy);
    }
    K.el("circle", { cx: f(x - 120 * s), cy: f(y - 780 * s), r: f(40 * s), fill: "#7cc489", opacity: 0.8 }, canopy);
    K.el("circle", { cx: f(x + 140 * s), cy: f(y - 760 * s), r: f(34 * s), fill: "#7cc489", opacity: 0.8 }, canopy);
    // hanging vines
    const vines = [];
    for (let i = 0; i < 5; i++) {
      const vx = x - 220 * s + i * 110 * s, vl = 120 + Rn() * 160;
      vines.push(K.el("path", { d: `M ${f(vx)} ${f(y - 640 * s)} Q ${f(vx + 20 * s)} ${f(y - 640 * s + vl * 0.5)} ${f(vx)} ${f(y - 640 * s + vl)}`, fill: "none", stroke: "#3a7d46", "stroke-width": 6, "stroke-linecap": "round" }, g));
    }
    const api = {
      g, update: (t, k = 1, dim = 0) => {
        g.setAttribute("opacity", f(RO.cl(k)));
        canopy.setAttribute("transform", `translate(${f(Math.sin(t * 0.7) * 6)},0)`);
        const d = RO.cl(dim);
        g.setAttribute("filter", "");
        canopy.setAttribute("opacity", f(1 - 0.45 * d));
      },
    };
    api.update(0, 0, 0);
    return api;
  };

  /* Forest floor: ferns, mushrooms, fallen leaves. Static art. */
  O2.ferns = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 61);
    const x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y = o.y ?? 1850, n = o.n ?? 12;
    for (let i = 0; i < n; i++) {
      const fx = x0 + ((x1 - x0) * i) / (n - 1) + (Rn() - 0.5) * 60, s = 0.6 + Rn() * 0.9;
      const fg = K.g(g, { transform: `translate(${f(fx)},${f(y)}) scale(${f(s)})` });
      for (let b = -2; b <= 2; b++) {
        K.el("path", { d: `M 0 0 Q ${f(b * 22)} ${f(-50)} ${f(b * 34)} ${f(-96 - Math.abs(b) * -8)}`, fill: "none", stroke: ["#2e7d46", "#3a9a55", "#57b06a"][((i + b) % 3 + 3) % 3], "stroke-width": 7, "stroke-linecap": "round" }, fg);
      }
    }
    for (let i = 0; i < 5; i++) {
      const mx = x0 + Rn() * (x1 - x0), ms = 0.7 + Rn() * 0.7;
      const mg = K.g(g, { transform: `translate(${f(mx)},${f(y - 10)}) scale(${f(ms)})` });
      K.el("path", { d: "M -4 0 L -4 -34 L 4 -34 L 4 0 Z", fill: "#e8dcc2" }, mg);
      K.el("path", { d: "M -26 0 Q 0 -44 26 0 Q 0 10 -26 0 Z", fill: "#e2543e" }, mg);
      K.el("circle", { cx: -10, cy: -14, r: 4, fill: "#fff" }, mg);
      K.el("circle", { cx: 8, cy: -22, r: 3, fill: "#fff" }, mg);
    }
    for (let i = 0; i < 14; i++) K.el("ellipse", { cx: f(x0 + Rn() * (x1 - x0)), cy: f(y - 6 + Rn() * 30), rx: f(14 + Rn() * 22), ry: f(5 + Rn() * 7), fill: ["#c98f4e", "#a8763e", "#7a9a55"][i % 3], opacity: 0.8 }, g);
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Shells, starfish and pebbles scattered on sand. Static art. */
  O2.shells2 = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 67);
    const n = o.n ?? 12, x0 = o.x0 ?? 60, x1 = o.x1 ?? 1020, y0 = o.y0 ?? 1620, y1 = o.y1 ?? 1900;
    for (let i = 0; i < n; i++) {
      const x = x0 + Rn() * (x1 - x0), y = y0 + Rn() * (y1 - y0), s = 0.6 + Rn() * 0.9, rot = Rn() * 360;
      const sg = K.g(g, { transform: `translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s)})` });
      const kind = i % 3;
      if (kind === 0) {
        K.el("path", { d: K.smooth([[0, -26], [22, -8], [16, 20], [-16, 20], [-22, -8]], true), fill: ["#f2d7c9", "#e8b8a0", "#f6e3d3"][i % 3], stroke: "#c98f6a", "stroke-width": 2.5 }, sg);
        for (let r = -2; r <= 2; r++) K.el("path", { d: `M ${f(r * 7)} ${f(-22)} L ${f(r * 9)} ${f(16)}`, stroke: "#c98f6a", "stroke-width": 2, opacity: 0.6 }, sg);
      } else if (kind === 1) {
        K.el("polygon", { points: K.star(0, 0, 5, 26, 11, 0.4), fill: "#e8825a", stroke: "#c95a34", "stroke-width": 2 }, sg);
        K.el("circle", { cx: 0, cy: 0, r: 5, fill: "#f6b89a" }, sg);
      } else {
        K.el("ellipse", { cx: 0, cy: 0, rx: 20, ry: 14, fill: ["#b09a7a", "#8a7a62", "#c9b49a"][i % 3] }, sg);
        K.el("ellipse", { cx: -5, cy: -4, rx: 8, ry: 5, fill: "#d8c9ae", opacity: 0.8 }, sg);
      }
    }
    return { g, update: (t, k = 1) => g.setAttribute("opacity", f(RO.cl(k))) };
  };

  /* Dry-land disc for the peel shot: sand-brown globe face with dark patches and cracks,
     clipped to a circle. update(t, reveal): reveal 0..1 wipes the dry land in from the left limb. */
  O2.peelDisc = (parent, o = {}) => {
    const g = K.g(parent), r = o.r ?? 400, id = `pd${o.p || "a"}`;
    const defs = K.el("defs", {}, g);
    K.el("circle", { r: f(r) }, K.el("clipPath", { id: id + "c" }, defs));
    const clip = K.g(g, { "clip-path": `url(#${id}c)` });
    const base = K.el("circle", { r: f(r + 2), fill: "#d9b078" }, clip);
    const Rn = K.rng(o.seed ?? 71);
    const patches = [];
    const cols = ["#c99a58", "#b3854a", "#e3c489", "#a8763e", "#8a6a42"];
    for (let i = 0; i < 44; i++) {
      const a = Rn() * Math.PI * 2, rr = Math.sqrt(Rn()) * r * 0.92;
      patches.push(K.el("ellipse", { cx: f(Math.cos(a) * rr), cy: f(Math.sin(a) * rr), rx: f(18 + Rn() * 52), ry: f(12 + Rn() * 34), fill: cols[i % 5], opacity: 0.7, transform: `rotate(${f(Rn() * 180)} ${f(Math.cos(a) * rr)} ${f(Math.sin(a) * rr)})` }, clip));
    }
    for (let i = 0; i < 18; i++) {
      const a = Rn() * Math.PI * 2, rr = Math.sqrt(Rn()) * r * 0.85, x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      K.el("path", { d: `M ${f(x)} ${f(y)} l ${f(20 + Rn() * 40)} ${f((Rn() - 0.5) * 30)} l ${f(14 + Rn() * 26)} ${f((Rn() - 0.5) * 34)}`, fill: "none", stroke: "#7a4a28", "stroke-width": 3, opacity: 0.65 }, clip);
    }
    for (let i = 0; i < 60; i++) {
      const a = Rn() * Math.PI * 2, rr = Math.sqrt(Rn()) * r * 0.95;
      K.el("circle", { cx: f(Math.cos(a) * rr), cy: f(Math.sin(a) * rr), r: f(2 + Rn() * 4), fill: cols[i % 5], opacity: 0.6 }, clip);
    }
    // bright leading edge that rides the wipe front (positioned by the scene via update)
    const wipe = K.el("rect", { x: f(-r - 40), y: f(-r - 40), width: 90, height: f(2 * r + 80), fill: "#fff3d0", opacity: 0 }, clip);
    const api = {
      g, update: (t, k = 1, reveal = 0) => {
        g.setAttribute("opacity", f(RO.cl(k)));
        // no sliding: the scene reveals this disc with a wipe clip, so the dry land
        // grows across the globe instead of sliding in as a second disc.
        const rv = RO.cl(reveal);
        wipe.setAttribute("x", f(-r + rv * 2 * r - 45));
        wipe.setAttribute("opacity", f(rv > 0 && rv < 1 ? 0.5 : 0));
      },
    };
    api.update(0, 0, 0);
    return api;
  };

  /* Blue water ribbons spiralling away from a globe: the oceans leaving. update(t, k, u):
     u 0..1 drives the ribbons outward and fading. */
  O2.streamRibbon = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 73), list = [];
    const n = o.n ?? 7, cx = o.cx ?? 0, cy = o.cy ?? 0, r = o.r ?? 420;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 + Rn() * 0.6, dir = i % 2 ? 1 : -1;
      const p = K.el("path", { d: "", fill: "none", stroke: ["#3a94dc", "#6fc4f2", "#2a7fc8"][i % 3], "stroke-width": f(14 + Rn() * 14), "stroke-linecap": "round", opacity: 0 }, g);
      list.push({ p, a0, dir, len: 0.9 + Rn() * 0.7, ph: Rn() * 6 });
    }
    const api = {
      g, update: (t, k = 1, u = 0) => {
        const uu = RO.cl(u);
        list.forEach((q) => {
          const a1 = q.a0 + q.dir * (0.4 + uu * 2.2), rr = r * (1 + uu * 0.9);
          const pts = [];
          for (let j = 0; j <= 8; j++) {
            const a = q.a0 + (a1 - q.a0) * (j / 8), rad = r + (rr - r) * (j / 8) + Math.sin(j * 1.3 + q.ph) * 22;
            pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.92]);
          }
          q.p.setAttribute("d", K.smooth(pts, false));
          q.p.setAttribute("opacity", f(RO.cl(k) * 0.85 * Math.sin(Math.PI * Math.min(1, uu * 1.4 + 0.08))));
          q.p.setAttribute("stroke-dasharray", "30 22");
          q.p.setAttribute("stroke-dashoffset", f(-t * 60 * q.dir));
        });
      },
    };
    api.update(0, 0, 0);
    return api;
  };
})();
