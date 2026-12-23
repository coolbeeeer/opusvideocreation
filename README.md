# Opus Video Creation

A complete, reproducible method for an AI agent to make **flat 2D vector explainer videos** in the
"antibiotics_v2" style: dark, flat-shaded, Kurzgesagt-inspired science explainers with original art,
procedural sound effects, an original score, and motion locked to the narration.

Everything here was produced by an AI agent working only with code and a renderer. It is written so a
**different** agent can read it and make new videos the same way.

> **The quality bar:** [`projects/antibiotics/renders/antibiotics-v2.mp4`](projects/antibiotics/renders/antibiotics-v2.mp4)
> (60 s, 1920×1080, 60 fps, voice + sound effects + music). Contact sheet: `projects/antibiotics/renders/antibiotics-v2-contact.jpg`.
>
> **Vertical (YouTube Shorts / Instagram Reels):** [`projects/ocean-glow-short/renders/ocean-glow-v3.mp4`](projects/ocean-glow-short/renders/ocean-glow-v3.mp4)
> "Why most animals in the open ocean glow" (54 s, 1080×1920, 30 fps, burned-in captions, -14 LUFS).
> Contact sheet: `projects/ocean-glow-short/renders/ocean-glow-v3-contact.jpg`.
>
> **Vertical, with a walking human and a dive into the body:** [`projects/mitochondria-short/renders/mitochondria-v2.mp4`](projects/mitochondria-short/renders/mitochondria-v2.mp4)
> "The bacteria that moved into your cells" (50.6 s, 1080×1920, 30 fps, -14 LUFS). How it was made, question by
> question: `projects/mitochondria-short/NOTES.md`.
>
> **Vertical, in space:** [`projects/black-hole-short/renders/black-hole-v3.mp4`](projects/black-hole-short/renders/black-hole-v3.mp4)
> "What happens if you fall into a black hole?" (51.4 s, 1080×1920, 30 fps, -14 LUFS): spaghettification, an event
> horizon you don't feel, a friend who sees you freeze, and a tape-stop in the music when time slows.

> **Wondenza, with the four house rules:** [`projects/two-hearts-short/renders/two-hearts-final.mp4`](projects/two-hearts-short/renders/two-hearts-final.mp4)
> "Could 2 hearts make you superhuman?" (78.2 s with the end card, 1080×1920, 30 fps, -13.9 LUFS): title from frame 0,
> the Fish voice and house mix, the eye watermark and the locked end card, each measured on the MP4
> (`projects/two-hearts-short/review/verify-rules-final.txt`).
>
> **Wondenza at 60 fps, with a motivated camera:** [`projects/dizzy-short/renders/dizzy-final.mp4`](projects/dizzy-short/renders/dizzy-final.mp4)
> "Why do you get dizzy when you stand up too fast?" (75.2 s with the end card, 1080×1920, 60 fps, -13.9 LUFS): a
> reason for every camera move (`projects/dizzy-short/SCRIPT.md`), an eyelid blink at every cut, a glass body whose
> blood pools and drains, and a point-of-view shot with tunnel vision; the four rules measured on the MP4
> (`projects/dizzy-short/review/verify-rules-final.txt`).
>
> **Wondenza, with jokes:** [`projects/forget-short/renders/forget-final.mp4`](projects/forget-short/renders/forget-final.mp4)
> "Why do you forget what you were about to say?" (82.0 s with the end card, 1080×1920, 60 fps, -13.9 LUFS): a sunlit
> flat that turns into a strip of film, a juggling nerve cell in a glass head, the stop system as a control room, a
> thought-cloud cut, a dozen gags and a score whose four-note "thought" call loses its last note whenever a thought is
> lost; the four rules measured on the MP4 (`projects/forget-short/review/verify-rules-final.txt`).

## Start here
1. **`docs/AGENT_PLAYBOOK.md`**: the step-by-step recipe with its approval gates.
2. **`templates/new-film/`**: a tested starter project (9.8 s example render included). Copy it, edit `film.json`,
   write one HTML file per scene. For a vertical Short or Reel, start from **`projects/mitochondria-short/`** instead
   (the newest; its `vo.py --clips` takes your own voice clips) or `projects/ocean-glow-short/` (`docs/12-vertical-shorts.md`).
3. The references below when you need detail. `docs/11-style-upgrade.md` lists what makes a frame look closer to
   Kurzgesagt and what was measured.

## Contents
| Path | What it is |
|---|---|
| `docs/AGENT_PLAYBOOK.md` | The recipe: phases, commands, gates, report template |
| `docs/01-environment.md` | Installing HyperFrames, FFmpeg (and the env vars it needs), Python, the TTS models; sandbox quirks |
| `docs/02-hyperframes-contract.md` | How a film is structured (root + scene files), seek-safe GSAP rules, checker findings |
| `docs/03-style-system.md` | The look in eight rules, the palettes, and how to measure a style from a reference |
| `docs/04-drawing-kit.md` | `kit.js` API: organisms, molecules, camera, callouts, narration timing; reusable patterns |
| `docs/05-audio.md` | Sound-effect recipes, cue sheets, the procedural score, mixing targets, verifying audio you can't hear |
| `docs/06-voice-timing.md` | TTS or a human recording → measured word times → scenes and sounds scheduled from them |
| `docs/07-scene-authoring.md` | Script → shots; the antibiotics scene breakdown; a scene checklist |
| `docs/08-review-loop.md` | Stills, contact sheets, the faint/small/wrong critique, MP4 verification, REVIEW.md |
| `docs/09-pitfalls.md` | Every failure hit during the build and its fix |
| `docs/10-making-of.md` | How this video was made: the brief, each step, decisions and lessons |
| `docs/11-style-upgrade.md` | What separates the sample from a Kurzgesagt frame (measured), the upgrades, and a v1/v2 demo (`docs/style-v2/`) |
| `docs/12-vertical-shorts.md` | Vertical films: format, safe areas for Shorts / Reels / TikTok, captions, narration pacing |
| `docs/13-openverse-audio.md` | Channel rule: all music and sound effects from Openverse (CC0 / CC BY), matched to the film, levels, credits, music ledger |
| `docs/14-visual-quality-bar.md` | Channel rule: the visual quality bar and the measured frame gate every film must pass |
| `skills/wondenza-kurzgesagt-video/` | The whole Wondenza Kurzgesagt-style workflow as an Agent Skill (`SKILL.md` plus `references/`), for Kiro or any Agent Skills tool |
| `style/STYLE.md` | The measured style guide |
| `lib/kit.js`, `lib/sound_effects.py` | Canonical shared libraries (projects carry copies) |
| `lib/kit-plus.js` | Parallax camera rig, eyes, vignette, grain, rim-lit bacteria |
| `lib/kit-ocean.js` | Deep-sea stage builder, glows, depth gauge and a cast with eyes (lanternfish, anglerfish, hatchetfish, jellyfish, shrimp, dragonfish) |
| `lib/kit-human.js` | An articulated person with a procedural walk cycle (planted feet, IK knees, speed changes without sliding); runs in Node too |
| `lib/kit-cell.js` | Cell-biology cast: mitochondria, the ancestral bacterium, a host cell that swallows, tissue levels for a dive, ATP, a balance, a cytoplasm backdrop |
| `lib/kit-heart.js` | Hearts and blood: an anatomical heart that beats (lub-dub), a front-view person with chest and calf X-ray windows and a cape, the Wondenza title, a heart-shaped wipe, ECG traces, red blood cells that load oxygen, an octopus with three hearts, a reef, stamps and big numbers |
| `lib/kit-dizzy.js` | Standing up too fast: an eyelid-blink transition, tunnel vision with spots, dizzy stars, a blood-pressure gauge and chart, a share ring, a living room in profile with poses for `kit-human.js`, a glass body whose blood pools and drains (sensors, nerve signals), an artery's muscle ring, a savanna and a giraffe |
| `lib/kit-mind.js` | Thoughts and memory: a thought-cloud transition, glowing thought balls with icons, speech bubbles, a sunlit flat in profile that becomes a strip of film, a dog, a block of flats, a glass head with the brain (a stage, a memory library, the deep brain), a juggling nerve cell, a neuron loop, the stop system as a control room, a lion, a cricket |
| `lib/kit-space.js` | Space cast: a stage with nebula, stars and dust; a flat-style black hole with a foreshortened disk and lensed arcs; astronaut looks for `kit-human.js`; clock, galaxy, ship, telescope; a spaghettified noodle |
| `docs/walk-cycle.svg` | Diagram of the walk cycle (key poses, a strobe with footprints, foot and pelvis curves), drawn by `tools/walk_cycle_svg.cjs` |
| `tools/verify_render.py` | Checks an MP4: specs, loudness, peak, audio sync vs stems, black frames, saturation, contact sheet |
| `tools/measure_style.py` | Measures a reference video's palette and saturation; verifies timestamps first |
| `tools/frame_stats.py` | Per second of an MP4: empty-background share, detail, motion, saturation, brightness |
| `tools/walk_cycle_svg.cjs` | Draws `docs/walk-cycle.svg` from `lib/kit-human.js` |
| `templates/new-film/` | Config-driven starter project (`film.json`), tested end to end |
| `projects/antibiotics/` | The full 60 s film: script, scenes, audio pipeline, review notes, render |
| `projects/ocean-glow-short/` | The 54 s vertical film: script with sources, 8 scenes + captions, audio, two review passes, render, cover |
| `projects/mitochondria-short/` | The 50.6 s vertical film: a walking person, a dive into the leg's cells, 7 scenes; NOTES.md answers how the human, walk, dive, pauses, grain, empty frames, voice clips and reviews work |
| `projects/black-hole-short/` | The 51.4 s vertical film about falling into a black hole: 7 scenes, script with sources, two review passes, render, cover |
| `projects/two-hearts-short/` | The 78.2 s Wondenza Short "Could 2 hearts make you superhuman?": 8 scenes, Fish voice, end card; script with sources, two review passes and a four-rule check on the MP4 |
| `projects/dizzy-short/` | The 75.2 s Wondenza Short "Why do you get dizzy when you stand up too fast?" at 60 fps: 8 scenes, a shot table with the reason for each camera move, script with sources, two review passes and a four-rule check on the MP4 |
| `projects/forget-short/` | The 82.0 s Wondenza Short "Why do you forget what you were about to say?" at 60 fps: 8 scenes, a list of the jokes and a shot table with the reason for each camera move, script with sources, two review passes and a four-rule check on the MP4 |
| `projects/ant-fight/` | 4 s style clip with sound (steps 4–5) and its review notes |
| `projects/one-ant-test/` | The 10 s setup test (step 2) |

## The method in one paragraph
Videos are **HTML + SVG + a paused GSAP timeline**, rendered to MP4 by [HyperFrames](https://hyperframes.heygen.com)
(headless Chrome driven by `npx hyperframes`). Each scene is one HTML file with its own seekable timeline; a root
`index.html` mounts the scenes on the film timeline. Art is hand-built SVG from a small kit so everything shares
one look. Audio is **three code-generated stems** (narration, sound effects, music) mixed in Python and layered as
`<audio>` tracks. The decisive trick is the **voice-timing pipeline**: it measures when every narrated word is
spoken, and every animation and every sound effect is scheduled from those word times, so picture and sound stay
locked even when the voiceover changes.

## Quickstart: re-render the antibiotics film
```bash
pip install -r requirements.txt               # numpy + scipy are enough for steps 2-4
cd projects/antibiotics
# 1. (optional) new narration: needs the Kokoro model (docs/01) and faster-whisper
#    python vo.py && python align.py          # the repo ships vo_raw.wav + timing, so you can skip this
python build.py                               # scenes + assets/timing.js from the voice timing
cd audio && node js_events.cjs && python sfx_cues.py && python music.py && python mix.py && cd ..
python build.py                               # mount the mixed stems
npx hyperframes render --fps 60 --quality delivery -o renders/antibiotics.mp4
python ../../tools/verify_render.py renders/antibiotics.mp4 --stems assets --duration 60
```
The repo ships the mixed stems (`assets/vo.wav`, `sfx.wav`, `music.wav`), so `npx hyperframes render` also works
straight after cloning. HyperFrames needs FFmpeg; see `docs/01-environment.md` if `doctor` can't find it.

## Licensing and attribution
- **All code and artwork here are original**, generated procedurally. No copyrighted characters are reproduced.
- The look is **inspired by** the Kurzgesagt explainer style; this project is **not affiliated with Kurzgesagt**.
  No frames, audio or footage from any reference video are included. Reference material was used only to study
  the style and was deliberately left out.
- The method follows the RandomAI tutorial "Claude Opus 5.5 Can Now Make Kurzgesagt-Style Animations (Full Tutorial)".
- Fonts (Nunito, Yanone Kaffeesatz) load from Google Fonts (SIL Open Font License); GSAP from jsDelivr;
  HyperFrames is a third-party renderer. All music and sound effects are synthesised in code.
- The narration in the sample films is a local TTS voice (Kokoro `af_heart`), a stand-in for a human recording.
