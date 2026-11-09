import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {ms, pulse, settled, spySpeech, waitFor} from "./PulseLeafHelpers"

// Done criterion 1: Start shows "Practice only", hands the first spoken line to speech within 1 s, then offers Yes / No.
@component
export class C1PracticeFirstLine extends Scenario {
  async run(): Promise<void> {
    const p = pulse()
    await settled(p)
    const spy = spySpeech(p)
    try {
      const t0 = ms()
      p.restart()
      await sleep(1000)
      expect(p.practiceText.enabled).toBe(true)
      expect(p.practiceText.text.includes("Practice")).toBe(true)
      expect(spy.calls.length).toBeGreaterThan(0)
      print("c1 first line after " + Math.round(spy.calls[0][0] - t0) + " ms: " + spy.calls[0][1])
      expect(spy.calls[0][0] - t0 <= 1000).toBe(true)
      expect(await waitFor(() => p.yesButton.sceneObject.enabled && p.noButton.sceneObject.enabled, 30000)).toBe(true)
      expect(p.promptText.text).toBe("Breathing normally?")
    } finally {
      spy.restore()
    }
  }
}
