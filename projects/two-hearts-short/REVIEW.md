# Self-review: Could 2 Hearts Make You Superhuman?

Two passes: snapshots of every scene before rendering, then checks on the rendered MP4 and the finished film.
Sheets are in `review/` (`<scene>-v1.jpg` is the first look, later versions the fixes; `./dev.sh <times> <name>`).

## The four Wondenza rules, measured on the finished MP4

`python review/verify_rules.py renders/two-hearts-final.mp4 renders/two-hearts-clean.mp4` measures every rule from
the pixels and the audio of the MP4 itself. Output: `review/verify-rules-final.txt`. All checks pass.

| Rule | Measured |
|---|---|
| 1. Title first | In frame 0: three lines, centres at x 486 / 485 / 487, white outline from y 849 to 1139 (the middle third is y 640-1280) and from x 91 to 883 (Shorts' clear box is x 48-888). Navy fill, thick white outline. Estimated opacity 1.00 to 3.5 s, then 0.62 at 3.7 s and 0.28 at 3.8 s; gone by 3.95 s (the fade runs 3.5-3.95 s, power1.inOut). Line 1 has no captions: the title is line 1. |
| 2. Our audio | Ten Fish clips, model `1d866ca2766944489ae05da868809c15`, engine `s2.1-pro-free`, speed 0.85 for every clip (`assets/voice/clips.json`, `vo_timing.json`); the key came from `FISH_AUDIO_API_KEY` and is in no file. Bed (sound effects + music) 8.4 dB under the voice while speaking (finish.py, two-pass measurement). Master -13.90 LUFS integrated, true peak -2.00 dBFS (ffmpeg ebur128 on the MP4; finish.py reports -13.85 / -1.95). |
| 3. Watermark | `tools/wondenza-audio/assets/Kaleida-Icon-GPT.png`, top right (x 830, y 30, 240 wide), in every film frame sampled (2, 12, 30, 45, 60, 72, 74.4 s). Opacity fitted from the pixels: 0.246-0.247. On the end card the corner matches the bundled card (mean difference 0.9 of 255): no watermark there. |
| 4. End card | `endcard.py` with its bundled `wondenza-endcard-final.mp4` and `like_subscribe.wav` (neither regenerated). Last word ends 74.659 s; still frame 74.659-75.159 s (every frame from the freeze at 74.467 s to 75.133 s differs by at most 0.04 of 255; voice stem -75 dBFS in the hold); crossfade 75.159-76.659 s (0.48 film + 0.52 card at its midpoint); "Like and subscribe" found by cross-correlation at 76.864 s (expected 76.859 s, 0.2 s after the card is fully in); file ends 78.17 s with the 3.0 s card. |

Length 78.2 s: inside the 50 s - 1:50 range and under the 90 s reviewer cap.

## Pass 1: snapshots of each scene before rendering

| Scene | Problem | Fix |
|---|---|---|
| hook | Captions for line 1 sat on top of the title | captions.html skips every chunk of line 1 (the title is line 1) |
| hook | The ACHOO burst covered the face | Moved to the upper left |
| hook | The title's outline reached x 893, past Shorts' right edge (888) | Title centre moved from x 496 to 486: outline now x 91-883 |
| hook, ending | The MYTH and NO stamps slammed in from 2.2x and crossed the Shorts and Reels bottom edge mid-animation | They now land from 1.5x and 1.6x |
| octopus | The octopus was small for a phone | Scale 1.55 |
| rescue | The two hearts touched; the room was empty | Hearts spaced apart; an IV stand, a plant and a lamp added |
| rescue | "1974" (150 px) started above Shorts' top edge | 130 px, lower |
| lungs | Cells and oxygen were too small to read | Cells r 46, oxygen 1.7x |
| lungs | "Red blood cell" (y 1300) and "x2 pump speed" (y 1400) were below Shorts' bottom edge (1248) | Moved above the capillary (y 980) and to y 640 |
| bajau | The diver swam at a wrong angle; the boat sat too low | Body angle 132 degrees; layout and boat height fixed |
| bajau | "+50%" crossed Shorts' right edge | Moved to x 680, 132 px |
| all | Top pills started at y 259-273, above Shorts' (288) and Reels' (269) top edges | Pills moved down to y 384-392 (anchor = their bottom edge) |
| trained | First layout: bottle grids behind the podiums and numbers colliding with the hearts | Rebuilt: glass podiums that fill with litre bottles, the hearts standing on top, counters above each heart |
| trained | The hearts floated: the vena cava stub hung below the apex | New `ivc` option in `HE.heart` (0.5 ends the stub level with the apex) |
| trained | The medal's star path threw a console error (polygon points used as a path) | Drawn as a `<polygon>` |
| trained | "litres" on screen, "liters" in the captions | "liters a minute", as narrated |
| trained | The trained heart's unit label appeared 0.77 s before the cut (checker: line_unread) | It shows with the counter, from the first bottle |
| calves | Long trousers hid the calves | `shorts` look in `kit-human.js` (bare knees and calves); its first version ended in round caps that read as knee pads, now cut straight |
| calves | The glow read as a ring on the shin | A gold heart icon on each calf, brightest as that foot pushes off |
| calves | The cutaway was small; the closed valves hid under the blood cells | Cutaway shown at 1.25x; valves drawn over the cells as cusps whose tips meet when closed |
| calves | frame_stats: seconds 62-63 over 70 % flat (the empty floor of the cutaway) | A lit floor in perspective with the leg's reflection |
| ending | The friend's flexing arm left the frame; the plane missed his head | Two-shot widened (camera 0.48x) and re-aimed; the plane flies from your hand to his head |
| ending | "Heart + calves" left the screen 0.73 s after appearing; the checker wants a film's last line held | The pill rises into the sky of the two-shot and stays to the end |
| captions | The last caption vanished 0.45 s after the last word, inside the end-card stillness | The last caption stays up and fades with the film into the card |
| kit-heart | Checker: three content_overlap errors on the title | They were the title's own drop-shadow copies; only those copies are marked `data-layout-allow-overlap` |

Checker (`npx hyperframes@0.9.56 check`, then `check --samples=150 --no-craft --no-contrast`): 0 errors in both
(`review/check-default.txt`, `review/check-150.txt`). Remaining warnings, all reviewed:

- `outside_safe_zone`, TikTok only: "100,000", "PROBABLY NOT", "Red blood cell", "+50% bigger spleen", "Second heart",
  "Calf muscle", "Vein". TikTok's clear area narrows to x 120-780 in its lower band. YouTube Shorts and Instagram
  Reels report nothing. The title is marked `data-layout-allow-safe-zone` and measured above instead: inside Shorts
  and Reels, but its two long lines cross TikTok's lower band. Shrinking it to fit TikTok was rejected because the
  rule asks for big text.
- Contrast 1.67:1 on the big "20": the checker reads the navy fill against the dark stadium and cannot see the 22 px
  white outline painted under it (the title style).
- `composition_file_too_large`: calves.html is 309 lines (two shots in one file). Left as is.

## Pass 2: the rendered MP4

| Check | Result |
|---|---|
| `verify_render.py` on the clean cut (`review/verify-clean.txt`) | 1080x1920, 30 fps, 2319 frames, 77.300 s; audio vs stems 0.0 ms; 0 black stretches; PASS |
| Saturation (share of pixels with saturation > 0.75 and brightness > 170) | Over the 7 % guide at 10.8 s (8.2 %, the orange octopus on the reef) and 67.5 s (7.6 %, the red cape). The 7 % rule comes from night scenes; both moments are brief. Left as is |
| `frame_stats.py` (`review/frame-stats-clean.txt`) | 3 of 77 seconds over 70 % flat: seconds 9, 15 and 58, the full-frame red of the heart wipe at a cut (by design). Was 5 of 77 before the calf floor |
| Seek order | 11 fresh seeks in shuffled order against the MP4's frames: PSNR 36.4-40.5 dB, i.e. compression noise. Every scene is seek-safe (`review/seek-check.txt`) |
| Cut frames (`review/cut-frames.jpg`) | All 7 cuts: the heart closes to red and opens on the next scene; nothing leaks through |
| Full film (`review/clean-sheet.jpg`, `renders/two-hearts-final-contact.jpg`) | Every scene matches its snapshots; the end card follows the crossfade |
| finish.py report (`renders/two-hearts-final.mp4.report.json`) | spec_ok true; film-frame PSNR 42.8 dB vs the clean cut (outside the watermark corner), card PSNR 45.7 dB vs the bundled card |

## Open checks (for the user)

- **Listen once.** I can't hear in this sandbox. The Fish voice, the sound effects and the score were checked by
  numbers only: word alignment 203 of 203, levels per scene, the 8.4 dB bed offset, loudness and peak, and no new
  sound after the last word. The score and effects are synthesised in code (`audio/`).
- **End-card anchor.** The aligner puts the end of "day" at 74.46 s, but clip 10 stays above -42 dBFS until 74.61 s.
  Anchoring on 74.46 would have left only about 0.33 s of silence before the crossfade, so finish.py got the clip's
  acoustic end instead (74.66 s, `assets/word_times_clips.json`). The picture freezes at 74.46 s.
- **FFmpeg version.** The end-card step fails on FFmpeg 7.0.2, this sandbox's build: `setpts` drops the frame rate
  and `xfade` refuses it. The finish ran on FFmpeg 8.1.4 with the pack unmodified. Anyone finishing with 7.0.x hits
  the same error.
- **TikTok.** Shorts and Reels are clear; TikTok's narrower lower band clips the title's long lines and a few labels.
- **Schematic pictures** (also in `SCRIPT.md`): the oxygen bar's values, the spleen inset (drawn at 1.5x the area),
  the bottles (one minute compressed into four beats), the hearts' faces.
- **Not run.** The Video Council (5/5) step from the template: the film-reviewer tool was reverted from `main`.
