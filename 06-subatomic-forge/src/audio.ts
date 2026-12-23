import { Howl, Howler } from 'howler';

export type SfxKey =
  | 'pickup'
  | 'place_proton'
  | 'place_neutron'
  | 'place_electron'
  | 'remove'
  | 'purge'
  | 'wobble_warn'
  | 'stabilize'
  | 'gameover'
  | 'ui_click';

const SFX_FILES: Record<SfxKey, { src: string; volume: number }> = {
  pickup:         { src: 'assets/audio/pickup.wav', volume: 0.45 },
  place_proton:   { src: 'assets/audio/place_proton.wav', volume: 0.55 },
  place_neutron:  { src: 'assets/audio/place_neutron.wav', volume: 0.55 },
  place_electron: { src: 'assets/audio/place_electron.wav', volume: 0.48 },
  remove:         { src: 'assets/audio/remove.wav', volume: 0.45 },
  purge:          { src: 'assets/audio/purge.wav', volume: 0.55 },
  wobble_warn:    { src: 'assets/audio/wobble_warn.wav', volume: 0.35 },
  stabilize:      { src: 'assets/audio/stabilize.wav', volume: 0.65 },
  gameover:       { src: 'assets/audio/gameover.wav', volume: 0.60 },
  ui_click:       { src: 'assets/audio/ui_click.wav', volume: 0.40 },
};

class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private initialized = false;
  private unlocked = false;
  private muted = false;

  public init(initialMuted: boolean): void {
    this.muted = initialMuted;
    Howler.mute(this.muted);
    if (this.initialized) return;
    this.initialized = true;

    this.bgm = new Howl({
      src: ['assets/audio/bgm_forge.mp3'],
      loop: true,
      volume: 0.32,
      preload: true,
    });

    (Object.keys(SFX_FILES) as SfxKey[]).forEach((key) => {
      const cfg = SFX_FILES[key];
      this.sfx[key] = new Howl({
        src: [cfg.src],
        volume: cfg.volume,
        preload: true,
      });
    });
  }

  public unlockAndStartBgm(): void {
    if (!this.initialized) {
      this.init(this.muted);
    }
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
    } catch {
      // Ignore autoplay errors in headless browsers
    }
  }

  public play(key: SfxKey): void {
    if (!this.unlocked || this.muted) return;
    const sound = this.sfx[key];
    if (sound) {
      try {
        sound.play();
      } catch {
        // Ignore audio errors
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    Howler.mute(mute);
    if (!mute && this.unlocked && this.bgm && !this.bgm.playing()) {
      try {
        this.bgm.play();
      } catch {
        // Ignore
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.play('ui_click');
    }
    return this.muted;
  }
}

export const audioManager = new AudioManager();
