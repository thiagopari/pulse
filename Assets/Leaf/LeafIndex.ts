import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {C1PracticeFirstLine} from "./C1PracticeFirstLine"
import {C2NoTargetRing} from "./C2NoTargetRing"
import {C3RateLabels} from "./C3RateLabels"
import {C4MicReplyOrFallback} from "./C4MicReplyOrFallback"
import {C5ThirtyGoodDone} from "./C5ThirtyGoodDone"
import {DemoTake} from "./DemoTake"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "c1-practice-first-line", typename: C1PracticeFirstLine.getTypeName()},
    {id: "c2-no-target-ring", typename: C2NoTargetRing.getTypeName()},
    {id: "c3-rate-labels", typename: C3RateLabels.getTypeName()},
    {id: "c4-mic-reply-or-fallback", typename: C4MicReplyOrFallback.getTypeName()},
    {id: "c5-thirty-good-done", typename: C5ThirtyGoodDone.getTypeName()},
    {id: "demo-take", typename: DemoTake.getTypeName()},
  ]
}
