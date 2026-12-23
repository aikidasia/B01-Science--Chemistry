import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_beep_warn'
  | 'sfx_purity_click'
  | 'sfx_cooling_hiss'
  | 'sfx_grant_chime'
  | 'sfx_spill'
  | 'sfx_dial_tick'
  | 'sfx_boilover'
  | 'sfx_valve_open';

export class LabAudio {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private lastWarnBeepMs = 0;
  private lastDialTickMs = 0;
  private lastSpillMs = 0;

  constructor(scene: Phaser.Scene, initialMuted: boolean) {
    this.scene = scene;
    this.muted = initialMuted;
    this.scene.sound.mute = initialMuted;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      const ctx = (this.scene.sound as unknown as { context?: AudioContext }).context;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
      if (!this.bgm && this.scene.cache.audio.exists('lab_bgm')) {
        this.bgm = this.scene.sound.add('lab_bgm', {
          loop: true,
          volume: 0.24,
        });
        this.bgm.play();
      }
    } catch {
      // Ignore audio policy errors in headless environments
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.scene.sound.mute = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public play(key: SfxKey, volume = 0.65, rate = 1.0): void {
    if (this.muted || !this.unlocked) return;
    try {
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume, rate });
      }
    } catch {
      // Safe no-op
    }
  }

  public playWarningBeepIfDue(nowMs: number, urgent = false): void {
    const interval = urgent ? 380 : 640;
    if (nowMs - this.lastWarnBeepMs >= interval) {
      this.lastWarnBeepMs = nowMs;
      this.play('sfx_beep_warn', urgent ? 0.55 : 0.4, urgent ? 1.12 : 1.0);
    }
  }

  public playDialTick(nowMs: number): void {
    if (nowMs - this.lastDialTickMs >= 55) {
      this.lastDialTickMs = nowMs;
      this.play('sfx_dial_tick', 0.35, 0.95 + Math.random() * 0.12);
    }
  }

  public playSpillIfDue(nowMs: number): void {
    if (nowMs - this.lastSpillMs >= 700) {
      this.lastSpillMs = nowMs;
      this.play('sfx_spill', 0.45, 0.92 + Math.random() * 0.15);
    }
  }

  public playPuritySurgeClicks(): void {
    this.play('sfx_purity_click', 0.62, 0.96);
    this.scene.time.delayedCall(75, () => this.play('sfx_purity_click', 0.72, 1.12));
    this.scene.time.delayedCall(155, () => this.play('sfx_purity_click', 0.8, 1.28));
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
  }
}
