# Self-review: Why Do You Get Dizzy When You Stand Up Too Fast?

Two passes: snapshots of every scene before rendering, then checks on the rendered MP4 and the finished film.
Sheets are in `review/` (`<scene>-v1.jpg` is the first look, later sheets the fixes; `./dev.sh <times> <name>`).

## The four Wondenza rules, measured on the finished MP4

`python review/verify_rules.py renders/dizzy-final.mp4 renders/dizzy-clean.mp4` measures every rule from the pixels
and the audio of the MP4 itself. Output: `review/verify-rules-final.txt`. All 21 checks pass.

| Rule | Measured |
|---|---|
| 1. Title first | In frame 0: three lines ("WHY DO YOU GET / DIZZY WHEN YOU / STAND UP TOO FAST?"), centres at x 480 / 478 / 478, white outline from y 841 to 1084 (the middle third is y 640-1280) and from x 74 to 883 (Shorts' clear box is x 48-888). The outline encloses 62,427 px whose median colour is the navy fill (20, 32, 77). Estimated opacity 1.00 to 3.5 s, then 0.90 at 3.6 s, 0.60 at 3.7 s, 0.23 at 3.8 s, 0.02 at 3.9 s; gone by 3.95 s (the fade runs 3.5-3.95 s, power1.inOut). The room rolls during the head rush, so the opacity is measured from the title's own outline-to-fill contrast. Line 1 has no captions: the title is line 1. |
| 2. Our audio | Twelve Fish clips, model `1d866ca2766944489ae05da868809c15`, engine `s2.1-pro-free`, speed 0.85 for every clip (`assets/voice/clips.json`, `vo_timing.json`); the key came from `FISH_AUDIO_API_KEY` and is in no file. Bed (sound effects + music) 8.4 dB under the voice while speaking (finish.py, two-pass measurement). Master -13.90 LUFS integrated, true peak -2.00 dBFS (ffmpeg ebur128 on the MP4; finish.py reports -13.87 / -1.97). |
| 3. Watermark | `tools/wondenza-audio/assets/Kaleida-Icon-GPT.png`, top right, in every film frame sampled (2, 12, 30, 45, 60, 70, 72 s). Opacity fitted from the pixels: 0.246-0.247. On the end card the corner matches the bundled card (mean difference 0.87 of 255): no watermark there. |
| 4. End card | `endcard.py` with its bundled `wondenza-endcard-final.mp4` and `like_subscribe.wav` (neither regenerated). Last word ends 71.70 s; the picture is frozen from 71.40 s, so 71.70-72.20 s is still (lossless snapshots from 71.40 s to 73.0 s are pixel-identical; in the MP4 the hold differs from its reference frame by codec noise only: at most 61 px move by more than 25 levels, against 167,492 px in 0.1 s of real motion two seconds earlier; voice stem -81 dBFS in the hold); crossfade 72.20-73.70 s (0.49 film + 0.51 card at its midpoint); "Like and subscribe" found by cross-correlation at 73.905 s (expected 73.900 s, 0.2 s after the card is fully in); file ends 75.20 s with the 3.0 s card. |

Length 75.2 s: inside the 50 s - 1:50 range and under the 90 s reviewer cap.

## Pass 1: snapshots of each scene before rendering

| Scene | Problem | Fix |
|---|---|---|
| kit (model sheet) | The profile person cannot sit on a couch that faces the camera | The couch is drawn side-on (backrest at the left) with an ottoman |
| kit (model sheet) | The first vessel layout and the giraffe's legs did not read well | Both redrawn on the sheet before the scenes were built |
| brain, reflex | The glass brain's own face sat on top of the person's eyes | The brain has no face; the person's eyes spiral instead. The neck arteries now curve around the eyes |
| hook | Tunnel vision was too strong | Its strength is capped at 0.66 of the dizziness |
| hook, brain | The head-rush roll turned the pills with the room and pushed "Head rush" past the Shorts top edge | The roll and zoom move the picture only; pills and captions stay level |
| gravity | "½ liter" was a big number over the face | A measuring jug card at the top left that fills as the veins swell |
| gravity | The artery lens, the gauge and the caption line competed for the same space | Both kept above y 1155; the lens closes before the gauge opens |
| gravity | Crash: no "slate" pill colour in the kit | `kit-dizzy.js` defines it |
| reflex | One pill carried two ideas | Split into "Heart beats faster" and "Vessels squeeze" |
| all | Pill placement | Every top pill at x 496 with its bottom edge at y 392 (inside Shorts and Reels), one idea each |
| giraffe | A drinking pose needed the body to drop | The giraffe browses at an acacia and lifts its head |
| voice | The aligner's times for "like compression socks" were off | Three word times re-measured from the energy envelope (59.01-60.46 s) |
| all | Checker: `gsap_callback_dom_measurement` (paths measured every frame) | `DZ.poly` and points sampled once at build time |
| gravity, reflex, tips | Checker: "½ liter", the chart's "30 s" and the tips card crossed TikTok's lower band | Moved inside |
| reflex | "bpm" was 26 px | 30 px |

Second round, from the 150-sample check (`review/flagged-v1.jpg`, `flagged-v2.jpg`, `fix-v1.jpg` to `fix-v4.jpg`):

| Scene | Problem | Fix |
|---|---|---|
| gravity | The artery lens (x 580-1020) and its "z"s and the "Not tight yet" pill crossed Shorts' right edge (888) | The lens moved left of the body (x 104-496) and the camera slides the body right to make room; the gauge opens in the same place. The leader runs from the lens rim along the line to the artery |
| reflex | The squeeze lens (x 580-1000) sat in the Shorts button column (no text, so the checker could not see it) | It sits over the left arm (x 66-458); the camera pulls back with the body right of centre, then re-centres for the chart |
| reflex | The beat counter rode up from the bottom of the frame while the camera came down from the brainstem; its "bpm" crossed TikTok's lower band | It pops in as the camera settles on the heart, left of the heart; the number is right-aligned so "108" keeps a gap before "bpm"; it fades when the camera pulls back |
| reflex | The chart's "30 s" crossed TikTok's lower band during the pop-in overshoot | Chart 560 px wide (was 600) |
| brain | The share panel reached x 920 and touched the caption line | x 90-880, ending 43 px above the captions |
| gravity | Checker: `rotation_pivot_drift` on the gauge needle | The needle pivots on its hub by design (its bounding box swings); marked `data-layout-allow-orbit` |
| hook, brain | Checker info: the rolled picture overflows its box | Intended (the roll overscans); marked `data-layout-allow-overflow` |
| audio | The lens sounds were panned right | Panned left with the lenses |

Checker (`npx hyperframes@0.9.56 check`, then `check --samples=150 --no-craft --no-contrast`): 0 errors and
0 warnings in both; contrast 21 of 21 text checks pass WCAG AA; 0 layout issues across 150 samples
(`review/check-default.txt`, `review/check-150.txt`). The title is marked `data-layout-allow-safe-zone` by
`HE.title` and measured above instead.

## Pass 2: the rendered MP4

| Check | Result |
|---|---|
| `verify_render.py` on the clean cut (`review/verify-clean.txt`) | 1080x1920, 60 fps, 4464 frames, 74.400 s; audio vs stems 0.0 ms; 0 black stretches; saturation at most 2.3 % (35.2 s); PASS |
| `frame_stats.py` (`review/frame-stats-clean.txt`) | 0 of 74 seconds over 70 % flat (mean 45.7 %); median motion 2.36; seconds 71-73 have motion 0.00 (the hold) |
| Seek order (`review/seek_check.sh`, `review/seek-check.txt`) | 12 fresh seeks in shuffled order against the MP4's frames: PSNR 31.9-40.4 dB. The lowest, 12.3 s, is a fast tilt; its best match is the same frame (neighbours score lower), so it is compression, not a seek fault (`review/seek-diff-12.3.jpg`). Every scene is seek-safe |
| Cut frames (`review/cut-frames.jpg`) | All 7 cuts: the lids close to a slit and open on the next scene; captions stay over the lids |
| Title frames (`review/title-frames.jpg`) | 0.0-3.8 s: the title stays level and centred while the room rolls behind it |
| Full film (`review/clean-sheet.jpg`, `renders/dizzy-final-contact.jpg`) | Every scene matches its snapshots; the watermark is on every film frame; the end card follows the crossfade |
| The hold (`review/hold-snapshots.txt`) | Lossless snapshots at 71.40-73.0 s are identical to the 71.7 s frame |
| finish.py report (`renders/dizzy-final.mp4.report.json`) | spec_ok true; film-frame PSNR 44.8 dB vs the clean cut (outside the watermark corner), card PSNR 45.4 dB vs the bundled card |

Preview mix before the finish (`audio/mix.py`): voice -17.2, sound effects -23.6, music -28.7 LUFS; sum -14.0 LUFS,
peak -1.7 dBFS; bed 8.8 dB under the voice while speaking. finish.py then sets the bed to 8.4 dB under the voice.

## Open checks (for the user)

- **Listen once.** I can't hear in this sandbox. The Fish voice, the sound effects and the score were checked by
  numbers only: word alignment 209 of 209, the levels, the 8.4 dB bed offset, loudness and peak, and no new sound
  after the last word. The score and effects are synthesised in code (`audio/`). The loudest bed moment is the head
  rush (about -17 dBFS at 2.5-4.2 s, under the title, where the room goes muffled and your pulse thumps).
- **End-card anchor.** The aligner puts the end of "couch" at 71.40 s, but clip 12 stays above -42 dBFS until
  71.65 s. finish.py got the clip's acoustic end (71.70 s, `assets/word_times_clips.json`), so the 0.5 s hold is
  real silence. The picture freezes at 71.40 s.
- **FFmpeg version.** The end-card step fails on FFmpeg 7.0.2, this sandbox's build (`setpts` drops the frame rate
  and `xfade` refuses it). The finish ran on FFmpeg 8.1.4 with the pack unmodified.
- **TikTok.** Shorts and Reels are clear, and so is every label on TikTok; only the title's three lines cross
  TikTok's narrower lower band (x 120-780). Shrinking it was rejected: the rule asks for big text.
- **Frame 0.** Your raised phone is mostly behind the title in the first frame; it peeks out as your thumb scrolls.
- **Schematic pictures** (also in `SCRIPT.md`): the pressure curve's depth, the beat counter's numbers, the faces on
  the muscle cells, the growth spurt, the giraffe's socks.
- **Not run.** The Video Council (5/5) step from the template: the film-reviewer tool was reverted from `main`.
