export type SfxKey =
  | 'tongs_pickup'
  | 'atom_place'
  | 'atom_remove'
  | 'hammer_clang'
  | 'spark_fail'
  | 'circuit_success'
  | 'clamp_lock'
  | 'brownout_warn'
  | 'codex_unlock'
  | 'ui_click';

const SFX_URLS: Record<SfxKey, string> = {
  tongs_pickup: 'assets/audio/sfx_tongs_pickup.wav',
  atom_place: 'assets/audio/sfx_atom_place.wav',
  atom_remove: 'assets/audio/sfx_atom_remove.wav',
  hammer_clang: 'assets/audio/sfx_hammer_clang.wav',
  spark_fail: 'assets/audio/sfx_spark_fail.wav',
  circuit_success: 'assets/audio/sfx_circuit_success.wav',
  clamp_lock: 'assets/audio/sfx_clamp_lock.wav',
  brownout_warn: 'assets/audio/sfx_brownout_warn.wav',
  codex_unlock: 'assets/audio/sfx_codex_unlock.wav',
  ui_click: 'assets/audio/sfx_ui_click.wav',
};

export class ForgeAudio {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private loadingStarted = false;
  public muted = false;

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
      this.preloadSfx();
      this.initBgm();
    }
    this.unlocked = true;
    if (this.bgmEl && !this.muted && this.bgmEl.paused) {
      this.bgmEl.play().catch(() => {});
    }
  }

  private initBgm(): void {
    const el = new Audio('assets/audio/forge_bgm.mp3');
    el.loop = true;
    el.volume = 0.28;
    this.bgmEl = el;
    if (!this.muted) {
      el.play().catch(() => {});
    }
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_URLS) as [SfxKey, string][];
    for (const [key, url] of entries) {
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        })
        .catch(() => {});
    }
  }

  public play(key: SfxKey, volume = 0.65, pitchJitter = 0.04): void {
    if (this.muted) return;
    if (!this.unlocked) this.unlock();
    if (!this.ctx) return;

    const buffer = this.buffers.get(key);
    if (!buffer) return;

    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      if (pitchJitter > 0) {
        src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitchJitter;
      }
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore audio context edge errors
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgmEl) {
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
}

export const forgeAudio = new ForgeAudio();
