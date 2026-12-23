export type SfxName =
  | 'click'
  | 'pour'
  | 'seal'
  | 'crush'
  | 'thermal'
  | 'drop_thud'
  | 'rupture'
  | 'alarm'
  | 'reset_ok'
  | 'success'
  | 'error';

const SFX_FILES: Record<SfxName, string> = {
  click: 'assets/audio/sfx_click.wav',
  pour: 'assets/audio/sfx_pour.wav',
  seal: 'assets/audio/sfx_seal.wav',
  crush: 'assets/audio/sfx_crush.wav',
  thermal: 'assets/audio/sfx_thermal.wav',
  drop_thud: 'assets/audio/sfx_drop_thud.wav',
  rupture: 'assets/audio/sfx_rupture.wav',
  alarm: 'assets/audio/sfx_alarm.wav',
  reset_ok: 'assets/audio/sfx_reset_ok.wav',
  success: 'assets/audio/sfx_success.wav',
  error: 'assets/audio/sfx_error.wav',
};

export class LabAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private bgmBuffer: AudioBuffer | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;
  private alarmTimer: number | null = null;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.bgmGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.bgmGain.gain.value = 0.24;
      this.sfxGain.gain.value = 0.72;
      this.masterGain.gain.value = this.muted ? 0 : 1;

      this.bgmGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.unlocked = true;

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.preloadAll();
    } else if (this.bgmBuffer && !this.bgmSource) {
      this.startBgmLoop();
    }
  }

  private async preloadAll(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_FILES);
    await Promise.all([
      ...entries.map(async ([name, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(name, decoded);
        } catch {
          // Ignore decode errors in headless/offline environments
        }
      }),
      (async () => {
        try {
          const res = await fetch('assets/audio/bgm_lab.mp3');
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          this.bgmBuffer = await this.ctx.decodeAudioData(arr);
          if (this.unlocked && !this.bgmSource) {
            this.startBgmLoop();
          }
        } catch {
          // Ignore BGM load errors
        }
      })(),
    ]);
  }

  private startBgmLoop(): void {
    if (!this.ctx || !this.bgmGain || !this.bgmBuffer || this.bgmSource) return;
    try {
      const src = this.ctx.createBufferSource();
      src.buffer = this.bgmBuffer;
      src.loop = true;
      src.connect(this.bgmGain);
      src.start(0);
      this.bgmSource = src;
    } catch {
      // Ignore start failures
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.02);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public play(name: SfxName, volume = 1.0): void {
    if (!this.unlocked || this.muted || !this.ctx || !this.sfxGain) return;
    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.value = volume;
      src.buffer = buf;
      src.connect(gain);
      gain.connect(this.sfxGain);
      src.start(0);
    } catch {
      // Non-fatal
    }
  }

  public setAlarmLoop(active: boolean): void {
    if (active) {
      if (this.alarmTimer !== null) return;
      this.play('alarm', 0.85);
      this.alarmTimer = window.setInterval(() => {
        this.play('alarm', 0.72);
      }, 1150);
    } else if (this.alarmTimer !== null) {
      window.clearInterval(this.alarmTimer);
      this.alarmTimer = null;
    }
  }

  public destroy(): void {
    this.setAlarmLoop(false);
    try {
      this.bgmSource?.stop();
    } catch {
      // ignore
    }
    this.bgmSource = null;
  }
}
