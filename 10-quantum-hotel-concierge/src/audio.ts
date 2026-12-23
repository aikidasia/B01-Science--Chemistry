import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_checkin'
  | 'sfx_pair'
  | 'sfx_violation'
  | 'sfx_elevator'
  | 'sfx_vip'
  | 'sfx_warning'
  | 'sfx_clear_warning'
  | 'sfx_click'
  | 'sfx_gameover';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm?: Phaser.Sound.BaseSound;
  private muted = false;
  private unlocked = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public unlockAndStartBgm(): void {
    if (this.unlocked) {
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;
    try {
      const mgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
      if (mgr.context && mgr.context.state === 'suspended') {
        void mgr.context.resume().catch(() => {});
      }
      if (!this.bgm && this.scene.cache.audio.exists('lounge_bgm')) {
        this.bgm = this.scene.sound.add('lounge_bgm', {
          loop: true,
          volume: 0.34,
        });
      }
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
    } catch {
      // Ignore autoplay errors in headless environments
    }
  }

  public playSfx(key: SfxKey, volume = 0.68): void {
    if (this.muted) return;
    try {
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume });
      }
    } catch {
      // Ignore audio errors
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Ignore
      }
    }
    return this.muted;
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = undefined;
    }
  }
}
