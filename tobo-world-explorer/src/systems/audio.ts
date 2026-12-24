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
    // Soft whistle up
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

    // Shimmer sparkles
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
}
