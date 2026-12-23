import Phaser from 'phaser';

export type SfxKey =
  | 'block_place'
  | 'block_remove'
  | 'splash'
  | 'creak'
  | 'snap'
  | 'horn'
  | 'medal'
  | 'sink'
  | 'ui_click';

export class SoundManager {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private muted = false;
  private unlocked = false;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    const mgr = this.scene.sound;
    if (mgr && 'context' in mgr && (mgr as Phaser.Sound.WebAudioSoundManager).context?.state === 'suspended') {
      void (mgr as Phaser.Sound.WebAudioSoundManager).context.resume();
    }
    this.ensureBgm();
  }

  private ensureBgm(): void {
    if (this.muted) return;
    if (!this.scene.cache.audio.exists('harbor_theme')) return;
    if (!this.bgm) {
      this.bgm = this.scene.sound.add('harbor_theme', {
        loop: true,
        volume: 0.34,
      });
    }
    if (!this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Autoplay gated until user gesture
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    this.scene.sound.mute = muted;
    if (muted) {
      if (this.bgm?.isPlaying) this.bgm.pause();
    } else if (this.unlocked) {
      if (this.bgm?.isPaused) this.bgm.resume();
      else this.ensureBgm();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public play(key: SfxKey, volume = 0.65, rate = 1.0): void {
    if (this.muted || !this.unlocked) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume, rate });
    } catch {
      // Ignore audio lock errors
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
