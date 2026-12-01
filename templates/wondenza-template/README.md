# Wondenza film template — the Opus way

A clean starter project for a vertical Kurzgesagt-style Short / Reel, copied from
`opusvideocreation/projects/black-hole-short` (the most complete of the three films) with the
black-hole content stripped out. One scene, two lines, placeholder audio. Copy this folder to
start a new film; never build inside this template.

## The method, in short

1. **Script** — write the narration in `film.json` (one line per beat, a pause after each) and the
   shot table in `SCRIPT.md`. The script rule: every film includes (1) a funny myth about the topic
   that is famous on the internet, and (2) a creative way to get viewers to share it.
   The shot table carries, for every shot: framing (wide / full / medium / close / insert), angle,
   camera move (push, pull, pan, track, crane, zoom), duration, and WHY it is shot that way
   (lemo-opuscar DIRECTOR.md §4 — the guides, not the plugin). Write the treatment first: three
   candidate structures, then the one chosen and why; logline and arc (setup → turn → ending);
   the benchmark and what to learn from it versus what not to take (DIRECTOR.md §2). A shot with
   no WHY does not get built.
   The treatment also states, before building: for a system film, the whole map first — open on
   the complete diagram (or room, or journey) for ~5 s, then zoom into piece one (Kurzgesagt
   study 2026-11-30, video 18 builds the whole immune-system map in 0:00–0:05); the colour rule
   in one sentence ("X is colour, Y is silhouette"); the one branded transition, reused for every
   chapter change; the UI/device metaphor for the diagram (a remote, a card, a battery — something
   the viewer already knows how to read); the ending planned as a restaging or inversion of the
   opening image, never a spoken recap; and numbers get the biggest type when the number is the
   point. **Title (study 2026-11-30): the opening title should BE the first spoken sentence where
   the script allows, and it leaves by fade on the pause after sentence 1 (~3.5–4 s), not by hard
   cut; the title stays pinned while the subject cycles underneath it. Hold the opening shot to
   the first natural beat (~3 s) — one continuous shot, not a cut at ~1 s.** Script rule, added
   2026-11-30 (optional, not a third requirement): at most one meme or borrowed line per film,
   placed where it lands hardest.
2. **Voice** — record one clip per line with the locked Fish voice, one steady pace (0.85), then
   `python vo.py --clips your_clips/` (one file per line, `01.wav`, `02.wav`, ...). Clips are never
   sped up; the picture follows the voice, never the other way round.
3. **Word times** — `python align.py` listens to the voice and measures when every word is spoken.
4. **Scenes** — one HTML file per scene in `compositions/`, copied from `compositions/hook.html`.
   Every event is keyed to a WORD time (`at("word")`), never to a fixed clock. `frame()` redraws
   everything from the timeline time, so every frame is a pure function of `t` (seek-safe).
5. **Build** — `python build.py` lays the scenes and captions onto the word times and writes
   `index.html`, `assets/timing.json` and `captions.srt`.
6. **Sound** — rewrite `audio/sfx_cues.py` and `audio/music.py` for the new scenes (same pattern:
   every cue lands on a word or a scene start), then `cd audio && python sfx_cues.py &&
   python music.py && python mix.py && cd ..` (mixes to -14 LUFS, music ducked under the voice),
   then `python build.py` again to mount the mixed stems.
7. **Check and render** — `npx hyperframes@0.9.56 check` (expect 0 errors, 0 warnings),
   `./dev.sh <times> <name>` for snapshot sheets, then
   `npx hyperframes@0.9.56 render --fps 30 --quality delivery -o renders/<film>.mp4`.
8. **Verify** — `python ../../tools/verify_render.py renders/<film>.mp4 --stems assets --fps 30`
   and `python ../../tools/frame_stats.py renders/<film>.mp4` (from the opusvideocreation repo).
9. **Review** — two passes in `REVIEW.md`: snapshots of each scene before rendering, then frames
   taken from the rendered film. Then the Video Council (5/5) and the user's eye.
10. **Finish** — add the Wondenza end card + watermark with the end-card tool
    (`~/workspace/opusvideocreation/tools/wondenza-audio/endcard.py`, `assemble()`), which adds the
    locked end-card pattern (0.5 s stillness, 1.5 s crossfade, "Like and subscribe" 0.2 s after the
    card is visible) and the 25% eye watermark through the film only. Never regenerate the
    like/subscribe clip; reuse `~/workspace/kaleida-brand/fever-attach/like_subscribe.wav`.

## What is in this folder

| File | What it is |
|---|---|
| `film.json` | Script lines + scenes. Replace the title, lines and scenes per film. |
| `compositions/hook.html` | The one example scene. Copy it per scene; keep `captions.html`. |
| `compositions/captions.html` | Burned-in captions layer (keep as is). |
| `assets/kit*.js` | The drawing kits (copied from `opusvideocreation/lib/` by `dev.sh`). |
| `vo.py`, `align.py`, `build.py` | Voice layout, word timing, skeleton build. Generic; do not edit per film. |
| `audio/cues.py`, `audio/mix.py`, `audio/sound_effects.py` | Shared timing helpers, the mix, the synth library. Generic. |
| `audio/sfx_cues.py`, `audio/music.py` | Per-film cue sheet and score. Rewrite per film. |
| `dev.sh` | Copies the kits, rebuilds, snapshots film times into `review/<name>.jpg`. |
| `SCRIPT.md` | Script, shot table, accuracy notes with sources. Rewrite per film. |
| `REVIEW.md` | Both review passes. Fill in per film. |
| `hyperframes.json`, `package.json` | HyperFrames config and npm scripts. Keep. |

## The kits

| Kit | What it draws |
|---|---|
| `kit.js` | Base shapes (blob, capsule, smooth curves), the fixed palette, the camera (`K.camera`, `K.camTo`, `K.shake`), callouts/tags, word timing (`K.t`). |
| `kit-plus.js` | Parallax camera rig (`KP.rig`, depth layers), cartoon eyes (`KP.eyes`, blink, look), rim light, zoom chain (powers-of-ten dive), vignette, grain. |
| `kit-human.js` | The articulated human rig: joints, two-bone IK knees, a procedural walk cycle with planted feet (`KH.walkPose`, `KH.phaseTable`), faces (`setFace`). |
| `kit-ocean.js` | The standard stage (`KO.scene`: gradient, parallax layers, camera, UI layer), glows, sea creatures. |
| `kit-space.js` | Space stage, stars, nebula, the black hole (disk, lensed arcs, shadow), clock, ship, telescope, noodle. |
| `kit-cell.js` | Cells, membranes, organelles (mitochondria film). |

A new film mostly means a new kit for its subject (ants, caterpillar, ...). The rest is reused.
Write the kit once, then the scenes use it.

## Rules that make the films good

- The voice is the clock. Every picture event, label and sound lands on a word time.
  The picture follows the voice — never a music grid (lemo-opuscar DIRECTOR.md §7 says the music
  grid comes first; that rule conflicts with this one and is NOT adopted here).
- One subject, one goal, one turn (lemo-opuscar DIRECTOR.md §3): the character wants something,
  something changes, it ends differently from how it began. Hook in the first 3 seconds, no slow
  logo reveal; the ending echoes the opening.
- The camera is a real camera: parallax layers (far moves less), keys eased smoothly, push-ins and
  pull-backs on specific words, labels pinned to points in the world.
- **Change the picture inside a fixed frame (study 2026-11-30).** Kurzgesagt's Shorts use typically
  2 true camera moves (static + slow push-in; zero zoom, crane, parallax or focus pull in 12/12)
  and put the energy into in-shot change: one visible change per shot — add things, flip colour,
  fill/empty a bar, change the diagram's state. **Every camera move gets a one-sentence reason from
  the subject** ("the camera falls because gravity pulls", "the camera pulls back because she is
  alone"); a move with no reason is cut.
- **Pill badges (study 2026-11-30): one idea per pill, top of frame, never over a face.** Replace
  free-floating text labels with pills; a leader line when the thing named is small. Label/pill
  colours are fixed to meanings for the whole film and never vary.
- **Shorts style target, measured 2026-11-30 (12 Kurzgesagt Shorts):** flatness ~0.89, edge density
  ~0.031, saturation ~0.75, luma ~0.43, camera moving ~0.54, camera speed ~0.47 px/frame at 10 fps
  (~4.7 px/s), ~28 events/min, ~10 cuts/min, shot median ~5.3 s. The STYLE.md numbers stay the
  long-form target. Note: a render tuned to ~1.1 px/frame camera speed at 10 fps moves roughly
  twice as fast as this corpus — the real drift is slow.
- The human is a real rig, not a drawing moved around: IK knees, feet planted while walking, faces
  that change on the words.
- Sound and picture slow together: one rate curve drives the picture, the clock and the music's
  tape-stop (see the black hole's friend scene).
- Nothing is hand drawn and no samples are used: pictures are code, sound is synthesised.
- Review before render, then review the render. A council pass is not a guarantee; the user's eye
  is final.

## Source films (read these before building)

- `~/workspace/opusvideocreation/projects/black-hole-short/` — the most complete film; the friend
  scene is the best example of picture and sound slowing together.
- `~/workspace/opusvideocreation/projects/ocean-glow-short/` — the ocean film; the best example of
  a creature kit and a descent.
- `~/workspace/opusvideocreation/projects/mitochondria-short/` — the walker; `NOTES.md` explains
  the human rig and the walk cycle in full.

## Uploading

- Shorts: upload the finished MP4 as is and add `captions.srt` as a subtitle track.
- Reels: upload the MP4 and choose a cover frame.
- The captions are burned in; turn off the app's auto-captions if it adds a second set.
- Title in the opening frame (big bold text baked in from frame 0, Kurzgesagt Shorts style),
  25% eye watermark top-right through the film only, end card on.
