import Phaser from 'phaser';
import { getCachedSave, persistSaveData } from './platform';

export type SfxKey =
  | 'pipette_click'
  | 'pipette_draw'
  | 'pipette_dispense'
  | 'water_pour'
  | 'fizz_bubble'
  | 'valve_hiss'
  | 'spectro_chime'
  | 'batch_fail'
  | 'power_surge'
  | 'generator_clunk'
  | 'ui_click';

class LabAudioManager {
  private soundMgr: Phaser.Sound.BaseSoundManager | null = null;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private waterLoop: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;

  public bind(scene: Phaser.Scene): void {
    this.soundMgr = scene.sound;
    this.muted = getCachedSave().muted;
    this.soundMgr.mute = this.muted;
  }

  public unlockAndStartBgm(): void {
    if (!this.soundMgr) return;
    if (!this.unlocked) {
      this.unlocked = true;
      const webAudio = this.soundMgr as Phaser.Sound.WebAudioSoundManager;
      if (webAudio.context && webAudio.context.state === 'suspended') {
        webAudio.context.resume().catch(() => {});
      }
    }
    this.soundMgr.mute = this.muted;
    if (!this.bgm && this.soundMgr.game.cache.audio.exists('lab_bgm')) {
      this.bgm = this.soundMgr.add('lab_bgm', { loop: true, volume: 0.24 });
      this.bgm.play();
    } else if (this.bgm && !this.bgm.isPlaying) {
      this.bgm.play();
    }
  }

  public play(key: SfxKey, volume = 0.65, rate = 1.0): void {
    if (!this.soundMgr || this.muted) return;
    if (!this.soundMgr.game.cache.audio.exists(key)) return;
    try {
      this.soundMgr.play(key, { volume, rate });
    } catch {
      // Ignore WebAudio autoplay race before first user gesture
    }
  }

  public startWaterPour(): void {
    if (!this.soundMgr || this.muted) return;
    if (!this.soundMgr.game.cache.audio.exists('water_pour')) return;
    try {
      if (!this.waterLoop) {
        this.waterLoop = this.soundMgr.add('water_pour', { loop: true, volume: 0.42 });
      }
      if (!this.waterLoop.isPlaying) {
        this.waterLoop.play();
      }
    } catch {
      // Ignore
    }
  }

  public stopWaterPour(): void {
    if (this.waterLoop && this.waterLoop.isPlaying) {
      this.waterLoop.stop();
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.soundMgr) {
      this.soundMgr.mute = this.muted;
    }
    if (this.muted) {
      this.stopWaterPour();
    } else {
      this.unlockAndStartBgm();
    }
    void persistSaveData({ muted: this.muted });
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}

export const labAudio = new LabAudioManager();
