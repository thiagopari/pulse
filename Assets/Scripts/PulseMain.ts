import {Button} from "SpectaclesUIKit.lspkg/Scripts/Components/Button/Button"
import {OpenAI} from "RemoteServiceGateway.lspkg/HostedExternal/OpenAI"
import {OpenAITypes} from "RemoteServiceGateway.lspkg/HostedExternal/OpenAITypes"
import {Gemini} from "RemoteServiceGateway.lspkg/HostedExternal/Gemini"
import {GeminiTypes} from "RemoteServiceGateway.lspkg/HostedExternal/GoogleGenAITypes"

@component
export class PulseMain extends BaseScriptComponent {
  @input yesButton: Button
  @input noButton: Button
  @input chestTarget: Button
  @input micButton: Button
  @input againButton: Button
  @input practiceText: Text3D
  @input promptText: Text3D
  @input rateText: Text3D
  @input cueText: Text3D
  @input ring: SceneObject
  private state = "intro"
  private intervals: number[] = []
  private lastPressMs = 0
  private presses = 0
  private goodPresses = 0
  private pulseElapsed = 0
  private audio: AudioComponent
  private aiGeneration = 0
  private pending = 0 // speech or AI requests in flight; routine cues wait for them

  private started = false
  // Lens Studio calls onAwake on its own, not onStart, so bind it here (found by LEAF c1: the intro never ran).
  onAwake(): void { this.createEvent("UpdateEvent").bind(() => this.update()); this.createEvent("OnStartEvent").bind(() => this.onStart()) }

  onStart(): void {
    if (this.started) return; this.started = true
    this.yesButton.initialize(); this.noButton.initialize(); this.chestTarget.initialize()
    this.micButton.initialize(); this.againButton.initialize()
    this.yesButton.onTriggerUp.add(() => { void this.onUtterance("yes") })
    this.noButton.onTriggerUp.add(() => { void this.onUtterance("no") })
    this.chestTarget.onTriggerUp.add(() => this.press())
    this.micButton.onTriggerUp.add(() => { void this.onUtterance("Should I stop?") })
    this.againButton.onTriggerUp.add(() => { this.restart() })
    this.audio = this.sceneObject.createComponent("AudioComponent") as AudioComponent
    this.audio.volume = 1
    this.restart()
  }

  private setState(next: string): void {
    this.state = next
    this.practiceText.enabled = next === "intro"
    this.yesButton.sceneObject.enabled = next === "asked_breathing"
    this.noButton.sceneObject.enabled = next === "asked_breathing"
    this.chestTarget.sceneObject.enabled = next === "cpr"
    this.micButton.sceneObject.enabled = next === "cpr"
    this.againButton.sceneObject.enabled = next === "done"
    this.ring.enabled = next === "cpr"
    this.rateText.enabled = next === "cpr" || next === "done"
    this.cueText.enabled = next === "cpr" || next === "done"
    this.promptText.enabled = next === "asked_breathing"
    if (next === "asked_breathing") this.promptText.text = "Breathing normally?"
    if (next === "cpr") { this.rateText.text = "0"; this.cueText.text = "FASTER" }
    if (next === "done") this.cueText.text = "GOOD"
  }

  private async speakLine(text: string): Promise<void> {
    try {
      this.pending++
      const track = await OpenAI.speech({model:"gpt-4o-mini-tts",input:text,voice:"sage",instructions:"Speak as a calm, warm, clear 911 dispatcher. Natural pace, reassuring, no theatrics."}).then(t => { this.pending--; return t }, e => { this.pending--; throw e })
      if (this.audio.audioTrack) this.audio.stop(false); this.audio.audioTrack = track
      await new Promise<void>((resolve) => { this.audio.setOnFinish(() => resolve()); this.audio.play(1) })
    } catch (e) { print("Pulse speech unavailable; continuing with visual controls. " + e) }
  }

  private async runIntro(): Promise<void> {
    await this.speakLine("This is CPR practice. In a real emergency, call 911 first.")
    await this.speakLine("911, what's your emergency?")
    await this.speakLine("Is he breathing normally?")
    this.setState("asked_breathing")
  }

  private async onUtterance(text: string): Promise<void> {
    const normalized = text.toLowerCase().trim()
    if (normalized === "yes") {
      if (this.state === "asked_breathing") await this.speakLine("Stay with him and watch his breathing. If it stops, tell me.")
      return
    }
    if (normalized === "no") {
      if (this.state !== "asked_breathing") return
      this.setState("cpr")
      await this.speakLine("Kneel beside him. Hands in the centre of the chest. Push hard and fast. I'll count with you.")
      return
    }
    if (normalized === "again") { this.restart(); return }
    if (this.state !== "cpr") return
    this.promptText.text = "\"" + text + "\""; this.promptText.enabled = true // show what was heard
    await this.askDispatcher(text)
    if (this.state === "cpr") this.promptText.enabled = false
  }

  private async askDispatcher(question: string): Promise<void> {
    const generation = ++this.aiGeneration
    const system = "You are a calm 911 dispatcher coaching a caller through hands-only CPR practice on an adult. This is practice, not a real emergency. State: " + this.state + ". Current rate: " + this.currentRate() + " per minute. Presses so far: " + this.presses + ". Facts: push 100-120 per minute, at least 5 cm deep, let the chest rise fully, no breaths for untrained callers, do not stop until help or an AED arrives. Reply in ONE short spoken sentence, under 20 words, plain words, no lists. If asked something unrelated, steer back to the compressions."
    let answer: string | null = null
    try {
      const ai = OpenAI.chatCompletions({model:"gpt-4o-mini",messages:[{role:"system",content:system},{role:"user",content:question}]}).then(r => r.choices?.[0]?.message?.content ?? "").catch(async () => {
        const req: GeminiTypes.Models.GenerateContentRequest = {model:"gemini-2.0-flash",type:"generateContent",body:{contents:[{role:"user",parts:[{text:system + " Caller: " + question}]}]}}
        const r = await Gemini.models(req)
        return r.candidates?.[0]?.content?.parts?.[0]?.text ?? ""
      })
      const timeout = new Promise<string>(resolve => { const e = this.createEvent("DelayedCallbackEvent") as DelayedCallbackEvent; e.bind(() => resolve("")); e.reset(3) })
      this.pending++
      try { answer = await Promise.race([ai, timeout]) } finally { this.pending-- }
    } catch (e) { answer = null }
    if (generation !== this.aiGeneration) return
    const clean = (answer ?? "").trim()
    if (!clean || clean.split(/\s+/).length > 30) { await this.speakLine("Keep pushing, hard and fast. Help is on the way."); return }
    await this.speakLine(clean)
  }

  private currentRate(): number {
    if (!this.intervals.length) return 0
    return Math.round(60000 / (this.intervals.reduce((a,b) => a+b,0) / this.intervals.length))
  }

  private press(): void {
    if (this.state !== "cpr") return
    const now = getTime() * 1000; this.presses++
    if (this.lastPressMs > 0) {
      this.intervals.push(now - this.lastPressMs); if (this.intervals.length > 4) this.intervals.shift()
      const rate = this.currentRate(); this.rateText.text = rate.toString()
      if (rate < 100) this.cueText.text = "FASTER"
      else if (rate > 120) this.cueText.text = "SLOWER"
      else { this.cueText.text = "GOOD"; this.goodPresses++ }
      if (this.presses % 10 === 0 && !this.pending && !this.audio.isPlaying()) { // routine cues never talk over the dispatcher
        if (rate < 100) void this.speakLine("Faster. Push faster.")
        else if (rate > 120) void this.speakLine("A little slower.")
        else void this.speakLine("Good. Keep that pace.")
      }
      if (this.goodPresses >= 30) { this.setState("done"); void this.speakLine("You're doing great. Keep going. Help is on the way.") }
    }
    this.lastPressMs = now
  }

  private update(): void {
    if (this.state === "cpr") {
      this.pulseElapsed += getDeltaTime(); const p = 60 / 110; const phase = (this.pulseElapsed % p) / p
      const bump = phase < 0.5 ? phase * 2 : (1 - phase) * 2; const s = 8 * (1 + 0.15 * bump) // 8 = ring size; scale 1 drew a 1.5 cm dot
      this.ring.getTransform().setLocalScale(new vec3(s,s,1))
    }
  }

  private restart(): void {
    this.intervals = []; this.lastPressMs = 0; this.presses = 0; this.goodPresses = 0; this.pulseElapsed = 0
    this.setState("intro")
    if (this.audio) void this.runIntro()
  }
}
