import Phaser from 'phaser';

export class SoundManager {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private muted: boolean = false;
  private unlocked: boolean = false;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
    if (this.scene.sound) {
      this.scene.sound.mute = this.muted;
    }
  }

  public unlockAndStartBgm(): void {
    if (!this.scene.sound) return;
    const ctx = (this.scene.sound as unknown as { context?: AudioContext }).context;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      this.unlocked = true;
    }
    if (!this.bgm && this.scene.cache.audio.exists('bgm_refinery')) {
      this.bgm = this.scene.sound.add('bgm_refinery', {
        loop: true,
        volume: 0.28,
      });
    }
    if (this.bgm && !this.bgm.isPlaying && !this.muted) {
      try {
        this.bgm.play();
      } catch {
        // Autoplay may wait until next user gesture
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.scene.sound) {
      this.scene.sound.mute = muted;
    }
    if (!muted && this.unlocked) {
      this.unlockAndStartBgm();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public playSwitch(): void {
    this.playSfx('sfx_switch', 0.55, 0.95 + Math.random() * 0.12);
  }

  public playSteam(): void {
    this.playSfx('sfx_steam', 0.42, 0.92 + Math.random() * 0.16);
  }

  public playWhistle(): void {
    this.playSfx('sfx_whistle', 0.52, 1.0);
  }

  public playCorrect(combo: number): void {
    const rate = Math.min(1.45, 0.96 + combo * 0.05);
    this.playSfx('sfx_correct', 0.55, rate);
  }

  public playAlarm(): void {
    this.playSfx('sfx_alarm', 0.52, 1.0);
  }

  public playShieldArm(): void {
    this.playSfx('sfx_shield', 0.58, 1.0);
  }

  public playShieldBlock(): void {
    this.playSfx('sfx_shield_block', 0.62, 1.0);
  }

  public playRadio(): void {
    this.playSfx('sfx_radio', 0.34, 1.0);
  }

  private playSfx(key: string, volume: number, rate: number): void {
    if (this.muted || !this.unlocked || !this.scene.sound) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume, rate });
    } catch {
      // Ignore WebAudio transient errors
    }
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
  }
}
