export type SfxKey =
  | 'pump'
  | 'vent'
  | 'mineral'
  | 'alarm'
  | 'hull_hit'
  | 'vent_plume'
  | 'dock'
  | 'click';

const SFX_FILES: Record<SfxKey, string> = {
  pump: 'assets/audio/pump.wav',
  vent: 'assets/audio/vent.wav',
  mineral: 'assets/audio/mineral.wav',
  alarm: 'assets/audio/alarm.wav',
  hull_hit: 'assets/audio/hull_hit.wav',
  vent_plume: 'assets/audio/vent_plume.wav',
  dock: 'assets/audio/dock.wav',
  click: 'assets/audio/click.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;
  private loading = false;
  private lastPlayed = new Map<SfxKey, number>();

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
    (Object.keys(SFX_FILES) as SfxKey[]).forEach((key) => {
      fetch(SFX_FILES[key])
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        })
        .catch(() => {});
    });
  }

  private startBgm(): void {
    if (this.bgmEl) return;
    const audio = new Audio('assets/audio/abyssal_bgm.mp3');
    audio.loop = true;
    audio.volume = this.muted ? 0 : 0.34;
    this.bgmEl = audio;
    if (!this.muted) {
      audio.play().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgmEl) {
      this.bgmEl.volume = muted ? 0 : 0.34;
      if (muted) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public play(key: SfxKey, volume = 0.55, minIntervalMs = 80): void {
    if (this.muted || !this.ctx || !this.unlocked) return;
    const now = performance.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (now - prev < minIntervalMs) return;
    this.lastPlayed.set(key, now);

    const buffer = this.buffers.get(key);
    if (!buffer) return;

    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buffer;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // Ignore audio scheduling errors
    }
  }
}
