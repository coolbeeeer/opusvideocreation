# Pitfalls from earlier films

Each of these happened at least once. The repo's `docs/09-pitfalls.md` and each film's `REVIEW.md` have the details.

## Script and voice

- The wrong voice: the rogue planet film's first cut used the Flat 6 horror voice and had to be re-recorded. Check
  `film.json`'s `fish_model` before recording.
- Fixed-time events broke when the voice changed. Key every picture and sound event to a word.
- `at("but")` found an earlier "but"; `at("but", 2)` fixed it.
- Whisper heard "R.E.M." as "rim" and squeezed words after pauses into about 20 ms, so captions came late. Change the
  written form, or hand-fix the times in `align.py`'s `FIX` table.
- Claims stronger than the evidence ("packed with metal") were softened in the line ("many are rich in metal").
- One continuous action belongs in one scene: the asteroid film merged its "catch" scene into the bag shot.

## Characters

- Dot-eye simplified figures were rejected. Use the rig.
- Separately drawn side views changed the person. Turn the front head (`KO.profile`) and check a turnaround sheet.
- A phone faced the camera with the hand over its screen. Show its back, grip its lower half, light the face.
- Notes, hands, bursts and pills covered faces.
- At phone size a thumbs-up read as a pointing finger, a gloved hand with a syringe as a clamp, and an angry mouth as
  a smile.
- A crowd vanished because the scene set a transform the rig overwrites every frame (use `RO.mini().place()`). Zs
  drawn on the screen layer slid off a sleeping head as the camera drifted (place them through the camera).
- Heads of 60 px with an empty lower frame: make characters bigger and fill the frame.

## Layout and labels

- Labels at y 1300-1720 sat below the Shorts area, which ends at y 1248. Keep them in the upper band.
- Wide titles centred on x 540 crossed the Shorts box's right edge (x 888). Centre near x 504 and measure.
- A pill's pop-in overshoot crossed the top edge by a fraction of a pixel. Keep the top edge below y 300.
- Scale-ins and camera pushes carried text out of the box. Start stamps from 1.5x, not 2.2x.
- Pills left after 0.7-1.1 s, too fast to read. Bring each in on the first word of its idea and hold it 2 s or more.
- Pills must leave before a wipe closes (found in the dog film's frames either side of its cuts).
- Type under 28 px fails the checker. "≈" and Greek letters render blank in Nunito.

## Composition and motion

- Flat frames are the most common render finding. Fixes that worked: textured backgrounds, dust and motes, denser
  stars sized to the camera's reach, grass tufts and flowers in foregrounds, a near layer of dark shapes, a bigger
  subject.
- A small subject alone in an empty frame (Bennu measured 87 % flat): draw it bigger while it's alone.
- Shapes read as other things: sine-wave snowbanks as sea, a round window as a porthole, an orange band as lava, a
  frost band as a second terminator. Blob continents read as no real place.
- A pull-back swung the subject out to the edge. Interpolate the subject's screen position in a straight line and
  solve the camera from it, and let reveals wait until the move lands.
- The camera jumped at a cut. Start each scene where the previous one left the camera.
- Saturated pixels at 9-11 % of the frame (the rogue planet film): calm the brightest colour.

## Scene code

- A missing helper (`RO.back` instead of `RG.back`) froze a scene at its first frame. `check` shows the console error.
- A `//` comment swallowed a closing brace and blanked a whole snapshot pass.
- A JavaScript remainder of a negative number gave negative radii. Wrap values into 0..1.
- A value set after the `update()` that reads it showed the previous frame's value, and the starting value on a
  fresh seek (44 % of pixels differed). Set every number first.
- A clock tween redrew before the tweens it read. Redraw from `tl.eventCallback("onUpdate", ...)`.
- Overlapping tweens on one property seeked differently from playback. Use keyed values (`RO.keys`).
- An element hidden with `opacity: 0` stayed hidden because its entrance tween animated only `scaleX`.
- SVG ids clash across scenes. Prefix them.

## Sound

- The old films synthesised everything; the user now wants Openverse recordings only.
- Effects masked the voice: pull them down 3-6 dB, let a sparkle bloom as the word ends, shorten long sounds (a 4.7 s
  klaxon became three short blasts), and drop sounds that start right after a cut.
- Music candidates failed for having no fade-in, being too quiet and uneven, being nearly mono with a 60 Hz hum, or
  having a choir-like "chorus" in the description.
- Openverse listed a sound as CC BY 3.0 while its Freesound page showed 4.0: credit the page's version.

## Render and finish

- The repo's end-card tool fails on FFmpeg 7.0.x (`setpts` drops the frame rate and `xfade` refuses the input). Use
  the patched copy (`references/setup.md`).
- Whisper ended the last word early, which moved the end card's hold. Check `last_word_end`.
- A reply line landed after the end card had started. The last gag lands before the crossfade.
- `frame_stats.py` once squashed vertical films; it keeps the aspect ratio now, so older flat-second counts are low.

## Sandbox and git

- Background jobs and dev servers die; renders run in the foreground with a timeout.
- The image reader caches by path and often fails on the first read of a new image.
- `git push` has failed with "No user principal found": commit locally and tell the user.
- `git add -A` would sweep other branches' untracked project folders into the commit.
