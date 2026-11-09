import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {ms, pressAt, pulse, settled, tap, waitFor} from "./PulseLeafHelpers"

// Drives the uncut demo take for the video. No asserts, so it never stops midway.
@component
export class DemoTake extends Scenario {
  async run(): Promise<void> {
    const p = pulse()
    await settled(p) // let the auto-intro after the Lens reset finish, then replay it cleanly for the take
    p.restart()
    await waitFor(() => p.noButton.sceneObject.enabled, 40000)
    await sleep(2500) // hold the question on screen long enough to read
    await tap("No")
    await waitFor(() => p.audio.isPlaying(), 8000) // "Kneel beside him..." starts
    await sleep(4000) // start pushing at "Push hard and fast"
    await pressAt(750, 12) // too slow: FASTER, spoken at press 10
    // Then 110 per minute, and keep pushing through the question, as a real caller would.
    const t0 = ms()
    for (let n = 1; n <= 45 && p.chestTarget.sceneObject.enabled; n++) {
      await tap("ChestTarget")
      if (n === 12) await tap("MicButton") // "Should I stop?"
      const wait = t0 + n * 545 - ms()
      if (wait > 0) await sleep(wait)
    }
    await sleep(7000) // the done line, then Again
  }
}
