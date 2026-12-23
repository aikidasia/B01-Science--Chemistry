export type SfxName =
  | 'click'
  | 'deploy'
  | 'dose'
  | 'overdose'
  | 'heli'
  | 'winch'
  | 'crate'
  | 'stabilized'
  | 'alert';

const SFX_FILES: Record<SfxName, string> = {
  click: 'assets/audio/sfx_click.wav',
  deploy: 'assets/audio/sfx_deploy.wav',
  dose: 'assets/audio/sfx_dose.wav',
  overdose: 'assets/audio/sfx_overdose.wav',
  heli: 'assets/audio/sfx_heli.wav',
  winch: 'assets/audio/sfx_winch.wav',
  crate: 'assets/audio/sfx_crate.wav',
  stabilized: 'assets/audio/sfx_stabilized.wav',
  alert: 'assets/audio/sfx_alert.wav',
};

export class AudioController {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private bgm: HTMLAudioElement | null = null;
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
    if (this.unlocked) return;
    this.unlocked = true;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.preloadSfx();
      }
    } catch {
      // Ignore WebAudio unavailable
    }

    if (!this.bgm) {
      const audio = new Audio('assets/audio/watershed_theme.mp3');
      audio.loop = true;
      audio.volume = this.muted ? 0 : 0.28;
      this.bgm = audio;
      if (!this.muted) {
        audio.play().catch(() => {});
      }
    } else if (!this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  private preloadSfx(): void {
    if (!this.ctx || this.loadingPromise) return;
    const ctx = this.ctx;
    this.loadingPromise = Promise.all(
      (Object.keys(SFX_FILES) as SfxName[]).map(async (key) => {
        try {
          const resp = await fetch(SFX_FILES[key]);
          if (!resp.ok) return;
          const arr = await resp.arrayBuffer();
          const buf = await ctx.decodeAudioData(arr);
          this.buffers.set(key, buf);
        } catch {
          // Non-fatal in offline/headless contexts
        }
      })
    ).then(() => {});
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.bgm) {
      this.bgm.volume = mute ? 0 : 0.28;
      if (mute) {
        this.bgm.pause();
      } else if (this.unlocked) {
        this.bgm.play().catch(() => {});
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
      this.ctx.resume().catch(() => {});
    }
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
      // Ignore playback race
    }
  }
}
