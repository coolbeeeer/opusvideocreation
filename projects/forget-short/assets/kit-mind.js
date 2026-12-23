/* kit-mind.js: the cast of "Why Do You Forget What You Were About to Say?" (projects/forget-short).
   Load after kit.js, kit-plus.js, kit-ocean.js, kit-human.js, kit-heart.js and kit-dizzy.js. Seek-safe: every part is
   built once and redrawn from plain numbers; randomness comes from K.rng; nothing reads the clock or measures the DOM.

   MD.cloudWipe(R, DUR, o)    the branded transition: the frame closes into a thought cloud and opens from one
   MD.icon(parent, name, s)   flat icons: cat, keys, sandwich, phone, lock, drumstick, cookie, cake, bike, beach, star,
                              question, skate, milk
   MD.orb(parent, o)          a thought: a glowing ball with an icon; set({ a, glow, dim, s, sx, sy, rot, iconA })
   MD.bubble(parent, o)       a speech bubble with content or "..." dots; set({ a, dots, contentA, t })
   MD.blurFor(S)              a directional motion blur for whip pans; set(bx, by)
   MD.camApply(S, c, prev, b) applies a camera state { px, py, s }; blurs only real whips; fades the near layer far out
   MD.cricket(parent, o)      a cricket for awkward silences; set(t, chirp)
   MD.sticky(parent, o)       a sticky note with a word written on it; set({ a, reveal })
   MD.apartment(S, o)         the flat in profile: a sunny living room, the wall with the doorway, the kitchen; a
                              film-strip overlay that turns the rooms into frames; film(k)
   MD.dog(parent, o)          a dog lying on its bed: lifts its head, barks, looks around, wags
   MD.building(parent, o)     a cut-away block of flats around the apartment: everyone mid-sentence
   MD.brain(parent, o)        a glass head with the brain inside: lobes, folds, cerebellum, brainstem; the prefrontal
                              cortex, a memory library and a cut-away to the stop system deep inside
   MD.juggler(parent, o)      a nerve cell with a face who juggles thoughts (o.hat: the stop room's guard);
                              MD.juggle(t, k, o) and MD.juggleHands(t, o) give a four-ball shower
   MD.neuronRing(parent, o)   a loop of nerve cells passing a spark around a thought, keeping it going
   MD.shelf(parent, o)        long-term memories in jars on a shelf
   MD.stopRoom(parent, o)     the stop system as a control room with a big red button and a guard in a hard hat
   MD.lion(parent, o)         a lion's head rising out of tall grass
   MD.lerpPose(a, b, u)       blends two poses (a walk settling into a stand); MD.smooth(pts) a smooth path
   MD.YOU, MD.FRIEND, MD.CAVE looks for KH.human
*/
(function () {
  const K = window.KIT, KO = window.OCEAN, KH = window.HUMAN, HE = window.HEART, DZ = window.DIZZY;
  const f = K.f;
  const MD = (window.MIND = {});
  const { rect, circ, ell, path, tube, clamp, sm, mix } = HE;
  const D2R = Math.PI / 180, TAU = Math.PI * 2, lerp = (a, b, u) => a + (b - a) * u;
  let uid = 0;
  const el = (tag, a, p) => K.el(tag, a, p);
  const nid = (p) => `${p}${++uid}`;
  const frac = (x) => x - Math.floor(x);
  K.C.banner.slate = K.C.banner.slate || ["#4a5568", "#2d3748"];
  MD.lerp = lerp; MD.frac = frac;

  /* a smooth closed (or open) path through points (Catmull-Rom turned into cubic Beziers) */
  MD.smooth = (pts, closed = true, k = 1) => {
    const n = pts.length, P = (i) => pts[closed ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
      const c2 = [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
      d += ` C ${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + (closed ? " Z" : "");
  };

  // ------------------------------------------------------------------ the branded transition: a thought cloud
  /* The frame is seen through a cloud-shaped opening (a scalloped circle) that closes to nothing at a cut, with the
     three little bubbles of a thought balloon trailing off it, and opens again on the next scene.
     inDur > 0: the scene opens from the closed cloud at 0 s. outDur > 0: the cloud closes over the scene, shut at DUR. */
  MD.cloudWipe = (R, DUR, o = {}) => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:50;";
    wrap.setAttribute("data-layout-ignore", "true");
    const svg = el("svg", { width: 1080, height: 1920, viewBox: "0 0 1080 1920", style: "position:absolute;inset:0;overflow:hidden" });
    wrap.appendChild(svg); R.appendChild(wrap);
    const cx = o.cx ?? 540, cy = o.cy ?? 880, inDur = o.inDur ?? 0.36, outDur = o.outDur ?? 0.3, N = 11;
    const Rn = K.rng(o.seed ?? 11), bump = Array.from({ length: N }, () => 0.9 + Rn() * 0.35), wob = Array.from({ length: N }, () => (Rn() - 0.5) * 0.3);
    const id = nid("mdw"), defs = el("defs", {}, svg);
    const gr = el("radialGradient", { id, cx: 0.5, cy: 0.45, r: 0.75 }, defs);
    [["0", "#2c2068"], ["1", "#100b29"]].forEach(([of, c]) => el("stop", { offset: of, "stop-color": c }, gr));
    const cover = path(svg, "", `url(#${id})`, { "fill-rule": "evenodd" });
    const glow = path(svg, "", "none", { stroke: "#a596ff", "stroke-width": 40, "stroke-linejoin": "round", opacity: 0.22 });
    const rim = path(svg, "", "none", { stroke: "#ffffff", "stroke-width": 12, "stroke-linejoin": "round", opacity: 0.9 });
    const dots = [0, 1, 2].map(() => circ(svg, 0, 0, 10, "#ffffff", { opacity: 0 }));
    const cloud = (r) => {
      const pt = (k) => { const a = ((k % N) + wob[k % N]) / N * TAU - Math.PI / 2; return [cx + r * Math.cos(a), cy + r * Math.sin(a) * 1.04]; };
      let d = `M ${f(pt(0)[0])} ${f(pt(0)[1])}`;
      for (let k = 1; k <= N; k++) {
        const p = pt(k), q = pt(k - 1), ch = Math.hypot(p[0] - q[0], p[1] - q[1]), rb = ch * 0.62 * bump[k - 1];
        d += ` A ${f(rb)} ${f(rb)} 0 0 1 ${f(p[0])} ${f(p[1])}`;
      }
      return d + " Z";
    };
    const api = {};
    api.open = (t) => {
      const ui = inDur > 0 ? clamp(t / inDur) : 1, uo = outDur > 0 ? clamp((t - (DUR - outDur)) / outDur) : 0;
      return Math.min(DZ.ease.out(ui), 1 - DZ.ease.in(uo));
    };
    api.update = (t) => {
      const open = api.open(t);
      if (open >= 0.999) { [cover, rim, glow].forEach((p) => p.setAttribute("d", "")); dots.forEach((d) => d.setAttribute("opacity", 0)); return; }
      const r = 1500 * open ** 1.35, c = r > 2 ? cloud(r) : "";
      cover.setAttribute("d", `M -40 -40 L 1120 -40 L 1120 1960 L -40 1960 Z ${c}`);
      rim.setAttribute("d", c); glow.setAttribute("d", c);
      rim.setAttribute("stroke-width", f(4 + 9 * clamp(r / 300)));
      const da = clamp((640 - r) / 260) * (r > 2 ? 1 : 0);
      dots.forEach((d, k) => {
        const s = r * 1.02 + 60 + k * 74;
        d.setAttribute("cx", f(cx + s * 0.6)); d.setAttribute("cy", f(cy + s * 0.8)); d.setAttribute("r", f(30 - k * 9)); d.setAttribute("opacity", f(da * 0.92));
      });
    };
    api.update(0);
    return api;
  };

  // ------------------------------------------------------------------ icons (drawn in a 100 x 100 box around 0, 0)
  const INK = "#2b2350";
  const ICONS = {
    cat: (g) => {
      const C = "#f39a4a", S = "#c86a28";
      path(g, "M -36 -4 L -31 -48 L -6 -27 Z", C); path(g, "M 36 -4 L 31 -48 L 6 -27 Z", C);
      path(g, "M -29 -12 L -27 -37 L -14 -26 Z", "#ff9fb0"); path(g, "M 29 -12 L 27 -37 L 14 -26 Z", "#ff9fb0");
      ell(g, 0, 7, 39, 34, C);
      ell(g, 0, 20, 24, 15, "#ffd9b8");
      tube(g, "M -7 -25 L -5 -13", S, 5); tube(g, "M 0 -27 L 0 -14", S, 5); tube(g, "M 7 -25 L 5 -13", S, 5);
      tube(g, "M -38 4 L -28 6", S, 4); tube(g, "M 38 4 L 28 6", S, 4);
      ell(g, -14, 3, 7, 9, "#1c1233"); ell(g, 14, 3, 7, 9, "#1c1233");
      circ(g, -11.5, -0.5, 2.6, "#ffffff"); circ(g, 16.5, -0.5, 2.6, "#ffffff");
      path(g, "M -5 13 L 5 13 L 0 19 Z", "#ff7f93");
      tube(g, "M 0 19 Q -5 25 -10 22", "#1c1233", 2.6); tube(g, "M 0 19 Q 5 25 10 22", "#1c1233", 2.6);
      [[-1, 15, 12], [-1, 21, 24], [1, 15, 12], [1, 21, 24]].forEach(([s, y, y2]) => tube(g, `M ${s * 20} ${y} L ${s * 46} ${y2}`, "#ffffff", 2.2, { opacity: 0.9 }));
    },
    keys: (g) => {
      tube(g, "M -30 -24 m -13 0 a 13 13 0 1 0 26 0 a 13 13 0 1 0 -26 0", "#c9d3e0", 6);
      const k1 = K.g(g, { transform: "rotate(-28 -20 -14)" });
      circ(k1, -20, -10, 15, "#f6c344"); circ(k1, -20, -10, 5.5, "#fff3c4");
      rect(k1, -24, 3, 8, 46, "#f6c344", 3); rect(k1, -16, 32, 10, 6, "#f6c344", 2); rect(k1, -16, 41, 7, 6, "#f6c344", 2);
      const k2 = K.g(g, { transform: "rotate(22 -24 -14)" });
      circ(k2, 4, -8, 13, "#b8c4d6"); circ(k2, 4, -8, 5, "#e8eef6");
      rect(k2, 0, 3, 7, 42, "#b8c4d6", 3); rect(k2, 7, 28, 9, 6, "#b8c4d6", 2); rect(k2, 7, 37, 6, 6, "#b8c4d6", 2);
    },
    sandwich: (g) => {
      path(g, "M -42 4 Q -42 -34 0 -36 Q 42 -34 42 4 Z", "#e2a95c");
      path(g, "M -36 -2 Q -34 -27 0 -29 Q 34 -27 36 -2 Z", "#f6d397");
      path(g, "M -46 6 Q -32 -3 -19 8 Q -6 0 6 8 Q 19 0 31 8 Q 41 0 47 6 L 45 15 L -45 15 Z", "#5fbf4a");
      rect(g, -41, 13, 82, 9, "#e5484d", 4);
      path(g, "M -40 21 L 40 21 L 31 31 L 20 24 L 8 33 L -4 24 L -16 32 L -29 24 Z", "#ffd447");
      rect(g, -43, 26, 86, 17, "#e2a95c", 7);
    },
    phone: (g) => {
      rect(g, -25, -44, 50, 88, "#2a2340", 11); rect(g, -20, -36, 40, 68, "#7fd6ff", 5);
      rect(g, -14, -28, 22, 6, "#ffffff", 3, { opacity: 0.9 }); rect(g, -14, -18, 28, 5, "#ffffff", 2.5, { opacity: 0.6 }); rect(g, -14, -9, 18, 5, "#ffffff", 2.5, { opacity: 0.6 });
      circ(g, 0, 38, 3.5, "#5a5274"); circ(g, 18, -38, 9, "#ff4d5e"); circ(g, 18, -38, 9, "none", { stroke: "#ffffff", "stroke-width": 3 });
    },
    lock: (g) => {
      tube(g, "M -17 -2 L -17 -20 A 17 17 0 0 1 17 -20 L 17 -2", "#b8c4d6", 10);
      rect(g, -29, -6, 58, 48, "#f6c344", 9); rect(g, -29, -6, 58, 12, "#ffe08a", 6, { opacity: 0.7 });
      circ(g, 0, 13, 7, "#7a4f0a"); rect(g, -3, 15, 6, 14, "#7a4f0a", 3);
    },
    drumstick: (g) => {
      rect(g, 4, -6, 34, 13, "#f4efe4", 6, { transform: "rotate(35 4 0)" });
      circ(g, 34, 22, 9, "#f4efe4"); circ(g, 42, 14, 9, "#f4efe4");
      path(g, "M -40 -8 C -44 -36 -10 -46 8 -30 C 22 -18 20 4 6 14 C -10 26 -36 22 -40 -8 Z", "#b5652e");
      path(g, "M -32 -12 C -32 -30 -10 -36 2 -26", "none", { stroke: "#e3954f", "stroke-width": 7, "stroke-linecap": "round" });
      circ(g, -18, 4, 3, "#8a4520"); circ(g, -6, -8, 2.5, "#8a4520");
    },
    cookie: (g) => {
      circ(g, 0, 0, 38, "#c98a45"); circ(g, -2, -2, 34, "#e0a95c");
      [[-14, -12, 6], [10, -16, 5], [16, 6, 6], [-8, 12, 6], [-20, 4, 4], [4, 20, 4]].forEach(([x, y, r]) => ell(g, x, y, r, r * 0.8, "#5a3420"));
      circ(g, -12, -20, 6, "#f4c98a", { opacity: 0.6 });
    },
    cake: (g) => {
      rect(g, -38, -6, 76, 44, "#ff9cb8", 8); rect(g, -38, -6, 76, 14, "#ffffff", 7);
      path(g, "M -38 4 Q -32 16 -26 4 Q -20 18 -12 4 Q -4 16 4 4 Q 12 18 20 4 Q 28 16 38 4 L 38 2 L -38 2 Z", "#ffffff");
      rect(g, -42, 36, 84, 8, "#d6c7e8", 4);
      [-20, 0, 20].forEach((x, i) => { rect(g, x - 3, -30, 6, 24, ["#7fd6ff", "#ffd447", "#9be38a"][i], 2); path(g, `M ${x} -44 Q ${x + 6} -36 ${x} -31 Q ${x - 6} -36 ${x} -44 Z`, "#ffb02e"); });
    },
    bike: (g) => {
      circ(g, -26, 16, 19, "none", { stroke: INK, "stroke-width": 6 }); circ(g, 26, 16, 19, "none", { stroke: INK, "stroke-width": 6 });
      tube(g, "M -26 16 L -6 -10 L 18 -10 L 26 16 M -6 -10 L 2 16 L 18 -10 M 2 16 L -26 16", "#ff5a5f", 6);
      tube(g, "M -6 -10 L -10 -20 L 0 -20", INK, 5); tube(g, "M 18 -10 L 16 -22 L 26 -24", INK, 5);
    },
    beach: (g) => {
      circ(g, 26, -26, 13, "#ffd447");
      path(g, "M -40 -4 A 40 30 0 0 1 40 -4 Z", "#ff5a5f"); path(g, "M -14 -4 A 14 30 0 0 1 14 -4 Z", "#ffffff");
      tube(g, "M 0 -4 L 4 38", INK, 5); path(g, "M -46 40 Q 0 26 46 40 L 46 46 L -46 46 Z", "#f6d397");
    },
    star: (g) => { el("polygon", { points: K.star(0, 0, 5, 40, 17, -Math.PI / 2), fill: "#ffd447", stroke: "#c98a12", "stroke-width": 4, "stroke-linejoin": "round" }, g); },
    question: (g) => { const t = el("text", { x: 0, y: 30, "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 90, fill: INK }, g); t.textContent = "?"; },
    skate: (g) => {
      path(g, "M -46 -6 Q -48 -16 -38 -14 L 38 -14 Q 48 -16 46 -6 L 42 0 L -42 0 Z", "#7a5af8"); rect(g, -38, -12, 76, 5, "#b9a6ff", 2.5);
      circ(g, -26, 10, 9, INK); circ(g, 26, 10, 9, INK); circ(g, -26, 10, 3.5, "#ffd447"); circ(g, 26, 10, 3.5, "#ffd447");
    },
    milk: (g) => {
      path(g, "M -24 -22 L 0 -44 L 24 -22 Z", "#e8eef6"); rect(g, -24, -22, 48, 66, "#ffffff", 4); rect(g, -24, -2, 48, 22, "#4fa3ff");
      rect(g, -6, -50, 12, 8, "#4fa3ff", 2); ell(g, -6, 30, 6, 4, "#2b2350", { opacity: 0.25 });
    },
  };
  MD.icon = (parent, name, s = 100) => {
    const g = K.g(parent, { transform: `scale(${f(s / 100)})` });
    (ICONS[name] || ICONS.question)(g);
    return g;
  };

  // ------------------------------------------------------------------ a thought: a glowing ball with an icon
  /* o: { r, icon, hue: [inner, mid, edge] }. set({ a, glow (halo), dim (0 bright .. 1 grey, forgotten), s, rot, iconA }) */
  MD.orb = (parent, o = {}) => {
    const g = K.g(parent), r = o.r ?? 64, id = nid("mdo"), defs = el("defs", {}, g);
    const hue = o.hue || ["#fffbe6", "#ffd76b", "#f2962c"];
    const mk = (sfx, stops) => { const rg = el("radialGradient", { id: id + sfx, cx: 0.42, cy: 0.38, r: 0.62 }, defs); stops.forEach(([of, c, a]) => el("stop", { offset: of, "stop-color": c, "stop-opacity": a ?? 1 }, rg)); return `url(#${id}${sfx})`; };
    const bright = mk("b", [[0, hue[0]], [0.55, hue[1]], [1, hue[2]]]);
    const grey = mk("g", [[0, "#eeeaf6"], [0.6, "#a9a3c2"], [1, "#6b6688"]]);
    const hg = el("radialGradient", { id: id + "h", cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    [[0, 0.6], [0.45, 0.28], [1, 0]].forEach(([of, a]) => el("stop", { offset: of, "stop-color": hue[1], "stop-opacity": a }, hg));
    const halo = circ(g, 0, 0, r * 2.2, `url(#${id}h)`);
    const body = K.g(g);
    circ(body, 0, r * 0.12, r * 1.02, "#140c33", { opacity: 0.16 });
    const ballG = circ(body, 0, 0, r, grey);
    const ball = circ(body, 0, 0, r, bright);
    circ(body, 0, 0, r - 2, "none", { stroke: "#ffffff", "stroke-width": f(r * 0.06), opacity: 0.5 });
    const iconG = K.g(body);
    if (o.icon) MD.icon(iconG, o.icon, r * 1.15);
    const hi = ell(body, -r * 0.36, -r * 0.44, r * 0.26, r * 0.14, "#ffffff", { opacity: 0.75, transform: `rotate(-32 ${f(-r * 0.36)} ${f(-r * 0.44)})` });
    const api = { g, r };
    api.set = (st = {}) => {
      const a = clamp(st.a ?? 1), dim = clamp(st.dim ?? 0), glow = Math.max(0, st.glow ?? 1), s = Math.max(0.001, st.s ?? 1);
      g.setAttribute("opacity", f(a));
      ball.setAttribute("opacity", f(1 - dim));
      halo.setAttribute("opacity", f(clamp(glow) * (1 - 0.85 * dim)));
      halo.setAttribute("transform", `scale(${f((0.8 + 0.3 * Math.min(glow, 1.6)) * s)})`);
      iconG.setAttribute("opacity", f(clamp(st.iconA ?? 1) * (1 - 0.6 * dim)));
      hi.setAttribute("opacity", f(0.75 * (1 - 0.5 * dim)));
      body.setAttribute("transform", `scale(${f(s * (st.sx ?? 1))},${f(s * (st.sy ?? 1))}) rotate(${f(st.rot ?? 0)})`);
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ a speech bubble
  /* A rounded box centred on 0, 0 with a tail from the bottom edge (at x = o.tailBase) to o.tail = [x, y].
     api.content is a group for icons. set({ a, dots 0..1 (the three "..." dots appear one by one), contentA, t }) */
  MD.bubble = (parent, o = {}) => {
    const g = K.g(parent), w = o.w ?? 300, h = o.h ?? 170, r = Math.min(48, h / 2);
    const [tx, ty] = o.tail || [-70, 150], tb = o.tailBase ?? -40, tw = o.tailW ?? 50;
    const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2;
    const d = `M ${x0 + r} ${y0} L ${x1 - r} ${y0} Q ${x1} ${y0} ${x1} ${y0 + r} L ${x1} ${y1 - r} Q ${x1} ${y1} ${x1 - r} ${y1} ` +
      `L ${tb + tw / 2} ${y1} L ${tx} ${ty} L ${tb - tw / 2} ${y1} L ${x0 + r} ${y1} Q ${x0} ${y1} ${x0} ${y1 - r} L ${x0} ${y0 + r} Q ${x0} ${y0} ${x0 + r} ${y0} Z`;
    path(g, d, "#140c33", { opacity: 0.22, transform: "translate(8,12)" });
    path(g, d, o.fill || "#ffffff", { stroke: o.stroke || INK, "stroke-width": 7, "stroke-linejoin": "round" });
    const content = K.g(g);
    const dots = [-1, 0, 1].map((k) => circ(g, k * 52, 0, 16, o.stroke || INK, { opacity: 0 }));
    const api = { g, content, w, h, tail: [tx, ty] };
    api.set = (st = {}) => {
      const t = st.t ?? 0, dt = clamp(st.dots ?? 0);
      g.setAttribute("opacity", f(clamp(st.a ?? 1)));
      content.setAttribute("opacity", f(clamp(st.contentA ?? 1)));
      dots.forEach((dd, k) => { const v = clamp(dt * 3 - k); dd.setAttribute("opacity", f(v)); dd.setAttribute("cy", f(-9 * Math.max(0, Math.sin(t * 8 - k * 0.9)) * v)); });
    };
    api.set({ dots: 0 });
    return api;
  };

  // ------------------------------------------------------------------ motion blur for whip pans
  /* A blur along the camera's motion on the stage's far, mid and act layers. set(bx, by) in screen px; below ~0.6 px
     the filter is removed, so still frames stay sharp. */
  MD.blurFor = (S) => {
    const fid = `${S.p}-mb`, filt = el("filter", { id: fid, x: "-5%", y: "-5%", width: "110%", height: "110%" }, S.defs);
    const gb = el("feGaussianBlur", { stdDeviation: "0 0" }, filt);
    const targets = Array.from(S.svg.querySelectorAll(".L-far, .L-mid, .L-act"));
    return {
      set: (bx, by = 0, s = 1) => {
        const on = Math.abs(bx) > 0.6 || Math.abs(by) > 0.6;
        gb.setAttribute("stdDeviation", `${f(Math.min(40, Math.abs(bx) / s))} ${f(Math.min(40, Math.abs(by) / s))}`);
        targets.forEach((tg) => (on ? tg.setAttribute("filter", `url(#${fid})`) : tg.removeAttribute("filter")));
      },
    };
  };

  // ------------------------------------------------------------------ a cricket (faces +x, sits on y = 0)
  MD.cricket = (parent, o = {}) => {
    const g = K.g(parent);
    const back = K.g(g), thigh = path(back, "M 0 0 C 10 -26 40 -34 52 -24 L 46 -16 C 34 -22 14 -16 6 2 Z", "#4d6a22");
    const shin = tube(back, "", "#4d6a22", 4);
    tube(g, "M 14 -8 L 10 0 M 22 -8 L 26 0", "#3d5520", 3);
    ell(g, 6, -14, 28, 11, "#5f8230"); ell(g, 2, -18, 22, 6, "#7aa63f", { opacity: 0.8 });
    path(g, "M -22 -20 Q 2 -31 26 -19 L 20 -12 Q 0 -19 -22 -12 Z", "#87b24a", { opacity: 0.95 });
    circ(g, 32, -18, 9, "#6b8f33"); circ(g, 35, -20, 3.2, "#151515"); circ(g, 36, -21, 1.1, "#ffffff");
    tube(g, "M 36 -25 Q 52 -60 84 -66", "#3d5520", 2.4); tube(g, "M 33 -25 Q 42 -68 70 -82", "#3d5520", 2.4);
    const marks = [0, 1, 2].map((k) => tube(g, "", "#ffffff", 3, { opacity: 0 }));
    const api = { g };
    api.set = (t, chirp = 0) => {
      const ang = chirp > 0 ? 8 * Math.sin(t * 60) * chirp : 0;
      back.setAttribute("transform", `translate(-18,-8) rotate(${f(ang)}) `);
      shin.setAttribute("d", "M 50 -22 L 30 8");
      marks.forEach((m, k) => {
        const u = frac(t * 2.2 + k / 3), a = chirp * Math.sin(u * Math.PI);
        m.setAttribute("d", `M ${f(-30 - 18 * u)} ${f(-40 - 20 * u - k * 8)} q ${f(-10)} ${f(-8)} 0 ${f(-16)}`);
        m.setAttribute("opacity", f(a * 0.9));
      });
    };
    api.set(0, 0);
    return api;
  };

  // ------------------------------------------------------------------ a sticky note with a word on it
  /* centred on 0, 0. set({ a, reveal 0..1 (the word is written left to right) }) */
  MD.sticky = (parent, o = {}) => {
    const g = K.g(parent), w = o.w ?? 170, id = nid("mds");
    rect(g, -w / 2 + 6, -w / 2 + 10, w, w, "#140c33", 6, { opacity: 0.25 });
    path(g, `M ${-w / 2} ${-w / 2} L ${w / 2} ${-w / 2} L ${w / 2} ${w / 2 - 28} L ${w / 2 - 28} ${w / 2} L ${-w / 2} ${w / 2} Z`, o.color || "#ffe36e");
    path(g, `M ${w / 2} ${w / 2 - 28} L ${w / 2 - 28} ${w / 2 - 28} L ${w / 2 - 28} ${w / 2} Z`, "#e8c64a");
    rect(g, -w / 2, -w / 2, w, 24, "#ffd84a");
    const cp = el("clipPath", { id }, g), cr = rect(cp, -w / 2, -w / 2, 0, w, "#000");
    const tx = el("text", { x: 0, y: 22, "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": f(w * 0.36), fill: "#27358f", "clip-path": `url(#${id})`, transform: "rotate(-6)" }, g);
    tx.textContent = o.text || "CAT";
    tube(g, `M ${-w * 0.32} ${w * 0.3} Q 0 ${w * 0.36} ${w * 0.32} ${w * 0.28}`, "#27358f", 4, { "clip-path": `url(#${id})`, opacity: 0.8 });
    const api = { g };
    api.set = (st = {}) => { g.setAttribute("opacity", f(clamp(st.a ?? 1))); cr.setAttribute("width", f(w * clamp(st.reveal ?? 1))); };
    api.set({ reveal: 0 });
    return api;
  };

  // ------------------------------------------------------------------ the flat (profile view)
  /* Build the KO.scene with layers [~0.3, 1, 1, ~1.35]: the back wall sits on `mid` and must move with the floor.
     far = the view through the windows, mid = back walls and what hangs on them, act = floor, furniture, the wall
     with the doorway (seen edge-on, as in a doll's house), near = blurred leaves at the edges.
     World layout (floor at FY): bookshelf -500..-180, lamp -105, sofa back -20 (seat front 330), coffee table 380..660,
     armchair seat front 720 (back 1080), the dividing wall 1160..1220 with the doorway under y 640, kitchen 1220..2760.
     Returns { FY, CY, sofa, chair, table, door, kitchen, sill, back, front, floorFront, light, filmG, film(k),
     cookies(n), phone(buzz, t), update(t) }. People go between `back` and `front` (the near armrests); move `light`
     and `filmG` to the end of S.act after adding them. */
  MD.apartment = (S, o = {}) => {
    const FY = o.floorY ?? 1650, CY = 150, Rn = K.rng(o.seed ?? 21);
    const LX0 = -560, DW0 = 1160, DW1 = 1220, DY = 640, KX1 = 2760;
    const P = { wall: "#f6e0c5", wallLow: "#ecd0b0", stripe: "#eed5b7", trim: "#fff7ec", trimShade: "#e6d2b8", base: "#ead3b6",
      floor: "#c48a57", floorHi: "#d9a06b", floorShade: "#a06a3e", kwall: "#d6ede3", tile: "#eef8f3", tileLine: "#c2ddd1",
      wood: "#a8683c", woodHi: "#c98551", woodShade: "#7a4626", sofa: "#5a7fd0", sofaShade: "#4062b2", sofaHi: "#86a5ea", sofaDeep: "#33509a",
      chair: "#e27b52", chairShade: "#bd5c39", chairHi: "#f6a179", ceil: "#e9cfb2", cut: "#d8bc98", cutShade: "#c4a47e", cab: "#f4eee5", cabShade: "#ddd3c4" };
    const defs = S.defs, p = S.p + "ap", api = { FY, CY };
    const lg = (id, stops, x2 = 0, y2 = 1) => HE.linGrad(defs, `${p}-${id}`, stops, x2, y2);

    // ---------------------------------------------------------------- outside (far): sky, sun, clouds, rooftops, trees
    rect(S.far, -4000, -3000, 11000, 7500, lg("sky", ["#7cc3f0", "#a9dcf5", "#ffe9c4"]));
    KO.glow(S.far, { x: -200, y: 300, r: 900, color: "warm", p: S.p, core: 0, k: 0.75 });
    circ(S.far, -200, 300, 90, "#fff6d6", { opacity: 0.9 });
    const clouds = [];
    for (let k = 0; k < 12; k++) {
      const cg = K.g(S.far), x = -1800 + k * 520 + Rn() * 200, y = 120 + Rn() * 520, w = 160 + Rn() * 160;
      ell(cg, x, y, w, w * 0.32, "#ffffff", { opacity: 0.85 }); ell(cg, x - w * 0.35, y + 8, w * 0.5, w * 0.24, "#ffffff", { opacity: 0.85 }); ell(cg, x + w * 0.3, y - w * 0.12, w * 0.45, w * 0.3, "#ffffff", { opacity: 0.85 });
      clouds.push({ cg, sp: 6 + Rn() * 8 });
    }
    for (let x = -2200; x < 5200; x += 150 + Rn() * 120) {
      const h = 260 + Rn() * 420, w = 110 + Rn() * 120;
      rect(S.far, x, 1040 - h, w, h + 900, Rn() < 0.5 ? "#9cc0d8" : "#8fb3cd");
      for (let wy = 1040 - h + 30; wy < 1020; wy += 56) for (let wx = x + 16; wx < x + w - 20; wx += 34) rect(S.far, wx, wy, 16, 24, "#d9ecf7", 2, { opacity: 0.7 });
    }
    for (let x = -2300; x < 5300; x += 120 + Rn() * 90) { const r = 70 + Rn() * 60; circ(S.far, x, 1080 - r * 0.2, r, Rn() < 0.5 ? "#6fae7a" : "#5f9e6d"); }
    rect(S.far, -4000, 1080, 11000, 1600, "#5f9e6d");

    // ---------------------------------------------------------------- back walls (mid)
    const ceilExt = K.g(S.mid);
    rect(ceilExt, LX0 - 300, -1600, KX1 - LX0 + 600, 1600 + CY - 140, "#dcbd9c");
    rect(S.mid, LX0 - 300, CY - 140, KX1 - LX0 + 600, 140, P.ceil);
    const winL = [150, 330, 640, 960], winK = [1660, 560, 1880, 860];
    const hole = (w) => ` M ${w[0]} ${w[1]} L ${w[0]} ${w[3]} L ${w[2]} ${w[3]} L ${w[2]} ${w[1]} Z`;
    const wallL = `M ${LX0} ${CY} L ${DW0 + 20} ${CY} L ${DW0 + 20} ${FY} L ${LX0} ${FY} Z` + hole(winL);
    path(S.mid, wallL, P.wall, { "fill-rule": "evenodd" });
    const cpw = el("clipPath", { id: `${p}-wl` }, defs); path(cpw, wallL, "#000", { "clip-rule": "evenodd" });
    const stripes = K.g(S.mid, { "clip-path": `url(#${p}-wl)` });
    for (let x = LX0; x < DW0; x += 58) rect(stripes, x, CY, 18, FY - CY, P.stripe, 0, { opacity: 0.55 });
    rect(stripes, LX0, FY - 520, DW0 - LX0 + 20, 520, P.wallLow);
    for (let x = LX0 + 60; x < DW0; x += 210) rect(stripes, x, FY - 470, 160, 380, "none", 10, { stroke: P.trim, "stroke-width": 5, opacity: 0.6 });
    rect(stripes, LX0, FY - 530, DW0 - LX0 + 20, 16, P.trim);
    rect(S.mid, LX0, CY, DW0 - LX0 + 20, 22, P.trim); rect(S.mid, LX0, CY + 22, DW0 - LX0 + 20, 8, P.trimShade);
    // the window: frame, mullions, sill, rod and curtains
    const wf = K.g(S.mid);
    rect(wf, winL[0] - 18, winL[1] - 18, winL[2] - winL[0] + 36, winL[3] - winL[1] + 36, "none", 6, { stroke: P.trim, "stroke-width": 22 });
    rect(wf, (winL[0] + winL[2]) / 2 - 8, winL[1], 16, winL[3] - winL[1], P.trim); rect(wf, winL[0], (winL[1] + winL[3]) / 2 - 8, winL[2] - winL[0], 16, P.trim);
    rect(wf, winL[0] - 34, winL[3] + 2, winL[2] - winL[0] + 68, 30, P.trim, 6); rect(wf, winL[0] - 28, winL[3] + 30, winL[2] - winL[0] + 56, 10, P.trimShade, 4);
    [[winL[0] + 40, 0.18], [winL[0] + 300, 0.12]].forEach(([x, a]) => path(wf, `M ${x} ${winL[1] + 10} L ${x + 90} ${winL[1] + 10} L ${x - 40} ${winL[3] - 10} L ${x - 130} ${winL[3] - 10} Z`, "#ffffff", { opacity: a }));
    // a little cactus on the sill
    rect(wf, 230, winL[3] - 42, 46, 44, "#d96a4a", 6); path(wf, "M 240 920 C 236 880 238 860 253 858 C 268 860 270 880 266 920 Z", "#5fae6a"); tube(wf, "M 244 896 Q 232 890 232 878", "#5fae6a", 9);
    const curtains = [];
    tube(S.mid, `M ${winL[0] - 110} ${winL[1] - 46} L ${winL[2] + 110} ${winL[1] - 46}`, P.woodShade, 10);
    circ(S.mid, winL[0] - 116, winL[1] - 46, 13, P.wood); circ(S.mid, winL[2] + 116, winL[1] - 46, 13, P.wood);
    [[winL[0] - 100, 1], [winL[2] - 10, -1]].forEach(([x, sgn]) => {
      const cg = K.g(S.mid);
      const d = `M ${x} ${winL[1] - 46} L ${x + 110} ${winL[1] - 46} C ${x + 110 - sgn * 10} ${winL[1] + 300} ${x + 70 + sgn * 26} ${winL[1] + 420} ${x + 92} ${winL[3] + 150} L ${x + 4} ${winL[3] + 150} C ${x - 6} ${winL[1] + 420} ${x + 6} ${winL[1] + 300} ${x} ${winL[1] - 46} Z`;
      path(cg, d, "#e8b04a"); [24, 52, 80].forEach((dx) => tube(cg, `M ${x + dx} ${winL[1] - 40} Q ${x + dx - 6} ${winL[1] + 330} ${x + dx + 4} ${winL[3] + 140}`, "#c98f2e", 6, { opacity: 0.6 }));
      tube(cg, `M ${x + 6} ${winL[1] + 470} Q ${x + 56} ${winL[1] + 486} ${x + 104} ${winL[1] + 466}`, "#a8731f", 9);
      curtains.push({ cg, x, sgn });
    });
    // pictures: mountains and a photo of the cat from the story
    const pic1 = K.g(S.mid);
    rect(pic1, 784, 330, 186, 210, P.woodShade, 8); rect(pic1, 798, 344, 158, 182, "#bfe3f5");
    path(pic1, "M 798 526 L 846 440 L 876 484 L 912 412 L 956 526 Z", "#6c8fc6"); path(pic1, "M 900 432 L 912 412 L 924 436 Z", "#ffffff"); circ(pic1, 830, 380, 16, "#ffd447");
    // a macrame planter hanging from the ceiling
    const hang = K.g(S.mid);
    tube(hang, `M 420 ${CY} L 420 ${CY + 150}`, "#c9a77c", 4); [-1, 1].forEach((s) => tube(hang, `M 420 ${CY + 150} Q ${420 + s * 30} ${CY + 230} ${420 + s * 40} ${CY + 300}`, "#c9a77c", 4));
    path(hang, `M 372 ${CY + 296} L 468 ${CY + 296} Q 462 ${CY + 360} 420 ${CY + 366} Q 378 ${CY + 360} 372 ${CY + 296} Z`, "#f0e6d6"); tube(hang, `M 380 ${CY + 318} L 460 ${CY + 318}`, "#d9c4a8", 4);
    [[-60, 70], [-30, 120], [10, 150], [40, 110], [70, 60]].forEach(([dx, len], i) => tube(hang, `M ${420 + dx * 0.3} ${CY + 300} Q ${420 + dx} ${CY + 300 + len * 0.5} ${420 + dx * 1.3} ${CY + 300 + len}`, i % 2 ? "#4f9a5a" : "#5fae6a", 9));
    // wall clock and the bookshelf
    const clock = K.g(S.mid, { transform: "translate(-340,620)" });
    circ(clock, 0, 0, 72, P.woodShade); circ(clock, 0, 0, 62, "#fffdf8");
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; tube(clock, `M ${f(Math.sin(a) * 52)} ${f(-Math.cos(a) * 52)} L ${f(Math.sin(a) * (k % 3 ? 47 : 42))} ${f(-Math.cos(a) * (k % 3 ? 47 : 42))}`, INK, k % 3 ? 3 : 5); }
    const hh = tube(clock, "", INK, 7), mh = tube(clock, "", INK, 5), shd = tube(clock, "", "#e5484d", 2.5); circ(clock, 0, 0, 6, INK);
    const shelf = K.g(S.mid);
    rect(shelf, -508, 868, 336, FY - 868, P.woodShade, 8); rect(shelf, -492, 884, 304, FY - 900, "#8a5530", 4);
    [1080, 1300, 1500].forEach((y) => rect(shelf, -500, y, 320, 16, P.wood));
    const bookCols = ["#e5484d", "#4fa3ff", "#ffd447", "#5fbf4a", "#7a5af8", "#ff8a3d", "#2fb7a8", "#f4f0e6"];
    [[884, 1080], [1096, 1300], [1316, 1500]].forEach(([y0, y1], row) => {
      let x = -486;
      while (x < -200) {
        const w = 20 + Rn() * 22, h = (y1 - y0) * (0.62 + Rn() * 0.3);
        if (row === 1 && x > -330 && x < -250) { circ(shelf, -290, y1 - 40, 36, "#4fa3ff"); circ(shelf, -290, y1 - 40, 36, "none", { stroke: "#5fbf4a", "stroke-width": 10, opacity: 0.6 }); rect(shelf, -300, y1 - 6, 20, 6, P.woodShade); x += 84; continue; }
        const lean = row === 2 && x > -260 ? 10 : 0, c = bookCols[Math.floor(Rn() * bookCols.length)];
        rect(shelf, x, y1 - h, w, h, c, 3, lean ? { transform: `rotate(${lean} ${f(x)} ${f(y1)})` } : {});
        rect(shelf, x + 3, y1 - h + 10, w - 6, 5, "#ffffff", 2, { opacity: 0.45 });
        x += w + 2 + (Rn() < 0.15 ? 14 : 0);
      }
    });
    rect(shelf, -460, 820, 70, 50, "#d96a4a", 6); [-1, 0, 1].forEach((k) => path(shelf, `M ${-425 + k * 6} 824 C ${-425 + k * 40} 760 ${-425 + k * 60} 760 ${-425 + k * 56} 740`, "none", { stroke: "#4f9a5a", "stroke-width": 9, "stroke-linecap": "round" }));
    rect(shelf, -300, 800, 90, 70, "#ffffff", 4); rect(shelf, -292, 808, 74, 54, "#ffd9b8"); MD.icon(K.g(shelf, { transform: "translate(-255,835)" }), "star", 40);
    // baseboard
    rect(S.mid, LX0, FY - 40, DW0 - LX0 + 20, 40, P.base); rect(S.mid, LX0, FY - 44, DW0 - LX0 + 20, 8, P.trim);

    // the kitchen wall: tiles, cabinets, window, the open door leaf, fridge, pendant lamp
    const wallK = `M ${DW1 - 20} ${CY} L ${KX1} ${CY} L ${KX1} ${FY} L ${DW1 - 20} ${FY} Z` + hole(winK);
    path(S.mid, wallK, P.kwall, { "fill-rule": "evenodd" });
    rect(S.mid, DW1 - 20, CY, KX1 - DW1 + 20, 22, P.trim);
    const tiles = K.g(S.mid);
    rect(tiles, 1500, FY - 770, 810, 330, P.tile);
    for (let x = 1500; x <= 2310; x += 54) rect(tiles, x, FY - 770, 3, 330, P.tileLine);
    for (let y = FY - 770; y <= FY - 440; y += 54) rect(tiles, 1500, y, 810, 3, P.tileLine);
    const cabinet = (x0, x1, y0, y1) => {
      rect(S.mid, x0, y0, x1 - x0, y1 - y0, P.cabShade, 8); rect(S.mid, x0 + 6, y0 + 4, x1 - x0 - 12, y1 - y0 - 14, P.cab, 6);
      const n = Math.max(1, Math.round((x1 - x0) / 190)), w = (x1 - x0 - 12) / n;
      for (let k = 0; k < n; k++) { rect(S.mid, x0 + 14 + k * w, y0 + 14, w - 16, y1 - y0 - 36, "none", 6, { stroke: P.cabShade, "stroke-width": 4 }); rect(S.mid, x0 + 6 + (k + 0.5) * w - 4, y1 - 58, 8, 30, "#9aa3ad", 4); }
    };
    cabinet(1500, 1640, 440, 870); cabinet(1900, 2300, 440, 870);
    const kf = K.g(S.mid);
    rect(kf, winK[0] - 16, winK[1] - 16, winK[2] - winK[0] + 32, winK[3] - winK[1] + 32, "none", 6, { stroke: P.trim, "stroke-width": 18 });
    rect(kf, (winK[0] + winK[2]) / 2 - 7, winK[1], 14, winK[3] - winK[1], P.trim);
    rect(kf, winK[0] - 28, winK[3] + 4, winK[2] - winK[0] + 56, 24, P.trim, 5);
    rect(kf, 1700, winK[3] - 34, 40, 38, "#5fbf4a", 6); circ(kf, 1720, winK[3] - 50, 26, "#6fc27a");
    // the door, swung open flat against the kitchen wall
    const door = K.g(S.mid);
    rect(door, DW1 + 8, DY + 6, 238, FY - DY - 10, "#e9dccb", 6); rect(door, DW1 + 14, DY + 12, 226, FY - DY - 22, "#f6ecdf", 5);
    rect(door, DW1 + 40, DY + 50, 170, 380, "none", 8, { stroke: "#dccbb5", "stroke-width": 6 }); rect(door, DW1 + 40, DY + 480, 170, 420, "none", 8, { stroke: "#dccbb5", "stroke-width": 6 });
    circ(door, DW1 + 222, FY - 500, 11, "#c9a227"); circ(door, DW1 + 222, FY - 500, 5, "#f3d36b");
    // door casing on both walls, around the opening
    rect(S.mid, DW0 - 30, DY - 30, 30, FY - DY + 30, P.trim); rect(S.mid, DW1, DY - 30, 30, FY - DY + 30, P.trim); rect(S.mid, DW0 - 30, DY - 30, DW1 - DW0 + 60, 30, P.trim);
    rect(S.mid, DW0, DY, DW1 - DW0, FY - DY, "#c9b393");
    // fridge
    const fr = K.g(S.mid);
    rect(fr, 2328, FY - 1066, 320, 1066, "#ccd5df", 26); rect(fr, 2336, FY - 1060, 304, 1052, "#f2f5f9", 22);
    rect(fr, 2336, FY - 722, 304, 8, "#ccd5df"); rect(fr, 2352, FY - 1010, 16, 220, "#9aa6b4", 8); rect(fr, 2352, FY - 680, 16, 300, "#9aa6b4", 8);
    rect(fr, 2420, FY - 1000, 140, 170, "#ffffff", 4, { transform: `rotate(4 2490 ${FY - 915})` }); MD.icon(K.g(fr, { transform: `translate(2490,${FY - 912}) rotate(4)` }), "cat", 110);
    [["#e5484d", 2400, FY - 640], ["#4fa3ff", 2590, FY - 600], ["#ffd447", 2450, FY - 520], ["#5fbf4a", 2560, FY - 460]].forEach(([c, x, y]) => circ(fr, x, y, 14, c));
    rect(fr, 2470, FY - 600, 110, 130, "#fff7c2", 3, { transform: `rotate(-5 2525 ${FY - 535})` });
    for (let k = 0; k < 4; k++) rect(fr, 2482, FY - 580 + k * 26, 80 - k * 10, 6, "#9aa3ad", 3, { transform: `rotate(-5 2525 ${FY - 535})` });
    // the pendant lamp
    tube(S.mid, `M 2100 ${CY} L 2100 520`, "#3b3550", 4);
    path(S.mid, "M 2030 590 Q 2032 516 2100 514 Q 2168 516 2170 590 Z", "#2f5b8e"); ell(S.mid, 2100, 590, 70, 10, "#204570");
    const lampK = KO.glow(S.mid, { x: 2100, y: 600, r: 380, color: "warm", p: S.p, core: 0, k: 0.55 });
    circ(S.mid, 2100, 596, 14, "#fff5d0");
    rect(S.mid, DW1 - 20, FY - 40, KX1 - DW1 + 20, 40, "#cfe5db");

    // ---------------------------------------------------------------- floor and furniture (act)
    const floorExt = K.g(S.act);
    rect(floorExt, LX0 - 300, FY + 260, KX1 - LX0 + 600, 1500, "#7e5130");
    rect(S.act, LX0, FY, DW0 - LX0 + 30, 260, lg("fl", [P.floorHi, P.floor, P.floorShade]));
    [22, 52, 92, 142, 202].forEach((dy, i) => rect(S.act, LX0, FY + dy, DW0 - LX0 + 30, 3, P.floorShade, 0, { opacity: 0.45 }));
    for (let r = 0; r < 5; r++) for (let x = LX0 + (r % 2) * 130; x < DW0; x += 260) rect(S.act, x, FY + [0, 22, 52, 92, 142][r], 3, [22, 30, 40, 50, 60][r], P.floorShade, 0, { opacity: 0.4 });
    // kitchen floor: tiles
    const kfl = K.g(S.act);
    rect(kfl, DW1, FY, KX1 - DW1 + 40, 260, "#e8eef0");
    for (let r = 0; r < 5; r++) for (let x = DW1 + (r % 2) * 80; x < KX1 + 40; x += 160) rect(kfl, x, FY + [0, 30, 70, 120, 185][r], 80, [30, 40, 50, 65, 75][r], "#b9c7cf");
    rect(S.act, DW0 - 10, FY, DW1 - DW0 + 20, 14, P.woodShade);
    // the rug
    const rug = K.g(S.act);
    ell(rug, 520, FY + 96, 600, 74, "#b8544a"); ell(rug, 520, FY + 96, 560, 62, "none", { stroke: "#efc77e", "stroke-width": 6 }); ell(rug, 520, FY + 96, 470, 46, "none", { stroke: "#efc77e", "stroke-width": 3, "stroke-dasharray": "14 12" });
    // sun patches on the floor
    const sunFloor = K.g(S.act, { opacity: 0.5 });
    [[560, 760], [800, 1010]].forEach(([a, b]) => path(sunFloor, `M ${a} ${FY + 4} L ${b} ${FY + 4} L ${b + 160} ${FY + 200} L ${a + 140} ${FY + 200} Z`, "#ffe7b0", { opacity: 0.55 }));
    const back = K.g(S.act);
    // floor lamp (behind the sofa)
    tube(back, `M -105 ${FY - 6} L -105 760`, "#3b3550", 8); ell(back, -105, FY - 4, 60, 12, "#3b3550");
    path(back, "M -180 770 L -150 650 L -60 650 L -30 770 Z", "#f6e3b8"); path(back, "M -180 770 L -150 650 L -128 650 L -150 770 Z", "#ffffff", { opacity: 0.5 });
    const lampL = KO.glow(back, { x: -105, y: 760, r: 460, color: "warm", p: S.p, core: 0, k: 0.5 });
    // the sofa (backrest at the left, the sitter faces +x); the near armrest goes in `front`
    const SB = -20, SF = 330, SEAT = FY - 262;
    rect(back, SB, FY - 650, 100, 560, P.sofaShade, 40); rect(back, SB + 12, FY - 636, 64, 520, P.sofa, 32); tube(back, `M ${SB + 30} ${FY - 600} L ${SB + 30} ${FY - 200}`, P.sofaHi, 8, { opacity: 0.5 });
    rect(back, SB + 30, FY - 300, SF - SB - 20, 92, P.sofa, 30); rect(back, SB + 40, FY - 296, SF - SB - 50, 24, P.sofaHi, 12, { opacity: 0.5 });
    rect(back, SB, FY - 222, SF - SB + 10, 150, P.sofaDeep, 18);
    [SB + 20, SF - 20].forEach((x) => path(back, `M ${x - 12} ${FY - 74} L ${x + 12} ${FY - 74} L ${x + 6} ${FY} L ${x - 6} ${FY} Z`, P.woodShade));
    const pillow = K.g(back, { transform: `rotate(-12 ${SB + 110} ${FY - 400})` });
    rect(pillow, SB + 60, FY - 500, 110, 190, "#ffd447", 30); rect(pillow, SB + 74, FY - 486, 82, 162, "none", 22, { stroke: "#f2b71e", "stroke-width": 5, "stroke-dasharray": "10 10" });
    // the armchair (mirrored, faces -x)
    const AB = 1080, AF = 720;
    rect(back, AB - 100, FY - 630, 100, 540, P.chairShade, 40); rect(back, AB - 76, FY - 616, 64, 500, P.chair, 32);
    rect(back, AF - 10, FY - 300, AB - AF - 10, 92, P.chair, 30); rect(back, AF + 10, FY - 296, AB - AF - 50, 24, P.chairHi, 12, { opacity: 0.5 });
    rect(back, AF - 20, FY - 222, AB - AF + 20, 150, P.chairShade, 18);
    [AF + 10, AB - 30].forEach((x) => path(back, `M ${x - 12} ${FY - 74} L ${x + 12} ${FY - 74} L ${x + 6} ${FY} L ${x - 6} ${FY} Z`, P.woodShade));
    // the coffee table with mugs, the cookie plate and the phone
    const TX0 = 380, TX1 = 660, TT = FY - 200;
    const table = K.g(back);
    [TX0 + 24, TX1 - 24].forEach((x) => rect(table, x - 9, TT + 18, 18, FY - TT - 18, P.woodShade, 4));
    rect(table, TX0 + 20, FY - 70, TX1 - TX0 - 40, 12, P.wood, 4);
    rect(table, TX0 + 40, FY - 92, 90, 22, "#4fa3ff", 3); rect(table, TX0 + 50, FY - 104, 80, 12, "#ff8a3d", 3);
    rect(table, TX0, TT, TX1 - TX0, 22, P.wood, 6); rect(table, TX0, TT, TX1 - TX0, 8, P.woodHi, 4);
    const mug = (x, c) => { const mg = K.g(table); rect(mg, x - 22, TT - 52, 44, 52, c, 8); tube(mg, `M ${x + 20} ${TT - 42} q 22 4 0 26`, c, 7); ell(mg, x, TT - 50, 20, 5, "#6b3b22"); return mg; };
    mug(TX0 + 44, "#ffffff");
    const steam = [0, 1].map((k) => tube(table, "", "#ffffff", 6, { opacity: 0 }));
    const plate = K.g(table);
    ell(plate, 520, TT - 6, 66, 12, "#e8e2f2"); ell(plate, 520, TT - 9, 52, 8, "#ffffff");
    const cookieEls = [0, 1, 2, 3].map((k) => { const cg = K.g(plate, { transform: `translate(${[492, 548, 520, 520][k]},${[TT - 22, TT - 22, TT - 40, TT - 58][k]})` }); ell(cg, 0, 0, 28, 11, "#c98a45"); ell(cg, 0, -3, 26, 8, "#e0a95c"); [[-10, -3], [8, -5], [0, 2]].forEach(([x, y]) => ell(cg, x, y, 4, 2.5, "#5a3420")); return cg; });
    const crumbs = K.g(plate, { opacity: 0 }); [[500, TT - 12], [532, TT - 11], [546, TT - 13], [512, TT - 10]].forEach(([x, y]) => circ(crumbs, x, y, 3.5, "#c98a45"));
    const phoneG = K.g(table), phoneBody = K.g(phoneG);
    rect(phoneBody, -34, -9, 68, 12, "#2a2340", 5); const phoneScr = rect(phoneBody, -30, -11, 60, 4, "#7fd6ff", 2, { opacity: 0.4 });
    const buzzL = [0, 1, 2, 3].map(() => tube(phoneG, "", "#2b2350", 4, { opacity: 0 }));
    const phoneX = 612, phoneY = TT - 2;
    phoneG.setAttribute("transform", `translate(${phoneX},${phoneY})`);
    const front = K.g(S.act);
    // the near armrests
    // open arms (mid-century style): a padded arm on two wooden posts, about 20 cm above the seat, over an upholstered
    // base, so the sitter's hip and thigh show through the gap
    const openArm = (x0, x1, c, cs, ch) => {
      [x0 + 26, x1 - 26].forEach((x) => rect(front, x - 9, FY - 318, 18, 96, P.woodShade, 5));
      rect(front, x0 - 8, FY - 236, x1 - x0 + 16, 154, cs, 22); rect(front, x0, FY - 230, x1 - x0, 120, c, 18);
      tube(front, `M ${x0 + 24} ${FY - 196} L ${x1 - 24} ${FY - 196}`, cs, 4, { opacity: 0.5 });
      [x0 + 70, (x0 + x1) / 2, x1 - 70].forEach((x) => circ(front, x, FY - 160, 5, cs, { opacity: 0.8 }));
      rect(front, x0 - 6, FY - 352, x1 - x0 + 12, 46, cs, 23); rect(front, x0, FY - 350, x1 - x0, 36, c, 18); rect(front, x0 + 16, FY - 346, x1 - x0 - 32, 10, ch, 5, { opacity: 0.6 });
    };
    openArm(SB - 6, SF + 6, P.sofa, P.sofaShade, P.sofaHi);
    openArm(AF - 8, AB + 6, P.chair, P.chairShade, P.chairHi);
    const floorFront = K.g(S.act);

    // ---------------------------------------------------------------- the kitchen counter (act): cabinets, worktop, kettle, toaster, fruit
    const kc = K.g(S.act);
    rect(kc, 1500, FY - 440, 800, 440, P.cabShade, 6); rect(kc, 1506, FY - 430, 788, 400, P.cab, 4);
    for (let k = 0; k < 4; k++) { rect(kc, 1520 + k * 196, FY - 410, 180, 360, "none", 6, { stroke: P.cabShade, "stroke-width": 4 }); rect(kc, 1520 + k * 196 + (k % 2 ? 20 : 150), FY - 380, 10, 50, "#9aa3ad", 5); }
    rect(kc, 1500, FY - 30, 800, 30, "#c9bfb0");
    rect(kc, 1484, FY - 466, 832, 36, "#7c8a99", 6); rect(kc, 1484, FY - 466, 832, 10, "#a5b3c2", 5);
    const kettle = K.g(kc);
    path(kettle, `M 1592 ${FY - 466} L 1604 ${FY - 560} Q 1640 ${FY - 584} 1676 ${FY - 560} L 1688 ${FY - 466} Z`, "#e5484d");
    tube(kettle, `M 1600 ${FY - 540} Q 1572 ${FY - 540} 1568 ${FY - 570}`, "#e5484d", 12); tube(kettle, `M 1614 ${FY - 580} Q 1640 ${FY - 620} 1666 ${FY - 580}`, "#3b3550", 8);
    rect(kettle, 1606, FY - 548, 24, 60, "#ffffff", 8, { opacity: 0.3 });
    const toaster = K.g(kc);
    rect(toaster, 1940, FY - 560, 150, 94, "#b9c4cf", 22); rect(toaster, 1966, FY - 568, 40, 10, "#3b3550", 4); rect(toaster, 2026, FY - 568, 40, 10, "#3b3550", 4); rect(toaster, 1950, FY - 548, 130, 14, "#ffffff", 7, { opacity: 0.4 });
    const bowl = K.g(kc);
    circ(bowl, 2170, FY - 500, 26, "#e5484d"); circ(bowl, 2214, FY - 504, 24, "#ff8a3d"); path(bowl, `M 2180 ${FY - 520} Q 2210 ${FY - 590} 2252 ${FY - 540}`, "none", { stroke: "#ffd447", "stroke-width": 22, "stroke-linecap": "round" });
    path(bowl, `M 2130 ${FY - 500} Q 2190 ${FY - 440} 2260 ${FY - 500} Z`, "#4fa3ff");
    // the wall between the rooms (edge-on): the lintel over the doorway, and the two outer walls of the flat
    const cut = K.g(S.act);
    rect(cut, DW0, CY - 140, DW1 - DW0, DY - CY + 140, P.cut); rect(cut, DW0, DY - 16, DW1 - DW0, 16, P.cutShade);
    rect(cut, LX0 - 120, CY - 140, 120, FY + 260 - CY + 140, P.cut); rect(cut, KX1, CY - 140, 120, FY + 260 - CY + 140, P.cut);

    // ---------------------------------------------------------------- light: sun beams and dust (move to the top of act)
    const light = K.g(S.act);
    const beamG = lg("beam", ["#fff3cf", "#fff3cf"], 0.6, 1);
    const beams = [[150, 395, 560, 780], [405, 640, 800, 1030]];
    const lcp = el("clipPath", { id: `${p}-bm` }, defs);
    beams.forEach(([a, b, c, d]) => {
      path(light, `M ${a} ${winL[1]} L ${b} ${winL[1]} L ${d} ${FY} L ${c} ${FY} Z`, "#fff3cf", { opacity: 0.13 });
      path(lcp, `M ${a} ${winL[1]} L ${b} ${winL[1]} L ${d} ${FY} L ${c} ${FY} Z`, "#000");
    });
    const dustG = K.g(light, { "clip-path": `url(#${p}-bm)` }), dust = [];
    for (let k = 0; k < 46; k++) dust.push({ c: circ(dustG, 0, 0, 1.6 + Rn() * 2.6, "#fffbe8", { opacity: 0.8 }), x: 150 + Rn() * 900, y: winL[1] + Rn() * (FY - winL[1]), ph: Rn() * 10, sp: 6 + Rn() * 14 });

    // ---------------------------------------------------------------- the film strip: the rooms become frames, the wall a cut
    const filmG = K.g(S.act, { opacity: 0 });
    const FX0 = LX0 - 1600, FX1 = KX1 + 1600, FT0 = CY - 400, FT1 = CY - 140, FB0 = FY + 260, FB1 = FY + 520;
    rect(filmG, FX0 - 2000, FT0 - 4000, FX1 - FX0 + 4000, 4002, "#17121f"); rect(filmG, FX0 - 2000, FB1 - 2, FX1 - FX0 + 4000, 4000, "#17121f");
    rect(filmG, FX0, FT0, FX1 - FX0, FT1 - FT0, "#0f0c18"); rect(filmG, FX0, FB0, FX1 - FX0, FB1 - FB0, "#0f0c18");
    for (let x = FX0 + 20; x < FX1; x += 104) { rect(filmG, x, (FT0 + FT1) / 2 - 22, 58, 44, "#f6ecda", 9); rect(filmG, x, (FB0 + FB1) / 2 - 22, 58, 44, "#f6ecda", 9); }
    [[LX0 - 120, LX0], [DW0, DW1], [KX1, KX1 + 120]].forEach(([a, b]) => rect(filmG, a, FT1 - 2, b - a, FB0 - FT1 + 4, "#0f0c18"));
    rect(filmG, FX0, FT1 - 2, LX0 - 120 - FX0, FB0 - FT1 + 4, "#1b1727"); rect(filmG, KX1 + 120, FT1 - 2, FX1 - KX1 - 120, FB0 - FT1 + 4, "#1b1727");

    // ---------------------------------------------------------------- near: blurred leaves at the frame edges
    const leaf = (x, y, s, rot, c) => { const lgp = K.g(S.near, { transform: `translate(${f(x)},${f(y)}) rotate(${f(rot)}) scale(${f(s)})` }); path(lgp, "M 0 0 C 60 -40 160 -40 220 0 C 160 40 60 40 0 0 Z", c); tube(lgp, "M 10 0 L 200 0", "#1f3d2a", 5, { opacity: 0.5 }); return lgp; };
    [[-260, 2000], [1020, 2040], [2380, 2010], [3000, 1990]].forEach(([x, y], i) => { for (let k = 0; k < 5; k++) leaf(x + k * 34, y - k * 20, 1.2 + 0.3 * Math.sin(k + i), -150 + k * 26, k % 2 ? "#24452f" : "#2c5639"); });


    // ---------------------------------------------------------------- api
    Object.assign(api, {
      sofa: { seatY: SEAT, back: SB, front: SF, sitX: 120 }, chair: { seatY: SEAT, back: AB, front: AF, sitX: 960 },
      table: { x0: TX0, x1: TX1, top: TT, cookies: [520, TT - 30], phone: [phoneX, phoneY], mug: [TX0 + 44, TT - 52] },
      door: { x0: DW0, x1: DW1, top: DY }, kitchen: { x0: 1500, x1: 2300, top: FY - 466, fridge: [2328, 2648] }, sill: [560, winL[3]],
      window: winL, bounds: [LX0 - 120, CY - 140, KX1 + 120, FY + 260], back, front, floorFront, light, filmG,
    });
    api.film = (k) => { filmG.setAttribute("opacity", f(clamp(k))); ceilExt.setAttribute("opacity", f(1 - clamp(k))); floorExt.setAttribute("opacity", f(1 - clamp(k))); };
    api.cookies = (n) => { cookieEls.forEach((c, i) => c.setAttribute("opacity", i < n ? 1 : 0)); crumbs.setAttribute("opacity", n < 1 ? 1 : 0); };
    api.phone = (buzz, t) => {
      const j = buzz > 0 ? 3.2 * buzz * Math.sin(t * 95) : 0;
      phoneBody.setAttribute("transform", `translate(${f(j)},0) rotate(${f(j * 0.6)})`);
      phoneScr.setAttribute("opacity", f(0.4 + 0.6 * clamp(buzz * 2)));
      buzzL.forEach((b, k) => { const s = k < 2 ? -1 : 1, r = 46 + (k % 2) * 18; b.setAttribute("d", `M ${s * r} -22 q ${s * 8} 10 0 20`); b.setAttribute("opacity", f(clamp(buzz) * (0.5 + 0.5 * Math.sin(t * 40 + k)))); });
    };
    api.update = (t) => {
      clouds.forEach((c) => c.cg.setAttribute("transform", `translate(${f(c.sp * t)},0)`));
      const tod = 15.5 + t / 3600;
      const ha = (tod % 12) / 12 * 360, ma = (tod % 1) * 360, sa = (t % 60) * 6;
      hh.setAttribute("d", `M 0 0 L ${f(Math.sin(ha * D2R) * 30)} ${f(-Math.cos(ha * D2R) * 30)}`); mh.setAttribute("d", `M 0 0 L ${f(Math.sin(ma * D2R) * 44)} ${f(-Math.cos(ma * D2R) * 44)}`);
      shd.setAttribute("d", `M 0 0 L ${f(Math.sin(sa * D2R) * 48)} ${f(-Math.cos(sa * D2R) * 48)}`);
      curtains.forEach((c, k) => c.cg.setAttribute("transform", `skewX(${f(0.6 * Math.sin(t * 0.7 + k))})`));
      steam.forEach((s, k) => { const u = frac(t * 0.45 + k * 0.5), x = TX0 + 44 + 6 * Math.sin(t * 2 + k), y = TT - 60 - 90 * u; s.setAttribute("d", `M ${f(x)} ${f(y)} q 12 -18 0 -36 q -12 -18 0 -36`); s.setAttribute("opacity", f(0.45 * Math.sin(u * Math.PI))); });
      dust.forEach((d) => { const y = d.y - d.sp * t; d.c.setAttribute("cx", f(d.x + 14 * Math.sin(t * 0.4 + d.ph))); d.c.setAttribute("cy", f(winL[1] + (((y - winL[1]) % (FY - winL[1])) + (FY - winL[1])) % (FY - winL[1]))); });
      lampL.k = 0.48 + 0.02 * Math.sin(t * 3); lampL.update(); lampK.update();
    };
    api.cookies(4); api.phone(0, 0); api.update(0);
    return api;
  };

  // ------------------------------------------------------------------ a dog on its bed (faces -x)
  /* origin: the bed's centre on the floor. set({ t, head 0 (chin on the paws) .. 1 (up), bark 0..1, eyes 0..1,
     look -1..1 (the eye looks back .. forward), wag 0..1, ears 0..1 (pricked) }) */
  MD.dog = (parent, o = {}) => {
    const g = K.g(parent), C = { fur: "#e3a75a", shade: "#c4863c", hi: "#f5c98a", ear: "#a7652b", nose: "#2a1a16", bed: "#c4514b", bedShade: "#9b3a35", bedHi: "#e3806f" };
    ell(g, 0, -8, 200, 50, C.bedShade); ell(g, 0, -24, 190, 42, C.bed); ell(g, -10, -34, 150, 24, C.bedHi, { opacity: 0.5 });
    const tail = tube(g, "", C.shade, 20);
    const body = K.g(g);
    path(body, "M -120 -44 C -130 -112 -30 -138 50 -128 C 130 -118 160 -80 150 -46 C 140 -26 -110 -24 -120 -44 Z", C.fur);
    path(body, "M -60 -118 C -10 -134 70 -128 120 -96", "none", { stroke: C.hi, "stroke-width": 14, "stroke-linecap": "round", opacity: 0.8 });
    ell(body, 96, -62, 56, 40, C.shade); ell(body, 120, -34, 42, 14, C.fur);
    ell(body, -150, -30, 40, 14, C.shade); ell(body, -170, -36, 40, 15, C.fur); ell(body, -196, -38, 10, 8, C.hi);
    const head = K.g(body), jawG = K.g(head);
    const ear = path(head, "", C.ear);
    ell(head, -40, -40, 50, 44, C.fur); ell(head, -26, -58, 30, 18, C.hi, { opacity: 0.6 });
    ell(head, -86, -20, 34, 24, C.hi);
    path(jawG, "M -60 -8 Q -84 6 -108 -6 L -104 0 Q -84 14 -58 2 Z", C.shade);
    const tongue = ell(jawG, -88, 4, 12, 7, "#ff7f93", { opacity: 0 });
    const mouthO = ell(head, -90, -6, 14, 0, "#5a1e22", { opacity: 0 });
    ell(head, -116, -28, 11, 8, C.nose); circ(head, -119, -31, 3, "#ffffff", { opacity: 0.6 });
    const eyeO = K.g(head); ell(eyeO, -62, -50, 7, 8.5, "#1c1233"); const glint = circ(eyeO, -64, -53, 2.4, "#ffffff");
    const eyeC = tube(head, "M -70 -48 Q -62 -42 -54 -48", "#1c1233", 3.4);
    const brow = tube(head, "", C.shade, 5);
    tube(body, "M -118 -104 Q -98 -70 -102 -34", "#3a7bd5", 14); circ(body, -104, -40, 9, "#ffd447"); circ(body, -104, -40, 4, "#c9a227");
    const api = { g, neck: [-95, -96] };
    api.set = (st = {}) => {
      const t = st.t ?? 0, hd = clamp(st.head ?? 0), bk = clamp(st.bark ?? 0), ey = clamp(st.eyes ?? 0), lk = st.look ?? 0, wag = clamp(st.wag ?? 0), ea = clamp(st.ears ?? hd * 0.4 + bk * 0.6);
      head.setAttribute("transform", `translate(-95,-96) rotate(${f(lerp(26, -4, hd) - 10 * bk)}) translate(0,${f(lerp(30, 0, hd))})`);
      jawG.setAttribute("transform", `rotate(${f(-16 * bk)} -60 -6)`);
      tongue.setAttribute("opacity", f(clamp(bk * 2))); mouthO.setAttribute("ry", f(12 * bk)); mouthO.setAttribute("opacity", f(clamp(bk * 3)));
      eyeO.setAttribute("opacity", f(ey > 0.25 ? 1 : 0)); eyeC.setAttribute("opacity", f(ey > 0.25 ? 0 : 1));
      eyeO.setAttribute("transform", `translate(${f(-4 * lk)},0) scale(1,${f(0.4 + 0.6 * ey)})`);
      ear.setAttribute("d", `M -26 -76 C ${f(-6 + 10 * ea)} ${f(-74 - 30 * ea)} ${f(18 + 6 * ea)} ${f(-40 - 40 * ea)} ${f(4 + 6 * ea)} ${f(-14 - 50 * ea)} C -10 -20 -24 -40 -38 -62 Z`);
      brow.setAttribute("d", `M -74 ${f(-64 - 6 * bk)} Q -62 ${f(-70 - 4 * bk)} -50 ${f(-66 + 2 * bk)}`);
      const w = wag * Math.sin(t * 14);
      tail.setAttribute("d", `M 140 -60 Q ${f(190 + 10 * w)} ${f(-90 - 30 * wag)} ${f(220 + 40 * w)} ${f(-130 - 20 * wag + 10 * Math.abs(w))}`);
      body.setAttribute("transform", `translate(0,${f(-3 * Math.sin(t * 1.6) * (1 - hd))})`);
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ the block of flats around the apartment
  /* The apartment is one unit; the others are simpler rooms with people mid-sentence. o: { bounds ([x0, y0, x1, y1] of
     the flat), cols: [c0, c1], rows: [r0, r1], tired: [c, r], stressed: [c, r] }. set({ t, k (fade in), dots }) */
  MD.building = (parent, o = {}) => {
    const [bx0, by0, bx1, by1] = o.bounds, UW = bx1 - bx0 + 120, UH = by1 - by0 + 120, Rn = K.rng(o.seed ?? 33);
    const g = K.g(parent, { opacity: 0 }), cols = o.cols || [0, 1], rows = o.rows || [-2, 2];
    const X = (c) => bx0 + c * UW, Y = (r) => by0 + r * UH, bubbles = [];
    const gx0 = X(cols[0]) - 160, gx1 = X(cols[1] + 1) + 40, gy0 = Y(rows[0]) - 160, gy1 = Y(rows[1] + 1) + 40;
    // brick shell around all units (the units punch holes in it), roof and ground
    let shell = `M ${gx0} ${gy0} L ${gx1} ${gy0} L ${gx1} ${gy1} L ${gx0} ${gy1} Z`;
    for (let c = cols[0]; c <= cols[1]; c++) for (let r = rows[0]; r <= rows[1]; r++) shell += ` M ${X(c)} ${Y(r)} L ${X(c)} ${Y(r) + UH - 120} L ${X(c) + UW - 120} ${Y(r) + UH - 120} L ${X(c) + UW - 120} ${Y(r)} Z`;
    const walls = (c, r) => { const ux0 = X(c), uy0 = Y(r); return [ux0, uy0, ux0 + UW - 120, uy0 + UH - 120]; };
    const pal = ["#f3d9e6", "#dcecc8", "#d6e4f5", "#fbe3c2", "#e6dcf5", "#cfeee6", "#f7d4c8", "#e9efc4"];
    const person = (pg, x, y, s, c, dir, face = "talk") => {
      const q = K.g(pg, { transform: `translate(${f(x)},${f(y)}) scale(${f(dir * s)},${f(s)})` });
      rect(q, -60, -560, 120, 330, c, 60); rect(q, -54, -240, 46, 240, "#2e3b6c", 20); rect(q, 8, -240, 46, 240, "#26315a", 20);
      circ(q, 0, -650, 92, "#e0a37a"); path(q, "M -92 -660 C -96 -760 70 -790 96 -690 C 40 -720 -20 -720 -92 -660 Z", ["#3a2420", "#d9a441", "#6b3b22", "#1c1233"][Math.floor(Rn() * 4)]);
      circ(q, 50, -660, 10, "#1c1233");
      if (face === "tired") { tube(q, "M 36 -660 Q 50 -650 64 -660", "#1c1233", 6); ell(q, 56, -606, 16, 22, "#5a2a2e"); }
      else if (face === "stressed") { tube(q, "M 30 -690 L 64 -700", "#1c1233", 6); path(q, "M -40 -740 Q -30 -700 -40 -690 Q -50 -700 -40 -740 Z", "#7fd6ff"); path(q, "M 96 -720 Q 106 -680 96 -670 Q 86 -680 96 -720 Z", "#7fd6ff"); tube(q, "M 40 -604 Q 56 -614 70 -604", "#5a2a2e", 6); }
      else tube(q, "M 40 -606 Q 56 -596 70 -608", "#5a2a2e", 6);
      tube(q, `M 40 -500 Q 130 -470 ${face === "talk" ? 170 : 110} ${face === "talk" ? -560 : -420}`, c, 34);
      return q;
    };
    for (let c = cols[0]; c <= cols[1]; c++) for (let r = rows[0]; r <= rows[1]; r++) {
      if (c === 0 && r === 0) continue;
      const [ux0, uy0, ux1, uy1] = walls(c, r), u = K.g(g), floorY = uy1 - 380;
      rect(u, ux0, uy0, ux1 - ux0, uy1 - uy0, pal[Math.floor(Rn() * pal.length)]);
      rect(u, ux0, floorY, ux1 - ux0, uy1 - floorY, ["#c48a57", "#b9a58c", "#9fb0bd"][Math.floor(Rn() * 3)]);
      rect(u, ux0, uy0, ux1 - ux0, 160, "#e9dccb");
      const wx = ux0 + 300 + Rn() * 900;
      rect(u, wx, uy0 + 360, 520, 700, "#a9dcf5"); rect(u, wx, uy0 + 360, 520, 700, "none", 0, { stroke: "#ffffff", "stroke-width": 30 }); rect(u, wx + 252, uy0 + 360, 16, 700, "#ffffff");
      KO.glow(u, { x: ux0 + 2600, y: uy0 + 500, r: 600, color: "warm", p: o.p, core: 0, k: 0.5 });
      rect(u, ux0 + 2000, floorY - 300, 700, 300, ["#5a7fd0", "#e27b52", "#5fbf4a", "#7a5af8"][Math.floor(Rn() * 4)], 50);
      const special = o.tired && o.tired[0] === c && o.tired[1] === r ? "tired" : o.stressed && o.stressed[0] === c && o.stressed[1] === r ? "stressed" : "talk";
      const px = ux0 + 900 + Rn() * 600;
      person(u, px, floorY, 1.15, ["#e5484d", "#2fb7a8", "#7a5af8", "#ff8a3d", "#4fa3ff"][Math.floor(Rn() * 5)], 1, special);
      if (special === "talk") person(u, px + 760, floorY, 1.15, ["#5fbf4a", "#ffd447", "#e5484d", "#7a5af8"][Math.floor(Rn() * 4)], -1, "listen");
      if (special === "stressed") { for (let k = 0; k < 7; k++) rect(u, px + 220, floorY - 360 - k * 60, 300, 50, k % 2 ? "#ffffff" : "#eef1f6", 4, { transform: `rotate(${f((Rn() - 0.5) * 8)} ${f(px + 370)} ${f(floorY - 340 - k * 60)})` }); rect(u, px + 180, floorY - 360, 400, 40, "#a8683c", 6); }
      if (special === "tired") { const zt = el("text", { x: f(px + 160), y: f(floorY - 900), "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 200, fill: "#7a5af8", "data-layout-ignore": "true" }, u); zt.textContent = "Zzz"; rect(u, px + 260, floorY - 420, 90, 110, "#ffffff", 14); }   // the Zzz is texture in the wide shot, 84 px in the close-up
      const bb = K.g(u, { transform: `translate(${f(px + 360)},${f(floorY - 1080)})` });
      const bub = MD.bubble(bb, { w: 420, h: 220, tail: [-120, 210], tailBase: -60, fill: special === "stressed" ? "#ffe1e1" : "#ffffff" });
      if (special === "stressed") { const ex = el("text", { x: 0, y: 70, "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 190, fill: "#e5484d", "data-layout-ignore": "true" }, bub.content); ex.textContent = "!"; }
      if (special === "talk") bubbles.push(bub);
    }
    const sh = K.g(g);
    path(sh, shell, "#b9654a", { "fill-rule": "evenodd" });
    for (let y = gy0 + 40; y < gy1; y += 90) rect(sh, gx0, y, gx1 - gx0, 6, "#9c4f39", 0, { opacity: 0.5 });
    for (let r = rows[0]; r <= rows[1] + 1; r++) rect(sh, gx0, Y(r) - 120, gx1 - gx0, 120, "#8f4834");
    rect(sh, gx0 - 120, gy0 - 260, gx1 - gx0 + 240, 140, "#5a3a4a"); rect(sh, gx0 + 600, gy0 - 700, 260, 460, "#7a5060"); rect(sh, gx1 - 1200, gy0 - 560, 700, 300, "#6b7f99", 30);
    tube(sh, `M ${gx1 - 400} ${gy0 - 260} L ${gx1 - 400} ${gy0 - 1100} M ${gx1 - 520} ${gy0 - 960} L ${gx1 - 280} ${gy0 - 960}`, "#3b3550", 26);
    rect(sh, gx0 - 3000, gy1, gx1 - gx0 + 6000, 260, "#9aa3ad"); rect(sh, gx0 - 3000, gy1 + 260, gx1 - gx0 + 6000, 3000, "#5a6170");
    for (let x = gx0 - 2800; x < gx1 + 2800; x += 900) rect(sh, x, gy1 + 900, 420, 40, "#f6ecda");
    const api = { g, center: [(gx0 + gx1) / 2, (gy0 + gy1) / 2], box: [gx0, gy0, gx1, gy1] };
    api.set = (st = {}) => {
      const t = st.t ?? 0, k = clamp(st.k ?? 0);
      g.setAttribute("opacity", f(k));
      bubbles.forEach((b, i) => b.set({ dots: clamp((st.dots ?? 1) * 1.2 - i * 0.05), t: t + i * 0.37 }));
    };
    return api;
  };

  // ------------------------------------------------------------------ the brain in a glass head (profile, facing +x)
  /* Head outline about 1300 x 1700 around (0, 0), the brain in the cranium. api.pt(name) gives points in the group's
     frame: stage (where the juggler stands, in the prefrontal cortex), pfc, stn (the stop system, deep inside), lib
     (the memory library window), ear, eye. set({ t, pfc 0..1 (glow), deep 0..1 (cut-away to the deep brain), lib 0..1,
     stage 0..1 (the spotlight on the juggler's stage), alarm 0..1 (the stop system flashes) }) */
  MD.brain = (parent, o = {}) => {
    const g = K.g(parent), id = nid("mdb"), defs = el("defs", {}, g), Rn = K.rng(o.seed ?? 41);
    const C = { base: "#f4a8bb", shade: "#d97d9a", deep: "#b65b7d", hi: "#ffd3de", line: "#c86c8c", cereb: "#ea96ad", stem: "#de879f" };
    // the glass head
    const head = K.g(g);
    const headD = MD.smooth([[-560, -110], [-480, -470], [-170, -700], [210, -690], [500, -470], [600, -190], [618, -90], [712, 92], [640, 146], [664, 214], [632, 250], [656, 296], [618, 394], [552, 468], [380, 520], [300, 600], [292, 980], [-246, 980], [-262, 640], [-432, 432], [-540, 180]], true, 1);
    path(head, headD, "#ffdcca", { opacity: 0.17 });
    path(head, headD, "none", { stroke: "#9fd8ff", "stroke-width": 40, opacity: 0.08 });
    path(head, headD, "none", { stroke: "#ffffff", "stroke-width": 11, opacity: 0.6 });
    tube(head, "M -380 -520 Q -150 -680 120 -660", "#ffffff", 16, { opacity: 0.35 });
    ell(head, -70, 190, 58, 92, "none", { stroke: "#ffffff", "stroke-width": 8, opacity: 0.45 });
    tube(head, "M -90 150 Q -60 190 -84 236", "#ffffff", 6, { opacity: 0.35 });
    tube(head, "M 520 -96 Q 556 -112 588 -92", "#ffffff", 7, { opacity: 0.5 });
    ell(head, 552, -72, 16, 10, "#ffffff", { opacity: 0.3 });
    // the brain: cerebrum, cerebellum, brainstem
    const B = K.g(g, { transform: "translate(-10,-262) scale(1.05)" });
    const toG = (x, y) => [x * 1.05 - 10, y * 1.05 - 262];
    const cer = [[470, -20], [452, -175], [370, -300], [225, -362], [60, -388], [-110, -372], [-272, -322], [-392, -232], [-468, -110], [-488, 20], [-446, 112], [-340, 148], [-200, 160], [-110, 214], [30, 246], [160, 228], [232, 170], [300, 116], [420, 86]];
    const cerD = MD.smooth(cer, true, 1);
    path(B, "M -168 170 C -136 262 -150 372 -186 540 L -272 540 C -256 410 -264 300 -252 182 Z", C.stem);
    ell(B, -186, 300, 46, 58, C.cereb, { opacity: 0.9 });
    const cbG = K.g(B, { transform: "rotate(-8 -330 205)" });
    ell(cbG, -330, 205, 146, 90, C.cereb); ell(cbG, -330, 215, 140, 80, C.shade, { opacity: 0.35 });
    for (let k = 0; k < 6; k++) tube(cbG, `M ${-450 + k * 6} ${150 + k * 22} Q -330 ${132 + k * 26} ${-212 - k * 6} ${150 + k * 22}`, C.line, 5, { opacity: 0.55 });
    path(B, cerD, C.base);
    const cpc = el("clipPath", { id: id + "c" }, defs); path(cpc, cerD, "#000");
    const inner = K.g(B, { "clip-path": `url(#${id}c)` });
    path(inner, "M 96 -440 C 130 -220 150 -60 270 160 L 620 160 L 620 -440 Z", "#ffd7a0", { opacity: 0.16 });
    ell(inner, 0, 260, 620, 170, C.shade, { opacity: 0.45 });
    const pfcG = el("radialGradient", { id: id + "p", cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    [[0, "#fff1b8", 0.95], [0.5, "#ffd36b", 0.45], [1, "#ffb53a", 0]].forEach(([of, c, a]) => el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, pfcG));
    const pfcGlow = circ(inner, 330, -110, 260, `url(#${id}p)`, { opacity: 0 });
    const sulci = [
      [[70, -392], [92, -250], [62, -140], [112, -20], [154, 64]], [[262, 144], [120, 84], [-40, 40], [-182, -18], [-262, -60]],
      [[400, -282], [300, -250], [200, -292], [118, -262]], [[440, -112], [336, -64], [252, -116], [170, -62]], [[-2, -376], [20, -252], [-12, -140], [30, -40]],
      [[-142, -362], [-120, -252], [-162, -150], [-122, -42]], [[-262, -302], [-230, -202], [-302, -122], [-262, -40]], [[-402, -182], [-362, -102], [-422, -22], [-382, 62]],
      [[202, 200], [62, 152], [-82, 122], [-222, 102]], [[122, 232], [2, 202], [-122, 172], [-262, 142]], [[360, 20], [290, 60], [220, 30]], [[320, -190], [250, -170], [190, -200]],
      [[-60, -300], [-40, -200], [-70, -100]], [[-200, -240], [-180, -150], [-220, -80]], [[-340, -60], [-300, 20], [-340, 90]], [[440, -230], [400, -170], [430, -120]],
      [[160, -320], [150, -240], [170, -170]], [[-40, 100], [-120, 80], [-200, 60]], [[80, -120], [40, -60], [80, 0]], [[-420, -40], [-440, 40]],
    ];
    sulci.forEach((pts, i) => {
      const d = MD.smooth(pts, false, 1), w = i < 2 ? 11 : 7;
      tube(inner, d, C.line, w, { opacity: 0.7 });
      tube(inner, d, "#ffffff", w * 0.45, { opacity: 0.22, transform: "translate(-4,-6)" });
    });
    path(B, cerD, "none", { stroke: C.deep, "stroke-width": 6, opacity: 0.6 });
    tube(B, "M -400 -220 Q -150 -420 240 -350", "#ffffff", 14, { opacity: 0.35 });
    // the juggler's stage in the prefrontal cortex
    const stageG = K.g(B, { opacity: 0 });
    const spot = el("linearGradient", { id: id + "s", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, 0], [1, 0.5]].forEach(([of, a]) => el("stop", { offset: of, "stop-color": "#fff6d0", "stop-opacity": a }, spot));
    path(stageG, "M 300 -330 L 340 -330 L 420 -70 L 220 -70 Z", `url(#${id}s)`);
    ell(stageG, 320, -66, 104, 22, "#ffd36b"); ell(stageG, 320, -70, 92, 16, "#fff0b8");
    // the memory library: a window into the temporal lobe
    const libG = K.g(B, { opacity: 0 });
    const cpl = el("clipPath", { id: id + "l" }, defs); ell(cpl, -170, 112, 150, 82, "#000");
    const libIn = K.g(libG, { "clip-path": `url(#${id}l)` });
    rect(libIn, -330, 20, 320, 200, "#4a2a3a");
    const shelfLib = MD.shelf(K.g(libIn, { transform: "translate(-170,112) scale(0.34)" }), { w: 900, h: 480 });
    ell(libG, -170, 112, 150, 82, "none", { stroke: "#ffffff", "stroke-width": 7, opacity: 0.85 });
    // the deep brain: a cut-away window with the thalamus and the stop system (subthalamic nucleus)
    const deepG = K.g(B, { opacity: 0 });
    const cpd = el("clipPath", { id: id + "d" }, defs); ell(cpd, 10, 60, 210, 142, "#000");
    const deepIn = K.g(deepG, { "clip-path": `url(#${id}d)` });
    rect(deepIn, -220, -100, 440, 320, "#3a1431");
    for (let k = 0; k < 9; k++) tube(deepIn, `M ${-200 + k * 50} 200 Q ${-120 + k * 40} 40 ${-60 + k * 30} -100`, "#ffffff", 5, { opacity: 0.08 });
    ell(deepIn, -20, 18, 84, 56, "#d98aa8"); ell(deepIn, -30, 6, 60, 30, "#f2b4c8", { opacity: 0.6 });
    const stnHalo = circ(deepIn, 40, 112, 80, `url(#${id}p)`, { opacity: 0.3 });
    const stn = ell(deepIn, 40, 112, 50, 19, "#ff4d5e", { transform: "rotate(-18 40 112)" });
    ell(deepIn, 30, 106, 26, 7, "#ffb3ba", { transform: "rotate(-18 40 112)", opacity: 0.8 });
    ell(deepG, 10, 60, 210, 142, "none", { stroke: "#ffffff", "stroke-width": 7, opacity: 0.85 });
    const P = { stage: toG(320, -72), pfc: toG(330, -110), stn: toG(40, 112), lib: toG(-170, 112), deep: toG(10, 60), ear: [-70, 190], eye: [552, -72], front: toG(460, -60) };
    const api = { g, P, pt: (n) => P[n], head, brain: B, lib: shelfLib };
    api.set = (st = {}) => {
      const t = st.t ?? 0, al = clamp(st.alarm ?? 0);
      pfcGlow.setAttribute("opacity", f(clamp(st.pfc ?? 0) * (0.85 + 0.15 * Math.sin(t * 3))));
      stageG.setAttribute("opacity", f(clamp(st.stage ?? 0)));
      libG.setAttribute("opacity", f(clamp(st.lib ?? 0))); shelfLib.set({ t });
      deepG.setAttribute("opacity", f(clamp(st.deep ?? 0)));
      stnHalo.setAttribute("opacity", f(0.3 + 0.7 * al * (0.6 + 0.4 * Math.sin(t * 18))));
      stn.setAttribute("fill", al > 0.05 ? mix("#ff4d5e", "#ffe0e3", 0.5 * al * (0.5 + 0.5 * Math.sin(t * 18))) : "#ff4d5e");
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ a nerve cell with a face (the juggler, the guard)
  /* Feet on y = 0, cell body centred at (0, -118). o: { hat (a hard hat), colors }. set({ t, hands: [[x, y], [x, y]],
     look: [x, y], mood: "smile" | "worry" | "o" | "sleepy" | "grit", freeze 0..1, sweat 0..1, squash 0..1, blink 0..1 }) */
  MD.juggler = (parent, o = {}) => {
    const g = K.g(parent), C = Object.assign({ body: "#4fd1c5", shade: "#2ea597", hi: "#b0f5ec", dend: "#73dccf", axon: "#3cb9ad", myelin: "#ecfdfa" }, o.colors || {});
    const SY = -118, R = 46, Rn = K.rng(o.seed ?? 5);
    const axon = tube(g, `M -20 ${SY + 30} C -70 ${SY + 70} -120 ${SY + 10} -150 ${SY + 60}`, C.axon, 10);
    [[-58, SY + 52, 30], [-96, SY + 44, -10], [-130, SY + 40, 40]].forEach(([x, y, r]) => ell(g, x, y, 13, 8, C.myelin, { transform: `rotate(${r} ${x} ${y})` }));
    circ(g, -152, SY + 62, 9, C.axon);
    const legs = [-1, 1].map((s) => tube(g, "", C.shade, 13)), feet = [-1, 1].map((s) => ell(g, 0, 0, 19, 9, C.shade));
    const arms = [0, 1].map(() => tube(g, "", C.shade, 12)), hands = [0, 1].map(() => circ(g, 0, 0, 13, C.body));
    const body = K.g(g);
    const dends = [];
    (o.hat ? [-166, -14] : [-150, -118, -90, -62, -30]).forEach((a, i) => {
      const r0 = R * 0.9, r1 = R + 34 + Rn() * 18, ar = a * D2R;
      const x0 = Math.cos(ar) * r0, y0 = SY + Math.sin(ar) * r0, x1 = Math.cos(ar) * r1, y1 = SY + Math.sin(ar) * r1;
      tube(body, `M ${f(x0)} ${f(y0)} Q ${f(x1 * 0.9 + 6)} ${f((y0 + y1) / 2)} ${f(x1)} ${f(y1)}`, C.dend, 8);
      const fa = ar - 0.5, fb = ar + 0.5, rr = 22;
      tube(body, `M ${f(x1)} ${f(y1)} L ${f(x1 + Math.cos(fa) * rr)} ${f(y1 + Math.sin(fa) * rr)} M ${f(x1)} ${f(y1)} L ${f(x1 + Math.cos(fb) * rr)} ${f(y1 + Math.sin(fb) * rr)}`, C.dend, 5);
      circ(body, x1 + Math.cos(fa) * rr, y1 + Math.sin(fa) * rr, 4.5, C.hi); circ(body, x1 + Math.cos(fb) * rr, y1 + Math.sin(fb) * rr, 4.5, C.hi);
    });
    const blob = []; for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU, r = R * (1 + 0.1 * Math.cos(6 * a)); blob.push([Math.cos(a) * r, SY + Math.sin(a) * r]); }
    path(body, MD.smooth(blob, true, 1), C.body);
    ell(body, 0, SY + 18, R * 0.86, R * 0.55, C.shade, { opacity: 0.35 });
    ell(body, -16, SY - 22, 18, 10, C.hi, { opacity: 0.8 });
    const frost = path(body, MD.smooth(blob, true, 1), "#d8f0ff", { opacity: 0 });
    const eyes = [-1, 1].map((s) => ({ w: ell(body, s * 16, SY - 6, 11, 13, "#ffffff"), p: circ(body, s * 16, SY - 4, 6, "#1c1233"), s }));
    const lids = [-1, 1].map((s) => tube(body, "", "#2ea597", 4));
    const mouth = path(body, "", "none", { stroke: "#1c1233", "stroke-width": 4, "stroke-linecap": "round" });
    const mouthO = ell(body, 0, SY + 22, 7, 9, "#5a1e22", { opacity: 0 });
    [-1, 1].forEach((s) => ell(body, s * 28, SY + 12, 7, 4, "#ff9fb0", { opacity: 0.6 }));
    const sweat = path(body, `M ${R * 0.7} ${SY - R * 0.7} Q ${R * 0.85} ${SY - R * 0.4} ${R * 0.7} ${SY - R * 0.3} Q ${R * 0.55} ${SY - R * 0.4} ${R * 0.7} ${SY - R * 0.7} Z`, "#8fd8ff", { opacity: 0 });
    if (o.hat) {
      path(body, `M ${-R - 4} ${SY - R * 0.42} Q ${-R} ${SY - R * 1.45} 0 ${SY - R * 1.5} Q ${R} ${SY - R * 1.45} ${R + 4} ${SY - R * 0.42} Z`, "#ffd23a");
      rect(body, -R - 16, SY - R * 0.5, 2 * R + 32, 12, "#f0b400", 6); tube(body, `M 0 ${SY - R * 1.5} L 0 ${SY - R * 0.5}`, "#f0b400", 6);
    }
    const api = { g, SY, R };
    api.set = (st = {}) => {
      const t = st.t ?? 0, hs = st.hands || [[-60, -90], [60, -90]], lk = st.look || [0, 0], fz = clamp(st.freeze ?? 0), sq = st.squash ?? 0;
      const sx = 1 + 0.18 * sq, sy = 1 - 0.22 * sq, bob = 3 * Math.sin(t * 6) * (1 - fz);
      body.setAttribute("transform", `translate(0,${f(bob + (-SY) * (1 - sy))}) translate(0,${f(SY)}) scale(${f(sx)},${f(sy)}) translate(0,${f(-SY)})`);
      [-1, 1].forEach((s, i) => {
        legs[i].setAttribute("d", `M ${s * 16} ${f(SY + 38 + bob)} L ${s * 22} -10`);
        feet[i].setAttribute("cx", f(s * 26)); feet[i].setAttribute("cy", -6);
        const sh = [s * R * 0.86, SY + 8 + bob], hd = hs[i === 0 ? 0 : 1], mid = [(sh[0] + hd[0]) / 2 + s * 14, (sh[1] + hd[1]) / 2 + 14];
        arms[i].setAttribute("d", `M ${f(sh[0])} ${f(sh[1])} Q ${f(mid[0])} ${f(mid[1])} ${f(hd[0])} ${f(hd[1])}`);
        hands[i].setAttribute("cx", f(hd[0])); hands[i].setAttribute("cy", f(hd[1]));
      });
      const mood = st.mood || "smile", bl = clamp(st.blink ?? 0), open = mood === "sleepy" ? 0.35 : 1 - bl;
      eyes.forEach((e) => {
        e.w.setAttribute("ry", f(13 * Math.max(0.1, open))); e.w.setAttribute("cy", f(SY - 6 + 4 * (1 - open)));
        e.p.setAttribute("cx", f(e.s * 16 + 4 * lk[0])); e.p.setAttribute("cy", f(SY - 4 + 4 * lk[1] + 3 * (1 - open))); e.p.setAttribute("opacity", open > 0.2 ? 1 : 0);
      });
      lids.forEach((l, i) => { const s = i ? 1 : -1; l.setAttribute("d", mood === "sleepy" || bl > 0.6 ? `M ${s * 16 - 12} ${SY - 4} Q ${s * 16} ${SY + 2} ${s * 16 + 12} ${SY - 4}` : mood === "worry" ? `M ${s * 16 - 10} ${SY - 26 + (s > 0 ? -4 : 0)} L ${s * 16 + 10} ${SY - 26 + (s > 0 ? 0 : -4)}` : mood === "grit" ? `M ${s * 16 - 10} ${SY - 24 + (s > 0 ? 4 : -4)} L ${s * 16 + 10} ${SY - 24 + (s > 0 ? -4 : 4)}` : ""); });
      mouth.setAttribute("d", mood === "smile" ? `M -16 ${SY + 18} Q 0 ${SY + 31} 16 ${SY + 18}` : mood === "worry" ? `M -14 ${SY + 26} Q 0 ${SY + 16} 14 ${SY + 26}` : mood === "grit" ? `M -14 ${SY + 22} L 14 ${SY + 22}` : mood === "sleepy" ? `M -10 ${SY + 22} Q 0 ${SY + 26} 10 ${SY + 22}` : "");
      mouthO.setAttribute("opacity", mood === "o" ? 1 : 0);
      sweat.setAttribute("opacity", f(clamp(st.sweat ?? 0)));
      frost.setAttribute("opacity", f(0.55 * fz));
      g.setAttribute("opacity", f(clamp(st.a ?? 1)));
    };
    api.set();
    return api;
  };
  /* Ball k of n slots in a shower pattern: thrown high from the right hand, caught in the left, passed back low.
     [x, y] in the juggler's frame. o: { T (cycle s), n, xL, xR, yH (hand height), H (arc height) } */
  MD.juggle = (t, k, o = {}) => {
    const T = o.T ?? 1.7, n = o.n ?? 4, xL = o.xL ?? -78, xR = o.xR ?? 78, yH = o.yH ?? -96, H = o.H ?? 270;
    const u = frac(t / T + k / n);
    if (u < 0.78) { const v = u / 0.78; return [xR + (xL - xR) * v, yH - H * 4 * v * (1 - v)]; }
    const w = (u - 0.78) / 0.22;
    return [xL + (xR - xL) * w, yH + 16 * Math.sin(Math.PI * w)];
  };
  MD.juggleHands = (t, o = {}) => {
    const T = o.T ?? 1.7, n = o.n ?? 4, xL = o.xL ?? -78, xR = o.xR ?? 78, yH = o.yH ?? -96, ph = frac((t / T) * n) * TAU;
    return [[xL - 8 * Math.sin(ph + 1.3), yH + 14 * Math.cos(ph + 1.3)], [xR + 8 * Math.sin(ph), yH + 14 * Math.cos(ph)]];
  };

  // ------------------------------------------------------------------ a loop of nerve cells keeping a thought going
  /* n cells on a ring of radius r around (0, 0); each one's axon runs along the ring to the next. set({ t, pos (how
     many hops the spark has made, from a phase table), on 0..1, sleepy 0..1 }). The thought itself sits in the middle. */
  MD.neuronRing = (parent, o = {}) => {
    const g = K.g(parent), N = o.n ?? 6, RR = o.r ?? 330, C = { body: "#4fd1c5", shade: "#2ea597", hi: "#b0f5ec", axon: "#46c3b6", myelin: "#effdfb", dend: "#73dccf" };
    const id = nid("mdn"), defs = el("defs", {}, g);
    const sg = el("radialGradient", { id, cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    [[0, "#fffbe0", 1], [0.4, "#ffe27a", 0.7], [1, "#ffcf4a", 0]].forEach(([of, c, a]) => el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, sg));
    const polys = [], cells = [], Rn = K.rng(o.seed ?? 8);
    for (let k = 0; k < N; k++) {
      const a0 = (-90 + (k * 360) / N) * D2R, a1 = (-90 + ((k + 1) * 360) / N) * D2R, pts = [];
      for (let i = 0; i <= 24; i++) { const u = i / 24, a = a0 + (a1 - a0) * (0.12 + 0.76 * u), r = RR + 34 * Math.sin(u * Math.PI) + 8 * Math.sin(u * 9 + k); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
      const P = DZ.poly(pts); polys.push(P);
      tube(g, P.d, C.axon, 13);
      [0.22, 0.42, 0.62].forEach((u) => { const q = P.at(u), q2 = P.at(u + 0.02), ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]) / D2R; ell(g, q[0], q[1], 24, 11, C.myelin, { transform: `rotate(${f(ang)} ${f(q[0])} ${f(q[1])})` }); });
      const end = P.at(1); circ(g, end[0], end[1], 13, C.axon); circ(g, end[0], end[1], 7, C.hi);
    }
    for (let k = 0; k < N; k++) {
      const a = (-90 + (k * 360) / N) * D2R, x = Math.cos(a) * RR, y = Math.sin(a) * RR, cg = K.g(g);
      for (let b = -1; b <= 1; b++) {
        const da = a + b * 0.42, x1 = Math.cos(da) * (RR + 150 + Rn() * 40), y1 = Math.sin(da) * (RR + 150 + Rn() * 40);
        tube(cg, `M ${f(x)} ${f(y)} Q ${f((x + x1) / 2 + Math.cos(da + 1.5) * 20)} ${f((y + y1) / 2 + Math.sin(da + 1.5) * 20)} ${f(x1)} ${f(y1)}`, C.dend, 9);
        [-0.5, 0.5].forEach((fo) => { const x2 = x1 + Math.cos(da + fo) * 46, y2 = y1 + Math.sin(da + fo) * 46; tube(cg, `M ${f(x1)} ${f(y1)} L ${f(x2)} ${f(y2)}`, C.dend, 6); circ(cg, x2, y2, 6, C.hi); });
      }
      const glow = circ(cg, x, y, 120, `url(#${id})`, { opacity: 0 });
      const blob = []; for (let i = 0; i < 12; i++) { const b = (i / 12) * TAU, r = 48 * (1 + 0.1 * Math.cos(6 * b + k)); blob.push([x + Math.cos(b) * r, y + Math.sin(b) * r]); }
      const body = path(cg, MD.smooth(blob, true, 1), C.body);
      ell(cg, x - 14, y - 18, 16, 9, C.hi, { opacity: 0.8 });
      const eyes = [-1, 1].map((s) => ({ w: ell(cg, x + s * 15, y - 4, 9, 11, "#ffffff"), p: circ(cg, x + s * 15, y - 2, 5, "#1c1233"), s }));
      const mouth = tube(cg, "", "#1c1233", 3.5);
      cells.push({ cg, glow, body, eyes, mouth, x, y });
    }
    const trail = [0, 1, 2, 3].map((k) => circ(g, 0, 0, 14 - k * 2.5, "#fff3b0", { opacity: 0 }));
    const sparkHalo = circ(g, 0, 0, 52, `url(#${id})`, { opacity: 0 }), spark = circ(g, 0, 0, 13, "#ffffff", { opacity: 0 });
    const api = { g, N, RR };
    api.set = (st = {}) => {
      const t = st.t ?? 0, pos = st.pos ?? 0, on = clamp(st.on ?? 1), sl = clamp(st.sleepy ?? 0);
      const k = ((Math.floor(pos) % N) + N) % N, u = frac(pos), q = polys[k].at(u);
      spark.setAttribute("cx", f(q[0])); spark.setAttribute("cy", f(q[1])); spark.setAttribute("opacity", f(on));
      sparkHalo.setAttribute("cx", f(q[0])); sparkHalo.setAttribute("cy", f(q[1])); sparkHalo.setAttribute("opacity", f(on * 0.9));
      trail.forEach((tr, i) => { const qq = polys[k].at(Math.max(0, u - 0.05 * (i + 1))); tr.setAttribute("cx", f(qq[0])); tr.setAttribute("cy", f(qq[1])); tr.setAttribute("opacity", f(on * (0.55 - i * 0.12) * (u > 0.05 * (i + 1) ? 1 : 0))); });
      cells.forEach((c, i) => {
        const arrive = i === (k + 1) % N ? clamp((u - 0.82) / 0.18) : i === k ? clamp(1 - u / 0.3) : 0;
        c.glow.setAttribute("opacity", f(on * arrive));
        c.body.setAttribute("fill", mix(C.body, "#2b6f6a", 0.55 * sl));
        const open = 1 - 0.7 * sl;
        c.eyes.forEach((e) => { e.w.setAttribute("ry", f(11 * open)); e.p.setAttribute("opacity", open > 0.4 ? 1 : 0); e.p.setAttribute("cy", f(c.y - 2 + 3 * sl)); });
        c.mouth.setAttribute("d", sl > 0.5 ? `M ${f(c.x - 8)} ${f(c.y + 18)} L ${f(c.x + 8)} ${f(c.y + 18)}` : `M ${f(c.x - 10)} ${f(c.y + 15)} Q ${f(c.x)} ${f(c.y + 24 + 4 * arrive)} ${f(c.x + 10)} ${f(c.y + 15)}`);
      });
      return u;
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ long-term memories in jars on a shelf
  /* centred on (0, 0); o: { w, h, icons }. set({ t }) */
  MD.shelf = (parent, o = {}) => {
    const g = K.g(parent), w = o.w ?? 600, h = o.h ?? 420, icons = o.icons || ["cake", "bike", "beach", "star", "skate", "keys"];
    const id = nid("mdj"), defs = el("defs", {}, g);
    const jg = el("radialGradient", { id, cx: 0.5, cy: 0.5, r: 0.5 }, defs);
    [[0, "#fff1b8", 0.9], [1, "#ffd36b", 0]].forEach(([of, c, a]) => el("stop", { offset: of, "stop-color": c, "stop-opacity": a }, jg));
    rect(g, -w / 2, -h / 2, w, h, "#7a4626", 18); rect(g, -w / 2 + 16, -h / 2 + 16, w - 32, h - 32, "#5a3220", 10);
    const rows = 2, cols = Math.ceil(icons.length / rows), rh = (h - 32) / rows, cw = (w - 32) / cols, glows = [];
    for (let r = 0; r < rows; r++) {
      const y1 = -h / 2 + 16 + (r + 1) * rh;
      rect(g, -w / 2 + 10, y1 - 12, w - 20, 16, "#a8683c", 4);
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c; if (i >= icons.length) break;
        const x = -w / 2 + 16 + (c + 0.5) * cw, jh = rh * 0.7, jw = cw * 0.62, y = y1 - 12 - jh / 2;
        glows.push(circ(g, x, y, jw * 0.9, `url(#${id})`, { opacity: 0.5 }));
        rect(g, x - jw / 2, y - jh / 2, jw, jh, "#cfefff", jw * 0.22, { opacity: 0.45 });
        MD.icon(K.g(g, { transform: `translate(${f(x)},${f(y + 4)})` }), icons[i], jw * 0.78);
        rect(g, x - jw / 2, y - jh / 2, jw, jh, "none", jw * 0.22, { stroke: "#ffffff", "stroke-width": 4, opacity: 0.7 });
        rect(g, x - jw * 0.42, y - jh / 2 - 14, jw * 0.84, 18, "#ffc94a", 5);
        rect(g, x - jw * 0.36, y - jh * 0.36, 8, jh * 0.6, "#ffffff", 4, { opacity: 0.5 });
      }
    }
    const api = { g };
    api.set = (st = {}) => { const t = st.t ?? 0; glows.forEach((gl, i) => gl.setAttribute("opacity", f(0.45 + 0.1 * Math.sin(t * 1.3 + i)))); };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ the stop system as a control room
  /* A lens-shaped room (the subthalamic nucleus is lens-shaped) centred on (0, 0), o.w x o.h. A guard in a hard hat
     stands at the big red button. set({ t, press 0..1, alarm 0..1, look }) */
  MD.stopRoom = (parent, o = {}) => {
    const g = K.g(parent), id = nid("mdr"), w = o.w ?? 760, h = o.h ?? 470, defs = el("defs", {}, g);
    const lensD = `M ${-w / 2} 0 Q 0 ${-h * 1.02} ${w / 2} 0 Q 0 ${h * 1.02} ${-w / 2} 0 Z`;
    const cp = el("clipPath", { id }, defs); path(cp, lensD, "#000");
    const inG = K.g(g, { "clip-path": `url(#${id})` });
    rect(inG, -w / 2, -h / 2, w, h, "#41132f");
    for (let x = -w / 2 + 30; x < w / 2; x += 120) rect(inG, x, -h / 2, 100, h * 0.64, "#4d1838", 8);
    tube(inG, `M ${-w / 2} ${-h * 0.18} L ${w / 2} ${-h * 0.18}`, "#7a3a5a", 16); tube(inG, `M ${-w / 2} ${-h * 0.1} L ${w / 2} ${-h * 0.1}`, "#6a2c4c", 10);
    [-230, 210].forEach((x, i) => { circ(inG, x, -h * 0.02, 34, "#2a0b1f"); circ(inG, x, -h * 0.02, 28, "#f6ecda"); tube(inG, `M ${x} ${-h * 0.02} L ${x + (i ? 18 : -14)} ${-h * 0.02 - 16}`, "#e5484d", 5); });
    rect(inG, -w / 2, h * 0.2, w, h * 0.4, "#2a0b22");
    for (let x = -w / 2; x < w / 2; x += 44) path(inG, `M ${x} ${h * 0.2} L ${x + 22} ${h * 0.2} L ${x + 2} ${h * 0.26} L ${x - 20} ${h * 0.26} Z`, "#ffd23a", { opacity: 0.85 });
    const lights = [];
    for (let k = 0; k < 5; k++) lights.push(circ(inG, -60 + k * 34, -h * 0.3 + 6, 8, ["#5fbf4a", "#ffd447", "#4fa3ff", "#5fbf4a", "#ff8a3d"][k]));
    rect(inG, -110, -h * 0.36, 210, 46, "#2a0b1f", 10);
    const flash = rect(inG, -w / 2, -h / 2, w, h, "#ff2a3a", 0, { opacity: 0 });
    // the beacon on the ceiling
    const beams = K.g(inG, { opacity: 0 });
    path(beams, `M 0 ${-h * 0.4} L -360 ${h * 0.4} L -200 ${h * 0.4} Z`, "#ff6a74", { opacity: 0.35 }); path(beams, `M 0 ${-h * 0.4} L 360 ${h * 0.4} L 200 ${h * 0.4} Z`, "#ff6a74", { opacity: 0.35 });
    path(inG, `M -34 ${-h * 0.4} Q 0 ${-h * 0.52} 34 ${-h * 0.4} Z`, "#ff3b4d"); rect(inG, -40, -h * 0.4, 80, 10, "#7a3a5a", 3);
    // the button
    const BX = 110, BY = h * 0.2;
    rect(inG, BX - 46, BY - 118, 92, 118, "#9aa3ad", 8); rect(inG, BX - 40, BY - 112, 80, 106, "#c3cad2", 6);
    const stopT = el("text", { x: BX, y: BY - 50, "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 30, fill: "#e5484d" }, inG); stopT.textContent = "STOP";
    const cap = K.g(inG);
    ell(cap, BX, BY - 126, 70, 22, "#a8141f"); path(cap, `M ${BX - 70} ${BY - 126} Q ${BX - 66} ${BY - 176} ${BX} ${BY - 180} Q ${BX + 66} ${BY - 176} ${BX + 70} ${BY - 126} Z`, "#ff3b4d");
    ell(cap, BX - 24, BY - 160, 22, 9, "#ffb3ba", { opacity: 0.8 });
    const guard = MD.juggler(K.g(inG, { transform: `translate(-60,${f(BY)}) scale(1.05)` }), { hat: true, colors: { body: "#5ad7cb" } });
    const rim = path(g, lensD, "none", { stroke: "#ffffff", "stroke-width": 10, opacity: 0.9 });
    const api = { g, button: [BX, BY - 150] };
    api.set = (st = {}) => {
      const t = st.t ?? 0, pr = clamp(st.press ?? 0), al = clamp(st.alarm ?? 0);
      cap.setAttribute("transform", `translate(0,${f(18 * pr)}) scale(1,${f(1 - 0.12 * pr)})`);
      const hy = -96 - 70 * (1 - pr) + (BY - 150 - BY) * pr * 0.0;
      guard.set({ t, hands: [[-62, -92], [lerp(70, (BX + 60) / 1.05, clamp(pr * 1.2)), lerp(-120, (-150 + 18) / 1.05 - 10, pr)]], mood: pr > 0.5 ? "grit" : st.mood || "smile", look: st.look || [0.6, -0.2], squash: 0.25 * pr });
      flash.setAttribute("opacity", f(al * 0.22 * (0.5 + 0.5 * Math.sin(t * 14))));
      beams.setAttribute("opacity", f(al)); beams.setAttribute("transform", `translate(0,${f(-h * 0.4)}) rotate(${f(t * 260)}) translate(0,${f(h * 0.4)})`);
      lights.forEach((l, i) => l.setAttribute("opacity", f(al > 0 ? (Math.sin(t * 20 + i * 1.7) > 0 ? 1 : 0.3) : 0.8)));
      rim.setAttribute("stroke", al > 0.05 ? mix("#ffffff", "#ff6a74", al * (0.5 + 0.5 * Math.sin(t * 14))) : "#ffffff");
      return hy;
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ a lion's head (front view)
  /* centred on (0, 0), about 340 across. set({ grin 0..1, eyes 0..1 }) */
  MD.lion = (parent, o = {}) => {
    const g = K.g(parent), C = { mane: "#b85a24", maneHi: "#e0823a", face: "#e8ad5e", shade: "#c98a42", muzzle: "#f7dfb2", nose: "#5a2a22", eye: "#d8ec5a" };
    for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU, r = 120; ell(g, Math.cos(a) * r, Math.sin(a) * r * 1.02 + 6, 62, 40, k % 2 ? C.mane : C.maneHi, { transform: `rotate(${f(a / D2R)} ${f(Math.cos(a) * r)} ${f(Math.sin(a) * r * 1.02 + 6)})` }); }
    circ(g, 0, 6, 128, C.mane);
    [-1, 1].forEach((s) => { circ(g, s * 70, -78, 28, C.face); circ(g, s * 70, -78, 14, C.shade); });
    ell(g, 0, 6, 98, 104, C.face); ell(g, 0, 40, 84, 60, C.shade, { opacity: 0.25 });
    const eyes = [-1, 1].map((s) => { const eg = K.g(g); path(eg, `M ${s * 22} -22 Q ${s * 40} -44 ${s * 62} -24 Q ${s * 40} -10 ${s * 22} -22 Z`, C.eye); ell(eg, s * 42, -26, 4, 11, "#1c1233"); circ(eg, s * 46, -31, 3, "#ffffff"); tube(eg, `M ${s * 18} -38 Q ${s * 40} -58 ${s * 66} -40`, "#7a3a1a", 6); return eg; });
    ell(g, -24, 44, 32, 26, C.muzzle); ell(g, 24, 44, 32, 26, C.muzzle);
    path(g, "M -18 18 L 18 18 L 0 38 Z", C.nose);
    const mouth = path(g, "", "#5a1e22");
    const teeth = K.g(g); [-16, 16].forEach((x) => path(teeth, `M ${x - 7} 60 L ${x + 7} 60 L ${x} 78 Z`, "#ffffff"));
    [[-1, 40], [-1, 50], [1, 40], [1, 50]].forEach(([s, y]) => circ(g, s * 34, y, 3, "#7a3a1a"));
    const api = { g };
    api.set = (st = {}) => {
      const gr = clamp(st.grin ?? 0), ey = clamp(st.eyes ?? 1);
      mouth.setAttribute("d", `M -40 56 Q 0 ${f(60 + 40 * gr)} 40 56 Q 0 ${f(66 + 8 * gr)} -40 56 Z`);
      teeth.setAttribute("opacity", f(gr));
      eyes.forEach((e) => e.setAttribute("transform", `translate(0,-26) scale(1,${f(Math.max(0.1, ey))}) translate(0,26)`));
    };
    api.set();
    return api;
  };

  // ------------------------------------------------------------------ blending two poses (a walk settling into a stand)
  /* KH.walkPose and DZ.pose return the same shape ({ pelvis, shoulder, neck, head, legs: [{ hip, knee, ankle, foot }],
     arms: [{ shoulder, elbow, wrist }], ... }); this blends every number in it. Good for short blends (~0.3 s). */
  MD.lerpPose = (a, b, u) => {
    if (typeof a === "number" && typeof b === "number") return a + (b - a) * u;
    if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => MD.lerpPose(v, b[i], u));
    if (a && b && typeof a === "object") { const o = {}; for (const k in a) o[k] = k in b ? MD.lerpPose(a[k], b[k], u) : a[k]; return o; }
    return u < 0.5 ? a : b;
  };

  // ------------------------------------------------------------------ camera helper
  /* Applies a camera state { px, py, s }. The near layer's depth factor would flip its scale below s ~0.26, so it fades
     out between s 0.55 and 0.35. With `blur` (MD.blurFor) and `prev` (the state 1/60 s earlier) the layers get a blur
     along the motion of about a third of a frame's travel, like a film camera's shutter. */
  MD.camApply = (S, c, prev, blur) => {
    S.cam.px = c.px; S.cam.py = c.py; S.cam.s = c.s; S.cam.apply();
    S.near.setAttribute("opacity", f(clamp((c.s - 0.35) / 0.2)));
    if (blur) {
      const dx = prev ? (c.px - prev.px) * c.s : 0, dy = prev ? (c.py - prev.py) * c.s : 0;
      // only real whips blur (more than ~8 px of travel per frame); gentle moves stay sharp
      const bx = Math.max(0, Math.abs(dx) - 14) * 0.25, by = Math.max(0, Math.abs(dy) - 14) * 0.25;
      blur.set(bx, by, c.s);
    }
  };

  // ------------------------------------------------------------------ looks for KH.human
  MD.YOU = Object.assign({}, KH.LOOK, HE.YOU);
  MD.FRIEND = Object.assign({}, KH.LOOK, {
    skin: "#8d5a3b", skinShade: "#6f4329", skinHi: "#a8714f", hair: "#1a1210", hairHi: "#3a2a24",
    shirt: "#e5484d", shirtShade: "#b8333a", shirtHi: "#ff7a72", pants: "#3b3f4a", pantsShade: "#2a2d35", pantsHi: "#555a66",
    shoe: "#ffffff", shoeShade: "#d9dde3", sole: "#4fa3ff", hairStyle: "short",
  });
  MD.CAVE = Object.assign({}, KH.LOOK, {
    skin: "#c98a62", skinShade: "#a96a48", skinHi: "#dba37c", hair: "#2a1a14", hairHi: "#4a3024", hairStyle: "long",
    shirt: "#b8864e", shirtShade: "#8f6236", shirtHi: "#d6a56a", pants: "#8f6236", pantsShade: "#6f4a28", pantsHi: "#a8763f",
    shoe: "#a96a48", shoeShade: "#8a5434", sole: "#7a4a2e", shorts: true,
  });
})();
