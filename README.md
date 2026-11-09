# Pulse

Hands-only CPR practice with an AI 911 dispatcher, for Snap Spectacles. Built for Devpost's [Learn AR with SPECS](https://learn-specs.devpost.com/) hackathon (Round 1, November 2026).

> **Practice only.** Pulse is not certification and not for a real emergency. In a real emergency, call 911 first.

## What it does
- A dispatcher voice opens the call ("911, what's your emergency?") and asks "Is he breathing normally?" You answer **Yes** or **No**.
- On **No**, a chest target appears, with a ring around it pulsing at 110 beats per minute.
- Each press is counted. A big number shows your rate, with one word next to it:
  - **FASTER** under 100 per minute
  - **GOOD** from 100 to 120
  - **SLOWER** over 120
- The square **Ask** button left of the chest asks the dispatcher "Should I stop?". The question shows on screen.
  - An LLM (gpt-4o-mini through Snap's Remote Service Gateway, with Gemini as the fallback) answers in one short spoken sentence.
  - If it fails or takes more than 3 s, a scripted line plays instead.
- After 30 good presses, the dispatcher says "You're doing great. Keep going. Help is on the way." and the **Again** button appears.

## Run it in Lens Studio
1. Install Lens Studio **5.23.2** and sign in.
2. Open `pulse.esproj`.
3. Generate your own Remote Service Gateway tokens. The repo ships with the token fields empty.
   - Go to **Window → Remote Service Gateway Token → Generate**, generate all three, then save.
   - The tokens expire after about an hour.
4. In the Preview panel, pick the Spectacles device. The intro plays by itself. Click **No**, then click the chest target in rhythm. Every 10 presses the dispatcher calls out your pace, but never over its own answers.

## What's in the repo
- `devpost/design-brief.md`: the plan-lens design brief, with its 5 done criteria.
- `devpost/build-notes.md`: the build notes handed to CLAD with the brief.
- `Assets/Scripts/PulseMain.ts`: the whole Lens (state machine, rate counter, dispatcher).
- `Assets/Leaf/`: one LEAF scenario per done criterion (`C1`–`C5`), shared helpers, plus `DemoTake`, which drove the demo video's take.

## How it was built
- **Planned** with the Devpost Learn skill pack's `plan-lens` interview.
- **Built** by CLAD, Snap's Lens Studio agent (running in Codex), through the Lens Studio MCP.
- **Tested** with LEAF: all 5 done criteria pass in the preview.
- **Not yet tried on Spectacles.** A press is a pinch or click on the chest target. Counting real compressions from hand tracking, and speech input, are next.

## Disclosure
Nothing was pre-built. Before the build on Nov 9, 2026 there were only notes and a build prompt. CLAD wrote the Lens code and scene from the brief. When its build stalled, Claude Code stopped it and finished by hand through the Lens Studio MCP. It fixed a package-version mismatch, an onStart that was never bound (found by LEAF), an audio-stop bug, hidden text and a dot-sized ring (found in the recordings), and coaching cues that cut off the dispatcher. Claude Code also ran the plan-lens interview from Thiago's written notes, wrote the LEAF scenarios and cut the video.
