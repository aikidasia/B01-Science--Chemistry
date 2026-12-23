import Phaser from 'phaser';
import { getCachedSave, persistSave } from '../platform';

export type SfxKey =
  | 'sfx_place'
  | 'sfx_remove'
  | 'sfx_freeze'
  | 'sfx_melt'
  | 'sfx_boil'
  | 'sfx_puff'
  | 'sfx_order'
  | 'sfx_jam'
  | 'sfx_spurt'
  | 'sfx_click';

class AudioManagerImpl {
  private bgm?: Phaser.Sound.BaseSound;
  private unlocked = false;
  private muted = false;

  public initFromSave(): void {
    this.muted = getCachedSave().muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlockAndStartBgm(scene: Phaser.Scene): void {
    this.unlocked = true;
    const sm = scene.sound;
    if (sm && 'context' in sm && (sm as Phaser.Sound.WebAudioSoundManager).context?.state === 'suspended') {
      (sm as Phaser.Sound.WebAudioSoundManager).context.resume().catch(() => {});
    }
    this.ensureBgm(scene);
  }

  public ensureBgm(scene: Phaser.Scene): void {
    if (!this.unlocked) return;
    if (this.bgm && this.bgm.isPlaying) {
      (this.bgm as Phaser.Sound.WebAudioSound).setMute(this.muted);
      return;
    }
    if (!scene.cache.audio.exists('factory_bgm')) return;
    try {
      if (this.bgm) {
        this.bgm.destroy();
      }
      this.bgm = scene.sound.add('factory_bgm', {
        loop: true,
        volume: 0.34,
        mute: this.muted,
      });
      this.bgm.play();
    } catch {
      // Ignore autoplay blocks until next gesture
    }
  }

  public toggleMute(scene: Phaser.Scene): boolean {
    this.muted = !this.muted;
    persistSave({ muted: this.muted });
    if (this.bgm) {
      (this.bgm as Phaser.Sound.WebAudioSound).setMute(this.muted);
    }
    if (!this.muted) {
      this.unlockAndStartBgm(scene);
      this.playSfx(scene, 'sfx_click', 0.45);
    }
    return this.muted;
  }

  public playSfx(scene: Phaser.Scene, key: SfxKey, volume = 0.65): void {
    if (this.muted || !this.unlocked) return;
    if (!scene.cache.audio.exists(key)) return;
    try {
      scene.sound.play(key, { volume });
    } catch {
      // Ignore if audio context not ready
    }
  }
}

export const audioManager = new AudioManagerImpl();
