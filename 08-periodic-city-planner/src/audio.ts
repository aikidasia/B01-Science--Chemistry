export type SfxKey =
  | 'pickup'
  | 'bloom'
  | 'spark'
  | 'error'
  | 'audit'
  | 'upgrade'
  | 'victory';

const SFX_PATHS: Record<SfxKey, string> = {
  pickup: 'assets/audio/sfx_pickup.wav',
  bloom: 'assets/audio/sfx_bloom.wav',
  spark: 'assets/audio/sfx_spark.wav',
  error: 'assets/audio/sfx_error.wav',
  audit: 'assets/audio/sfx_audit.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
  victory: 'assets/audio/sfx_victory.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private bgmEl: HTMLAudioElement | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private loading = false;
  private unlocked = false;
  private muted = false;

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
    if (!this.unlocked) {
      this.unlocked = true;
      this.preloadSfx();
      this.startBgm();
    } else if (this.bgmEl && this.bgmEl.paused && !this.muted) {
      this.bgmEl.play().catch(() => {});
    }
  }

  private preloadSfx(): void {
    if (this.loading || !this.ctx) return;
    this.loading = true;
    const ctx = this.ctx;
    (Object.keys(SFX_PATHS) as SfxKey[]).forEach((key) => {
      fetch(SFX_PATHS[key])
        .then((r) => r.arrayBuffer())
        .then((buf) => ctx.decodeAudioData(buf))
        .then((decoded) => {
          this.buffers.set(key, decoded);
        })
        .catch(() => {
          // Non-fatal in headless/offline environments
        });
    });
  }

  private startBgm(): void {
    if (!this.bgmEl) {
      const el = new Audio('assets/audio/bgm_periodic_city.mp3');
      el.loop = true;
      el.volume = 0.28;
      this.bgmEl = el;
    }
    if (!this.muted) {
      this.bgmEl.play().catch(() => {});
    }
  }

  public playSfx(key: SfxKey, volume = 0.65): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const buffer = this.buffers.get(key);
    if (!buffer) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buffer;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore audio errors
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
