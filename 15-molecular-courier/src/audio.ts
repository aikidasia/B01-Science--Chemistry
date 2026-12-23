import Phaser from 'phaser';
import { CoatingType } from './types';
import { getSaveData, persistSaveData } from './platform';

class AudioManager {
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private lastSizzleAt = 0;

  public initFromSave(): void {
    this.muted = getSaveData().muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlockAndStartBgm(scene: Phaser.Scene): void {
    this.unlocked = true;
    const ctx = (scene.sound as any)?.context as AudioContext | undefined;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    scene.sound.mute = this.muted;

    if (!this.bgm || !(this.bgm as any).manager) {
      if (scene.cache.audio.exists('lab_bgm')) {
        this.bgm = scene.sound.add('lab_bgm', { loop: true, volume: 0.34 });
        this.bgm.play();
      }
    } else if (!this.bgm.isPlaying && !this.muted) {
      this.bgm.play();
    }
  }

  public toggleMute(scene: Phaser.Scene): boolean {
    this.muted = !this.muted;
    scene.sound.mute = this.muted;
    if (!this.muted && this.unlocked) {
      this.unlockAndStartBgm(scene);
    }
    void persistSaveData({ muted: this.muted });
    return this.muted;
  }

  private playSfx(scene: Phaser.Scene, key: string, volume = 0.6, rate = 1.0): void {
    if (this.muted || !this.unlocked) return;
    if (!scene.cache.audio.exists(key)) return;
    try {
      scene.sound.play(key, { volume, rate });
    } catch {
      // Audio decode or playback guard
    }
  }

  public playJump(scene: Phaser.Scene, isWallJump = false): void {
    this.playSfx(scene, 'sfx_jump', 0.52, isWallJump ? 1.18 : 1.0);
  }

  public playCling(scene: Phaser.Scene): void {
    this.playSfx(scene, 'sfx_cling', 0.45, 1.0);
  }

  public playSwap(scene: Phaser.Scene, coating: CoatingType): void {
    const key =
      coating === 'alkane'
        ? 'sfx_swap_alkane'
        : coating === 'ketone'
          ? 'sfx_swap_ketone'
          : 'sfx_swap_water';
    this.playSfx(scene, key, 0.55, 1.0);
  }

  public playPerfectChime(scene: Phaser.Scene): void {
    this.playSfx(scene, 'sfx_perfect_chime', 0.65, 1.0);
  }

  public playSizzle(scene: Phaser.Scene, nowMs: number): void {
    if (nowMs - this.lastSizzleAt < 380) return;
    this.lastSizzleAt = nowMs;
    this.playSfx(scene, 'sfx_sizzle', 0.36, 0.95 + Math.random() * 0.15);
  }

  public playFreeze(scene: Phaser.Scene): void {
    this.playSfx(scene, 'sfx_freeze', 0.62, 1.0);
  }

  public playMelt(scene: Phaser.Scene): void {
    this.playSfx(scene, 'sfx_melt', 0.62, 1.0);
  }

  public playCapsule(scene: Phaser.Scene): void {
    this.playSfx(scene, 'sfx_capsule', 0.55, 1.0);
  }

  public playEnzyme(scene: Phaser.Scene): void {
    this.playSfx(scene, 'sfx_enzyme', 0.62, 1.0);
  }

  public playWarning(scene: Phaser.Scene): void {
    this.playSfx(scene, 'sfx_warning', 0.52, 1.0);
  }

  public playWin(scene: Phaser.Scene): void {
    this.playSfx(scene, 'sfx_win', 0.65, 1.0);
  }

  public playEvaporate(scene: Phaser.Scene): void {
    this.playSfx(scene, 'sfx_evaporate', 0.58, 1.0);
  }

  public playClick(scene: Phaser.Scene): void {
    this.playSfx(scene, 'sfx_click', 0.45, 1.0);
  }
}

export const audio = new AudioManager();
