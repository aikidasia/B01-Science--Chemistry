export type SfxName =
  | 'clink'
  | 'attach'
  | 'ester_shimmer'
  | 'bell_chime'
  | 'fizz_cloud'
  | 'stir_swirl'
  | 'upgrade'
  | 'fair_horn';

const SFX_FILES: Record<SfxName, string> = {
  clink: 'assets/audio/clink.wav',
  attach: 'assets/audio/attach.wav',
  ester_shimmer: 'assets/audio/ester_shimmer.wav',
  bell_chime: 'assets/audio/bell_chime.wav',
  fizz_cloud: 'assets/audio/fizz_cloud.wav',
  stir_swirl: 'assets/audio/stir_swirl.wav',
  upgrade: 'assets/audio/upgrade.wav',
  fair_horn: 'assets/audio/fair_horn.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private loadingPromise: Promise<void> | null = null;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
      if (!this.muted && this.bgmEl && this.bgmEl.paused) {
        void this.bgmEl.play().catch(() => {});
      }
      return;
    }

    this.unlocked = true;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      try {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          void this.ctx.resume().catch(() => {});
        }
        this.loadingPromise = this.preloadAll();
      } catch {
        this.ctx = null;
      }
    }

    try {
      this.bgmEl = new Audio('assets/audio/greenhouse_bgm.mp3');
      this.bgmEl.loop = true;
      this.bgmEl.volume = this.muted ? 0 : 0.28;
      if (!this.muted) {
        void this.bgmEl.play().catch(() => {});
      }
    } catch {
      this.bgmEl = null;
    }
  }

  private async preloadAll(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_FILES) as [SfxName, string][];
    await Promise.all(
      entries.map(async ([name, url]) => {
        try {
          const resp = await fetch(url);
          if (!resp.ok) return;
          const arr = await resp.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(name, decoded);
        } catch {
          // Ignore individual decode failure gracefully
        }
      })
    );
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgmEl) {
      this.bgmEl.volume = muted ? 0 : 0.28;
      if (muted) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        void this.bgmEl.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public play(name: SfxName, volume = 0.65): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    const buf = this.buffers.get(name);
    if (!buf) {
      // Fallback soft chime if buffer is still decoding
      if (this.loadingPromise) return;
      return;
    }
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Safe no-op
    }
  }
}
