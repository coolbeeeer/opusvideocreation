/* kit-heart.js: hearts, blood and bodies for "Could 2 Hearts Make You Superhuman?" (projects/two-hearts-short).
   Load after kit.js, kit-plus.js, kit-ocean.js and kit-human.js. Seek-safe: shapes are built once and driven by plain
   numbers; randomness comes from K.rng; nothing reads the clock.

   Colour rule: bright red = oxygen-rich blood, plum = oxygen-poor blood (human blood is never drawn blue; octopus
   blood really is blue), gold = what actually makes you stronger.

   HE.C                      palette
   HE.lubdub(t, bpm, ph)     contraction 0..1 of a heart at film time t (atria, then ventricles)
   HE.heart(parent, o)       front-view anatomical heart; api.set({ c, face, gray, ring })
   HE.person(parent, o)      front-view person (chest and calf cutaways, cape, faces, arm poses); api.set({...})
   HE.ecg(parent, o)         a scrolling ECG trace; api.update(t)
   HE.octopus(parent, o)     octopus with a mantle cutaway: two gill hearts and one main heart, blue blood
   HE.rbc / HE.o2            red blood cell (plum -> red as it loads oxygen), an oxygen molecule
   HE.bottle, HE.spleen, HE.legCut, HE.title, HE.wipe, HE.stamp, reef helpers
*/
(function () {
  const K = window.KIT, KP = window.KITPLUS, KO = window.OCEAN, KH = window.HUMAN;
  const f = K.f;
  const HE = (window.HEART = {});
  let uid = 0;
  const el = (tag, a, p) => K.el(tag, a, p);
  const rect = (p, x, y, w, h, fill, rx = 0, extra = {}) => el("rect", Object.assign({ x: f(x), y: f(y), width: f(w), height: f(h), rx: f(rx), fill }, extra), p);
  const circ = (p, x, y, r, fill, extra = {}) => el("circle", Object.assign({ cx: f(x), cy: f(y), r: f(r), fill }, extra), p);
  const ell = (p, x, y, rx, ry, fill, extra = {}) => el("ellipse", Object.assign({ cx: f(x), cy: f(y), rx: f(rx), ry: f(ry), fill }, extra), p);
  const path = (p, d, fill, extra = {}) => el("path", Object.assign({ d, fill }, extra), p);
  const tube = (p, d, stroke, w, extra = {}) => el("path", Object.assign({ d, fill: "none", stroke, "stroke-width": f(w), "stroke-linecap": "round", "stroke-linejoin": "round" }, extra), p);
  HE.rect = rect; HE.circ = circ; HE.ell = ell; HE.path = path; HE.tube = tube;
  const clamp = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  HE.sm = sm; HE.clamp = clamp;
  const mix = (a, b, u) => {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    return "#" + [16, 8, 0].map((s) => Math.round(((pa >> s) & 255) * (1 - u) + ((pb >> s) & 255) * u).toString(16).padStart(2, "0")).join("");
  };
  HE.mix = mix;

  HE.C = {
    rich: "#e23a48", richHi: "#ff7a72", richShade: "#a51d38",          // oxygen-rich blood (arteries)
    poor: "#7d2a5f", poorHi: "#a54b84", poorShade: "#561a43",          // oxygen-poor blood (veins)
    muscle: "#c8354a", muscleHi: "#e8636a", muscleShade: "#93203a", muscleDeep: "#6f1530",
    fat: "#f3c46e", coronary: "#ff9384",
    gold: "#ffb53a", goldHi: "#ffe29a", goldShade: "#d9861a",
    lung: "#f0a3b2", lungShade: "#d27f95", lungHi: "#ffc6d0", cavity: "#3a1030", cavityDeep: "#22081d",
    bone: "#f6e9d6", boneShade: "#dcc8ad",
    navy: "#14204d", ink: "#1c1233", white: "#ffffff",
    octo: "#d8643f", octoShade: "#a8452a", octoHi: "#f59468", octoSpot: "#b5502f", sucker: "#f8cdb0",
    octoBlood: "#4d86f0", octoBloodHi: "#9cc4ff",
  };
  K.C.banner.plum = ["#7d2a5f", "#4d1638"];
  K.C.banner.gold = ["#c77812", "#80480a"];
  K.C.banner.amber = K.C.banner.amber || ["#b86d14", "#7a4609"];
  K.C.banner.ocean = K.C.banner.ocean || ["#1c63b8", "#103d75"];

  HE.linGrad = (defs, id, stops, x2 = 0, y2 = 1) => {
    const g = el("linearGradient", { id, x1: 0, y1: 0, x2, y2 }, defs);
    stops.forEach((c, i) => el("stop", { offset: f(i / (stops.length - 1)), "stop-color": c }, g));
    return `url(#${id})`;
  };
  HE.radGrad = (defs, id, stops) => {
    const g = el("radialGradient", { id, cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    stops.forEach(([o, c, a]) => el("stop", { offset: o, "stop-color": c, "stop-opacity": a ?? 1 }, g));
    return `url(#${id})`;
  };

  /* Contraction of a beating heart at time t: 0 relaxed .. 1 squeezed. The atria kick first (small), then the
     ventricles squeeze (big): "lub" and "dub". ph shifts the beat (seconds). */
  HE.lubdub = (t, bpm = 72, ph = 0) => {
    const T = 60 / bpm, u = ((((t + ph) % T) + T) % T) / T;
    const atria = u < 0.12 ? Math.sin((u / 0.12) * Math.PI) * 0.35 : 0;
    const vent = u >= 0.1 && u < 0.42 ? Math.pow(Math.sin(((u - 0.1) / 0.32) * Math.PI), 1.4) : 0;
    return Math.max(atria, vent);
  };
  /* The time of the k-th ventricular squeeze at or after t (for sound cues): */
  HE.beatTimes = (t0, t1, bpm = 72, ph = 0) => {
    const T = 60 / bpm, out = [];
    for (let k = Math.ceil((t0 + ph - 0.1 * T) / T); k * T - ph + 0.1 * T <= t1; k++) out.push(k * T - ph + 0.1 * T);
    return out;
  };

  // ------------------------------------------------------------------ the anatomical heart (front view)
  /* Centred near (0, 0); about 220 wide and 330 tall including the great vessels (they reach y -190).
     Viewer's left = the person's right: right atrium + vena cava on the left, the apex (left ventricle) lower right.
     o: { s (scale), face (eyes + mouth), band (an athlete's sweatband), prefix, glow (pulse ring), ivc (length of the
     inferior vena cava stub, default 1; 0.55 ends it level with the apex so the heart can stand on a surface) }.
     api.set({ c }) contraction 0..1 (from HE.lubdub), { gray } 0..1 drains the colour (a stopped heart),
     { mood } -1 sad .. 1 happy (with a face), { look: [x, y] } eye direction. */
  HE.heart = (parent, o = {}) => {
    const C = HE.C, g = K.g(parent), id = o.prefix || `he${++uid}`;
    const root = K.g(g, { transform: `scale(${f(o.s ?? 1)})` });
    const ring = circ(root, 0, 10, 150, "none", { stroke: C.richHi, "stroke-width": 10, opacity: 0 });
    const back = K.g(root), body = K.g(root), front = K.g(root);
    const v = (d, c, w, hi, lay = back) => {                     // a vessel: dark edge, body, highlight line
      tube(lay, d, mix(c, "#2a0a1e", 0.35), w + 8);
      tube(lay, d, c, w);
      tube(lay, d, mix(c, "#ffffff", 0.35), w * 0.22, { opacity: 0.75, transform: "translate(-3,-2)" });
    };
    // great vessels behind the heart body (drawn back to front)
    path(back, "M 22 -62 C 30 -100 44 -124 58 -128 C 74 -126 82 -104 84 -62 Z", C.poorShade);            // fills the arch's hole
    v("M 36 -106 C 14 -118 -16 -122 -42 -114", C.poor, 18);                                              // right pulmonary artery (behind the aorta)
    v("M 98 -14 C 120 -20 138 -24 154 -18", C.rich, 13);                                                // pulmonary veins (oxygen-rich, into the left atrium)
    v("M 102 8 C 124 8 140 12 154 20", C.rich, 12);
    v("M -50 -40 C -54 -80 -52 -120 -48 -156", C.poor, 34);                                             // superior vena cava
    const ivc = o.ivc ?? 1;                                                                              // < 1: a short stub (a heart standing on something)
    v(`M -70 96 C ${f(-70 - 4 * ivc)} ${f(96 + 22 * ivc)} ${f(-70 - 8 * ivc)} ${f(96 + 40 * ivc)} ${f(-70 - 10 * ivc)} ${f(96 + 60 * ivc)}`, C.poor, 28); // inferior vena cava
    v("M 20 -150 L 13 -196", C.rich, 13); v("M 43 -160 L 43 -206", C.rich, 12); v("M 66 -154 L 76 -198", C.rich, 12);   // arch branches
    v("M 6 -46 C 2 -110 16 -152 46 -158 C 76 -162 92 -140 90 -100 L 92 -60", C.rich, 40);             // aorta: ascending, arch, descending
    // the body: ventricles and atria
    const shape = [[-72, -50], [-104, -18], [-112, 32], [-92, 80], [-46, 116], [24, 144], [72, 136], [100, 100], [110, 44], [104, -6], [82, -42], [40, -56], [0, -52]];
    const bodyBase = path(body, K.smooth(shape, true), C.muscle);
    const shadeShape = [[104, -6], [110, 44], [100, 100], [72, 136], [24, 144], [40, 112], [70, 70], [84, 20], [84, -20]];
    const bodyShade = path(body, K.smooth(shadeShape, true), C.muscleShade);
    const atrium = path(body, K.smooth([[-72, -50], [-104, -18], [-112, 30], [-92, 50], [-64, 30], [-50, -10], [-44, -44]], true), mix(C.muscle, "#ffffff", 0.08));
    const auricle = path(body, K.smooth([[70, -44], [100, -50], [118, -34], [104, -14], [80, -18]], true), C.muscleShade);
    const hi = path(body, K.smooth([[-86, 0], [-72, -30], [-40, -40], [-30, -24], [-58, -6], [-74, 20]], true), C.muscleHi, { opacity: 0.8 });
    const hi2 = path(body, K.smooth([[-30, 40], [-6, 24], [4, 44], [-16, 70]], true), C.muscleHi, { opacity: 0.45 });
    // grooves with fat and coronary vessels
    tube(body, "M 14 -48 C 24 10 34 70 50 136", C.fat, 20, { opacity: 0.85 });
    tube(body, "M 14 -48 C 24 10 34 70 50 136", C.coronary, 7);
    tube(body, "M -40 -40 C -78 -10 -96 40 -70 92 C -52 118 -10 128 22 140", C.fat, 14, { opacity: 0.75 });
    tube(body, "M -40 -40 C -78 -10 -96 40 -70 92 C -52 118 -10 128 22 140", C.coronary, 5);
    tube(body, "M 30 20 C 50 30 64 50 76 74", C.coronary, 4, { opacity: 0.8 });
    tube(body, "M -24 50 C -40 64 -48 80 -50 100", C.coronary, 3.5, { opacity: 0.7 });
    // pulmonary trunk in front of the aorta (oxygen-poor, from the right ventricle)
    v("M -6 -34 C 6 -76 24 -96 44 -104", C.poor, 34, null, front);
    v("M 40 -104 C 64 -112 92 -112 118 -100", C.poor, 19, null, front);
    // optional face and sweatband
    let eyes = null, mouth = null, band = null;
    if (o.face) {
      eyes = KP.eyes(front, { r: 15, gap: 40, x: -14, y: 40, lid: C.muscleShade, prefix: id });
      mouth = tube(front, "", C.muscleDeep, 6);
    }
    if (o.band) {
      band = K.g(front);
      path(band, "M -104 -2 C -40 -26 40 -26 108 -4 L 112 22 C 40 2 -40 2 -108 24 Z", "#ffffff");
      path(band, "M -106 6 C -40 -16 40 -16 110 6 L 111 13 C 40 -8 -40 -8 -107 15 Z", "#ff6f59");
    }
    const gray = el("path", { d: K.smooth(shape, true), fill: "#8a8496", opacity: 0 }, body);
    const api = { g, root, body, front, c: 0, gray: 0, mood: 0.6, look: [0, 0] };
    api.set = (vv = {}) => {
      Object.assign(api, vv);
      const c = api.c;
      body.setAttribute("transform", `translate(0,${f(-10 * c)}) scale(${f(1 - 0.065 * c)},${f(1 - 0.085 * c)}) translate(0,${f(10 * c)})`);
      front.setAttribute("transform", `scale(${f(1 - 0.03 * c)})`);
      gray.setAttribute("opacity", f(0.75 * api.gray));
      ring.setAttribute("opacity", f(o.glow ? 0.55 * c : 0));
      ring.setAttribute("r", f(150 + 50 * c));
      if (eyes) {
        eyes.lx = api.look[0]; eyes.ly = api.look[1]; eyes.update();
        const m = api.mood;
        mouth.setAttribute("d", `M -36 82 Q -14 ${f(82 + 18 * m)} 8 82`);
      }
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ a front-view person
  HE.YOU = {
    skin: "#d9996f", skinShade: "#b97850", skinHi: "#eeb58e", hair: "#3b2420", hairHi: "#5d3a30",
    shirt: "#22888c", shirtShade: "#17686c", shirtHi: "#3fb0ae", pants: "#2e3b6c", pantsShade: "#202a52", pantsHi: "#46589a",
    shoe: "#f4efe6", shoeShade: "#cfc6b6", sole: "#ff7a59", eye: "#1c1233", cheek: "#ef8f86",
  };
  HE.BRO = Object.assign({}, HE.YOU, {                           // the friend who skips leg day
    skin: "#a8704c", skinShade: "#87553a", skinHi: "#c48c66", hair: "#1e1414", hairHi: "#3a2a26",
    shirt: "#e04f4a", shirtShade: "#b13a38", shirtHi: "#ff7a6e", pants: "#3b3f4f", pantsShade: "#2a2d39", pantsHi: "#555a6e",
    shoe: "#2b2b36", shoeShade: "#1c1c24", sole: "#f4efe6",
  });
  /* Feet on y = 0, head centre near y -905, facing the viewer. o: { look, build: { torso, arm, leg } (width
     multipliers), chest (a cutaway window), calves (two shin windows), cape, prefix }.
     api.set({ arms: [[a1, a2], [a1, a2]] (viewer's left arm, right arm; degrees from hanging down, + = outward;
     a2 bends the forearm), head: { rot, dy }, face: { eye 0..1, mouth -1..1.5, open 0..1, brow -1..1, look [x, y] },
     cape 0..1, wave (cape phase), lean (deg), bob (px), chest 0..1 (window open), calf 0..1, calfGlow 0..1 }) */
  HE.person = (parent, o = {}) => {
    const L = Object.assign({}, HE.YOU, o.look || {}), B = Object.assign({ torso: 1, arm: 1, leg: 1 }, o.build || {});
    const C = HE.C, id = o.prefix || `hp${++uid}`;
    const g = K.g(parent), all = K.g(g);
    const shW = 122 * B.torso, waW = 88 * Math.min(1.25, B.torso), hipY = -500;
    // cape (behind everything)
    const cape = K.g(all, { opacity: 0 });
    const capeBack = path(cape, "", "#7d1530"), capeFront = path(cape, "", "#c8233f"), capeHi = path(cape, "", "#e2484f", { opacity: 0.6 });
    // legs
    const legs = [-1, 1].map((s) => {
      const lg = K.g(all);
      const thigh = path(lg, "", s < 0 ? L.pants : L.pantsShade), shin = path(lg, "", s < 0 ? L.pants : L.pantsShade);
      const hiL = path(lg, "", L.pantsHi, { opacity: 0.6 });
      const shoe = K.g(lg);
      ell(shoe, 0, 4, 56, 16, L.sole); ell(shoe, 0, -8, 52, 26, L.shoe); ell(shoe, -10 * s, -16, 22, 9, "#ffffff", { opacity: 0.7 });
      path(shoe, "M -40 -8 Q 0 -30 40 -8", "none", { stroke: L.shoeShade, "stroke-width": 5 });
      return { s, lg, thigh, shin, hiL, shoe };
    });
    // calf windows (X-ray cutaways on the shins)
    const calves = [-1, 1].map((s) => {
      const cg = K.g(all, { opacity: 0 }), cid = `${id}-calf${s < 0 ? "l" : "r"}`;
      const cp = el("clipPath", { id: cid }, cg); const cshape = ell(cp, 0, 0, 30, 82, "#000");
      ell(cg, 0, 0, 36, 88, L.skinShade);
      const inner = K.g(cg, { "clip-path": `url(#${cid})` });
      rect(inner, -40, -100, 80, 200, C.cavity);
      const muscle = path(inner, "", C.muscle), mHi = path(inner, "", C.muscleHi, { opacity: 0.7 });
      const vein = tube(inner, "M 4 90 L 4 -90", C.poor, 13);
      const valves = [-40, 10, 60].map((y) => path(inner, "", C.poorHi));
      const glow = ell(cg, 0, 0, 40, 92, "none", { stroke: C.gold, "stroke-width": 9, opacity: 0 });
      return { s, cg, inner, muscle, mHi, vein, valves, glow };
    });
    const pelvis = path(all, "", L.pants);
    const belt = path(all, "", L.pantsShade);
    // torso
    const torso = path(all, "", L.shirt), torsoShade = path(all, "", L.shirtShade), torsoHi = path(all, "", L.shirtHi, { opacity: 0.55 });
    const neck = rect(all, -26, -850, 52, 56, L.skinShade, 14);
    const collar = path(all, "M -44 -806 Q 0 -770 44 -806 L 38 -812 Q 0 -786 -38 -812 Z", L.shirtShade);
    // chest window
    const chest = K.g(all, { opacity: 0 }), chId = `${id}-chest`;
    const ccp = el("clipPath", { id: chId }, chest); const chShape = ell(ccp, 0, -688, 92, 104, "#000");
    const chRim = ell(chest, 0, -688, 100, 112, L.skinShade);
    const chIn = K.g(chest, { "clip-path": `url(#${chId})` });
    rect(chIn, -110, -800, 220, 230, C.cavity);
    const lungs = [-1, 1].map((s) => {
      const lgp = K.g(chIn);
      path(lgp, K.smooth([[s * 20, -770], [s * 70, -770], [s * 96, -700], [s * 92, -610], [s * 40, -592], [s * 22, -660]], true), C.lungShade);
      path(lgp, K.smooth([[s * 26, -762], [s * 66, -760], [s * 86, -700], [s * 82, -622], [s * 44, -608], [s * 30, -664]], true), C.lung);
      for (let k = 0; k < 4; k++) tube(lgp, `M ${f(s * 40)} ${f(-740 + k * 34)} q ${f(s * 20)} 8 ${f(s * 36)} 4`, C.lungShade, 3, { opacity: 0.7 });
      return lgp;
    });
    const ribs = K.g(chIn);
    for (let k = 0; k < 5; k++) {
      const y = -760 + k * 36;
      [-1, 1].forEach((s) => tube(ribs, `M ${f(s * 16)} ${f(y)} C ${f(s * 60)} ${f(y - 10)} ${f(s * 96)} ${f(y + 6)} ${f(s * 104)} ${f(y + 30)}`, C.bone, 9, { opacity: 0.32 }));
    }
    rect(ribs, -12, -780, 24, 150, C.bone, 10, { opacity: 0.28 });
    const organs = K.g(chIn);                                         // scenes put hearts in here (centred near 0, -680)
    // arms
    const arms = [-1, 1].map((s) => {
      const ag = K.g(all);
      const up = path(ag, "", o.tank ? (s < 0 ? L.skin : L.skinShade) : (s < 0 ? L.shirt : L.shirtShade)), fore = path(ag, "", s < 0 ? L.skin : L.skinShade);
      const sleeve = path(ag, "", s < 0 ? L.shirt : L.shirtShade, { opacity: o.tank ? 0 : 1 });
      const bicep = o.tank ? path(ag, "", L.skinHi, { opacity: 0.55 }) : null;
      const hand = circ(ag, 0, 0, 19 * Math.min(1.3, B.arm), s < 0 ? L.skin : L.skinShade);
      return { s, ag, up, fore, sleeve, hand, bicep };
    });
    // head
    const head = K.g(all);
    const ears = [-1, 1].map((s) => ell(head, s * 74, 4, 15, 22, L.skinShade));
    const hairBack = path(head, "M -80 -10 C -92 -90 -40 -122 0 -120 C 46 -122 96 -86 82 -10 C 70 -40 -60 -40 -80 -10 Z", L.hair);
    const face = ell(head, 0, 0, 74, 82, L.skin);
    path(head, "M 40 -54 C 74 -30 78 30 50 62 C 30 80 6 84 -10 82 C 30 70 62 30 40 -54 Z", L.skinShade, { opacity: 0.35 });
    const hair = path(head, "M -78 -18 C -82 -86 -30 -110 6 -104 C 52 -102 86 -70 78 -20 C 64 -44 40 -56 16 -52 C -6 -48 -26 -64 -40 -50 C -52 -40 -66 -34 -78 -18 Z", L.hair);
    tube(head, "M -50 -76 Q -10 -96 34 -82", L.hairHi, 7, { opacity: 0.8 });
    const cheeks = [-1, 1].map((s) => ell(head, s * 42, 30, 13, 8, L.cheek, { opacity: 0.4 }));
    const eyesG = K.g(head);
    const eyes = [-1, 1].map((s) => {
      const e = ell(eyesG, s * 28, -2, 8.5, 11, L.eye), gl = circ(eyesG, s * 28 - 2.5, -6, 3, "#ffffff");
      const shut = tube(eyesG, "", L.eye, 4.5, { opacity: 0 });
      return { s, e, gl, shut };
    });
    const brows = [-1, 1].map((s) => tube(head, "", L.hair, 6));
    const nose = path(head, "M -6 12 Q 0 26 8 20 Q 4 14 -6 12 Z", L.skinShade);
    const mouth = tube(head, "", "#7a3040", 5.5);
    const mouthO = ell(head, 0, 46, 13, 0, "#6a2234", { opacity: 0 });
    const api = { g, all, organs, chest, lungs, calves, legs, arms, head, eyesG, B, L,
      st: { arms: [[6, 4], [6, 4]], head: { rot: 0, dy: 0, dx: 0 }, face: { eye: 1, mouth: 0.8, open: 0, brow: 0, look: [0, 0] },
            cape: 0, wave: 0, lean: 0, bob: 0, chest: 0, calf: 0, calfGlow: 0, squeeze: [0, 0], flow: 0 } };
    const D2R = Math.PI / 180, T = KH.taper;
    api.set = (v = {}) => {
      const st = api.st;
      for (const k in v) st[k] = (typeof v[k] === "object" && !Array.isArray(v[k]) && st[k]) ? Object.assign({}, st[k], v[k]) : v[k];
      all.setAttribute("transform", `translate(0,${f(-st.bob)}) rotate(${f(st.lean)} 0 -500)`);
      // legs: hips -> knees -> ankles
      legs.forEach((lg) => {
        const s = lg.s, lw = B.leg, hip = [s * 50, hipY], knee = [s * 56, -270], ank = [s * 54, -52];
        lg.thigh.setAttribute("d", T(hip, 50 * lw, knee, 36 * lw));
        lg.shin.setAttribute("d", T(knee, 36 * lw, ank, 27 * lw));
        lg.hiL.setAttribute("d", T([hip[0] - s * 18 * lw, hip[1] + 30], 7 * lw, [knee[0] - s * 12 * lw, knee[1] - 10], 5 * lw));
        lg.shoe.setAttribute("transform", `translate(${f(s * 64)},-18) scale(${f(s)},1)`);
      });
      // calf windows: muscle squeeze (0..1) narrows the vein, valves open in the direction of flow
      calves.forEach((c, i) => {
        const sq = st.squeeze[i] || 0, lw = B.leg;
        c.cg.setAttribute("opacity", f(st.calf));
        c.cg.setAttribute("transform", `translate(${f(c.s * 55)},-165) scale(${f(lw)},${f(Math.min(1, 0.6 + 0.4 * lw))})`);
        const bul = 1 + 0.22 * sq;
        c.muscle.setAttribute("d", K.smooth([[-30 * bul, -80], [-36 * bul, -20], [-28 * bul, 40], [-12, 86], [-6, 20], [-8, -60]], true) + " " +
          K.smooth([[30 * bul, -80], [36 * bul, -20], [28 * bul, 40], [16, 86], [12, 20], [14, -60]], true));
        c.mHi.setAttribute("d", K.smooth([[-24 * bul, -60], [-28 * bul, -20], [-20 * bul, 10], [-16, -30]], true));
        c.vein.setAttribute("stroke-width", f(13 * (1 - 0.45 * sq)));
        c.valves.forEach((vl, k) => {
          const y = -40 + k * 50, openU = clamp(sq * 1.6 - k * 0.15), w = 7 * (1 - 0.45 * sq);
          vl.setAttribute("d", `M ${f(4 - w)} ${f(y + 8)} L ${f(4 - 2 * openU)} ${f(y - 6 - 4 * openU)} L ${f(4 + 2 * openU)} ${f(y - 6 - 4 * openU)} L ${f(4 + w)} ${f(y + 8)} Z`);
        });
        c.glow.setAttribute("opacity", f(st.calfGlow * (0.55 + 0.45 * sq)));
      });
      const pw = waW + 6, lw0 = 100 * Math.max(0.55, B.leg);
      pelvis.setAttribute("d", `M ${f(-pw)} -566 L ${f(pw)} -566 L ${f(Math.max(pw, lw0))} -500 L ${f(lw0 * 0.6)} -446 L 0 -456 L ${f(-lw0 * 0.6)} -446 L ${f(-Math.max(pw, lw0))} -500 Z`);
      belt.setAttribute("d", `M ${f(-waW - 6)} -566 L ${f(waW + 6)} -566 L ${f(waW + 8)} -546 L ${f(-waW - 8)} -546 Z`);
      // torso: shoulders -> waist
      const tp = [[-shW, -790], [-shW + 14, -812], [0, -818], [shW - 14, -812], [shW, -790], [shW - 8, -700], [waW + 6, -600], [waW, -552], [-waW, -552], [-waW - 6, -600], [-shW + 8, -700]];
      torso.setAttribute("d", K.smooth(tp, true));
      torsoShade.setAttribute("d", K.smooth([[shW * 0.55, -808], [shW - 14, -812], [shW, -790], [shW - 8, -700], [waW + 6, -600], [waW, -552], [waW * 0.55, -552], [shW * 0.6, -700]], true));
      torsoHi.setAttribute("d", K.smooth([[-shW + 22, -780], [-shW * 0.55, -796], [-shW * 0.6, -740], [-waW * 0.8, -620], [-waW + 10, -600]], true));
      // chest window
      chest.setAttribute("opacity", f(clamp(st.chest * 4)));
      const cs = 0.2 + 0.8 * sm(st.chest);
      chShape.setAttribute("rx", f(92 * cs)); chShape.setAttribute("ry", f(104 * cs));
      chRim.setAttribute("rx", f(100 * cs)); chRim.setAttribute("ry", f(112 * cs));
      // arms
      arms.forEach((a, i) => {
        const s = a.s, [a1, a2] = st.arms[i], aw = B.arm;
        const sh = [s * (shW - 12), -790];
        const d1 = [s * Math.sin(a1 * D2R), Math.cos(a1 * D2R)], d2 = [s * Math.sin((a1 + a2) * D2R), Math.cos((a1 + a2) * D2R)];
        const el1 = [sh[0] + 190 * d1[0], sh[1] + 190 * d1[1]], wr = [el1[0] + 172 * d2[0], el1[1] + 172 * d2[1]];
        a.up.setAttribute("d", T(sh, 22 * aw, el1, 17 * aw));
        a.fore.setAttribute("d", T(el1, 16 * aw, wr, 13 * aw));
        a.sleeve.setAttribute("d", T(sh, 26 * aw, [sh[0] + 84 * d1[0], sh[1] + 84 * d1[1]], 22 * aw));
        if (a.bicep) a.bicep.setAttribute("d", T([sh[0] + 60 * d1[0] - s * 8 * aw, sh[1] + 60 * d1[1]], 9 * aw, [sh[0] + 130 * d1[0] - s * 6 * aw, sh[1] + 130 * d1[1]], 5 * aw));
        a.hand.setAttribute("cx", f(wr[0] + 14 * d2[0])); a.hand.setAttribute("cy", f(wr[1] + 14 * d2[1]));
        a.wrist = wr;
      });
      // cape
      cape.setAttribute("opacity", f(st.cape));
      if (st.cape > 0.001) {
        const wv = st.wave, open = sm(st.cape), hemY = -820 + 560 * open;
        const pts = [];
        for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push([-150 - 130 * open + (300 + 260 * open) * u, hemY + 22 * Math.sin(wv * 6 + u * 7) * open]); }
        const top = `M ${f(-shW + 6)} -800 Q 0 -840 ${f(shW - 6)} -800 L ${f(pts[8][0])} ${f(pts[8][1])} `;
        const hem = pts.slice().reverse().map((p, k) => (k ? `L ${f(p[0])} ${f(p[1])}` : "")).join(" ");
        capeBack.setAttribute("d", `${top}${hem} Z`);
        capeFront.setAttribute("d", `M ${f(-shW + 6)} -800 Q 0 -840 ${f(shW - 6)} -800 L ${f(pts[8][0] - 30)} ${f(pts[8][1] - 18)} ${pts.slice(1, 8).reverse().map((p) => `L ${f(p[0] * 0.86)} ${f(p[1] - 22)}`).join(" ")} L ${f(pts[0][0] + 30)} ${f(pts[0][1] - 18)} Z`);
        capeHi.setAttribute("d", `M ${f(-shW + 30)} -800 L ${f(pts[1][0] * 0.8)} ${f(pts[1][1] - 40)} L ${f(pts[2][0] * 0.7)} ${f(pts[2][1] - 50)} L ${f(-shW * 0.4)} -790 Z`);
      }
      // head
      const hd = st.head;
      head.setAttribute("transform", `translate(${f(hd.dx || 0)},${f(-905 + (hd.dy || 0))}) rotate(${f(hd.rot || 0)} 0 75)`);
      const fc = st.face, lk = fc.look || [0, 0];
      eyes.forEach((e) => {
        const open = clamp(fc.eye);
        e.e.setAttribute("cx", f(e.s * 28 + 4 * lk[0])); e.e.setAttribute("cy", f(-2 + 4 * lk[1]));
        e.e.setAttribute("ry", f(11 * Math.max(0.08, open))); e.gl.setAttribute("opacity", open > 0.4 ? 1 : 0);
        e.gl.setAttribute("cx", f(e.s * 28 - 2.5 + 4 * lk[0])); e.gl.setAttribute("cy", f(-6 + 4 * lk[1]));
        e.shut.setAttribute("opacity", open < 0.15 ? 1 : 0);
        e.shut.setAttribute("d", `M ${f(e.s * 28 - 11)} -4 L ${f(e.s * 28 + 11 * 0.2)} ${f(-1)} L ${f(e.s * 28 + 11)} -6`);
      });
      brows.forEach((b, k) => {
        const s = k ? 1 : -1, by = -22 - 6 * (fc.brow || 0);
        b.setAttribute("d", `M ${f(s * 16)} ${f(by + 3 * (fc.brow || 0) * 0)} Q ${f(s * 28)} ${f(by - 6)} ${f(s * 40)} ${f(by - 2 * (fc.brow || 0))}`);
      });
      const m = fc.mouth ?? 0.8, op = clamp(fc.open || 0);
      mouth.setAttribute("d", `M -16 44 Q 0 ${f(44 + 12 * m)} 16 44`);
      mouth.setAttribute("opacity", op > 0.25 ? 0 : 1);
      mouthO.setAttribute("ry", f(15 * op)); mouthO.setAttribute("rx", f(10 + 6 * op)); mouthO.setAttribute("opacity", op > 0.02 ? 1 : 0);
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ the Wondenza opening title
  /* Three centred lines baked into the frame from frame 0: navy fill, thick white outline (SVG text, stroke painted
     under the fill so the letters keep their weight). o: { lines: [[text, size], ...], cx, y0 (first baseline), gap }.
     Returns the HTML element; the scene fades it. The safe-area checker is told to skip it (its lowest lines cross
     TikTok's narrow lower band; Shorts and Reels are measured in REVIEW.md). */
  HE.title = (ui, o = {}) => {
    const wrap = document.createElement("div");
    wrap.className = "he-title";
    wrap.setAttribute("data-layout-allow-safe-zone", "");
    wrap.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;";
    const svg = el("svg", { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: "position:absolute;inset:0;overflow:visible" });
    wrap.appendChild(svg);
    let y = o.y0 ?? 920;
    (o.lines || []).forEach(([txt, size], i) => {
      if (i) y += size * (o.gap ?? 1.13);
      const attrs = { x: o.cx ?? 496, y: f(y), "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": size, "letter-spacing": "0.01em" };
      const sh = el("text", Object.assign({}, attrs, { y: f(y + 9), fill: "#0a0620", stroke: "#0a0620", "stroke-width": f(size * 0.26), "stroke-linejoin": "round", opacity: 0.45, "data-layout-allow-overlap": "", "aria-hidden": "true" }), svg);
      const t = el("text", Object.assign({}, attrs, { fill: HE.C.navy, stroke: "#ffffff", "stroke-width": f(size * 0.24), "stroke-linejoin": "round", "paint-order": "stroke" }), svg);
      sh.textContent = txt; t.textContent = txt;
    });
    ui.appendChild(wrap);
    return wrap;
  };

  // ------------------------------------------------------------------ the branded transition: a heart-shaped iris
  const HEART_D = "M 0 -34 C -18 -74 -92 -62 -92 -8 C -92 36 -44 66 0 102 C 44 66 92 36 92 -8 C 92 -62 18 -74 0 -34 Z";
  HE.heartPath = (cx, cy, k) => HEART_D.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${f(cx + k * +x)} ${f(cy + k * +y)}`);
  /* Adds an overlay to the scene root R. inDur > 0: the scene opens through a growing heart-shaped hole (from 0 s).
     outDur > 0: a crimson heart grows over the scene and covers it at DUR (the next scene opens from it). */
  HE.wipe = (R, DUR, o = {}) => {
    const svg = el("svg", { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: "position:absolute;inset:0;pointer-events:none;overflow:hidden" });
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:50;";
    wrap.setAttribute("data-layout-ignore", "true");
    wrap.appendChild(svg); R.appendChild(wrap);
    const fill = o.color || "#a51d38", rim = o.rim || "#ff7a72", cx = o.cx ?? 540, cy = o.cy ?? 900;
    const holeP = path(svg, "", fill, { "fill-rule": "evenodd" }), holeRim = path(svg, "", "none", { stroke: rim, "stroke-width": 14 });
    const coverP = path(svg, "", fill), coverRim = path(svg, "", "none", { stroke: rim, "stroke-width": 14 });
    const inDur = o.inDur ?? 0.34, outDur = o.outDur ?? 0.26, BIG = 34;
    const api = {};
    api.update = (t) => {
      const ui = inDur > 0 ? clamp(t / inDur) : 1, uo = outDur > 0 ? clamp((t - (DUR - outDur)) / outDur) : 0;
      if (ui < 1) {
        const k = BIG * Math.pow(ui, 2.2);
        holeP.setAttribute("d", `M -10 -10 H 1090 V 1930 H -10 Z ${HE.heartPath(cx, cy, k)}`); holeRim.setAttribute("d", HE.heartPath(cx, cy, k));
        holeP.setAttribute("opacity", 1); holeRim.setAttribute("opacity", f(1 - ui));
      } else { holeP.setAttribute("opacity", 0); holeRim.setAttribute("opacity", 0); }
      if (uo > 0) {
        const k = BIG * Math.pow(uo, 2.2);
        coverP.setAttribute("d", HE.heartPath(cx, cy, k)); coverRim.setAttribute("d", HE.heartPath(cx, cy, k));
        coverP.setAttribute("opacity", 1); coverRim.setAttribute("opacity", f(1 - uo * 0.6));
      } else { coverP.setAttribute("opacity", 0); coverRim.setAttribute("opacity", 0); }
    };
    api.update(0);
    return api;
  };

  // ------------------------------------------------------------------ ECG trace
  /* A scrolling trace w px wide centred on (0, 0), height ~ h. api.update(t) draws the last w/speed seconds.
     o: { w, h, bpm, ph, color, speed (px/s), extra(t) -> added offset (a sneeze blip) } */
  HE.ecgAt = (time, bpm = 72, ph = 0) => {
    const u = ((((time + ph) * bpm) / 60) % 1 + 1) % 1;
    const bump = (c, wd, a) => a * Math.exp(-(((u - c) / wd) ** 2));
    return bump(0.02, 0.025, -0.12) + bump(0.075, 0.008, 0.18) + bump(0.09, 0.012, -1) + bump(0.108, 0.009, 0.35) + bump(0.3, 0.05, -0.28);
  };
  HE.ecg = (parent, o = {}) => {
    const w = o.w ?? 600, h = o.h ?? 120, sp = o.speed ?? 260, g = K.g(parent);
    const grid = K.g(g, { opacity: 0.25 });
    for (let x = -w / 2; x <= w / 2; x += 40) tube(grid, `M ${f(x)} ${f(-h * 0.7)} V ${f(h * 0.7)}`, o.gridColor || "#ff9aa6", 1.5);
    for (let y = -h * 0.6; y <= h * 0.6; y += 40) tube(grid, `M ${f(-w / 2)} ${f(y)} H ${f(w / 2)}`, o.gridColor || "#ff9aa6", 1.5);
    const glowLine = tube(g, "", o.color || "#7dffb0", 12, { opacity: 0.25 }), line = tube(g, "", o.color || "#7dffb0", 5);
    const dot = circ(g, w / 2, 0, 9, "#ffffff");
    const api = { g, bpm: o.bpm ?? 72, ph: o.ph ?? 0, extra: o.extra || null, flat: 0, map: o.map || null };
    api.update = (t) => {
      let d = "";
      for (let x = -w / 2, i = 0; x <= w / 2 + 0.1; x += 4, i++) {
        const tt = t - (w / 2 - x) / sp;
        const tm = api.map ? api.map(tt) : tt;                      // map: time -> beats (variable heart rate), bpm 60
        let y = (1 - api.flat) * HE.ecgAt(tm, api.map ? 60 : api.bpm, api.ph) * h * 0.5 + (api.extra ? api.extra(tt) * h * 0.5 : 0);
        d += `${i ? "L" : "M"} ${f(x)} ${f(y)} `;
        if (x > w / 2 - 4) dot.setAttribute("cy", f(y));
      }
      line.setAttribute("d", d); glowLine.setAttribute("d", d);
    };
    api.update(0);
    return api;
  };

  // ------------------------------------------------------------------ blood cells and oxygen
  /* A red blood cell (a dimpled disc, seen at an angle). api.set(load 0..1): plum (oxygen-poor) -> bright red. */
  HE.rbc = (parent, r = 30, tilt = 0.55) => {
    const g = K.g(parent);
    const rim = ell(g, 0, 0, r, r * tilt, HE.C.poor), face = ell(g, 0, -r * 0.06, r * 0.8, r * tilt * 0.72, HE.C.poorHi);
    const dimple = ell(g, 0, r * 0.02, r * 0.42, r * tilt * 0.34, HE.C.poorShade), hi = ell(g, -r * 0.36, -r * tilt * 0.46, r * 0.26, r * tilt * 0.16, "#ffffff", { opacity: 0.35 });
    const api = { g, load: 0 };
    api.set = (u) => {
      api.load = u; const C = HE.C;
      rim.setAttribute("fill", mix(C.poorShade, C.richShade, u)); face.setAttribute("fill", mix(C.poor, C.rich, u));
      dimple.setAttribute("fill", mix(C.poorShade, mix(C.richShade, C.rich, 0.3), u));
    };
    api.set(0);
    return api;
  };
  HE.o2 = (parent, s = 1) => {
    const g = K.g(parent), b = K.g(g, { transform: `scale(${f(s)})` });
    circ(b, -9, 0, 12, "#cfe9ff"); circ(b, 9, 0, 12, "#cfe9ff"); circ(b, -12, -4, 4, "#ffffff", { opacity: 0.8 }); circ(b, 6, -4, 4, "#ffffff", { opacity: 0.8 });
    return g;
  };
  /* a one-litre bottle of blood (for counting litres per minute), base on y = 0 */
  HE.bottle = (parent, s = 1) => {
    const g = K.g(parent), b = K.g(g, { transform: `scale(${f(s)})` });
    rect(b, -20, -86, 40, 86, "#f4f1ff", 10, { opacity: 0.9 }); rect(b, -16, -70, 32, 66, HE.C.rich, 7); rect(b, -10, -100, 20, 18, "#dcd6f0", 4);
    rect(b, -12, -64, 7, 50, "#ffffff", 3, { opacity: 0.45 });
    return g;
  };
  /* a stamp ("MYTH"), centred, decorative text marked for the layout checker */
  HE.stamp = (ui, o) => {
    const d = document.createElement("div");
    d.style.cssText = `position:absolute;left:${o.x}px;top:${o.y}px;opacity:0;padding:6px 26px;border:9px solid ${o.color || "#8e5cff"};border-radius:18px;` +
      `color:${o.color || "#8e5cff"};font:900 ${o.size || 84}px/1 Nunito,sans-serif;letter-spacing:0.06em;background:rgba(255,255,255,0.92);white-space:nowrap;`;
    d.textContent = o.text;
    ui.appendChild(d);
    gsap.set(d, { xPercent: -50, yPercent: -50, rotation: o.rot ?? -10 });
    return d;
  };
  /* a big number in the title style (navy fill, white outline), centred at x, y; returns { el, set(text) } */
  HE.bigNumber = (ui, o) => {
    const wrap = document.createElement("div");
    wrap.style.cssText = `position:absolute;left:0;top:0;width:1080px;height:1920px;pointer-events:none;opacity:0;`;
    const svg = el("svg", { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: "position:absolute;inset:0;overflow:visible" });
    wrap.appendChild(svg);
    const t = el("text", { x: o.x, y: o.y, "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": o.size || 150,
      fill: o.fill || HE.C.navy, stroke: o.stroke || "#ffffff", "stroke-width": f((o.size || 150) * 0.2), "stroke-linejoin": "round", "paint-order": "stroke" }, svg);
    let sub = null;
    if (o.sub) {
      sub = el("text", { x: o.x, y: f(o.y + (o.subSize || 48) * 1.35), "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": o.subSize || 48,
        fill: "#ffffff", stroke: HE.C.navy, "stroke-width": 12, "stroke-linejoin": "round", "paint-order": "stroke" }, svg);
      sub.textContent = o.sub;
    }
    t.textContent = o.text || "";
    ui.appendChild(wrap);
    return { el: wrap, text: t, sub, set: (s) => { t.textContent = s; } };
  };
  // ------------------------------------------------------------------ the octopus (three hearts, blue blood)
  /* Head centre at (0, 0), mantle above, eight arms below. api.set({ t (time), jet 0..1 (arms trail, mantle squeezed),
     trail (radians: the direction the arms stream toward while jetting), crawl 0..1 (arms spread on the floor at
     y = floorY), win 0..1 (the mantle cutaway), stop 0..1 (the main heart stops and greys), lid 0..1, look [x, y],
     sweat 0..1 }). The two gill hearts sit at the gill bases, the main (systemic) heart between them. */
  HE.octopus = (parent, o = {}) => {
    const C = HE.C, id = o.prefix || `oc${++uid}`, g = K.g(parent);
    const Rn = K.rng(o.seed ?? 5);
    const armsBack = K.g(g), body = K.g(g), armsFront = K.g(g), jetG = K.g(g);
    const arms = [];
    for (let i = 0; i < 8; i++) {
      const lay = i === 0 || i === 7 || i === 3 || i === 4 ? armsBack : armsFront;
      const ag = K.g(lay), skin = path(ag, "", i % 2 ? C.octo : C.octoShade), hi = path(ag, "", C.octoHi, { opacity: 0.45 });
      const suckers = [];
      for (let k = 0; k < 9; k++) suckers.push(circ(ag, 0, 0, 4, C.sucker, { stroke: mix(C.sucker, C.octoShade, 0.5), "stroke-width": 2 }));
      arms.push({ i, ag, skin, hi, suckers, ph: Rn() * 6.28, len: 250 + Rn() * 50 });
    }
    // mantle and head
    const mantle = K.g(body);
    const mShade = ell(mantle, 10, -150, 138, 172, C.octoShade), mBase = ell(mantle, -4, -158, 128, 164, C.octo);
    ell(mantle, -46, -230, 40, 62, C.octoHi, { opacity: 0.45, transform: "rotate(-20 -46 -230)" });
    for (let k = 0; k < 16; k++) { const a = Rn() * 6.28, d = Math.sqrt(Rn()); ell(mantle, Math.cos(a) * 100 * d, -158 + Math.sin(a) * 130 * d, 6 + Rn() * 7, 4 + Rn() * 5, C.octoSpot, { opacity: 0.7 }); }
    const headG = K.g(body);
    ell(headG, 0, 6, 122, 74, C.octoShade); ell(headG, -4, 0, 116, 68, C.octo);
    const siphon = path(headG, "M -104 -4 C -136 -10 -150 6 -146 22 C -130 18 -116 14 -100 18 Z", C.octoShade);
    // the cutaway window into the mantle
    const win = K.g(body, { opacity: 0 }), wid = `${id}-win`, cp = el("clipPath", { id: wid }, win);
    const wShape = ell(cp, 0, -160, 86, 104, "#000");
    const wRim = ell(win, 0, -160, 94, 112, C.octoShade);
    const inner = K.g(win, { "clip-path": `url(#${wid})` });
    rect(inner, -100, -280, 200, 240, "#3c1430"); ell(inner, 0, -150, 80, 96, "#4e1c3c");
    const blood = C.octoBlood, bloodHi = C.octoBloodHi;
    const vessel = (d, w) => { tube(inner, d, mix(blood, "#0a1240", 0.4), w + 5); tube(inner, d, blood, w); tube(inner, d, bloodHi, w * 0.25, { opacity: 0.7 }); };
    const gills = [-1, 1].map((s) => {
      const gg = K.g(inner);
      tube(gg, `M ${s * 40} -104 C ${s * 60} -150 ${s * 66} -196 ${s * 52} -236`, "#8c3550", 10);
      for (let k = 0; k < 9; k++) { const u = k / 8, y = -112 - u * 118, x = s * (44 + 22 * Math.sin(u * 2.6)); ell(gg, x + s * 12, y, 15 - 5 * u, 6, "#b24a66", { transform: `rotate(${s * -20} ${f(x + s * 12)} ${f(y)})` }); }
      return gg;
    });
    vessel("M -40 -100 C -64 -150 -70 -196 -52 -236 C -36 -248 -18 -200 -12 -160", 7);
    vessel("M 40 -100 C 64 -150 70 -196 52 -236 C 36 -248 18 -200 12 -160", 7);
    vessel("M 0 -170 C 0 -210 4 -240 0 -276", 8); vessel("M 0 -126 L 0 -40", 9);
    const flowDots = [];
    for (let k = 0; k < 10; k++) flowDots.push(circ(inner, 0, 0, 4.5, "#e6f1ff"));
    const mkHeart = (x, y, s, fill) => { const hg = K.g(inner); const sq = K.g(hg); path(sq, HE.heartPath(0, 0, s), mix(fill, "#3a0a1e", 0.25)); path(sq, HE.heartPath(-1, -2, s * 0.86), fill); ell(sq, -8 * s * 3, -12 * s * 3, 7 * s * 3, 4 * s * 3, "#ffffff", { opacity: 0.4 }); return { hg, sq, x, y }; };
    const gillHearts = [mkHeart(-40, -98, 0.2, "#e88aa0"), mkHeart(40, -98, 0.2, "#e88aa0")];
    const mainHeart = mkHeart(0, -146, 0.3, "#e0566e");
    const mainGray = path(mainHeart.sq, HE.heartPath(0, 0, 0.3), "#8e8a9c", { opacity: 0 });
    // eyes
    const eyes = [-1, 1].map((s) => {
      const eg = K.g(headG, { transform: `translate(${s * 58},-18)` });
      ell(eg, 0, 0, 36, 32, C.octoShade); const wh = ell(eg, 0, -2, 30, 26, "#fff8ee");
      const pupil = rect(eg, -14, -6, 28, 12, "#1c1233", 6), glint = circ(eg, -6, -8, 4, "#ffffff");
      const lid = path(eg, "", C.octo);
      return { s, eg, pupil, glint, lid };
    });
    const sweat = path(headG, "M 118 -96 C 108 -78 112 -64 122 -62 C 132 -64 136 -78 118 -96 Z", "#bfe8ff", { opacity: 0 });
    const bubbles = [];
    for (let k = 0; k < 14; k++) bubbles.push(circ(jetG, 0, 0, 5 + (k % 4) * 3, "#dff6ff", { opacity: 0, stroke: "#ffffff", "stroke-width": 2, "fill-opacity": 0.35 }));
    const api = { g, body, inner, eyes, arms, st: { t: 0, jet: 0, trail: Math.PI * 0.75, crawl: 0, floorY: 240, win: 0, stop: 0, lid: 0, look: [0, 0], sweat: 0, squeeze: 0 } };
    const armPts = (a, st) => {
      const n = 16, pts = [], i = a.i, side = i - 3.5, t = st.t;
      const base = [side * 20, 50];
      const fan = Math.PI / 2 + side * 0.3;
      const crawlA = Math.PI / 2 + Math.sign(side) * (0.95 + Math.abs(side) * 0.17) - Math.sign(side) * 0.0;
      const jetA = st.trail + side * 0.05;
      let th = fan * (1 - st.jet) * (1 - st.crawl) + jetA * st.jet + crawlA * st.crawl * (1 - st.jet);
      let p = base.slice(), L = a.len * (1 - 0.12 * st.jet), ds = L / n;
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        pts.push(p.slice());
        const wave = (1 - st.jet) * 0.16 * Math.sin(t * 2.2 + a.ph + u * 4.5) + st.crawl * 0.22 * Math.sin(t * 5 + a.ph * 2 + u * 3);
        const curl = (1 - st.jet) * (1 - st.crawl * 0.5) * side * 0.06 * u * u * 4;
        th += (wave + curl) / n * 3;
        if (st.crawl > 0 && u < 0.6) th += (-Math.sign(side) * 0.02) * st.crawl;
        p = [p[0] + ds * Math.cos(th), p[1] + ds * Math.sin(th)];
        if (st.crawl > 0) p[1] = Math.min(p[1], st.floorY - 4 * Math.sin(u * Math.PI) * 0 + 0) * st.crawl + p[1] * (1 - st.crawl);
      }
      return pts;
    };
    api.set = (v = {}) => {
      const st = Object.assign(api.st, v), t = st.t;
      arms.forEach((a) => {
        const pts = armPts(a, st), L = [], Rr = [];
        pts.forEach((p, k) => {
          const u = k / (pts.length - 1), q = pts[Math.min(pts.length - 1, k + 1)], pr = pts[Math.max(0, k - 1)];
          const dx = q[0] - pr[0], dy = q[1] - pr[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
          const w = 24 * Math.pow(1 - u, 0.8) + 2.5;
          L.push([p[0] + nx * w, p[1] + ny * w]); Rr.push([p[0] - nx * w, p[1] - ny * w]);
          const si = Math.round(u * 16);
        });
        a.skin.setAttribute("d", K.smooth(L.concat(Rr.reverse()), true));
        const hiPts = pts.slice(1, 11).map((p, k) => { const w = 24 * Math.pow(1 - (k + 1) / 16, 0.8) * 0.45; return [p[0] - w * 0.6, p[1] - w * 0.3]; });
        a.hi.setAttribute("d", K.smooth(hiPts.concat(hiPts.slice().reverse().map((p) => [p[0] + 3, p[1] + 3])), true));
        a.suckers.forEach((sk, k) => {
          const j = 2 + k * 1.4, p = pts[Math.min(pts.length - 2, Math.floor(j))], q = pts[Math.min(pts.length - 1, Math.floor(j) + 1)];
          const dx = q[0] - p[0], dy = q[1] - p[1], dl = Math.hypot(dx, dy) || 1, u = j / 16, w = 24 * Math.pow(1 - u, 0.8) + 2.5;
          const sgn = a.i < 4 ? -1 : 1;
          sk.setAttribute("cx", f(p[0] - (dy / dl) * w * 0.55 * sgn)); sk.setAttribute("cy", f(p[1] + (dx / dl) * w * 0.55 * sgn));
          sk.setAttribute("r", f(Math.max(1.5, w * 0.32)));
        });
      });
      const sq = st.jet * 0.12 + st.squeeze;
      body.setAttribute("transform", `scale(${f(1 - sq)},${f(1 + sq * 0.5)})`);
      win.setAttribute("opacity", f(clamp(st.win * 3)));
      const ws = 0.15 + 0.85 * sm(st.win);
      wShape.setAttribute("rx", f(86 * ws)); wShape.setAttribute("ry", f(104 * ws)); wRim.setAttribute("rx", f(94 * ws)); wRim.setAttribute("ry", f(112 * ws));
      const cG = HE.lubdub(t, 60, 0.2), cM = HE.lubdub(t, 60, 0.0) * (1 - st.stop);
      gillHearts.forEach((h) => h.hg.setAttribute("transform", `translate(${h.x},${h.y}) scale(${f(1 - 0.14 * cG)})`));
      mainHeart.hg.setAttribute("transform", `translate(${mainHeart.x},${mainHeart.y}) scale(${f(1 - 0.12 * cM)})`);
      mainGray.setAttribute("opacity", f(0.85 * st.stop));
      const route = [[-40, -100], [-64, -150], [-60, -210], [-40, -236], [-14, -170], [0, -150], [0, -100], [0, -50]];
      flowDots.forEach((d, k) => {
        const run = (1 - 0.95 * st.stop), u = ((k / flowDots.length + t * 0.25 * run) % 1 + 1) % 1, s = u * (route.length - 1), j = Math.floor(s), fr = s - j;
        const a = route[j], b = route[Math.min(route.length - 1, j + 1)], mirror = k % 2 ? -1 : 1;
        d.setAttribute("cx", f((a[0] + (b[0] - a[0]) * fr) * mirror)); d.setAttribute("cy", f(a[1] + (b[1] - a[1]) * fr));
      });
      eyes.forEach((e) => {
        const lk = st.look, lid = clamp(st.lid);
        e.pupil.setAttribute("x", f(-14 + lk[0] * 9)); e.pupil.setAttribute("y", f(-6 + lk[1] * 7));
        e.glint.setAttribute("cx", f(-6 + lk[0] * 9)); e.glint.setAttribute("cy", f(-8 + lk[1] * 7));
        const ly = -30 + 52 * lid;
        e.lid.setAttribute("d", `M -36 -34 L 36 -34 L 36 ${f(ly)} Q 0 ${f(ly + 10)} -36 ${f(ly)} Z`);
      });
      sweat.setAttribute("opacity", f(st.sweat));
      bubbles.forEach((b, k) => {
        const u = ((t * 1.6 + k / bubbles.length) % 1), on = st.jet;
        const dir = st.trail;
        b.setAttribute("cx", f(-150 + Math.cos(dir) * 260 * u + Math.sin(k * 7) * 18)); b.setAttribute("cy", f(10 + Math.sin(dir) * 260 * u + Math.cos(k * 5) * 18));
        b.setAttribute("opacity", f(on * (1 - u) * 0.9));
      });
    };
    api.set();
    return api;
  };
  // ------------------------------------------------------------------ a sunlit reef (octopus and diving scenes)
  /* S: a KO.scene stage. o: { seed, sandY, rays, fishN, grassN, x0, x1 }. Returns { update(t) } (sway, fish, bubbles). */
  HE.reef = (S, o = {}) => {
    const Rn = K.rng(o.seed ?? 3), y = o.sandY ?? 1500, x0 = o.x0 ?? -400, x1 = o.x1 ?? 1500, sw = [], fish = [], bub = [];
    if (o.rays !== false) KO.rays(S.far, { p: S.p, defs: S.defs, n: 8, y: -60, len: 1700, seed: (o.seed ?? 3) + 1 });
    KO.snow(S.far, { seed: 5, n: 70, a: 0.3, x0: -200, x1: 1300, y0: -100, y1: 2000 });
    // distant reef silhouettes
    for (let k = 0; k < 7; k++) HE.path(S.far, K.blob(160 + Rn() * 140, 0.25, Rn() * 6, 9, 50 + k, 1.6, 0.7), "#2a7ea0", { transform: `translate(${f(x0 + k * 300 + Rn() * 80)},${f(y - 140)})`, opacity: 0.55 });
    // sand with ripples and pebbles
    HE.path(S.mid, `M ${x0} ${y - 30} C ${x0 + 500} ${y - 80} ${x1 - 600} ${y + 10} ${x1} ${y - 50} L ${x1} ${y + 900} L ${x0} ${y + 900} Z`, "#e3c88c");
    HE.path(S.mid, `M ${x0} ${y + 40} C ${x0 + 600} ${y} ${x1 - 500} ${y + 80} ${x1} ${y + 30} L ${x1} ${y + 900} L ${x0} ${y + 900} Z`, "#d2b175");
    for (let k = 0; k < 26; k++) { const xx = x0 + Rn() * (x1 - x0), yy = y + 20 + Rn() * 380; HE.tube(S.mid, `M ${f(xx)} ${f(yy)} q 30 -10 60 0 t 60 0`, "#c4a265", 4, { opacity: 0.7 }); }
    for (let k = 0; k < 30; k++) HE.ell(S.mid, x0 + Rn() * (x1 - x0), y + 30 + Rn() * 400, 6 + Rn() * 10, 4 + Rn() * 6, Rn() < 0.5 ? "#b8955f" : "#f2dcae", { opacity: 0.9 });
    // rocks with coral
    const rock = (x, yy, s) => {
      const g = K.g(S.mid, { transform: `translate(${f(x)},${f(yy)}) scale(${f(s)})` });
      HE.path(g, K.blob(120, 0.18, 2, 9, 90 + Math.round(x), 1.5, 0.75), "#5b6a8e"); HE.path(g, K.blob(96, 0.2, 3, 8, 91 + Math.round(x), 1.4, 0.6), "#76859f", { transform: "translate(-18,-22)" });
      for (let k = 0; k < 6; k++) HE.ell(g, -120 + Rn() * 240, -40 + Rn() * 60, 6 + Rn() * 8, 4 + Rn() * 5, "#9aa6bf", { opacity: 0.8 });
      const cols = ["#ff7a8a", "#ffb35a", "#b86ae0", "#ff5f7a"];
      for (let k = 0; k < 4; k++) {
        const cx = -90 + k * 60 + Rn() * 20, c = cols[k % 4], cg = K.g(g, { transform: `translate(${f(cx)},-70)` });
        for (let b = 0; b < 5; b++) { const a = -Math.PI / 2 + (b - 2) * 0.38, L = 50 + Rn() * 40; HE.tube(cg, `M 0 0 Q ${f(Math.cos(a) * L * 0.4)} ${f(Math.sin(a) * L * 0.6)} ${f(Math.cos(a) * L)} ${f(Math.sin(a) * L)}`, c, 12); HE.circ(cg, Math.cos(a) * L, Math.sin(a) * L, 8, mix(c, "#ffffff", 0.35)); }
      }
      return g;
    };
    (o.rocks || [[120, y - 10, 1.1], [980, y - 30, 0.9]]).forEach(([x, yy, s]) => rock(x, yy, s));
    // sea grass (sways)
    for (let k = 0; k < (o.grassN ?? 16); k++) {
      const x = x0 + 80 + Rn() * (x1 - x0 - 160), base = y + 10 + Rn() * 60, L = 140 + Rn() * 160, el2 = HE.path(S.mid, "", Rn() < 0.5 ? "#3aa56e" : "#2f8a5c");
      sw.push({ el: el2, x, base, L, ph: Rn() * 6.28, w: 10 + Rn() * 8 });
    }
    // small fish in the background
    for (let k = 0; k < (o.fishN ?? 7); k++) {
      const g = K.g(S.far), b = K.g(g), c = ["#ffd24a", "#ff8a5c", "#7fe0ff"][k % 3];
      HE.ell(b, 0, 0, 26, 13, c); HE.path(b, "M -22 0 L -42 -12 L -42 12 Z", mix(c, "#000000", 0.15)); HE.circ(b, 14, -3, 3.5, "#1c1233");
      fish.push({ g, b, y: 300 + Rn() * 800, sp: 40 + Rn() * 60, ph: Rn() * 1200, dir: Rn() < 0.5 ? 1 : -1, s: 0.7 + Rn() * 0.6 });
    }
    for (let k = 0; k < 18; k++) bub.push({ c: HE.circ(S.near, 0, 0, 5 + Rn() * 9, "#e6fbff", { opacity: 0, "fill-opacity": 0.25, stroke: "#ffffff", "stroke-width": 2 }), x: Rn() * 1080, ph: Rn(), sp: 0.12 + Rn() * 0.1 });
    return {
      update: (t) => {
        sw.forEach((s) => {
          const pts = [];
          for (let k = 0; k <= 6; k++) { const u = k / 6; pts.push([s.x + Math.sin(t * 1.3 + s.ph + u * 2) * 24 * u * u, s.base - s.L * u]); }
          const Lp = pts.map((p, k) => [p[0] - s.w * (1 - k / 6), p[1]]), Rp = pts.slice().reverse().map((p, k) => [p[0] + s.w * (k / 6), p[1]]);
          s.el.setAttribute("d", K.smooth(Lp.concat(Rp), true));
        });
        fish.forEach((fi) => {
          const x = ((fi.ph + fi.sp * t) % 1500) - 200, xx = fi.dir > 0 ? x : 1080 - x;
          fi.g.setAttribute("transform", `translate(${f(xx)},${f(fi.y + 10 * Math.sin(t * 2 + fi.ph))}) scale(${f(fi.dir * fi.s)},${f(fi.s)})`);
        });
        bub.forEach((b) => { const u = ((t * b.sp + b.ph) % 1); b.c.setAttribute("cx", f(b.x + 14 * Math.sin(u * 12 + b.ph * 6))); b.c.setAttribute("cy", f(1900 - u * 2000)); b.c.setAttribute("opacity", f(0.8 * Math.sin(u * Math.PI))); });
      },
    };
  };
  /* A leader line from a label to a small thing: an SVG overlay line with a dot; returns { el, set(x1, y1, x2, y2, a) } */
  HE.leader = (ui, color = "#ffffff") => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:absolute;inset:0;pointer-events:none;";
    const svg = el("svg", { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: "position:absolute;inset:0;overflow:visible" });
    wrap.appendChild(svg); ui.appendChild(wrap);
    const ln = tube(svg, "", color, 5, { opacity: 0 }), dot = circ(svg, 0, 0, 9, color, { opacity: 0 });
    return { el: wrap, set: (x1, y1, x2, y2, a = 1) => { ln.setAttribute("d", `M ${f(x1)} ${f(y1)} L ${f(x1 + (x2 - x1) * a)} ${f(y1 + (y2 - y1) * a)}`); ln.setAttribute("opacity", a > 0.01 ? 0.95 : 0); dot.setAttribute("cx", f(x2)); dot.setAttribute("cy", f(y2)); dot.setAttribute("opacity", a > 0.98 ? 1 : 0); } };
  };
  /*__MORE__*/
})();
