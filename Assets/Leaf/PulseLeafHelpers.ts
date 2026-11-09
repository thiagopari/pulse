// Shared helpers for Pulse's LEAF scenarios. State is read through PulseMain's own @input references.
import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findInteractablesByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {sleep} from "Leaf.lspkg/Utils/common/Utils"
import {PulseMain} from "../Scripts/PulseMain"

let leaf: DefaultLeafInteractor
export const ms = (): number => getTime() * 1000

export function pulse(): any {
  const t = PulseMain.getTypeName()
  const stack: SceneObject[] = []
  for (let i = 0; i < global.scene.getRootObjectsCount(); i++) stack.push(global.scene.getRootObject(i))
  while (stack.length) {
    const o = stack.pop()
    const c = o.getComponent(t as any)
    if (c) return c
    for (let i = 0; i < o.getChildrenCount(); i++) stack.push(o.getChild(i))
  }
  throw new Error("PulseMain not found in the scene")
}

export async function waitFor(pred: () => boolean, timeoutMs: number): Promise<boolean> {
  const end = ms() + timeoutMs
  while (ms() < end) {
    if (pred()) return true
    await sleep(50)
  }
  return pred()
}

// Trigger an enabled interactable by scene-object name. Capped, so a target that hides mid-trigger can't hang the run.
export async function tap(name: string): Promise<void> {
  const target = findInteractablesByName(name, undefined, true)[0]
  if (!target) throw new Error("No enabled interactable named " + name)
  if (!leaf) leaf = new DefaultLeafInteractor()
  await Promise.race([leaf.trigger(target), sleep(1500)])
}

// Press the chest target on a start-to-start schedule, so trigger latency doesn't skew the rate.
// Stops early when the chest target hides (the drill is done).
export async function pressAt(intervalMs: number, count: number): Promise<number> {
  const p = pulse()
  let next = ms()
  let n = 0
  while (n < count && p.chestTarget.sceneObject.enabled) {
    await tap("ChestTarget")
    n++
    next += intervalMs
    const wait = next - ms()
    if (wait > 0) await sleep(wait)
  }
  return n
}

// The intro auto-runs after every Lens reset. Restarting while it plays runs two intros at once,
// and the later one hides the chest target mid-drill, so always wait for it first.
export async function settled(p: any): Promise<void> {
  if (!(await waitFor(() => p.state !== "intro", 40000))) throw new Error("Intro never finished")
}

// Get to the CPR step: restart unless the Lens is already asking about breathing, then press No.
export async function toCpr(): Promise<any> {
  const p = pulse()
  await settled(p)
  if (p.state !== "asked_breathing") { p.restart(); await settled(p) }
  if (!(await waitFor(() => p.noButton.sceneObject.enabled, 30000))) throw new Error("Yes / No never appeared")
  await tap("No")
  if (!(await waitFor(() => p.chestTarget.sceneObject.enabled, 2000))) throw new Error("Chest target never appeared")
  return p
}

// Record each line handed to speech as [time in ms, text]. restore() removes the spy.
export function spySpeech(p: any): {calls: [number, string][]; restore: () => void} {
  const calls: [number, string][] = []
  const orig = p.speakLine
  p.speakLine = (text: string) => {
    calls.push([ms(), text])
    return orig.call(p, text)
  }
  return {calls, restore: () => { delete p.speakLine }}
}
