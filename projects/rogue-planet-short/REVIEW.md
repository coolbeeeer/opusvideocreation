# Review: Could We Survive on a Rogue Planet With No Sun?

Two passes, then the user's eye. An agent can't watch or listen, so everything below is measured or read from
still frames.

## Revision 2 (the user's review of v1)

- **Wrong voice.** v1 used the Flat 6 horror voice (ef9c79b6, s3-pro-free), taken from the session prompt written for
  this film. The channel's explainer Shorts (mosquito, dog bite, memory, cringe, quantum immortality) all use Fish
  1d866ca2 ("Modern Tech Storyteller") on s2.1-pro-free at pace 0.85. All 17 lines were re-recorded with that voice and
  request; 191 of 191 words aligned. The film went from 88.6 s to 77.7 s (78.6 s with the end card), and every scene,
  cue and score change follows the new word times.
- **Wrong characters.** v1 drew people as simplified figures with dot eyes. They are now the channel's character rig
  (`RIG.person`, the same one as the earlier Shorts) through `RO.person`: the "you" look in the teal hoodie in the
  rogue, food and cover shots (rubbing their hands in the cold, worried brows, breath puffs beside the face), and the
  rig's other looks living in the underground city (one waves on "homes", one looks up at the grow lamps, ours steps
  out of the lift when it lands).
- Fixed with it: the city's lift, depth counter, camera and GEOTHERMAL HEAT pill were on fixed times from the old
  voice; they now come from the words ("homes", "powered"), in the picture and the sound. The deep-ice booms are
  placed as fractions of the time to "solid". The two vents pills now stack so the last one holds over 2 s.

## Pass 1: snapshots of each scene before rendering

| Scene | Problem | Fix |
|---|---|---|
| core | The comparison bars never showed: `at("but")` found the "But" of line 10, so the bars faded out at 0.8 s. | `at("but", 2)`. |
| core | Once visible, the sunlight bar overlapped the top of the planet. | The camera pulls back and drops the planet below the bars while they are up, then settles for MILLIONS OF YEARS. |
| food | The sheep's collapse rotated it onto the plant; the arrows were 44 px long and almost invisible; the lower half was flat white. | The sheep now folds its legs and lies down in place (no rotation); the labels sit above the three with real arrows between them (PLANTS -> ANIMALS -> US); layered snowbanks, distant hills with pines, dead grass and footprints. |
| year | The four houses overlapped; the lower frame was flat white; the thermometer was small. | Three spaced houses plus a smaller back row, a street lamp that goes out, snowbanks and edge pines; a taller thermometer. |
| deep | At the end the frame was almost all flat white-lilac ice and the fish disappeared. | Translucent blue ice coloured by depth, growth bands, bubbles; each fish stays visible under a frosty glaze where it was caught; sea-floor sponges; a small shake on "solid". |
| air | Empty once the molecules landed. | Snow keeps falling after "falls"; a foreground drift. |
| city | The people were missing (the scene set the figure's inner transform, which the figure itself overwrites each frame); the entrance dome was hidden by its own glow; the cavern was a flat dark blob. | Figures are placed with `RO.mini().place()`; the dome is drawn over its glow with a snow cap; the cabin waits in the shaft; a taller cavern with four ledges, carved homes in two tones, hanging lamps, string lights, potted trees, eight walking people, the reactor and a glass greenhouse. |
| hydro | The heat "arrows" looked like hanging canes and started inside the rock; the rock was flat purple; the labels covered the vents. | Heat as wavy arrows with heads that travel up out of the rock, through the vents and the ocean, and turn back down under the hydrogen; H2 molecules drift in the blanket; banded rock with glowing cracks; layers moved up so every label clears the vents. |
| vents | Tube worms as big as the chimneys; plumes were dark circles on a dark sea; the lower 40% empty. | Smaller worm thickets at the chimney feet, smoke columns lit warm at the mouth, mussel beds and bacterial mats, small pale fish further back, a nearer ledge of sea floor. |
| ending | A round window in the planet read as a porthole. | A wedge cut-away (ice shell, ocean with living lights, rock, warm core) and a magnifier with three glowing microbes that light up and blink on "alive". |
| all | Snowbanks first came out as regular sine waves (they read as sea). | `RO.snowbank` draws broad, uneven drifts: a back row in the shade tone, a front row with a soft gradient and a lit rim. |

Checker (`npx hyperframes@0.9.56 check`, then `check --samples=150 --no-craft --no-contrast`):

| Finding | Fix | After |
|---|---|---|
| EARTH'S OWN HEAT / SUNLIGHT outside TikTok's left edge | Bars start at x 150 | clean |
| Closing line HYDROTHERMAL VENTS on screen 1.77 s | The pill comes in on "hot" | clean |
| PLANETS, PASSING STAR, PLANTS, HYDROTHERMAL VENTS outside TikTok's left or lower-right edge | Title and pills centred on x 504; the food chain moved right; PASSING STAR kept in the upper band | clean |
| rotation_pivot_drift on things that travel while they turn (molecules, flakes, fish, H2, microbes, the plant, sheep, people, arrows, worms) | Marked `data-layout-allow-orbit` (their centres are meant to move) | clean |

Final: lint 0/0, check passed with 0 warnings, the 150-sample check passed with 0 warnings.

## Pass 2: the rendered MP4 (v1 `renders/rogue-v1.mp4`, then v2 `renders/rogue-v2.mp4` with the new voice)

| Check | Before | Fix | After |
|---|---|---|---|
| Saturated pixels (verify_render) | 10.6% and 9.4% in the hydrogen cross-section (over 7%) | Calmer ocean blue | all under 7% |
| frame_stats: seconds over 70% flat | 11 of 88 (week, core) | A bigger Earth in the week scene; denser stars and nebula behind the core | 1 of 88 (the first second) |
| The first second | 71.7% flat (planets still fading in) | More planets on screen from frame 0 | 0 of 88 |
| Seek order: 6 frames from the MP4 against fresh seeks | | | mean difference 1.4-1.7 of 255, under 0.1% of pixels differ by more than 40 (compression only) |
| Sync, loudness | | | MP4 audio vs stems 0.0 ms; -14.1 LUFS, peak -1.6 dBFS; no black stretches |
| v2 (new voice) | | | 77.7 s, sync 0.0 ms, -14.0 LUFS, peak -1.8 dBFS, 0 of 77 seconds over 70% flat, seeks match (mean difference 1.5-1.7 of 255) |

Measurements: `review/verify-v1.txt`, `review/frame-stats-v1.txt`, `review/seek-v1.txt`, and the `-v2` versions.

## Sound (measured, not heard)

- Above 150 Hz, while the voice speaks, the effects sit 10-22 dB under it in most scenes and the effects plus music
  7-10 dB under it in the busiest (shrink, ending, fling). The falling tone in "shrink" and the whooshes in the ending
  were pulled down 3-6 dB to get there; the sparkle on "alive" now blooms as the word ends instead of on top of it.
- The music stops on "solid" (about -45 dB for a second) and holds only one high glass tone while the air freezes.
- Final with end card (`renders/rogue-final.mp4`, v2): 78.64 s, -13.88 LUFS, true peak -1.95 dBFS, no correction
  needed. The stems add back up to the MP4's soundtrack to -29 dB (AAC and the master limiter).
- v2: above 150 Hz, voice over effects plus music is 7.8-17.8 dB by scene (fling the tightest, after its two whooshes
  came down 3 dB for the faster line).

## Still to judge by ear

- The balance of the wind and ice beds under the voice in "year" and "food", and whether the city's groove is too
  busy under lines 12-13.
