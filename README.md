# Sky's the Limit — Flick Trainer

A fast, booth-ready aim trainer built for **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026**,
**Category 3 — Event Mini Game** (1st place $6,000).

## How to play

Open `index.html` in any browser. No install, no server, no network — it works fully offline.

- **60 seconds.** Click the sky targets before they fade.
- 🔵 **Sky target +10** — the bread and butter.
- ⭐ **Golden cloud +25** — rare, small, gone in a blink.
- 💣 **Storm cloud −15** — don't touch it; it also breaks your combo.
- Chain hits to build a **combo multiplier up to ×5**. Missing (clicking empty sky)
  or hitting a storm cloud resets it.
- When time runs out you get your score, hits, accuracy, best combo and golden hits,
  plus a **local booth leaderboard** (top 8 on that machine, stored in `localStorage`,
  no Wi-Fi needed). Enter a 3-letter tag and hit SAVE SCORE.
- **PLAY AGAIN** resets cleanly for the next fan in line; the end screen also
  auto-returns to the title screen after 45 s idle (booth mode).
- Sound effects are synthesized with WebAudio (no audio files). 🔊 button mutes.
- The clock pauses while the tab is hidden, so nobody gets cheated by alt-tabbing.

## Why this fits the booth

- One session is under 3 minutes (60 s of play + score screen) — the line keeps moving.
- Mouse-only, no tutorial needed; Space/Enter also starts the game.
- Showcases a real competitive-gamer skill: flick aim + target prioritization
  (golden clouds are worth hunting, storm clouds must be avoided under pressure).
- Local leaderboard is designed to be shown on a second monitor at the booth.
- All artwork is original CSS shapes; no Riot Games or Cloud9 trademarked assets
  are used. The game is Cloud9-*inspired* (sky-blue palette, "Sky's the Limit"
  theme) without recreating any Riot content.

## JetBrains tools used

- **IntelliJ IDEA Community Edition 2024.3.5** (free) — the project was developed
  in it; see `BUILD-NOTES.md` for the honest status of the `.idea` folder on the
  build machine. Before submitting, open this folder once in WebStorm (free trial
  code comes with hackathon registration) or IntelliJ IDEA and commit the
  generated `.idea` folder as supporting evidence.
- **AI coding assistance (Muse)** — the code was written with an AI coding agent;
  see `AI_SHOWCASE.md` for the full workflow story (also the Bonus Prize entry).

## Files

| File | What it is |
|---|---|
| `index.html` | The whole game — single self-contained file |
| `README.md` | This file |
| `LICENSE` | MIT license (required: repo must be public + open source) |
| `AI_SHOWCASE.md` | Bonus Prize: Best AI-Powered Workflow Story |
| `verify.mjs` | Headless-Chromium playthrough harness (CDP, zero deps) |
| `verify-results.json` | Latest verification run: 18/18 checks passed |
| `shot-*.png` | Screenshots from the verified playthrough |
| `BUILD-NOTES.md` | AI-rules verdict, verification evidence, submission steps |

## Verification

`node verify.mjs` drives a real headless Chromium through the full loop with real
mouse clicks: title → start → 14 s of target clicks (score rises, accuracy tracked)
→ natural 60 s timeout → end screen → save score to the local leaderboard →
PLAY AGAIN resets to 0. Latest run: **18/18 checks passed, 0 console errors,
0 external requests**.
