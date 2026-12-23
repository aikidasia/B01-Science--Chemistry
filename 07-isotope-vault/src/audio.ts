import Phaser from 'phaser';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private muted = false;
  private unlocked = false;
  private lastTickTime = 0;
  private lastBubbleTime = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) return;
    this.unlocked = true;

    const soundMgr = this.scene.sound;
    if (!soundMgr) return;

    if (soundMgr.locked) {
      soundMgr.once('unlocked', () => this.startBgmLoop());
    } else {
      this.startBgmLoop();
    }
  }

  private startBgmLoop(): void {
    if (this.bgm) {
      if (!this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    if (!this.scene.cache.audio.exists('vault_bgm')) return;
    this.bgm = this.scene.sound.add('vault_bgm', {
      loop: true,
      volume: 0.34,
    });
    if (!this.muted) {
      this.bgm.play();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    if (!this.muted) {
      this.unlockAndStartBgm();
    }
    return this.muted;
  }

  public playDialTick(): void {
    if (this.muted || !this.unlocked) return;
    const now = this.scene.time.now;
    if (now - this.lastTickTime < 45) return;
    this.lastTickTime = now;
    if (this.scene.cache.audio.exists('dial_tick')) {
      this.scene.sound.play('dial_tick', { volume: 0.28, rate: 0.94 + Math.random() * 0.14 });
    }
  }

  public playBubble(force = false): void {
    if (this.muted || !this.unlocked) return;
    const now = this.scene.time.now;
    if (!force && now - this.lastBubbleTime < 220) return;
    this.lastBubbleTime = now;
    if (this.scene.cache.audio.exists('bubble_pop')) {
      this.scene.sound.play('bubble_pop', { volume: 0.22, rate: 0.85 + Math.random() * 0.35 });
    }
  }

  public playUiClick(): void {
    if (this.muted || !this.unlocked) return;
    if (this.scene.cache.audio.exists('ui_click')) {
      this.scene.sound.play('ui_click', { volume: 0.36 });
    }
  }

  public playSteamVent(): void {
    if (this.muted || !this.unlocked) return;
    if (this.scene.cache.audio.exists('steam_vent')) {
      this.scene.sound.play('steam_vent', { volume: 0.65 });
    }
  }

  public playVaultUnlock(): void {
    if (this.muted || !this.unlocked) return;
    if (this.scene.cache.audio.exists('vault_unlock')) {
      this.scene.sound.play('vault_unlock', { volume: 0.72 });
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
