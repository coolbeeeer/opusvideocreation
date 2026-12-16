# Scenes and kits

More detail in the repo: `docs/02-hyperframes-contract.md` (the render contract), `docs/04-drawing-kit.md` (the base
kits) and `docs/09-pitfalls.md`.

## How a film is put together

- `build.py` writes `index.html`: one host per scene (`data-composition-src="compositions/<id>.html"`, with its start
  and duration on the voice timeline), the full-length captions layer, and one `<audio>` per stem (`vo.wav`, `sfx.wav`,
  `music.wav`). It loads every kit in the root `<head>` before any scene runs.
- A film is a pure function of time. The renderer seeks frames out of order across parallel workers and screenshots
  each one. Anything not driven by the seek breaks it: `Math.random()`, `Date.now()`, timers, CSS animations.

## The scene pattern every Wondenza film uses

Build the art once, then compute every moving value from the scene time `t` in one `frame(t)`, called from the
timeline's `onUpdate`. This is seek-safe by construction.

```html
<template id="night-template">
  <!-- Line 7 "And the night side would sink into a winter with no end."
       What the picture shows, beat by beat, with the trigger words. -->
  <div data-composition-id="night" data-width="1080" data-height="1920" data-duration="4.175">
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <script>
      (function () {
        const K = window.KIT, RG = window.RIG, RO = window.ROGUE, KO = window.OCEAN, SN = window.SUN, f = K.f;
        const ID = "night", R = document.querySelector('[data-composition-id="night"]');
        const T0 = K.scene(ID).start, DUR = K.scene(ID).dur;
        const at = (w, n = 1) => K.t(w, n, T0) - T0;       // scene time of the n-th "w" spoken in this scene
        const tl = gsap.timeline({ paused: true });
        const tSink = at("sink"), tWinter = at("winter");
        const S = RO.stage(R, "nt", { bg: ["#040820", "#0b1640", "#1a2a62"], seed: 29 });
        // layers: S.far, S.mid, S.act, S.near (parallax), S.ui (HTML text), S.defs; camera: S.cam + S.apply()
        const pW = RG.pill(S.ui, { kind: "ice", x: 504, y: 520, size: 60, text: "ENDLESS WINTER" });
        const lev = RO.keys([[0, 0.42], [tSink, 0.3], [tWinter, 0.12], [DUR, 0.06]]);   // eased keyed values
        const frame = (t) => {
          const [u] = lev(t);
          // ... set every number first, then call each object's update() ...
          pW.set(RG.pillK(t, tWinter - 0.06, DUR + 1));
          Object.assign(S.cam, { s: 1.02 + 0.06 * RO.sm(t / DUR), px: 560, py: 980 + 16 * RO.sm(t / DUR) });
          S.apply();
        };
        frame(0);
        tl.eventCallback("onUpdate", () => frame(tl.time()));
        tl.set({}, {}, DUR);
        window.__timelines = window.__timelines || {};
        window.__timelines[ID] = tl;
      })();
    </script>
  </div>
</template>
```

- Write the scene id as a plain string in `querySelector`. A template literal there crashes the bundler
  (`template_literal_selector`).
- `build.py` rewrites `data-duration`; never edit it by hand.
- Query inside `R`, scope any CSS with `[data-composition-id="<id>"]`, and prefix SVG ids (`RO.id(p)` makes unique
  ones): `url(#id)` references are global across scenes.
- Use the same GSAP URL in every scene.
- Draw backgrounds far larger than the frame so camera moves and shakes never show an edge.

## Seek safety

- Key values in tables (`RO.keys`) and compute them from `t`, instead of chaining tweens on one property. Overlapping
  tweens take their start values from whichever frame renders first.
- Inside `frame(t)`, set every number before calling the `update()` that reads it. A value set afterwards is one
  frame late, and a fresh seek shows the starting value.
- Compute launch points from the state at the launch time, not from a live value.
- Randomness only from `K.rng(seed)`. Wrap negative remainders into 0..1 (JavaScript's `%` keeps the sign, which gave
  negative radii).
- Don't set your own transform on an element a kit transforms every frame; the kit overwrites it (the rogue film's
  crowd vanished). Use the kit's placement API (`RO.mini().place()`).
- Things that ride on the world (Zs over a sleeping head) are placed through the camera each frame
  (`RO.toScreen`), not on the screen layer.
- If you do use GSAP tweens: later `fromTo` tweens need `immediateRender: false`; `svgOrigin: "0 0"` on anything that
  rotates or scales; GSAP replaces an SVG `transform` attribute, so put static transforms on an inner group; a
  computed `repeat` must never be -1; animate opacity in the same tween as a `scaleX` entrance.

## Kits (in `assets/`, loaded in this order by `build.py`)

| File | Global (alias in scenes) | What it gives you |
|---|---|---|
| `kit.js` | `KIT` (`K`) | SVG helpers (`K.el`, `K.g`, `K.f`, `K.smooth`, `K.blob`), `K.rng`, word timing (`K.t`, `K.scene`) |
| `kit-plus.js` | `KITPLUS` (`KP`) | `KP.rig` parallax camera, eyes and blinks, `KP.softDot`, `KP.vignette`, `KP.grain`, `KP.zoomChain` (dives through scales) |
| `kit-rig.js` | `RIG` (`RG`; called `KO` inside the file) | The character rig (`RG.person`, `RG.LOOKS`, hands, IK arms, `RG.profile`, talking, blinking, breathing), `RG.pill`, `RG.pillK`, `RG.flipPill`, `RG.title`, eases and keyed values |
| `kit-ocean.js` | `OCEAN` (`KO`) | `KO.scene`, `KO.glow` light sources, marine snow, sunbeams, a deep-sea cast with eyes |
| `kit-human.js` | `HUMAN` (`KH`) | An articulated walker with a planted-foot walk cycle (`KH.walker`, `KH.phaseTable`) |
| `kit-space.js` | `SPACE` (`KS`) | `KS.stage` (nebula, stars sized to the camera's reach, dust), `KS.blackHole`, `KS.galaxy`, `KS.sun`, `KS.ship`, `KS.telescope`, `KS.clock` |
| `kit-rogue.js` | `ROGUE` (`RO`) | `RO.stage` (stage, glows, parallax layers, camera, optional space), `RO.person`, `RO.sun`, `RO.planet`, `RO.orbit`, `RO.house`, `RO.pine`, `RO.snowbank`, `RO.snowfall`, `RO.thermo`, `RO.strata`, `RO.cutaway`, `RO.seafloor`, `RO.plant`, `RO.sheep`, arrows, bubbles, `RO.mini` (small crowd people), `RO.keys`, `RO.sm` |
| `kit-asteroid.js` | `ASTEROID` (`AS`) | Asteroid outlines and rubble, habitats and domes, Manhattan for scale, spacesuits, a phone, a paper plane, ships |
| `earth-land.js`, `kit-sun.js` | `EARTH_LAND`, `SUN` (`SN`) | `SN.earth` (the real Earth), `SN.globe` (stylised planets), `SN.twilight` (a sunset town panorama), `SN.lowSun`, `SN.hills`, `SN.meadow`, `SN.frame`, `SN.rays`, `SN.motes`, `SN.cloud`, `SN.bird`, `SN.boat`, `SN.house`, `SN.shadow`, `SN.aurora`, `SN.cracks`, `SN.heat`, `SN.bed`, `SN.flower`, `SN.parasol`, `SN.sundial` |

- Each kit's header comment and the comment above each function list its options. Read them before using a part.
- `SN.earth(parent, { r, p, seed })` returns an object whose `set({ lon, lat, roll, light, lit, t, cloudDrift, night,
  ... })` redraws it; `toScreen` places things on the globe.
- New art for one film goes in `assets/kit-<prefix>.js`, loaded last. Move anything reusable into it rather than into
  a scene file.

## Checker findings

| Finding | What to do |
|---|---|
| A console error (a missing helper, a typo) | Fix it first: the scene stops at its first frame. The Sun film's plants scene froze on `RO.back` (it is `RG.back`). |
| `outside_safe_zone` | Move the text inside the box (`references/visual-style.md`). |
| `line_unread` | Hold text longer: 0.5 s plus 0.3 s per word, and at least 2 s for a closing line. |
| `text_below_floor` | Text under 28 px. Make it bigger, or mark purely decorative text `data-layout-ignore`. |
| `content_overlap` | A moving label passes over a fixed one: hide the fixed one meanwhile. |
| `gsap_tween_tail` | An earlier tween ends after a later one on the same property; the later-ending one wins. |
| `rotation_pivot_drift`, `off_pivot_rotation` | Fine for hinges and things that spin while flying: put them in a group with `data-layout-allow-orbit` and a comment. |
| `container_overflow` | Expected for off-frame entrances and circular insets (`data-layout-allow-overflow`). |

Opt-outs (`data-layout-allow-orbit`, `-allow-overflow`, `-allow-safe-zone`, `-allow-overlap`, `data-layout-ignore`)
always get a comment saying why.

## Scene checklist

- [ ] The comment at the top names the line and describes the beats with their trigger words.
- [ ] Every speech-dependent time comes from `at("word", n)`; no hard-coded seconds.
- [ ] Everything moving is computed in `frame(t)`; the camera drifts and pushes in on the key word.
- [ ] Three depth layers, the subject filling the frame, visible light, texture, motion in every part of the frame.
- [ ] The first and last frames aren't empty.
- [ ] Characters use the rig, act, and have heads at least 90 px tall; no face is covered.
- [ ] Every pill comes in on its word, holds at least 2 s, and gets a sound cue.
