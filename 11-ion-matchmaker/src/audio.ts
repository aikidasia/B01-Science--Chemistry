import { Howl, Howler } from 'howler';

export type SfxKey = 'click' | 'place' | 'remove' | 'bond' | 'shock' | 'unlock';

class SoundManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private initialized = false;
  private unlocked = false;
  private muted = false;

  public init(initialMuted = false): void {
    if (this.initialized) return;
    this.initialized = true;
    this.muted = initialMuted;
    Howler.mute(this.muted);

    this.bgm = new Howl({
      src: ['assets/audio/bgm_crystal_dance.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const files: Record<SfxKey, { src: string; vol: number }> = {
      click: { src: 'assets/audio/sfx_click.wav', vol: 0.5 },
      place: { src: 'assets/audio/sfx_place.wav', vol: 0.65 },
      remove: { src: 'assets/audio/sfx_remove.wav', vol: 0.55 },
      bond: { src: 'assets/audio/sfx_bond.wav', vol: 0.78 },
      shock: { src: 'assets/audio/sfx_shock.wav', vol: 0.65 },
      unlock: { src: 'assets/audio/sfx_unlock.wav', vol: 0.75 },
    };

    for (const [k, cfg] of Object.entries(files) as Array<[SfxKey, { src: string; vol: number }]>) {
      this.sfx[k] = new Howl({
        src: [cfg.src],
        volume: cfg.vol,
        preload: true,
      });
    }
  }

  public unlockAndStartBgm(): void {
    if (!this.initialized) this.init(this.muted);
    if (this.unlocked) {
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
      return;
    }
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume();
      }
    } catch {
      // ignore
    }
    if (this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
  }

  public play(key: SfxKey, rate = 1): void {
    if (!this.initialized || this.muted) return;
    const h = this.sfx[key];
    if (!h) return;
    const id = h.play();
    if (rate !== 1) {
      h.rate(rate, id);
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    Howler.mute(mute);
    if (!mute && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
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

export const soundManager = new SoundManager();
