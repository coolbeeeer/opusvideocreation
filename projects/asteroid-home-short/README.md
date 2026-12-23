# Could We Live Inside a Hollowed-Out Asteroid?

Wondenza explainer Short in the channel's Kurzgesagt-style look: 1080x1920, 30 fps, 66.0 s of film plus the end card
(67.1 s). Script, shot list and sources: `SCRIPT.md`. What was checked and fixed: `REVIEW.md`.

## Files

| File | What it is |
|---|---|
| `film.json` | Voice settings (the channel's explainer voice: Fish 1d866ca2, s2.1-pro-free, pace 0.85), the 15 lines, 12 scenes, sources. |
| `compositions/*.html` | One scene per file; every event keyed to a word time. `captions.html` is the burned-in captions. |
| `assets/kit-asteroid.js` | This film's kit (`window.ASTEROID`): asteroid outlines, solid rocks with night shading and cut faces, rubble piles and pebble fields, cosmic rays, the probe, the nanofibre bag, the habitat and its unrolled floor, Manhattan to scale, the spacesuit and helmet, domes, the phone and the paper plane. |
| `assets/kit-rogue.js` | Stage, parallax camera and `RO.person` (the channel's character rig) from the rogue-planet Short. |
| `assets/kit*.js` | The shared kits (base shapes, rig and pills, ocean glows, space, people). |
| `fish_clips.py`, `vo.py`, `align.py`, `build.py` | Voice clips, voice layout, word timing, the build (index.html, timing, captions.srt). |
| `audio/sfx_cues.py` | Sound design: 23 CC0 recordings plus synthesis, every cue on a word or scene time; writes `sfx_cues.log` and `sfx_levels.txt`. |
| `audio/music.py` | The original score, synthesised in code; writes `music_cues.log`. |
| `audio/mix.py` | Voice, effects and music to -14 LUFS with ducking and a shared ceiling. |
| `audio/SOUND-CREDITS.md` | The recordings used in the film, with sources and licences. |
| `audio/rec/` | `CREDITS.md` and `SEGMENTS.md` for the 24 recordings (the WAVs are not committed; `python tools/fetch_sfx.py` downloads them again). |
| `finish.py`, `export_stems.py` | The Wondenza end card; separate stems and the picture-only video for the final cut. |
| `cover/` | `cover-scene.html` and `make_cover.py` (renders `renders/asteroid-cover.jpg` with the film's kits). |
| `snap.py`, `dev.sh` | Snapshot scenes at chosen times for review. |
| `review/` | Render checks (`verify-v*.txt`, `frame-stats-v*.txt`) and the end-card frames (`final-end.jpg`). |

## Rebuild

After `. /projects/sandbox/env.sh` (and `python tools/fetch_sfx.py` if `audio/rec/` has no WAVs):

1. `python fish_clips.py`, `python vo.py --clips clips`, `python align.py`, `python build.py`
2. `cd audio && python sfx_cues.py && python music.py && python mix.py && cd ..`, then `python build.py`
3. `npx --yes hyperframes@0.9.56 lint`, `... check`, `... check --samples=150 --no-craft --no-contrast`
4. `npx --yes hyperframes@0.9.56 render --fps 30 --quality delivery --workers auto -o renders/asteroid-v3.mp4`
5. `python ../../tools/verify_render.py renders/asteroid-v3.mp4 --stems assets --fps 30 --duration 66.0 --sheet renders/asteroid-contact.jpg --every 3.0`
   and `python ../../tools/frame_stats.py renders/asteroid-v3.mp4`
6. `WONDENZA_AUDIO=<path to tools/wondenza-audio> python finish.py renders/asteroid-v3.mp4 renders/asteroid-final.mp4`
7. `python export_stems.py renders/asteroid-final.json <out dir>/stems` and `python cover/make_cover.py`
