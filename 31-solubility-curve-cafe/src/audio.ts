import Phaser from 'phaser';

export type SfxKey =
  | 'sfx_click'
  | 'sfx_scoop'
  | 'sfx_equilibrium'
  | 'sfx_stir'
  | 'sfx_bubble'
  | 'sfx_serve_good'
  | 'sfx_crash'
  | 'sfx_spill'
  | 'sfx_scrub'
  | 'sfx_rinse';

class CafeAudioManager {
  private bgm: Phaser.Sound.BaseSound | null = null;
  private muted = false;
  private unlocked = false;
  private lastBubbleAt = 0;

  setMuted(scene: Phaser.Scene, muted: boolean): void {
    this.muted = muted;
    scene.sound.mute = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(scene: Phaser.Scene): boolean {
    this.setMuted(scene, !this.muted);
    return this.muted;
  }

  unlockAndStartBgm(scene: Phaser.Scene): void {
    scene.sound.mute = this.muted;
    if (this.unlocked && this.bgm && this.bgm.isPlaying) return;
    this.unlocked = true;

    const ctx = (scene.sound as any).context as AudioContext | undefined;
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (!this.bgm && scene.cache.audio.exists('cafe_bgm')) {
      this.bgm = scene.sound.add('cafe_bgm', {
        loop: true,
        volume: 0.28,
      });
    }
    if (this.bgm && !this.bgm.isPlaying) {
      try {
        this.bgm.play();
      } catch {
        // Wait for next gesture
      }
    }
  }

  playSfx(scene: Phaser.Scene, key: SfxKey, volume = 0.55): void {
    if (this.muted) return;
    if (!scene.cache.audio.exists(key)) return;
    if (key === 'sfx_bubble') {
      const now = scene.time.now;
      if (now - this.lastBubbleAt < 340) return;
      this.lastBubbleAt = now;
    }
    try {
      scene.sound.play(key, { volume });
    } catch {
      // Ignore autoplay lock before gesture
    }
  }
}

export const cafeAudio = new CafeAudioManager();
