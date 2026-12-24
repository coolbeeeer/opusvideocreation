# Rudolph's Nose Really Does Glow

Wondenza explainer Short in the channel's Kurzgesagt-style look: 1080x1920, 60 fps, about 58 s of film plus the end
card (about 60 s). Christmas Day film, target slot 25 Dec 2026 22:30 IST. Script, shot list and sources: `SCRIPT.md`.
What was checked and fixed: `REVIEW.md`. Video description with the credits: `description.txt`.

## Choices (from the 2026-12-23 merge learnings)

The repo no longer makes these choices for you, so they are written here and followed through the whole build:

- **Lineage: the animal-rig line.** `DZ.giraffe` (the animal rig pattern) from `lib/kit-dizzy.js` and the creature
  patterns from `lib/kit-heart.js` (`HE.octopus` as the large-animal rig pattern, `HE.reef` as the stage pattern),
  copied into `assets/`. This film is an animal subject: the reindeer is the hero, drawn as a flat-vector animal rig
  in `assets/kit-rudolph.js` (`window.RUDOLPH`), following the `DZ.giraffe` pattern (profile body, legs pivoting at
  the hip, neck/head rotation, X-ray cutaway). The side-view human rig (`KH.human` + `DZ.pose`) is used only for the
  one human in the steam scene and the scientist in the treadmill scene. The front-facing `RG.person` rig is not
  used in this film.
- **Align generation: rogue's.** Per-line `small.en` align with the SPELL/FIX maps (`align.py`), and the DP caption
  chunker in `build.py`. Never the greedy chunker, never whole-file `base.en`.
- **Audio philosophy: sun's Openverse-only rule, now the channel rule.** Fresh music and SFX from Openverse, CC0 or
  CC-BY only, never Claude's default audio, never reuse a bed from another Wondenza film. Bed 8.4 dB under voice,
  final loudness -14 LUFS, true peak no higher than -1.5 dBFS. Tracks are logged in `docs/13-openverse-audio.md`.
- **60 fps.** Finish via the shared `tools/wondenza-audio/` (voice, finish, endcard). Never regenerate
  `like_subscribe.wav`.
- **Watermark: the locked spec.** `Kaleida-Icon-GPT.png` at 240 px wide, 25 percent opacity, x830 y30, film only,
  fading with the end-card crossfade. Never `kaleida-corner-vertical.png` at 270 px: its eye inside the square is
  only about 65 px and reads as missing (this exact defect killed the Deja vu v3 upload on 2026-12-21).

## Files

| File | What it is |
|---|---|
| `film.json` | Voice settings (the channel's explainer voice: Fish 1d866ca2, s2.1-pro-free, pace 0.85), the 8 lines, 8 scenes, sources. |
| `compositions/*.html` | One scene per file; every event keyed to a word time. `captions.html` is the burned-in captions. |
| `assets/kit-rudolph.js` | This film's kit (`window.RUDOLPH`): the reindeer, the treadmill lab, the thermal view, the vessel close-up, the heat-exchanger air, the steam split, the ultraviolet world. |
| `assets/kit-dizzy.js` | `DZ.giraffe` (animal rig pattern), `DZ.track`, `DZ.blink` (the branded transition). Copied from `lib/`. Loaded after `kit-heart.js`: it destructures `window.HEART` at load. |
| `assets/kit-heart.js` | `HE` creature patterns. Copied from `lib/`. |
| `assets/kit-human.js` | `KH.human`, the articulated side-view human rig, for the scientist and the human in the steam scene. Copied from `lib/`. |
| `assets/kit*.js` | The shared kits (base shapes, rig and pills, ocean glows, space, the asteroid kit, the sun kit). |
| `fish_clips.py`, `vo.py`, `align.py`, `build.py` | Voice clips, voice layout, word timing, the build (index.html, timing, captions.srt). Voice clips are recorded with the Fish connector helper (the key is in the Secure Vault, never in the environment). |
| `audio/sfx_cues.py` | Sound design: Openverse recordings (CC0 / CC BY), nothing synthesised; every cue on a word or scene time. |
| `audio/music.py` | The music: Openverse track(s), edited (start points, a dip, crossfades, fade-out). |
| `audio/mix.py` | Voice, effects and music to -14 LUFS, music 8.4 dB under the voice, with ducking and a shared ceiling. |
| `audio/sound_effects.py` | The shared audio library; this film uses only its processing (`reverb`, `limit`), none of its synthesis recipes. |
| `audio/SOUND-CREDITS.md` | Every recording and track in the film, with source, licence and Openverse id. |
| `audio/rec/` | `CREDITS.md` and `SEGMENTS.md` (measured cut points) for the files (the WAVs are not committed; `python tools/openverse.py fetch` downloads them again). |
| `tools/openverse.py` | Openverse Audio API: `search`, `info` (licence check on the record and the source page), `fetch`. |
| `tools/measure_audio.py` | Measures candidate tracks (LUFS, loudness range, loudness over time, onsets, speech detection, rule-breaking words in tags). |
| `tools/scene_levels.py` | Per-scene check after `mix.py`: the voice must be at least 6 dB over effects plus music while it speaks. |
| `description.txt`, `CREDITS-DESCRIPTION.txt` | The video description (with every credit), and the credit block `fetch` writes. |
| `finish.py`, `export_stems.py` | The Wondenza end card; separate stems and the picture-only video for the final cut. |
| `cover/` | `cover-scene.html` and `make_cover.py` (renders `renders/rudolph-cover.jpg` with the film's kits). |
| `snap.py`, `dev.sh` | Snapshot scenes at chosen times for review. |
| `review/` | Render checks (`verify-v*.txt`, `frame-stats-v*.txt`) and the end-card frames. |

## Rebuild

1. Record the voice (Fish connector helper, one clip per line into `clips/`), then `python vo.py --clips clips`, `python align.py`, `python build.py` (use the venv at `~/workspace/opusvideocreation/.venv/bin/python`; it has faster-whisper).
2. `cd audio && python sfx_cues.py && python music.py && python mix.py && cd ..`, then `python build.py` (re-mounts the stems).
3. `npx --yes hyperframes@0.9.56 lint`, `... check`, `... check --samples=150 --no-craft --no-contrast`
4. `npx --yes hyperframes@0.9.56 render --fps 60 --quality delivery --workers auto -o renders/rudolph-v1.mp4`
5. `python ../../tools/verify_render.py renders/rudolph-v1.mp4 --stems assets --fps 60 --duration <film s> --sheet renders/rudolph-contact.jpg --every 3.0` and `python ../../tools/frame_stats.py renders/rudolph-v1.mp4` (the gate: mean flat at most 52%, no second over 65%, median motion at least 1.0)
6. `python finish.py renders/rudolph-vN.mp4 renders/rudolph-final.mp4` (the repo `tools/wondenza-audio` copy is used; FFmpeg here is 9.1, so the old FFmpeg 7 patch is not needed)
7. `python export_stems.py renders/rudolph-final.json <out dir>/stems` and `python cover/make_cover.py`

## How the sound was built

All music and sound effects come from the Openverse Audio API, CC0 or CC BY only, real recordings (the channel rule:
`docs/13-openverse-audio.md`). Full credits: `audio/SOUND-CREDITS.md`.

- **Music:** two beds. Main: "Plathe (Beatless Ambient Mix)" by POA, CC BY 3.0
  (https://www.jamendo.com/track/596719, Openverse id 2aaad52a-b164-4331-8f5c-c98ec62e131a). Beatless and dreamy,
  no vocals, steadiest 75 s window 2-77 s (std 0.82 LU); film time t plays source 2.0 + t. It fits the quiet
  wintry night: it stays out of the voice's way and lets the thermal reveal and the twist carry the drama. 1.0 s
  fade-in, a -6 dB dip on "never" (32.84 s), 1.5 s fade-out ending 53.3 s. Second, colder bed: "Prélude" by Ehma,
  CC BY 3.0 (https://www.jamendo.com/track/1687390, Openverse id 94fd1ed1-b1a8-4f0d-b170-5fed84038d07), sparse
  piano and strings, no vocals, best 20 s window source 16-36 s (std 0.39 LU). It plays under the thermal
  stretch (source 16.0-21.5 s) and the twist stretch (source 22.0-29.4 s), each crossfaded 1.0 s in and out,
  level-matched to the main bed and then 2 dB under it; the -3 dB dip on "twist" (38.66 s) applies to this bed.
- **Sound effects:** 14 Freesound recordings, all CC0 or CC BY (see `audio/SOUND-CREDITS.md`): cbenci mouth
  pops for the pills ("25% denser", "70 degrees") and title words; trundlefly card flips; Tiger_v15 swishes for
  cuts, air in and breath out (reversed); Kinoton deep whooshes for the dive into the nose
  and the flip to ultraviolet; cabled_mess wine-glass dings for "glow", "heat", "never", "ultraviolet",
  "Rudolph", "eyes" and "along"; chipfork71 glass pings for the sparkles and heat glints; rubberduckie cymbal
  swells into the thermal camera, "bright" and ultraviolet; duckduckpony large low boom on "lit" and "twist";
  xkeril deep rumbling drone, low-passed, as the cold bed under the lab (raised -48 to -42 dB RMS in the rework),
  the thermal reveal and the twist; bolkmar boiling water bubbling under the vessel close-up as the blood flow;
  danehager "Human Male Running on Treadmill" (CC BY 3.0) as the belt and footsteps under the treadmill scene at
  -36 dB RMS; krnd "snowing in Dresden-Heide" (CC0) as the night wind under the hook and landing exteriors at
  -44 dB RMS; louis0118 Nikon focus beep (CC0) locking on to the nose at 10.91 s; FreqMan breathe-out (CC BY 4.0)
  fogging on "breath" at 34.24 s. 45 labelled cues in
  `audio/sfx_cues.py`, every cue on a word time; real silence kept before the thermal reveal (11.16-12.32 s) and
  before the twist (36.78-37.32 s, SFX -50.3 dB RMS; the swell now starts at 37.27 s with its peak on "twist"
  38.66 s); nothing new after the last word (51.48 s), and the ALONG ding fades out by 52.5 s.
- **Levels (measured):** sum -14.0 LUFS, peak -1.7 dBFS; while speaking, music 8.2 dB under the voice, sfx
  11.0 dB under. Per-scene voice margin over sfx + music: hook 9.2, treadmill 10.5, thermal 6.9, vessels 7.5,
  air 10.1, steam 8.3, twist 7.8, landing 7.8 dB (all pass, minimum 6.0 dB). The SFX stem was pulled down 0.7 dB
  (`SFX_LUFS` -23.3 to -24.0) to hold sfx 11-13 dB under the voice after the two new beds were added.
- **Openverse throttle:** the API returned HTTP 429 on every attempt during this build (from about 23:39 IST
  2026-12-24), so the first tracks were picked from cached Openverse search results in the sibling film projects,
  each measured with `tools/measure_audio.py` and its licence verified live on its source page. The API cleared
  briefly on 2026-12-25 about 01:00 IST and all five missing items were sourced then: the treadmill belt, the
  snowy night wind, the thermal camera beep, breath in/out, and the second colder music track. Nothing is missing
  any more. Note for the next film: `tools/openverse.py` search still fails on 429s because curl `--retry`
  concatenates response bodies and breaks the JSON parse; the rework fetched search pages with plain curl into
  `tools/openverse_cache/` and let the tool read the cache.

## Upload notes

- Pinned question comment (22:35 job): "New question like this every night at 10:30. Subscribe so tomorrow's one
  finds you. And tell me, did you think Rudolph's nose was made up?"
- Share line (last line of the film): "Send this to the one friend who still sings Rudolph at full volume."
  The description carries the share line too.
