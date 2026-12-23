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

## Render v2 (first delivery, replaced by v3)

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

## v3: Openverse sound and a visual upgrade (the user's notes on v2)

The user's notes: all music and sound effects from Openverse (CC0 or CC BY only, real recordings, music that matches
the film, the bed about 8.4 dB under the voice, -14 LUFS), and "the visuals are too bad, upgrade it". Both are now
channel rules: `docs/13-openverse-audio.md` and `docs/14-visual-quality-bar.md`.

### Sound

| Before (v2) | After (v3) |
|---|---|
| A synthesised score made in code | "Endless Twilight" by Free Sound Lab (CC BY 3.0, Jamendo): a slow, wistful electronic piece, warm and a little sad, for an endless sunset. For the harsh middle (the baking day side, the winds, the frozen night, film 20.5-33.7 s) it crossfades to "Tension Drones" by Vospi (CC0, Freesound), then back. |
| 17 CC0 recordings plus synthesised pops, whooshes, chimes, booms, sweeps and the space tone | 30 Openverse recordings, nothing synthesised: mouth pops, index-card flips, rope swishes, wine-glass tings, a concert bass drum, a doorstop spring, a prize wheel winding down, a door latch, a cymbal swell, glass taps, a fizzing tablet, plus the beds (crickets, birdsong, cicadas, desert wind, a nor'easter, river rapids, lake ice, a calm shore, room tone). |
| Music about 6 dB under the voice | 8.4 dB under the voice while speaking (RMS), effects 11.7 dB under; ducking 3.3 dB on average. |

- Licences: every item checked on its Openverse record and on its source page. The two RHumphries sounds now show
  CC BY 4.0 on Freesound (Openverse still lists one as 3.0); both are credited as 4.0.
- Candidates rejected: three other main beds (no fade-in; too quiet and uneven; nearly mono with a 60 Hz tone) and two
  other tension beds. The deleted candidates are out of the credits.
- `audio/mix.log`: voice -17.5 LUFS, sfx -23.9, music -23.1, sum -14.0 LUFS, sample peak -1.8 dBFS. Voice against
  effects plus music, per scene, while speaking: at least 6.5 dB (the setting scene), more everywhere else.

### Picture

| Scene | v2 | v3 |
|---|---|---|
| all globe shots (halves, turn, oceans, wind, ring) | Blob continents on a small globe in an empty frame | A real Earth (`SN.earth`): Natural Earth 1:50m coastlines (public domain) in orthographic projection, with deserts, forests, ice caps, shallow-water rims, swirled clouds, city lights on the night side, a soft terminator and a sun glint. It fills the frame or is cropped by it. The no-spin land belt is drawn on the same globe. |
| hook, bake, setting, plants, share | Plain grounds and skies with empty corners | A dark near layer cropped by the frame in all five (`SN.frame`: grass, leaves, rocks); sun rays (`SN.rays`) and drifting dust motes (`SN.motes`) in hook, bake and setting. |
| ring, share (the twilight ring) | One row of houses | A back row of houses, a windmill, chimney smoke, haze and boats on the sea (`SN.twilight`). |
| night | A frozen sea under stars and an aurora | Adds the Milky Way, icy mountains, a frozen lake that reflects the aurora and cracks on "sink", and a cabin with a lit window and smoke. |
| sleep | The bedroom from above, bed only | Adds a bookcase, a plant, slippers and a cat asleep on the bed; motes in the light. |
| proxima | Red dwarfs without visible light | Rays from Proxima Centauri. |

### Render v3 (final)

- `review/verify-v3.txt`: 1080x1920, 30 fps, 2,244 frames, 74.800 s; -14.1 LUFS, peak -1.6 dBFS; MP4 audio against the
  stems 0.0 ms; RESULT PASS.
- `review/frame-stats-v3.txt` against v2: mean flat 58.1% -> 42.5%, the flattest second 69.4% -> 56.4%, median motion
  0.47 -> 1.06. The new gate (mean flat at most 52%, no second over 65%, median motion at least 1.0) passes.
- Before rendering: lint 0 errors, 0 warnings; `check` and `check --samples=150 --no-craft --no-contrast` pass with 0
  warnings.
- With the end card (`finish.py`): 75.92 s, -13.9 LUFS, true peak -1.8 dBFS, no correction needed.
- The cover (`renders/sun-cover.jpg`) was re-rendered with the new kit: rays, the twilight village with the windmill,
  smoke and boats.
- I can't listen to audio. Levels, sync and the cue log were measured; the sound still needs a listen on headphones
  and a phone speaker.
