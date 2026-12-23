export type SfxKey =
  | 'dispatch'
  | 'salt_spread'
  | 'zone_clear'
  | 'black_ice'
  | 'insufficient'
  | 'click'
  | 'shift_win';

const SFX_PATHS: Record<SfxKey, string> = {
  dispatch: 'assets/audio/sfx_dispatch.wav',
  salt_spread: 'assets/audio/sfx_salt_spread.wav',
  zone_clear: 'assets/audio/sfx_zone_clear.wav',
  black_ice: 'assets/audio/sfx_black_ice.wav',
  insufficient: 'assets/audio/sfx_insufficient.wav',
  click: 'assets/audio/sfx_click.wav',
  shift_win: 'assets/audio/sfx_shift_win.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;

  public unlock(): void {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC) {
        try {
          this.ctx = new AC();
        } catch {
          this.ctx = null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadSfx();
    }
    if (!this.bgmEl) {
      this.bgmEl = new Audio('assets/audio/bgm_winter_dispatch.mp3');
      this.bgmEl.loop = true;
      this.bgmEl.volume = 0.28;
    }
    this.unlocked = true;
    if (!this.muted) {
      this.bgmEl.play().catch(() => {});
    }
  }

  private async preloadSfx(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_PATHS) as [SfxKey, string][];
    await Promise.all(
      entries.map(async ([key, path]) => {
        try {
          const res = await fetch(path);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const buf = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key, buf);
        } catch {
          // Ignore missing/blocked audio decode in headless environments
        }
      })
    );
  }

  public play(key: SfxKey, volume = 0.7): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // Ignore transient playback error
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgmEl) {
      if (this.muted) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        this.bgmEl.play().catch(() => {});
      }
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const audio = new AudioManager();
