# Why Do You Get Dizzy When You Stand Up Too Fast? (Wondenza Short)

Finished film: **`renders/dizzy-final.mp4`** (75.2 s, 1080x1920, 60 fps, -13.9 LUFS, true peak -2.0 dBFS).
It carries the four Wondenza rules (title from frame 0, Fish voice and the house mix, the 25 % eye watermark through
the film only, the locked end card); each is measured on the MP4 in `review/verify-rules-final.txt`.
Contact sheet: `renders/dizzy-final-contact.jpg`, cover frame: `renders/dizzy-cover.jpg`.
Script, shot table (framing, camera move and why) and sources: `SCRIPT.md`. Both review passes and the open checks:
`REVIEW.md`.

The story: a head rush is not blood rushing to your head, it is blood draining away from it. Standing pools about
half a litre in your legs and belly; less comes back to the heart and the vessels have not tightened yet, so blood
pressure drops. The brain, 2 % of your weight on 15 % of the blood flow, sits at the top: vision dims, spots appear.
Pressure sensors in the neck and chest make the heart beat faster and the vessels squeeze, and within about 20 s you
are back. About half of teenagers get it. A giraffe copes with a brain 2 m above its heart through double the blood
pressure and tight leg skin. Tips: get up slowly, drink water, pump your calves. It ends with "Send this to a friend
who sees stars every time they get off the couch".

What is new against the last film: 60 fps; a camera move with a reason in every shot (the table in `SCRIPT.md`);
an eyelid blink at every cut; a translucent glass body with blood that pools and drains; a point-of-view shot with
tunnel vision, spots and a dolly zoom; the head rush heard as well as seen (the room goes muffled, a ringing, your
pulse in your ears). New kit: `lib/kit-dizzy.js`.

## Rebuild it

From this folder, with the environment of `docs/01-environment.md` (HyperFrames 0.9.56, FFmpeg, Python with numpy and
scipy). Times in brackets are what this machine took.

1. Voice (only when the script changes): `python ../../tools/wondenza-audio/voice.py --film-json film.json --out-dir
   assets/voice` records one Fish clip per line (model `1d866ca2766944489ae05da868809c15`, engine `s2.1-pro-free`,
   pace 0.85, key from `FISH_AUDIO_API_KEY`); copy its `vo_raw.wav` and `vo_timing.json` into `assets/`, then
   `python align.py` measures the word times (209 of 209 words matched).
2. `./dev.sh 1.0,2.5,4.0 name` copies the kits, rebuilds and tiles snapshots into `review/name.jpg`.
3. Sound: `cd audio && python sfx_cues.py && python music.py && python mix.py && cd ..`. `mix.py` also writes a
   preview voice stem `assets/vo.wav`; rename it (`mv assets/vo.wav assets/vo_preview.wav`) so the render carries only
   the sound effects and the music.
4. `python build.py` (expect "audio tracks mounted: 2 of 3"), `npx hyperframes@0.9.56 check`, then
   `npx hyperframes@0.9.56 render --fps 60 --quality delivery -o renders/dizzy-clean.mp4` [3 min 25 s, 4464 frames].
5. Finish with the Wondenza pack (voice, house mix, end card, watermark), on FFmpeg 8.1:

   ```bash
   python ../../tools/wondenza-audio/finish.py --video renders/dizzy-clean.mp4 --clips assets/voice \
     --timing assets/vo_timing.json --word-times assets/word_times_clips.json \
     --sfx assets/sfx.wav --music assets/music.wav --workdir work --out renders/dizzy-final.mp4
   ```

   `assets/word_times_clips.json` holds the word times per clip, as finish.py expects. Its last word ("couch") ends at
   the clip's acoustic end (71.70 s), not the aligner's 71.40 s, so the 0.5 s stillness after the last word is real
   silence. **FFmpeg 7.0.x cannot run the end-card step** (its `setpts` drops the frame rate and `xfade` refuses the
   input); FFmpeg 8.1 runs the pack unmodified. The pack itself is unchanged.
6. Verify: `python ../../tools/verify_render.py renders/dizzy-clean.mp4 --stems assets --fps 60 --duration 74.4`,
   `python ../../tools/frame_stats.py renders/dizzy-clean.mp4`, `review/seek_check.sh renders/dizzy-clean.mp4`, and
   `python review/verify_rules.py renders/dizzy-final.mp4 renders/dizzy-clean.mp4` (the four rules).

## Files

| File | What it is |
|---|---|
| `film.json` | The twelve lines, the voice settings and the eight scenes (60 fps) |
| `compositions/*.html` | hook, gravity, brain, reflex, teens, giraffe, tips, ending, and the captions layer |
| `assets/voice/` | The twelve Fish clips (`clipNN.wav`, the raw takes `clipNN_raw.wav`, `clips.json`) |
| `assets/vo_raw.wav`, `vo_timing.json`, `vo_words.json` | The clips laid on the timeline (0.4 s open, 1.0 s pause after line 1) and the measured word times |
| `assets/word_times_clips.json` | Word times per clip for finish.py's end-card anchor |
| `assets/sfx.wav`, `music.wav` | The mixed sound-effect and music stems (the bed); `vo_preview.wav` is mix.py's voice stem, not used in the final |
| `audio/cues.py` | Word times plus Python twins of the beat formulas in the scenes (heartbeats, the reflex's faster beat, the students' seeded timings) |
| `audio/sfx_cues.py`, `audio/music.py` | The cue sheet (the head rush heard: muffled room, ringing, pulse) and the original score (98 BPM, F major; a rising four-note "stand up" call as the motif) |
| `review/` | Snapshot sheets of every scene and fix, checker output, the render checks, `seek_check.sh` and `verify_rules.py` |
| `renders/` | The finished film, its finish report, contact sheet and cover (the clean cut is not committed: `render` step 4 rebuilds it) |

Kits: `lib/kit-dizzy.js` (new: the eyelid blink, tunnel vision, dizzy stars, a blood-pressure gauge and chart, a
share ring, the living room in profile, profile poses, the glass body with pooling veins, sensors and nerve signals,
the artery's muscle ring, the savanna, the giraffe, a height chart, a glass of water and a phone) plus the shared
kits, including `lib/kit-heart.js` (the title, hearts, blood cells, stamps).

## Uploading

- Shorts: upload `renders/dizzy-final.mp4` and add `captions.srt` as a subtitle track; the captions are burned in, so
  turn off auto-captions if the app adds a second set.
- Reels: the same MP4; `renders/dizzy-cover.jpg` is frame 0 (the title).
- TikTok: every label is inside TikTok's clear area; only the title's three lines cross its narrower lower band
  (see `REVIEW.md`).
