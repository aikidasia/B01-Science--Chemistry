import { Howl, Howler } from 'howler';

export type SfxKey =
  | 'beep'
  | 'wheel_lock'
  | 'stage_clear'
  | 'smoke_vent'
  | 'glass_shatter'
  | 'pod_open'
  | 'power_flicker';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxKey, Howl>> = {};
  private unlocked = false;
  private muted = false;

  constructor() {
    this.bgm = new Howl({
      src: ['assets/audio/lab_bgm.mp3'],
      loop: true,
      volume: 0.34,
      preload: true,
    });

    const sfxFiles: Record<SfxKey, { src: string; vol: number }> = {
      beep: { src: 'assets/audio/sfx_beep.wav', vol: 0.42 },
      wheel_lock: { src: 'assets/audio/sfx_wheel_lock.wav', vol: 0.5 },
      stage_clear: { src: 'assets/audio/sfx_stage_clear.wav', vol: 0.55 },
      smoke_vent: { src: 'assets/audio/sfx_smoke_vent.wav', vol: 0.55 },
      glass_shatter: { src: 'assets/audio/sfx_glass_shatter.wav', vol: 0.55 },
      pod_open: { src: 'assets/audio/sfx_pod_open.wav', vol: 0.65 },
      power_flicker: { src: 'assets/audio/sfx_power_flicker.wav', vol: 0.35 },
    };

    (Object.keys(sfxFiles) as SfxKey[]).forEach((k) => {
      this.sfx[k] = new Howl({
        src: [sfxFiles[k].src],
        volume: sfxFiles[k].vol,
        preload: true,
      });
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

  public play(key: SfxKey): void {
    if (this.muted || !this.unlocked) return;
    try {
      this.sfx[key]?.play();
    } catch {
      // Ignore playback errors
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    if (!this.muted && this.unlocked && this.bgm && !this.bgm.playing()) {
      this.bgm.play();
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }
}
