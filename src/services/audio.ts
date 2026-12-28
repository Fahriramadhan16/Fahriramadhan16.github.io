// Centralized synthesized Web Audio service. No autoplay, no music, no remote files.
import { siteConfig } from '../config/site.ts'

export type SoundKind =
  | 'chatBell'
  | 'tap'
  | 'nav'
  | 'switch'
  | 'back'
  | 'modalOpen'
  | 'modalClose'
  | 'copy'
  | 'success'
  | 'error'

export type SoundState = {
  enabled: boolean
  volume: number
}

const memoryStore = new Map<string, string>()

export function readPref(key: string, fallback: string): string {
  try {
    const current = localStorage.getItem(siteConfig.storagePrefix + key)
    if (current !== null) return current
    for (const prefix of siteConfig.legacyStoragePrefixes) {
      const legacy = localStorage.getItem(prefix + key)
      if (legacy !== null) return legacy
    }
    return memoryStore.get(key) ?? fallback
  } catch {
    return memoryStore.get(key) ?? fallback
  }
}

export function writePref(key: string, value: string): void {
  memoryStore.set(key, value)
  try {
    localStorage.setItem(siteConfig.storagePrefix + key, value)
  } catch {
    /* private window or blocked storage — keep in-memory state */
  }
}

export function resetAllPrefs(): void {
  memoryStore.clear()
  try {
    for (const prefix of [siteConfig.storagePrefix, ...siteConfig.legacyStoragePrefixes]) {
      for (const k of ['theme', 'sound', 'volume']) {
        localStorage.removeItem(prefix + k)
      }
    }
  } catch {
    /* storage unavailable */
  }
}

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return siteConfig.sound.defaultVolume
  return Math.min(1, Math.max(0, Math.round(value * 100) / 100))
}

export function synthesize(rate: number, kind: SoundKind): Float32Array<ArrayBuffer> {
  if (kind === 'chatBell') {
    // A single struck bell with inharmonic partials and a short, soft attack.
    const samples = new Float32Array(Math.ceil(rate * 0.68))
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate
      const phase = 2 * Math.PI * 824 * t
      const envelope = Math.min(t / 0.006, 1, (samples.length - 1 - i) / (rate * 0.03))
      samples[i] = envelope * (0.34 * Math.sin(phase) * Math.exp(-6 * t)
        + 0.15 * Math.sin(phase * 2.016) * Math.exp(-9 * t)
        + 0.06 * Math.sin(phase * 3.72) * Math.exp(-18 * t))
    }
    return samples
  }
  if (kind === 'success' || kind === 'copy') {
    const duration = 0.095
    const f1 = kind === 'copy' ? 620 : 660
    const f2 = kind === 'copy' ? 930 : 880
    const samples = new Float32Array(Math.ceil(rate * duration))
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate
      const split = 0.036
      const freq = t < split ? f1 : f2
      const lt = t < split ? t : t - split
      const env = Math.min(lt * 620, 1) * Math.exp(-lt * 54)
      const tail = Math.min((duration - t) * 200, 1)
      samples[i] = 0.3 * Math.sin(2 * Math.PI * freq * lt) * env * Math.max(0, tail)
    }
    return samples
  }

  if (kind === 'error') {
    const duration = 0.09
    const samples = new Float32Array(Math.ceil(rate * duration))
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate
      const freq = t < 0.04 ? 320 : 240
      const lt = t < 0.04 ? t : t - 0.04
      const env = Math.min(lt * 500, 1) * Math.exp(-lt * 62)
      const tail = Math.min((duration - t) * 180, 1)
      samples[i] = 0.28 * Math.sin(2 * Math.PI * freq * lt) * env * Math.max(0, tail)
    }
    return samples
  }

  if (kind === 'modalOpen' || kind === 'modalClose') {
    const duration = 0.068
    const startFreq = kind === 'modalOpen' ? 480 : 620
    const endFreq = kind === 'modalOpen' ? 690 : 410
    const samples = new Float32Array(Math.ceil(rate * duration))
    for (let i = 0; i < samples.length; i++) {
      const t = i / rate
      const p = t / duration
      const freq = startFreq + (endFreq - startFreq) * p
      const env = Math.min(t * 700, 1) * Math.exp(-t * 68)
      const tail = Math.min((duration - t) * 260, 1)
      samples[i] = 0.26 * Math.sin(2 * Math.PI * freq * t) * env * Math.max(0, tail)
    }
    return samples
  }

  const toneMap: Record<'tap' | 'nav' | 'switch' | 'back', number> = {
    tap: 760,
    nav: 860,
    switch: 1010,
    back: 540,
  }
  const tone = toneMap[kind]
  const samples = new Float32Array(Math.ceil(rate * 0.072))
  let seed = 56
  let low = 0
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    seed = (seed * 16807) % 2147483647
    const noise = seed / 1073741824 - 1
    low = 0.72 * low + 0.28 * noise
    const contact = 0.22 * (noise - low) * Math.exp(-t * 740)
    const shell =
      0.24 *
      Math.sin(2 * Math.PI * t * tone * (1 - 0.08 * Math.min(t / 0.008, 1))) *
      Math.exp(-t * 160)
    const body = (0.11 * Math.sin(2 * Math.PI * t * tone * 0.49) + 0.12 * low) * Math.exp(-t * 118)
    const tail = t > 0.01 ? 0.05 * low * Math.exp(-(t - 0.01) * 300) : 0
    samples[i] = (contact + shell + body + tail) * Math.min(t * 14000, 1) * 0.65
  }
  return samples
}

export class SoundService {
  private context: AudioContext | undefined
  private master: GainNode | undefined
  private clips = new Map<SoundKind, AudioBuffer>()
  private lastPlayedAt = 0
  private lastTimestamp = -1
  private enabled: boolean
  private volume: number

  constructor() {
    this.enabled = readPref('sound', siteConfig.sound.defaultEnabled ? 'on' : 'off') !== 'off'
    const storedVol = Number(readPref('volume', String(siteConfig.sound.defaultVolume)))
    this.volume = clampVolume(Number.isFinite(storedVol) ? storedVol : siteConfig.sound.defaultVolume)
  }

  // Called from a direct user gesture so browsers can resume Web Audio.
  async armChatBell(): Promise<boolean> {
    if (typeof AudioContext === 'undefined') return false
    try {
      const ctx = (this.context ??= new AudioContext())
      if (ctx.state !== 'running') await ctx.resume()
      return ctx.state === 'running'
    } catch { return false }
  }

  getState(): SoundState {
    return { enabled: this.enabled, volume: this.volume }
  }

  setEnabled(next: boolean, playConfirm = false): SoundState {
    this.enabled = next
    writePref('sound', next ? 'on' : 'off')
    if (this.master && this.context) {
      this.master.gain.setValueAtTime(next ? this.volume : 0, this.context.currentTime)
    }
    if (next && playConfirm) this.play('switch', { force: true })
    return this.getState()
  }

  setVolume(next: number): SoundState {
    this.volume = clampVolume(next)
    writePref('volume', String(this.volume))
    if (this.master && this.context) {
      this.master.gain.setValueAtTime(this.enabled ? this.volume : 0, this.context.currentTime)
    }
    return this.getState()
  }

  reset(): SoundState {
    this.enabled = siteConfig.sound.defaultEnabled
    this.volume = siteConfig.sound.defaultVolume
    if (this.master && this.context) {
      this.master.gain.setValueAtTime(this.volume, this.context.currentTime)
    }
    return this.getState()
  }

  testSound(): boolean {
    return this.play('success', { force: true })
  }

  play(kind: SoundKind = 'tap', options?: { force?: boolean; eventTimestamp?: number }): boolean {
    if (!this.enabled && !options?.force) return false
    if (this.volume <= 0 && !options?.force) return false
    if (typeof AudioContext === 'undefined') return false

    const now = performance.now()
    if (options?.eventTimestamp !== undefined && options.eventTimestamp === this.lastTimestamp) {
      return false
    }
    if (kind !== 'chatBell' && !options?.force && now - this.lastPlayedAt < siteConfig.sound.dedupeMs) {
      return false
    }

    this.lastPlayedAt = now
    if (options?.eventTimestamp !== undefined) this.lastTimestamp = options.eventTimestamp

    try {
      const ctx = (this.context ??= new AudioContext())
      const targetGain = options?.force ? Math.max(0.2, this.volume) : this.volume
      if (!this.master) {
        this.master = ctx.createGain()
        this.master.gain.value = targetGain
        this.master.connect(ctx.destination)
      } else {
        this.master.gain.setValueAtTime(targetGain, ctx.currentTime)
      }
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})

      let buffer = this.clips.get(kind)
      if (!buffer) {
        const wave = synthesize(ctx.sampleRate, kind)
        buffer = ctx.createBuffer(1, wave.length, ctx.sampleRate)
        buffer.copyToChannel(wave, 0)
        this.clips.set(kind, buffer)
      }

      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(this.master)
      source.start()
      return true
    } catch {
      return false
    }
  }
}

export const soundService = new SoundService()
