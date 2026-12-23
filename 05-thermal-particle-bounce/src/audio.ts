export type SfxKey =
  | 'collide'
  | 'freeze_lock'
  | 'gate_hit'
  | 'gate_break'
  | 'vent_warn'
  | 'vent_burst'
  | 'switch_lock'
  | 'rainbow_exit'
  | 'ui_click';

const SFX_FILES: Record<SfxKey, string> = {
  collide: 'assets/audio/sfx_collide.wav',
  freeze_lock: 'assets/audio/sfx_freeze_lock.wav',
  gate_hit: 'assets/audio/sfx_gate_hit.wav',
  gate_break: 'assets/audio/sfx_gate_break.wav',
  vent_warn: 'assets/audio/sfx_vent_warn.wav',
  vent_burst: 'assets/audio/sfx_vent_burst.wav',
  switch_lock: 'assets/audio/sfx_switch_lock.wav',
  rainbow_exit: 'assets/audio/sfx_rainbow_exit.wav',
  ui_click: 'assets/audio/sfx_ui_click.wav',
};

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private loadingStarted = false;
  private unlocked = false;
  private muted = false;
  private lastPlayed = new Map<SfxKey, number>();

  // Continuous subtle thermal hum oscillator
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.03);
    }
    if (this.bgmAudio) {
      this.bgmAudio.muted = muted;
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);

      // Subtle continuous thermal resonance hum
      this.humOsc = this.ctx.createOscillator();
      this.humOsc.type = 'sine';
      this.humOsc.frequency.value = 110;
      this.humGain = this.ctx.createGain();
      this.humGain.gain.value = 0.0;
      this.humOsc.connect(this.humGain);
      this.humGain.connect(this.masterGain);
      this.humOsc.start();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.loadingStarted) {
      this.loadingStarted = true;
      void this.loadAllSfx();
    }

    if (!this.unlocked) {
      this.unlocked = true;
      this.startBgm();
    }
  }

  private startBgm(): void {
    if (this.bgmAudio) {
      this.bgmAudio.play().catch(() => {});
      return;
    }
    try {
      const audio = new Audio('assets/audio/bgm_lab.mp3');
      audio.loop = true;
      audio.volume = 0.34;
      audio.muted = this.muted;
      this.bgmAudio = audio;
      audio.play().catch(() => {});
    } catch {
      // Ignore autoplay errors in headless environments
    }
  }

  private async loadAllSfx(): Promise<void> {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_FILES) as Array<[SfxKey, string]>;
    await Promise.all(
      entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          if (!this.ctx) return;
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(key, decoded);
        } catch {
          // Graceful fallback if audio decode fails
        }
      })
    );
  }

  public updateThermalHum(temperature: number, active: boolean): void {
    if (!this.ctx || !this.humOsc || !this.humGain) return;
    const now = this.ctx.currentTime;
    const targetFreq = 72 + (temperature / 100) * 145;
    const targetGain = active && !this.muted ? 0.028 + (temperature / 100) * 0.022 : 0;
    this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
    this.humGain.gain.setTargetAtTime(targetGain, now, 0.12);
  }

  public play(key: SfxKey, volume = 0.6, playbackRate = 1.0, minIntervalMs = 45): void {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const nowMs = performance.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (nowMs - prev < minIntervalMs) return;
    this.lastPlayed.set(key, nowMs);

    const buf = this.buffers.get(key);
    if (!buf) return;

    try {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.playbackRate.value = playbackRate;
      const g = this.ctx.createGain();
      g.gain.value = volume;
      src.connect(g);
      g.connect(this.masterGain);
      src.start();
    } catch {
      // Ignore playback race
    }
  }
}
