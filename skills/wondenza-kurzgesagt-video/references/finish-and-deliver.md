# Finish, deliver, report

## End card and watermark

```bash
WONDENZA_AUDIO=/projects/sandbox/scratch/tools/wondenza-audio python finish.py renders/<prefix>-vN.mp4 renders/<prefix>-final.mp4
```

- `finish.py` holds the last frame 0.5 s after the last word, crossfades over 1.5 s into the 3.0 s Wondenza card,
  plays "Like and subscribe" 0.2 s after the card is fully in, adds the 25 % eye watermark at the top right on the
  film's frames only, and masters to -14 LUFS.
- Read `renders/<prefix>-final.json`: `total` must be 100 s or less, and `gain_db` and `correction_db` should be small.
- Check `last_word_end` against the audible end of the last word in `assets/vo_raw.wav`. Whisper has ended last words
  0.2-0.4 s early, which starts the hold and the crossfade too soon. If it did, fix the word's end in `align.py`'s
  `FIX` table, run `align.py`, then `finish.py` again.
- The last gag must land before the crossfade starts.
- Measure the final:
  `ffmpeg -hide_banner -i renders/<prefix>-final.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12`. Earlier finals
  measured -13.8 to -14.0 LUFS with a true peak of -1.65 to -2.0 dBFS.
- Look at frames from the last seconds (the hold, the crossfade, the card).

## Stems and the picture-only file

```bash
python export_stems.py renders/<prefix>-final.json /projects/sandbox/deliverables/<slug>/stems
```

It writes `voice.wav` (with "Like and subscribe"), `sfx.wav` (with the card's sound) and `music.wav` (with the card's
music bed): 48 kHz 24-bit stereo, each starting at 0.000 s and running the full length. It also writes
`/projects/sandbox/deliverables/<slug>/<slug>-video-only.mp4` and checks that the stems add up to the MP4's
soundtrack (earlier films: -26 to -29 dB of difference, from AAC coding and the master limiter). The MP4's audio
starts 5 ms late (encoder delay), so stems line up with the picture-only file.

## Cover

- `cover/cover-scene.html` replaces the hook composition with one still built from the film's kits: the title in two
  or three lines (`RG.title`, about 116 px, centred on x 504, every word in its settled colour), the character big
  and lit, and the film's best scenery with rays, depth and texture.
- `python cover/make_cover.py` swaps it in, builds, snapshots `hook:1`, writes the JPEG, and restores the hook. Change
  its hard-coded output name to `renders/<prefix>-cover.jpg` first.
- Look at the cover at full size. Render it again after any kit change.

## The video description (`description.txt`)

1. Two to four sentences: the question and what the film finds.
2. The share line.
3. Sources, one line each with its link.
4. The credits block from `CREDITS-DESCRIPTION.txt`: the music, then every CC BY effect, then the CC0 effects
   (condensed to creator names if needed), then "All audio via Openverse (openverse.org)."
5. Hashtags: `#Shorts` and three or four topic tags.

Keep it under YouTube's 5,000 characters; check with `wc -c description.txt`.

## The deliverables folder

`/projects/sandbox/deliverables/<slug>/`:

| File | What it is |
|---|---|
| `<prefix>-final.mp4` | The finished Short (the `final` file named in `renders/<prefix>-final.json`) |
| `<slug>-video-only.mp4` | The same picture with no audio |
| `stems/voice.wav`, `stems/sfx.wav`, `stems/music.wav` | The separate sound files |
| `stems/SOUND-CREDITS.md` | Every track and recording with source, licence and Openverse id |
| `<prefix>-cover.jpg` | The 1080x1920 cover |
| `captions.srt` | Captions for upload (the same text is burned in) |
| `description.txt` | The YouTube description with the credits |
| `README.md` | Files with measured specs, the script, sources, how the sound was built (which tracks and why they fit, the levels), the pictures, the characters, upload notes |

Upload notes for the README: on Shorts, upload the final MP4 and add `captions.srt` as a subtitle track, and turn off
auto-captions because captions are burned in. On Reels, upload the MP4 and choose the cover.

## Commit and push

- Add the film's music to the ledger in `docs/13-openverse-audio.md`.
- `git add projects/<slug> docs/13-openverse-audio.md docs/14-visual-quality-bar.md` (the `.gitignore` keeps MP4s and
  `audio/rec/*.wav` out), commit with a message that names the film, the music and the measured numbers, and
  `git push -u origin <slug>`.

## The report

The user is impatient: keep it short and specific.

1. Where the files are, and the final length.
2. The exact music tracks: title, creator, licence, link and Openverse id, and that they aren't in the ledger from
   earlier films.
3. The CC BY credits, and that they are in `description.txt`.
4. What the picture does (or, for a revision, what changed), with the gate numbers.
5. Open checks, one bullet each, always including: "I can't listen to audio, so please check the mix on headphones and
   a phone speaker."
6. The branch link: `https://github.com/coolbeeeer/opusvideocreation/tree/<slug>`.
7. Any decision you need, as a direct question.
