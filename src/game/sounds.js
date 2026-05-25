let ctx = null

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)()
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

function tone(freq, type, duration, gainVal = 0.15, startFreq = null) {
  try {
    const ac = getCtx()
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.connect(gain)
    gain.connect(ac.destination)
    osc.type = type
    osc.frequency.setValueAtTime(startFreq ?? freq, ac.currentTime)
    if (startFreq) osc.frequency.exponentialRampToValueAtTime(freq, ac.currentTime + duration * 0.8)
    gain.gain.setValueAtTime(gainVal, ac.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration)
    osc.start(ac.currentTime)
    osc.stop(ac.currentTime + duration)
  } catch { /* ignore */ }
}

function noise(duration, gainVal = 0.08) {
  try {
    const ac = getCtx()
    const buf = ac.createBuffer(1, ac.sampleRate * duration, ac.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const src = ac.createBufferSource()
    src.buffer = buf
    const gain = ac.createGain()
    src.connect(gain)
    gain.connect(ac.destination)
    gain.gain.setValueAtTime(gainVal, ac.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration)
    src.start()
    src.stop(ac.currentTime + duration)
  } catch { /* ignore */ }
}

export const sounds = {
  shoot:    () => tone(880, 'square', 0.08, 0.06),
  hit:      () => { tone(220, 'sawtooth', 0.12, 0.1); noise(0.08, 0.05) },
  explode:  () => { noise(0.35, 0.12); tone(80, 'sawtooth', 0.3, 0.08) },
  powerup:  () => { tone(440, 'sine', 0.1, 0.1); setTimeout(() => tone(660, 'sine', 0.1, 0.1), 80); setTimeout(() => tone(880, 'sine', 0.15, 0.1), 160) },
  death:    () => { tone(440, 'sawtooth', 0.4, 0.12, 880); noise(0.4, 0.1) },
  gameover: () => { tone(220, 'sawtooth', 0.5, 0.15, 440); setTimeout(() => tone(110, 'sawtooth', 0.8, 0.15, 220), 300) },
  levelup:  () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 'sine', 0.15, 0.1), i * 80)) },
}
