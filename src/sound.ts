// Everything is synthesized, so the site ships no audio files.
type Effect = 'shot' | 'hit' | 'switch'
let audio: AudioContext | undefined
let noise: AudioBuffer | undefined
let master: DynamicsCompressorNode | undefined

function burst(
  at: number,
  length: number,
  type: BiquadFilterType,
  from: number,
  to: number,
  level: number,
) {
  const src = audio!.createBufferSource()
  const filter = audio!.createBiquadFilter()
  const gain = audio!.createGain()
  src.buffer = noise!
  src.playbackRate.value = 0.94 + Math.random() * 0.12
  filter.type = type
  filter.frequency.setValueAtTime(from, at)
  filter.frequency.exponentialRampToValueAtTime(to, at + length)
  gain.gain.setValueAtTime(level, at)
  gain.gain.exponentialRampToValueAtTime(0.0008, at + length)
  src.connect(filter).connect(gain).connect(master!)
  src.start(at, Math.random() * 0.5, length)
}
function tone(
  at: number,
  length: number,
  from: number,
  to: number,
  level: number,
  type: OscillatorType,
) {
  const osc = audio!.createOscillator()
  const gain = audio!.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(from, at)
  osc.frequency.exponentialRampToValueAtTime(to, at + length)
  gain.gain.setValueAtTime(level, at)
  gain.gain.exponentialRampToValueAtTime(0.0008, at + length)
  osc.connect(gain).connect(master!)
  osc.start(at)
  osc.stop(at + length)
}
export function play(effect: Effect) {
  if (!window.AudioContext) return
  if (!audio) {
    audio = new AudioContext({ latencyHint: 'interactive' })
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    master = audio.createDynamicsCompressor()
    master.connect(audio.destination)
  }
  if (audio.state === 'suspended') void audio.resume()
  const now = audio.currentTime
  if (effect === 'switch') {
    tone(now, 0.05, 520, 780, 0.07, 'sine')
    return
  }
  // Suppressed shot: a low thump, muffled gas and the slide returning.
  tone(now, 0.09, 165, 44, 0.34, 'sine')
  burst(now, 0.13, 'lowpass', 2600, 280, 0.42)
  burst(now + 0.004, 0.035, 'bandpass', 3800, 2400, 0.14)
  burst(now + 0.062, 0.026, 'highpass', 4200, 5600, 0.07)
  if (effect === 'hit') {
    tone(now + 0.012, 0.16, 1320, 1180, 0.13, 'sine')
    tone(now + 0.012, 0.09, 2640, 2400, 0.05, 'triangle')
    burst(now + 0.015, 0.12, 'highpass', 2400, 6800, 0.08)
  }
}
