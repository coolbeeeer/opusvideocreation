# Review: What If the World Had No Oceans? — v2 rebuild

## Carried over from earlier reviews

- Voice: the channel's explainer voice from the start (Fish 1d866ca2, s2.1-pro-free, pace 0.85), not the Flat 6
  horror voice. v2 reuses v1's recorded narration and word times (film 77.9 s, last word ends 75.62 s).
- People: the channel's character rig (`RO.person`, the "you" and "friend" looks), not simplified figures.
- Sound: Openverse recordings only (CC0 or CC BY), never synthesised, never Claude's default audio, no track already
  in the music ledger. v2 uses FRESH tracks: v1's "Ocean Dream" by Windpearl and "Dark Space" by CAIMO1 are banned.
- The visual bar: subjects fill the frame, three depth layers, visible light, texture, motion everywhere; the measured
  gate is mean flat area at most 52 %, no second over 65 % flat, median motion at least 1.0.
- This film's top instruction from the user: background AND foreground must be VERY DETAILED in every shot. The
  gate numbers alone are not enough; every shot was checked at full size for dense layered backgrounds and
  detailed foregrounds.

## v2 revision: the user's notes

- "everything looks reused from earlier video, all the background and scene, it looks very bad, it should be
  good detailed."
- What changed: every visual rebuilt from scratch. New kit `assets/kit-oceans2.js` (currents, vapour, cracks,
  plankton field, magnified diatom, lungs, thermometer, whale skeleton, anchor, coral, dunes, rain gauge,
  beached boats, fish market, tide pools, driftwood, kapok tree, ferns, shells, peel disc, stream ribbons).
  Ten new compositions with the promised fresh shot list: hook is Earth from space with swirling currents
  (not the beach); the 71 percent shot peels the oceans off the globe; rain is an ocean surface with
  evaporation streams, thinning clouds over a dry valley and a cracked riverbed; oxygen goes underwater with
  glowing plankton, a magnified plankton and a lungs diagram; heat is a scorched desert with a huge low sun,
  heat waves and a climbing thermometer; the seabed desert gets the whale skeleton, coral rubble and rusted
  anchor with dunes to the horizon; the city shot is an empty harbour with boats on sand and the closed fish
  market, its "FISH MARKET" sign centred on the building face, well clear of the left frame edge (the v1
  framing fault, fixed by construction: the sign board spans x 340-740 in a 1080-wide frame).
- What did NOT change: the script (same 10 lines, same words, same timing), the voice stem, the captions.

## Pass 1: snapshots of each scene before rendering

25 beats snapped, no console errors. Full-size review of hook, cover, rain, oxygen, heat, desert, myth, cities, share.

| Scene | First look | Fix applied (all verified in v2b re-snap) |
|---|---|---|
| hook | Globe + currents + title strong; moon hidden behind globe | Moon moved to (140,745) r 55, visible top-left |
| cover | Peel disc slid in as a second planet overlapping the globe; dry texture coarse | Peel now revealed by a left-to-right wipe clip (no slide); texture finer (44 patches, 18 cracks, 60 speckles); bright edge rides the wipe front |
| rain | Vapour read as giant white worms; mid-ground a flat empty green band; cracks tangled | Vapour thinned (n 8, shorter, opacity 0.32); bushes/rocks/grass tufts added y 1260-1420; cracks n 14; shells moved clear of feet; character s 0.4 |
| oxygen | Lungs half-hidden behind right seaweed; surface ellipses read as grey ceiling | Lungs moved to (760,1480) s 0.95; right frame h 280; surface is a single wavy band, lower opacity |
| heat | Thermometer dominated; cracks read as pavement tiles; empty orange sky; thin tree | Thermometer h 440 w 76 at (850,1030); cracks replaced with organic cracks2; tree thickened with root mound; 2 pale clouds + 3 birds; character s 0.4 |
| desert | Top 55% empty beige sky; whale read as white fence | Horizon raised (hills 1020, dunes 1100/1240/1400, whale 1520); distant mesas added; 5 birds; whale spine re-arched (deep arch, skull joined at head end, tail vertebrae rising); cracks n 12 |
| myth | Character small; diatom slightly small | Character s 0.4; diatom r 200 |
| cities | Sign readable but market small; trawler/rowboat/buoy cropped; towers floated; crane mast ended mid-air | Market s 0.95 at y 1480; boats/ropes/buoy raised fully in frame; all tower bottoms 1440; crane mast extended to 1440; 2 clouds |
| share | Plane tiny, landed at friend's shoulder; lantern read as fried egg; sea glint a grey oval | Plane ~1.8x, lands at friend's feet (700,1680); lantern enlarged with ribs + handle; glint opacity 0.2; characters moved clear of tide pools (380/700) |
| dryearth | Fine as is | None |

Pass 1 verdict: all ten scenes pass at full size after fixes. The whale skeleton now reads as a skeleton (arched spine, ribs, joined skull, tail vertebrae), the peel reads as oceans being stripped off the globe, and the FISH MARKET sign is big, centred and fully readable with margin.

## Pass 2: sky fixes after a fresh full-size review (before render)

A fresh look at every scene found the same fault in three land scenes: the top half of the frame was flat empty sky, the exact thing the user rejected v1 for. Fixed, all verified in a v2c re-snap:

| Scene | Problem | Fix |
|---|---|---|
| desert | Top 55% flat beige sky, pale sun only | 3 warm haze clouds drifting, sun rays (SN.rays, 0.5), high dust motes y 300-950 |
| rain | Sky flat pale blue once the clouds thin out | Sun disc + halo at top right that brightens as clouds thin, 4 thin cirrus wisps that persist, a third bird |
| cities | Top half flat grey-beige dusty sky | 2 more clouds (4 total), faint sun rays, sky dust motes y 250-900 |

Re-snap verdict: desert sky now has clouds, rays, birds and dust; rain sky has a sun, cirrus and birds; cities sky has 4 clouds, rays and motes. The dusty-sky look is kept, but no sky is empty any more.

## Checks

- `hyperframes lint`: 0 errors, 0 warnings.
- `hyperframes check` (full, with craft and contrast): 0 errors, 0 warnings; 12/12 text checks pass WCAG AA.
  Two findings fixed on the way: the cover's two pills crossfaded in the same zone (p71 now fades out fully
  before p97 fades in) and the cities pill "GONE IN ONE GENERATION" held only 1.87 s (now leads the word by
  0.5 s, holding about 2.3 s). Audio mounted 3 of 3 after the sound pass.

## Render v2

- `renders/oceans-v1.mp4` (53.0 MB): verify_render RESULT PASS; frame_stats mean flat 46.1%, 0 s >70% flat,
  median motion 0.85, FAIL on motion. Weakest scenes: rain 0.44, cities 0.40, share 0.72, desert 0.82,
  myth 0.82. Fix: stronger camera push-ins and faster ambient drifts in the five weak scenes; the first
  attempt over-zoomed cities/desert/share and cropped edge props (rowboat, whale skull, lantern), so the
  zooms were pulled back and the zoom centres lowered (cities 0.14/py+60, desert 0.11+0.03/py+40 with the
  whale at s 0.88, share 0.12/py+40); rain 0.20 and myth 0.16+0.06 kept. Re-snapped at late times, all three
  fixed frames verified full size.
- `renders/oceans-v2.mp4` (55.7 MB): verify_render RESULT PASS; frame_stats mean flat 45.3%, 0 s >70% flat,
  median motion 1.01, PASS (thin: cities 0.49 and rain 0.76 still the weakest). Contact sheet reviewed:
  all cuts clean, render matches the snapshots, captions in sync.
- `finish.py` on oceans-v2.mp4: `renders/oceans-final-v2.mp4`, 79.12 s, -13.92 LUFS, true peak -1.83 dBFS,
  no correction; last word 75.62 s; end card crossfades in at 76.12-77.62 s, "Like and subscribe" at 77.82 s.
  Last-seconds frames checked: card fades in over the cove, then the full card (eye, Wondenza, Like and
  Subscribe). ffmpeg ebur128 confirms -13.9 LUFS integrated, LRA 2.2 LU.
- Stems exported to `~/workspace/deliverables/no-oceans-v2/stems/` (voice/sfx/music + SOUND-CREDITS.md);
  video-only mp4 alongside. Cover `renders/oceans-cover-v2.jpg` checked full size.
- NOTE: while this render was being finished, another agent was editing the same compositions with more
  aggressive motion values (cities cam 0.20/clouds 70, rain cam 0.32/vapour x3, share cam 0.22, desert cam
  0.20+0.03, myth cam 0.24/plankton x3) and rendering `renders/oceans-v2-v2.mp4`. The on-disk compositions
  no longer match the renders/oceans-v2.mp4 measured here. If that render lands, it needs its own
  verify/frame_stats/finish pass before it can replace this deliverable.

## Sound (v2)

Fresh Openverse audio only, built after the audio subagent was blocked from executing and handed over verified picks
plus a plan; the audio phase was then run here from `references/audio.md`.

- Music: "Plathe (Beatless Ambient Mix)" by POA, CC BY 3.0 (Jamendo 596719, id 2aaad52a), main bed, best 75 s window
  source 2.0-79.9 s, no speech, stereo; "Z Asmut - flashbacks" by Z Asmut, CC BY 3.0 (Jamendo 1192228,
  id e97cf314), tension bed over the dry middle 28.93-63.84 s, source 54.0 s, no speech. Neither was used in any
  earlier Wondenza film; v1's "Ocean Dream" / "Dark Space" not reused. Ledger updated in `docs/13-openverse-audio.md`.
- SFX: 13 fresh CC0 Freesound recordings (waves, underwater, wind, birds, crickets, seagulls, rumble, mouth pops,
  card flips, whoosh, wine-glass tinkles, cymbal swell, distant thunder); all cut points from `audio/rec/SEGMENTS.md`.
  42 labelled cues; every pill and title word has a sound; a pill pop was added for "GONE IN ONE GENERATION"
  (v1 had only the boom). Nothing after the last word (75.62 s).
- Mix (`audio/mix.log`): sum -14.0 LUFS, peak -1.8 dBFS; music 8.5 dB under the voice while speaking
  (MUSIC_LUFS -20.7 after the first mix at -21.9 put it 9.6 dB under); SFX 11.1 dB under. Scene levels:
  all 10 scenes pass, minimum margin 6.1 dB (desert).
- Credits: `audio/SOUND-CREDITS.md`; description block in `CREDITS-DESCRIPTION.txt` (project root).

## Open checks

- I can't listen to audio; the sound needs a listen on headphones and a phone speaker.
