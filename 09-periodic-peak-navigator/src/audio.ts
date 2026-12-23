import { Howl, Howler } from 'howler';

export type SfxName =
  | 'move_ok'
  | 'move_bad'
  | 'crystal'
  | 'shield_burst'
  | 'isotope_crack'
  | 'isotope_collapse'
  | 'upgrade'
  | 'sector_clear'
  | 'game_over'
  | 'ui_click';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx = new Map<SfxName, Howl>();
  private unlocked = false;
  private muted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
    Howler.mute(this.muted);
  }

  public init(): void {
    if (this.bgm) return;

    this.bgm = new Howl({
      src: ['assets/audio/bgm.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const manifest: Record<SfxName, [string, number]> = {
      move_ok: ['assets/audio/sfx_move_ok.wav', 0.45],
      move_bad: ['assets/audio/sfx_move_bad.wav', 0.52],
      crystal: ['assets/audio/sfx_crystal.wav', 0.58],
      shield_burst: ['assets/audio/sfx_shield_burst.wav', 0.55],
      isotope_crack: ['assets/audio/sfx_isotope_crack.wav', 0.48],
      isotope_collapse: ['assets/audio/sfx_isotope_collapse.wav', 0.58],
      upgrade: ['assets/audio/sfx_upgrade.wav', 0.55],
      sector_clear: ['assets/audio/sfx_sector_clear.wav', 0.62],
      game_over: ['assets/audio/sfx_game_over.wav', 0.55],
      ui_click: ['assets/audio/sfx_ui_click.wav', 0.38],
    };

    for (const [key, [src, volume]] of Object.entries(manifest) as Array<[SfxName, [string, number]]>) {
      this.sfx.set(
        key,
        new Howl({
          src: [src],
          volume,
          preload: true,
        })
      );
    }
  }

  public unlockAndStartBgm(): void {
    this.init();
    if (!this.unlocked) {
      this.unlocked = true;
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume().catch(() => {});
      }
    }
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }

  public play(name: SfxName): void {
    if (this.muted || !this.unlocked) return;
    const sound = this.sfx.get(name);
    if (sound) {
      sound.play();
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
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
