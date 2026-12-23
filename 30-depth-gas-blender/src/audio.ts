export type SfxName =
  | 'valve_click'
  | 'gas_hiss'
  | 'alarm_beep'
  | 'purge_whoosh'
  | 'dive_splash'
  | 'rescue_chime'
  | 'boost_engage'
  | 'fail_buzz';

const SFX_PATHS: Record<SfxName, string> = {
  valve_click: 'assets/audio/valve_click.wav',
  gas_hiss: 'assets/audio/gas_hiss.wav',
  alarm_beep: 'assets/audio/alarm_beep.wav',
  purge_whoosh: 'assets/audio/purge_whoosh.wav',
  dive_splash: 'assets/audio/dive_splash.wav',
  rescue_chime: 'assets/audio/rescue_chime.wav',
  boost_engage: 'assets/audio/boost_engage.wav',
  fail_buzz: 'assets/audio/fail_buzz.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;
  private lastPlayed = new Map<SfxName, number>();
  private loadingStarted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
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
      void this.ctx.resume().catch(() => {});
    }

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadSfx();
    }

    if (!this.bgmEl) {
      const el = new Audio('assets/audio/nautical_bgm.mp3');
      el.loop = true;
      el.volume = this.muted ? 0 : 0.28;
      this.bgmEl = el;
    }

    if (!this.unlocked) {
      this.unlocked = true;
      if (!this.muted && this.bgmEl) {
        void this.bgmEl.play().catch(() => {});
      }
    }
  }

  private async preloadSfx(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_PATHS) as [SfxName, string][];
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
          // ignore decode error in headless environments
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

  public play(name: SfxName, volume = 0.65, minIntervalMs = 0): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const now = performance.now();
    if (minIntervalMs > 0) {
      const prev = this.lastPlayed.get(name) ?? 0;
      if (now - prev < minIntervalMs) return;
    }
    this.lastPlayed.set(name, now);

    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // ignore
    }
  }
}
