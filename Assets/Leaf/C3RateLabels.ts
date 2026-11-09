import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {pressAt, toCpr} from "./PulseLeafHelpers"

// Done criterion 3: about 80 presses a minute reads FASTER, 110 reads GOOD, 140 reads SLOWER.
@component
export class C3RateLabels extends Scenario {
  async run(): Promise<void> {
    const p = await toCpr()
    for (const [interval, label] of [[750, "FASTER"], [545, "GOOD"], [430, "SLOWER"]] as [number, string][]) {
      await pressAt(interval, 6)
      const rate = Number(p.rateText.text)
      print("c3 every " + interval + " ms -> " + rate + "/min " + p.cueText.text)
      expect(p.cueText.text).toBe(label)
      expect(Math.abs(rate - 60000 / interval) <= 8).toBe(true)
    }
  }
}
