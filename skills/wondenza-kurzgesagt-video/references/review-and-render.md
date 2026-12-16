# Review, checks, render, verification

You review by looking at stills and measuring files. Every scene goes through the snapshot loop at least twice, and
the film through the render loop at least once more after the first render.

## Snapshots, before rendering

- `python snap.py hook:0.5,2 turn:1,3.5` renders the named scenes at those times (seconds inside each scene) into
  `.snaps/dev/<scene>@<t>.png` plus `.snaps/dev/sheet.jpg`, prints page console errors, and restores `index.html`.
  Pick the beats you just built (each trigger word, each cut), not evenly spaced times.
- Look at the full-size PNGs, not only the sheet. Copy each one to a new name in `/projects/sandbox/scratch/` before
  opening it (first reads of new images often fail, and viewers cache by path).
- Ask three questions and write the answers in `REVIEW.md`:
  - **Too faint?** Dark on dark, a flash washing the frame grey, a label on a busy area.
  - **Too small?** The first pass always is. Measure sizes in pixels against the frame.
  - **Wrong?** Something poking through, a hard edge, a background not covering a camera move, a pivot in the wrong
    place, an empty first or last frame, a shape that reads as something else (snowbanks that read as sea, a band of
    frost that reads as a second terminator).
- Faces at full size: eyes, nose and mouth on one head angle, nothing covering them.
- Compare each scene with the best earlier film (`/projects/sandbox/deliverables/sun-never-set-short/`,
  `asteroid-home-short/`, `rogue-planet-short/`) and fix anything emptier or flatter.

## Checks: 0 errors and 0 warnings

```bash
npx --yes hyperframes@0.9.56 lint
npx --yes hyperframes@0.9.56 check
npx --yes hyperframes@0.9.56 check --samples=150 --no-craft --no-contrast
```

The default `check` tests the safe areas at only 9 moments. The 150-sample run catches labels that are outside the box
for a second or two. `check` also reports page console errors; fix those first.

## Render

```bash
npx --yes hyperframes@0.9.56 render --fps 30 --quality delivery --workers auto -o renders/<prefix>-v1.mp4
```

Run it in the foreground with a timeout of at most 1800 s. The output is H.264 High, yuv420p, AAC 48 kHz stereo.

## Verify on the MP4

```bash
python ../../tools/verify_render.py renders/<prefix>-v1.mp4 --stems assets --fps 30 --duration <film s> \
  --sheet renders/<prefix>-contact.jpg --every 3.0 | tee review/verify-v1.txt
python ../../tools/frame_stats.py renders/<prefix>-v1.mp4 | tee review/frame-stats-v1.txt
```

- `verify_render.py` must end with `RESULT PASS`: 1080x1920, 30 fps, frames = fps x duration, about -14 LUFS, peak at
  or below -1.5 dBFS, the MP4's audio against the stems at 0.0 ms, no black stretches.
- The `frame_stats.py` gate: mean flat at most 52 %, no second over 65 % flat, median motion at least 1.0. Look at
  every second it flags.
- Look at the contact sheet, and at the frames on both sides of every scene cut: nothing empty at a cut, and match
  cuts matching in orientation and scale.
- Seek check: compare a few frames decoded from the MP4 with fresh snapshots at the same times. A large difference
  means a value is read before it is set, which no checker catches.
- Optional speech check: transcribe the final and confirm every line plus "Like and subscribe".
- Fix what you find, render v2, and verify again. Keep each version's `verify-vN.txt` and `frame-stats-vN.txt`.

## `REVIEW.md`

1. **Carried over from earlier reviews**: the voice, the characters and the channel rules this film follows.
2. **Script**: the hedges and wording choices made for accuracy.
3. **Pass 1, snapshots of each scene before rendering**: a table of scene, problem and fix.
4. **Checks**: each checker finding and its fix, then the final lint and check results.
5. **Render vN**: the verify numbers, the frame stats, the mix levels and per-scene margins, and the final with the end
   card (length, LUFS, true peak).
6. **Open checks**, one bullet each, never dropped because they are awkward. Always include: "I can't listen to audio;
   the sound needs a listen on headphones and a phone speaker."

Each revision the user asks for gets its own section: their notes, what changed, and the numbers before and after.
