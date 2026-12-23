export type SfxKey =
  | 'drop'
  | 'stopcock'
  | 'swirl'
  | 'draft'
  | 'equiv_chime'
  | 'sparkle_3star'
  | 'overshoot'
  | 'ui_click';

const SFX_FILES: Record<SfxKey, string> = {
  drop: 'assets/audio/drop.wav',
  stopcock: 'assets/audio/stopcock.wav',
  swirl: 'assets/audio/swirl.wav',
  draft: 'assets/audio/draft.wav',
  equiv_chime: 'assets/audio/equiv_chime.wav',
  sparkle_3star: 'assets/audio/sparkle_3star.wav',
  overshoot: 'assets/audio/overshoot.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class LabAudio {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;
  private lastDropSfxTime = 0;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgmEl) {
      this.bgmEl.muted = muted;
      if (!muted && this.unlocked && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadBuffers();
    }
    if (!this.bgmEl) {
      const el = new Audio('assets/audio/lab_ambience.mp3');
      el.loop = true;
      el.volume = 0.24;
      el.muted = this.muted;
      this.bgmEl = el;
    }
    this.unlocked = true;
    if (!this.muted && this.bgmEl.paused) {
      this.bgmEl.play().catch(() => {});
    }
  }

  private async preloadBuffers(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_FILES) as [SfxKey, string][];
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const resp = await fetch(url);
          if (!resp.ok) return;
          const arr = await resp.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key, decoded);
        } catch {
          // Ignore individual decode failures in headless environments
        }
      })
    );
  }

  public play(key: SfxKey, volume = 0.7, playbackRate = 1.0): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const now = this.ctx.currentTime;
      if (key === 'drop') {
        if (now - this.lastDropSfxTime < 0.055) return;
        this.lastDropSfxTime = now;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = playbackRate;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
    } catch {
      // Safe no-op if audio context is unavailable
    }
  }

  public playDrop(proximity01: number): void {
    // Subtle upward pitch shift as you approach equivalence point
    const rate = 0.92 + proximity01 * 0.28 + (Math.random() - 0.5) * 0.04;
    this.play('drop', 0.45, rate);
  }
}
