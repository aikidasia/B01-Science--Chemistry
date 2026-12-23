import Phaser from 'phaser';

export class RallyAudio {
  private sound: Phaser.Sound.BaseSoundManager;
  private bgm: Phaser.Sound.BaseSound | null = null;
  private burnerLoop: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private burnerPlaying = false;
  private warningCooldown = 0;
  private windCooldown = 0;

  constructor(scene: Phaser.Scene) {
    this.sound = scene.sound;
  }

  public unlockAndStartBgm(): void {
    this.unlocked = true;
    try {
      const ctx = (this.sound as Phaser.Sound.WebAudioSoundManager).context;
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
    } catch {
      // Ignore WebAudio context resume errors
    }

    if (!this.bgm && this.sound.game.cache.audio.exists('bgm_rally')) {
      this.bgm = this.sound.add('bgm_rally', { loop: true, volume: this.muted ? 0 : 0.34 });
      this.bgm.play();
    } else if (this.bgm && !this.bgm.isPlaying) {
      this.bgm.play({ loop: true, volume: this.muted ? 0 : 0.34 });
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    this.sound.mute = mute;
    if (this.bgm && 'setVolume' in this.bgm) {
      (this.bgm as Phaser.Sound.WebAudioSound).setVolume(mute ? 0 : 0.34);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public setBurnerActive(active: boolean): void {
    if (!this.unlocked) return;
    if (active && !this.burnerPlaying) {
      if (!this.burnerLoop && this.sound.game.cache.audio.exists('sfx_burner')) {
        this.burnerLoop = this.sound.add('sfx_burner', { loop: true, volume: 0.42 });
      }
      if (this.burnerLoop && !this.burnerLoop.isPlaying) {
        this.burnerLoop.play({ loop: true, volume: this.muted ? 0 : 0.42 });
      }
      this.burnerPlaying = true;
    } else if (!active && this.burnerPlaying) {
      if (this.burnerLoop && this.burnerLoop.isPlaying) {
        this.burnerLoop.stop();
      }
      this.burnerPlaying = false;
    }
  }

  public update(dt: number, pressureRatioWarn: number, inWindOrCold: boolean): void {
    if (this.warningCooldown > 0) this.warningCooldown -= dt;
    if (this.windCooldown > 0) this.windCooldown -= dt;

    if (!this.unlocked || this.muted) return;

    // Rapid brass ticking/beeping as pressure approaches redline (0..1)
    if (pressureRatioWarn > 0 && this.warningCooldown <= 0) {
      this.playOneShot('sfx_warning', 0.38 + pressureRatioWarn * 0.25);
      this.warningCooldown = Math.max(0.16, 0.48 - pressureRatioWarn * 0.30);
    }

    if (inWindOrCold && this.windCooldown <= 0) {
      this.playOneShot('sfx_wind', 0.26);
      this.windCooldown = 2.6;
    }
  }

  public playOneShot(key: string, volume = 0.55): void {
    if (!this.unlocked || this.muted) return;
    if (this.sound.game.cache.audio.exists(key)) {
      this.sound.play(key, { volume });
    }
  }

  public stopLoops(): void {
    this.burnerPlaying = false;
    if (this.burnerLoop && this.burnerLoop.isPlaying) {
      this.burnerLoop.stop();
    }
  }

  public destroy(): void {
    this.stopLoops();
    if (this.burnerLoop) {
      this.burnerLoop.destroy();
      this.burnerLoop = null;
    }
    if (this.bgm) {
      this.bgm.stop();
      this.bgm.destroy();
      this.bgm = null;
    }
  }
}
