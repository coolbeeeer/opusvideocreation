# The look

Sources in the repo: `style/STYLE.md` (measured from a Kurzgesagt episode), `docs/03-style-system.md`,
`docs/11-style-upgrade.md`, `docs/12-vertical-shorts.md` and `docs/14-visual-quality-bar.md`. This page is the working
summary. A different look (the dark quantum-immortality film, for example) needs style frames approved by the user
before any scene is built.

## Flat-vector rules

1. One temperature family per scene, in flat fills or soft two-stop gradients. Night, space and underground scenes
   sit on plum, maroon, indigo or deep teal; day scenes on mint, sand and orange; dusk on violet, pink and orange.
2. Shadows are deeper, more saturated versions of the same hue, never grey or black.
3. One saturated warm accent marks the focus. In dark scenes, saturated pixels stay under about 7 % of the frame.
4. Glow only on things that give light: the Sun, fire, lamps, screens, the title. A glow is a near-white core, a
   saturated ring and a wide soft halo, with a flat lighter pool on the ground. Lit objects get a flat rim of colour on
   the side facing the light; they don't glow.
5. Two or three tones per object: a base, a darker shade shape on one side, a small lighter highlight. No outlines,
   except stickers on dark ground and the rims of coastlines.
6. Depth comes from layers: far layers fade toward the background colour and lose contrast; near layers are darker,
   more saturated and cropped by the frame edge; overlap does the rest.
7. The camera is never still.
8. Text is Nunito 900 (a heavy rounded sans), in white or cream, in short phrases.

## The quality bar

The user rejected the first "What If the Sun Never Set?" render for small subjects floating in empty frames, blob
continents, flat skies and grounds, and stiff characters. Every film clears this bar.

- **Fill the frame.** A planet, globe or hero object spans at least 70 % of the frame width, or the frame crops it on
  purpose. No shot leaves the top or bottom third empty: put the light source, a horizon, foreground or a cropped
  planet there.
- **Three depth layers in every shot:** far (hazy, near the background colour), mid (the subject) and near (dark
  shapes cropped by the frame edge: grass, leaves, rocks, a window frame), moving at different speeds with the
  parallax camera. `SN.frame` draws the near layer.
- **Real things look real.** Earth is drawn from real coastlines with `SN.earth` (Natural Earth 1:50m, orthographic):
  shallow-water rims, ice caps, deserts and forests, swirled clouds, an atmosphere rim, city lights on the night side.
  Never blob continents.
- **Visible light.** Show the light source when it matters, with rays or a halo (`SN.rays`), a lit rim on the side
  facing it, and long shadows when it is low (`SN.shadow`).
- **Texture without noise:** small repeated marks on every big area: grass tufts, ripples on sand and water, pebbles,
  stars of three sizes, planks, cloud puffs (`SN.meadow`, `RO.dots`).
- **Motion everywhere:** drifting clouds and dust motes (`SN.motes`), twinkling stars, swaying grass, birds
  (`SN.bird`), heat shimmer, snow, waves. Keep what an event leaves behind on screen.
- **The measured gate** on every render, from `tools/frame_stats.py`: mean flat area at most 52 %, no second over 65 %
  flat, median motion at least 1.0. For scale, the rejected Sun v2 measured 58.1 % flat and 0.47 motion, and the
  accepted v3 measured 42.5 % and 1.06.
- Before rendering, look at a full-size snapshot of every scene and compare it with the best earlier film (the covers
  and finals in `/projects/sandbox/deliverables/sun-never-set-short/`, `asteroid-home-short/`,
  `rogue-planet-short/`). Fix anything emptier or flatter.

## Shots and camera

- One subject at a time, big. Use the height of the frame: falls, dives, beams and light from above.
- Start on motion; there is no title card before line 1.
- One visible change per shot: add things, flip a colour, fill or empty a bar, change a diagram's state.
- The camera drifts slowly (about 5 px/s) and pushes in on the key word. Every bigger move has a reason from the
  story ("the camera falls because gravity pulls"). Ease moves; no whip and overshoot.
- Go in and come back out, so viewers keep their bearings.
- Keep something in frame on both sides of every cut. Match cuts need matching orientation and scale. The next scene
  starts where the camera left the last one.
- The ending restages or inverts the opening image.

## Characters

- `RO.person(parent, p, o)` (in `kit-rogue.js`) is the channel's rig (`RIG.person` in `kit-rig.js`) with everyday
  poses. `o = { look, x, y (feet on the ground), s, legs }`. Each frame, `api.pose(t, q)` takes `q.look` [lx, ly],
  `turn`, `tilt`, `worry`, `brow`, `smile`, `open`, `awe`, `wave`, `cold`, `shiver`, `puffs`, `hands` / `hp` (arms),
  `feet`, and `rig` for any other rig field.
- Looks (`RIG.LOOKS`): `you` (the teal hoodie), `friend`, `magnet`, `teacher`, `geo`, `azakov`. Reuse them; don't
  design new faces.
- A person is the same in every view. A side or three-quarter view is the front head turned, never a separate
  drawing: copy `KO.profile` from `projects/fridge-short/assets/kit-rig.js` (branch `fridge-short`, commit 35dcb35).
  Render a turnaround sheet (front, three-quarter, side at one scale) into `review/` before a new view goes in a scene.
- Heads are at least 90 px tall. Characters look at what matters, react on the beat and gesture. Nobody stands still
  for a whole shot.
- Props are held the way people hold them: a phone being read shows its back to the camera, the hand grips its lower
  half, and the screen lights the face.
- Nothing covers a face: not notes, hands, bursts or pills.
- Gestures must read at phone size. A thumbs-up read as a pointing finger; a wave reads.
- Check every face at full size before rendering: eyes, nose and mouth must agree on one head angle.

## Text on screen

### Safe areas (1080x1920)

| Platform | Text must stay inside |
|---|---|
| YouTube Shorts | x 48-888, y 288-1248 |
| Instagram Reels | x 65-1015, y 269-1248 |
| TikTok | x 120-960 for y 240-840, then x 120-780 for y 840-1260 |

- The Shorts box is off-centre: centre titles and pills near x 504, not 540, and measure wide text.
- Keep faces and the main event out of the caption band (about y 1150-1250). The bottom quarter holds scenery only.
- The checker only tests text, so it can't see a subject hidden behind the Shorts buttons on the right. Keep
  important pictures inside the Shorts box too (left of x 888).
- Type is at least 28 px. Labels pinned to a moving point need their screen position clamped inside the box.

### Title

`RG.title(S.ui, lines, { cx: 504 })` lays out the title in words that light up as they are spoken and settle into
their end colours: `lines = [{ y, size, items: [[text, wordKey, endColour], ...] }]`, updated each frame with
`title.update(t, times, fade)`. The Sun film used 94 px from y 440 in the film and 116 px for the cover. The title is
on screen from frame 0 and fades on the pause after line 1.

### Pills (labels)

- `const p = RG.pill(S.ui, { kind, x, y, size, text })`, then in `frame(t)`: `p.set(RG.pillK(t, tIn, tOut))`.
  `RG.flipPill(ui, o, [[t, html], ...])` flips its text when a value changes (12:00 to MIDNIGHT).
- Colours keep one meaning for the whole film: `yellow` numbers, `teal` mechanisms, `cream` dates and names; the rogue
  kit adds `orange`, `blue`, `red` and `ice`.
- Pills go in the upper band, centred near x 504, with their top edge below y 300 (the pop-in overshoot adds a few
  pixels). One idea per pill, never over a face.
- A pill comes in on the first word of its idea and stays at least 2 s (at minimum 0.5 s plus 0.3 s per word). Pills
  leave before a wipe closes.

### Captions

`build.py` cuts the measured words into chunks of 1-5 words, at most 640 px wide in 56 px Nunito 900, never ending
on a weak word ("the", "to") and keeping pairs together ("carbon dioxide"). Add the new film's word pairs to `PAIRS`
in `build.py`. `compositions/captions.html` centres the chunks at x 456, y 1185 and turns the spoken word cyan
(`#7ff6ff`). `captions.srt` is written for upload.

## Palettes the films used

| Mood | Stage background (top to bottom) | Where |
|---|---|---|
| Dusk, twilight | `#1f1b58` `#4e2c7e` `#b84a80` `#ff9a6a`, or `#1c1f5e` `#4a3388` `#c8608a` `#ffae6e` | Sun film hook, ring, share |
| Hot day | `#ffb347` `#ffd27a` `#fff1c8` | Sun film bake |
| Day sky | `#5fb0ff` `#9fd3ff` `#e6f4ff` | Sun film plants |
| Night | `#040820` `#0b1640` `#1a2a62` | Sun film night |
| Warm room | `#c98f5e` `#c08455` `#b47a4c` | Sun film bedroom from above |
| Space | `RO.stage(R, p, { space: true, nebulaA: 0.5, stars: 1.2 })` | Sun film orbit, Proxima |
| Underground, deep sea | `style/STYLE.md` tables | earlier films |
