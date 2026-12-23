import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_stamp'
  | 'sfx_correct'
  | 'sfx_wrong'
  | 'sfx_hiss'
  | 'sfx_gull'
  | 'sfx_vip_horn'
  | 'sfx_page_flip'
  | 'sfx_click'
  | 'sfx_shift_complete';

export class PortAudio {
  private scene: Phaser.Scene;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private startedBgm = false;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlockAndStartBgm(): void {
    const soundMgr = this.scene.sound;
    if (!soundMgr) return;
    if ('context' in soundMgr && soundMgr.context && soundMgr.context.state === 'suspended') {
      soundMgr.context.resume().catch(() => {});
    }
    if (this.startedBgm) {
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    if (!this.scene.cache.audio.exists('bgm_port')) return;
    this.startedBgm = true;
    this.bgm = soundMgr.add('bgm_port', {
      loop: true,
      volume: this.muted ? 0 : 0.28,
    });
    if (!this.muted) {
      this.bgm.play();
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.scene.sound.mute = this.muted;
    if (this.bgm) {
      if (this.muted) {
        this.bgm.pause();
      } else if (this.bgm.isPaused) {
        this.bgm.resume();
      } else if (!this.bgm.isPlaying) {
        this.bgm.play();
      }
    }
    return this.muted;
  }

  public play(key: SfxKey, volume = 0.65): void {
    if (this.muted) return;
    if (!this.scene.cache.audio.exists(key)) return;
    try {
      this.scene.sound.play(key, { volume });
    } catch {
      // ignore autoplay block before gesture
    }
  }

  public destroy(): void {
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
    this.startedBgm = false;
  }
}
