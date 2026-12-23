import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_scan'
  | 'sfx_bolt'
  | 'sfx_cascade'
  | 'sfx_sealant'
  | 'sfx_sonar'
  | 'sfx_barge_crash'
  | 'sfx_alarm'
  | 'sfx_upgrade'
  | 'sfx_click';

export class AudioManager {
  private bgm?: Phaser.Sound.BaseSound;
  private muted = false;
  private unlocked = false;
  private lastAlarmMs = 0;

  setMuted(muted: boolean, scene?: Phaser.Scene): void {
    this.muted = muted;
    if (scene?.sound) {
      scene.sound.mute = muted;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(scene: Phaser.Scene): boolean {
    this.setMuted(!this.muted, scene);
    return this.muted;
  }

  unlockAndStartBgm(scene: Phaser.Scene): void {
    this.unlocked = true;
    if (scene.sound) {
      scene.sound.mute = this.muted;
      if ((scene.sound as any).locked) {
        (scene.sound as any).unlock?.();
      }
    }
    if (!scene.cache.audio.exists('bgm_storm')) return;
    if (this.bgm && this.bgm.isPlaying) return;
    try {
      this.bgm = scene.sound.add('bgm_storm', { loop: true, volume: 0.34 });
      this.bgm.play();
    } catch {
      // Autoplay may still be gated in headless tests
    }
  }

  playSfx(scene: Phaser.Scene, key: SfxKey, volume = 0.65): void {
    if (this.muted || !this.unlocked) return;
    if (!scene.cache.audio.exists(key)) return;
    try {
      scene.sound.play(key, { volume });
    } catch {
      // Ignore audio errors
    }
  }

  playAlarm(scene: Phaser.Scene): void {
    const now = performance.now();
    if (now - this.lastAlarmMs < 1850) return;
    this.lastAlarmMs = now;
    this.playSfx(scene, 'sfx_alarm', 0.42);
  }
}

export const audioManager = new AudioManager();
