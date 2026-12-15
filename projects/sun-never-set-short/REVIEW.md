# Review: What If the Sun Never Set?

## Carried over from earlier reviews

- Voice: the channel's explainer voice from the start (Fish 1d866ca2, s2.1-pro-free, pace 0.85), not the Flat 6
  horror voice.
- People: the channel's character rig (`RO.person`, the "you" and "friend" looks), not simplified figures.

## Script

- "Almost no spin", not "no spin": the Sun can only stay put if Earth still turns once a year.
- "Many plants" and "some would never flower": only short-day plants need long nights to flower.
- "A winter with no end", not a figure: in the tidally locked Earth model the winds keep the night side near -33 °C.
- "Might be one" and TIDALLY LOCKED?: Proxima b's rotation is not confirmed.

## Pass 1: snapshots of each scene before rendering

| Scene | Problem | Fix |
|---|---|---|
| hook | The town's houses had snow on their roofs (the rogue-planet kit's house) and sat behind the character. | A new snow-free `SN.house`; the town moved to the far hills either side. |
| halves | The night side's frost was a band set back from the day-night line, so it read as a second terminator. | The frost now follows the shadow exactly. |
| plants | Nothing moved: a script error (`RO.back` does not exist) stopped the scene at its first frame. | `RG.back`. Found with `hyperframes check` (runtime console error). |
| sleep | The melatonin bubbles and the Zs sat on the screen layer while the camera drifted, so they slid off the head. | Placed through the camera each frame. |
| ring, share | The Sun was half off the left edge; the beach parasol was a fan of triangles. | The Sun moved in; a proper striped dome parasol. |
| turn, wind | Earth was small in the orbit shot; the side-on Earth still showed today's continents. | A bigger Earth; the wind shot uses the no-spin geography. |

## Checks

| Finding | Fix |
|---|---|
| Labels at y 1470-1720 (ENDLESS NIGHT, COLD WINDS, SAME FACE TO THE SUN, ONE GIANT CONTINENT, ONLY IN THE DARK, PROXIMA b) sat below YouTube Shorts' clear area (it ends at y 1248) | All labels moved into the upper band; centred on x 504. |
| The title's first and last words touched TikTok's left and Shorts' top edges | Title at 94 px from y 440. |
| SAME FACE TO THE SUN (1.1 s), ONLY IN THE DARK (0.8 s), the red-dwarf label (0.8 s) and the closing label (1.0 s) left the screen before they could be read | Each comes in earlier (on the first word of its idea) and stays; the Proxima flip pill became two pills. |
| ENDLESS NIGHT a few pixels past Shorts' right edge | Moved in and made slightly smaller. |

After the fixes: lint 0 errors, 0 warnings; `check` and `check --samples=150 --no-craft --no-contrast` both pass with
0 warnings.

## Render v1

- `review/verify-v1.txt`: RESULT PASS. `review/frame-stats-v1.txt`: seconds 53-55, 58-59 and 69 more than 70% flat:
  the twilight scenes (ring, share) had a plain green foreground under the horizon.
- Fix: `SN.meadow` adds grass tufts lit from the Sun's side, flowers and pebbles to those foregrounds (and to the
  shore), and the shore shot gets a small boat on the sea; the ocean blue was calmed a little.

## Render v2 (final)

- `review/verify-v2.txt`: 1080x1920, 30 fps, 2,244 frames, 74.800 s; -14.0 LUFS, peak -1.6 dBFS; MP4 audio against the
  stems 0.0 ms; no black stretches; RESULT PASS.
- `review/frame-stats-v2.txt`: 0 seconds more than 70% flat (mean 58.1%).
- Voice against effects plus music (above 150 Hz, while speaking), per scene: 6.7 to 11.3 dB before the night winds
  were turned down; every scene keeps the voice on top.
- With the end card (`finish.py`): 75.92 s, -13.87 LUFS, true peak -1.90 dBFS, no correction needed. The stems sum
  to the MP4's soundtrack within -25.7 dB once the MP4's 5 ms encoder delay is allowed for. End-card frames:
  `review/final-end.jpg`.
- I can't listen to audio. Levels, sync and the cue log were measured; the sound still needs a listen on headphones
  and a phone speaker.
