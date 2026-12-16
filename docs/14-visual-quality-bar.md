# 14 · Visual rule: the quality bar (every Wondenza film, from 2026-12-15)

The user rejected the first "What If the Sun Never Set?" render as too weak: small subjects floating in empty frames,
blob continents, flat skies and grounds, stiff characters. Every film must clear this bar before it is delivered.
`docs/11-style-upgrade.md` explains the style; this is the minimum.

## Composition

- **The subject fills the frame.** A planet, globe or hero object spans at least 70% of the frame width, or is cropped
  by the frame edge on purpose. No shot may leave the top or bottom third empty: put a second element there (the light
  source, a horizon, foreground, a cropped planet).
- **Captions never cover the subject's key detail.** Captions sit at y 1185: keep faces, labels and the main event
  above or below that band.
- **Three depth layers in every shot:** far (hazy, close to the background colour), mid (the subject) and near
  (darker, more saturated shapes cropped by the frame edge: leaves, grass, rocks, a window frame). Use the parallax
  camera so they move at different speeds.

## Detail

- **Real things look real.** Earth is drawn from real coastlines (Natural Earth land, orthographic projection) with
  shallow-water rims, ice caps, deserts and forests, swirled clouds, an atmosphere rim and city lights on the night
  side. Never blob continents.
- **Light is visible.** Show the light source in the frame when it matters, with rays or a halo, a lit rim on the side
  facing it and long shadows when it is low. Glow only on things that give light.
- **Texture without noise:** small repeated marks on every big area (grass tufts, ripples on sand and water, pebbles,
  stars of three sizes, planks, cloud puffs).
- **Characters** are big enough to read on a phone (head at least 90 px tall) and act: they look at what matters, react
  on the beat and gesture. Never stand a character still for a whole shot.

## Motion

- Something moves in every part of every shot: drifting clouds and dust motes, twinkling stars, swaying grass, birds,
  heat shimmer, snow, waves. The camera always drifts and pushes in on the key word.

## Measured gate (after every render: `python tools/frame_stats.py <render>.mp4`)

- Mean flat area at most 52%, no second over 65% flat, median motion at least 1.0.
- Before rendering, look at a full-size snapshot of every scene (not only thumbnails) and compare it with the best
  earlier film (asteroid-home-short, rogue-planet-short, sun-never-set-short v3); fix anything that looks emptier or
  flatter.
- Write what was checked and changed in REVIEW.md.

## Building blocks

`projects/sun-never-set-short/assets/` (branch `sun-never-set-short`):

- `earth-land.js`: Natural Earth 1:50m land outlines (public domain), as `window.EARTH_LAND`.
- `kit-sun.js`: `SN.earth` (orthographic real Earth with biomes, ice, clouds, city lights, terminator, glint;
  `toScreen` places things on it), `SN.rays`, `SN.motes`, `SN.frame` (near-layer grass, leaves and rocks),
  `SN.meadow`, `SN.twilight`.

For reference, the Sun Short went from mean flat 58.1% and median motion 0.47 (v2, rejected) to 42.5% and 1.06 (v3).
