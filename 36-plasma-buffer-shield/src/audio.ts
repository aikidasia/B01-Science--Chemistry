export type SfxKey =
  | 'deploy'
  | 'neutralize_acid'
  | 'neutralize_base'
  | 'harsh_absorb'
  | 'ph_shock'
  | 'surge_whoosh'
  | 'ph_alarm'
  | 'buffer_crash'
  | 'ui_click';

const SFX_FILES: Record<SfxKey, string> = {
  deploy: 'assets/audio/sfx_deploy.wav',
  neutralize_acid: 'assets/audio/sfx_neutralize_acid.wav',
  neutralize_base: 'assets/audio/sfx_neutralize_base.wav',
  harsh_absorb: 'assets/audio/sfx_harsh_absorb.wav',
  ph_shock: 'assets/audio/sfx_ph_shock.wav',
  surge_whoosh: 'assets/audio/sfx_surge_whoosh.wav',
  ph_alarm: 'assets/audio/sfx_ph_alarm.wav',
  buffer_crash: 'assets/audio/sfx_buffer_crash.wav',
  ui_click: 'assets/audio/sfx_ui_click.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgm: HTMLAudioElement | null = null;
  private muted = false;
  private unlocked = false;
  private loadingStarted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgm) {
      this.bgm.muted = muted;
      if (!muted && this.unlocked && this.bgm.paused) {
        this.bgm.play().catch(() => {});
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
    }
    if (!this.bgm) {
      this.bgm = new Audio('assets/audio/bgm_plasma.mp3');
      this.bgm.loop = true;
      this.bgm.volume = 0.34;
      this.bgm.muted = this.muted;
    }
    if (!this.unlocked) {
      this.unlocked = true;
      if (!this.muted) {
        this.bgm.play().catch(() => {});
      }
    } else if (!this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    (Object.keys(SFX_FILES) as SfxKey[]).forEach((key) => {
      fetch(SFX_FILES[key])
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject()))
        .then((buf) => ctx.decodeAudioData(buf))
        .then((decoded) => {
          this.buffers.set(key, decoded);
        })
        .catch(() => {});
    });
  }

  public play(key: SfxKey, volume = 0.65, pitchJitter = 0.06): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      if (pitchJitter > 0) {
        src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitchJitter;
      }
      gain.gain.value = Math.max(0, Math.min(1, volume));
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore audio playback errors
    }
  }
}

export const audioManager = new AudioManager();
