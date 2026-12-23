import Phaser from 'phaser';

export type SfxKey =
  | 'dial_click'
  | 'scale_settle'
  | 'steam_hiss'
  | 'ignite_chime'
  | 'catalyst_pickup'
  | 'pin_unlock'
  | 'ui_click';

class AudioController {
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  public setMuted(muted: boolean, scene?: Phaser.Scene): void {
    this.muted = muted;
    if (scene?.sound) {
      scene.sound.mute = muted;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlockAndStartBgm(scene: Phaser.Scene): void {
    if (!scene?.sound) return;
    scene.sound.mute = this.muted;

    const webAudio = scene.sound as Phaser.Sound.WebAudioSoundManager;
    if (webAudio.context && webAudio.context.state === 'suspended') {
      webAudio.context.resume().catch(() => {});
    }

    this.unlocked = true;

    if (this.bgm && this.bgm.isPlaying) return;
    if (!scene.cache.audio.exists('lab_bgm')) return;

    try {
      if (this.bgm) {
        this.bgm.destroy();
      }
      this.bgm = scene.sound.add('lab_bgm', {
        loop: true,
        volume: 0.28,
      });
      this.bgm.play();
    } catch {
      // Ignore autoplay errors prior to gesture
    }
  }

  public play(scene: Phaser.Scene, key: SfxKey, volume = 0.65, detune = 0): void {
    if (this.muted || !scene?.sound) return;
    if (!scene.cache.audio.exists(key)) return;
    if (!this.unlocked) {
      this.unlockAndStartBgm(scene);
    }
    try {
      scene.sound.play(key, { volume, detune });
    } catch {
      // Safe no-op in headless/restricted contexts
    }
  }
}

export const audio = new AudioController();
