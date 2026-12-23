import type { MonomerType } from '../types';

export class SoundManager {
  private ctx: AudioContext | null = null;
  private bgmEl: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;

  // Continuous tension hum nodes
  private tensionOsc: OscillatorNode | null = null;
  private tensionGain: GainNode | null = null;
  private tensionFilter: BiquadFilterNode | null = null;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgmEl && !this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
      return;
    }

    this.unlocked = true;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      try {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.setupTensionHum();
      } catch {
        this.ctx = null;
      }
    }

    try {
      const audio = new Audio('assets/audio/lab_bgm.mp3');
      audio.loop = true;
      audio.volume = 0.24;
      audio.muted = this.muted;
      this.bgmEl = audio;
      if (!this.muted) {
        audio.play().catch(() => {});
      }
    } catch {
      this.bgmEl = null;
    }
  }

  private setupTensionHum(): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 110;
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    filter.Q.value = 3.5;
    gain.gain.value = 0.0001;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();

    this.tensionOsc = osc;
    this.tensionFilter = filter;
    this.tensionGain = gain;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgmEl) {
      this.bgmEl.muted = muted;
      if (!muted && this.unlocked && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
    }
    if (muted && this.tensionGain && this.ctx) {
      this.tensionGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public updateTensionHum(strain01: number, active: boolean): void {
    if (!this.ctx || !this.tensionGain || !this.tensionOsc || !this.tensionFilter) return;
    const now = this.ctx.currentTime;
    if (this.muted || !active || strain01 < 0.08) {
      this.tensionGain.gain.setTargetAtTime(0.0001, now, 0.06);
      return;
    }
    const clamped = Math.max(0, Math.min(1, strain01));
    const targetFreq = 115 + clamped * 290;
    const targetCutoff = 280 + clamped * 1400;
    const targetGain = 0.012 + clamped * 0.042;
    this.tensionOsc.frequency.setTargetAtTime(targetFreq, now, 0.05);
    this.tensionFilter.frequency.setTargetAtTime(targetCutoff, now, 0.05);
    this.tensionGain.gain.setTargetAtTime(targetGain, now, 0.05);
  }

  public playBeadPlace(type: MonomerType): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const baseFreq: Record<MonomerType, number> = {
      flex: 520,
      elasto: 420,
      aramid: 680,
      thermo: 780,
      bio: 590,
    };
    const freq = baseFreq[type] ?? 520;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type === 'aramid' || type === 'thermo' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + 0.065);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playLinkConnect(isCrossLink: boolean): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isCrossLink ? 'triangle' : 'sine';
    const startF = isCrossLink ? 740 : 610;
    const endF = isCrossLink ? 1120 : 840;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.06);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.085);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playErase(): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.08);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playBondSnap(isBrittle: boolean): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Crisp noise transient
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.07);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = isBrittle ? 2600 : 1200;
    filter.Q.value = isBrittle ? 2.2 : 1.1;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(isBrittle ? 0.22 : 0.16, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.ctx.destination);
    noise.start(now);

    // Recoil twang
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = isBrittle ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isBrittle ? 980 : 480, now);
    osc.frequency.exponentialRampToValueAtTime(isBrittle ? 260 : 120, now + 0.11);
    oGain.gain.setValueAtTime(0.12, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(oGain);
    oGain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playImpactBounce(intensity01: number): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const amp = 0.08 + Math.min(1, intensity01) * 0.14;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160 + intensity01 * 70, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.14);
    gain.gain.setValueAtTime(amp, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playContractResult(passed: boolean, stars: number): void {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = passed
      ? stars >= 3
        ? [523.25, 659.25, 783.99, 1046.5]
        : [523.25, 659.25, 783.99]
      : [330, 261.63];

    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.095;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = passed ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(passed ? 0.12 : 0.07, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }
}
