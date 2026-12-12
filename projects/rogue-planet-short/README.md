# Could We Survive on a Rogue Planet With No Sun?

Wondenza explainer Short in the channel's Kurzgesagt-style look: 1080x1920, 30 fps, 77.7 s of film plus the end card
(78.6 s in total). Started from `templates/wondenza-template`; the finishing and stem tools come from
`projects/flat6-part1`, the build and captions from `projects/cringe-short`.

Script, shot table and sources: `SCRIPT.md`. Both review passes and the measurements: `REVIEW.md`.
Delivered to `/projects/sandbox/deliverables/rogue-planet-short/` (final MP4, video-only MP4, voice / sfx / music
stems, sound credits, cover, captions).

## Files

| File | What it is |
|---|---|
| `film.json` | Voice settings (the channel's explainer voice: Fish 1d866ca2, s2.1-pro-free, pace 0.85), the 17 lines, 14 scenes, sources. |
| `compositions/*.html` | One scene per file; every event keyed to a word time. `captions.html` is the burned-in captions. |
| `assets/kit-rogue.js` | This film's kit (`window.ROGUE`): stage and parallax camera, planets with night-side shading, the Sun, snowbanks, town, plant, sheep, `RO.person` (the channel's character rig, `RIG.person`, with an everyday pose: cold, waving, awe), sea ice, sea floor, black smokers, tube worms, molecules, the Earth cut-away, strata, heat arrows, H2, microbes. |
| `assets/kit*.js` | The shared kits (base shapes, rig and pills, ocean glows and creatures, space, cells). |
| `fish_clips.py`, `vo.py`, `align.py`, `build.py` | Voice clips, voice layout, word timing, the build (index.html, timing, captions.srt). |
| `audio/sfx_cues.py` | Sound design: 21 CC0 recordings plus synthesis, every cue on a word or scene time; writes `sfx_cues.log` and `sfx_levels.txt`. |
| `audio/music.py` | The original score, synthesised in code; writes `music_cues.log`. |
| `audio/mix.py` | Voice, effects and music to -14 LUFS with ducking and a shared ceiling. |
| `audio/rec/` | `CREDITS.md` and `SEGMENTS.md` for the 36 recordings (the WAVs are not committed; `python tools/fetch_sfx.py` downloads them again). |
| `finish.py`, `export_stems.py` | The Wondenza end card; separate stems and the picture-only video for the final cut. |
| `cover/` | `cover-scene.html` and `make_cover.py` (renders `renders/rogue-cover.jpg` with the film's kits). |
| `snap.py`, `dev.sh` | Snapshot scenes at chosen times for review. |

## Rebuild

After `. /projects/sandbox/env.sh` (and `python tools/fetch_sfx.py` if `audio/rec/` has no WAVs):

1. `python fish_clips.py`, `python vo.py --clips clips`, `python align.py`, `python build.py`
2. `cd audio && python sfx_cues.py && python music.py && python mix.py && cd ..`, then `python build.py`
3. `npx --yes hyperframes@0.9.56 lint`, `... check`, `... check --samples=150 --no-craft --no-contrast`
4. `npx --yes hyperframes@0.9.56 render --fps 30 --quality delivery --workers auto -o renders/rogue-v2.mp4`
5. `python ../../tools/verify_render.py renders/rogue-v2.mp4 --stems assets --fps 30 --duration 77.7 --sheet renders/rogue-contact.jpg --every 3.5`
   and `python ../../tools/frame_stats.py renders/rogue-v2.mp4`
6. `WONDENZA_AUDIO=<path to tools/wondenza-audio> python finish.py renders/rogue-v2.mp4 renders/rogue-final.mp4`
7. `python export_stems.py renders/rogue-final.json <out dir>/stems` and `python cover/make_cover.py`
