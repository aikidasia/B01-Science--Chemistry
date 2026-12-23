import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_snap'
  | 'sfx_flip'
  | 'sfx_cancel'
  | 'sfx_derail'
  | 'sfx_reactor'
  | 'sfx_launch'
  | 'sfx_click';

class AudioManager {
  private soundManager: Phaser.Sound.BaseSoundManager | null = null;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  public bind(soundManager: Phaser.Sound.BaseSoundManager, initialMuted: boolean): void {
    this.soundManager = soundManager;
    this.muted = initialMuted;
    this.soundManager.mute = initialMuted;
  }

  public unlockAndStartBgm(): void {
    if (!this.soundManager) return;
    this.unlocked = true;
    const mgr = this.soundManager as Phaser.Sound.WebAudioSoundManager;
    if (mgr.context && mgr.context.state === 'suspended') {
      void mgr.context.resume().catch(() => {});
    }
    if (!this.bgm && this.soundManager.game.cache.audio.exists('bgm_lab')) {
      this.bgm = this.soundManager.add('bgm_lab', {
        loop: true,
        volume: 0.28,
      });
    }
    if (this.bgm && !this.bgm.isPlaying && !this.muted) {
      try {
        this.bgm.play();
      } catch {
        // Autoplay policy will allow on next gesture
      }
    }
  }

  public playSfx(key: SfxKey, volume = 0.7): void {
    if (!this.soundManager || this.muted) return;
    if (!this.unlocked) {
      this.unlockAndStartBgm();
    }
    if (this.soundManager.game.cache.audio.exists(key)) {
      try {
        this.soundManager.play(key, { volume });
      } catch {
        // Ignore playback errors in headless environments
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.soundManager) {
      this.soundManager.mute = muted;
    }
    if (!muted && this.unlocked && this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // ignore
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }
}

export const audioManager = new AudioManager();
