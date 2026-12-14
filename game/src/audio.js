// Tiny synthesized sound bank: no audio files, just oscillators and
// filtered noise made on the spot. Everything is optional — if the
// browser refuses an AudioContext the game simply stays quiet.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.reelClickAt = 0;
  }

  wake() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    } catch (err) {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol = 0.2, lowpass = 900, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const frames = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, frames, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(this.master);
    src.start(t0);
  }

  cast() {
    this.noise(0.35, 0.12, 2400);
    this.tone(520, 0.3, 'sine', 0.05, 980);
  }

  splash(big = false) {
    this.noise(big ? 0.5 : 0.3, big ? 0.32 : 0.18, big ? 700 : 1100);
    this.tone(big ? 180 : 260, 0.25, 'sine', 0.08, 90);
  }

  bite() {
    this.tone(1175, 0.12, 'triangle', 0.22);
    this.tone(1568, 0.18, 'triangle', 0.22, null, 0.1);
    this.splash(false);
  }

  hook() {
    this.tone(392, 0.14, 'square', 0.1, 587);
    this.splash(true);
  }

  reelTick(tension) {
    if (!this.ctx || this.muted) return;
    const now = performance.now();
    if (now - this.reelClickAt < 90) return;
    this.reelClickAt = now;
    this.tone(900 + tension * 9, 0.03, 'square', 0.045);
  }

  strain() {
    this.tone(140, 0.2, 'sawtooth', 0.07, 110);
  }

  caught(rare) {
    const notes = rare ? [659, 784, 988, 1319, 1568] : [523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, 0.28, 'triangle', 0.2, null, i * 0.11));
    this.splash(true);
  }

  escaped() {
    this.tone(440, 0.4, 'sine', 0.14, 196);
  }

  coin() {
    this.tone(1568, 0.09, 'square', 0.08);
    this.tone(2093, 0.16, 'square', 0.08, null, 0.07);
  }

  mission() {
    [784, 988, 1175].forEach((n, i) => this.tone(n, 0.3, 'triangle', 0.18, null, i * 0.12));
  }

  bell() {
    [880, 880, 1175].forEach((n, i) => this.tone(n, 0.5, 'sine', 0.2, null, i * 0.32));
  }
}
