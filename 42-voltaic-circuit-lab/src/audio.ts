import Phaser from 'phaser';

export type SfxKey =
  | 'beaker_clink'
  | 'wire_snap'
  | 'fan_whirr'
  | 'success_chime'
  | 'lock_buzz'
  | 'overclock_on'
  | 'ui_click';

export class LabAudio {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  // Subtle procedural electric hum while circuit is actively running
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;

    const mgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
    if (mgr?.context && mgr.context.state === 'suspended') {
      mgr.context.resume().catch(() => {});
    }

    if (this.scene.cache.audio.exists('lab_bgm')) {
      this.bgm = this.scene.sound.add('lab_bgm', {
        loop: true,
        volume: this.muted ? 0 : 0.28,
      });
      if (!this.muted) {
        this.bgm.play();
      }
    }

    this.initHumOscillator();
  }

  private initHumOscillator(): void {
    if (this.humOsc) return;
    const mgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
    const ctx = mgr?.context;
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 110;
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.humOsc = osc;
      this.humGain = gain;
    } catch {
      // Ignore if AudioContext cannot be created in headless mode
    }
  }

  public setElectricHum(active: boolean, voltage: number, tempRatio: number): void {
    if (!this.humOsc || !this.humGain) return;
    const mgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
    const ctx = mgr?.context;
    if (!ctx) return;

    const now = ctx.currentTime;
    if (!active || this.muted || !this.unlocked) {
      this.humGain.gain.setTargetAtTime(0, now, 0.08);
      return;
    }

    const freq = 95 + Math.max(0, voltage) * 28 + tempRatio * 35;
    const vol = 0.025 + Math.min(0.035, Math.max(0, voltage) * 0.008);
    this.humOsc.frequency.setTargetAtTime(freq, now, 0.08);
    this.humGain.gain.setTargetAtTime(vol, now, 0.08);
  }

  public play(key: SfxKey, volume = 0.55): void {
    if (this.muted || !this.unlocked) return;
    if (this.scene.cache.audio.exists(key)) {
      this.scene.sound.play(key, { volume });
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgm && 'setVolume' in this.bgm) {
      (this.bgm as Phaser.Sound.WebAudioSound).setVolume(muted ? 0 : 0.28);
      if (!muted && this.unlocked && !this.bgm.isPlaying) {
        this.bgm.play();
      }
    }
    if (muted) {
      this.setElectricHum(false, 0, 0);
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
    if (this.humOsc) {
      try {
        this.humOsc.stop();
        this.humOsc.disconnect();
      } catch {
        // ignore
      }
      this.humOsc = null;
    }
    if (this.humGain) {
      try {
        this.humGain.disconnect();
      } catch {
        // ignore
      }
      this.humGain = null;
    }
  }
}
