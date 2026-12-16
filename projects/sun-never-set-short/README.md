# What If the Sun Never Set?

Wondenza explainer Short in the channel's Kurzgesagt-style look: 1080x1920, 30 fps, 74.8 s of film plus the end card
(75.9 s). Script, shot list and sources: `SCRIPT.md`. What was checked and fixed: `REVIEW.md` (v3 is the current
cut: Openverse sound and the visual upgrade). Video description with the credits: `description.txt`.

## Files

| File | What it is |
|---|---|
| `film.json` | Voice settings (the channel's explainer voice: Fish 1d866ca2, s2.1-pro-free, pace 0.85), the 15 lines, 13 scenes, sources. |
| `compositions/*.html` | One scene per file; every event keyed to a word time. `captions.html` is the burned-in captions. |
| `assets/earth-land.js` | Natural Earth 1:50m land outlines (public domain), simplified, as `window.EARTH_LAND`. |
| `assets/kit-sun.js` | This film's kit (`window.SUN`): `SN.earth` (the real Earth from `earth-land.js` in orthographic projection: biomes, ice, clouds, city lights, terminator, glint, heat, frost, the water bulge, the no-spin land belt, the twilight ring and its towns), `SN.rays`, `SN.motes`, `SN.frame` (dark near-layer grass, leaves and rocks), the older blob globe (now only for the red-dwarf planets and Proxima b's "eyeball" ocean), twilight panorama, low Sun, hills, cracked ground, heat shimmer, shadows, clouds, aurora, meadow, houses, a sundial, a flowering plant and its night timer, melatonin, a bed from above, a parasol, a boat, birds. |
| `assets/kit-rogue.js` | Stage, parallax camera, planets, the Sun, thermometer, snowbanks and `RO.person` (the channel's character rig). |
| `assets/kit*.js` | The shared kits (base shapes, rig and pills, ocean glows, space, people, the asteroid kit's trees, phone and plane). |
| `fish_clips.py`, `vo.py`, `align.py`, `build.py` | Voice clips, voice layout, word timing, the build (index.html, timing, captions.srt). |
| `audio/sfx_cues.py` | Sound design: 30 Openverse recordings (CC0 / CC BY), nothing synthesised; every cue on a word or scene time; writes `sfx_cues.log` and `sfx_levels.txt`. |
| `audio/music.py` | The music: two Openverse tracks, edited (start points, a dip, crossfades, fade-out); writes `music_cues.log`. |
| `audio/mix.py` | Voice, effects and music to -14 LUFS, music 8.4 dB under the voice, with ducking and a shared ceiling; its report is `audio/mix.log`. |
| `audio/sound_effects.py` | The shared audio library; this film uses only its processing (`reverb`, `limit`), none of its synthesis recipes. |
| `audio/SOUND-CREDITS.md` | Every recording and track in the film, with source, licence and Openverse id. |
| `audio/rec/` | `CREDITS.md` and `SEGMENTS.md` (measured cut points) for the 32 files (the WAVs are not committed; `python tools/openverse.py fetch` downloads them again). |
| `tools/openverse.py` | Openverse Audio API: `search`, `info` (licence check on the record and the source page), `fetch` (downloads `tools/openverse_picks.json`, writes `audio/rec/CREDITS.md` and `CREDITS-DESCRIPTION.txt`). |
| `tools/measure_audio.py` | Measures candidate tracks (LUFS, loudness range, loudness over time, onsets, speech detection, rule-breaking words in tags). |
| `tools/scene_levels.py` | Per-scene check after `mix.py`: the voice must be at least 6 dB over effects plus music while it speaks (the setting scene is the lowest, 6.5 dB). |
| `description.txt`, `CREDITS-DESCRIPTION.txt` | The video description (with every credit), and the credit block `fetch` writes. |
| `finish.py`, `export_stems.py` | The Wondenza end card; separate stems and the picture-only video for the final cut. |
| `cover/` | `cover-scene.html` and `make_cover.py` (renders `renders/sun-cover.jpg` with the film's kits). |
| `snap.py`, `dev.sh` | Snapshot scenes at chosen times for review. |
| `review/` | Render checks (`verify-v*.txt`, `frame-stats-v*.txt`) and the end-card frames (`final-end.jpg`). |

## Rebuild

After `. /projects/sandbox/env.sh` (and `python tools/openverse.py fetch` if `audio/rec/` has no WAVs):

1. `python fish_clips.py`, `python vo.py --clips clips`, `python align.py`, `python build.py`
2. `cd audio && python sfx_cues.py && python music.py && python mix.py && cd ..`, then `python build.py`
3. `npx --yes hyperframes@0.9.56 lint`, `... check`, `... check --samples=150 --no-craft --no-contrast`
4. `npx --yes hyperframes@0.9.56 render --fps 30 --quality delivery --workers auto -o renders/sun-v3.mp4`
5. `python ../../tools/verify_render.py renders/sun-v3.mp4 --stems assets --fps 30 --duration 74.8 --sheet renders/sun-contact.jpg --every 3.0`
   and `python ../../tools/frame_stats.py renders/sun-v3.mp4` (the gate: mean flat at most 52%, no second over 65%, median motion at least 1.0)
6. `WONDENZA_AUDIO=<path to tools/wondenza-audio> python finish.py renders/sun-v3.mp4 renders/sun-final.mp4`
7. `python export_stems.py renders/sun-final.json <out dir>/stems` and `python cover/make_cover.py`

## How the sound was built

All music and sound effects come from the Openverse Audio API, CC0 or CC BY only, real recordings (the channel rule:
`docs/13-openverse-audio.md`).

- Music: "Endless Twilight" by Free Sound Lab (CC BY 3.0, https://www.jamendo.com/track/1927505, Openverse id
  06128af5-9689-4990-a236-e609d2a7788e). It is slow, soft and a little sad, which suits a film about an endless
  sunset that turns out to be a hard place to live; no uplifting cinematic swell. The film uses it from 2:27, dips it
  6 dB on "never" and fades it out before the end card. For the harsh middle (the day side baking, the winds, the
  frozen night, film 20.5-33.7 s) it crossfades to "Tension Drones" by Vospi (CC0,
  https://freesound.org/people/Vospi/sounds/368146, Openverse id 05cac72c-78c6-4f8d-88c3-bdb86ddc4124), matched in
  loudness, then crossfades back on the plants.
- Effects: 30 recordings, mostly from Freesound, cut at measured points (`audio/rec/SEGMENTS.md`) and timed from the
  same word times as the picture. Processing is limited to trimming, EQ, reverb, resampling (0.6-1.6x) and reversing.
- Mix: -14 LUFS, music 8.4 dB under the voice while speaking, effects 11.7 dB under, sample peak -1.8 dBFS
  (`audio/mix.log`).
