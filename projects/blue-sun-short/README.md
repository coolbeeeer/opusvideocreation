# What If the Sun Was Blue?

Wondenza explainer Short in the channel's Kurzgesagt-style look: 1080x1920, 30 fps, 73.2 s of film plus the end card
(74.38 s). Script, shot list and sources: `SCRIPT.md`. What was checked and fixed: `REVIEW.md` (v5 is the current
cut: the texture and motion pass that cleared the visual gate, and the last-word timing fix). Video description with
the credits: `description.txt`.

## Files

| File | What it is |
|---|---|
| `film.json` | Voice settings (the channel's explainer voice: Fish 1d866ca2, s2.1-pro-free, pace 0.85), the 10 lines, 9 scenes, sources. |
| `compositions/*.html` | One scene per file; every event keyed to a word time. `captions.html` is the burned-in captions. |
| `assets/kit-blue.js` | This film's kit (`window.BLUE`): `BLUE.sun` (a sun that crossfades gold to electric blue), `BLUE.boil` (rising bubbles), `BLUE.lifeBar`, `BLUE.cape`, `BLUE.flash` (the supernova burst), `BLUE.shafts` (hard-edged light shafts that break the flat sky). |
| `assets/kit-sun.js` | The shared sun kit (`window.SUN`): rays, motes, frame (dark near-layer grass, leaves and rocks), hills, clouds, meadow, heat shimmer, shadows, birds, parasol, twilight panorama. |
| `assets/kit-rogue.js` | Stage, parallax camera, planets, the Sun, thermometer, snowbanks and `RO.person` (the channel's character rig). |
| `assets/kit*.js` | The shared kits (base shapes, rig and pills, ocean glows, space, people, the asteroid kit's trees, phone and plane). |
| `assets/fonts/` | Self-hosted Nunito (800, 900, italic 800) and Yanone Kaffeesatz (400, 700) woff2 files, byte-identical to the ones Google Fonts served. The Google Fonts css2 failed three checks in a row in this VM's headless Chrome (ERR_TUNNEL_CONNECTION_FAILED) while curl reached it fine, so the fonts are local now; `build.py` writes the `@font-face` rules into `index.html`. |
| `fish_clips.py`, `vo.py`, `align.py`, `build.py` | Voice clips, voice layout, word timing, the build (index.html, timing, captions.srt). `fish_clips.py` uses the Fish Audio connection's surrogate credential, never an env key. |
| `audio/sfx_cues.py` | Sound design: 12 Openverse recordings (CC0) plus the two music tracks, nothing synthesised; every cue on a word or scene time; writes `sfx_cues.log` and `sfx_levels.txt`. |
| `audio/music.py` | The music: two Openverse tracks, edited (start points, a dip, crossfades, fade-out); writes `music_cues.log`. |
| `audio/mix.py` | Voice, effects and music to -14 LUFS, music 8.3 dB under the voice, with ducking and a shared ceiling; its report is `audio/mix.log`. |
| `audio/sound_effects.py` | The shared audio library; this film uses only its processing (`reverb`, `limit`), none of its synthesis recipes. |
| `audio/SOUND-CREDITS.md` | Every recording and track in the film, with source, licence and Openverse id. |
| `audio/rec/` | `CREDITS.md` and `SEGMENTS.md` (measured cut points) for the 14 files (the WAVs are not committed; `python tools/openverse.py fetch` downloads them again). |
| `tools/openverse.py` | Openverse Audio API: `search`, `info` (licence check on the record and the source page), `fetch` (downloads `tools/openverse_picks.json`, writes `audio/rec/CREDITS.md` and `CREDITS-DESCRIPTION.txt`). |
| `tools/measure_audio.py` | Measures candidate tracks (LUFS, loudness range, loudness over time, onsets, speech detection, rule-breaking words in tags). |
| `tools/scene_levels.py` | Per-scene check after `mix.py`: the voice must be at least 6 dB over effects plus music while it speaks (the lowest scene is heat, 8.7 dB). |
| `description.txt`, `CREDITS-DESCRIPTION.txt` | The video description (with every credit), and the credit block `fetch` writes. |
| `finish.py`, `export_stems.py` | The Wondenza end card; separate stems and the picture-only video for the final cut. |
| `cover/` | `cover-scene.html` and `make_cover.py` (renders `renders/blue-cover.jpg` with the film's kits). |
| `snap.py`, `dev.sh` | Snapshot scenes at chosen times for review. |

## Rebuild

After `. /projects/sandbox/env.sh` (and `python tools/openverse.py fetch` if `audio/rec/` has no WAVs):

1. `python fish_clips.py`, `python vo.py --clips clips`, `python align.py`, `python build.py`
2. `cd audio && python sfx_cues.py && python music.py && python mix.py && cd ..`, then `python build.py`
3. `npx --yes hyperframes@0.9.56 lint`, `... check`, `... check --samples=150 --no-craft --no-contrast`
4. `npx --yes hyperframes@0.9.56 render --fps 30 --quality delivery --workers auto -o renders/blue-v5.mp4` (set `TMPDIR` to a workspace directory first: the render needs more than /tmp's 512 MB)
5. `python ../../tools/verify_render.py renders/blue-v5.mp4 --stems assets --fps 30 --duration 73.2 --sheet renders/blue-contact-v5.jpg --every 3.0`
   and `python ../../tools/frame_stats.py renders/blue-v5.mp4` (the gate: mean flat at most 52%, no second over 65%, median motion at least 1.0)
6. `WONDENZA_AUDIO=<path to tools/wondenza-audio> python finish.py renders/blue-v5.mp4 renders/blue-final.mp4`
7. `python export_stems.py renders/blue-final.json <out dir>/stems` and `python cover/make_cover.py`

## How the sound was built

All music and sound effects come from the Openverse Audio API, CC0 or CC BY only, real recordings (the channel rule:
`docs/13-openverse-audio.md`). Both music tracks are fresh: neither was used in any earlier film.

- Music: "Ambient Voyager" by Zeropage (CC BY 3.0, https://www.jamendo.com/track/20231, Openverse id
  297e676f-18e5-478c-9a39-e707f56eb5be). It is a steady, spacey downtempo bed (best 75 s window 135-210 s, std 0.17 LU),
  which suits a film that starts on a calm day and ends in space. The film uses it from 2:15, dips it 6 dB on "blue"
  and fades it out before the end card. For the harsh middle (the ultraviolet and the heat, film 17.3-37.9 s) and the
  supernova (film 48.0-57.6 s) it crossfades to "Universal Drone" by Jesse Keller (CC BY 3.0,
  https://www.jamendo.com/track/1540842, Openverse id 5fea823c-494c-4e10-8df1-3ca1c36e9024), a very low sub-bass drone
  matched in loudness (+9.9 dB), then crossfades back to the main bed for the Superman joke and the glad ending.
- Effects: 12 recordings, all CC0 from Freesound, cut at measured points (`audio/rec/SEGMENTS.md`) and timed from the
  same word times as the picture: mouth pops for every title word and pill, card flips for the thermometer and the
  timer, a deep whoosh for the Sun turning blue and the paper plane, thunder for the supernova, clock ticks for the
  timer, wine-glass dings, a cymbal swell, birds, boil and fire beds for the heat, rumble for space, crickets for the
  dusk share. Processing is limited to trimming, EQ, reverb, resampling (0.6-1.6x) and reversing.
- Mix: -14.0 LUFS, music 8.3 dB under the voice while speaking, effects 11.3 dB under, final master -14.1 LUFS,
  true peak -2.1 dBFS (the end-card master needed a tighter limiter than the module's default: its 0.79 limiter left
  a -1.47 dBFS true peak, so the same assembly was re-mastered with limit 0.75).

## How the picture was built

Nine scenes, all drawn in code with the channel's kits. The Sun slides from gold to electric blue on "swap"; the
ultraviolet comes down in violet beams with a timer counting 60 to 30 to under a minute; the sea boils and the sky
bleaches white; Superman soaks up the blue sun while our character burns; the blue star bursts in a supernova and
dims the Earth; the film restages the opening for the glad ending and sends a paper plane at dusk.

v1 failed the measured visual gate badly (mean flat 68.4%, median motion 0.23): the skies were empty gradients. The
texture pass added clouds at three heights, a tree line, birds, denser meadows and motes, hard-edged light shafts
(`BLUE.shafts`), a violet glare sun, sea foam lines and 3.5x the starfield, and the motion pass roughly doubled the
camera push-in and pan in every scene plus faster rays, clouds and birds. v5 clears the gate: mean flat 48.1%, no
second over 65% (worst 61.1%), median motion 1.06.
