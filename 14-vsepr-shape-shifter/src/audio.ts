export type SfxName =
  | 'attach'
  | 'detach'
  | 'lonepair'
  | 'pass'
  | 'flawless'
  | 'shatter'
  | 'click'
  | 'launch';

const SFX_FILES: Record<SfxName, string> = {
  attach: 'assets/audio/sfx_attach.wav',
  detach: 'assets/audio/sfx_detach.wav',
  lonepair: 'assets/audio/sfx_lonepair.wav',
  pass: 'assets/audio/sfx_pass.wav',
  flawless: 'assets/audio/sfx_flawless.wav',
  shatter: 'assets/audio/sfx_shatter.wav',
  click: 'assets/audio/sfx_click.wav',
  launch: 'assets/audio/sfx_launch.wav',
};

export class SoundManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  public muted = false;
  private loadingStarted = false;

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx?.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.muted && this.bgmEl && this.bgmEl.paused) {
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
      void this.preloadAll();
    }

    try {
      this.bgmEl = new Audio('assets/audio/bgm_lab.mp3');
      this.bgmEl.loop = true;
      this.bgmEl.volume = this.muted ? 0 : 0.34;
      if (!this.muted) {
        void this.bgmEl.play().catch(() => {});
      }
    } catch {
      this.bgmEl = null;
    }
  }

  private async preloadAll(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_FILES) as Array<[SfxName, string]>;
    await Promise.all(
      entries.map(async ([name, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(name, decoded);
        } catch {
          // ignore decode error
        }
      })
    );
  }

  public play(name: SfxName, volume = 0.72): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const buf = this.buffers.get(name);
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
      src.start();
    } catch {
      // ignore playback error
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgmEl) {
      this.bgmEl.volume = this.muted ? 0 : 0.34;
      if (!this.muted && this.unlocked && this.bgmEl.paused) {
        void this.bgmEl.play().catch(() => {});
      }
    }
    return this.muted;
  }
}
