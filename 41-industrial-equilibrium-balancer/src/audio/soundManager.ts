import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_valve_hiss'
  | 'sfx_piston_clunk'
  | 'sfx_thermal'
  | 'sfx_catalyst'
  | 'sfx_leak_alarm'
  | 'sfx_seal_lock'
  | 'sfx_success'
  | 'sfx_click';

export class SoundManager {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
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
      const soundMgr = this.scene.sound as Phaser.Sound.WebAudioSoundManager;
      if (soundMgr?.context && soundMgr.context.state === 'suspended') {
        void soundMgr.context.resume();
      }
    } catch {
      // Ignore audio context resume errors
    }

    if (!this.bgm && this.scene.cache.audio.exists('bgm_reactor')) {
      this.bgm = this.scene.sound.add('bgm_reactor', {
        loop: true,
        volume: 0.28,
      });
      if (!this.muted) {
        this.bgm.play();
      }
    }
  }

  public play(key: SfxKey, volume = 0.55): void {
    if (this.muted) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume });
    } catch {
      // Ignore playback errors prior to unlock
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.isPlaying) {
      this.bgm.play();
    }
    return this.muted;
  }

  public isMuted(): boolean {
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
