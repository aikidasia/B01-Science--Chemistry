import { Howl, Howler } from 'howler';

export type SfxName =
  | 'dip'
  | 'dose'
  | 'fizz'
  | 'restore'
  | 'badge'
  | 'otter'
  | 'thaw'
  | 'click';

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
      src: ['assets/audio/bgm_creek.mp3'],
      loop: true,
      volume: 0.32,
      preload: true,
    });

    const entries: Array<[SfxName, string, number]> = [
      ['dip', 'assets/audio/sfx_dip.wav', 0.6],
      ['dose', 'assets/audio/sfx_dose.wav', 0.55],
      ['fizz', 'assets/audio/sfx_fizz.wav', 0.65],
      ['restore', 'assets/audio/sfx_restore.wav', 0.72],
      ['badge', 'assets/audio/sfx_badge.wav', 0.75],
      ['otter', 'assets/audio/sfx_otter.wav', 0.62],
      ['thaw', 'assets/audio/sfx_thaw.wav', 0.52],
      ['click', 'assets/audio/sfx_click.wav', 0.45],
    ];

    for (const [name, src, volume] of entries) {
      this.sfx.set(
        name,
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
    this.unlocked = true;
    if (this.bgm && !this.bgm.playing() && !this.muted) {
      this.bgm.play();
    }
  }

  public play(name: SfxName): void {
    if (!this.unlocked || this.muted) return;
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
