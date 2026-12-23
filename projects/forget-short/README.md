# Why Do You Forget What You Were About to Say? (Wondenza Short)

Finished film: **`renders/forget-final.mp4`** (82.0 s, 1080x1920, 60 fps, -13.9 LUFS, true peak -2.0 dBFS).
It carries the four Wondenza rules (title from frame 0, Fish voice and the house mix, the 25 % eye watermark through
the film only, the locked end card); each is measured on the MP4 in `review/verify-rules-final.txt`.
Contact sheet: `renders/forget-final-contact.jpg`, cover frame: `renders/forget-cover.jpg`.
Script, the funny beats, the shot table (framing, camera move and why) and sources: `SCRIPT.md`. Both review passes and
the open checks: `REVIEW.md`.

The story: you lose the thing you were about to say because a thought waiting to be said sits in working memory, which
holds only about four things and is not stored: nerve cells at the front of the brain keep it going, and when they stop
it fades in seconds. A surprise (a buzz, a bark, a sneeze) switches on the brain's stop system, the same brake that
halts your movements, and the harder it brakes the more people forget (a 2016 study), maybe because stopping to look for
the lion in the grass kept our ancestors alive. Doorways can do it too, especially when you're busy. To keep a thought,
repeat one key word or jot it down; to get it back, picture where you were and what you were saying. It happens to
everyone, more when tired or stressed. It ends with "Send this to a friend who walks into rooms and forgets why".

What is new against the last film: a sunlit flat built as a doll's house (a living room, the wall with the doorway, a
kitchen) that turns into a strip of film; the glass head with a juggling nerve cell, a memory library and a control room
for the stop system; a thought-cloud transition at every cut; a dozen jokes, from the cricket in the awkward silence to
the lion; a score whose four-note "thought" call loses its last note every time a thought is lost. New kit:
`lib/kit-mind.js`.

## Rebuild it

From this folder, with the environment of `docs/01-environment.md` (HyperFrames 0.9.56, FFmpeg, Python with numpy and
scipy). Times in brackets are what this machine took.

1. Voice (only when the script changes): `python ../../tools/wondenza-audio/voice.py --film-json film.json --out-dir
   assets/voice` records one Fish clip per line (model `1d866ca2766944489ae05da868809c15`, engine `s2.1-pro-free`,
   pace 0.85, key from `FISH_AUDIO_API_KEY`); copy its `vo_raw.wav` and `vo_timing.json` into `assets/`, then
   `python align.py` measures the word times (227 words; 12 were re-timed by hand from the speech energy, see SCRIPT.md).
2. `./dev.sh 1.0,2.5,4.0 name` copies the kits, rebuilds and tiles snapshots into `review/name.jpg`.
3. Sound: `cd audio && python sfx_cues.py && python music.py && python mix.py && cd ..`. `mix.py` also writes a preview
   voice stem `assets/vo.wav`; rename it (`mv assets/vo.wav assets/vo_preview.wav`) so the render carries only the
   sound effects and the music.
4. `python build.py` (expect "audio tracks mounted: 2 of 3"), `npx hyperframes@0.9.56 check`, then
   `npx hyperframes@0.9.56 render --fps 60 --quality delivery -o renders/forget-clean.mp4` [4 min 15 s, 4872 frames].
5. Finish with the Wondenza pack (voice, house mix, end card, watermark), on FFmpeg 8.1:

   ```bash
   python ../../tools/wondenza-audio/finish.py --video renders/forget-clean.mp4 --clips assets/voice \
     --timing assets/vo_timing.json --word-times assets/word_times_clips.json \
     --sfx assets/sfx.wav --music assets/music.wav --workdir work --out renders/forget-final.mp4
   ```

   `assets/word_times_clips.json` holds the word times per clip, as finish.py expects. Its last word ("why") ends at
   the clip's acoustic end (78.53 s), not the aligner's 78.28 s, so the 0.5 s stillness after the last word is real
   silence. **FFmpeg 7.0.x cannot run the end-card step** (its `setpts` drops the frame rate and `xfade` refuses the
   input); FFmpeg 8.1 runs the pack unmodified. The pack itself is unchanged.
6. Verify: `python ../../tools/verify_render.py renders/forget-clean.mp4 --stems assets --fps 60 --duration 81.2`,
   `python ../../tools/frame_stats.py renders/forget-clean.mp4`, `review/seek_check.sh renders/forget-clean.mp4`, and
   `python review/verify_rules.py renders/forget-final.mp4 renders/forget-clean.mp4` (the four rules).

## Files

| File | What it is |
|---|---|
| `film.json` | The twelve lines, the voice settings and the eight scenes (60 fps) |
| `compositions/*.html` | hook, juggle, neurons, surprise, savanna, doorway, tips, ending, and the captions layer |
| `assets/voice/` | The twelve Fish clips (`clipNN.wav`, the raw takes `clipNN_raw.wav`, `clips.json`) |
| `assets/vo_raw.wav`, `vo_timing.json`, `vo_words.json` | The clips laid on the timeline (0.4 s open, 1.0 s pause after line 1) and the measured word times |
| `assets/word_times_clips.json` | Word times per clip for finish.py's end-card anchor |
| `assets/sfx.wav`, `music.wav` | The mixed sound-effect and music stems (the bed); `vo_preview.wav` is mix.py's voice stem, not used in the final |
| `audio/cues.py` | Word times plus Python twins of the scenes' formulas: the ball's bounce physics, the juggling catches, the neuron spark's hops, the brake meter's drop times, the walks' footsteps and where they fall (wood or tile), the thought's bumps against the cut |
| `audio/sfx_cues.py`, `audio/music.py` | The cue sheet and the original score (104 BPM, C major; the four-note "thought" call, unfinished whenever a thought is lost) |
| `review/` | Snapshot sheets of the scenes and fixes, checker output, the render checks, `seek_check.sh` and `verify_rules.py` |
| `renders/` | The finished film, its finish report, contact sheet and cover (the clean cut is not committed: step 4 rebuilds it) |

Kits: `lib/kit-mind.js` (new: the thought-cloud transition, icons, glowing thoughts, speech bubbles, motion blur, a
cricket, a sticky note, the flat with its film-strip overlay, a dog, the block of flats, the glass head and brain with
the stage, library and deep-brain windows, the juggling nerve cell and its juggling maths, the neuron loop, a memory
shelf, the stop-system control room, a lion, a pose blend, a camera helper and three looks) plus the shared kits,
including `lib/kit-heart.js` (the title) and `lib/kit-dizzy.js` (tracks, eases, poses).

## Uploading

- Shorts: upload `renders/forget-final.mp4` and add `captions.srt` as a subtitle track; the captions are burned in, so
  turn off auto-captions if the app adds a second set.
- Reels: the same MP4; `renders/forget-cover.jpg` is frame 0 (the title).
- TikTok: every label is inside TikTok's clear area; only the title's three lines cross its narrower lower band
  (see `REVIEW.md`).
