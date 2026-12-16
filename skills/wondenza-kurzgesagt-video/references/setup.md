# Setup

## Environment

- Before any command: `. /projects/sandbox/env.sh`. It activates the venv at `/projects/sandbox/.venv` (numpy, scipy,
  faster-whisper), puts the static FFmpeg 7.0.2 from `/projects/sandbox/.tools/bin` first on `PATH`, and sets
  `HYPERFRAMES_FFMPEG_PATH` and `HYPERFRAMES_FFPROBE_PATH` (HyperFrames ignores binaries outside system `PATH`
  folders), `HF_HOME` for the Whisper models, and `HYPERFRAMES_SKIP_SKILLS=1`.
- HyperFrames is pinned: always run `npx --yes hyperframes@0.9.56 ...`.
- `FISH_AUDIO_API_KEY` must be set. Never print it.
- On a fresh sandbox with no `env.sh`, install everything from `docs/01-environment.md`, then write an `env.sh` with
  the same exports.

## Sandbox quirks

- Background processes and dev servers die. Run renders and long scripts in the foreground with a timeout of at most
  1800 s. To estimate a render, time a 2 s segment first (`render --start ... --end ...`).
- `read_file` on a newly written image often fails the first time. Retry, or copy the image to a new name. Image
  viewers can also cache by path, so give every review image a new filename.
- `/tmp` isn't shared between the file tools and the shell. Keep scratch files in `/projects/sandbox/scratch/`.
- The static FFmpeg has no `drawtext` filter, so don't burn text into contact sheets with it.

## Starting a new film

Pick a slug (`<topic>-short`, lowercase with hyphens) and a short file prefix (the Sun film used `sun`).

1. Branch. Every earlier film has its own branch made from `main`. If the session already started on a branch made
   for this film, use that one.
   ```bash
   cd /projects/sandbox/opusvideocreation && git fetch -q origin && git switch -c <slug> origin/main
   ```
2. Copy the starter: the newest pushed film whose project has `tools/openverse.py` and a final render in its
   `REVIEW.md`. Today that is `sun-never-set-short`.
   ```bash
   mkdir -p /projects/sandbox/scratch/ref
   git archive origin/sun-never-set-short projects/sun-never-set-short | tar -x -C /projects/sandbox/scratch/ref
   cp -r /projects/sandbox/scratch/ref/projects/sun-never-set-short projects/<slug>
   ```
3. Bring the newest rules docs (with the music ledger) onto the branch. They live on film branches, not on `main`.
   ```bash
   for f in docs/13-openverse-audio.md docs/14-visual-quality-bar.md; do
     git checkout "$(git log --all -1 --format=%H -- "$f")" -- "$f"; done
   ```
4. Delete the old film's material:
   - `clips/*`, `renders/*`, `review/*`, `audio/rec/*`, `audio/*.log`, `audio/sfx_levels.txt`
   - every `compositions/*.html` except `captions.html`
   - `assets/vo*.wav`, `assets/vo_*.json`, `assets/timing.*`, `assets/sfx*.wav`, `assets/music*.wav`
   - `captions.srt`, `description.txt`, `CREDITS-DESCRIPTION.txt`, `audio/SOUND-CREDITS.md`, and `index.html`
     (`build.py` writes it again)
5. Rewrite for the new film:
   - `film.json`: title, `sources`, `lines`, `scenes`. Keep the voice keys and the format keys exactly.
   - `SCRIPT.md`, `README.md`, and `REVIEW.md` (start it with a "Carried over from earlier reviews" section).
   - `tools/openverse_picks.json` (start with `[]`), and the cue sections of `audio/sfx_cues.py` and `audio/music.py`
     (keep their helpers).
   - `cover/cover-scene.html`, and the hard-coded output name in `cover/make_cover.py`.
   - The names in `meta.json` and `package.json`.
6. Keep as they are: `fish_clips.py`, `vo.py`, `align.py`, `build.py`, `snap.py`, `finish.py`, `export_stems.py`,
   `hyperframes.json`, `compositions/captions.html`, `audio/cues.py`, `audio/mix.py`, `audio/sound_effects.py` (use
   only its processing), `audio/analyse_rec.py`, `tools/openverse.py`, `tools/measure_audio.py`,
   `tools/scene_levels.py`, `.gitignore`, and every kit in `assets/`.
7. Put new film-specific art in `assets/kit-<prefix>.js` and add its `<script>` line to `build.py`'s kit list, after
   `kit-sun.js`.
8. Don't use `dev.sh`: its kit path (`$HOME/workspace/...`) doesn't exist in this sandbox. `snap.py` does the same job.

## The end-card tool

- `finish.py` needs `WONDENZA_AUDIO` pointing at a copy of `tools/wondenza-audio` whose `endcard.py` has the FFmpeg 7
  fix. The patched copy is `/projects/sandbox/scratch/tools/wondenza-audio`; check it with
  `grep -n "settb=AVTB" /projects/sandbox/scratch/tools/wondenza-audio/endcard.py`.
- The copy in the repo (`tools/wondenza-audio`, which `finish.py` uses by default) is unpatched. With FFmpeg 7.0.x
  its end-card step fails because `setpts` drops the frame rate and `xfade` refuses the input.
- If the patched copy is missing, restore it:
  ```bash
  git archive origin/main tools/wondenza-audio | tar -x -C /projects/sandbox/scratch
  ```
  Then, in `endcard.py`, change `overlay={C.WATERMARK_X}:{C.WATERMARK_Y}[filmm]` to
  `overlay={C.WATERMARK_X}:{C.WATERMARK_Y},fps={fps_s},settb=AVTB[filmm]`.
- Never edit `config.py`. Never regenerate `like_subscribe.wav` or the card's video and audio.

## Git

- Stage files by name: `git add projects/<slug> docs/13-openverse-audio.md docs/14-visual-quality-bar.md`. Never use
  `git add -A`, because the working tree holds other branches' projects as untracked folders.
- Never stage `.kiro/`, `projects/earth-longform/`, `renders/*.mp4`, `audio/rec/*.wav`, `audio/rec_raw/`, or anything
  taken from a reference video. Never commit credentials.
- Push with `git push -u origin <slug>`. If the push fails with "No user principal found", commit locally and tell the
  user.
