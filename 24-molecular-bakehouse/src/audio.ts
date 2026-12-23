export type SfxKey =
  | 'buzzer'
  | 'kaching'
  | 'coin'
  | 'arm'
  | 'produce'
  | 'surge'
  | 'click'
  | 'correct'
  | 'wrong';

const SFX_PATHS: Record<SfxKey, string> = {
  buzzer: 'assets/audio/sfx_buzzer.wav',
  kaching: 'assets/audio/sfx_kaching.wav',
  coin: 'assets/audio/sfx_coin.wav',
  arm: 'assets/audio/sfx_arm.wav',
  produce: 'assets/audio/sfx_produce.wav',
  surge: 'assets/audio/sfx_surge.wav',
  click: 'assets/audio/sfx_click.wav',
  correct: 'assets/audio/sfx_correct.wav',
  wrong: 'assets/audio/sfx_wrong.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;
  private loadingStarted = false;

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => undefined);
      }
      if (!this.muted && this.bgmEl && this.bgmEl.paused) {
        void this.bgmEl.play().catch(() => undefined);
      }
      return;
    }
    this.unlocked = true;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          void this.ctx.resume().catch(() => undefined);
        }
      }
    } catch {
      this.ctx = null;
    }

    if (!this.bgmEl) {
      this.bgmEl = new Audio('assets/audio/bgm_factory.mp3');
      this.bgmEl.loop = true;
      this.bgmEl.volume = 0.28;
    }
    if (!this.muted) {
      void this.bgmEl.play().catch(() => undefined);
    }

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadAllSfx();
    }
  }

  private async preloadAllSfx(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_PATHS) as [SfxKey, string][];
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const resp = await fetch(url);
          if (!resp.ok) return;
          const arr = await resp.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr.slice(0));
          this.buffers.set(key, decoded);
        } catch {
          // Ignore individual audio load errors
        }
      })
    );
  }

  public play(key: SfxKey, volume = 0.7): void {
    if (this.muted || !this.unlocked) return;
    if (this.ctx && this.buffers.has(key)) {
      try {
        if (this.ctx.state === 'suspended') {
          void this.ctx.resume().catch(() => undefined);
        }
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = this.buffers.get(key)!;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
        return;
      } catch {
        // Fall through to HTMLAudio fallback
      }
    }
    try {
      const el = new Audio(SFX_PATHS[key]);
      el.volume = Math.min(1, Math.max(0, volume));
      void el.play().catch(() => undefined);
    } catch {
      // Ignore playback errors
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgmEl) {
      if (this.muted) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        void this.bgmEl.play().catch(() => undefined);
      }
    }
    return this.muted;
  }
}
