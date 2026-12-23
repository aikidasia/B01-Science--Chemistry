export type SfxKey =
  | 'bellows'
  | 'sizzle'
  | 'pop'
  | 'squirt'
  | 'raccoon'
  | 'recall'
  | 'chime'
  | 'success'
  | 'error';

const SFX_URLS: Record<SfxKey, string> = {
  bellows: 'assets/audio/sfx_bellows.wav',
  sizzle: 'assets/audio/sfx_sizzle.wav',
  pop: 'assets/audio/sfx_pop.wav',
  squirt: 'assets/audio/sfx_squirt.wav',
  raccoon: 'assets/audio/sfx_raccoon.wav',
  recall: 'assets/audio/sfx_recall.wav',
  chime: 'assets/audio/sfx_chime.wav',
  success: 'assets/audio/sfx_success.wav',
  error: 'assets/audio/sfx_error.wav',
};

export class SoundManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;
  private loadingStarted = false;

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (this.bgmEl && !this.muted && this.bgmEl.paused) {
        void this.bgmEl.play().catch(() => {});
      }
      return;
    }
    this.unlocked = true;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          void this.ctx.resume();
        }
      }
    } catch {
      this.ctx = null;
    }

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadBuffers();
    }

    if (!this.bgmEl) {
      const el = new Audio('assets/audio/campfire_bgm.mp3');
      el.loop = true;
      el.volume = 0.34;
      this.bgmEl = el;
    }
    if (!this.muted) {
      void this.bgmEl.play().catch(() => {});
    }
  }

  private async preloadBuffers(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_URLS) as [SfxKey, string][];
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key, decoded);
        } catch {
          // Non-fatal in headless environments
        }
      })
    );
  }

  public playSfx(key: SfxKey, volume = 0.72): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore playback errors
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgmEl) {
      if (mute) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        void this.bgmEl.play().catch(() => {});
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}
