---
status: approved
---

# Design brief: Pulse

## The one spatial moment
Maya, a grad student who took the campus CPR class in September, has forgotten the rhythm. She practises hands-only CPR on a pillow or manikin while a calm dispatcher voice guides her. A ring around her hands pulses at 110 per minute and turns green when her rhythm is right.

## Why it belongs on glasses
- Uses: draws in the world; leaves your body free; shares your view.
- Why it's better than the phone or laptop version: both hands are locked together pressing, and the learner's eyes stay on the chest. The ring sits with the task, while the dispatcher voice guides the practice like telephone CPR.

## Product or overlay
- Type: overlay
- What the real version would sense: on device, hand tracking counts compressions from the wrists moving down and up.
- Stand-in for the preview: each pinch or click on the chest target counts as one compression. Timed taps stand in for the rhythm and are LEAF-testable. The preview does not measure real hand movement, compression depth, or chest recoil.

## Where things live
- Where the user is looking during the main task: at the chest and hands, with the feedback in the same view.
- Chest target and ring: the preview target sits 70 cm ahead and 10 cm below eye level, tilted about 45 degrees toward the user so the ring reads from where they stand. It is about 20 cm across. This stands in for kneeling over a manikin and looking down at the hands. On glasses, the first pinch after “Kneel beside him” moves the target to the user's hands; this pinch-to-place step is glasses-only. In the preview, the target appears at its preview spot as soon as the learner selects No.
- Rate readout: a large number about 15 cm to the right of the ring, at the same height (default: readable light text sized for the view).
- Yes / No buttons: at the position where the chest target will appear, shown only before the target appears.
- Again button: about 12 cm above the ring, shown at the end.

## Hands and input
- Place the chest target (glasses only): after the dispatcher says “Kneel beside him. Hands in the centre of the chest,” the first pinch moves the target to the user's hands. In the preview, selecting No shows the target at its preview spot; there is no pinch-to-place step.
- Answer “Is he breathing normally?”: press one of two large buttons, Yes or No; voice can also answer when available. The buttons disappear when the chest target appears.
- Count a compression in preview: pinch or click the chest target once per compression. On device, hand tracking counts wrist movement down and up.
- Ask a dispatcher question: speak it when voice is available. In the preview, press a mic icon button with no text, just left of the ring, to ask “Should I stop?” as if spoken.
- Start another practice: pinch Again after 30 good presses.
- Targets are big and highlight when aimed at.
- Voice replies are one short sentence. If AI fails or takes more than 3 seconds, play a canned line. The preview mic icon triggers the sample question and a reply within 3 seconds or the canned line.

## When things show
- Practice notice and dispatcher opening: show “Practice only” at start. Speak, without displaying, “This is CPR practice. In a real emergency, call 911 first.” Then speak “911, what’s your emergency?” Keep the first line spoken, not shown.
- Yes / No: show after “Is he breathing normally?” and hide when the chest target appears.
- Chest target and ring: in preview, show the target at its preview spot as soon as the learner selects No, and start the ring immediately. On glasses, the first pinch after “Kneel beside him” moves the target to the user’s hands; this pinch-to-place step is glasses-only. The ring pulses from scale 1.0 to 1.15 at 110 beats per minute.
- Rate readout and rhythm cue: show beside the ring while compressions are counted. Show FASTER below 100/min, GOOD at 100–120/min, and SLOWER above 120/min. The ring turns green when the rhythm is right.
- Again: show after 30 good presses, about 12 cm above the ring.
- If something needs attention out of view: none; the target, readout, and controls stay in view.
- Keep on-screen text to five words or fewer at a time. Use spoken dispatcher lines for longer guidance.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. Start shows “Practice only” and makes the dispatcher's first line available within 1 second, with Yes / No buttons.
2. Selecting No shows the chest target at its preview spot (70 cm ahead and 10 cm below eye level) and starts the 110/min ring immediately.
3. Timed taps at 80/min show a rate under 100 and FASTER; taps at 110/min show a rate from 100–120 and GOOD with a green ring; taps at 140/min show a rate above 120 and SLOWER.
4. Pressing the text-free mic icon button just left of the ring asks “Should I stop?” as if spoken and produces a short dispatcher reply within 3 seconds, or the canned line when AI is unavailable or times out.
5. After 30 good presses, the Lens says “You're doing great. Keep going. Help is on the way.” and shows Again. On-screen text never exceeds five words at a time.

## Out of scope
- Rescue breaths, an AED, compression depth measurement in the preview, child or infant CPR, real emergency use, and multiplayer.
- Certification or any claim that the Lens verifies real CPR technique.

## Risks and open questions
- The preview proves click/timing logic only. Hand tracking, actual compression quality, comfort, and latency remain unproven until tried on glasses with a real pillow or manikin.
- The Lens is for practice only. At the start, make clear that a real emergency requires calling 911.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it

This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details on the hackathon site: https://learn-specs.devpost.com/resources
