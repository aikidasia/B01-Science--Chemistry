import { Howl, Howler } from 'howler';

export type SfxName =
  | 'spark'
  | 'bounce'
  | 'crush'
  | 'click'
  | 'zap'
  | 'alarm'
  | 'explosion'
  | 'win'
  | 'upgrade';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx = new Map<SfxName, Howl>();
  private lastPlayed = new Map<SfxName, number>();
  private unlocked = false;
  private muted = false;

  constructor() {
    this.bgm = new Howl({
      src: ['assets/audio/bgm_lab.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const manifest: Record<SfxName, { path: string; vol: number }> = {
      spark: { path: 'assets/audio/sfx_spark.wav', vol: 0.42 },
      bounce: { path: 'assets/audio/sfx_bounce.wav', vol: 0.16 },
      crush: { path: 'assets/audio/sfx_crush.wav', vol: 0.55 },
      click: { path: 'assets/audio/sfx_click.wav', vol: 0.32 },
      zap: { path: 'assets/audio/sfx_zap.wav', vol: 0.62 },
      alarm: { path: 'assets/audio/sfx_alarm.wav', vol: 0.38 },
      explosion: { path: 'assets/audio/sfx_explosion.wav', vol: 0.78 },
      win: { path: 'assets/audio/sfx_win.wav', vol: 0.65 },
      upgrade: { path: 'assets/audio/sfx_upgrade.wav', vol: 0.55 },
    };

    (Object.keys(manifest) as SfxName[]).forEach((name) => {
      const cfg = manifest[name];
      this.sfx.set(
        name,
        new Howl({
          src: [cfg.path],
          volume: cfg.vol,
          preload: true,
        })
      );
    });
  }

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      if (Howler.ctx && Howler.ctx.state === 'suspended') {
        void Howler.ctx.resume();
      }
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
    } catch {
      // Ignore autoplay errors in headless environments
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
    return this.muted;
  }

  public play(name: SfxName, minIntervalMs = 0): void {
    if (this.muted || !this.unlocked) return;
    const now = performance.now();
    const prev = this.lastPlayed.get(name) ?? 0;
    if (minIntervalMs > 0 && now - prev < minIntervalMs) return;
    this.lastPlayed.set(name, now);
    const sound = this.sfx.get(name);
    if (sound) {
      try {
        sound.play();
      } catch {
        // Ignore playback errors
      }
    }
  }
}
