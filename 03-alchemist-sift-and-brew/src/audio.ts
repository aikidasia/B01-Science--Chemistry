import Phaser from 'phaser';

export type SfxKey =
  | 'clink'
  | 'magnet'
  | 'sieve'
  | 'filter'
  | 'burner'
  | 'draft'
  | 'relight'
  | 'backfire'
  | 'crystal'
  | 'bell'
  | 'wax_seal'
  | 'click';

export class AudioManager {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  constructor(scene: Phaser.Scene, initialMuted = false) {
    this.scene = scene;
    this.muted = initialMuted;
    if (this.scene.sound) {
      this.scene.sound.mute = this.muted;
    }
  }

  public unlockAndStartBgm(): void {
    if (!this.scene.sound) return;
    this.unlocked = true;
    this.scene.sound.mute = this.muted;
    if (this.scene.sound.locked) {
      this.scene.sound.once(Phaser.Sound.Events.UNLOCKED, () => {
        this.startBgmInternal();
      });
    } else {
      this.startBgmInternal();
    }
  }

  private startBgmInternal(): void {
    if (!this.scene.cache.audio.exists('workshop_bgm')) return;
    if (this.bgm && this.bgm.isPlaying) return;
    try {
      this.bgm = this.scene.sound.add('workshop_bgm', {
        loop: true,
        volume: 0.28,
      });
      this.bgm.play();
    } catch {
      // Ignore autoplay blocks until next user gesture
    }
  }

  public playSfx(key: SfxKey, volume = 0.65): void {
    if (this.muted || !this.scene.sound) return;
    if (!this.unlocked) {
      this.unlocked = true;
    }
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume });
    } catch {
      // Ignore playback errors in headless environments
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.scene.sound) {
      this.scene.sound.mute = muted;
    }
    if (!muted && this.unlocked) {
      this.startBgmInternal();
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
  }
}
