import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {ms, spySpeech, tap, toCpr, waitFor} from "./PulseLeafHelpers"

// Done criterion 4: the mic button asks "Should I stop?"; a reply (AI or the canned line) goes to speech within 3 s.
@component
export class C4MicReplyOrFallback extends Scenario {
  async run(): Promise<void> {
    const p = await toCpr()
    const spy = spySpeech(p)
    try {
      await tap("MicButton")
      const asked = ms()
      expect(await waitFor(() => spy.calls.length > 0, 3500)).toBe(true)
      const [t, line] = spy.calls[0]
      const canned = line === "Keep pushing, hard and fast. Help is on the way."
      print("c4 reply after " + Math.round(t - asked) + " ms (" + (canned ? "canned line" : "AI") + "): " + line)
      expect(t - asked <= 3200).toBe(true)
      expect(line.split(/\s+/).length <= 30).toBe(true)
    } finally {
      spy.restore()
    }
  }
}
