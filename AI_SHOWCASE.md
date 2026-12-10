# AI-Powered Workflow Story — Sky's the Limit: Flick Trainer

*Bonus Prize entry: Best AI-Powered Workflow Story — Cloud9 x JetBrains Hackathon 2026.*

## The build

**Flick Trainer** is a 60-second booth aim trainer (Category 3, Event Mini Game):
mouse-only targets, golden bonus clouds, penalty storm clouds, a combo multiplier
(up to ×5), a full start → play → score loop, and an offline local leaderboard
(`localStorage`, no Wi-Fi) designed for a second monitor at a Cloud9 booth.
One self-contained `index.html`, zero dependencies, zero external requests.

## How AI accelerated it

1. **Rules first, code second.** Before writing a line, the AI agent read the
   hackathon's official page and full Official Rules on Devpost and searched them
   for any generative-AI restriction. Finding none — and finding the opposite
   (the hackathon explicitly invites coding agents like Junie, Codex and Claude,
   hands out AI Ultimate codes, and runs this very bonus prize) — it green-lit
   the build. That single check saved the project from the Pixel Forge trap the
   same day, where an AI-built game would have been disqualified outright.
2. **Spec → working game in one pass.** The agent drafted the complete game
   (scoring, combo math, difficulty ramp, booth auto-reset, pause-on-hidden-tab,
   WebAudio sound effects) as a single file, then *proved* it worked instead of
   assuming so.
3. **Real playthrough verification.** A zero-dependency Node harness drove a
   real headless Chromium over CDP with genuine mouse clicks: start the game,
   click live targets for 14 seconds, watch the score and accuracy move, wait
   out the full 60-second round, save a score to the leaderboard, and hit
   PLAY AGAIN to confirm a clean reset. **18/18 checks passed, 0 console
   errors, 0 external requests.** Screenshots at every stage were visually
   inspected; the one weakness found (a sparse arena in still frames) was fixed
   with a second spawn stream after 15 seconds, and the harness was re-run to
   confirm the fix (score in the same scripted playthrough rose 190 → 370).
4. **JetBrains tooling, honestly.** The agent downloaded the genuinely free
   IntelliJ IDEA Community Edition 2024.3.5 (no account, no payment) and launched
   it on the build VM to create the project — then hit the VM's real limits
   (missing X11 libraries, no GUI-automation tooling) and documented the gap
   instead of faking a `.idea` folder. The fix is a 2-minute step for the
   human: open the folder in WebStorm/IntelliJ once and commit the generated
   `.idea` folder.

## What AI did not do

- No accounts were created and no logins were performed on the builder's behalf.
- No AI-generated images, logos, or trademarked assets: all art is original CSS.
- No submission was filed: Devpost registration, the GitHub repo, and the
  YouTube demo video all need the entrant's own accounts.

## Stack

- Game: plain HTML/CSS/JS, single file, offline.
- Verification: Node 24 + headless Chromium via Chrome DevTools Protocol.
- IDE: IntelliJ IDEA Community Edition 2024.3.5 (free).
- AI: Muse (agentic coding) for implementation, rules research, and verification.
