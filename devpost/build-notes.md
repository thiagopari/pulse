# Build notes: Pulse

Read this together with `devpost/design-brief.md`. Where the two differ, the brief wins. Units are cm.

## States
`intro → asked_breathing → cpr → done`, plus `Again`, which returns to `intro`.

## Chest target
- A flat glowing disc, 20 cm across, cyan #22d3ee, with a soft halo. Never black (black renders transparent).
- In the preview: it appears on **No**, 70 cm ahead and 10 cm below eye level, tilted 45° toward the user, world-locked. No placement step in the preview.
- On the device: the first pinch after "Kneel beside him" moves it to the pinch point (glasses-only).
- A ghost-hands outline (two overlapping palms, a simple mesh or image) sits on the disc.

## Ring + metronome
- A torus around the disc. It scales 1.0 → 1.15 → 1.0 on every beat at 110/min (period 545 ms), with a soft tick sound per beat.

## Counting presses
- **Preview:** every pinch/tap on the disc (SIK Interactable `onTriggerStart`) is one press.
- **Device:** read `SIK.HandInputData.getHand("left"/"right").wrist.position`, average both wrists' y, smooth it (EMA α 0.4).
  - A press is a fall of more than 3 cm followed by a rise of more than 2 cm (hysteresis).
  - Peak-to-trough gives the depth.
  - Add a `ponytail:` comment: the thresholds need tuning on real glasses.
- **Rate** = 60000 / the mean of the last 4 press intervals (ms).
- **Label:**
  - FASTER under 100
  - GOOD 100–120
  - SLOWER over 120
  - with a lime glow on GOOD.
- On each press, a green arc around the ring fills, then fades.
- The rate number is big, beside the ring.

## Text and buttons
- At most 5 words on screen: "Practice only", the rate, the label.
- The rate number sits about 15 cm right of the ring, at the same height.
- Buttons: UI Kit, big.
  - **Yes / No** sit where the disc will appear, only in `asked_breathing`.
  - **Again** sits about 12 cm above the ring, only in `done`.
  - A **mic icon button** (no text) sits just left of the ring in `cpr`. Pressing it calls `onUtterance("Should I stop?")`.

## Dispatcher (voice + LLM)
- Buttons and ASR transcripts both call `onUtterance(text)`. "yes", "no" and "again" act like the buttons. Anything else goes to the LLM.
- **LLM:** Remote Service Gateway chat with gpt-4o-mini (gemini-2.0-flash as the fallback).
  - System prompt: see below, with `{state}`, `{rate}` and `{presses}` filled in.
  - Max 30 words.
- **Speech:** RSG `OpenAI.speech`, gpt-4o-mini-tts, a calm voice, played through an AudioComponent. Every scripted line is spoken the same way.
- **Fallback:** if the reply is empty, an error, over 30 words, or later than 3 s, speak "Keep pushing, hard and fast. Help is on the way."
- **ASR:** set it up in `OnStartEvent` and handle `onTranscriptionErrorEvent`. The preview may say "Nothing heard". Buttons cover every voice action.

### Scripted lines
- **intro:** "This is CPR practice. In a real emergency, call 911 first." Then "911, what's your emergency?" After any utterance, or 4 s: "Is he breathing normally?" → `asked_breathing`.
- **No:** "Kneel beside him. Hands in the centre of the chest. Push hard and fast. I'll count with you." → `cpr`.
- **Yes:** "Stay with him and watch his breathing. If it stops, tell me." (Stay in `asked_breathing`.)
- **Every 10 presses in `cpr`:**
  - "Faster. Push faster." when the label is FASTER
  - "A little slower." when it's SLOWER
  - "Good. Keep that pace." when it's GOOD
- **30 GOOD presses:** "You're doing great. Keep going. Help is on the way." → `done`.

### System prompt
```
You are a calm 911 dispatcher coaching a caller through hands-only CPR practice on an adult. This is practice, not a real emergency.
State: {state}. Current rate: {rate} per minute. Presses so far: {presses}.
Facts: push 100-120 per minute, at least 5 cm deep, let the chest rise fully, no breaths for untrained callers, do not stop until help or an AED arrives.
Reply in ONE short spoken sentence, under 20 words, plain words, no lists. If asked something unrelated, steer back to the compressions.
```

## Sounds
Use build-sfx for a soft tick (each beat), a press "thump", and a gentle success chime at `done`.

## LEAF (one scenario per done criterion)
- Reference: `specs-leaf-write-scenarios/references/leaf-reference.md`, custom interactor `PulseLeafInteractor`.
- **Taps:** `await interactor.tapElement("ChestTarget")`, with `await sleep(545)` between taps (110/min). For 80/min use 750 ms; for 140/min use 430 ms.
- **Buttons:** `await interactor.tapButton("No")`.
- **LLM without a mic:** call `onUtterance("Should I stop?")` with the network stubbed to fail, then check that the canned fallback is spoken.

## Project gotchas (Lens Studio 5.23.2)
- `Packages/AiPreviewAgentInspect.lspkg` came from a 5.25 build. Its `Example/` folder imported `UIKit.lspkg` and `InteractionKit.lspkg` (this project has `SpectaclesUIKit.lspkg` and `SpectaclesInteractionKit.lspkg`), which broke the compile, so that folder was removed. Don't reinstall or replace it.
- If any newly installed package fails the same way, delete only its `Example/` folder from the `.lspkg` zip (`zip -d <pkg> "Package/Assets/Example/*"`). Don't touch the project's kit packages.
- Import from `SpectaclesInteractionKit.lspkg/...` and `SpectaclesUIKit.lspkg/...`.
