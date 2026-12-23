/* kit-dizzy.js: the cast of "Why Do You Get Dizzy When You Stand Up Too Fast?" (projects/dizzy-short).
   Load after kit.js, kit-plus.js, kit-ocean.js, kit-human.js and kit-heart.js. Seek-safe: every part is built once
   and redrawn from plain numbers; randomness comes from K.rng; nothing reads the clock.

   DZ.ease, DZ.track(keys)   eases (lin, io, in, out, io3, back, soft, hold) and keyed values (numbers, arrays,
                             objects) with per-key eases -> f(t); DZ.mixV, DZ.lerp, DZ.backOut, DZ.wob (a decaying wobble)
   DZ.poly(pts)              a polyline with its length and at(u), for dashes and moving dots without DOM measuring
   DZ.blink(R, DUR, o)       the branded transition: eyelids close over the frame and open on the next scene
   DZ.tunnel(stage, o)       tunnel vision: the edges go dark and grey, spots twinkle; set(k, t, spots)
   DZ.orbitStars(parent, o)  cartoon dizzy stars circling a head; set(t, a, speed)
   DZ.gauge(parent, o)       a blood-pressure dial (low / borderline / normal zones, needle); set(v, t, alarm)
   DZ.bpAt(s), DZ.chart      blood pressure s seconds after standing (schematic), and its chart: dip, recovery, the
                             shaded "head rush" gap
   DZ.donut(parent, o)       a share-of-the-whole ring (2 % of weight, 15 % of blood flow)
   DZ.room(S, o)             the living room at night in profile: window and curtains, poster, clock, couch, ottoman,
                             floor lamp, side table with a glass of water, rug, plant leaves at the frame edges
   DZ.pose(o), DZ.toWorld    a profile pose for KH.human from pelvis, lean, ankles and arm angles (IK knees), and a
                             body-frame point mapped to the parent's frame
   DZ.glass, DZ.phone        a glass of water (fill, tilt) and a phone with a glowing screen
   DZ.body(parent, o)        a glass front-view body with arteries, veins, pooling leg and belly veins, heart, brain,
                             eyes, pressure sensors, nerves and signals; api.set({...})
   DZ.ring(parent, o)        an artery's muscle ring in cross-section: asleep and wide, or awake and squeezing
   DZ.savanna(S, o)          the savanna at sunset (sun, acacias, grass, a waterhole)
   DZ.giraffe(parent, o)     a profile giraffe: neck and head angles, an X-ray of heart, neck artery and brain, socks
   DZ.heightChart(parent, o) a height chart on a wall with a moving marker
*/
(function () {
  const K = window.KIT, KP = window.KITPLUS, KO = window.OCEAN, KH = window.HUMAN, HE = window.HEART;
  const f = K.f;
  const DZ = (window.DIZZY = {});
  K.C.banner.slate = K.C.banner.slate || ["#4a5568", "#2d3748"];
  const { rect, circ, ell, path, tube, clamp, sm, mix } = HE;
  const D2R = Math.PI / 180, lerp = (a, b, u) => a + (b - a) * u;
  let uid = 0;
  const el = (tag, a, p) => K.el(tag, a, p);
  DZ.lerp = lerp;

  // ------------------------------------------------------------------ eases and keyed tracks
  const back = (u, s = 1.6) => { u = clamp(u) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
  DZ.ease = {
    lin: (u) => clamp(u), io: sm, in: (u) => clamp(u) ** 3, out: (u) => 1 - (1 - clamp(u)) ** 3,
    io3: (u) => { u = clamp(u); return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; },
    back, soft: (u) => back(u, 0.9), hold: (u) => (u >= 1 ? 1 : 0),
  };
  DZ.backOut = back;
  /* a polyline through points: { L (length), at(u) -> [x, y], d (path string) }; for dashes and moving dots without
     measuring the DOM */
  DZ.poly = (pts) => {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = cum[cum.length - 1] || 1e-6;
    const at = (u) => {
      const d = clamp(u) * L;
      let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
      const r = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), a = pts[i - 1], b = pts[i];
      return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r];
    };
    return { L, at, d: pts.map((p, i) => `${i ? "L" : "M"} ${f(p[0])} ${f(p[1])}`).join(" ") };
  };
  const mixV = (a, b, u) => {
    if (typeof a === "number") return a + (b - a) * u;
    if (Array.isArray(a)) return a.map((x, i) => mixV(x, b[i], u));
    const o = {}; for (const k in a) o[k] = k in b ? mixV(a[k], b[k], u) : a[k]; return o;
  };
  DZ.mixV = mixV;
  /* keys: [[t, value, ease?], ...] sorted by t. Between two keys the value eases with the LATER key's ease
     (default "io"). Before the first key: the first value; after the last: the last value. */
  DZ.track = (keys) => (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      const [t1, v1, e] = keys[i];
      if (t <= t1) {
        const [t0, v0] = keys[i - 1], u = t1 > t0 ? (t - t0) / (t1 - t0) : 1;
        return mixV(v0, v1, (typeof e === "function" ? e : DZ.ease[e || "io"])(u));
      }
    }
    return keys[keys.length - 1][1];
  };
  /* a decaying wobble: 0 before t0, then amp * sin, fading out with time constant tau */
  DZ.wob = (t, t0, freq = 8, tau = 0.25, amp = 1) => (t < t0 ? 0 : amp * Math.sin((t - t0) * freq * 2 * Math.PI) * Math.exp(-(t - t0) / tau));

  // ------------------------------------------------------------------ the branded transition: a blink
  /* The frame is seen through an eye-shaped opening; the lids close it to a line and open it again.
     inDur > 0: the scene opens from closed lids at 0 s. outDur > 0: the lids close over the scene, shut at DUR. */
  DZ.blink = (R, DUR, o = {}) => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:50;";
    wrap.setAttribute("data-layout-ignore", "true");
    const svg = el("svg", { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: "position:absolute;inset:0;overflow:hidden" });
    wrap.appendChild(svg); R.appendChild(wrap);
    const id = `dzb${++uid}`, defs = el("defs", {}, svg);
    const g1 = el("linearGradient", { id: id + "u", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [["0", "#0b0618"], ["0.8", "#1f1240"], ["1", "#2e1a52"]].forEach(([of, c]) => el("stop", { offset: of, "stop-color": c }, g1));
    const g2 = el("linearGradient", { id: id + "d", x1: 0, y1: 1, x2: 0, y2: 0 }, defs);
    [["0", "#0b0618"], ["0.8", "#1f1240"], ["1", "#2e1a52"]].forEach(([of, c]) => el("stop", { offset: of, "stop-color": c }, g2));
    const shade = path(svg, "", "none", { stroke: "#0b0618", "stroke-width": 90, opacity: 0, "stroke-linejoin": "round" });
    const up = path(svg, "", `url(#${id}u)`), dn = path(svg, "", `url(#${id}d)`);
    const lashLine = path(svg, "", "none", { stroke: "#05030b", "stroke-width": 12, "stroke-linecap": "round" });
    const lowLine = path(svg, "", "none", { stroke: "#05030b", "stroke-width": 8, "stroke-linecap": "round", opacity: 0.8 });
    const lashes = [];
    for (let k = 0; k < 13; k++) lashes.push(tube(svg, "", "#05030b", 7));
    const YC = o.cy ?? 940, HW = 700, inDur = o.inDur ?? 0.34, outDur = o.outDur ?? 0.26, OPEN = 2600;
    const curve = (h, sgn, k = 1) => {                    // the lid edge: y(x) = YC -/+ h (1 - ((x - 540) / HW)^2)
      const pts = [];
      for (let x = -60; x <= 1140; x += 40) pts.push([x, YC + sgn * h * k * (1 - ((x - 540) / HW) ** 2)]);
      return pts;
    };
    const api = {};
    api.update = (t) => {
      const ui = inDur > 0 ? clamp(t / inDur) : 1, uo = outDur > 0 ? clamp((t - (DUR - outDur)) / outDur) : 0;
      const open = Math.min(DZ.ease.out(ui), 1 - DZ.ease.in(uo));            // 1 = fully open, 0 = shut
      if (open >= 0.999) { [up, dn, lashLine, lowLine, shade].forEach((p) => p.setAttribute("d", "")); lashes.forEach((l) => l.setAttribute("d", "")); return; }
      const h = OPEN * open ** 1.6;
      const top = curve(h, -1), bot = curve(h, 1, 0.82);
      const poly = (pts) => pts.map((p, i) => `${i ? "L" : "M"} ${f(p[0])} ${f(Math.max(-80, Math.min(2000, p[1])))}`).join(" ");
      up.setAttribute("d", `M -60 -80 L 1140 -80 L ${poly(top.slice().reverse()).slice(2)} Z`);
      dn.setAttribute("d", `M -60 2000 L 1140 2000 L ${poly(bot.slice().reverse()).slice(2)} Z`);
      lashLine.setAttribute("d", poly(top)); lowLine.setAttribute("d", poly(bot));
      shade.setAttribute("d", poly(top) + " " + poly(bot)); shade.setAttribute("opacity", f(0.35 * (1 - open)));
      lashes.forEach((l, k) => {
        const x = 120 + k * 70, y = YC - h * (1 - ((x - 540) / HW) ** 2), a = (x - 540) / 900;
        const vis = y > -40 && y < 1960;
        l.setAttribute("d", vis ? `M ${f(x)} ${f(y)} q ${f(6 + 30 * a)} 26 ${f(14 + 40 * a)} 44` : "");
      });
    };
    api.update(0);
    return api;
  };

  // ------------------------------------------------------------------ tunnel vision
  /* An overlay inserted into the stage under the UI: dark, slightly grey edges closing in, and twinkling spots.
     set(k, t): k 0 = clear .. 1 = only the centre is left. o: { cx, cy (%), color "r,g,b", seed } */
  DZ.tunnel = (stage, o = {}) => {
    const box = document.createElement("div");
    box.style.cssText = "position:absolute;inset:0;pointer-events:none;";
    box.setAttribute("data-layout-ignore", "true");
    const grey = document.createElement("div");
    grey.style.cssText = "position:absolute;inset:0;background:#8a8aa0;mix-blend-mode:saturation;opacity:0;";
    const dark = document.createElement("div");
    dark.style.cssText = "position:absolute;inset:0;opacity:0;";
    box.appendChild(grey); box.appendChild(dark);
    const svg = el("svg", { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: "position:absolute;inset:0" });
    box.appendChild(svg);
    const Rn = K.rng(o.seed ?? 7), spots = [];
    for (let k = 0; k < 26; k++) {
      const a = Rn() * Math.PI * 2, r = 0.18 + Rn() * 0.36;
      const g = K.g(svg, { opacity: 0 }), s = 10 + Rn() * 22;
      path(g, `M 0 ${-s} L ${s * 0.2} ${-s * 0.2} L ${s} 0 L ${s * 0.2} ${s * 0.2} L 0 ${s} L ${-s * 0.2} ${s * 0.2} L ${-s} 0 L ${-s * 0.2} ${-s * 0.2} Z`, Rn() < 0.6 ? "#ffffff" : "#bff3ff");
      circ(g, 0, 0, s * 0.9, Rn() < 0.5 ? "#ffffff" : "#d6f6ff", { opacity: 0.18 });
      spots.push({ g, x: 540 + Math.cos(a) * r * 1080, y: (o.cy ?? 900) + Math.sin(a) * r * 1500, ph: Rn(), per: 0.5 + Rn() * 0.7, drift: (Rn() - 0.5) * 30 });
    }
    stage.appendChild(box);
    const col = o.color || "6,3,18";
    return {
      el: box,
      set: (k, t = 0, spotA = null) => {
        k = clamp(k);
        const inner = 70 - 40 * k, outer = inner + 34;
        dark.style.background = `radial-gradient(ellipse 80% 62% at 50% ${o.cy ? f(o.cy / 19.2) : 47}%, rgba(${col},0) ${f(inner)}%, rgba(${col},${f(0.35 + 0.45 * k)}) ${f(outer)}%, rgba(${col},${f(0.6 + 0.32 * k)}) 100%)`;
        dark.style.opacity = f(clamp(k * 3));
        grey.style.opacity = f(0.7 * k);
        const sa = spotA === null ? k : spotA;
        spots.forEach((s) => {
          const u = (((t / s.per + s.ph) % 1) + 1) % 1, a = Math.sin(u * Math.PI) ** 2 * clamp(sa * 1.4);
          s.g.setAttribute("opacity", f(a));
          s.g.setAttribute("transform", `translate(${f(s.x + s.drift * u)},${f(s.y - 20 * u)}) scale(${f(0.6 + 0.7 * Math.sin(u * Math.PI))}) rotate(${f(45 * u)})`);
        });
      },
    };
  };

  // ------------------------------------------------------------------ dizzy stars
  /* o: { n, rx, ry, size }. set(t, a, speed): the stars circle (0, 0); the ones behind the head shrink and dim. */
  DZ.orbitStars = (parent, o = {}) => {
    const g = K.g(parent, { opacity: 0 }), n = o.n ?? 5, stars = [];
    for (let k = 0; k < n; k++) {
      const sg = K.g(g), s = o.size ?? 22;
      el("polygon", { points: K.star(0, 0, 5, s, s * 0.45, -Math.PI / 2), fill: "#ffd84a", stroke: "#b8790e", "stroke-width": 4, "stroke-linejoin": "round" }, sg);
      el("polygon", { points: K.star(-s * 0.12, -s * 0.14, 5, s * 0.42, s * 0.2, -Math.PI / 2), fill: "#fff6c4", opacity: 0.8 }, sg);
      stars.push(sg);
    }
    return {
      g,
      set: (t, a = 1, speed = 1) => {
        g.setAttribute("opacity", f(clamp(a)));
        stars.forEach((sg, k) => {
          const ang = t * 4.2 * speed + (k / n) * Math.PI * 2, z = Math.sin(ang);
          const x = Math.cos(ang) * (o.rx ?? 95), y = z * (o.ry ?? 24), sc = 0.75 + 0.3 * z;
          sg.setAttribute("transform", `translate(${f(x)},${f(y)}) scale(${f(sc)}) rotate(${f(ang * 40)})`);
          sg.setAttribute("opacity", f(0.55 + 0.45 * (z + 1) / 2));
        });
      },
    };
  };

  // ------------------------------------------------------------------ a blood-pressure gauge
  /* Centred on (x, y), radius r. Zones from left to right: low (red), borderline (amber), normal (green).
     set(v, t): v 0 = far left .. 1 = far right; the needle trembles a little when it moves fast. */
  DZ.gauge = (parent, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(o.x ?? 0)},${f(o.y ?? 0)})` }), r = o.r ?? 150, id = `dzg${++uid}`;
    circ(g, 0, 10, r + 26, "#0b0820", { opacity: 0.35 });
    circ(g, 0, 0, r + 22, "#e9e6f5"); circ(g, 0, 0, r + 12, "#2a2350");
    const arc = (a0, a1, rr, w, c, extra = {}) => {
      const p0 = [Math.sin(a0) * rr, -Math.cos(a0) * rr], p1 = [Math.sin(a1) * rr, -Math.cos(a1) * rr];
      return tube(g, `M ${f(p0[0])} ${f(p0[1])} A ${f(rr)} ${f(rr)} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f(p1[0])} ${f(p1[1])}`, c, w, Object.assign({ "stroke-linecap": "butt" }, extra));
    };
    const A0 = -125 * D2R, A1 = 125 * D2R, span = A1 - A0;
    arc(A0, A0 + span * 0.3, r - 22, 30, "#ff5a5f"); arc(A0 + span * 0.3, A0 + span * 0.48, r - 22, 30, "#ffb547"); arc(A0 + span * 0.48, A1, r - 22, 30, "#44d39a");
    for (let k = 0; k <= 10; k++) { const a = A0 + span * (k / 10), r0 = r - 48, r1 = r - (k % 5 ? 40 : 34); tube(g, `M ${f(Math.sin(a) * r0)} ${f(-Math.cos(a) * r0)} L ${f(Math.sin(a) * r1)} ${f(-Math.cos(a) * r1)}`, "#d9d4ef", k % 5 ? 3 : 5, { opacity: 0.8 }); }
    const heart = K.g(g, { transform: `translate(0,${f(r * 0.42)}) scale(${f(r / 520)})` });
    path(heart, HE.heartPath(0, 0, 1), "#ff5a5f");
    // the needle pivots on the hub at one end, so its bounding-box centre is meant to swing (not a wrong origin)
    const needle = K.g(g, { "data-layout-allow-orbit": "" });
    path(needle, `M -10 12 L 0 ${f(-(r - 30))} L 10 12 Z`, "#ffffff"); circ(needle, 0, 0, 20, "#ffffff"); circ(needle, 0, 0, 9, "#2a2350");
    const glow = circ(g, 0, 0, r + 30, "none", { stroke: "#ff5a5f", "stroke-width": 10, opacity: 0 });
    const api = { g, v: 0.8 };
    api.set = (v, t = 0, alarm = 0) => {
      const tremble = alarm * 2.5 * Math.sin(t * 47);
      needle.setAttribute("transform", `rotate(${f((A0 + span * clamp(v)) / D2R + tremble)})`);
      glow.setAttribute("opacity", f(alarm * (0.5 + 0.5 * Math.sin(t * 12))));
      api.v = v;
    };
    api.set(0.8);
    return api;
  };

  // ------------------------------------------------------------------ blood pressure after standing up
  /* A schematic curve (shape from the sources in SCRIPT.md: the dip bottoms out around 8-15 s after standing and is
     back near normal by about 20 s). o: { x, y (top-left), w, h, tMax }. set({ u (how much of the curve is drawn,
     0..1 of tMax), gap (the "head rush" shading 0..1) }). Returns { g, at(sec) -> [x, y] of the curve }. */
  /* blood pressure (1 = normal) s seconds after standing: a dip that bottoms out at 9 s, 96 % back by 20 s */
  DZ.bpAt = (s) => (s <= 0 ? 1 : 1 - 0.42 * (s / 9) ** 6 * Math.exp(6 * (1 - s / 9)));
  DZ.chart = (parent, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(o.x ?? 0)},${f(o.y ?? 0)})` }), W = o.w ?? 800, H = o.h ?? 420, T0 = -4, T1 = o.tMax ?? 30;
    const X = (s) => ((s - T0) / (T1 - T0)) * W, Y = (v) => H - (v - 0.35) / 0.75 * H;
    rect(g, -40, -40, W + 90, H + 120, "#140d34", 34, { opacity: 0.88 });
    rect(g, -40, -40, W + 90, H + 120, "none", 34, { stroke: "#5b4aa8", "stroke-width": 5 });
    for (let k = 0; k <= 3; k++) tube(g, `M ${f(X(k * 10))} 0 L ${f(X(k * 10))} ${H}`, "#ffffff", 2, { opacity: 0.12 });
    const gapD = (u) => {
      let d = `M ${f(X(0))} ${f(Y(1))}`;
      for (let s = 0; s <= 22 * u; s += 0.25) d += ` L ${f(X(s))} ${f(Y(Math.min(1, DZ.bpAt(s))))}`;
      return d + ` L ${f(X(22 * u))} ${f(Y(1))} Z`;
    };
    const gap = path(g, "", "#b98cff", { opacity: 0 });
    const hatch = path(g, "", "none", { stroke: "#e0ccff", "stroke-width": 3, "stroke-dasharray": "4 10", opacity: 0 });
    tube(g, `M 0 ${f(Y(1))} L ${W} ${f(Y(1))}`, "#9ff5c8", 4, { "stroke-dasharray": "14 12", opacity: 0.7 });
    tube(g, `M 0 ${H} L ${W} ${H}`, "#ffffff", 5, { opacity: 0.85 }); tube(g, `M 0 0 L 0 ${H}`, "#ffffff", 5, { opacity: 0.85 });
    const stand = K.g(g, { transform: `translate(${f(X(0))},${H})` });
    tube(stand, `M 0 0 L 0 ${-H}`, "#ffd84a", 4, { "stroke-dasharray": "10 10", opacity: 0.8 });
    const labels = [];
    [0, 10, 20, 30].forEach((k) => {
      const t = el("text", { x: f(X(k)), y: H + 52, "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 34, fill: "#d9d4ef" }, g);
      t.textContent = `${k} s`; labels.push(t);
    });
    const glowLine = tube(g, "", "#ff7a72", 18, { opacity: 0.25 }), line = tube(g, "", "#ff5a5f", 8);
    const dot = circ(g, 0, 0, 13, "#ffffff"), dotRing = circ(g, 0, 0, 22, "none", { stroke: "#ffffff", "stroke-width": 4, opacity: 0.6 });
    const api = { g, X, Y, W, H };
    api.at = (s) => [X(s), Y(DZ.bpAt(s))];
    api.set = (st = {}) => {
      const u = clamp(st.u ?? 1), sMax = T0 + (T1 - T0) * u;
      let d = "";
      for (let s = T0; s <= sMax + 1e-6; s += 0.2) d += `${d ? " L" : "M"} ${f(X(s))} ${f(Y(DZ.bpAt(s)))}`;
      line.setAttribute("d", d); glowLine.setAttribute("d", d);
      const [dx, dy] = api.at(sMax);
      dot.setAttribute("cx", f(dx)); dot.setAttribute("cy", f(dy)); dotRing.setAttribute("cx", f(dx)); dotRing.setAttribute("cy", f(dy));
      const ga = clamp(st.gap ?? 0);
      gap.setAttribute("d", ga > 0 ? gapD(Math.min(1, ga * 1.0)) : ""); gap.setAttribute("opacity", f(0.35 * ga));
      hatch.setAttribute("d", ga > 0 ? gapD(Math.min(1, ga)) : ""); hatch.setAttribute("opacity", f(0.6 * ga));
    };
    api.set({ u: 0 });
    return api;
  };

  // ------------------------------------------------------------------ a share-of-the-whole ring
  /* o: { r, w, color, base }. set(share 0..1 shown, grow 0..1 (the ring draws itself)) */
  DZ.donut = (parent, o = {}) => {
    const g = K.g(parent), r = o.r ?? 120, w = o.w ?? 46;
    circ(g, 0, 8, r + w / 2 + 8, "#0b0820", { opacity: 0.3 });
    const ring = circ(g, 0, 0, r, "none", { stroke: o.base || "#3a3170", "stroke-width": w });
    const C = 2 * Math.PI * r;
    const slice = circ(g, 0, 0, r, "none", { stroke: o.color || "#ff5a5f", "stroke-width": w, "stroke-dasharray": `0 ${f(C)}`, transform: "rotate(-90)" });
    const sliceHi = circ(g, 0, 0, r + w * 0.28, "none", { stroke: "#ffffff", "stroke-width": 5, opacity: 0.45, "stroke-dasharray": `0 ${f(C)}`, transform: "rotate(-90)" });
    const api = { g };
    api.set = (share, grow = 1) => {
      ring.setAttribute("stroke-dasharray", `${f(C * clamp(grow))} ${f(C)}`); ring.setAttribute("transform", "rotate(-90)");
      const a = C * clamp(share), aHi = 2 * Math.PI * (r + w * 0.28) * clamp(share);
      slice.setAttribute("stroke-dasharray", `${f(a)} ${f(C)}`);
      sliceHi.setAttribute("stroke-dasharray", `${f(aHi)} ${f(C * 2)}`);
    };
    api.set(0, 0);
    return api;
  };
  // ------------------------------------------------------------------ profile poses for KH.human
  /* p: { px, py (pelvis, y-up), ta (torso angle, deg: 0 upright, + leans forward, -90 lying on the back with the head
     toward -x), nod (deg, + chin up), legs: [{ ax, ay, foot (deg, + toe up) }, ...] (near, far), arms: [[a1, a2], ...]
     (near, far; deg from "hanging along the torso", + = forward; a2 bends the forearm) }. Knees by two-bone IK. */
  DZ.pose = (p, dim = KH.DIM) => {
    const ta = (p.ta || 0) * D2R, up = [Math.sin(ta), Math.cos(ta)], th = -ta;
    const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
    const pelvis = [p.px, p.py], shoulder = [pelvis[0] + up[0] * dim.torso, pelvis[1] + up[1] * dim.torso];
    const na = ta - (p.nod || 0) * D2R * 0.3, nup = [Math.sin(na), Math.cos(na)];
    const neck = [shoulder[0] + nup[0] * dim.neck, shoulder[1] + nup[1] * dim.neck];
    const head = [neck[0] + nup[0] * dim.headR * 0.9, neck[1] + nup[1] * dim.headR * 0.9];
    const legs = p.legs.map((l, i) => {
      const hip = [pelvis[0] + (i ? -6 : 0) * Math.cos(ta), pelvis[1]];
      const ik = KH.solveLeg(hip, [l.ax, l.ay], dim.thigh, dim.shin);
      return { hip, knee: ik.knee, ankle: ik.ankle, foot: (l.foot || 0) * D2R };
    });
    const side = [up[1], -up[0]];
    const arms = p.arms.map(([a1, a2], i) => {
      const off = i ? -10 : 4, sh = [shoulder[0] - up[0] * 8 + side[0] * off, shoulder[1] - up[1] * 8 + side[1] * off];
      const e = rot([0, -dim.upperArm], a1 * D2R + th), el2 = [sh[0] + e[0], sh[1] + e[1]];
      const w = rot([0, -dim.foreArm], (a1 + a2) * D2R + th);
      return { shoulder: sh, elbow: el2, wrist: [el2[0] + w[0], el2[1] + w[1]] };
    });
    return { pelvis, shoulder, neck, head, lean: 0, headTilt: th + (p.nod || 0) * D2R, legs, arms };
  };
  /* a point given in a KH.human's body frame (y-up) -> its parent's SVG frame, for a figure placed with
     translate(X, Y) scale(S) */
  DZ.toWorld = (pt, X, Y, S) => [X + S * pt[0], Y - S * pt[1]];

  // ------------------------------------------------------------------ the living room at night (profile view)
  /* Draws into a KO.scene: far = the night sky through the window, mid = the back wall, act = floor, couch, lamp,
     coffee table, near = dark plant leaves at the frame edges (blur the near layer with KO.scene's blurNear).
     o: { floorY, couch: [x0, x1], lampX, seed, glass (true: a glass of water on the table) }.
     Returns { couchSeat (y of the seat top), floorY, lamp (KO.glow), glass: { g, set(fill, tilt) }, update(t) }. */
  DZ.room = (S, o = {}) => {
    const Rn = K.rng(o.seed ?? 3), FY = o.floorY ?? 1560, X0 = -700, X1 = 2000;
    const [c0, c1] = o.couch || [160, 600], WX0 = o.win?.[0] ?? 150, WX1 = o.win?.[1] ?? 560, WY0 = 430, WY1 = 1010;
    // --- the sky and the city, seen through the window (far)
    rect(S.far, X0, -400, X1 - X0, 2000, HE.linGrad(S.defs, S.p + "-sky", ["#0d0b2e", "#1f1856", "#3c2a78", "#6b3f86"]));
    const stars = [];
    for (let k = 0; k < 70; k++) stars.push({ c: circ(S.far, X0 + Rn() * (X1 - X0), -300 + Rn() * 1000, 1.2 + Rn() * 2.4, "#ffffff", { opacity: 0.7 }), ph: Rn() * 6 });
    const mx = o.moon?.[0] ?? 420, my = o.moon?.[1] ?? 560;
    KO.glow(S.far, { x: mx, y: my, r: 230, color: "white", p: S.p, core: 0, k: 0.5 });
    circ(S.far, mx, my, 62, "#fff4d8"); circ(S.far, mx + 26, my - 16, 54, "#2a2063");
    const lit = [];
    const sky = (y0, hmin, hmax, col, wc, seed) => {
      const R2 = K.rng(seed);
      for (let x = X0; x < X1;) {
        const w = 70 + R2() * 110, h = hmin + R2() * (hmax - hmin);
        rect(S.far, x, y0 - h, w, 1400, col);
        if (R2() < 0.3) { rect(S.far, x + w / 2 - 3, y0 - h - 60, 6, 60, col); lit.push({ c: circ(S.far, x + w / 2, y0 - h - 62, 5, "#ff5a6a"), ph: R2() * 6, blink: true }); }
        for (let yy = y0 - h + 20; yy < y0 + 400; yy += 34) for (let xx = x + 10; xx < x + w - 14; xx += 24) if (R2() < 0.33) {
          const r2 = rect(S.far, xx, yy, 12, 18, wc, 2, { opacity: 0.85 }); if (R2() < 0.08) lit.push({ c: r2, ph: R2() * 30 });
        }
        x += w + 6 + R2() * 18;
      }
    };
    sky(960, 120, 340, "#2c2163", "#ffcf7a", 11); sky(1060, 160, 420, "#1d1648", "#ffc35e", 12);
    // --- the back wall with a window hole (mid)
    const wallD = `M ${X0} -400 H ${X1} V ${FY + 40} H ${X0} Z M ${WX0} ${WY0} H ${WX1} V ${WY1} H ${WX0} Z`;
    path(S.mid, wallD, HE.linGrad(S.defs, S.p + "-wall", ["#2d2462", "#3b2f72", "#463780"]), { "fill-rule": "evenodd" });
    for (let x = X0 + 40; x < X1; x += 90) rect(S.mid, x, -400, 30, FY + 440, "#ffffff", 0, { opacity: 0.025 });
    KO.glow(S.mid, { x: o.lampX ?? 1000, y: 980, r: 820, color: "warm", p: S.p, core: 0, k: 0.42 });
    // window frame, sill, curtains
    rect(S.mid, WX0 - 26, WY0 - 26, WX1 - WX0 + 52, 26, "#e7dff2"); rect(S.mid, WX0 - 26, WY1, WX1 - WX0 + 52, 30, "#efe8f7", 4);
    rect(S.mid, WX0 - 26, WY0, 26, WY1 - WY0, "#e7dff2"); rect(S.mid, WX1, WY0, 26, WY1 - WY0, "#d4cbe6");
    rect(S.mid, (WX0 + WX1) / 2 - 9, WY0, 18, WY1 - WY0, "#e7dff2"); rect(S.mid, WX0, (WY0 + WY1) / 2 - 9, WX1 - WX0, 18, "#e7dff2");
    path(S.mid, `M ${WX0 + 30} ${WY0 + 30} L ${WX0 + 110} ${WY0 + 30} L ${WX0 + 40} ${WY1 - 30} L ${WX0 + 30} ${WY1 - 30} Z`, "#ffffff", { opacity: 0.07 });
    rect(S.mid, WX0 - 90, WY0 - 70, WX1 - WX0 + 180, 12, "#8a7aa8", 6);
    const curtains = [-1, 1].map((s) => {
      const cg = K.g(S.mid), x = s < 0 ? WX0 - 70 : WX1 + 70;
      const base = path(cg, "", "#2f7f86"), shade = path(cg, "", "#256970"), hi = path(cg, "", "#4aa3a6", { opacity: 0.6 });
      return { cg, x, s, base, shade, hi };
    });
    // a framed poster and a clock on the wall
    const pX = o.posterX ?? 660;
    rect(S.mid, pX, 560, 250, 300, "#e9e1f4", 8); rect(S.mid, pX + 16, 576, 218, 268, "#24305e");
    path(S.mid, `M ${pX + 16} 844 L ${pX + 90} 700 L ${pX + 140} 770 L ${pX + 180} 720 L ${pX + 234} 844 Z`, "#4a5fa8");
    path(S.mid, `M ${pX + 90} 700 L ${pX + 108} 734 L ${pX + 72} 736 Z`, "#ffffff", { opacity: 0.8 });
    circ(S.mid, pX + 180, 630, 24, "#ffd36b");
    const cX = o.clock?.[0] ?? 1010, cY = o.clock?.[1] ?? 560;
    circ(S.mid, cX, cY + 6, 66, "#1b1440", { opacity: 0.35 }); circ(S.mid, cX, cY, 64, "#f2ecfa"); circ(S.mid, cX, cY, 54, "#ffffff");
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; tube(S.mid, `M ${f(cX + Math.sin(a) * 44)} ${f(cY - Math.cos(a) * 44)} L ${f(cX + Math.sin(a) * 50)} ${f(cY - Math.cos(a) * 50)}`, "#3b2f72", k % 3 ? 3 : 5); }
    const hH = tube(S.mid, "", "#2a2350", 8), hM = tube(S.mid, "", "#2a2350", 5), hS = tube(S.mid, "", "#ff5a5f", 2.5);
    circ(S.mid, cX, cY, 6, "#2a2350");
    // a bookshelf on the right wall
    const bx = o.shelfX ?? 1180;
    rect(S.mid, bx, 700, 320, 700, "#5a3b5e", 6); rect(S.mid, bx + 14, 714, 292, 672, "#3e2846");
    for (let r = 0; r < 4; r++) {
      const y = 714 + r * 168;
      rect(S.mid, bx + 14, y + 150, 292, 14, "#6d4a70");
      for (let x = bx + 22; x < bx + 290;) { const w = 18 + Rn() * 20, h = 90 + Rn() * 50; rect(S.mid, x, y + 150 - h, w, h, ["#e0574f", "#f0a23a", "#3f8fd2", "#27a6a2", "#efe8f7", "#8e5cff"][Math.floor(Rn() * 6)], 3, { opacity: 0.9 }); x += w + 3 + (Rn() < 0.15 ? 26 : 0); }
    }
    rect(S.mid, X0, FY - 20, X1 - X0, 24, "#22194a");                                                       // baseboard
    // --- the floor, the rug and the moonlight (act)
    rect(S.act, X0, FY, X1 - X0, 900, HE.linGrad(S.defs, S.p + "-floor", ["#4a3150", "#3a2442", "#2b1a33"]));
    for (let k = 0; k < 9; k++) tube(S.act, `M ${X0} ${FY + 40 + k * 46 * (1 + k * 0.18)} L ${X1} ${FY + 40 + k * 46 * (1 + k * 0.18)}`, "#5c3f62", 3, { opacity: 0.6 });
    ell(S.act, (c0 + c1) / 2, FY + 150, (c1 - c0) * 0.62, 70, "#6b3a5e"); ell(S.act, (c0 + c1) / 2, FY + 150, (c1 - c0) * 0.56, 56, "#7d4a6c");
    ell(S.act, (c0 + c1) / 2, FY + 150, (c1 - c0) * 0.44, 38, "none", { stroke: "#a86a8a", "stroke-width": 4, "stroke-dasharray": "14 10", opacity: 0.7 });
    path(S.act, `M ${WX0} ${WY1 + 20} L ${WX1} ${WY1 + 20} L ${WX1 + 520} ${FY + 260} L ${WX0 + 260} ${FY + 260} Z`, "#bfd2ff", { opacity: 0.07 });
    // --- the couch in profile (backrest at the left, the sitter faces +x), an ottoman (act)
    const couch = K.g(S.act), seatY = FY - 235;
    const C1 = "#d9725d", C2 = "#b5543f", C3 = "#ee9a82", C4 = "#9a4535";
    ell(couch, (c0 + c1) / 2, FY + 8, (c1 - c0) / 2 + 60, 20, "#160d22", { opacity: 0.45 });
    rect(couch, c1 - 90, FY - 370, 120, 190, C4, 40);                                                         // far armrest
    rect(couch, c1 - 84, FY - 362, 104, 30, C2, 16, { opacity: 0.8 });
    path(couch, `M ${c0 + 150} ${FY - 120} L ${c0 + 150} ${FY - 300} C ${c0 + 148} ${FY - 470} ${c0 + 96} ${FY - 590} ${c0 + 30} ${FY - 600} C ${c0 - 26} ${FY - 604} ${c0 - 44} ${FY - 560} ${c0 - 40} ${FY - 490} C ${c0 - 32} ${FY - 370} ${c0 - 12} ${FY - 220} ${c0 - 10} ${FY - 120} Z`, C2);
    path(couch, `M ${c0 - 22} ${FY - 500} C ${c0 - 20} ${FY - 560} ${c0 + 20} ${FY - 584} ${c0 + 60} ${FY - 570}`, "none", { stroke: C3, "stroke-width": 10, "stroke-linecap": "round", opacity: 0.5 });
    rect(couch, c0 + 20, FY - 230, c1 - c0 + 10, 120, C2, 26);                                                // the base
    rect(couch, c0 + 20, FY - 128, c1 - c0 + 10, 18, C4, 8, { opacity: 0.7 });
    path(couch, `M ${c0 + 70} ${FY - 260} C ${c0 + 40} ${FY - 360} ${c0 + 20} ${FY - 470} ${c0 + 40} ${FY - 530} C ${c0 + 60} ${FY - 580} ${c0 + 130} ${FY - 560} ${c0 + 160} ${FY - 470} C ${c0 + 186} ${FY - 390} ${c0 + 206} ${FY - 320} ${c0 + 214} ${FY - 260} Z`, C1);   // back cushion
    path(couch, `M ${c0 + 52} ${FY - 470} C ${c0 + 62} ${FY - 530} ${c0 + 110} ${FY - 540} ${c0 + 132} ${FY - 486}`, "none", { stroke: C3, "stroke-width": 12, "stroke-linecap": "round", opacity: 0.55 });
    rect(couch, c0 + 120, seatY - 34, c1 - c0 - 80, 74, C1, 30);                                             // seat cushion
    rect(couch, c0 + 140, seatY - 26, c1 - c0 - 140, 18, C3, 9, { opacity: 0.5 });
    tube(couch, `M ${c0 + 150} ${seatY + 26} L ${c1 - 40} ${seatY + 26}`, C2, 4, { opacity: 0.6 });
    [c0 + 50, c1 - 30].forEach((x) => rect(couch, x, FY - 112, 24, 112, "#3a2230", 6));
    path(couch, `M ${c0 + 150} ${seatY - 36} C ${c0 + 120} ${seatY - 70} ${c0 + 110} ${seatY - 130} ${c0 + 130} ${seatY - 160} C ${c0 + 160} ${seatY - 176} ${c0 + 214} ${seatY - 120} ${c0 + 226} ${seatY - 40} Z`, "#f2c14e");   // throw pillow
    path(couch, `M ${c0 + 134} ${seatY - 70} C ${c0 + 130} ${seatY - 120} ${c0 + 146} ${seatY - 150} ${c0 + 166} ${seatY - 140}`, "none", { stroke: "#ffe39a", "stroke-width": 9, "stroke-linecap": "round", opacity: 0.7 });
    const oX = o.ottoman ?? c1 + 190, ott = K.g(S.act);
    ell(ott, oX, FY + 6, 130, 14, "#160d22", { opacity: 0.4 });
    rect(ott, oX - 120, FY - 200, 240, 150, "#7d4a8a", 34); rect(ott, oX - 120, FY - 200, 240, 40, "#9a62a8", 24); rect(ott, oX - 104, FY - 192, 208, 12, "#b88ac4", 6, { opacity: 0.6 });
    [oX - 90, oX + 70].forEach((x) => rect(ott, x, FY - 56, 20, 56, "#3a2230", 6));
    // the floor lamp (act)
    const LX = o.lampX ?? 1000, lamp = K.g(S.act);
    ell(lamp, LX, FY + 6, 70, 14, "#160d22", { opacity: 0.4 }); ell(lamp, LX, FY - 6, 60, 16, "#2a2350");
    rect(lamp, LX - 6, FY - 760, 12, 760, "#2a2350", 6);
    path(lamp, `M ${LX - 110} ${FY - 700} L ${LX + 110} ${FY - 700} L ${LX + 76} ${FY - 880} L ${LX - 76} ${FY - 880} Z`, "#ffd9a0");
    path(lamp, `M ${LX - 110} ${FY - 700} L ${LX + 110} ${FY - 700} L ${LX + 104} ${FY - 730} L ${LX - 104} ${FY - 730} Z`, "#f2b86a");
    const lampGlow = KO.glow(S.act, { x: LX, y: FY - 720, r: 520, color: "warm", p: S.p, core: 0, k: 0.75 });
    path(S.act, `M ${LX - 104} ${FY - 700} L ${LX + 104} ${FY - 700} L ${LX + 300} ${FY} L ${LX - 300} ${FY} Z`, "#ffd9a0", { opacity: 0.06 });
    // a small side table with a glass of water (act)
    const tX = o.tableX ?? c1 + 420, table = K.g(S.act);
    ell(table, tX, FY + 6, 90, 12, "#160d22", { opacity: 0.4 });
    rect(table, tX - 10, FY - 300, 20, 300, "#5a3828", 6); ell(table, tX, FY - 4, 60, 12, "#5a3828");
    ell(table, tX, FY - 300, 96, 18, "#7a4f3a"); ell(table, tX, FY - 306, 96, 16, "#a06a4c");
    const glass = DZ.glass(S.act, { x: tX - 20, y: FY - 312 });
    // dark plant leaves in the foreground (near)
    const leaf = (x, y, s, r, c) => path(S.near, `M 0 0 C 60 -60 140 -120 220 -100 C 180 -20 100 30 0 0 Z`, c, { transform: `translate(${f(x)},${f(y)}) rotate(${f(r)}) scale(${f(s)})` });
    leaf(-60, 1880, 2.1, -50, "#0e1a26"); leaf(-40, 1760, 1.6, -80, "#12222e"); leaf(-20, 1960, 1.9, -20, "#0b141e");
    leaf(1150, 1900, 2.0, -150, "#0e1a26"); leaf(1120, 1800, 1.5, -120, "#12222e");
    const api = { seatY, floorY: FY, lamp: lampGlow, glass, couch: [c0, c1], ottoman: oX, table: tX };
    api.update = (t) => {
      stars.forEach((s) => s.c.setAttribute("opacity", f(0.45 + 0.35 * Math.sin(t * 1.7 + s.ph))));
      lit.forEach((l) => l.c.setAttribute("opacity", l.blink ? (Math.sin(t * 3 + l.ph) > 0.3 ? 1 : 0.2) : (Math.sin(t * 0.6 + l.ph) > -0.7 ? 0.85 : 0.15)));
      curtains.forEach((c) => {
        const sw = 6 * Math.sin(t * 0.8 + (c.s > 0 ? 1.3 : 0));
        const x = c.x, w = 120;
        const pts = [[x - w / 2, WY0 - 64], [x + w / 2, WY0 - 64], [x + w / 2 + 10 + sw, (WY0 + WY1) / 2], [x + w / 2 + 18 + sw * 1.6, WY1 + 90], [x - w / 2 - 6 + sw * 1.6, WY1 + 96], [x - w / 2 + sw, (WY0 + WY1) / 2]];
        c.base.setAttribute("d", K.smooth(pts, true));
        c.shade.setAttribute("d", `M ${f(x - 10)} ${WY0 - 60} C ${f(x - 4 + sw)} ${(WY0 + WY1) / 2} ${f(x + 6 + sw * 1.4)} ${WY1} ${f(x + 4 + sw * 1.6)} ${WY1 + 92} L ${f(x + 26 + sw * 1.6)} ${WY1 + 92} C ${f(x + 28 + sw * 1.4)} ${WY1} ${f(x + 18 + sw)} ${(WY0 + WY1) / 2} ${f(x + 14)} ${WY0 - 60} Z`);
        c.hi.setAttribute("d", `M ${f(x - 44)} ${WY0 - 60} C ${f(x - 40 + sw)} ${(WY0 + WY1) / 2} ${f(x - 34 + sw * 1.3)} ${WY1} ${f(x - 36 + sw * 1.6)} ${WY1 + 90} L ${f(x - 26 + sw * 1.6)} ${WY1 + 90} C ${f(x - 24 + sw * 1.3)} ${WY1} ${f(x - 30 + sw)} ${(WY0 + WY1) / 2} ${f(x - 34)} ${WY0 - 60} Z`);
      });
      const sec = 41 + t, hand = (a, L) => `M ${cX} ${cY} L ${f(cX + Math.sin(a) * L)} ${f(cY - Math.cos(a) * L)}`;
      hS.setAttribute("d", hand(Math.floor(sec) * Math.PI / 30, 46)); hM.setAttribute("d", hand((39 + sec / 60) * Math.PI / 30, 40)); hH.setAttribute("d", hand((11 + 39 / 60) * Math.PI / 6, 28));
    };
    api.update(0);
    return api;
  };

  // ------------------------------------------------------------------ a glass of water
  /* base centre (x, y). set(fill 0..1, tilt deg (about the base), x, y) */
  DZ.glass = (parent, o = {}) => {
    const g = K.g(parent), inner = K.g(g), id = `dzgl${++uid}`;
    const W0 = 50, W1 = 40, Hh = 130;
    const shape = `M ${-W0} ${-Hh} L ${W0} ${-Hh} L ${W1} 0 L ${-W1} 0 Z`;
    const cp = el("clipPath", { id }, inner); path(cp, shape, "#000");
    path(inner, shape, "#dff4ff", { opacity: 0.28 });
    const water = rect(inner, -70, -Hh * 0.7, 140, Hh, "#5fc3f0", 0, { opacity: 0.75, "clip-path": `url(#${id})` });
    const surf = ell(inner, 0, -Hh * 0.7, 46, 6, "#bfeaff", { opacity: 0.9, "clip-path": `url(#${id})` });
    path(inner, shape, "none", { stroke: "#f2fbff", "stroke-width": 5, "stroke-linejoin": "round", opacity: 0.85 });
    tube(inner, `M ${-W0 + 12} ${-Hh + 14} L ${-W1 + 8} -16`, "#ffffff", 7, { opacity: 0.55 });
    const api = { g };
    api.set = (fill = 0.7, tilt = 0, x = o.x ?? 0, y = o.y ?? 0) => {
      g.setAttribute("transform", `translate(${f(x)},${f(y)}) rotate(${f(tilt)})`);
      const ly = -Hh * clamp(fill);
      water.setAttribute("transform", `rotate(${f(-tilt)} 0 ${f(ly)})`); water.setAttribute("y", f(ly)); water.setAttribute("height", f(Hh + 40));
      surf.setAttribute("cy", f(ly)); surf.setAttribute("transform", `rotate(${f(-tilt)} 0 ${f(ly)})`); surf.setAttribute("opacity", fill > 0.02 ? 0.9 : 0);
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ a phone
  DZ.phone = (parent, o = {}) => {
    const g = K.g(parent), s = o.s ?? 1, b = K.g(g, { transform: `scale(${f(s)})` });
    rect(b, -26, -48, 52, 96, "#1d1838", 10); const scr = rect(b, -22, -42, 44, 84, "#8fd3ff", 6);
    rect(b, -16, -34, 32, 8, "#ffffff", 3, { opacity: 0.8 }); rect(b, -16, -20, 24, 6, "#ffffff", 3, { opacity: 0.5 }); rect(b, -16, -8, 28, 18, "#ffd36b", 4, { opacity: 0.8 });
    const glow = circ(g, 0, 0, 140 * s, `url(#${o.p}-gl-cyan)`, { opacity: 0.5 });
    return { g, scr, glow };
  };

  // ------------------------------------------------------------------ the glass body (front view)
  /* A translucent person, feet on y = 0, head top at y = -1700, centred on x = 0, with the blood vessels drawn in.
     o: { prefix, hair, s }. api.set({ t, beat (contraction 0..1 for the heart), pool 0..1 (blood pooled in the leg
     and belly veins), flow (cell speed multiplier), headFlow 0..1 (cells reaching the head), squeeze 0..1 (vessels
     tightened), sensors 0..1 (the pressure sensors light up), sig (0..1: a signal travels sensors -> brainstem ->
     heart and vessels), brainDim 0..1, brainGlow 0..1, eyes 0..1 (open), swirl 0..1 (the eyes spiral: dizzy),
     brainFace (optional { mood, dizzy, look }: a face on the brain; off when not given, and the film leaves it off
     because it sat on top of the person's eyes) }) */
  DZ.body = (parent, o = {}) => {
    const C = HE.C, id = o.prefix || `dzb${++uid}`, g = K.g(parent), defs = el("defs", {}, g);
    const aura = ell(g, 0, -880, 520, 980, HE.radGrad(defs, id + "-aura", [[0, "#9fe6ff", 0.28], [0.6, "#6fb8ff", 0.08], [1, "#6fb8ff", 0]]));
    // silhouette parts (shared by the fill, the rim mask and the clip)
    const T = KH.taper;
    const parts = [];
    const torso = K.smooth([[-210, -1388], [-120, -1408], [0, -1412], [120, -1408], [210, -1388], [196, -1220], [156, -1040], [150, -960], [178, -870], [150, -800], [0, -790], [-150, -800], [-178, -870], [-150, -960], [-156, -1040], [-196, -1220]], true);
    parts.push(["path", torso]);
    parts.push(["path", K.smooth([[-46, -1480], [46, -1480], [52, -1398], [-52, -1398]], true)]);
    parts.push(["ell", 0, -1588, 94, 116]);
    [-1, 1].forEach((s) => {
      parts.push(["path", T([s * 196, -1350], 52, [s * 236, -1040], 38) + " " + T([s * 236, -1040], 38, [s * 262, -760], 30)]);
      parts.push(["ell", s * 266, -712, 34, 52]);
      parts.push(["path", T([s * 92, -860], 88, [s * 78, -470], 56) + " " + T([s * 78, -470], 56, [s * 70, -80], 36)]);
      parts.push(["path", K.smooth([[s * 40, -86], [s * 104, -96], [s * 132, -34], [s * 120, 0], [s * 30, 0]], true)]);
    });
    const draw = (p, gg, attrs) => p.map((q) => q[0] === "path" ? path(gg, q[1], attrs.fill || "#000", attrs) : ell(gg, q[1], q[2], q[3], q[4], attrs.fill || "#000", attrs));
    const mask = el("mask", { id: id + "-rim", maskUnits: "userSpaceOnUse", x: -700, y: -1900, width: 1400, height: 2000 }, defs);
    draw(parts, K.g(mask), { fill: "#ffffff", stroke: "#ffffff", "stroke-width": 14 });
    draw(parts, K.g(mask), { fill: "#000000" });
    const clip = el("clipPath", { id: id + "-clip" }, defs); draw(parts, clip, {});
    const fillG = K.g(g, { opacity: 0.2 }); draw(parts, fillG, { fill: "#bfeaff" });
    const shine = K.g(g, { "clip-path": `url(#${id}-clip)`, opacity: 0.16 });
    path(shine, K.smooth([[-170, -1360], [-120, -1380], [-110, -900], [-150, -880]], true), "#ffffff");
    path(shine, K.smooth([[-140, -820], [-100, -830], [-96, -120], [-120, -110]], true), "#ffffff");
    path(shine, K.smooth([[-70, -1680], [-20, -1694], [-40, -1610], [-80, -1600]], true), "#ffffff");
    rect(g, -700, -1900, 1400, 2000, "#e9fbff", 0, { mask: `url(#${id}-rim)`, opacity: 0.75 });
    // hair (identity: "you")
    path(g, "M -92 -1600 C -104 -1700 -40 -1736 6 -1730 C 64 -1728 108 -1690 92 -1604 C 74 -1640 40 -1660 14 -1654 C -14 -1650 -40 -1668 -58 -1652 C -72 -1640 -84 -1626 -92 -1600 Z", o.hair || "#3b2420", { opacity: 0.92 });
    // organs, faint
    const organs = K.g(g, { "clip-path": `url(#${id}-clip)` });
    [-1, 1].forEach((s) => path(organs, K.smooth([[s * 20, -1360], [s * 120, -1370], [s * 160, -1250], [s * 150, -1130], [s * 70, -1110], [s * 40, -1220]], true), C.lung, { opacity: 0.22 }));
    const gut = K.g(organs, { opacity: 0.2 });
    for (let k = 0; k < 4; k++) tube(gut, `M ${-100 + k * 8} ${-1010 + k * 30} C -40 ${-1040 + k * 30} 40 ${-980 + k * 30} ${100 - k * 8} ${-1010 + k * 30}`, "#ffb8c6", 26);
    // the brain (with an optional small face)
    const brainG = K.g(g), brainBody = K.g(brainG);
    const BR = K.smooth([[-78, -1612], [-62, -1668], [-20, -1690], [26, -1690], [66, -1670], [82, -1614], [66, -1572], [20, -1560], [-24, -1562], [-66, -1572]], true);
    path(brainBody, BR, "#c86a85"); path(brainBody, BR, "#f2a3b5", { transform: "translate(0,-4) scale(0.97)" });
    tube(brainBody, "M 0 -1688 C -4 -1650 4 -1600 0 -1566", "#c86a85", 5);
    [["M -60 -1640 q 14 -14 28 0 t 26 -6", 4], ["M -66 -1600 q 18 -12 34 2 t 26 -8", 4], ["M 10 -1652 q 16 -12 30 2 t 26 -4", 4], ["M 14 -1610 q 14 10 30 -2 t 26 4", 4], ["M -40 -1676 q 10 10 22 2", 3.5], ["M 24 -1680 q 12 8 24 0", 3.5]].forEach(([d, w]) => tube(brainBody, d, "#c86a85", w, { opacity: 0.9 }));
    path(brainBody, "M -50 -1668 C -30 -1684 -10 -1686 6 -1680", "none", { stroke: "#ffd0dc", "stroke-width": 5, "stroke-linecap": "round", opacity: 0.8 });
    tube(brainBody, "M -8 -1566 C -8 -1540 -4 -1520 0 -1500", "#e08aa0", 16);                                       // brainstem
    const bFace = K.g(brainG, { opacity: 0 });
    const bEyes = [-1, 1].map((s) => ({ w: ell(bFace, s * 26, -1614, 11, 13, "#ffffff"), p: circ(bFace, s * 26, -1612, 6, "#1c1233"), sp: path(bFace, "", "none", { stroke: "#1c1233", "stroke-width": 3, opacity: 0 }), s }));
    const bMouth = tube(bFace, "", "#7a2a44", 4);
    const brainGlow = ell(g, 0, -1626, 120, 90, `url(#${id}-bglow)`, { opacity: 0 });
    HE.radGrad(defs, id + "-bglow", [[0, "#ff9fb6", 0.55], [1, "#ff9fb6", 0]]);
    // the person's eyes (front view) and mouth
    const eyesG = K.g(g);
    const pEyes = [-1, 1].map((s) => ({ w: ell(eyesG, s * 34, -1540, 15, 12, "#ffffff", { opacity: 0.9 }), p: circ(eyesG, s * 34, -1540, 7, "#1c1233"), sp: path(eyesG, "", "none", { stroke: "#1c1233", "stroke-width": 3, opacity: 0 }), s }));
    const pMouth = tube(eyesG, "M -18 -1494 Q 0 -1486 18 -1494", "#7a3040", 4, { opacity: 0.8 });
    // the vessels
    const vessels = K.g(g), veinsG = K.g(vessels), artsG = K.g(vessels);
    const V = (gg, d, c, w) => ({ d, c, w, edge: tube(gg, d, mix(c, "#2a0a1e", 0.4), w + 5), body: tube(gg, d, c, w), hi: tube(gg, d, mix(c, "#ffffff", 0.45), Math.max(1.5, w * 0.22), { opacity: 0.7 }) });
    const vein = (d, w, pool = 0) => Object.assign(V(veinsG, d, C.poor, w), { pool });
    const art = (d, w, head = 0) => Object.assign(V(artsG, d, C.rich, w), { head });
    const veins = [
      vein("M -44 -1500 C -44 -1440 -38 -1392 -28 -1336", 9),                                        // jugulars
      vein("M 44 -1500 C 46 -1440 40 -1384 -24 -1338", 9),
      vein("M -30 -1336 C -32 -1290 -28 -1250 -20 -1226", 14),                                       // superior vena cava
      vein("M -22 -860 C -26 -980 -28 -1100 -22 -1196", 16, 0.6),                                    // inferior vena cava
      vein("M -102 -82 C -110 -300 -104 -520 -102 -700 C -100 -780 -70 -840 -22 -862", 11, 1),       // leg veins
      vein("M 102 -82 C 110 -300 104 -520 102 -700 C 100 -780 70 -840 -18 -862", 11, 1),
      vein("M -120 -470 C -128 -400 -126 -300 -118 -200", 7, 1), vein("M 120 -470 C 128 -400 126 -300 118 -200", 7, 1),
      vein("M -90 -1010 C -40 -1040 0 -960 40 -1000 C 70 -1030 90 -980 70 -940 C 40 -900 -10 -930 -22 -960", 9, 1),   // belly veins
      vein("M -70 -940 C -40 -900 0 -930 30 -890", 7, 1),
    ];
    const arts = [
      art("M 6 -1248 C 0 -1300 20 -1340 48 -1344 C 80 -1346 92 -1316 88 -1270 C 84 -1200 38 -1060 30 -1000 L 14 -870", 13),   // aorta
      art("M 14 -870 C 40 -840 80 -790 84 -700 C 88 -520 84 -300 80 -90", 10),                              // leg arteries
      art("M 14 -870 C -20 -840 -60 -790 -64 -700 C -68 -520 -72 -300 -78 -90", 10),
      art("M 40 -1342 C 44 -1400 40 -1452 50 -1498 C 62 -1528 64 -1552 46 -1572", 8, 1),                   // carotids (around the eyes)
      art("M 12 -1342 C 0 -1400 -40 -1452 -50 -1498 C -62 -1528 -64 -1552 -46 -1572", 8, 1),
      art("M 74 -1338 C 120 -1350 170 -1340 200 -1310", 7), art("M 20 -1342 C -40 -1360 -150 -1350 -196 -1310", 7),
    ];
    // sample every vessel once (browser path API), for the moving cells
    const sample = (p) => { const L = p.body.getTotalLength(), pts = []; for (let k = 0; k <= 80; k++) { const q = p.body.getPointAtLength((L * k) / 80); pts.push([q.x, q.y]); } return { L, pts }; };
    const at = (S2, u) => { u = ((u % 1) + 1) % 1; const x = u * 80, i = Math.min(79, Math.floor(x)), r = x - i, a = S2.pts[i], b = S2.pts[i + 1]; return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]; };
    [...veins, ...arts].forEach((v) => { v.S = sample(v); });
    const cellsG = K.g(vessels), cells = [];
    const Rn = K.rng(31);
    [...arts.map((v) => [v, 1]), ...veins.map((v) => [v, -1])].forEach(([v, dir]) => {
      const n = Math.max(2, Math.round(v.S.L / 70));
      for (let k = 0; k < n; k++) cells.push({ v, dir, u0: k / n + Rn() * 0.3 / n, c: ell(cellsG, 0, 0, 7, 4.5, dir > 0 ? "#ff8a80" : "#b5669a", { opacity: 0.95 }) });
    });
    // pooled blood: soft magenta glows on the belly and the legs
    const poolGrad = HE.radGrad(defs, id + "-pool", [[0, "#ff5fae", 0.55], [0.6, "#c04a8e", 0.18], [1, "#c04a8e", 0]]);
    const pools = [ell(g, 0, -980, 150, 110, poolGrad, { opacity: 0 }), ell(g, -96, -330, 70, 300, poolGrad, { opacity: 0 }), ell(g, 96, -330, 70, 300, poolGrad, { opacity: 0 })];
    g.insertBefore(pools[0], vessels); g.insertBefore(pools[1], vessels); g.insertBefore(pools[2], vessels);
    // the heart
    const heartG = K.g(g, { transform: "translate(18,-1214) scale(0.36)" }), heart = HE.heart(heartG, { prefix: id + "h" });
    // pressure sensors (carotid sinus x2, aortic arch) and nerves to the brainstem, then to the heart and vessels
    const sens = [[44, -1468], [-44, -1468], [50, -1354]].map(([x, y]) => {
      const sg = K.g(g, { transform: `translate(${x},${y})` });
      const halo = circ(sg, 0, 0, 26, "#ffd84a", { opacity: 0 }), ring = circ(sg, 0, 0, 13, "none", { stroke: "#ffe58a", "stroke-width": 4 }), dot = circ(sg, 0, 0, 7, "#ffd84a");
      return { sg, halo, ring, dot, x, y };
    });
    const nervesG = K.g(g);
    const nUp = [tube(nervesG, "M 44 -1468 C 34 -1494 16 -1508 -2 -1520", "#ffe58a", 4, { opacity: 0 }), tube(nervesG, "M -44 -1468 C -30 -1494 -14 -1508 -2 -1520", "#ffe58a", 4, { opacity: 0 }),
      tube(nervesG, "M 50 -1354 C 58 -1410 30 -1478 -2 -1520", "#ffe58a", 4, { opacity: 0 })];
    const nDown = [tube(nervesG, "M -2 -1520 C -40 -1440 -60 -1320 0 -1230", "#ffb347", 5, { opacity: 0 }), tube(nervesG, "M -2 -1520 C 10 -1300 6 -1000 4 -860 C 2 -700 -60 -500 -90 -300", "#ffb347", 5, { opacity: 0 }),
      tube(nervesG, "M 4 -860 C 20 -700 70 -500 92 -300", "#ffb347", 5, { opacity: 0 })];
    [...nUp, ...nDown].forEach((n) => { const L = n.getTotalLength(), pts = []; for (let k = 0; k <= 40; k++) { const q = n.getPointAtLength((L * k) / 40); pts.push([q.x, q.y]); } n.S = { L, pts }; n.setAttribute("stroke-dasharray", `${f(L)} ${f(L)}`); n.setAttribute("stroke-dashoffset", f(L)); });
    const nAt = (S2, u) => { const x = clamp(u) * 40, i = Math.min(39, Math.floor(x)), r = x - i, a = S2.pts[i], b = S2.pts[i + 1]; return [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]; };
    const sparks = [...nUp, ...nDown].map(() => circ(nervesG, 0, 0, 11, "#fff6c4", { opacity: 0 }));
    // muscle bands on the arteries (they tighten on "squeeze")
    const bandsG = K.g(g), bands = [];
    arts.slice(0, 3).forEach((v) => { for (let k = 1; k < 6; k++) { const p0 = at(v.S, k / 6), p1 = at(v.S, k / 6 + 0.01), a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); bands.push({ v, p0, a, el: tube(bandsG, "", "#ffd0c0", 3.5, { opacity: 0 }) }); } });
    const api = { g, heart, sens, brainG, pools, at: (name) => ({ heart: [18, -1214], brain: [0, -1626], neck: [36, -1452], chest: [64, -1336], belly: [0, -960], legs: [0, -420], eyes: [0, -1540], feet: [0, -40] })[name] };
    api.set = (st = {}) => {
      const t = st.t ?? 0, pool = clamp(st.pool ?? 0), sq = clamp(st.squeeze ?? 0), hf = clamp(st.headFlow ?? 1);
      heart.set({ c: st.beat ?? 0 });
      veins.forEach((v) => {
        const w = v.w * (1 + 0.95 * pool * v.pool) * (1 - 0.18 * sq * v.pool);
        v.edge.setAttribute("stroke-width", f(w + 5)); v.body.setAttribute("stroke-width", f(w)); v.hi.setAttribute("stroke-width", f(Math.max(1.5, w * 0.22)));
        v.body.setAttribute("stroke", v.pool ? mix(C.poor, "#c04a8e", 0.55 * pool) : C.poor);
      });
      arts.forEach((v) => {
        const w = v.w * (1 - 0.22 * sq) * (v.head ? 0.8 + 0.2 * hf : 1);
        v.edge.setAttribute("stroke-width", f(w + 5)); v.body.setAttribute("stroke-width", f(w));
        v.body.setAttribute("stroke", v.head ? mix("#8a6070", C.rich, 0.35 + 0.65 * hf) : C.rich);
      });
      pools.forEach((p) => p.setAttribute("opacity", f(pool * (0.75 + 0.25 * Math.sin(t * 2.2)))));
      const fl = st.flow ?? 1;
      cells.forEach((c, k) => {
        const head = c.v.head, sp = (c.dir > 0 ? 0.32 : 0.18) * fl * (head ? 0.25 + 0.75 * hf : 1) * (c.v.pool ? 1 - 0.75 * pool : 1);
        const u = c.u0 + c.dir * 0 + t * sp * (c.dir > 0 ? 1 : 1);
        const p = at(c.v.S, c.dir > 0 ? u : u);
        c.c.setAttribute("cx", f(p[0])); c.c.setAttribute("cy", f(p[1]));
        c.c.setAttribute("opacity", f(head ? 0.25 + 0.7 * hf * (k % 3 ? 1 : 0.6) : 0.95));
      });
      bands.forEach((b) => {
        const w = 9 * (1 + 0.3 * sq), dx = Math.cos(b.a + Math.PI / 2) * w, dy = Math.sin(b.a + Math.PI / 2) * w;
        b.el.setAttribute("d", `M ${f(b.p0[0] - dx)} ${f(b.p0[1] - dy)} L ${f(b.p0[0] + dx)} ${f(b.p0[1] + dy)}`); b.el.setAttribute("opacity", f(0.9 * sq));
      });
      const sA = clamp(st.sensors ?? 0);
      sens.forEach((s, k) => {
        const p = 0.5 + 0.5 * Math.sin(t * 9 + k);
        s.halo.setAttribute("opacity", f(sA * (0.35 + 0.4 * p))); s.halo.setAttribute("r", f(22 + 10 * p * sA));
        s.dot.setAttribute("fill", mix("#ffd84a", "#ff5a5f", sA * (0.5 + 0.5 * p)));
      });
      const sig = st.sig ?? 0;
      nUp.forEach((n, k) => { const u = clamp(sig * 2); n.setAttribute("stroke-dashoffset", f(n.S.L * (1 - u))); n.setAttribute("opacity", u > 0 ? 0.95 : 0); const p = nAt(n.S, u); sparks[k].setAttribute("cx", f(p[0])); sparks[k].setAttribute("cy", f(p[1])); sparks[k].setAttribute("opacity", u > 0 && u < 1 ? 1 : 0); });
      nDown.forEach((n, k) => { const u = clamp(sig * 2 - 1); n.setAttribute("stroke-dashoffset", f(n.S.L * (1 - u))); n.setAttribute("opacity", u > 0 ? 0.95 : 0); const p = nAt(n.S, u); sparks[3 + k].setAttribute("cx", f(p[0])); sparks[3 + k].setAttribute("cy", f(p[1])); sparks[3 + k].setAttribute("opacity", u > 0 && u < 1 ? 1 : 0); });
      // the brain: dims when its supply dips; optional face
      const bd = clamp(st.brainDim ?? 0);
      brainBody.setAttribute("opacity", f(1 - 0.35 * bd)); brainGlow.setAttribute("opacity", f((1 - bd) * (st.brainGlow ?? 0)));
      const bf = st.brainFace;
      bFace.setAttribute("opacity", bf ? 1 : 0);
      if (bf) {
        const dz = clamp(bf.dizzy || 0), m = bf.mood ?? 0.5;
        bEyes.forEach((e, k) => {
          e.w.setAttribute("opacity", f(1 - dz)); e.p.setAttribute("opacity", f(1 - dz));
          e.p.setAttribute("cx", f(e.s * 26 + 3 * (bf.look?.[0] || 0))); e.p.setAttribute("cy", f(-1612 + 3 * (bf.look?.[1] || 0)));
          let d = ""; const cx = e.s * 26, cy = -1614;
          for (let a = 0; a < Math.PI * 4; a += 0.3) { const r = 1 + a * 1.1; d += `${d ? " L" : "M"} ${f(cx + Math.cos(a + t * 7 * e.s) * r)} ${f(cy + Math.sin(a + t * 7 * e.s) * r)}`; }
          e.sp.setAttribute("d", d); e.sp.setAttribute("opacity", f(dz));
        });
        bMouth.setAttribute("d", `M -16 -1590 Q 0 ${f(-1590 + 12 * m)} 16 -1590`);
      }
      // the person's eyes: squint (eyes < 1) and dizzy spirals (swirl)
      const eo = clamp(st.eyes ?? 1), sw = clamp(st.swirl ?? 0);
      pEyes.forEach((e) => {
        const cx = e.s * 34, cy = -1540;
        e.w.setAttribute("ry", f(12 * Math.max(0.18, eo))); e.p.setAttribute("r", f(7 * Math.max(0.2, eo)));
        e.p.setAttribute("opacity", f(eo > 0.3 ? 1 - sw : 0));
        let d = ""; for (let a = 0; a < Math.PI * 4; a += 0.3) { const r = 1 + a * 0.95; d += `${d ? " L" : "M"} ${f(cx + Math.cos(a + t * 7 * e.s) * r)} ${f(cy + Math.sin(a + t * 7 * e.s) * r)}`; }
        e.sp.setAttribute("d", d); e.sp.setAttribute("opacity", f(sw));
      });
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ an artery in cross-section: the muscle ring
  /* Centred on (0, 0). Eight smooth-muscle cells with faces hold the wall. set({ sq 0..1 (squeezing), awake 0..1,
     t }): asleep they slump with "z"s; awake they open their eyes; squeezing they pull the wall in. */
  DZ.ring = (parent, o = {}) => {
    const g = K.g(parent), R0 = o.r ?? 150, N = 8;
    const wallOut = circ(g, 0, 0, R0 + 46, "#ffb3a8"), wall = circ(g, 0, 0, R0 + 30, "#f08a80"), lumen = circ(g, 0, 0, R0, "#7a1530");
    const lumHi = circ(g, -R0 * 0.3, -R0 * 0.3, R0 * 0.35, "#a8304a", { opacity: 0.6 });
    const rbcs = [];
    for (let k = 0; k < 7; k++) { const r = HE.rbc(g, 26, 0.6); r.set(1); rbcs.push({ r, a: (k / 7) * 6.28, d: 0.25 + (k % 3) * 0.22 }); }
    const mus = [];
    for (let k = 0; k < N; k++) {
      const mg = K.g(g), body = path(mg, "", "#e0574f"), hi = path(mg, "", "#ff8a7a", { opacity: 0.7 });
      const eyes = [-1, 1].map((s) => ({ w: ell(mg, 0, 0, 6, 7, "#ffffff"), p: circ(mg, 0, 0, 3.4, "#1c1233"), lid: tube(mg, "", "#8a2a2a", 3) , s }));
      const mouth = tube(mg, "", "#6a1a24", 2.6);
      const zz = el("text", { "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 30, fill: "#ffffff", opacity: 0 }, g); zz.textContent = "z";
      mus.push({ mg, body, hi, eyes, mouth, zz, a: (k / N) * Math.PI * 2 - Math.PI / 2 });
    }
    const api = { g };
    api.set = (st = {}) => {
      const sq = clamp(st.sq ?? 0), aw = clamp(st.awake ?? 0), t = st.t ?? 0, R = R0 * (1 - 0.32 * sq);
      lumen.setAttribute("r", f(R)); wall.setAttribute("r", f(R + 30 + 8 * sq)); wallOut.setAttribute("r", f(R + 46 + 10 * sq));
      lumHi.setAttribute("cx", f(-R * 0.3)); lumHi.setAttribute("cy", f(-R * 0.3)); lumHi.setAttribute("r", f(R * 0.35));
      rbcs.forEach((b, k) => { const a = b.a + t * 0.9, rr = R * b.d; b.r.g.setAttribute("transform", `translate(${f(Math.cos(a) * rr)},${f(Math.sin(a) * rr)}) rotate(${f(a * 57 + 30 * k)}) scale(${f(1 - 0.2 * sq)})`); });
      mus.forEach((m, k) => {
        const slump = (1 - aw) * 0.22 * Math.sin(k * 1.7 + 0.5), a = m.a + slump * 0.3, rr = R + 58 + 6 * sq;
        const x = Math.cos(a) * rr, y = Math.sin(a) * rr, rot = a / D2R + 90;
        m.mg.setAttribute("transform", `translate(${f(x)},${f(y)}) rotate(${f(rot + (1 - aw) * 12 * Math.sin(k))})`);
        const L = 64 * (1 - 0.18 * sq), W = 22 * (1 + 0.35 * sq);
        m.body.setAttribute("d", `M ${f(-L)} 0 Q ${f(-L * 0.5)} ${f(-W)} 0 ${f(-W)} Q ${f(L * 0.5)} ${f(-W)} ${f(L)} 0 Q ${f(L * 0.5)} ${f(W)} 0 ${f(W)} Q ${f(-L * 0.5)} ${f(W)} ${f(-L)} 0 Z`);
        m.hi.setAttribute("d", `M ${f(-L * 0.6)} ${f(-W * 0.35)} Q 0 ${f(-W * 0.85)} ${f(L * 0.6)} ${f(-W * 0.35)}`); m.hi.setAttribute("fill", "none"); m.hi.setAttribute("stroke", "#ff9a8a"); m.hi.setAttribute("stroke-width", 4);
        m.eyes.forEach((e) => {
          const ex = e.s * 12, ey = -3, open = aw;
          e.w.setAttribute("cx", f(ex)); e.w.setAttribute("cy", f(ey)); e.w.setAttribute("ry", f(7 * Math.max(0.1, open))); e.w.setAttribute("opacity", open > 0.15 ? 1 : 0);
          e.p.setAttribute("cx", f(ex)); e.p.setAttribute("cy", f(ey + 1)); e.p.setAttribute("opacity", open > 0.3 ? 1 : 0);
          e.lid.setAttribute("d", open < 0.3 ? `M ${f(ex - 6)} ${f(ey)} Q ${f(ex)} ${f(ey + 4)} ${f(ex + 6)} ${f(ey)}` : `M ${f(ex - 7)} ${f(ey - 8 - 2 * sq)} L ${f(ex + 7)} ${f(ey - 6 + (e.s > 0 ? 2 : -2) * sq)}`);
          e.lid.setAttribute("opacity", open < 0.3 || sq > 0.2 ? 1 : 0);
        });
        m.mouth.setAttribute("d", sq > 0.2 ? `M -7 9 L 7 9` : aw > 0.5 ? `M -6 8 Q 0 12 6 8` : `M -4 9 Q 0 7 4 9`);
        const zu = ((t * 0.6 + k * 0.13) % 1);
        m.zz.setAttribute("x", f(x * 1.18 + 16 * zu)); m.zz.setAttribute("y", f(y * 1.18 - 40 * zu)); m.zz.setAttribute("opacity", f((1 - aw) * Math.sin(zu * Math.PI) * (k % 2 ? 1 : 0)));
        m.zz.setAttribute("font-size", f(22 + 14 * zu));
      });
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ the savanna at sunset
  DZ.savanna = (S, o = {}) => {
    const Rn = K.rng(o.seed ?? 5), GY = o.groundY ?? 1500, X0 = -900, X1 = 2200;
    rect(S.far, X0, -600, X1 - X0, 2600, HE.linGrad(S.defs, S.p + "-sky", ["#2d2a78", "#6b3f95", "#c4567f", "#ff8a5c", "#ffc46b"]));
    const sx = o.sun?.[0] ?? 760, sy = o.sun?.[1] ?? 1180;
    KO.glow(S.far, { x: sx, y: sy, r: 700, color: "warm", p: S.p, core: 0, k: 0.85 });
    circ(S.far, sx, sy, 130, "#fff0b8"); circ(S.far, sx, sy, 112, "#ffe08a");
    const clouds = [];
    for (let k = 0; k < 6; k++) { const cg = K.g(S.far), x = X0 + 200 + k * 520 + Rn() * 120, y = 240 + Rn() * 420, w = 240 + Rn() * 220; ell(cg, x, y, w, 26 + Rn() * 12, "#ffb38a", { opacity: 0.55 }); ell(cg, x - w * 0.2, y - 18, w * 0.55, 22, "#ffd0a8", { opacity: 0.5 }); clouds.push({ cg, sp: 4 + Rn() * 6 }); }
    const hill = (lay, y, amp, col, seed) => { const R2 = K.rng(seed); let d = `M ${X0} ${y}`; for (let x = X0; x <= X1; x += 120) d += ` L ${x} ${f(y - amp * (0.5 + 0.5 * Math.sin(x * 0.004 + seed)) - R2() * amp * 0.2)}`; path(lay, d + ` L ${X1} 2600 L ${X0} 2600 Z`, col); };
    hill(S.far, GY - 160, 120, "#9a4f86", 1); hill(S.far, GY - 90, 90, "#7a3f78", 2);
    const acacia = (lay, x, y, s, col) => {
      const tg = K.g(lay, { transform: `translate(${f(x)},${f(y)}) scale(${f(s)})` });
      tube(tg, "M 0 0 C 4 -60 -6 -120 10 -180", col, 16); tube(tg, "M 6 -150 C 30 -190 70 -210 110 -220", col, 9); tube(tg, "M 4 -140 C -30 -180 -70 -200 -110 -206", col, 9);
      ell(tg, 0, -226, 190, 34, col); ell(tg, -70, -244, 110, 28, col); ell(tg, 80, -240, 120, 28, col);
    };
    acacia(S.far, -200, GY - 120, 0.8, "#5c2c62"); acacia(S.far, 1180, GY - 100, 0.7, "#5c2c62");
    acacia(S.mid, 120, GY - 30, 1.4, "#3d1d4a"); acacia(S.mid, 1500, GY - 20, 1.6, "#3d1d4a");
    const birds = [];
    for (let k = 0; k < 7; k++) birds.push({ el: tube(S.far, "", "#3d1d4a", 4), x: X0 + Rn() * 900, y: 380 + Rn() * 300, sp: 30 + Rn() * 20, ph: Rn() * 6 });
    rect(S.act, X0, GY, X1 - X0, 1200, HE.linGrad(S.defs, S.p + "-grass", ["#c98b4a", "#a8683c", "#7a4630"]));
    for (let k = 0; k < 140; k++) { const x = X0 + Rn() * (X1 - X0), y = GY + 10 + Rn() * 500, h = 20 + Rn() * 40; tube(S.act, `M ${f(x)} ${f(y)} q ${f(-6 + Rn() * 12)} ${f(-h / 2)} ${f(-4 + Rn() * 8)} ${f(-h)}`, Rn() < 0.5 ? "#e0a65a" : "#b9783e", 4, { opacity: 0.8 }); }
    const wx = o.water?.[0] ?? 820, wy = GY + 60;
    ell(S.act, wx, wy, 360, 56, "#5a5aa8"); ell(S.act, wx, wy - 6, 330, 42, "#7a7ad0");
    const shimmer = [0, 1, 2].map((k) => tube(S.act, "", "#ffd9a8", 5, { opacity: 0.6 }));
    const grassN = [];
    for (let k = 0; k < 16; k++) { const gg = K.g(S.near, { transform: `translate(${f(X0 + 300 + k * 160 + Rn() * 60)},${f(1880 + Rn() * 80)}) scale(${f(1.4 + Rn())})` }); for (let b = 0; b < 5; b++) { const a = -Math.PI / 2 + (b - 2) * 0.28; tube(gg, `M 0 0 Q ${f(Math.cos(a) * 30)} ${f(Math.sin(a) * 60)} ${f(Math.cos(a) * 44)} ${f(Math.sin(a) * 130)}`, "#5a2e2a", 10); } grassN.push(gg); }
    return {
      groundY: GY,
      update: (t) => {
        clouds.forEach((c) => c.cg.setAttribute("transform", `translate(${f(c.sp * t)},0)`));
        birds.forEach((b) => { const x = b.x + b.sp * t, y = b.y + 8 * Math.sin(t + b.ph), fl = 10 * Math.sin(t * 7 + b.ph); b.el.setAttribute("d", `M ${f(x - 16)} ${f(y - fl)} Q ${f(x - 8)} ${f(y - 4)} ${f(x)} ${f(y)} Q ${f(x + 8)} ${f(y - 4)} ${f(x + 16)} ${f(y - fl)}`); });
        shimmer.forEach((s, k) => { const u = (t * 0.3 + k / 3) % 1, x = wx - 220 + 440 * u; s.setAttribute("d", `M ${f(x)} ${f(wy - 4 + k * 10)} l ${f(60 * Math.sin(u * Math.PI))} 0`); s.setAttribute("opacity", f(0.6 * Math.sin(u * Math.PI))); });
      },
    };
  };

  // ------------------------------------------------------------------ the giraffe (profile, facing +x)
  /* Hooves on y = 0, withers near y -1150, head up to y ~ -2150. api.set({ t, neck (deg: 0 head up, ~100 drinking),
     head (deg, extra nod), splay 0..1 (front legs apart to drink), xray 0..1, socks 0..1, look, blink, smug 0..1 }).
     api.points(): world (group-local) points of the heart and the brain, for the "2 m" bracket. */
  DZ.giraffe = (parent, o = {}) => {
    const g = K.g(parent), id = o.prefix || `dzgf${++uid}`, defs = el("defs", {}, g), Rn = K.rng(o.seed ?? 9);
    const COAT = "#f3d49a", PATCH = "#b8662e", PATCH2 = "#9a4f22", HOOF = "#4a2a1a", DARK = "#7a4120";
    const T = KH.taper;
    // legs: [hip/shoulder, joint 1, joint 2, hoof]; far pair first (darker), drawn under the body
    const legs = [];
    const mkLeg = (near, pts) => {
      const lg = K.g(g), c = near ? COAT : "#e2bf82";
      const up = path(lg, "", c), mid = path(lg, "", c), low = path(lg, "", c), hoof = path(lg, "", HOOF);
      const sock = K.g(lg, { opacity: 0 }); const sockB = path(sock, "", "#ffffff"), stripes = [0, 1, 2, 3].map(() => path(sock, "", "#ff5a6a"));
      return { lg, up, mid, low, hoof, sock, sockB, stripes, near, pts };
    };
    const HIND = [[-400, -1010], [-318, -760], [-420, -430], [-404, 0]], FORE = [[210, -980], [190, -790], [212, -430], [214, 0]];
    const shift = (P, dx) => P.map(([x, y]) => [x + dx, y]);
    legs.push(mkLeg(false, [[-360, -1010], [-250, -770], [-330, -430], [-300, 0]]), mkLeg(false, [[170, -980], [120, -800], [90, -430], [84, 0]]));
    const tail = path(g, "", COAT), tuft = path(g, "", "#3a2014");
    // the body
    const bodyG = K.g(g), BD = K.smooth([[300, -1040], [250, -1200], [120, -1262], [-120, -1210], [-380, -1150], [-480, -1080], [-470, -960], [-380, -850], [-120, -830], [140, -840], [280, -900]], true);
    const bcp = el("clipPath", { id: id + "-b" }, defs); path(bcp, BD, "#000");
    path(bodyG, BD, COAT);
    const patches = K.g(bodyG, { "clip-path": `url(#${id}-b)` });
    for (let r = 0; r < 7; r++) for (let c = 0; c < 11; c++) { const x = -500 + c * 80 + (r % 2) * 40 + (Rn() - 0.5) * 18, y = -1280 + r * 70 + (Rn() - 0.5) * 16; path(patches, K.blob(31 + Rn() * 8, 0.18, Rn() * 6, 6, 40 + r * 9 + c), Rn() < 0.5 ? PATCH : PATCH2, { transform: `translate(${f(x)},${f(y)})` }); }
    path(bodyG, K.smooth([[270, -910], [120, -846], [-120, -836], [-380, -856], [-300, -880], [0, -870], [200, -910]], true), "#000000", { opacity: 0.12 });
    legs.push(mkLeg(true, HIND), mkLeg(true, FORE));
    // the neck and head (rotate about the neck base)
    const NB = [230, -1180];
    const neckG = K.g(g), neckIn = K.g(neckG);
    const ND = `M -70 40 C -60 -300 -40 -640 -30 -900 L 34 -900 C 60 -640 90 -300 110 40 Z`;
    const ncp = el("clipPath", { id: id + "-n" }, defs); path(ncp, ND, "#000");
    path(neckIn, ND, COAT);
    const npat = K.g(neckIn, { "clip-path": `url(#${id}-n)` });
    for (let r = 0; r < 13; r++) for (let c = 0; c < 3; c++) path(npat, K.blob(24 + Rn() * 6, 0.18, Rn() * 6, 6, 90 + r * 7 + c), Rn() < 0.5 ? PATCH : PATCH2, { transform: `translate(${f(-64 + c * 52 + (r % 2) * 24)},${f(20 - r * 72)})` });
    for (let k = 0; k < 20; k++) tube(neckIn, `M ${f(-62 + k * 1.6)} ${f(10 - k * 46)} l -26 -14`, DARK, 9);                                   // the mane
    // the head group, at the top of the neck
    const headG = K.g(neckIn, { transform: "translate(0,-900)" }), headIn = K.g(headG);
    path(headIn, K.smooth([[-50, 10], [-60, -40], [-20, -76], [60, -70], [150, -40], [196, -6], [190, 30], [130, 44], [40, 40]], true), COAT);
    path(headIn, K.smooth([[120, -30], [196, -6], [190, 30], [130, 40]], true), "#e8c084");
    [[-18, -70, -8], [14, -74, 6]].forEach(([x, y, r]) => { tube(headIn, `M ${x} ${y} l ${r} -66`, "#d9a860", 13); circ(headIn, x + r, y - 70, 14, "#3a2014"); });
    path(headIn, K.smooth([[-30, -54], [-90, -80], [-110, -60], [-60, -36]], true), "#e8c084");
    const eye = ell(headIn, 64, -32, 13, 14, "#1c1233"), eyeHi = circ(headIn, 68, -37, 4, "#ffffff"), lid = path(headIn, "", COAT);
    tube(headIn, "M 48 -50 q 18 -10 34 0", "#3a2014", 4);
    ell(headIn, 178, -4, 8, 5, "#7a4a30"); const mouth = tube(headIn, "", "#7a4a30", 4);
    for (let k = 0; k < 4; k++) path(headIn, K.blob(10 + k, 0.2, k, 6, 300 + k), PATCH, { transform: `translate(${-10 + k * 26},${-30 + (k % 2) * 18})`, opacity: 0.85 });
    // X-ray: the heart in the chest, the artery up the neck, the brain in the head
    const xr = K.g(g, { opacity: 0 });
    const heartG = K.g(xr, { transform: "translate(170,-1010) scale(0.46)" }), heart = HE.heart(heartG, { prefix: id + "h" });
    const artBack = tube(xr, "", "#7a1530", 22), art = tube(xr, "", "#e23a48", 14), artHi = tube(xr, "", "#ff9a90", 4, { opacity: 0.7 });
    const brainX = K.g(xr); path(brainX, K.blob(42, 0.12, 2, 9, 77, 1.2, 0.85), "#f2a3b5"); tube(brainX, "M -26 -6 q 10 -10 20 0 t 20 0", "#c86a85", 4);
    const pulse = circ(xr, 0, 0, 12, "#fff1c4", { opacity: 0 });
    const api = { g, heart };
    let cache = {};
    api.set = (st = {}) => {
      const t = st.t ?? 0, nk = (st.neck ?? 8) * D2R, sp = clamp(st.splay ?? 0), xa = clamp(st.xray ?? 0), so = clamp(st.socks ?? 0);
      const breath = 4 * Math.sin(t * 1.6);
      bodyG.setAttribute("transform", `translate(0,${f(breath * 0.3)})`);
      // legs: three segments each; the compression socks cover the cannon bone, from just under the knee/hock
      legs.forEach((L) => {
        const [a, b, c, d] = L.pts.map(([x, y], i) => [x, y + (i === 0 ? breath * 0.3 : 0)]), w = L.near ? 1 : 0.92;
        L.up.setAttribute("d", T(a, 58 * w, b, 34 * w)); L.mid.setAttribute("d", T(b, 32 * w, c, 22 * w)); L.low.setAttribute("d", T(c, 22 * w, [d[0], d[1] - 30], 17 * w));
        L.hoof.setAttribute("d", `M ${f(d[0] - 26)} ${f(d[1])} L ${f(d[0] + 30)} ${f(d[1])} L ${f(d[0] + 20)} ${f(d[1] - 36)} L ${f(d[0] - 20)} ${f(d[1] - 36)} Z`);
        L.sock.setAttribute("opacity", so > 0.01 ? 1 : 0);
        const top = [c[0] + (d[0] - c[0]) * (0.08 + 0.9 * (1 - so)), c[1] + 30 + (d[1] - 60 - c[1]) * (1 - so)], bot = [d[0], d[1] - 40];
        L.sockB.setAttribute("d", so > 0.01 ? T(top, 26 * w, bot, 21 * w) : "");
        L.stripes.forEach((p, j) => { const u = 0.15 + j * 0.22, a2 = [top[0] + (bot[0] - top[0]) * u, top[1] + (bot[1] - top[1]) * u], b2 = [top[0] + (bot[0] - top[0]) * (u + 0.09), top[1] + (bot[1] - top[1]) * (u + 0.09)]; p.setAttribute("d", so > 0.4 ? T(a2, 25.5 * w, b2, 25 * w) : ""); });
      });
      const sw = 10 * Math.sin(t * 1.3);
      tail.setAttribute("d", T([-470, -1090], 13, [-494 + sw, -700], 6)); tuft.setAttribute("d", K.smooth([[-508 + sw, -720], [-474 + sw, -720], [-482 + sw * 1.2, -610], [-504 + sw * 1.2, -616]], true));
      // the neck rotates about its base; the head nods
      const nb = [NB[0], NB[1] + breath * 0.3];
      neckG.setAttribute("transform", `translate(${f(nb[0])},${f(nb[1])}) rotate(${f(nk / D2R + 12)})`);
      headG.setAttribute("transform", `translate(0,-900) rotate(${f(-(st.neck ?? 8) * 0.55 + (st.head ?? 0))})`);
      const bl = st.blink ?? 0;
      lid.setAttribute("d", `M 48 -48 L 80 -48 L 80 ${f(-48 + 30 * bl - 8 * (st.smug ?? 0))} Q 64 ${f(-44 + 30 * bl - 8 * (st.smug ?? 0))} 48 ${f(-48 + 30 * bl - 8 * (st.smug ?? 0))} Z`);
      mouth.setAttribute("d", `M 150 22 Q 170 ${f(26 + 8 * (st.smug ?? 0))} 186 18`);
      // X-ray: heart at (150, -930) in the body; brain in the head (local (60, -20) of the head group)
      xr.setAttribute("opacity", f(xa));
      heart.set({ c: HE.lubdub(t, 50) });
      const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
      const na = nk + 12 * D2R, ha = (-(st.neck ?? 8) * 0.55 + (st.head ?? 0)) * D2R;
      const headPt = (p) => { const q = rot(p, ha); const r = rot([q[0], q[1] - 900], na); return [nb[0] + r[0], nb[1] + r[1]]; };
      const neckPt = (p) => { const r = rot(p, na); return [nb[0] + r[0], nb[1] + r[1]]; };
      const brain = headPt([40, -26]), hp = [170, -1010 + breath * 0.3];
      brainX.setAttribute("transform", `translate(${f(brain[0])},${f(brain[1])}) rotate(${f((na + ha) / D2R)})`);
      const n0 = neckPt([20, 20]), n1 = neckPt([0, -450]), n2 = neckPt([4, -880]);
      const ad = `M ${f(hp[0])} ${f(hp[1] - 40)} C ${f(hp[0] + 10)} ${f(hp[1] - 120)} ${f(n0[0])} ${f(n0[1])} ${f(n0[0])} ${f(n0[1])} Q ${f(n1[0])} ${f(n1[1])} ${f(n2[0])} ${f(n2[1])} L ${f(brain[0])} ${f(brain[1])}`;
      [artBack, art, artHi].forEach((p) => p.setAttribute("d", ad));
      const pu = ((t * 0.8) % 1), pl = DZ.poly([[hp[0], hp[1] - 40], n0, n1, n2, brain]), pp = pl.at(pu);
      pulse.setAttribute("cx", f(pp[0])); pulse.setAttribute("cy", f(pp[1])); pulse.setAttribute("opacity", f(xa * Math.sin(pu * Math.PI)));
      cache = { heart: hp, brain, nb };
    };
    api.points = () => cache;
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ a height chart on a wall
  DZ.heightChart = (parent, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(o.x ?? 0)},${f(o.y ?? 0)})` }), H = o.h ?? 900;
    rect(g, -40, -H, 80, H, "#fff6d8", 10); rect(g, -40, -H, 12, H, "#ffe29a", 6);
    for (let k = 0; k <= 18; k++) { const y = -k * (H / 18); tube(g, `M -40 ${f(y)} L ${k % 2 ? -14 : 0} ${f(y)}`, "#c98a3a", k % 2 ? 3 : 5); }
    const mark = K.g(g); path(mark, "M 40 0 L 70 -16 L 70 16 Z", "#ff5a6a"); rect(mark, 70, -16, 60, 32, "#ff5a6a", 8);
    return { g, set: (y) => mark.setAttribute("transform", `translate(0,${f(y)})`) };
  };
})();
