# Self-review: Why Do You Forget What You Were About to Say?

Two passes: snapshots of every scene before rendering, then checks on the rendered MP4 and the finished film.
Sheets are in `review/` (`./dev.sh <times> <name>`; the model sheet of the new kit is described in pass 1).

## The four Wondenza rules, measured on the finished MP4

`python review/verify_rules.py renders/forget-final.mp4 renders/forget-clean.mp4` measures every rule from the pixels
and the audio of the MP4 itself. Output: `review/verify-rules-final.txt`. All 21 checks pass.

| Rule | Measured |
|---|---|
| 1. Title first | In frame 0: three lines ("WHY DO YOU FORGET / WHAT YOU WERE / ABOUT TO SAY?"), centres at x 471 / 470 / 470, white outline from y 843 to 1100 (the middle third is y 640-1280) and from x 71 to 871 (Shorts' clear box is x 48-888). The outline encloses 64,406 px whose median colour is the navy fill (20, 32, 77). The room has white trim of its own, so the title is found by its structure (white pixels within a stroke's width of the navy fill). Estimated opacity 1.00 to 3.5 s, then 0.91 at 3.6 s, 0.61 at 3.7 s, 0.23 at 3.8 s, 0.02 at 3.9 s; gone by 3.95 s (the fade runs 3.5-3.95 s, power1.inOut). Line 1 has no captions: the title is line 1. The line sizes (69 / 80 / 88 px) were set from the font's measured widths. |
| 2. Our audio | Twelve Fish clips, model `1d866ca2766944489ae05da868809c15`, engine `s2.1-pro-free`, speed 0.85 for every clip (`assets/voice/clips.json`, `vo_timing.json`); the key came from `FISH_AUDIO_API_KEY` and is in no file. Bed (sound effects + music) 8.4 dB under the voice while speaking (finish.py, two-pass measurement). Master -13.90 LUFS integrated, true peak -2.00 dBFS (ffmpeg ebur128 on the MP4; finish.py reports -13.90 / -1.96). |
| 3. Watermark | `tools/wondenza-audio/assets/Kaleida-Icon-GPT.png`, top right, in every film frame sampled (2, 12, 30, 45, 60, 70, 78.8 s). Opacity fitted from the pixels: 0.244-0.247. On the end card the corner matches the bundled card (mean difference 0.87 of 255): no watermark there. |
| 4. End card | `endcard.py` with its bundled `wondenza-endcard-final.mp4` and `like_subscribe.wav` (neither regenerated). Last word ends 78.53 s; the picture is frozen from 78.28 s, so 78.53-79.03 s is still (lossless snapshots from 78.28 s to 80.0 s are pixel-identical, `review/hold-snapshots.txt`; in the MP4 the hold differs from its reference frame by codec noise only: at most 3 px move by more than 25 levels; voice stem -78 dBFS in the hold); crossfade 79.03-80.53 s (0.49 film + 0.51 card at its midpoint); "Like and subscribe" found by cross-correlation at 80.738 s (expected 80.733 s, 0.2 s after the card is fully in); file ends 82.03 s with the 3.0 s card. |

Length 82.0 s: inside the 50 s - 1:50 range and under the 90 s reviewer cap.

## Pass 1: snapshots before rendering

The new kit (`lib/kit-mind.js`) was first drawn on a model sheet (the flat wide, the hook framing with a bubble, an
orb and the barking dog, the film strip, the glass head with the juggler and the cut-aways, the neuron loop and two
nerve cells, the stop room, the shelf, the lion, the sticky note, every icon, the block of flats, the cloud wipe).

| Scene | Problem | Fix |
|---|---|---|
| kit | The sofa's closed arm rolls hid the sitter from the chest down | Open arms: a padded arm on two wooden posts over an upholstered base, so the hip and thigh show |
| kit | Beyond the film strip the room and the sky still showed | The strip is now framed in black from edge to edge |
| kit | The dog's collar read as a blue block; the guard's dendrites poked through his hard hat | A curved collar with a tag; the guard keeps two side dendrites |
| hook | A second cat picture on the wall competed with the speech bubble; leaves at the top looked like a blot | A hanging planter instead; the top leaves removed |
| hook | The dropped ball was small and rolled out of frame | Ball radius 56; a slower roll |
| juggle | The juggler and his balls were tiny on a phone | The camera works at 2.3 on the stage; balls radius 44 |
| juggle | The first thought flew in from the edge of the screen | It rises from deep inside the brain, as the narration says ("your brain holds the thought") |
| neurons | The stopwatch sat on the caption line | Moved up and in (x 770, y 1120) |
| surprise | The control room in the stop system was too small to read | The dive goes to 7.2x |
| surprise | The frozen hand in the lens did not read as a hand over cookies | Redrawn larger: a sleeve, a hand with fingers, a plate of cookies; shake marks |
| savanna | The kit's dark foreground tufts looked like blots | Out-of-focus golden grass at the frame edges |
| savanna | The spear went through the hunter's head; the dinner thought sat on her face | The spear rests on her shoulder and lowers when she peers; the thought floats off with a thought-bubble trail |
| savanna | The lion showed in front of the ground as it rose | Clipped at the ground line |
| doorway | You strolled so slowly that you reached the doorway after the line about it | The walk is solved so you cross the cut on "room" (start x -371, pace 0.62); the camera is kept inside the flat |
| doorway | You and your friend overlapped in the kitchen | The friend stands further in (x 2060) |
| doorway | The scissors and the "?" were too small at the wide framing | Scissors at 3.2x with outlines; "?" at 190 |
| ending | The friend would have vanished from the armchair and reappeared at the door | The swap happens while the camera is on the neighbours (the flat is off-screen); the walk is solved from the doorway (x 1205) to the fridge (x 2150) on "forgets" |
| ending | Back home, the framing cut off your friend | A wider two-shot (0.74): you on the sofa, your friend in the doorway |
| ending | A fridge door and a facepalm happened off-screen | Removed; the cricket moved to the kitchen windowsill, in frame |
| all | Checker: the "Nerve" pill's pop-in overshoot crossed the Shorts top edge by 0.14 px | Every pill sits 8 px lower (bottom edge at y 400) |
| surprise | Checker: "WOOF!" and "ACHOO!" crossed the left edges; "ACHOO!" ran off the canvas during the push into your ear | Moved inward; "ACHOO!" fades as the camera whips |
| surprise | Checker: "BRAKE" touched the Shorts right edge | Meter at x 812 |
| tips | Checker: the circling "cat" words and the flying "CAT" note crossed TikTok's and Shorts' right edges | Circle radius 150; the note fades before it reaches the edge |
| ending | Checker: the "?" crossed TikTok's lower band; the wide-shot "Zzz" (24 px) and "!" read as text | Camera 70 px right; the two are marked as texture (84 px in the close-up) |
| kit | A `//` comment swallowed a closing brace in `kit-mind.js` and blanked every frame of one snapshot pass | Fixed; every scene script and the kit are now parse-checked with node before each snapshot |
| audio | The last two ball bounces would have sounded after the cut, inside the brain | Only the bounces before the cut get a sound and a note |
| audio | A 4.7 s klaxon sat under the narration | Three blasts (1.8 s); the beacon keeps spinning silently |

Checker (`npx hyperframes@0.9.56 check`, then `check --samples=150 --no-craft --no-contrast`): 0 errors and 0
warnings in both; contrast 25 of 25 text checks pass WCAG AA; 0 layout issues across 150 samples
(`review/check-default.txt`, `review/check-150.txt`). The title is marked `data-layout-allow-safe-zone` by `HE.title`
and measured above instead.

## Pass 2: the rendered MP4

| Check | Result |
|---|---|
| `verify_render.py` on the clean cut (`review/verify-clean.txt`) | 1080x1920, 60 fps, 4872 frames, 81.200 s; audio vs stems 0.0 ms; 0 black stretches; saturation at most 1.5 % (14.0 s); PASS |
| `frame_stats.py` (`review/frame-stats-clean.txt`) | 1 of 81 seconds over 70 % flat: second 26 (73.9 %), the thought-cloud cut into the dark neuron loop (by design); mean flat 39.9 %; median motion 4.64 |
| Seek order (`review/seek_check.sh`, `review/seek-check.txt`) | 13 fresh seeks in shuffled order against the MP4's frames: PSNR 36.9-43.2 dB, i.e. compression noise. Every scene is seek-safe |
| Cut frames (`review/cut-frames.jpg`) | All 7 cuts: the frame closes into a thought cloud with its trail of bubbles and opens from one on the next scene |
| Full film (`review/clean-sheet.jpg`, `renders/forget-final-contact.jpg`) | Every scene matches its snapshots; the watermark is on every film frame; the end card follows the crossfade |
| The hold (`review/hold-snapshots.txt`) | Lossless snapshots at 78.28-80.0 s are identical to the 78.53 s frame |
| finish.py report (`renders/forget-final.mp4.report.json`) | spec_ok true; film-frame PSNR 42.8 dB vs the clean cut (outside the watermark corner), card PSNR 45.8 dB vs the bundled card |

Sound, measured on the stems (I cannot listen in this sandbox):

| Check | Result |
|---|---|
| The two record stops ("it's gone"; the freeze frame) | Music RMS before / inside / after: -38.2 / silence / -37.4 dBFS and -39.7 / silence / -32.2 dBFS; the cricket in the first silence -32.4 dBFS |
| Cue onsets against their picture | Bonk 17.11 s, bark 29.69 s, "CHOO" 30.46 s, STOP button 34.86 s, brake squeal 39.19 s (cue 39.21), frame click 53.95 s, "huh?" 77.79 s (cue 77.81): all within 20 ms. The lion's growl swells in, so it has no sharp onset: -36 dBFS before, -22 dBFS during |
| After the last word | Nothing new starts; sound effects -41.7 dBFS in the hold (the room tone), the score's last chord rings into the card |
| Preview mix (`audio/mix.py`) | Voice -17.2, sound effects -24.1, music -28.8 LUFS; sum -14.0 LUFS, peak -1.8 dBFS; bed 9.6 dB under the voice. finish.py then sets the bed to 8.4 dB under the voice |

## Open checks (for the user)

- **Listen once.** I can't hear in this sandbox. The Fish voice, the sound effects and the score were checked by
  numbers only (above). The score and effects are synthesised in code (`audio/`); the jokes in them (the record stops,
  the cricket, the bonk, the brake squeal, the unfinished four-note call) are worth one listen.
- **End-card anchor.** The aligner puts the end of "why" at 78.28 s, but clip 12 stays above -42 dBFS until 78.48 s.
  finish.py got the clip's acoustic end (78.53 s, `assets/word_times_clips.json`), so the 0.5 s hold is real silence.
  The picture freezes at 78.28 s.
- **FFmpeg version.** The end-card step fails on FFmpeg 7.0.2, this sandbox's build (`setpts` drops the frame rate
  and `xfade` refuses it). The finish ran on FFmpeg 8.1.4 with the pack unmodified.
- **TikTok.** Shorts and Reels are clear, and so is every label on TikTok; only the title's three lines cross
  TikTok's narrower lower band (x 120-780). Shrinking it was rejected: the rule asks for big text.
- **The science is hedged on purpose.** The doorway effect did not replicate overall in 2021, only under load (hence
  "can" and "especially when you're busy"); the 2016 surprise study is correlational; how the front of the brain holds
  a thought is debated (SCRIPT.md).
- **Schematic pictures** (also in SCRIPT.md): the juggler, the loop of six cells and its one spark, the stop system as
  a control room with a button, the film strip, the stopwatch's short sweep.
- **Not run.** The Video Council (5/5) step from the template: the film-reviewer tool was reverted from `main`.
