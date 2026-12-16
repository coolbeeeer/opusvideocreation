/* Sun-never-set film kit (window.SUN = SN). Load after kit-asteroid.js (it uses kit, kit-rig, kit-ocean, kit-rogue).
   The channel's flat style: no outlines, 2-3 tones per object (base, a deeper shade, a small highlight), a flat rim on
   the side facing the light, glow only on things that give light, and a camera that never stops drifting.
   Everything is a pure function of time (built once, redrawn from numbers; no randomness at render time).
   Colour rule for this film: white-gold heat for the day side (#fff2c2, #ffd23f, ochre ground #e0b064), deep indigo and
   frost for the night side (#06123a, #dbe6fa), coral and amber for the twilight ring (#ff8a5c, #ffc58a), green only for
   life. Pills: yellow = numbers, teal = mechanism, cream = names, orange = the day side, blue = the night side. */
(function () {
  const K = window.KIT, RO = window.ROGUE, RG = window.RIG, KO = window.OCEAN, f = K.f, cl = RO.cl, f4 = RO.f4;
  const SN = (window.SUN = {});
  SN.C = {
    ocean: "#3a88d8", oceanDeep: "#1f5fa6", oceanHi: "#5fb0ff",
    land: "#6cc46e", landSh: "#3f9d55", landHi: "#9be08a",
    sand: "#e0b064", sandSh: "#c48a44", sandHi: "#f3cf86", rock: "#b0784a",
    night: "#06123a", rim: "#bfe6ff", ring: "#ff8a5c", ringHi: "#ffc58a",
    ice: "#eef3ff", iceSh: "#c9d6f2", cloud: "#f4f8ff",
  };
  const D2R = Math.PI / 180;

  // ------------------------------------------------------------------ the globe
  /* Earth (or another world), centred on 0,0. o: r, p, seed, c (colour overrides), clouds (count), today (false hides
     today's continents), belt (the no-spin geography: a land belt round the middle, oceans at both poles), eye (Proxima:
     an ice world with an ocean under its star), towns (lights along the twilight band).
     set({ light [lx, ly] toward the star, lit (0..1 of the disc lit), geo (0..1 the belt rises out of the sea from the
     equator outward and today's continents fade), bulge (0..1 the equatorial water bulge beyond the edge, exaggerated),
     ring (0..1 the twilight band glows), towns (0..1), spin (px the surface slides), heat, frost (0..1 tints) }) */
  SN.globe = (parent, o = {}) => {
    const r = o.r ?? 300, id = RO.id(o.p || "gb"), C = Object.assign({}, SN.C, o.c || {}), Rn = K.rng(o.seed ?? 4);
    const g = K.g(parent), defs = K.el("defs", {}, g);
    const RR = r * 1.13, e = r / RR;
    K.el("circle", { r: f(RR), fill: RO.rgrad(defs, id + "-atm", [[0, C.rim, 0.42], [e, C.rim, 0.42], [e + (1 - e) * 0.35, C.rim, 0.14], [1, C.rim, 0]]) }, g);
    const bulge = K.el("ellipse", { cx: 0, cy: 0, rx: f(r), ry: f(r * 0.34), fill: C.ocean }, g);
    const bulgeHi = K.el("ellipse", { cx: 0, cy: 0, rx: f(r), ry: f(r * 0.1), fill: C.oceanHi, opacity: 0.6 }, g);
    const rimC = K.el("circle", { r: f(r), fill: C.rim, opacity: 0.8 }, g);
    K.el("circle", { r: f(r) }, K.el("clipPath", { id: id + "-c" }, defs));
    const body = K.g(g, { "clip-path": `url(#${id}-c)` });
    K.el("circle", { r: f(r + 2), fill: C.ocean }, body);
    K.el("ellipse", { cx: f(-r * 0.1), cy: f(r * 0.1), rx: f(r * 1.05), ry: f(r * 0.95), fill: C.oceanDeep, opacity: 0.35 }, body);
    const slide = K.g(body);
    // today's continents (stylised, not a map)
    const today = K.g(slide);
    if (o.today !== false) {
      [[-0.56, -0.3, 0.3, 0.85, 1.15, 3], [-0.4, 0.34, 0.2, 0.7, 1.35, 5], [0.02, -0.42, 0.2, 1.3, 0.7, 7], [0.1, 0.12, 0.27, 0.8, 1.25, 9],
        [0.56, -0.28, 0.36, 1.35, 0.78, 11], [0.64, 0.44, 0.15, 1.3, 0.85, 13], [-0.95, 0.0, 0.2, 0.7, 1.2, 15], [0.98, 0.05, 0.22, 0.9, 1.1, 17]]
        .forEach(([x, y, s, sx, sy, sd]) => {
          const t = `translate(${f(x * r)},${f(y * r)})`;
          K.el("path", { d: K.blob(s * r, 0.32, sd * 0.7, 10, sd, sx, sy), fill: C.land, transform: t }, today);
          K.el("path", { d: K.blob(s * r * 0.62, 0.3, sd * 0.7 + 1, 9, sd + 40, sx, sy), fill: C.landSh, opacity: 0.8, transform: t + ` translate(${f(s * r * 0.2)},${f(s * r * 0.22)})` }, today);
          K.el("path", { d: K.blob(s * r * 0.34, 0.3, sd * 0.7 + 2, 8, sd + 80, sx, sy), fill: C.landHi, opacity: 0.6, transform: t + ` translate(${f(-s * r * 0.28)},${f(-s * r * 0.3)})` }, today);
        });
      K.el("ellipse", { cx: 0, cy: f(-r * 0.98), rx: f(r * 0.55), ry: f(r * 0.16), fill: C.ice }, today);
      K.el("ellipse", { cx: 0, cy: f(r * 0.99), rx: f(r * 0.6), ry: f(r * 0.17), fill: C.ice }, today);
    }
    // the no-spin geography: deeper polar seas, and a land belt revealed by a band that opens from the equator
    let belt = null, beltClip = null, polar = null;
    const TOP = -0.42, BOT = 0.47, wob = [Rn() * 6, Rn() * 6, Rn() * 6, Rn() * 6];
    if (o.belt) {
      polar = K.g(body, { opacity: 0 });
      K.el("ellipse", { cx: 0, cy: f(-r * 0.95), rx: f(r * 1.1), ry: f(r * 0.45), fill: C.oceanDeep, opacity: 0.8 }, polar);
      K.el("ellipse", { cx: 0, cy: f(r * 0.97), rx: f(r * 1.1), ry: f(r * 0.4), fill: C.oceanDeep, opacity: 0.8 }, polar);
      beltClip = K.el("path", { d: "M 0 0 Z" }, K.el("clipPath", { id: id + "-b" }, defs));
      belt = K.g(body, { "clip-path": `url(#${id}-b)` });
      K.el("rect", { x: f(-r * 1.2), y: f(-r * 0.7), width: f(r * 2.4), height: f(r * 1.4), fill: C.landSh }, belt);
      K.el("rect", { x: f(-r * 1.2), y: f(-r * 0.34), width: f(r * 2.4), height: f(r * 0.72), fill: C.land }, belt);
      // the dry middle, mountains and lakes
      K.el("path", { d: K.smooth([[-1.2, -0.12], [-0.6, -0.2], [-0.1, -0.08], [0.4, -0.22], [1.2, -0.1], [1.2, 0.2], [0.5, 0.26], [0, 0.16], [-0.6, 0.27], [-1.2, 0.18]].map(([x, y]) => [x * r, y * r]), true), fill: C.sand }, belt);
      K.el("path", { d: K.smooth([[-0.8, -0.04], [-0.3, -0.1], [0.2, 0], [0.7, -0.08], [0.7, 0.08], [0.1, 0.12], [-0.4, 0.1]].map(([x, y]) => [x * r, y * r]), true), fill: C.sandHi, opacity: 0.7 }, belt);
      for (let i = 0; i < 9; i++) {
        const x = (-1 + i / 4) * r * 0.95 + (Rn() - 0.5) * r * 0.2, y = (Rn() - 0.5) * r * 0.5, s = r * (0.03 + Rn() * 0.04);
        K.el("path", { d: `M ${f(x - s * 1.4)} ${f(y + s)} L ${f(x)} ${f(y - s * 1.2)} L ${f(x + s * 1.4)} ${f(y + s)} Z`, fill: C.rock, opacity: 0.85 }, belt);
        K.el("path", { d: `M ${f(x - s * 0.45)} ${f(y - s * 0.4)} L ${f(x)} ${f(y - s * 1.2)} L ${f(x + s * 0.45)} ${f(y - s * 0.4)} Z`, fill: "#f6ead0" }, belt);
      }
      [[-0.55, 0.3, 0.05], [0.35, -0.3, 0.04], [0.75, 0.33, 0.035]].forEach(([x, y, s]) => K.el("ellipse", { cx: f(x * r), cy: f(y * r), rx: f(s * r * 1.6), ry: f(s * r), fill: C.ocean }, belt));
    }
    const beltD = (h) => {
      const N = 26, top = [], bot = [];
      for (let i = 0; i <= N; i++) {
        const x = -r * 1.15 + (2.3 * r * i) / N, u = x / r;
        top.push([x, -h * (-TOP / 0.45) * (1 + 0.12 * Math.sin(u * 3.1 + wob[0]) + 0.07 * Math.sin(u * 7.3 + wob[1]))]);
        bot.push([x, h * (BOT / 0.45) * (1 + 0.12 * Math.sin(u * 2.7 + wob[2]) + 0.07 * Math.sin(u * 6.1 + wob[3]))]);
      }
      return K.smooth(top.concat(bot.reverse()), true);
    };
    // the eye (an ocean under the star, on an ice world)
    const eyeG = o.eye ? K.g(body) : null;
    if (eyeG) {
      K.el("circle", { r: f(r * 0.52), fill: C.oceanHi, opacity: 0.7 }, eyeG);
      K.el("circle", { r: f(r * 0.44), fill: C.ocean }, eyeG);
      K.el("circle", { r: f(r * 0.26), fill: C.oceanDeep, opacity: 0.8 }, eyeG);
    }
    // clouds
    const cloudG = K.g(slide);
    for (let i = 0; i < (o.clouds ?? 7); i++) {
      const x = (Rn() * 2 - 1) * r, y = (Rn() * 2 - 1) * r * 0.85, s = r * (0.06 + Rn() * 0.08);
      K.el("path", { d: K.blob(s, 0.3, Rn() * 6, 9, 200 + i, 2.6, 0.55), fill: C.cloud, opacity: 0.85, transform: `translate(${f(x)},${f(y)})` }, cloudG);
    }
    // tints, night, the twilight band, towns
    const heat = K.el("circle", { r: f(r * 0.9), fill: RO.rgrad(defs, id + "-ht", [[0, "#fff2c2", 0.75], [0.45, "#ffb347", 0.35], [1, "#ff9000", 0]]), opacity: 0 }, body);
    const frost = K.el("path", { fill: C.iceSh, "fill-rule": "evenodd", opacity: 0 }, body);
    const BIG = `M ${f(-r * 4)} ${f(-r * 4)} H ${f(r * 4)} V ${f(r * 4)} H ${f(-r * 4)} Z`;
    const sh1 = K.el("path", { fill: C.night, "fill-rule": "evenodd", opacity: o.shadeA ?? 0.6 }, body);
    const sh2 = K.el("path", { fill: C.night, "fill-rule": "evenodd", opacity: o.deepA ?? 0.42 }, body);
    const ringW = K.el("circle", { fill: "none", stroke: C.ring, "stroke-width": f(r * 0.2), opacity: 0 }, body);
    const ringN = K.el("circle", { fill: "none", stroke: C.ringHi, "stroke-width": f(r * 0.06), opacity: 0 }, body);
    const townG = K.g(body), towns = [];
    for (let i = 0; i < (o.towns ?? 0); i++) towns.push({ e: K.el("circle", { r: f(r * (0.012 + Rn() * 0.01)), fill: "#fff1b8", opacity: 0 }, townG), u: (i + 0.5) / (o.towns) - 0.5, j: (Rn() - 0.5) * 0.05, ph: Rn() * 6 });
    const api = { g, r, body, slide, today, belt, defs, id };
    api.set = (s = {}) => {
      const L = s.light || [-1, 0], ll = Math.hypot(L[0], L[1]) || 1, lx = L[0] / ll, ly = L[1] / ll;
      const lit = s.lit ?? 0.5, R1 = r * 1.6, xt = r * (1 - 2 * lit), d1 = xt + R1, d2 = xt - 0.24 * r + R1;
      sh1.setAttribute("d", BIG + " " + RO.circ(lx * d1, ly * d1, R1));
      sh2.setAttribute("d", BIG + " " + RO.circ(lx * d2, ly * d2, R1));
      frost.setAttribute("d", BIG + " " + RO.circ(lx * d1, ly * d1, R1));
      frost.setAttribute("opacity", f(0.5 * cl(s.frost || 0)));
      rimC.setAttribute("transform", `translate(${f(lx * r * 0.035)},${f(ly * r * 0.035)})`);
      rimC.setAttribute("opacity", f(0.8 * Math.min(1, lit * 2)));
      heat.setAttribute("cx", f(lx * r * Math.max(0, 2 * lit - 1) * 0.9)); heat.setAttribute("cy", f(ly * r * Math.max(0, 2 * lit - 1) * 0.9));
      heat.setAttribute("opacity", f(cl(s.heat || 0)));
      const rk = cl(s.ring || 0);
      [ringW, ringN].forEach((c, i) => {
        c.setAttribute("cx", f(lx * (xt - 0.1 * r + R1))); c.setAttribute("cy", f(ly * (xt - 0.1 * r + R1))); c.setAttribute("r", f(R1));
        c.setAttribute("opacity", f(rk * (i ? 0.85 : 0.42)));
      });
      // towns sit on the band, spread along it inside the disc
      const cx = lx * (xt - 0.1 * r + R1), cy = ly * (xt - 0.1 * r + R1), a0 = Math.atan2(-ly, -lx);
      const span = 2 * Math.asin(Math.min(1, (r * 0.96) / R1));
      towns.forEach((q, i) => {
        const a = a0 + q.u * span * 0.92, rr = R1 + q.j * r;
        q.e.setAttribute("cx", f(cx + Math.cos(a) * rr)); q.e.setAttribute("cy", f(cy + Math.sin(a) * rr));
        q.e.setAttribute("opacity", f(cl(s.towns || 0) * cl((s.towns || 0) * towns.length - i) * (0.75 + 0.25 * Math.sin((s.t || 0) * 3 + q.ph))));
      });
      // the bulge and the geography
      const bk = cl(s.bulge || 0);
      bulge.setAttribute("rx", f(r * (1 + 0.11 * bk))); bulge.setAttribute("opacity", f(bk > 0.001 ? 1 : 0));
      bulgeHi.setAttribute("rx", f(r * (1 + 0.1 * bk))); bulgeHi.setAttribute("opacity", f(bk > 0.001 ? 0.6 : 0));
      const gk = cl(s.geo || 0);
      if (belt) {
        beltClip.setAttribute("d", beltD(r * 0.45 * RO.outQ(gk) + 0.001));
        belt.setAttribute("opacity", f(gk > 0.001 ? 1 : 0));
        polar.setAttribute("opacity", f(gk));
      }
      today.setAttribute("opacity", f(1 - RO.ramp(gk, 0.15, 0.75)));
      slide.setAttribute("transform", `translate(${f(s.spin || 0)},0)`);
      if (eyeG) eyeG.setAttribute("transform", `translate(${f(lx * r * (2 * lit - 1) * 0.95)},${f(ly * r * (2 * lit - 1) * 0.95)})`);
    };
    api.set({});
    return api;
  };

  // ------------------------------------------------------------------ the real Earth
  /* Earth from real coastlines (window.EARTH_LAND, Natural Earth 1:50m) in orthographic projection, centred on 0,0.
     o: r, p, seed, clouds (puff count scale, 0 = none), lights (city lights, default true), belt (the no-spin land belt
        overlay, as in SN.globe), towns (count of lights along the twilight band), c (colour overrides).
     set({ lon (centre longitude), lat (tilt toward the viewer), roll (deg), light [lx, ly] (screen direction toward the
        Sun), lit (0..1 share of the disc lit), t (cloud drift, twinkle), cloudDrift (deg/s), heat, frost, ring, towns,
        night (0..1 city lights on), geo (0..1 the belt rises), bulge (0..1), landK (0..1 today's land visible), ice }) */
  const LAND = window.EARTH_LAND || [];
  const CITIES = [ // lon, lat, weight (metro areas, approximate)
    [-74, 40.7, 5], [-77, 38.9, 3], [-71, 42.4, 3], [-75.2, 40, 3], [-79.4, 43.7, 3], [-73.6, 45.5, 2], [-87.6, 41.9, 4], [-83, 42.3, 3], [-84.4, 33.7, 3],
    [-80.2, 25.8, 3], [-95.4, 29.8, 3], [-96.8, 32.8, 3], [-90.1, 30, 1], [-104.9, 39.7, 2], [-112, 33.4, 2], [-118.2, 34, 5], [-122.4, 37.8, 4],
    [-122.3, 47.6, 2], [-99.1, 19.4, 5], [-103.3, 20.7, 2], [-100.3, 25.7, 2], [-43.2, -22.9, 4], [-46.6, -23.5, 5], [-58.4, -34.6, 4], [-70.6, -33.4, 3],
    [-77, -12, 3], [-74.1, 4.7, 3], [-66.9, 10.5, 2], [-0.1, 51.5, 5], [2.35, 48.9, 5], [-3.7, 40.4, 3], [2.2, 41.4, 2], [12.5, 41.9, 3], [9.2, 45.5, 3],
    [13.4, 52.5, 3], [6.8, 51.2, 5], [4.9, 52.4, 3], [4.4, 50.8, 2], [16.4, 48.2, 2], [21, 52.2, 2], [14.4, 50.1, 2], [19, 47.5, 2], [26.1, 44.4, 2],
    [23.7, 38, 2], [28.98, 41, 4], [37.6, 55.8, 5], [30.3, 59.9, 3], [30.5, 50.4, 2], [-6.3, 53.3, 1], [-2.2, 53.5, 2], [10.7, 59.9, 1], [18.1, 59.3, 1],
    [31.2, 30, 5], [3.4, 6.5, 4], [7.5, 9, 1], [36.8, -1.3, 2], [28, -26.2, 3], [18.4, -33.9, 1], [-7.6, 33.6, 2], [3, 36.7, 1], [38.7, 9, 1],
    [51.4, 35.7, 4], [44.4, 33.3, 2], [46.7, 24.7, 2], [55.3, 25.3, 2], [67, 24.9, 4], [74.3, 31.5, 3], [77.2, 28.6, 5], [72.9, 19.1, 5], [80.3, 13.1, 3],
    [77.6, 13, 3], [88.4, 22.6, 4], [90.4, 23.8, 4], [85.3, 27.7, 1], [100.5, 13.8, 3], [106.7, 10.8, 3], [105.8, 21, 2], [101.7, 3.1, 2], [103.8, 1.3, 2],
    [106.8, -6.2, 4], [112.7, -7.3, 2], [121, 14.6, 4], [113.3, 23.1, 5], [114.1, 22.4, 3], [121.5, 31.2, 5], [120.2, 30.3, 2], [118.8, 32.1, 2],
    [116.4, 39.9, 5], [117.2, 39.1, 3], [104.1, 30.7, 3], [106.5, 29.6, 3], [108.9, 34.3, 2], [114.3, 30.6, 3], [113.6, 34.8, 2], [123.4, 41.8, 2],
    [126.9, 37.6, 4], [129.1, 35.2, 2], [139.7, 35.7, 6], [135.5, 34.7, 4], [136.9, 35.2, 2], [130.4, 33.6, 2], [141.3, 43.1, 1], [121.5, 25, 3],
    [151.2, -33.9, 3], [145, -37.8, 3], [153, -27.5, 1], [115.9, -32, 1], [174.8, -36.8, 1], [-157.9, 21.3, 1], [-149.9, 61.2, 1],
  ];
  SN.earth = (parent, o = {}) => {
    const r = o.r ?? 400, id = RO.id(o.p || "ea"), C = Object.assign({}, SN.C, o.c || {}), Rn = K.rng(o.seed ?? 7);
    const g = K.g(parent), defs = K.el("defs", {}, g);
    const RR = r * 1.12, e = r / RR;
    K.el("circle", { r: f(RR), fill: RO.rgrad(defs, id + "-atm", [[0, C.rim, 0.5], [e, C.rim, 0.5], [e + (1 - e) * 0.3, C.rim, 0.16], [1, C.rim, 0]]) }, g);
    const bulge = K.el("ellipse", { cx: 0, cy: 0, rx: f(r), ry: f(r * 0.34), fill: C.ocean, opacity: 0 }, g);
    const bulgeHi = K.el("ellipse", { cx: 0, cy: 0, rx: f(r), ry: f(r * 0.1), fill: C.oceanHi, opacity: 0 }, g);
    const rimC = K.el("circle", { r: f(r), fill: "#e8f6ff", opacity: 0.9 }, g);
    K.el("circle", { r: f(r) }, K.el("clipPath", { id: id + "-c" }, defs));
    const body = K.g(g, { "clip-path": `url(#${id}-c)` });
    // the ocean: lighter under the Sun, darker toward the limb
    const og = K.el("radialGradient", { id: id + "-oc", gradientUnits: "userSpaceOnUse", cx: 0, cy: 0, r: f(r * 1.5) }, defs);
    [[0, C.oceanHi], [0.45, C.ocean], [1, C.oceanDeep]].forEach(([of, c]) => K.el("stop", { offset: of, "stop-color": c }, og));
    K.el("circle", { r: f(r + 2), fill: `url(#${id}-oc)` }, body);
    const iceCap = K.el("path", { fill: C.ice, opacity: 0.95 }, body);
    const landG = K.g(body);
    const shallows = K.el("path", { fill: "none", stroke: C.oceanHi, "stroke-width": f(r * 0.03), "stroke-linejoin": "round", opacity: 0.55 }, landG);
    const land = K.el("path", { fill: C.land, "fill-rule": "evenodd" }, landG);
    const landClipP = K.el("path", { "clip-rule": "evenodd" }, K.el("clipPath", { id: id + "-l" }, defs));
    const biomeG = K.g(landG, { "clip-path": `url(#${id}-l)` });
    // biomes: blobs in lon/lat [lon, lat, rx, ry, colour key, opacity]
    const BIOMES = [
      [-62, -5, 14, 9, "forest", 0.9], [21, 0, 9, 6, "forest", 0.9], [105, 8, 12, 10, "forest", 0.7], [100, 60, 40, 6, "forest", 0.75], [-100, 55, 30, 6, "forest", 0.7],
      [12, 22, 26, 8, "sand", 1], [46, 23, 11, 7, "sand", 1], [63, 30, 7, 5, "sand", 0.9], [100, 42, 14, 5, "sand", 0.85], [80, 40, 8, 4, "sand", 0.8],
      [131, -25, 13, 7, "sand", 1], [19, -24, 6, 5, "sand", 0.85], [-111, 32, 6, 5, "sand", 0.8], [-69, -24, 2.5, 7, "sand", 0.8], [-66, -45, 4, 5, "sand", 0.6],
      [40, -30, 1, 1, "sand", 0], [90, 70, 60, 5, "tundra", 0.8], [-110, 68, 40, 5, "tundra", 0.8], [-41, 73, 13, 12, "ice", 1], [85, 31, 12, 4, "tundra", 0.7],
    ];
    const bcol = { forest: C.landSh, sand: C.sand, tundra: "#b9c98e", ice: C.ice };
    const biomes = BIOMES.filter((b) => b[5] > 0).map(([lo, la, rx, ry, k, a], i) => {
      const ph = [Rn() * 6, Rn() * 6], pts = [];
      for (let j = 0; j < 36; j++) { const th = (j / 36) * 2 * Math.PI, w = 1 + 0.16 * Math.sin(3 * th + ph[0]) + 0.1 * Math.sin(5 * th + ph[1]); pts.push([lo + rx * w * Math.cos(th), la + ry * w * Math.sin(th)]); }
      return { pts, e: K.el("path", { fill: bcol[k], opacity: a }, biomeG) };
    });
    const antG = K.el("path", { fill: C.ice }, biomeG);
    // the no-spin belt (screen space, as in SN.globe)
    let belt = null, beltClip = null, polar = null;
    const TOP = -0.42, BOT = 0.47, wob = [Rn() * 6, Rn() * 6, Rn() * 6, Rn() * 6];
    if (o.belt) {
      const bw = K.g(body, { transform: `rotate(${f(o.beltRoll || 0)})` });
      polar = K.g(bw, { opacity: 0 });
      K.el("ellipse", { cx: 0, cy: f(-r * 0.95), rx: f(r * 1.1), ry: f(r * 0.45), fill: C.oceanDeep, opacity: 0.8 }, polar);
      K.el("ellipse", { cx: 0, cy: f(r * 0.97), rx: f(r * 1.1), ry: f(r * 0.4), fill: C.oceanDeep, opacity: 0.8 }, polar);
      beltClip = K.el("path", { d: "M 0 0 Z" }, K.el("clipPath", { id: id + "-b" }, defs));
      belt = K.g(bw, { "clip-path": `url(#${id}-b)` });
      K.el("rect", { x: f(-r * 1.2), y: f(-r * 0.7), width: f(r * 2.4), height: f(r * 1.4), fill: C.landSh }, belt);
      K.el("rect", { x: f(-r * 1.2), y: f(-r * 0.34), width: f(r * 2.4), height: f(r * 0.72), fill: C.land }, belt);
      K.el("path", { d: K.smooth([[-1.2, -0.12], [-0.6, -0.2], [-0.1, -0.08], [0.4, -0.22], [1.2, -0.1], [1.2, 0.2], [0.5, 0.26], [0, 0.16], [-0.6, 0.27], [-1.2, 0.18]].map(([x, y]) => [x * r, y * r]), true), fill: C.sand }, belt);
      K.el("path", { d: K.smooth([[-0.8, -0.04], [-0.3, -0.1], [0.2, 0], [0.7, -0.08], [0.7, 0.08], [0.1, 0.12], [-0.4, 0.1]].map(([x, y]) => [x * r, y * r]), true), fill: C.sandHi, opacity: 0.7 }, belt);
      for (let i = 0; i < 12; i++) {
        const x = (-1 + i / 5.5) * r * 0.95 + (Rn() - 0.5) * r * 0.15, y = (Rn() - 0.5) * r * 0.5, s = r * (0.025 + Rn() * 0.035);
        K.el("path", { d: `M ${f(x - s * 1.4)} ${f(y + s)} L ${f(x)} ${f(y - s * 1.2)} L ${f(x + s * 1.4)} ${f(y + s)} Z`, fill: C.rock, opacity: 0.85 }, belt);
        K.el("path", { d: `M ${f(x - s * 0.45)} ${f(y - s * 0.4)} L ${f(x)} ${f(y - s * 1.2)} L ${f(x + s * 0.45)} ${f(y - s * 0.4)} Z`, fill: "#f6ead0" }, belt);
      }
      [[-0.55, 0.3, 0.05], [0.35, -0.3, 0.04], [0.75, 0.33, 0.035], [-0.2, -0.28, 0.03]].forEach(([x, y, s]) => K.el("ellipse", { cx: f(x * r), cy: f(y * r), rx: f(s * r * 1.6), ry: f(s * r), fill: C.ocean }, belt));
    }
    const beltD = (h) => {
      const N = 26, top = [], bot = [];
      for (let i = 0; i <= N; i++) {
        const x = -r * 1.15 + (2.3 * r * i) / N, u = x / r;
        top.push([x, -h * (-TOP / 0.45) * (1 + 0.12 * Math.sin(u * 3.1 + wob[0]) + 0.07 * Math.sin(u * 7.3 + wob[1]))]);
        bot.push([x, h * (BOT / 0.45) * (1 + 0.12 * Math.sin(u * 2.7 + wob[2]) + 0.07 * Math.sin(u * 6.1 + wob[3]))]);
      }
      return K.smooth(top.concat(bot.reverse()), true);
    };
    // clouds: streaks along a heading (storm swirls, mid-latitude bands, tropical puffs): [lon, lat, length, width, heading]
    const puffs = [], swirls = [], cloudK = o.clouds ?? 1;
    if (cloudK > 0) {
      [[-35, 50, 1], [160, 45, 1], [-150, -50, -1], [60, -48, -1], [138, 20, 1], [-62, 27, 1], [12, 60, 1], [-100, -42, -1], [-20, -40, -1], [95, 52, 1]].forEach(([lo, la, d]) => {
        const pts = [], kc = Math.cos(la * D2R);
        for (let i = 0; i <= 40; i++) { const a = i * 0.12 * d, rr = 1.6 + i * 0.24; pts.push([lo + (Math.cos(a) * rr * 1.2) / kc, la + Math.sin(a) * rr]); }
        swirls.push({ pts, e2: null, e: null });
      });
      for (let k = 0; k < Math.round(110 * cloudK); k++) { const lo = -180 + Rn() * 360, band = Rn() < 0.5 ? 1 : -1, la = band * (44 + 10 * Math.sin(lo * D2R * 2 + k)) + (Rn() - 0.5) * 8; puffs.push([lo, la, 3 + Rn() * 5, 0.6 + Rn() * 0.8, 8 * Math.sin(lo * D2R * 3) + (Rn() - 0.5) * 14]); }
      for (let k = 0; k < Math.round(60 * cloudK); k++) puffs.push([-180 + Rn() * 360, 6 + (Rn() - 0.5) * 12, 1 + Rn() * 1.4, 0.8 + Rn() * 0.8, Rn() * 180]);
    }
    const cloudG = K.g(body);
    swirls.forEach((w) => { w.e2 = K.el("path", { fill: "none", stroke: "#ffffff", "stroke-width": f(r * 0.04), "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0 }, cloudG); w.e = K.el("path", { fill: "none", stroke: "#ffffff", "stroke-width": f(r * 0.016), "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0 }, cloudG); });
    const cps = puffs.map(([lo, la, len, wid, hd]) => ({ lo, la, len, wid, hd: hd * D2R, e: K.el("ellipse", { fill: "#ffffff", opacity: 0 }, cloudG) }));
    // heat, night, frost, lights, the twilight band, towns, glint
    const heat = K.el("circle", { r: f(r * 0.95), fill: RO.rgrad(defs, id + "-ht", [[0, "#fff2c2", 0.8], [0.4, "#ffb347", 0.4], [1, "#ff9000", 0]]), opacity: 0 }, body);
    const glint = K.el("ellipse", { fill: "#ffffff", opacity: 0 }, body);
    const frost = K.el("path", { fill: C.ice, opacity: 0 }, body);
    const pen = K.el("path", { fill: C.night, opacity: 0.42 }, body), umb = K.el("path", { fill: C.night, opacity: 0.48 }, body);
    const lightG = K.g(body), lights = [];
    if (o.lights !== false) CITIES.forEach(([lo, la, w]) => {
      const n = 2 + w * 3;
      for (let i = 0; i < n; i++) { const a = Rn() * 6.283, d = Math.sqrt(Rn()) * (0.6 + w * 0.45); lights.push({ lo: lo + Math.cos(a) * d * 1.3, la: la + Math.sin(a) * d, rr: r * (0.004 + 0.0035 * Rn() * (i < 2 ? 2 : 1)), e: K.el("circle", { fill: i < 2 ? "#fff3c0" : "#ffcf6e", opacity: 0 }, lightG), ph: Rn() * 6 }); }
    });
    const ringW = K.el("path", { fill: "none", stroke: C.ring, "stroke-width": f(r * 0.17), "stroke-linecap": "round", opacity: 0 }, body);
    const ringN = K.el("path", { fill: "none", stroke: C.ringHi, "stroke-width": f(r * 0.05), "stroke-linecap": "round", opacity: 0 }, body);
    const townG = K.g(body), towns = [];
    for (let i = 0; i < (o.towns ?? 0); i++) towns.push({ e: K.el("circle", { r: f(r * (0.01 + Rn() * 0.008)), fill: "#fff1b8", opacity: 0 }, townG), u: (i + 0.5) / o.towns, j: (Rn() - 0.5) * 0.06, ph: Rn() * 6 });
    // ---- projection
    let cP0 = 1, sP0 = 0, lon0 = 0, cR = 1, sR = 0;
    const P3 = (lo, la) => {
      const l = (lo - lon0) * D2R, p = la * D2R, cp = Math.cos(p), sp = Math.sin(p), cl_ = Math.cos(l);
      const x = cp * Math.sin(l), yu = cP0 * sp - sP0 * cp * cl_, z = sP0 * sp + cP0 * cp * cl_;
      return [x * cR + yu * sR, x * sR - yu * cR, z];   // screen x, screen y (down), z toward the viewer
    };
    const ringD = (pts) => {
      const Q = pts.map(([lo, la]) => P3(lo, la));
      let k0 = Q.findIndex((q) => q[2] > 0);
      if (k0 < 0) return "";
      const n = Q.length, out = [];
      let hid = false, acc = 0, prevA = 0, exitA = 0;
      for (let s = 0; s <= n; s++) {
        const a = Q[(k0 + s) % n], b = Q[(k0 + s + 1) % n];
        if (s === n) break;
        if (a[2] > 0) out.push([a[0], a[1]]);
        if ((a[2] > 0) !== (b[2] > 0)) {
          const t = a[2] / (a[2] - b[2]), x = a[0] + t * (b[0] - a[0]), y = a[1] + t * (b[1] - a[1]), m = Math.hypot(x, y) || 1, ang = Math.atan2(y, x);
          if (a[2] > 0) { out.push([x / m, y / m]); hid = true; exitA = prevA = ang; acc = 0; }
          else {
            let d = ang - prevA; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); acc += d;
            const steps = Math.ceil(Math.abs(acc) / 0.07);
            for (let i = 1; i < steps; i++) { const aa = exitA + (acc * i) / steps; out.push([Math.cos(aa), Math.sin(aa)]); }
            out.push([x / m, y / m]); hid = false;
          }
        } else if (hid && b[2] <= 0) {
          const ang = Math.atan2(b[1], b[0]); let d = ang - prevA; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI)); acc += d; prevA = ang;
        }
      }
      return "M " + out.map(([x, y]) => `${f(x * r)} ${f(y * r)}`).join(" L ") + " Z";
    };
    const capPts = []; for (let i = 0; i <= 72; i++) capPts.push([-180 + i * 5, 79]);
    const antPts = []; for (let i = 0; i <= 72; i++) antPts.push([180 - i * 5, -63]); antPts.push([-180, -90], [180, -90]);
    const api = { g, r, body, defs, id, P3 };
    let L3 = [-1, 0, 0];
    api.toScreen = (lo, la) => { const q = P3(lo, la); return [q[0] * r, q[1] * r, q[2]]; };
    api.set = (s = {}) => {
      lon0 = s.lon ?? 0; const la0 = (s.lat ?? 0) * D2R; cP0 = Math.cos(la0); sP0 = Math.sin(la0);
      const ro = (s.roll ?? 0) * D2R; cR = Math.cos(ro); sR = Math.sin(ro);
      const Ls = s.light || [-1, 0], ll = Math.hypot(Ls[0], Ls[1]) || 1, lit = cl(s.lit ?? 0.5), Lz = 2 * lit - 1, q = Math.sqrt(Math.max(0, 1 - Lz * Lz));
      L3 = [Ls[0] / ll * q, Ls[1] / ll * q, Lz];
      const t = s.t || 0, drift = (s.cloudDrift ?? 1.2) * t;
      // land, shallows, biomes, ice
      const dl = LAND.map(ringD).join(" ");
      land.setAttribute("d", dl); shallows.setAttribute("d", dl); landClipP.setAttribute("d", dl);
      biomes.forEach((b) => b.e.setAttribute("d", ringD(b.pts)));
      antG.setAttribute("d", ringD(antPts));
      iceCap.setAttribute("d", ringD(capPts));
      landG.setAttribute("opacity", f(s.landK ?? 1));
      og.setAttribute("cx", f(L3[0] * r * 0.8)); og.setAttribute("cy", f(L3[1] * r * 0.8));
      // clouds: each streak is an ellipse spanned by its projected heading and its projected width
      const cf = s.clouds ?? 1;
      swirls.forEach((w) => {
        let d = "", pen = false, zsum = 0, nv = 0;
        w.pts.forEach(([lo, la]) => { const [x, y, z] = P3(lo + drift, la); if (z > 0.05) { d += `${pen ? " L" : " M"} ${f(x * r)} ${f(y * r)}`; pen = true; zsum += z; nv++; } else pen = false; });
        const k = nv ? cl((zsum / nv) / 0.3) * cf : 0;
        w.e.setAttribute("d", d || "M 0 0"); w.e2.setAttribute("d", d || "M 0 0");
        w.e.setAttribute("opacity", f(0.7 * k)); w.e2.setAttribute("opacity", f(0.22 * k));
      });
      cps.forEach((c) => {
        const lo = c.lo + drift, [x, y, z] = P3(lo, c.la);
        if (z <= 0.03 || cf <= 0) { c.e.setAttribute("opacity", "0"); return; }
        const kc = Math.cos(c.la * D2R) || 1e-3, dx = Math.cos(c.hd), dy = Math.sin(c.hd);
        const [x1, y1] = P3(lo + (dx * c.len) / kc, c.la + dy * c.len), [x2, y2] = P3(lo - (dy * c.wid) / kc, c.la + dx * c.wid);
        const ax = (x1 - x) * r, ay = (y1 - y) * r, rx = Math.hypot(ax, ay), ry = Math.max(0.6, Math.hypot((x2 - x) * r, (y2 - y) * r));
        c.e.setAttribute("cx", f(x * r)); c.e.setAttribute("cy", f(y * r)); c.e.setAttribute("rx", f(Math.max(rx, ry))); c.e.setAttribute("ry", f(ry));
        c.e.setAttribute("transform", `rotate(${f(Math.atan2(ay, ax) * 57.2958)} ${f(x * r)} ${f(y * r)})`); c.e.setAttribute("opacity", f(0.82 * cl(z / 0.25) * cf));
      });
      // the terminator: an exact half-ellipse; penumbra at the true line, umbra a little further into the night
      const night = (Lz_) => {
        const n = Math.hypot(L3[0], L3[1]);
        if (n < 1e-3) return Lz_ < 0 ? RO.circ(0, 0, r * 1.02) : "";
        const qq = Math.sqrt(Math.max(0, 1 - Lz_ * Lz_)), lx = L3[0] / n * qq, ly = L3[1] / n * qq;
        const u = [ly / qq, -lx / qq], v = [-Lz_ * lx / qq, -Lz_ * ly / qq], pts = [];
        for (let i = 0; i <= 40; i++) { const th = (i / 40) * Math.PI; pts.push([u[0] * Math.cos(th) + v[0] * Math.sin(th), u[1] * Math.cos(th) + v[1] * Math.sin(th)]); }
        const au = Math.atan2(u[1], u[0]);
        for (let i = 1; i <= 36; i++) { const a = au + Math.PI + (i / 36) * Math.PI; pts.push([Math.cos(a) * 1.02, Math.sin(a) * 1.02]); }
        return { d: "M " + pts.map(([x, y]) => `${f(x * r)} ${f(y * r)}`).join(" L ") + " Z", arc: pts.slice(0, 41) };
      };
      const N1 = night(Lz), N2 = night(Math.min(0.999, Lz + 0.18));
      pen.setAttribute("d", N1.d || N1 || ""); umb.setAttribute("d", N2.d || N2 || "");
      frost.setAttribute("d", N1.d || N1 || ""); frost.setAttribute("opacity", f(0.6 * cl(s.frost || 0)));
      // the lit rim, heat and glint at the point under the Sun
      rimC.setAttribute("transform", `translate(${f(L3[0] * r * 0.03)},${f(L3[1] * r * 0.03)})`);
      const sx = L3[0] * r, sy = L3[1] * r;
      heat.setAttribute("cx", f(sx)); heat.setAttribute("cy", f(sy)); heat.setAttribute("opacity", f(cl(s.heat || 0) * (Lz > -0.2 ? 1 : 0)));
      glint.setAttribute("cx", f(sx * 0.95)); glint.setAttribute("cy", f(sy * 0.95)); glint.setAttribute("rx", f(r * 0.16 * Math.max(0.3, Lz + 0.6))); glint.setAttribute("ry", f(r * 0.11));
      glint.setAttribute("transform", `rotate(${f(Math.atan2(sy, sx) * 57.3)} ${f(sx * 0.95)} ${f(sy * 0.95)})`); glint.setAttribute("opacity", f(0.22 * cl(Lz + 0.3)));
      // city lights on the night side
      const nk = cl(s.night ?? 1);
      lights.forEach((c) => {
        const [x, y, z] = P3(c.lo, c.la), d = x * L3[0] + y * L3[1] + z * L3[2];
        const k = z > 0 ? nk * cl((-d - 0.04) / 0.12) * cl(z / 0.15) : 0;
        c.e.setAttribute("cx", f(x * r)); c.e.setAttribute("cy", f(y * r)); c.e.setAttribute("r", f(c.rr)); c.e.setAttribute("opacity", f(k * (0.8 + 0.2 * Math.sin(t * 2 + c.ph))));
      });
      // the twilight band and its towns
      const rk = cl(s.ring || 0), arc = N1.arc;
      if (arc) {
        const d = "M " + arc.map(([x, y]) => `${f(x * r)} ${f(y * r)}`).join(" L ");
        ringW.setAttribute("d", d); ringN.setAttribute("d", d);
        towns.forEach((q, i) => { const j = Math.min(arc.length - 1, Math.max(0, Math.round(q.u * (arc.length - 1)))), [x, y] = arc[j];
          q.e.setAttribute("cx", f(x * r * (1 + q.j))); q.e.setAttribute("cy", f(y * r * (1 + q.j)));
          q.e.setAttribute("opacity", f(cl(s.towns || 0) * cl((s.towns || 0) * towns.length - i) * (0.75 + 0.25 * Math.sin(t * 3 + q.ph)))); });
      }
      ringW.setAttribute("opacity", f(rk * 0.42)); ringN.setAttribute("opacity", f(rk * 0.85));
      // bulge and belt
      const bk = cl(s.bulge || 0);
      bulge.setAttribute("rx", f(r * (1 + 0.11 * bk))); bulge.setAttribute("opacity", f(bk > 0.001 ? 1 : 0));
      bulgeHi.setAttribute("rx", f(r * (1 + 0.1 * bk))); bulgeHi.setAttribute("opacity", f(bk > 0.001 ? 0.6 : 0));
      const gk = cl(s.geo || 0);
      if (belt) { beltClip.setAttribute("d", beltD(r * 0.45 * RO.outQ(gk) + 0.001)); belt.setAttribute("opacity", f(gk > 0.001 ? 1 : 0)); polar.setAttribute("opacity", f(gk)); }
    };
    api.set({});
    return api;
  };
  /* sun rays: soft wedges fanning out from (x, y); screen space. update(t, k) */
  SN.rays = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), id = RO.id(o.p || "ry"), n = o.n ?? 9, L = o.L ?? 1400;
    const gr = K.el("radialGradient", { id, gradientUnits: "userSpaceOnUse", cx: f(o.x ?? 0), cy: f(o.y ?? 0), r: f(L) }, K.el("defs", {}, g));
    [[0, o.c || "#fff2c2", 0.5], [0.5, o.c || "#fff2c2", 0.16], [1, o.c || "#fff2c2", 0]].forEach(([of, c, a]) => K.el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, gr));
    const Rn = K.rng(o.seed ?? 3), list = [];
    for (let i = 0; i < n; i++) list.push({ e: K.el("path", { fill: `url(#${id})` }, g), a: (o.a0 ?? 0) + ((o.span ?? 360) * (i + Rn() * 0.5)) / n, w: 2 + Rn() * 4, ph: Rn() * 6, sp: 0.5 + Rn() });
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const a = (q.a + 1.5 * t * (o.spin ?? 1)) * D2R, w = (q.w * (0.8 + 0.25 * Math.sin(t * q.sp + q.ph))) * D2R, x = o.x ?? 0, y = o.y ?? 0;
      q.e.setAttribute("d", `M ${f(x)} ${f(y)} L ${f(x + Math.cos(a - w) * L)} ${f(y + Math.sin(a - w) * L)} L ${f(x + Math.cos(a + w) * L)} ${f(y + Math.sin(a + w) * L)} Z`);
      q.e.setAttribute("opacity", f(cl(k) * (0.55 + 0.45 * Math.sin(t * q.sp * 0.7 + q.ph))));
    }) };
    api.update(0, 0);
    return api;
  };
  /* floating dust motes catching the light. update(t, k) */
  SN.motes = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), Rn = K.rng(o.seed ?? 5), list = [];
    const x0 = o.x0 ?? 0, x1 = o.x1 ?? 1080, y0 = o.y0 ?? 0, y1 = o.y1 ?? 1920;
    for (let i = 0; i < (o.n ?? 40); i++) list.push({ e: K.el("circle", { fill: o.c || "#fff6d8", r: f((o.rmin ?? 2) + Rn() * ((o.rmax ?? 5) - (o.rmin ?? 2))) }, g), x: x0 + Rn() * (x1 - x0), y: y0 + Rn() * (y1 - y0), vx: (Rn() - 0.5) * 14 + (o.vx ?? 0), vy: (Rn() - 0.5) * 10 + (o.vy ?? -6), ph: Rn() * 6 });
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const x = x0 + ((((q.x - x0) + q.vx * t + 12 * Math.sin(t * 0.7 + q.ph)) % (x1 - x0)) + (x1 - x0)) % (x1 - x0);
      const y = y0 + ((((q.y - y0) + q.vy * t) % (y1 - y0)) + (y1 - y0)) % (y1 - y0);
      q.e.setAttribute("cx", f(x)); q.e.setAttribute("cy", f(y)); q.e.setAttribute("opacity", f(cl(k) * (o.a ?? 0.6) * (0.4 + 0.6 * Math.abs(Math.sin(t * 0.9 + q.ph)))));
    }) };
    api.update(0, 0);
    return api;
  };
  /* dark foreground framing (near layer): leafy or grassy silhouettes rising from a frame corner. o: side ("l"|"r"), y, h, c, seed, kind ("grass"|"leaves"|"rocks") */
  SN.frame = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 9), side = o.side === "r" ? 1 : -1, x0 = o.side === "r" ? 1180 : -100, y = o.y ?? 1920, h = o.h ?? 420, c = o.c || "#123020", c2 = o.c2 || RO.mix(c, "#000000", 0.3);
    if (o.kind === "rocks") {
      for (let i = 0; i < 4; i++) { const r = h * (0.35 - i * 0.06), x = x0 - side * (i * r * 1.1); K.el("path", { d: K.blob(r, 0.22, i * 2, 9, 40 + i, 1.4, 0.8), fill: i % 2 ? c : c2, transform: `translate(${f(x)},${f(y - r * 0.4)})` }, g); }
      return g;
    }
    const n = o.n ?? 14;
    for (let i = 0; i < n; i++) {
      const bx = x0 - side * Rn() * h * 0.9, L = h * (0.4 + 0.6 * Rn()), lean = side * (-0.15 - 0.5 * Rn()), w = (o.kind === "leaves" ? 70 : 26) * (0.6 + 0.6 * Rn());
      const tx = bx + lean * L, ty = y - L;
      const d = o.kind === "leaves" ? `M ${f(bx)} ${f(y)} Q ${f(bx + lean * L * 0.4 - w)} ${f(y - L * 0.55)} ${f(tx)} ${f(ty)} Q ${f(bx + lean * L * 0.4 + w)} ${f(y - L * 0.45)} ${f(bx + 10)} ${f(y)} Z`
        : `M ${f(bx - w / 2)} ${f(y)} Q ${f(bx + lean * L * 0.5)} ${f(y - L * 0.6)} ${f(tx)} ${f(ty)} Q ${f(bx + lean * L * 0.45 + w * 0.2)} ${f(y - L * 0.5)} ${f(bx + w / 2)} ${f(y)} Z`;
      K.el("path", { d, fill: i % 3 ? c : c2 }, g);
    }
    return g;
  };

  // ------------------------------------------------------------------ skies and ground
  /* a full-frame horizontal colour wash over the stage background (left -> right), e.g. the twilight panorama:
     stops [[offset, colour, alpha], ...]. Not moved by the camera. */
  SN.hwash = (S, stops, o = {}) => {
    const gid = RO.id(S.p + "-hw");
    const gr = K.el("linearGradient", { id: gid, x1: o.x1 ?? 0, y1: o.y1 ?? 0, x2: o.x2 ?? 1, y2: o.y2 ?? 0 }, S.defs);
    stops.forEach(([of, c, a]) => K.el("stop", { offset: of, "stop-color": c, "stop-opacity": a ?? 1 }, gr));
    const rect = K.el("rect", { x: 0, y: 0, width: 1080, height: 1920, fill: `url(#${gid})`, "data-layout-ignore": "true" });
    S.svg.insertBefore(rect, S.world);
    return rect;
  };
  /* a band of hills from the curve (lumpy, smooth) down to yb. o: x0, x1, y, amp, n, seed, c, yb */
  SN.hills = (parent, o = {}) => {
    const x0 = o.x0 ?? -400, x1 = o.x1 ?? 1480, y = o.y ?? 1200, amp = o.amp ?? 60, n = o.n ?? 6, Rn = K.rng(o.seed ?? 3), pts = [];
    for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y - amp * (0.3 + 0.7 * Rn()) * (o.flat ? 0.3 : 1)]);
    return K.el("path", { d: K.smooth(pts, false) + ` L ${f(x1)} ${f(o.yb ?? 2600)} L ${f(x0)} ${f(o.yb ?? 2600)} Z`, fill: o.c || "#3f9d55" }, parent);
  };
  /* dried, cracked ground in perspective between y0 (horizon side) and y1. o: x0, x1, y0, y1, seed, c, w */
  SN.cracks = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 7), x0 = o.x0 ?? -200, x1 = o.x1 ?? 1280, y0 = o.y0 ?? 1200, y1 = o.y1 ?? 2000;
    const rows = o.rows ?? 7;
    let y = y0;
    const ys = [];
    for (let i = 0; i < rows; i++) { const k = (i + 1) / rows; ys.push(y0 + (y1 - y0) * k * k); }
    let prev = null;
    ys.forEach((yy, i) => {
      const k = (yy - y0) / (y1 - y0), step = 90 + 260 * k, row = [];
      for (let x = x0; x <= x1 + step; x += step * (0.75 + 0.5 * Rn())) row.push([x, yy + (Rn() - 0.5) * 30 * (0.3 + k)]);
      K.el("path", { d: "M " + row.map(([a, b]) => `${f(a)} ${f(b)}`).join(" L "), fill: "none", stroke: o.c || "#b47a3c", "stroke-width": f((o.w ?? 5) * (0.5 + k)), "stroke-linejoin": "round", "stroke-linecap": "round", opacity: 0.8 }, g);
      if (prev) row.forEach(([a, b], j) => {
        if (Rn() < 0.25) return;
        const q = prev.reduce((m, p) => (Math.abs(p[0] - a) < Math.abs(m[0] - a) ? p : m), prev[0]);
        K.el("path", { d: `M ${f(a)} ${f(b)} L ${f((a + q[0]) / 2 + (Rn() - 0.5) * 30)} ${f((b + q[1]) / 2)} L ${f(q[0])} ${f(q[1])}`, fill: "none", stroke: o.c || "#b47a3c", "stroke-width": f((o.w ?? 5) * (0.4 + k * 0.8)), "stroke-linejoin": "round", "stroke-linecap": "round", opacity: 0.75 }, g);
      });
      prev = row;
    });
    return g;
  };
  /* a star low on the horizon: the disc is clipped at the horizon line y0 (in its parent's frame). o: x, y0, r, p, c
     set(drop) moves the disc's centre down by drop * r below its rest height (rest: centre on the horizon) */
  SN.lowSun = (parent, o = {}) => {
    const id = RO.id(o.p || "ls"), g = K.g(parent), x = o.x ?? 200, y0 = o.y0 ?? 1200, r = o.r ?? 110;
    K.el("rect", { x: -2000, y: -4000, width: 5000, height: f(4000 + y0 + 2) }, K.el("clipPath", { id }, g));
    const clip = K.g(g, { "clip-path": `url(#${id})` });
    const sg = K.g(clip);
    const sun = RO.sun(sg, Object.assign({ r, p: o.p, haloK: o.haloK ?? 7 }, o.c || {}));
    const api = { g, sun, set: (drop = 0, s = 1) => { sg.setAttribute("transform", `translate(${f(x)},${f(y0 + drop * r)})`); sun.set(s, 1); } };
    api.set(0);
    return api;
  };
  /* a long flat shadow on the ground from (x, y), pointing at angle ang (deg, 0 = +x), length L, width w */
  SN.shadow = (parent, x, y, L, w, ang = 0, o = {}) => {
    const g = K.g(parent, { transform: `translate(${f(x)},${f(y)}) rotate(${f(ang)})` });
    K.el("path", { d: `M 0 ${f(-w / 2)} L ${f(L)} ${f(-w * 0.18)} Q ${f(L + w * 0.3)} 0 ${f(L)} ${f(w * 0.18)} L 0 ${f(w / 2)} Q ${f(-w * 0.5)} 0 0 ${f(-w / 2)} Z`, fill: o.c || "#2a1a3a", opacity: o.a ?? 0.28 }, g);
    return g;
  };
  /* a soft cumulus: flat base at y = 0, puffs above. o: w, h, seed, c, sh, hi */
  SN.cloud = (parent, o = {}) => {
    const g = K.g(parent), w = o.w ?? 260, h = o.h ?? 110, Rn = K.rng(o.seed ?? 5), c = o.c || "#ffffff", sh = o.sh || "#d9e6fb";
    const puffs = [];
    const n = o.n ?? 5;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = -w / 2 + w * u, rr = h * (0.45 + 0.55 * Math.sin(Math.PI * u)) * (0.75 + 0.35 * Rn()); puffs.push([x, -rr * 0.7, rr]); }
    puffs.forEach(([x, y, rr]) => K.el("circle", { cx: f(x), cy: f(y + rr * 0.12), r: f(rr), fill: sh }, g));
    puffs.forEach(([x, y, rr]) => K.el("circle", { cx: f(x - rr * 0.08), cy: f(y), r: f(rr * 0.94), fill: c }, g));
    K.el("rect", { x: f(-w / 2 - 6), y: f(-h * 0.25), width: f(w + 12), height: f(h * 0.25 + 2), rx: f(h * 0.12), fill: sh }, g);
    if (o.hi) puffs.slice(1, -1).forEach(([x, y, rr]) => K.el("circle", { cx: f(x - rr * 0.3), cy: f(y - rr * 0.35), r: f(rr * 0.4), fill: o.hi, opacity: 0.8 }, g));
    return g;
  };
  /* shimmering heat: wavy lines rising off the ground between x0 and x1 at y. update(t, k) */
  SN.heat = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), n = o.n ?? 7, Rn = K.rng(o.seed ?? 9), list = [];
    for (let i = 0; i < n; i++) list.push({ e: K.el("path", { fill: "none", stroke: o.c || "#fff6d8", "stroke-width": f(o.w ?? 6), "stroke-linecap": "round" }, g), x: (o.x0 ?? 100) + ((o.x1 ?? 980) - (o.x0 ?? 100)) * (i + Rn() * 0.6) / n, ph: Rn(), h: (o.h ?? 160) * (0.7 + 0.5 * Rn()) });
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const u = (t * 0.45 + q.ph) % 1, y0 = (o.y ?? 1300) - u * q.h * 1.4, pts = [];
      for (let j = 0; j <= 8; j++) pts.push([q.x + Math.sin(j * 1.2 + t * 4 + q.ph * 6) * 10, y0 - (j * q.h) / 8]);
      q.e.setAttribute("d", "M " + pts.map(([a, b]) => `${f(a)} ${f(b)}`).join(" L "));
      q.e.setAttribute("opacity", f(cl(k) * 0.45 * Math.sin(Math.PI * u)));
    }) };
    api.update(0, 0);
    return api;
  };

  /* The twilight ring at ground level, built into a RO.stage S (caller sets S's vertical bg): the Sun half sunk on the
     left horizon (the day side's edge), hot sand dunes under it, a calm polar sea catching its light, green hills with a
     lit town in the middle, snowy mountains and the first stars on the right (the night side's edge).
     o: GY (horizon), sunX, sunR, p, seed, town (default true), houses [[x, s], ...], trees [[x, y, s], ...].
     api.update(t) twinkles the stars and the glitter on the sea. */
  SN.twilight = (S, o = {}) => {
    const GY = o.GY ?? 1180, SX = o.sunX ?? 150, Rn = K.rng(o.seed ?? 11), p = o.p || S.p;
    SN.hwash(S, [[0, "#ffb36b", 0.85], [0.32, "#ff8a5c", 0.3], [0.62, "#2a2a70", 0.35], [1, "#081238", 0.92]]);
    const starG = K.g(S.far), stars = [];
    for (let i = 0; i < 70; i++) {
      const x = 420 + Rn() * 1100, y = -300 + Rn() * (GY - 250);
      stars.push({ e: K.el("circle", { cx: f(x), cy: f(y), r: f(1.2 + Rn() * 2.4), fill: "#ffffff" }, starG), a: cl((x - 450) / 700) * (0.5 + 0.5 * Rn()), ph: Rn() * 6 });
    }
    const rays = SN.rays(S.far, { x: SX, y: GY, n: 12, L: 1500, a0: -175, span: 120, spin: 0.4, c: "#ffd6a0", p, seed: (o.seed ?? 11) + 2 });
    const sun = SN.lowSun(S.far, { x: SX, y0: GY, r: o.sunR ?? 120, p, haloK: 7, c: { disc: "#fff2c2", ring: "#ffd23f", c1: "#ffd08a", c2: "#ff7a4a" } });
    // hot dunes on the left, under the Sun
    K.el("path", { d: K.smooth([[-500, GY + 4], [-200, GY - 60], [80, GY - 18], [360, GY - 70], [560, GY - 6], [640, GY + 6]], false) + ` L 640 ${GY + 10} L -500 ${GY + 10} Z`, fill: "#e8a060" }, S.far);
    K.el("path", { d: K.smooth([[-200, GY - 60], [-40, GY - 46], [80, GY - 18]], false) + ` L 80 ${GY + 6} L -200 ${GY + 6} Z`, fill: "#f6c27e", opacity: 0.8 }, S.far);
    // snowy mountains on the right, in the dark
    K.el("path", { d: `M 520 ${GY + 6} L 700 ${GY - 150} L 800 ${GY - 80} L 960 ${GY - 260} L 1090 ${GY - 120} L 1240 ${GY - 220} L 1500 ${GY + 6} Z`, fill: "#3a3f7e" }, S.far);
    K.el("path", { d: `M 960 ${GY - 260} L 1010 ${GY - 205} L 985 ${GY - 200} L 960 ${GY - 225} L 930 ${GY - 196} L 915 ${GY - 210} Z`, fill: "#dfe6fb" }, S.far);
    K.el("path", { d: `M 700 ${GY - 150} L 740 ${GY - 110} L 718 ${GY - 106} L 700 ${GY - 124} L 676 ${GY - 104} Z`, fill: "#dfe6fb" }, S.far);
    K.el("path", { d: `M 1240 ${GY - 220} L 1290 ${GY - 170} L 1262 ${GY - 166} L 1240 ${GY - 190} L 1212 ${GY - 164} Z`, fill: "#dfe6fb" }, S.far);
    // the sea, lit warm near the Sun, with glitter
    const seaId = RO.id(p + "-sea");
    const sg = K.el("linearGradient", { id: seaId, x1: 0, y1: 0, x2: 1, y2: 0 }, S.defs);
    [[0, "#ff9f6a"], [0.3, "#c86a8a"], [0.65, "#3a4a9a"], [1, "#1a2a6a"]].forEach(([of, c]) => K.el("stop", { offset: of, "stop-color": c }, sg));
    K.el("rect", { x: -500, y: GY, width: 2200, height: 150, fill: `url(#${seaId})` }, S.mid);
    const glitter = [];
    for (let i = 0; i < 14; i++) glitter.push({ e: K.el("rect", { height: 5, rx: 2.5, fill: "#fff2c2" }, S.mid), y: GY + 12 + i * 9, w: 30 + Rn() * 90, ph: Rn() * 6, x: SX + (Rn() - 0.5) * (40 + i * 22) });
    // green hills with a town and trees, frost creeping in on the right
    const hillD = K.smooth([[-500, GY + 120], [0, GY + 70], [380, GY + 100], [700, GY + 60], [1050, GY + 96], [1600, GY + 70]], false);
    K.el("path", { d: hillD + ` L 1600 2600 L -500 2600 Z`, fill: "#4fa85e" }, S.mid);
    K.el("path", { d: K.smooth([[700, GY + 64], [900, GY + 70], [1050, GY + 96], [1600, GY + 70]], false) + ` L 1600 ${GY + 140} Q 1000 ${GY + 120} 760 ${GY + 90} Z`, fill: "#dfe8fb", opacity: 0.85 }, S.mid);
    K.el("path", { d: hillD + ` L 1600 ${GY + 82} L -500 ${GY + 132} Z`, fill: "#ffb36b", opacity: 0.55, transform: "translate(0,-4)" }, S.mid);
    // a second, hazier row of houses behind, a windmill on the rise, smoke from the chimneys
    const backRow = (o.backRow || [[300, 0.24], [380, 0.2], [470, 0.26], [560, 0.22], [660, 0.2], [740, 0.24]]).map(([x, sc], i) => SN.house(S.mid, { x, y: GY + 72, s: sc, wall: "#c98a8a", roof: "#8a4a5e", flip: i % 2, lit: 1 }));
    backRow.forEach((h) => h.g.setAttribute("opacity", "0.8"));
    const WX = o.millX ?? 975, WY = GY + 70;
    K.el("path", { d: `M ${WX - 26} ${WY} L ${WX - 14} ${WY - 150} L ${WX + 14} ${WY - 150} L ${WX + 26} ${WY} Z`, fill: "#e0c4b4" }, S.mid);
    K.el("path", { d: `M ${WX + 2} ${WY} L ${WX + 6} ${WY - 150} L ${WX + 14} ${WY - 150} L ${WX + 26} ${WY} Z`, fill: "#b89888" }, S.mid);
    K.el("path", { d: `M ${WX - 20} ${WY - 150} Q ${WX} ${WY - 184} ${WX + 20} ${WY - 150} Z`, fill: "#8a4a5e" }, S.mid);
    const sails = K.g(S.mid, { transform: `translate(${WX},${WY - 156})`, "data-layout-allow-orbit": "true" });
    for (let i = 0; i < 4; i++) { const sg = K.g(sails, { transform: `rotate(${i * 90})` }); K.el("rect", { x: -4, y: -118, width: 8, height: 118, fill: "#6a4a4a" }, sg); K.el("rect", { x: 4, y: -112, width: 26, height: 90, fill: "#f6e2c4" }, sg); }
    K.el("circle", { cx: WX, cy: WY - 156, r: 9, fill: "#6a4a4a" }, S.mid);
    const smoke = [];
    const houses = (o.houses || [[330, 0.42], [430, 0.36], [520, 0.44], [620, 0.34]]).map(([x, s], i) => SN.house(S.mid, { x, y: GY + 98 - (x > 600 ? 10 : 0), s, wall: ["#f2d6b0", "#e9c2a0", "#f6e2c4", "#e0b89a"][i % 4], roof: ["#c8543e", "#a8453e", "#d06a4a", "#b04a50"][i % 4], flip: i % 2, lit: 1 }));
    houses.forEach((h, i) => { const hx = (o.houses || [[330, 0.42], [430, 0.36], [520, 0.44], [620, 0.34]])[i]; for (let k = 0; k < 4; k++) smoke.push({ e: K.el("circle", { fill: "#e8d0d8" }, S.mid), x: hx[0] + (i % 2 ? -1 : 1) * 85 * hx[1], y: GY + 98 - 250 * hx[1], s: hx[1], ph: k / 4 }); });
    (o.trees || [[240, GY + 110, 0.5], [700, GY + 84, 0.45], [760, GY + 88, 0.38]]).forEach(([x, y, s]) => window.ASTEROID.tree(S.mid, x, y, s));
    const haze = K.el("rect", { x: -500, y: GY - 120, width: 2200, height: 200, fill: RO.lgrad(S.defs, RO.id(p + "-hz"), [[0, "#ffc58a", 0], [0.6, "#ffc58a", 0.22], [1, "#ffc58a", 0]]), "data-layout-ignore": "true" }, S.far);
    const boats = [[SX + 260, GY + 40, 0.5], [SX + 520, GY + 70, 0.36]].map(([x, y, sc]) => SN.boat(S.mid, x, y, sc));
    const api = { GY, sun, houses, update: (t) => {
      stars.forEach((q) => q.e.setAttribute("opacity", f(q.a * (0.7 + 0.3 * Math.sin(t * 2.2 + q.ph)))));
      glitter.forEach((q, i) => { const w = q.w * (0.6 + 0.4 * Math.sin(t * 3 + q.ph)); q.e.setAttribute("x", f(q.x - w / 2 + 6 * Math.sin(t * 1.3 + i))); q.e.setAttribute("y", f(q.y)); q.e.setAttribute("width", f(w)); q.e.setAttribute("opacity", f(0.35 + 0.35 * Math.sin(t * 4 + q.ph * 2))); });
      sun.set(0, 1 + 0.015 * Math.sin(t * 3));
      rays.update(t, 0.75);
      sails.setAttribute("transform", `translate(${WX},${WY - 156}) rotate(${f(t * 40)})`);
      smoke.forEach((q) => { const u = (t * 0.35 + q.ph) % 1; q.e.setAttribute("cx", f(q.x + 50 * q.s * u + 6 * Math.sin(t * 2 + q.ph * 6))); q.e.setAttribute("cy", f(q.y - 220 * q.s * u)); q.e.setAttribute("r", f((10 + 26 * u) * q.s * 2)); q.e.setAttribute("opacity", f(0.45 * Math.sin(Math.PI * u))); });
      boats.forEach((b) => b.set(t));
    } };
    api.update(0);
    return api;
  };

  /* foreground detail for a meadow in low warm light: grass tufts (lit on the side facing the Sun, at the left), small
     flowers and pebbles, bigger toward the bottom. o: x0, x1, y0, y1, n, seed, c [grass, shade, lit], flowers */
  SN.meadow = (parent, o = {}) => {
    const g = K.g(parent), Rn = K.rng(o.seed ?? 21), x0 = o.x0 ?? -200, x1 = o.x1 ?? 1280, y0 = o.y0 ?? 1560, y1 = o.y1 ?? 2000;
    const [gc, gs, gl] = o.c || ["#5fb86a", "#2f7c43", "#ffc58a"], items = [];
    for (let i = 0; i < (o.n ?? 46); i++) { const y = y0 + (y1 - y0) * Math.pow(Rn(), 0.8); items.push({ x: x0 + Rn() * (x1 - x0), y, k: (y - y0) / (y1 - y0), r: Rn(), q: Rn() }); }
    items.sort((a, b) => a.y - b.y).forEach((it, i) => {
      const s = 0.6 + 1.1 * it.k, x = it.x, y = it.y;
      if (it.r < 0.62) {
        for (let j = -2; j <= 2; j++) {
          const h = (26 + 18 * Math.cos(j)) * s, lean = j * 7 * s;
          K.el("path", { d: `M ${f(x + j * 5 * s - 4 * s)} ${f(y)} Q ${f(x + j * 5 * s + lean * 0.4)} ${f(y - h * 0.6)} ${f(x + j * 5 * s + lean)} ${f(y - h)} Q ${f(x + j * 5 * s + 2 * s)} ${f(y - h * 0.5)} ${f(x + j * 5 * s + 4 * s)} ${f(y)} Z`, fill: j < 0 ? gl : j === 0 ? gc : gs, opacity: j < 0 ? 0.85 : 1 }, g);
        }
      } else if (it.r < 0.86 && o.flowers !== false) {
        const c = ["#ff7aa8", "#ffd23f", "#fff1d6", "#c9b3ff"][Math.floor(it.q * 4)];
        K.el("path", { d: `M ${f(x)} ${f(y)} L ${f(x + 2 * s)} ${f(y - 30 * s)}`, stroke: gs, "stroke-width": f(3 * s), fill: "none" }, g);
        for (let p = 0; p < 5; p++) { const a = p * 72 * D2R; K.el("circle", { cx: f(x + 2 * s + Math.cos(a) * 6 * s), cy: f(y - 30 * s + Math.sin(a) * 6 * s), r: f(5 * s), fill: c }, g); }
        K.el("circle", { cx: f(x + 2 * s), cy: f(y - 30 * s), r: f(3.5 * s), fill: "#ff9000" }, g);
      } else {
        K.el("ellipse", { cx: f(x), cy: f(y), rx: f(16 * s), ry: f(9 * s), fill: "#7a6a6a" }, g);
        K.el("ellipse", { cx: f(x - 4 * s), cy: f(y - 3 * s), rx: f(9 * s), ry: f(4 * s), fill: gl, opacity: 0.7 }, g);
      }
    });
    return g;
  };
  /* a small sailing boat on the sea, origin at the waterline; set(t) bobs it */
  SN.boat = (parent, x, y, s = 1, o = {}) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), inner = K.g(g, { transform: `scale(${f4(s)})` });
    K.el("path", { d: "M -70 -14 L 70 -14 L 50 10 L -50 10 Z", fill: o.hull || "#3e1c48" }, inner);
    K.el("rect", { x: -3, y: -120, width: 6, height: 108, fill: o.hull || "#3e1c48" }, inner);
    K.el("path", { d: "M 4 -116 L 60 -24 L 4 -24 Z", fill: o.sail || "#ffd6b8" }, inner);
    K.el("path", { d: "M -4 -100 L -48 -24 L -4 -24 Z", fill: o.sail2 || "#f0a090" }, inner);
    return { g, set: (t) => g.setAttribute("transform", `translate(${f(x + 6 * Math.sin(t * 0.5))},${f(y + 3 * Math.sin(t * 1.6))}) rotate(${f(2.5 * Math.sin(t * 1.3))})`) };
  };

  // ------------------------------------------------------------------ props
  /* a small house drawn at unit size and scaled (s = 1: 200 wide); origin at the middle of its base.
     o: x, y, s, wall, wallSh, roof, roofSh, flip (chimney side). set(k) window lights 0..1 */
  SN.house = (parent, o = {}) => {
    const s = o.s ?? 1, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f4(s * (o.flip ? -1 : 1))},${f4(s)})` });
    const wall = o.wall || "#f2d6b0", wsh = o.wallSh || RO.mix(wall, "#3a1a30", 0.22), roof = o.roof || "#c8543e", rsh = o.roofSh || RO.mix(roof, "#2a0a10", 0.25);
    K.el("rect", { x: 70, y: -250, width: 30, height: 70, fill: rsh }, g);
    K.el("rect", { x: -100, y: -170, width: 200, height: 170, fill: wall }, g);
    K.el("rect", { x: 40, y: -170, width: 60, height: 170, fill: wsh }, g);
    K.el("path", { d: "M -122 -166 L 0 -262 L 122 -166 Z", fill: roof }, g);
    K.el("path", { d: "M 0 -262 L 122 -166 L 70 -166 L 0 -224 Z", fill: rsh }, g);
    const wins = [[-70, -132], [6, -132]].map(([x, y]) => ({ glow: K.el("rect", { x: x - 10, y: y - 10, width: 64, height: 66, rx: 12, fill: "#ffcf6e", opacity: 0 }, g), win: K.el("rect", { x, y, width: 44, height: 46, rx: 6, fill: "#2a2050" }, g) }));
    K.el("rect", { x: -64, y: -70, width: 40, height: 70, rx: 6, fill: o.door || "#6a3a3a" }, g);
    const api = { g, set: (k = 1) => wins.forEach((w, i) => { const kk = cl(k * 2 - i * 0.6); w.win.setAttribute("fill", RO.mix("#2a2050", "#ffcf6e", kk)); w.glow.setAttribute("opacity", f(0.35 * kk)); }) };
    api.set(o.lit ?? 0);
    return api;
  };
  /* a sundial seen from the front and a little above; origin at the middle of its base. set(ang deg, len) for the shadow */
  SN.sundial = (parent, o = {}) => {
    const s = o.s ?? 1, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f4(s)})` });
    K.el("rect", { x: -70, y: -170, width: 140, height: 170, rx: 14, fill: "#cfa77a" }, g);
    K.el("rect", { x: 26, y: -170, width: 44, height: 170, rx: 10, fill: "#b48a5e" }, g);
    K.el("rect", { x: -96, y: -14, width: 192, height: 24, rx: 10, fill: "#b48a5e" }, g);
    K.el("ellipse", { cx: 0, cy: -178, rx: 170, ry: 58, fill: "#a8805a" }, g);
    K.el("ellipse", { cx: 0, cy: -188, rx: 166, ry: 54, fill: "#e8cfa4" }, g);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * Math.PI; K.el("rect", { x: f(Math.cos(a) * 130 - 4), y: f(-188 + Math.sin(a) * 42 - 4), width: 8, height: 8, rx: 4, fill: "#a8805a" }, g); }
    const sh = K.el("path", { fill: "#7a5a3c", opacity: 0.55 }, g);
    K.el("path", { d: "M -6 -190 L 0 -300 L 70 -190 Z", fill: "#8a6a4a" }, g);
    K.el("path", { d: "M -6 -190 L 0 -300 L 14 -190 Z", fill: "#a8805a" }, g);
    const api = { g, set: (ang = 60, len = 110) => {
      const a = ang * D2R, ex = Math.cos(a) * len, ey = Math.sin(a) * len * 0.32;
      sh.setAttribute("d", `M -8 -190 L ${f(ex - 6)} ${f(-188 + ey)} L ${f(ex + 6)} ${f(-188 + ey)} L 8 -190 Z`);
    } };
    api.set();
    return api;
  };
  /* a flowering plant in a pot; origin at the base of the pot. set({ open 0..1, droop 0..1, t }) */
  SN.flower = (parent, o = {}) => {
    const s = o.s ?? 1, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)}) scale(${f4(s)})` });
    const pc = o.pot || "#d9774e", psh = RO.mix(pc, "#3a1a10", 0.25);
    const stemG = K.g(g);
    const stem = K.el("path", { fill: "none", stroke: "#3f9d55", "stroke-width": 16, "stroke-linecap": "round" }, stemG);
    const leaves = [[-1, 0.42], [1, 0.6], [-1, 0.75]].map(([side, u]) => ({ side, u, e: K.el("path", { fill: side < 0 ? "#5fcf6a" : "#3f9d55" }, stemG), v: K.el("path", { fill: "none", stroke: "#2f7c43", "stroke-width": 4, "stroke-linecap": "round" }, stemG) }));
    const head = K.g(stemG), petals = [], P = o.petal || "#ff7aa8", Psh = RO.mix(P, "#5a1030", 0.25);
    for (let i = 0; i < 6; i++) petals.push({ a: i * 60, e: K.el("path", { d: "M 0 0 C -26 -20 -28 -70 0 -86 C 28 -70 26 -20 0 0 Z", fill: i % 2 ? P : Psh }, head) });
    const core = K.el("circle", { r: 0, fill: "#ffd23f" }, head), coreHi = K.el("circle", { r: 0, fill: "#fff2a8" }, head);
    const bud = K.g(head);
    K.el("path", { d: "M 0 6 C -30 -10 -24 -64 0 -78 C 24 -64 30 -10 0 6 Z", fill: "#5fcf6a" }, bud);
    K.el("path", { d: "M 0 -20 C -10 -36 -8 -66 0 -78 C 8 -66 10 -36 0 -20 Z", fill: P }, bud);
    K.el("path", { d: "M 0 6 C -30 -10 -26 -40 -14 -46 C -10 -24 -4 -8 0 6 Z", fill: "#3f9d55" }, bud);
    K.el("path", { d: "M -70 -150 L 70 -150 L 54 0 L -54 0 Z", fill: pc }, g);
    K.el("path", { d: "M 20 -150 L 70 -150 L 54 0 L 30 0 Z", fill: psh }, g);
    K.el("rect", { x: -82, y: -178, width: 164, height: 36, rx: 10, fill: pc }, g);
    K.el("rect", { x: 30, y: -178, width: 52, height: 36, rx: 10, fill: psh }, g);
    K.el("ellipse", { cx: 0, cy: -178, rx: 74, ry: 12, fill: "#5a3a2e" }, g);
    const H = o.h ?? 330;
    const api = { g, head, set: (q = {}) => {
      const open = cl(q.open || 0), dr = cl(q.droop || 0), t = q.t || 0;
      const sway = 4 * Math.sin(t * 1.3) + 2 * Math.sin(t * 2.9);
      const tip = [sway + 70 * dr, -178 - H + 150 * dr * dr], mid = [sway * 0.4 + 10 * dr, -178 - H * 0.55];
      stem.setAttribute("d", `M 0 -178 Q ${f(mid[0])} ${f(mid[1])} ${f(tip[0])} ${f(tip[1])}`);
      leaves.forEach((l) => {
        const u = l.u, bx = 2 * (1 - u) * u * mid[0] + u * u * tip[0], by = (1 - u) * (1 - u) * -178 + 2 * (1 - u) * u * mid[1] + u * u * tip[1];
        const ang = l.side * (52 - 40 * dr) + (l.side < 0 ? 180 : 0), L = 92 - 10 * dr, a = ang * D2R, ex = bx + Math.cos(a) * L, ey = by + Math.sin(a) * L * 0.6 + 30 * dr;
        const nx = -Math.sin(a) * 22, ny = Math.cos(a) * 22;
        l.e.setAttribute("d", `M ${f(bx)} ${f(by)} Q ${f((bx + ex) / 2 + nx)} ${f((by + ey) / 2 + ny)} ${f(ex)} ${f(ey)} Q ${f((bx + ex) / 2 - nx)} ${f((by + ey) / 2 - ny)} ${f(bx)} ${f(by)} Z`);
        l.v.setAttribute("d", `M ${f(bx)} ${f(by)} L ${f(bx + (ex - bx) * 0.8)} ${f(by + (ey - by) * 0.8)}`);
      });
      head.setAttribute("transform", `translate(${f(tip[0])},${f(tip[1])}) rotate(${f(sway * 0.8 + 70 * dr * dr)})`);
      const k = RG.back(open, 1.4);
      petals.forEach((p, i) => {
        const a = p.a + (1 - open) * 0, sc = Math.max(0.001, 0.2 + 0.85 * k);
        p.e.setAttribute("transform", `rotate(${f(a)}) scale(${f4(sc * 0.95)},${f4(sc)})`);
        p.e.setAttribute("opacity", f(cl(open * 3)));
      });
      core.setAttribute("r", f(30 * open)); coreHi.setAttribute("r", f(12 * open)); coreHi.setAttribute("cx", f(-8 * open)); coreHi.setAttribute("cy", f(-8 * open));
      bud.setAttribute("opacity", f(1 - cl(open * 2.5)));
      bud.setAttribute("transform", `scale(${f4(1 - 0.3 * open)})`);
    } };
    api.set({});
    return api;
  };
  /* the plant's "night timer": a dial with a moon; the ring fills while it is dark. set(u 0..1, k opacity, dark 0..1) */
  SN.timer = (parent, o = {}) => {
    const r = o.r ?? 90, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)})` });
    K.el("circle", { r: f(r + 16), fill: "#1b1f4d", opacity: 0.9 }, g);
    K.el("circle", { r: f(r), fill: "none", stroke: "#3b4180", "stroke-width": 18 }, g);
    const C = 2 * Math.PI * r;
    const arc = K.el("circle", { r: f(r), fill: "none", stroke: "#c9b3ff", "stroke-width": 18, "stroke-linecap": "round", transform: "rotate(-90)", "stroke-dasharray": `0 ${f(C)}` }, g);
    const moon = K.g(g);
    K.el("circle", { r: f(r * 0.48), fill: "#f6f1ff" }, moon);
    K.el("circle", { cx: f(r * 0.24), cy: f(-r * 0.16), r: f(r * 0.42), fill: "#1b1f4d" }, moon);
    const hand = K.el("rect", { x: -4, y: f(-r - 18), width: 8, height: 26, rx: 4, fill: "#fff1d6" }, g);
    const api = { g, set: (u = 0, k = 1, dark = 1) => {
      const uu = cl(u);
      arc.setAttribute("stroke-dasharray", `${f(Math.max(0.01, uu * C))} ${f(C)}`);
      hand.setAttribute("transform", `rotate(${f(uu * 360)})`);
      moon.setAttribute("opacity", f(0.35 + 0.65 * cl(dark)));
      g.setAttribute("opacity", f(cl(k)));
    } };
    api.set(0, 0);
    return api;
  };
  /* a melatonin molecule shown as a little lilac crescent in a soft bubble. set(k) */
  SN.melatonin = (parent, o = {}) => {
    const r = o.r ?? 26, g = K.g(parent, { "data-layout-allow-orbit": "true" });
    K.el("circle", { r: f(r * 1.5), fill: "#c9b3ff", opacity: 0.22 }, g);
    K.el("circle", { r: f(r), fill: "#e9dcff" }, g);
    K.el("circle", { cx: f(r * 0.42), cy: f(-r * 0.28), r: f(r * 0.86), fill: "#7d5fd6" }, g);
    return g;
  };
  /* a bed seen from straight above; origin at its centre. api.under holds the sleeper, api.over the blanket.
     set({ k (blanket wiggle 0..1), t, bump (x, the knees) }) */
  SN.bed = (parent, o = {}) => {
    const w = o.w ?? 520, h = o.h ?? 900, g = K.g(parent, { transform: `translate(${f(o.x || 0)},${f(o.y || 0)})` });
    K.el("rect", { x: f(-w / 2 - 26), y: f(-h / 2 - 50), width: f(w + 52), height: f(h + 80), rx: 26, fill: "#7a4f3a" }, g);
    K.el("rect", { x: f(-w / 2 - 26), y: f(-h / 2 - 50), width: f(w + 52), height: 60, rx: 22, fill: "#5e3a2c" }, g);
    K.el("rect", { x: f(-w / 2), y: f(-h / 2), width: f(w), height: f(h), rx: 30, fill: "#eef2fb" }, g);
    K.el("rect", { x: f(-w * 0.36), y: f(-h / 2 + 34), width: f(w * 0.72), height: 190, rx: 60, fill: "#ffffff" }, g);
    K.el("rect", { x: f(-w * 0.36), y: f(-h / 2 + 170), width: f(w * 0.72), height: 54, rx: 27, fill: "#dde4f4" }, g);
    const under = K.g(g), over = K.g(g);
    const blanket = K.el("path", { fill: o.c || "#5b6fd6" }, over), fold = K.el("path", { fill: o.c2 || "#8fa0ff" }, over);
    const stripe = K.el("path", { fill: "none", stroke: o.c3 || "#4657b8", "stroke-width": 16, opacity: 0.6 }, over);
    const top = o.top ?? -h / 2 + 320;
    const api = { g, under, over, set: (q = {}) => {
      const k = q.k || 0, t = q.t || 0, wv = (x) => 8 * k * Math.sin(t * 7 + x * 0.02);
      const L = -w / 2 - 6, Rr = w / 2 + 6, B = h / 2 + 10;
      blanket.setAttribute("d", `M ${f(L)} ${f(top + 20 + wv(L))} Q ${f(L + w * 0.25)} ${f(top - 6 + wv(0))} 0 ${f(top + wv(60))} Q ${f(Rr - w * 0.25)} ${f(top - 6 + wv(120))} ${f(Rr)} ${f(top + 20 + wv(Rr))} L ${f(Rr + 8)} ${f(B)} L ${f(L - 8)} ${f(B)} Z`);
      fold.setAttribute("d", `M ${f(L)} ${f(top + 20 + wv(L))} Q ${f(L + w * 0.25)} ${f(top - 6 + wv(0))} 0 ${f(top + wv(60))} Q ${f(Rr - w * 0.25)} ${f(top - 6 + wv(120))} ${f(Rr)} ${f(top + 20 + wv(Rr))} L ${f(Rr)} ${f(top + 96)} Q 0 ${f(top + 74 + wv(30))} ${f(L)} ${f(top + 96)} Z`);
      stripe.setAttribute("d", `M ${f(L)} ${f(top + 150)} Q 0 ${f(top + 128 + wv(80))} ${f(Rr)} ${f(top + 150)}`);
    } };
    api.set({});
    return api;
  };
  /* sunglasses for a rig character that was made with lookOver { glasses: "round" } */
  SN.shades = (pers) => {
    const root = pers.g;
    root.querySelectorAll('circle[fill="#dfeaff"]').forEach((c) => { c.setAttribute("fill", "#1b1f3a"); c.setAttribute("fill-opacity", "0.92"); });
  };
  /* a beach parasol; origin at the foot of its pole */
  SN.parasol = (parent, x, y, s = 1) => {
    const g = K.g(parent, { transform: `translate(${f(x)},${f(y)}) scale(${f4(s)})` }), id = RO.id("ps"), R = 250, B = -400;
    K.el("rect", { x: -6, y: B - 120, width: 12, height: 520, rx: 6, fill: "#f4e6d0" }, g);
    const canopy = `M ${-R} ${B} Q 0 ${B - R * 1.05} ${R} ${B} Q ${R * 0.75} ${B + 26} ${R * 0.5} ${B} Q ${R * 0.25} ${B + 26} 0 ${B} Q ${-R * 0.25} ${B + 26} ${-R * 0.5} ${B} Q ${-R * 0.75} ${B + 26} ${-R} ${B} Z`;
    K.el("path", { d: canopy }, K.el("clipPath", { id }, g));
    K.el("path", { d: canopy, fill: "#ff7a4a" }, g);
    const st = K.g(g, { "clip-path": `url(#${id})` }), ax = 0, ay = B - R * 0.52;
    [[-0.75, -0.5], [-0.25, 0], [0.25, 0.5], [0.75, 1.0]].forEach(([u0, u1], i) => { if (i % 2) return; K.el("path", { d: `M ${ax} ${ay} L ${f(u0 * R * 1.1)} ${B + 40} L ${f(u1 * R * 1.1)} ${B + 40} Z`, fill: "#fff1d6" }, st); });
    K.el("path", { d: `M ${-R} ${B} Q 0 ${B - R * 1.05} ${R} ${B} Q 0 ${B - R * 0.7} ${-R} ${B} Z`, fill: "#ffffff", opacity: 0.18, "clip-path": `url(#${id})` }, g);
    K.el("circle", { cx: 0, cy: B - R * 0.53, r: 12, fill: "#f4e6d0" }, g);
    return g;
  };
  /* a small flapping bird silhouette, nose to +x; update(t) flaps */
  SN.bird = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-allow-orbit": "true" }), e = K.el("path", { fill: "none", stroke: o.c || "#2a1a3a", "stroke-width": f(o.w ?? 6), "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
    return { g, update: (t) => { const k = Math.sin(t * 9 + (o.ph || 0)) * 14; e.setAttribute("d", `M -26 ${f(-k)} Q -12 ${f(-k * 0.4 - 4)} 0 2 Q 12 ${f(-k * 0.4 - 4)} 26 ${f(-k)}`); } };
  };
  /* an aurora: soft green ribbons waving across the top of the sky. update(t, k) */
  SN.aurora = (parent, o = {}) => {
    const g = K.g(parent, { "data-layout-ignore": "true" }), list = [], id = RO.id(o.p || "au");
    const gr = K.el("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, K.el("defs", {}, g));
    [[0, "#7dffb0", 0], [0.55, "#5fe8a0", 0.55], [1, "#3fb8ff", 0]].forEach(([of, c, a]) => K.el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, gr));
    for (let i = 0; i < (o.n ?? 3); i++) list.push({ e: K.el("path", { fill: `url(#${id})` }, g), y: (o.y ?? 360) + i * 90, ph: i * 1.7, h: 240 - i * 40 });
    const api = { g, update: (t, k = 1) => list.forEach((q) => {
      const top = [], bot = [];
      for (let j = 0; j <= 16; j++) {
        const x = -200 + (1480 * j) / 16, y = q.y + 70 * Math.sin(j * 0.6 + t * 0.6 + q.ph) + 30 * Math.sin(j * 1.7 - t * 0.9);
        top.push([x, y - q.h * (0.6 + 0.4 * Math.sin(j * 0.9 + t + q.ph))]); bot.push([x, y]);
      }
      q.e.setAttribute("d", K.smooth(top.concat(bot.reverse()), true));
      q.e.setAttribute("opacity", f(cl(k) * 0.55));
    }) };
    api.update(0, 0);
    return api;
  };
})();
