# Review: What If the World Had No Oceans?

## Carried over from earlier reviews

- Voice: the channel's explainer voice from the start (Fish 1d866ca2, s2.1-pro-free, pace 0.85), not the Flat 6
  horror voice.
- People: the channel's character rig (`RO.person`, the "you" and "friend" looks), not simplified figures.
- Sound: Openverse recordings only (CC0 or CC BY), never synthesised, never Claude's default audio, no track already
  in the music ledger.
- The visual bar: subjects fill the frame, three depth layers, visible light, texture, motion everywhere; the measured
  gate is mean flat area at most 52 %, no second over 65 % flat, median motion at least 1.0.
- Local-VM adaptation: `fish_clips.py` uses the registered custom.fish-audio connection's surrogate instead of
  `FISH_AUDIO_API_KEY` from the environment (the key is not in the environment on this VM). The raw key is never
  read or printed.
- This film's top instruction from the user: background AND foreground must be VERY DETAILED in every shot. The
  gate numbers alone are not enough; every shot was checked at full size for dense layered backgrounds and
  detailed foregrounds.

## Script

- 71% / 97%: NOAA Ocean Service (ocean covers more than 70% of the surface, about 97% of Earth's water).
- About half the oxygen from ocean plankton: NOAA Ocean Service (roughly half of oxygen production comes from
  the ocean). The film says the ocean "makes" about half, matching NOAA's production figure; it does not claim
  the air would halve overnight (marine life consumes about the same inside the ocean; most breathable oxygen
  comes from the atmosphere's long-accumulated store).
- 90% of excess heat: NOAA Climate.gov (more than 90% of the excess heat trapped by human-caused warming has
  been absorbed by the oceans).
- Most rain from sea evaporation: ocean is the source of 86% of global evaporation (NASA GPM).
- Sea floor bigger than all continents: exposed sea floor about 361M km2 vs all land about 149M km2.
- Line 11 of the approved script, "Like and subscribe", is spoken by the locked end-card clip, not recorded by
  Fish, matching the earlier films. `film.json` holds lines 1-10.

## Pass 1: snapshots of each scene before rendering

Lint: 0 errors, 0 warnings. Check: 0 errors, 2 warnings. The film_silent warning is expected until sound
exists. The line_unread warning ("THE OCEAN IS" pill on screen 1.16 s, under the 2.00 s a closing line needs)
was fixed by removing the second myth pill; the plankton flare now carries the punchline. SCRIPT.md updated.

| Scene | Problem | Fix |
|---|---|---|
| hook | Fine. Title lights word by word; dense sky (sun, rays, clouds, birds), sea with foam lines, wet/dry sand, shells, starfish, footprints, grass framing, character big and clear. | None. |
| cover | Fine. Live Earth with real coastlines and clouds, drain to a sand-brown desert planet reads clearly by t=8, pills readable. Bottom third is empty starfield. | Added a small cratered moon at (870,1700). |
| rain | Fine, but the rain gauge was cropped at the bottom-right at the end of the camera push. | Gauge moved to (850,1780), camera push cut to 1.02-1.12. |
| oxygen | Fine, but the seafloor and seaweed were dark on dark. | Seafloor colours lightened, seaweed to #1a7a5e / #1e5a7a. |
| heat | Fine, but the thermometer bulb was cut at the right edge at the end of the push. | Thermo moved to x 830, camera push cut to 1.02-1.17. |
| desert | Whale skeleton cropped at the bottom by the camera push; anchor and coral mostly below the frame; mid-sky empty haze. | Skeleton moved to (540,1680) s 0.9, coral/anchor/fish skeleton/footprints raised, camera push cut to 1.0-1.08, added 3 drifting birds. |
| myth | Canopy top half was one flat dark green; big tree read as a small lollipop tree. | Added 16 leaf-cluster circles in 4 greens plus 4 hanging vines; tree enlarged to s 2.0 at (870,1520). |
| cities | "FISH MARKET" sign lost its F off the left edge; dry fountain mostly below the frame; small boat cropped at the bottom; crane hidden behind a tower. | Sign moved to (260,1580), fountain to (860,1760), boat to (240,1760), crane redrawn above the rooftops at x 700, camera push cut to 1.02-1.12. |
| dryearth | Fine. Dry planet fills the frame, warm wash ramping. Bottom third empty starfield. | Added a small cratered moon at (870,1700). |
| share | Paper plane ended on the friend's shoulder; parasol oversized and cropped at the right edge. | Plane end moved to (700,1300) and fades out over 0.6 s after landing; parasol reduced to 0.85. |

## Pass 2: re-snap of fixed scenes (2026-12-17)
- All pass-1 fixes verified at full size: desert skeleton fully in frame
  with skull, ribs, coral, anchor and fish skeleton; heat thermometer bulb
  intact; rain gauge fully visible; cities sign reads "FISH MARKET CLOSED",
  fountain and small boat visible, crane redrawn as a thin-mast tower crane
  with a hook line; myth canopy textured with leaf clusters and vines;
  share plane lands clear of the friend and fades with its trail, friend
  waves at the end; cover/dryearth moon fills the lower third; oxygen
  seaweed visible.
- Pass 2 also caught: the first crane redraw read as a thick brown cross,
  redrawn thinner with a hook; the share trail hung in the air after the
  plane landed, now fades with the plane.

## Sound (2026-12-17)
- Fetch: 15 Openverse recordings, 0 rejected. Two picks were replaced after measurement: the first
  "Glass Ding" (Breviceps) was clipped at full scale in all 3 events, replaced by "Glass ding" by
  Counter-gamer (3 clean events, peak -5.8 dBFS); the first whoosh (qubodup, 0.3 s) was too short for the
  paper-plane flight, replaced by the 5.8 s "Processed swish, swoosh, whoosh" by MadMaxSFX (event 0.61-3.63 s).
  A hum-analysis crash on the 0.49 s whoosh (Welch bins too coarse for a +-1 Hz mask) was fixed in
  analyse_rec.py by widening the mask to half a bin width.
- Music: "Ocean Dream" by Windpearl, CC BY 3.0, main bed whole film from source 170.0 s (best 75 s window
  170-245 s, -15.0 LUFS); "Dark Space" by ＣＡＩＭＯ１, CC BY 3.0, tension bed over the dry middle
  heat+desert+myth+cities (film 28.93-63.84 s) from source 355.0 s (best 75 s window 355-430 s, -11.6 LUFS,
  level-matched -3.4 dB). Dip -6 dB on "desert" (11.69 s). 13 CC0 SFX, 41 labelled cues: 7 title-word pops,
  8 pill pops, thermometer flips, drain whoosh + cymbal swell, distant thunder on "wild", vapour whoosh,
  lungs whoosh, plankton-flare glass chord, paper-plane whoosh, heart pop. Beds: waves, birds, rumble,
  underwater, wind, seagulls, crickets.
- Mix: SUM -14.0 LUFS; music 8.4 dB under voice while speaking; SFX 11.1 dB under; scene_levels all pass
  (minimum margin 7.4 dB, needed 6.0). First mix had music 9.5 dB under, fixed by raising MUSIC_LUFS
  -23.0 to -21.9.
- Note: Dark Space's 355-430 s window holds 76 clipped samples out of 3.6M in the source; played -3.4 dB
  down and ducked under the voice, not audible in the mix measurement.

## Render
- v1 (renders/oceans-v1.mp4, 57.5 MB, 77.9 s): verify_render RESULT PASS; frame_stats mean flat 45.0%,
  0 seconds over 70% flat, median motion 0.91, below the 1.0 gate. The film looked dense at full size but
  the quiet seconds were too still: the Earth rotated only 2 deg/s, the oxygen sunbeams were static
  (KO.rays has no update), marine snow was never animated, and clouds/birds/motes ran at base speed.
- Motion pass v2: Earth rotation 2 to 5 deg/s (cover) and 1.5 to 4 deg/s (dryearth), cloudDrift up,
  push 1.0-1.2 to 1.0-1.26 (cover) and 1.0-1.24 to 1.0-1.3 (dryearth); oxygen sunbeams pulse, marine snow
  bobs, plankton/motes time-warped 1.8x, bubbles 1.6x, seaweed sway 3 deg to 6 deg; clouds 40 to 75 px/s and
  birds 120-200 to 240-280 px/s in desert/myth/cities/heat/rain, motes 1.8x, rays/shimmer/shafts update
  speed up; myth canopy sways as one group (+-14 px). No framing change: the pass-2 fixes (thermometer,
  gauge, skeleton, sign) were left untouched.
- v2 (renders/oceans-v2.mp4, 60.4 MB, 77.9 s): verify_render RESULT PASS; frame_stats mean flat 45.6%,
  0 seconds over 70% flat, median motion 1.10. Contact sheet re-checked at full size: framing intact in
  every scene, Earth visibly rotated, clouds drifted, rain clouds thinned as designed.

## Open checks
- I can't listen to audio; the sound needs a listen on headphones and a phone speaker.
