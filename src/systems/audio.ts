import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class AudioSystem {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'chemistry_world_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    try {
      const res = await this.mgr.load({
        bgm: 'assets/audio/chemistry_world_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
    }
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  setMuted(muted: boolean): void {
    this.mgr.setMuted(muted);
  }

  toggleMute(): boolean {
    const next = this.mgr.toggleMute();
    if (!next) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  private getCtxAndBus(): { ctx: AudioContext; bus: GainNode } | null {
    if (this.mgr.isMuted()) return null;
    this.mgr.unlock();
    if (!this.mgr.context || !this.mgr.sfxGain) return null;
    return { ctx: this.mgr.context, bus: this.mgr.sfxGain };
  }

  /** Tactile liquid bubbling sound (for beakers, potions, water splashes) */
  playBubble(count = 4): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    for (let i = 0; i < count; i++) {
      const t = now + i * 0.055 + Math.random() * 0.025;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const baseFreq = 260 + Math.random() * 240 + i * 45;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.15, t + 0.075);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);

      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 0.09);
    }
  }

  /** Soft glass beaker clink (for UI clicks, selecting spaces, flame-test lamps) */
  playBeakerClink(pitchMult = 1): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const freqs = [1180 * pitchMult, 1790 * pitchMult];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(idx === 0 ? 0.14 : 0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + (idx === 0 ? 0.19 : 0.12));
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.21);
    });
  }

  /** Playful pop when picking up or dropping the avatar */
  playPop(rising = true): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(rising ? 320 : 520, now);
    osc.frequency.exponentialRampToValueAtTime(rising ? 620 : 280, now + 0.09);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  /** Cheerful marimba/chime arpeggio when earning a sticker or unlocking a hat */
  playStickerChime(grand = false): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const notes = grand ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.08;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  /** Soft rain patter when tapping a cloud */
  playRain(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const f = 900 + Math.random() * 700;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.65, t + 0.04);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(t);
      osc.stop(t + 0.05);
    }
  }

  /** Playful boat horn */
  playBoatHorn(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    [220, 277.18].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(620, now);
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.03);
      gain.gain.setValueAtTime(0.08, now + 0.22);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.36);
    });
  }

  /** Firework burst pop + shimmer */
  playFirework(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const whistle = ctx.createOscillator();
    const wGain = ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(520, now);
    whistle.frequency.exponentialRampToValueAtTime(1480, now + 0.16);
    wGain.gain.setValueAtTime(0.08, now);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
    whistle.connect(wGain);
    wGain.connect(bus);
    whistle.start(now);
    whistle.stop(now + 0.18);

    [1320, 1568, 1760, 2093].forEach((f, idx) => {
      const t = now + 0.16 + idx * 0.03;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  /** Physics World: Warm brass pendulum clock chime */
  playPendulumChime(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    [440, 880, 1318.5].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(idx === 0 ? 0.18 : 0.07 / idx, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.68);
    });
  }

  /** Physics World: Crisp streetlamp circuit switch click + spark */
  playCircuitSwitch(on: boolean): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(on ? 540 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 960 : 210, now + 0.06);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Physics World: Crystalline prism rainbow dispersion shimmer */
  playPrismRainbow(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const notes = [659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98];
    notes.forEach((f, i) => {
      const t = now + i * 0.035;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }

  /** Earth & Space World: Harmless cartoon volcano ash-ring puff */
  playVolcanoPuff(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.24);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.3);

    // Pop overtone for cartoon ash ring
    const pop = ctx.createOscillator();
    const pGain = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(280, now + 0.05);
    pop.frequency.exponentialRampToValueAtTime(520, now + 0.14);
    pGain.gain.setValueAtTime(0.11, now + 0.05);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    pop.connect(pGain);
    pGain.connect(bus);
    pop.start(now + 0.05);
    pop.stop(now + 0.17);
  }

  /** Earth & Space World: Celestial chime when cycling lunar phases in the sky */
  playMoonChime(phaseIdx = 0): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1174.66];
    const base = scale[phaseIdx % scale.length];
    [base, base * 1.5].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.04);
      g.gain.setValueAtTime(0.001, now + idx * 0.04);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.14 : 0.08, now + idx * 0.04 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.04 + 0.55);
      osc.connect(g);
      g.connect(bus);
      osc.start(now + idx * 0.04);
      osc.stop(now + idx * 0.04 + 0.58);
    });
  }

  /** Biology & Life World: Soft airy golden pollen puff shimmer */
  playPollenPuff(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    [587.33, 739.99, 880, 1174.66].forEach((f, idx) => {
      const t = now + idx * 0.035;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.12, t + 0.16);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  /** Biology & Life World: Bright sunny chloroplast ATP sparkle */
  playAtpSparkle(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    [880, 1108.73, 1318.51, 1760].forEach((f, idx) => {
      const t = now + idx * 0.03;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  /** Biology & Life World: Playful sea otter pop & chirp from swaying kelp */
  playOtterPop(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    // Water pop
    const pop = ctx.createOscillator();
    const pg = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(240, now);
    pop.frequency.exponentialRampToValueAtTime(640, now + 0.08);
    pg.gain.setValueAtTime(0.16, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    pop.connect(pg);
    pg.connect(bus);
    pop.start(now);
    pop.stop(now + 0.11);

    // Cute otter squeak-chirp
    const chirp = ctx.createOscillator();
    const cg = ctx.createGain();
    chirp.type = 'sine';
    chirp.frequency.setValueAtTime(760, now + 0.09);
    chirp.frequency.exponentialRampToValueAtTime(1180, now + 0.16);
    chirp.frequency.exponentialRampToValueAtTime(920, now + 0.22);
    cg.gain.setValueAtTime(0.001, now + 0.09);
    cg.gain.linearRampToValueAtTime(0.13, now + 0.11);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    chirp.connect(cg);
    cg.connect(bus);
    chirp.start(now + 0.09);
    chirp.stop(now + 0.26);
  }

  /** Elementary Math World: Playful emerald tree frog ribbit + pond hop */
  playFrogRibbit(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    [0, 0.11].forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      const startF = idx === 0 ? 220 : 280;
      const endF = idx === 0 ? 460 : 620;
      osc.frequency.setValueAtTime(startF, t);
      osc.frequency.exponentialRampToValueAtTime(endF, t + 0.08);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.1);
    });
  }

  /** Elementary Math World: Cheerful town-square bell tower chime */
  playBellChime(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const partials = [
      { f: 659.25, vol: 0.18, dur: 0.72 },
      { f: 1318.5, vol: 0.09, dur: 0.55 },
      { f: 1975.5, vol: 0.05, dur: 0.36 },
    ];
    partials.forEach(({ f, vol, dur }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });
  }

  /** Elementary Math World: Jewel-toned stained-glass color shift shimmer */
  playStainedGlassShimmer(colorIdx = 0): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const bases = [523.25, 587.33, 659.25, 783.99, 880.0];
    const root = bases[colorIdx % bases.length];
    [root, root * 1.25, root * 1.5, root * 2].forEach((f, idx) => {
      const t = now + idx * 0.032;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.32);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  /** Pre-Algebra World: Coastal lighthouse LCM timer pulse ping */
  playLighthousePulse(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    [587.33, 880.0, 1174.66].forEach((f, idx) => {
      const t = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.42);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.44);
    });
  }

  /** Pre-Algebra World: Carnival probability spinner wheel ticks + chime */
  playSpinnerWheel(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const delays = [0, 0.05, 0.11, 0.18, 0.27, 0.38, 0.52];
    delays.forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680 + idx * 65, t);
      g.gain.setValueAtTime(0.13, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.05);
    });
  }

  /** Pre-Algebra World: Rooftop zipline pulley zip whoosh */
  playZiplineZip(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + 0.38);
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.38);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(filter);
    filter.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  /** High School Math World: Unit-circle Ferris wheel radian click + warm harmonic chime */
  playRadianWheelStep(stepIdx = 0): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1174.66];
    const f = scale[stepIdx % scale.length];
    [f, f * 1.25].forEach((freq, i) => {
      const t = now + i * 0.045;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(i === 0 ? 0.14 : 0.09, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.36);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  /** High School Math World: Geometric tile mosaic crisp tessellation snap */
  playTessellationSnap(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    [880, 1320].forEach((freq, idx) => {
      const t = now + idx * 0.032;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, t + 0.08);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  /** High School Math World: Maglev track glowing tangent-slope spark zap */
  playTangentSpark(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.28);
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1560, now + 0.28);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.1, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(filter);
    filter.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  /** History World: Tactile clay stamp thud & dust puff */
  playClayStamp(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.14);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(bus);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  /** History World: Warm resonant bronze temple bell */
  playTempleBell(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    [392.0, 783.99, 1174.66].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.19 : 0.08 / idx, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0008, now + (idx === 0 ? 0.85 : 0.55));
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.88);
    });
  }

  /** History World: Playful industrial steam locomotive whistle */
  playSteamWhistle(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + 0.14);
      osc.frequency.setValueAtTime(freq * 0.99, now + 0.28);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.04);
      g.gain.setValueAtTime(0.1, now + 0.26);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(g);
      g.connect(bus);
      osc.start(now);
      osc.stop(now + 0.44);
    });
  }

  /** History World: Crisp Morse telegraph key dit-dah clicks */
  playTelegraphKey(): void {
    const target = this.getCtxAndBus();
    if (!target) return;
    const { ctx, bus } = target;
    const now = ctx.currentTime;
    const pattern = [
      { start: 0, dur: 0.055 },
      { start: 0.09, dur: 0.055 },
      { start: 0.18, dur: 0.14 },
    ];
    pattern.forEach(({ start, dur }) => {
      const t = now + start;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(840, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.13, t + 0.008);
      g.gain.setValueAtTime(0.13, t + dur - 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(bus);
      osc.start(t);
      osc.stop(t + dur + 0.01);
    });
  }
}
