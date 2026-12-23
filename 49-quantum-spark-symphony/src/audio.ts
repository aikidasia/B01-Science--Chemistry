import Phaser from 'phaser';
import { getCachedSave, persistSave } from './platform';

export type SfxKey =
  | 'sfx_pack'
  | 'sfx_launch'
  | 'sfx_boom'
  | 'sfx_miss'
  | 'sfx_combo'
  | 'sfx_wind'
  | 'sfx_shield'
  | 'sfx_overload'
  | 'sfx_trophy';

class AudioController {
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  public initFromSave(): void {
    this.muted = getCachedSave().muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlockAndStartBgm(scene: Phaser.Scene): void {
    this.unlocked = true;
    const soundMgr = scene.sound;
    if (!soundMgr) return;

    try {
      if ('context' in soundMgr && (soundMgr as Phaser.Sound.WebAudioSoundManager).context?.state === 'suspended') {
        (soundMgr as Phaser.Sound.WebAudioSoundManager).context.resume().catch(() => {});
      }
    } catch {
      // Ignore context resume errors
    }

    soundMgr.mute = this.muted;

    if (this.bgm && this.bgm.isPlaying) {
      return;
    }

    if (scene.cache.audio.exists('festival_bgm')) {
      if (this.bgm) {
        try {
          this.bgm.destroy();
        } catch {
          // ignore
        }
      }
      this.bgm = soundMgr.add('festival_bgm', {
        loop: true,
        volume: 0.36,
      });
      this.bgm.play();
    }
  }

  public setOverloadRate(active: boolean): void {
    if (!this.bgm) return;
    if ('setRate' in this.bgm && typeof (this.bgm as Phaser.Sound.WebAudioSound).setRate === 'function') {
      (this.bgm as Phaser.Sound.WebAudioSound).setRate(active ? 0.78 : 1.0);
    }
  }

  public playSfx(scene: Phaser.Scene, key: SfxKey, volume = 0.65, detune = 0): void {
    if (this.muted || !this.unlocked) return;
    if (!scene.sound || !scene.cache.audio.exists(key)) return;
    try {
      scene.sound.play(key, { volume, detune });
    } catch {
      // Ignore audio errors when context is locked
    }
  }

  public toggleMute(scene: Phaser.Scene): boolean {
    this.muted = !this.muted;
    if (scene.sound) {
      scene.sound.mute = this.muted;
    }
    void persistSave({ muted: this.muted });
    return this.muted;
  }
}

export const audio = new AudioController();
