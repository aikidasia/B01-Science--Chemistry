import { Howl, Howler } from 'howler';

export type SfxName =
  | 'draw'
  | 'drop'
  | 'precipitate'
  | 'clear_nr'
  | 'chime_correct'
  | 'error'
  | 'restock'
  | 'click';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private muted = false;
  private unlocked = false;

  constructor() {
    this.bgm = new Howl({
      src: ['assets/audio/lab_bgm.mp3'],
      loop: true,
      volume: 0.28,
      preload: true,
    });

    const sfxConfigs: Record<SfxName, { file: string; volume: number }> = {
      draw: { file: 'assets/audio/sfx_draw.wav', volume: 0.52 },
      drop: { file: 'assets/audio/sfx_drop.wav', volume: 0.55 },
      precipitate: { file: 'assets/audio/sfx_precipitate.wav', volume: 0.65 },
      clear_nr: { file: 'assets/audio/sfx_clear_nr.wav', volume: 0.45 },
      chime_correct: { file: 'assets/audio/sfx_chime_correct.wav', volume: 0.72 },
      error: { file: 'assets/audio/sfx_error.wav', volume: 0.55 },
      restock: { file: 'assets/audio/sfx_restock.wav', volume: 0.58 },
      click: { file: 'assets/audio/sfx_click.wav', volume: 0.36 },
    };

    (Object.keys(sfxConfigs) as SfxName[]).forEach((key) => {
      const cfg = sfxConfigs[key];
      this.sfx[key] = new Howl({
        src: [cfg.file],
        volume: cfg.volume,
        preload: true,
      });
    });
  }

  unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        Howler.ctx.resume().catch(() => {});
      }
      if (!this.muted && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    } catch {
      // Ignore autoplay errors
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      try {
        this.bgm.play();
      } catch {
        // Ignore
      }
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  play(name: SfxName): void {
    if (this.muted) return;
    if (!this.unlocked) {
      this.unlock();
    }
    try {
      this.sfx[name]?.play();
    } catch {
      // Ignore playback errors in headless environments
    }
  }
}
