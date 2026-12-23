export class AudioManager {
  private ctx: AudioContext | null = null;
  private bgm: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;

  // Continuous engine roar nodes
  private roarSource: AudioBufferSourceNode | null = null;
  private roarGain: GainNode | null = null;
  private roarFilter: BiquadFilterNode | null = null;
  private roarSubOsc: OscillatorNode | null = null;
  private roarSubGain: GainNode | null = null;

  // Continuous RCS hiss nodes
  private rcsSource: AudioBufferSourceNode | null = null;
  private rcsGain: GainNode | null = null;
  private rcsActive = false;

  private noiseBuffer: AudioBuffer | null = null;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgm) {
      this.bgm.muted = muted;
    }
    if (muted) {
      this.stopRocketRoar();
      this.setRcsHiss(false);
    } else if (this.unlocked && this.bgm && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgm && this.bgm.paused && !this.muted) {
        this.bgm.play().catch(() => {});
      }
      return;
    }
    this.unlocked = true;

    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.buildNoiseBuffer();
      }
    } catch {
      this.ctx = null;
    }

    try {
      this.bgm = new Audio('assets/audio/bgm_spaceport.mp3');
      this.bgm.loop = true;
      this.bgm.volume = 0.3;
      this.bgm.muted = this.muted;
      if (!this.muted) {
        this.bgm.play().catch(() => {});
      }
    } catch {
      this.bgm = null;
    }
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  public playClick(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playPumpTick(normalizedLevel: number): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const baseFreq = 180 + Math.max(0, Math.min(1, normalizedLevel)) * 260;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, now + 0.04);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playRatioLock(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 1046.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playCountdownBeep(isIgnition = false): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isIgnition ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(isIgnition ? 880 : 440, now);
    const dur = isIgnition ? 0.35 : 0.14;
    gain.gain.setValueAtTime(isIgnition ? 0.12 : 0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  public startRocketRoar(): void {
    if (this.muted || !this.ctx || !this.noiseBuffer || this.roarSource) return;
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.Q.setValueAtTime(1.2, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.35);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);

    const sub = this.ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(52, now);
    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.11, now + 0.35);
    sub.connect(subGain);
    subGain.connect(this.ctx.destination);
    sub.start(now);

    this.roarSource = src;
    this.roarFilter = filter;
    this.roarGain = gain;
    this.roarSubOsc = sub;
    this.roarSubGain = subGain;
  }

  public setRocketRoarIntensity(intensity: number): void {
    if (!this.ctx || !this.roarGain || !this.roarFilter || !this.roarSubGain) {
      return;
    }
    const clamped = Math.max(0, Math.min(1, intensity));
    const now = this.ctx.currentTime;
    this.roarGain.gain.setTargetAtTime(0.04 + clamped * 0.24, now, 0.06);
    this.roarFilter.frequency.setTargetAtTime(220 + clamped * 560, now, 0.08);
    this.roarSubGain.gain.setTargetAtTime(0.02 + clamped * 0.1, now, 0.06);
  }

  public stopRocketRoar(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      if (this.roarGain) {
        this.roarGain.gain.cancelScheduledValues(now);
        this.roarGain.gain.setTargetAtTime(0.0001, now, 0.08);
      }
      if (this.roarSubGain) {
        this.roarSubGain.gain.cancelScheduledValues(now);
        this.roarSubGain.gain.setTargetAtTime(0.0001, now, 0.08);
      }
      const oldSrc = this.roarSource;
      const oldSub = this.roarSubOsc;
      setTimeout(() => {
        try {
          oldSrc?.stop();
          oldSub?.stop();
        } catch {
          // ignore
        }
      }, 260);
    } catch {
      // ignore
    }
    this.roarSource = null;
    this.roarGain = null;
    this.roarFilter = null;
    this.roarSubOsc = null;
    this.roarSubGain = null;
  }

  public setRcsHiss(active: boolean): void {
    if (this.muted || !this.ctx || !this.noiseBuffer) {
      active = false;
    }
    if (active === this.rcsActive) return;
    this.rcsActive = active;

    if (active && this.ctx && this.noiseBuffer) {
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2400, now);
      hp.Q.setValueAtTime(0.9, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.03);

      src.connect(hp);
      hp.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);

      this.rcsSource = src;
      this.rcsGain = gain;
    } else if (this.ctx) {
      const now = this.ctx.currentTime;
      if (this.rcsGain) {
        this.rcsGain.gain.setTargetAtTime(0.0001, now, 0.03);
      }
      const oldSrc = this.rcsSource;
      setTimeout(() => {
        try {
          oldSrc?.stop();
        } catch {
          // ignore
        }
      }, 120);
      this.rcsSource = null;
      this.rcsGain = null;
    }
  }

  public playBounceWarning(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.16;
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.linearRampToValueAtTime(340, t + 0.12);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    }
  }

  public playDockingClunk(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // 1. Heavy metallic thud
    const thud = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(145, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    thudGain.gain.setValueAtTime(0.32, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    thud.connect(thudGain);
    thudGain.connect(this.ctx.destination);
    thud.start(now);
    thud.stop(now + 0.24);

    // 2. Metallic latch ring
    const ring = this.ctx.createOscillator();
    const ringGain = this.ctx.createGain();
    ring.type = 'square';
    ring.frequency.setValueAtTime(790, now + 0.03);
    ring.frequency.exponentialRampToValueAtTime(510, now + 0.18);
    ringGain.gain.setValueAtTime(0.09, now + 0.03);
    ringGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    ring.connect(ringGain);
    ringGain.connect(this.ctx.destination);
    ring.start(now + 0.03);
    ring.stop(now + 0.22);

    // 3. Success confirmation triad
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + 0.18 + i * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  public playFailTone(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.45);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }
}
