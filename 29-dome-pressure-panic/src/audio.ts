export type SfxKey =
  | 'inject'
  | 'vent'
  | 'heater'
  | 'chamber'
  | 'patch'
  | 'crack'
  | 'sol_clear'
  | 'click';

const SFX_PATHS: Record<SfxKey, string> = {
  inject: 'assets/audio/sfx_inject.wav',
  vent: 'assets/audio/sfx_vent.wav',
  heater: 'assets/audio/sfx_heater.wav',
  chamber: 'assets/audio/sfx_chamber.wav',
  patch: 'assets/audio/sfx_patch.wav',
  crack: 'assets/audio/sfx_crack.wav',
  sol_clear: 'assets/audio/sfx_sol_clear.wav',
  click: 'assets/audio/sfx_click.wav',
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private alarmOsc: OscillatorNode | null = null;
  private alarmGain: GainNode | null = null;
  private unlocked = false;
  private muted = false;
  private alarmPhase = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    this.unlocked = true;

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.loadAllSfx();
      this.setupAlarmOscillator();
    }

    this.bgmEl = new Audio('assets/audio/bgm_mars_colony.mp3');
    this.bgmEl.loop = true;
    this.bgmEl.volume = this.muted ? 0 : 0.32;
    this.bgmEl.play().catch(() => {
      // Autoplay blocked until next gesture
    });
  }

  private loadAllSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    (Object.keys(SFX_PATHS) as SfxKey[]).forEach((key) => {
      fetch(SFX_PATHS[key])
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        })
        .catch(() => {
          // Ignore decode failures gracefully
        });
    });
  }

  private setupAlarmOscillator(): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 440;
    gain.gain.value = 0;

    // Gentle lowpass filter so the rising-pitch alarm sounds crisp and sci-fi rather than harsh
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();

    this.alarmOsc = osc;
    this.alarmGain = gain;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgmEl) {
      this.bgmEl.volume = this.muted ? 0 : 0.32;
    }
    if (this.muted && this.alarmGain && this.ctx) {
      this.alarmGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
    return this.muted;
  }

  public playSfx(key: SfxKey, volume = 0.65): void {
    if (this.muted || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    const buf = this.buffers.get(key);
    if (!buf) return;
    const src = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    src.buffer = buf;
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
  }

  /**
   * Updates continuous rising-pitch warning tone for dangerously high pressure,
   * and a low hypoxia warning pulse for dangerously low pressure.
   */
  public updatePressureAlarm(dt: number, pressureKpa: number, active: boolean): void {
    if (!this.ctx || !this.alarmOsc || !this.alarmGain) return;
    const now = this.ctx.currentTime;

    if (!active || this.muted) {
      this.alarmGain.gain.setTargetAtTime(0, now, 0.05);
      return;
    }

    if (pressureKpa > 128) {
      // Rising-pitch warning tone as gas pressure gets dangerously high!
      const severity = Math.min(1, (pressureKpa - 128) / 30);
      const baseFreq = 440 + severity * 780; // Climbs smoothly from 440 Hz up to 1220 Hz
      const pulseRate = 4.5 + severity * 7.5;
      this.alarmPhase += dt * pulseRate * Math.PI * 2;
      const pulse = 0.55 + 0.45 * Math.sin(this.alarmPhase);
      const targetGain = (0.045 + severity * 0.09) * pulse;

      this.alarmOsc.type = 'sawtooth';
      this.alarmOsc.frequency.setTargetAtTime(baseFreq, now, 0.04);
      this.alarmGain.gain.setTargetAtTime(targetGain, now, 0.03);
    } else if (pressureKpa < 70) {
      // Low-pressure hypoxia klaxon
      const severity = Math.min(1, (70 - pressureKpa) / 25);
      this.alarmPhase += dt * (2.6 + severity * 3.0) * Math.PI * 2;
      const gate = Math.sin(this.alarmPhase) > 0 ? 1 : 0.12;
      const freq = 240 - severity * 55;
      this.alarmOsc.type = 'triangle';
      this.alarmOsc.frequency.setTargetAtTime(freq, now, 0.05);
      this.alarmGain.gain.setTargetAtTime((0.06 + severity * 0.08) * gate, now, 0.04);
    } else {
      this.alarmGain.gain.setTargetAtTime(0, now, 0.06);
    }
  }
}
