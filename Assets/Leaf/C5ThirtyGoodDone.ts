import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {pressAt, spySpeech, tap, toCpr} from "./PulseLeafHelpers"

// Done criterion 5: 30 good presses end the drill with the done line and an Again button.
@component
export class C5ThirtyGoodDone extends Scenario {
  async run(): Promise<void> {
    const p = await toCpr()
    const spy = spySpeech(p)
    let n = 0
    try {
      n = await pressAt(545, 40) // stops once the chest target hides
    } finally {
      spy.restore()
    }
    print("c5 presses to done: " + n)
    expect(p.againButton.sceneObject.enabled).toBe(true)
    expect(p.cueText.text).toBe("GOOD")
    expect(n >= 31 && n <= 33).toBe(true) // the first press starts the clock; the next 30 are GOOD
    expect(spy.calls.some(([, line]) => line.includes("doing great"))).toBe(true)
    await tap("Again")
    expect(p.practiceText.enabled).toBe(true)
  }
}
