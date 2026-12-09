# Could 2 Hearts Make You Superhuman? (Wondenza Short)

Finished film: **`renders/two-hearts-final.mp4`** (78.2 s, 1080x1920, 30 fps, -13.9 LUFS, true peak -2.0 dBFS).
It carries the four Wondenza rules (title from frame 0, Fish voice and the house mix, the 25 % eye watermark through
the film only, the locked end card); each is measured on the MP4 in `review/verify-rules-final.txt`.
Contact sheet: `renders/two-hearts-final-contact.jpg`, cover frame: `renders/two-hearts-cover.jpg`.
Script, shot table and sources: `SCRIPT.md`. Both review passes and the open checks: `REVIEW.md`.

The story: a second heart would not make you superhuman. An octopus's main heart stops when it swims; people have
carried two hearts since 1974, as a rescue; pumping faster doesn't help because blood needs time in the lungs to load
oxygen; what does work is a bigger spleen (the Bajau), training (20 vs 40 litres a minute), and the "second heart" in
your calves. It ends with "Send this to a friend who skips leg day".

## Rebuild it

From this folder, with the environment of `docs/01-environment.md` (HyperFrames 0.9.56, FFmpeg, Python with numpy and
scipy). Times in brackets are what this machine took.

1. Voice (only when the script changes): `python ../../tools/wondenza-audio/voice.py --film-json film.json --out-dir
   assets/voice` records one Fish clip per line (model `1d866ca2766944489ae05da868809c15`, engine `s2.1-pro-free`,
   pace 0.85, key from `FISH_AUDIO_API_KEY`); copy its `vo_raw.wav` and `vo_timing.json` into `assets/`, then
   `python align.py` measures the word times (203 of 203 words matched).
2. `./dev.sh 1.0,2.5,4.0 name` copies the kits, rebuilds and tiles snapshots into `review/name.jpg`.
3. Sound: `cd audio && python sfx_cues.py && python music.py && python mix.py && cd ..` [30 s]. `mix.py` also writes a
   preview voice stem `assets/vo.wav`; rename it (`mv assets/vo.wav assets/vo_preview.wav`) so the render carries only
   the sound effects and the music.
4. `python build.py` (expect "audio tracks mounted: 2 of 3"), `npx hyperframes@0.9.56 check`, then
   `npx hyperframes@0.9.56 render --fps 30 --quality delivery -o renders/two-hearts-clean.mp4` [1 min 30 s].
5. Finish with the Wondenza pack (voice, house mix, end card, watermark):

   ```bash
   python ../../tools/wondenza-audio/finish.py --video renders/two-hearts-clean.mp4 --clips assets/voice \
     --timing assets/vo_timing.json --word-times assets/word_times_clips.json \
     --sfx assets/sfx.wav --music assets/music.wav --workdir work --out renders/two-hearts-final.mp4
   ```

   `assets/word_times_clips.json` holds the word times per clip, as finish.py expects. Its last word ("day") ends at the
   clip's acoustic end (74.66 s), not the aligner's 74.46 s, so the 0.5 s stillness after the last word is real silence.
   **FFmpeg 7.0.x cannot run the end-card step** (its `setpts` drops the frame rate and `xfade` refuses the input);
   FFmpeg 8.1 runs the pack unmodified. The pack itself is unchanged.
6. Verify: `python ../../tools/verify_render.py renders/two-hearts-clean.mp4 --stems assets --fps 30`,
   `python ../../tools/frame_stats.py renders/two-hearts-clean.mp4`, and
   `python review/verify_rules.py renders/two-hearts-final.mp4 renders/two-hearts-clean.mp4` (the four rules).

## Files

| File | What it is |
|---|---|
| `film.json` | The ten lines, the voice settings and the eight scenes |
| `compositions/*.html` | hook, octopus, rescue, lungs, bajau, trained, calves, ending, and the captions layer |
| `assets/voice/` | The ten Fish clips (`clipNN.wav`, the raw takes `clipNN_raw.wav`, `clips.json`) |
| `assets/vo_raw.wav`, `vo_timing.json`, `vo_words.json` | The clips laid on the timeline (0.8 s open, 1.1 s pause after line 1) and the measured word times |
| `assets/word_times_clips.json` | Word times per clip for finish.py's end-card anchor |
| `assets/sfx.wav`, `music.wav` | The mixed sound-effect and music stems (the bed); `vo_preview.wav` is mix.py's voice stem, not used in the final |
| `audio/cues.py` | Word times plus Python twins of every beat formula in the scenes (heartbeats, bottle pops, footsteps, calf squeezes, the seeded crowd flashes) |
| `audio/sfx_cues.py`, `audio/music.py` | The cue sheet and the original score (96 BPM, D major; a five-note "hero" call as the motif) |
| `review/` | Snapshot sheets of every scene and fix, checker output, the render checks and `verify_rules.py` |
| `renders/` | The clean cut (no voice), the finished film, its finish report, contact sheet and cover |

Kits: `lib/kit-heart.js` (new: hearts, the front-view person with chest and calf windows, the title, the heart-shaped
wipe, ECG, blood cells, bottles, stamps, big numbers, the octopus and the reef) plus the shared kits. `lib/kit-human.js`
gained a `shorts` look (bare knees and calves) for the walking person in the calves scene.

## Uploading

- Shorts: upload `renders/two-hearts-final.mp4` and add `captions.srt` as a subtitle track; the captions are burned
  in, so turn off auto-captions if the app adds a second set.
- Reels: the same MP4; `renders/two-hearts-cover.jpg` is frame 0 (the title).
- TikTok: the title's two long lines cross TikTok's narrower lower band (see `REVIEW.md`); Shorts and Reels are clear.
