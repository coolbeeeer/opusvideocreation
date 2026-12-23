# Review: Could We Live Inside a Hollowed-Out Asteroid?

## Carried over from the rogue-planet review

- Voice: the channel's explainer voice from the start (Fish 1d866ca2, s2.1-pro-free, pace 0.85), not the Flat 6
  horror voice.
- People: the channel's character rig (`RO.person`, the "you" look), not simplified figures.

## Script

- Line 4 was "And asteroids are packed with metal". Not every asteroid is metal-rich (most are carbon-rich C-types),
  so it now says "And many are rich in metal".
- The separate "catch" scene (the bag catching the rubble) was merged into the bag shot, so the wrap, spin, fly-out
  and catch play as one continuous move.

## Render v1 (frames checked against `review/verify-v1.txt` and `review/frame-stats-v1.txt`)

| Finding | Fix |
|---|---|
| Seconds 50-53 (Manhattan) flagged 87% flat: a small rubble pile in an empty frame for 3 s. The camera's 12x zoom also magnified the sky, so almost no stars were in view. | Bennu is drawn 1.8x its true size while it is alone on screen and shrinks to true scale as the camera lands; a width bracket ties it to the 0.5 KM WIDE pill; the sky zooms only 15% as much as Bennu's layer (it is far away), so the star field stays dense. |
| During the pull-back Bennu swung out to the left edge and back. | Bennu's screen position is interpolated in a straight line and the camera is solved from it. |
| At the end the 56 KM² pill sat on top of Bennu, so the speck that the whole comparison is about was hidden. | Bennu gets a ring and a BENNU pill; 56 KM² moved onto the middle of the unrolled floor; BENNU and MANHATTAN sit on one line. |
| The floor's roll appeared while the camera was still moving, as a large green box. | The floor unrolls once the pull-back has landed; the 56 KM² pill lands as the roll passes the middle. |
| Sound for the above | A pop for the BENNU pill, the unroll sound moved to the new start, the 56 KM² pop moved to its new time. |
| Second 25 flagged 72% flat with high motion. | Checked all ten sampled frames: it is the hard cut from the spin shot to the crack shot, which opens on one rock. No change. |
| A pale pointed shape beside the rock at the start of the crack and rubble shots. | It is a nebula wisp in the background passing behind the rock, not part of the rock. No change. |

## Render v3 (final)

- `review/verify-v3.txt`: 1080x1920, 30 fps, 1,980 frames, 66.000 s; -14.1 LUFS, peak -1.7 dBFS; MP4 audio against the
  stems 0.0 ms; no black stretches; RESULT PASS.
- `review/frame-stats-v3.txt`: seconds 50-53 still read 70-76% flat. The measure counts 48 px blocks with almost no
  variation, and this shot's night sky is a smooth gradient; the frames were checked by eye and have a large subject.
- Lint 0 errors, 0 warnings; `check` and `check --samples=150 --no-craft --no-contrast` both pass with 0 warnings.
- With the end card (`finish.py`): 67.09 s, -13.82 LUFS, true peak -1.93 dBFS, no correction needed. The three stems
  sum to the MP4's soundtrack within -28.6 dB once the MP4's 5 ms encoder delay is allowed for.
- I can't listen to audio. Levels, sync and the cue log were measured; the sound still needs a listen on headphones
  and a phone speaker.
