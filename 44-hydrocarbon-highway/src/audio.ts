// Procedural Web Audio synthesizer + looping lab synthesizer BGM

class LabAudioManager {
  private ctx: AudioContext | null = null;
  private bgmEl: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;
  private bgmStarted = false;

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.bgmEl) {
      this.bgmEl.muted = m;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    this.startBgm();
  }

  private startBgm(): void {
    if (this.bgmStarted) return;
    this.bgmStarted = true;
    try {
      const el = new Audio('assets/audio/bgm_lab.mp3');
      el.loop = true;
      el.volume = 0.28;
      el.muted = this.muted;
      el.play().catch(() => {
        // Will retry on next user gesture if blocked
        this.bgmStarted = false;
      });
      this.bgmEl = el;
    } catch {
      this.bgmStarted = false;
    }
  }

  private ready(): AudioContext | null {
    if (this.muted || !this.unlocked) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  // Rhythmic mechanical snap click when placing a carbon atom
  public playSnapClick(clampLevel = 0): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Crisp metallic click transient
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 520 + clampLevel * 75;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);

    // Subtle high mechanical lock tick
    const tick = ctx.createOscillator();
    const tGain = ctx.createGain();
    tick.type = 'sine';
    tick.frequency.setValueAtTime(1450 + clampLevel * 120, now + 0.018);
    tGain.gain.setValueAtTime(0.11, now + 0.018);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
    tick.connect(tGain);
    tGain.connect(ctx.destination);
    tick.start(now + 0.018);
    tick.stop(now + 0.052);
  }

  // Crisp ratchet/spark click when cycling single -> double -> triple bond
  public playBondCycle(order: number): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [440, 587.33, 783.99];
    const freq = notes[(order - 1) % 3];

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.07);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  // Tiny combustion puff / fizzle when attempting an unstable >4-bond arrangement
  public playCombustionPuff(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Short filtered noise burst (puff!)
    const sampleCount = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.pow(1 - i / sampleCount, 1.8);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(680, now);
    filter.frequency.exponentialRampToValueAtTime(190, now + 0.2);
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Soft low thump
    const thump = ctx.createOscillator();
    const tGain = ctx.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(150, now);
    thump.frequency.exponentialRampToValueAtTime(52, now + 0.12);
    tGain.gain.setValueAtTime(0.22, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    thump.connect(tGain);
    tGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.14);
  }

  // Hissing pressurized steam valve + bright chemical cascade chime when stamping APPROVED
  public playApprovedStamp(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Industrial stamp thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(185, now);
    thud.frequency.exponentialRampToValueAtTime(55, now + 0.11);
    thudGain.gain.setValueAtTime(0.3, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.13);

    // 2. Hissing steam valve release (highpass white noise envelope)
    const hissLen = Math.floor(ctx.sampleRate * 0.55);
    const buffer = ctx.createBuffer(1, hissLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < hissLen; i++) {
      const t = i / hissLen;
      const env = Math.sin(Math.min(1, t * 5) * (Math.PI / 2)) * Math.pow(1 - t, 1.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const hiss = ctx.createBufferSource();
    hiss.buffer = buffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2400, now + 0.05);
    hp.frequency.exponentialRampToValueAtTime(4200, now + 0.52);

    const hissGain = ctx.createGain();
    hissGain.gain.setValueAtTime(0.18, now + 0.05);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    hiss.connect(hp);
    hp.connect(hissGain);
    hissGain.connect(ctx.destination);
    hiss.start(now + 0.05);

    // 3. Upbeat emerald chemical cascade arpeggio (C5 - E5 - G5 - C6)
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, idx) => {
      const start = now + 0.08 + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.16, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.35);
    });
  }

  public playErase(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(170, now + 0.065);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  public playUpgrade(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [587.33, 880, 1174.66];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.06;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.15, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }
}

export const labAudio = new LabAudioManager();
