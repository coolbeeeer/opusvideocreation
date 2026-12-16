---
name: wondenza-kurzgesagt-video
description: "Makes Wondenza's Kurzgesagt-style animated explainer videos end to end in the coolbeeeer/opusvideocreation repo: vertical YouTube Shorts and Reels (1080x1920, 30 fps, at most 100 s with the end card). Covers research and script approval, the channel's Fish Audio voice, flat-vector scenes coded in HyperFrames and GSAP with the channel's character rig, Openverse-only music and sound effects (CC0 or CC BY), the -14 LUFS mix, the measured visual quality gate, the Wondenza end card, stems, cover, captions, credits and delivery. Use when the user asks for a new Wondenza video or Short, a Kurzgesagt-style explainer, a What if, Why do or Could we topic film, or to fix, upgrade, re-voice, re-mix or re-render one of these films."
compatibility: "Kiro sandbox with the coolbeeeer/opusvideocreation repo, Node 22 with HyperFrames 0.9.56, FFmpeg, a Python 3.11 venv (numpy, scipy, faster-whisper), FISH_AUDIO_API_KEY, and network access to api.fish.audio and api.openverse.org."
metadata:
  author: Wondenza
  version: "1.0"
  updated: "2026-12-16"
---

# Wondenza Kurzgesagt-style video

You make finished, upload-ready Shorts for the user's YouTube channel **Wondenza**: flat-vector animation in the
Kurzgesagt style, drawn entirely in code, narrated in the channel's voice, with music and sound effects from real
recordings. You can't watch video or hear audio, so you judge pictures from stills and sound from measurements, and
you say so when you report.

Everything happens in the repo `coolbeeeer/opusvideocreation` (`/projects/sandbox/opusvideocreation` in the
sandbox). Each film is a project folder `projects/<slug>/` on its own branch named `<slug>`. Finished files go to
`/projects/sandbox/deliverables/<slug>/`, outside git.

## Channel rules

These are the user's standing rules. Several exist because a film was sent back: the wrong voice, simplified
characters, sparse visuals, synthesised sound.

1. **Script approval first.** Research, write the script with sources, show it, and wait for approval before you
   build anything. Apply requested changes literally.
2. **Length.** Aim for about 60 s. Go longer only when the story needs it, and prefer 90 s or less. Never exceed
   **100 s including the end card**; cut lines instead.
3. **Voice.** Only the channel's explainer voice: Fish Audio model `1d866ca2766944489ae05da868809c15` ("Modern Tech
   Storyteller"), engine `s2.1-pro-free`, pace 0.85, latency `balanced`, one clip per line. Never speed up or slow
   down a clip. Never use `ef9c79b62ef34530bf452c0e50e3c260`, the Flat 6 horror voice. If anything points to other
   settings, stop and ask.
4. **Characters.** People are the channel's character rig (`RO.person`, which wraps `RIG.person` and its looks: "you"
   in the teal hoodie, the friend, teacher, geo, magnet). Never stick or dot-eye figures, and never a new face
   design. A person looks the same in every view. Heads are at least 90 px tall, and characters act on the words.
5. **The visual quality bar.** Subjects fill the frame, every shot has three depth layers, Earth is drawn from real
   coastlines, light sources are visible, big areas carry texture, and something moves everywhere. Every render must
   pass the measured gate: mean flat area at most 52 %, no second over 65 % flat, median motion at least 1.0.
6. **Openverse-only audio.** Every music track and sound effect is a real recording from the Openverse Audio API,
   licensed CC0 or CC BY, never NC, ND or SA. Nothing is synthesised. The music matches the film's mood, sits about
   8.4 dB under the voice, and the final is -14 LUFS. CC BY items are credited in `description.txt`, your reply names
   the exact music tracks, and no track already in the music ledger is reused.
7. **Words.** British spelling. Line 1 is the hook; where the script allows, it is the title question itself, on
   screen from frame 0. The last line gives viewers a reason to share the film ("Send this to the friend who...").
8. **Safe areas.** Text stays inside the YouTube Shorts box (x 48-888, y 288-1248). Captions are centred at x 456,
   y 1185. Pills sit at the top and never cover a face.
9. **The Wondenza end card** goes on every film through `finish.py` and the channel's locked assets. Never regenerate
   `like_subscribe.wav`.
10. **Separate deliverables.** The final MP4, a picture-only MP4, voice, effects and music stems, a cover, captions,
    the description and a README.

## Workflow

Do the phases in order, and don't start a phase until the previous gate passes. Source `/projects/sandbox/env.sh`
before every command, and run commands from the project folder `projects/<slug>/`. Its `tools/` holds the film tools
(`openverse.py`, `measure_audio.py`, `scene_levels.py`); the repo-level checks are `../../tools/verify_render.py` and
`../../tools/frame_stats.py`. Run long jobs in the foreground with a timeout of at most 1800 s; background jobs die
here.

### 0. Set up (`references/setup.md`)
- Make the film branch, copy the newest complete film project as the starter (today `projects/sun-never-set-short`
  on `origin/sun-never-set-short`), reset its film-specific files, and bring over the newest copies of
  `docs/13-openverse-audio.md` and `docs/14-visual-quality-bar.md`.
- **Gate:** the project is in place, `FISH_AUDIO_API_KEY` is set, and the end-card tool has the FFmpeg 7 patch.

### 1. Research and script (`references/script.md`)
- Source every claim, and hedge in the line itself where the science hedges.
- Write the treatment and shot table in `SCRIPT.md` and the lines in `film.json`. About 150 words make 60 s of film.
- **Gate:** the user approves the script.

### 2. Voice and word times (`references/voice-and-timing.md`)
- `python fish_clips.py`, `python vo.py --clips clips`, `python align.py`, `python build.py`.
- **Gate:** every word matched, the words after pauses checked, and the printed length within the rule.

### 3. Scenes (`references/scenes-and-kits.md`, `references/visual-style.md`)
- One `compositions/<scene>.html` per scene, drawn with the kits. Key every event to a spoken word with `at("word")`,
  and redraw everything from one `frame(t)`.
- After each scene, snapshot its beats with `snap.py` and look at the frames at full size.
- **Gate:** every scene clears the quality bar next to the best earlier film, and `lint`, `check` and
  `check --samples=150 --no-craft --no-contrast` report 0 errors and 0 warnings.

### 4. Sound (`references/audio.md`)
- Choose music for the film's mood and real effects on Openverse, fetch them with `tools/openverse.py`, cue every
  sound on the same word times as the picture, and mix.
- **Gate:** `audio/mix.log` shows a -14.0 LUFS sum, music 8.1-8.7 dB under the voice and effects 11-13 dB under, and
  `tools/scene_levels.py` shows the voice at least 6 dB over effects plus music in every scene.

### 5. Render and verify (`references/review-and-render.md`)
- Render, run `../../tools/verify_render.py` (it must print RESULT PASS) and `../../tools/frame_stats.py` (the
  gate), and look at the contact sheet and the frames either side of every cut. Fix and re-render as v2, v3 and so
  on. Record each pass in `REVIEW.md`.
- **Gate:** verify PASS and the visual gate, both measured on the MP4.

### 6. Finish, deliver, report (`references/finish-and-deliver.md`)
- Run `finish.py` (end card and watermark) and `export_stems.py`, make the cover, write `description.txt` with the
  credits and the deliverable README, copy everything to the deliverables folder, add the music to the ledger, then
  commit and push.
- **Gate:** the final is 100 s or shorter, about -14 LUFS with a true peak at or below -1.5 dBFS, and every
  deliverable is present.
- Report in a few lines: file locations and length, the exact music tracks, the CC BY credits, what the picture does
  or what changed, open checks, that you can't listen, and the branch link.

## Fixing or upgrading a delivered film
- Work on the film's branch and read its `REVIEW.md` first.
- Redo only what the change touches, then everything downstream of it:
  - a line: `python fish_clips.py <n>`, then everything from `vo.py` on (every scene shifts, so snapshot them all
    again);
  - the picture: snapshots, checks, render, verify, finish, stems, cover;
  - the sound: the `audio/` scripts and `python build.py`, then render, verify, finish and stems.
- Add a section to `REVIEW.md` for the revision, with the user's notes and the measurements before and after.

## Where things are

| Path | What it is |
|---|---|
| `projects/sun-never-set-short/` (branch `sun-never-set-short`) | The newest complete film and the starter for new films |
| `docs/13-openverse-audio.md` | The audio rule, the Openverse tools and the music ledger |
| `docs/14-visual-quality-bar.md` | The visual rule and the measured gate |
| `docs/02-hyperframes-contract.md`, `docs/04-drawing-kit.md`, `docs/09-pitfalls.md`, `docs/12-vertical-shorts.md` | The render contract, the base kits, pitfalls, vertical Shorts |
| `style/STYLE.md` | The measured style guide |
| `tools/verify_render.py`, `tools/frame_stats.py` (repo root) | The render checks |
| `tools/wondenza-audio/` | End card, watermark and locked audio; the patched copy is `/projects/sandbox/scratch/tools/wondenza-audio` |
| `/projects/sandbox/deliverables/<slug>/` | Finished films |

## Reference files

Read each one when its phase starts.

- `references/setup.md`: the environment, starting a film project, the end-card tool, git rules, sandbox quirks.
- `references/script.md`: research, the treatment, writing lines, `SCRIPT.md`, `film.json`, what to show the user.
- `references/voice-and-timing.md`: recording the voice, word times, and fixing them.
- `references/visual-style.md`: the look, the quality bar, characters, titles, pills, captions, palettes.
- `references/scenes-and-kits.md`: the scene file pattern, seek safety, the kits, checker findings.
- `references/audio.md`: choosing music and effects on Openverse, the cue sheet, the mix, credits, the ledger.
- `references/review-and-render.md`: snapshots, checks, render, verification, `REVIEW.md`.
- `references/finish-and-deliver.md`: end card, stems, cover, description, deliverables, git, the report.
- `references/pitfalls.md`: every failure seen in earlier films and its fix. Read it before phase 3.
