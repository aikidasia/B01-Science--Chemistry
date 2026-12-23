export type SfxKey =
  | 'chime_balance'
  | 'error_buzz'
  | 'pneumatic_hiss'
  | 'leak_steam'
  | 'coolant_flush'
  | 'rod_move'
  | 'warning_beep'
  | 'shift_complete'
  | 'ui_click';

const SFX_FILES: Record<SfxKey, string> = {
  chime_balance: 'assets/audio/chime_balance.wav',
  error_buzz: 'assets/audio/error_buzz.wav',
  pneumatic_hiss: 'assets/audio/pneumatic_hiss.wav',
  leak_steam: 'assets/audio/leak_steam.wav',
  coolant_flush: 'assets/audio/coolant_flush.wav',
  rod_move: 'assets/audio/rod_move.wav',
  warning_beep: 'assets/audio/warning_beep.wav',
  shift_complete: 'assets/audio/shift_complete.wav',
  ui_click: 'assets/audio/ui_click.wav',
};

export class AudioController {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private unlocked = false;
  private loadingStarted = false;
  public muted = false;
  private lastPlayed = new Map<SfxKey, number>();

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgmEl && this.bgmEl.paused && !this.muted) {
        this.bgmEl.play().catch(() => {});
      }
      return;
    }

    this.unlocked = true;

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        this.startReactorHum();
        if (!this.loadingStarted) {
          this.loadingStarted = true;
          this.preloadAllSfx();
        }
      }
    } catch {
      // AudioContext unavailable in restricted environments
    }

    try {
      const bgm = new Audio('assets/audio/reactor_bgm.mp3');
      bgm.loop = true;
      bgm.volume = this.muted ? 0 : 0.24;
      this.bgmEl = bgm;
      if (!this.muted) {
        bgm.play().catch(() => {});
      }
    } catch {
      // HTMLAudioElement unavailable
    }
  }

  private startReactorHum(): void {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 58;
      filter.type = 'lowpass';
      filter.frequency.value = 140;
      gain.gain.value = this.muted ? 0 : 0.025;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.humOsc = osc;
      this.humGain = gain;
    } catch {
      // Ignore WebAudio node creation failure
    }
  }

  private preloadAllSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    (Object.keys(SFX_FILES) as SfxKey[]).forEach((key) => {
      fetch(SFX_FILES[key])
        .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject()))
        .then((arr) => ctx.decodeAudioData(arr))
        .then((buf) => {
          this.buffers.set(key, buf);
        })
        .catch(() => {
          // Non-fatal if individual SFX fails to decode
        });
    });
  }

  public updateReactorHum(kFactor: number, tempNorm: number, active: boolean): void {
    if (!this.ctx || !this.humOsc || !this.humGain) return;
    const now = this.ctx.currentTime;
    const targetFreq = 52 + Math.max(0, Math.min(1.6, kFactor)) * 28 + tempNorm * 26;
    const targetGain = this.muted || !active ? 0.0 : 0.022 + tempNorm * 0.032;
    this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.12);
    this.humGain.gain.setTargetAtTime(targetGain, now, 0.12);
  }

  public play(key: SfxKey, volume = 0.7, minIntervalMs = 50): void {
    if (this.muted || !this.ctx) return;
    const nowMs = performance.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (nowMs - prev < minIntervalMs) return;
    this.lastPlayed.set(key, nowMs);

    const buf = this.buffers.get(key);
    if (!buf) return;
    try {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {
      // Ignore playback error
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgmEl) {
      this.bgmEl.volume = muted ? 0 : 0.24;
      if (!muted && this.unlocked && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
    }
    if (this.humGain && this.ctx) {
      this.humGain.gain.setTargetAtTime(muted ? 0 : 0.022, this.ctx.currentTime, 0.08);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}

export const audio = new AudioController();
