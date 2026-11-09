import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {nextFrame} from "Leaf.lspkg/Utils/common/Utils"
import {toCpr} from "./PulseLeafHelpers"

// Done criterion 2: No shows the chest target with a ring pulsing at 110 per minute.
@component
export class C2NoTargetRing extends Scenario {
  async run(): Promise<void> {
    const p = await toCpr()
    expect(p.chestTarget.sceneObject.enabled).toBe(true)
    expect(p.ring.enabled).toBe(true)
    // Sample the ring's scale every frame for 3.5 s and time its peaks.
    const peaks: number[] = []
    let a = 0, b = 0, tb = 0
    const end = getTime() + 3.5
    while (getTime() < end) {
      await nextFrame()
      const c = p.ring.getTransform().getLocalScale().x
      if (b > a && b >= c && b > 1.1) peaks.push(tb)
      a = b
      b = c
      tb = getTime() * 1000
    }
    expect(peaks.length >= 4).toBe(true)
    const perMin = 60000 / ((peaks[peaks.length - 1] - peaks[0]) / (peaks.length - 1))
    print("c2 ring pulses at " + perMin.toFixed(1) + " per minute over " + peaks.length + " peaks")
    expect(Math.abs(perMin - 110) <= 6).toBe(true)
  }
}
