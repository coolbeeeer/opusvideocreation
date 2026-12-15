# What If the Sun Never Set?

Wondenza explainer Short in the channel's Kurzgesagt-style look: 1080x1920, 30 fps, 74.8 s of film plus the end card
(75.9 s). Script, shot list and sources: `SCRIPT.md`. What was checked and fixed: `REVIEW.md`.

## Files

| File | What it is |
|---|---|
| `film.json` | Voice settings (the channel's explainer voice: Fish 1d866ca2, s2.1-pro-free, pace 0.85), the 15 lines, 13 scenes, sources. |
| `compositions/*.html` | One scene per file; every event keyed to a word time. `captions.html` is the burned-in captions. |
| `assets/kit-sun.js` | This film's kit (`window.SUN`): the globe (day and night shading, frost and heat, the water bulge, the no-spin land belt, the twilight band and its towns, an "eyeball" ocean), twilight panorama, low Sun, hills, cracked ground, heat shimmer, shadows, clouds, aurora, meadow, houses, a sundial, a flowering plant and its night timer, melatonin, a bed from above, a parasol, a boat, birds. |
| `assets/kit-rogue.js` | Stage, parallax camera, planets, the Sun, thermometer, snowbanks and `RO.person` (the channel's character rig). |
| `assets/kit*.js` | The shared kits (base shapes, rig and pills, ocean glows, space, people, the asteroid kit's trees, phone and plane). |
| `fish_clips.py`, `vo.py`, `align.py`, `build.py` | Voice clips, voice layout, word timing, the build (index.html, timing, captions.srt). |
| `audio/sfx_cues.py` | Sound design: 17 CC0 recordings plus synthesis, every cue on a word or scene time; writes `sfx_cues.log` and `sfx_levels.txt`. |
| `audio/music.py` | The original score, synthesised in code; writes `music_cues.log`. |
| `audio/mix.py` | Voice, effects and music to -14 LUFS with ducking and a shared ceiling. |
| `audio/SOUND-CREDITS.md` | The recordings used in the film, with sources and licences. |
| `audio/rec/` | `CREDITS.md` and `SEGMENTS.md` for the 17 recordings (the WAVs are not committed; `python tools/fetch_sfx.py` downloads them again). |
| `finish.py`, `export_stems.py` | The Wondenza end card; separate stems and the picture-only video for the final cut. |
| `cover/` | `cover-scene.html` and `make_cover.py` (renders `renders/sun-cover.jpg` with the film's kits). |
| `snap.py`, `dev.sh` | Snapshot scenes at chosen times for review. |
| `review/` | Render checks (`verify-v*.txt`, `frame-stats-v*.txt`) and the end-card frames (`final-end.jpg`). |

## Rebuild

After `. /projects/sandbox/env.sh` (and `python tools/fetch_sfx.py` if `audio/rec/` has no WAVs):

1. `python fish_clips.py`, `python vo.py --clips clips`, `python align.py`, `python build.py`
2. `cd audio && python sfx_cues.py && python music.py && python mix.py && cd ..`, then `python build.py`
3. `npx --yes hyperframes@0.9.56 lint`, `... check`, `... check --samples=150 --no-craft --no-contrast`
4. `npx --yes hyperframes@0.9.56 render --fps 30 --quality delivery --workers auto -o renders/sun-v2.mp4`
5. `python ../../tools/verify_render.py renders/sun-v2.mp4 --stems assets --fps 30 --duration 74.8 --sheet renders/sun-contact.jpg --every 3.0`
   and `python ../../tools/frame_stats.py renders/sun-v2.mp4`
6. `WONDENZA_AUDIO=<path to tools/wondenza-audio> python finish.py renders/sun-v2.mp4 renders/sun-final.mp4`
7. `python export_stems.py renders/sun-final.json <out dir>/stems` and `python cover/make_cover.py`
