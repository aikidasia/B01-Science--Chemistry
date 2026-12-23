export type SfxKey =
  | 'chop'
  | 'freeze'
  | 'dissolve'
  | 'sizzle'
  | 'fizz'
  | 'bell'
  | 'correct'
  | 'wrong'
  | 'pop'
  | 'inspector'
  | 'upgrade';

const SFX_PATHS: Record<SfxKey, string> = {
  chop: 'assets/audio/sfx_chop.wav',
  freeze: 'assets/audio/sfx_freeze.wav',
  dissolve: 'assets/audio/sfx_dissolve.wav',
  sizzle: 'assets/audio/sfx_sizzle.wav',
  fizz: 'assets/audio/sfx_fizz.wav',
  bell: 'assets/audio/sfx_bell.wav',
  correct: 'assets/audio/sfx_correct.wav',
  wrong: 'assets/audio/sfx_wrong.wav',
  pop: 'assets/audio/sfx_pop.wav',
  inspector: 'assets/audio/sfx_inspector.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
};

export class CafeAudio {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxKey, AudioBuffer>();
  private bgm: HTMLAudioElement | null = null;
  private unlocked = false;
  public muted = false;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked) {
      this.unlocked = true;
      this.preloadSfx();
      this.startBgm();
    } else if (this.bgm && !this.muted && this.bgm.paused) {
      this.bgm.play().catch(() => {});
    }
  }

  private preloadSfx(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;
    (Object.keys(SFX_PATHS) as SfxKey[]).forEach((key) => {
      fetch(SFX_PATHS[key])
        .then((res) => res.arrayBuffer())
        .then((buf) => ctx.decodeAudioData(buf))
        .then((decoded) => this.buffers.set(key, decoded))
        .catch(() => {});
    });
  }

  private startBgm(): void {
    if (!this.bgm) {
      const el = new Audio('assets/audio/bgm_cafe.mp3');
      el.loop = true;
      el.volume = 0.28;
      this.bgm = el;
    }
    if (!this.muted) {
      this.bgm.play().catch(() => {});
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.bgm) {
      if (this.muted) {
        this.bgm.pause();
      } else {
        this.bgm.play().catch(() => {});
      }
    }
    return this.muted;
  }

  public play(key: SfxKey, volume = 0.7): void {
    if (this.muted || !this.ctx) return;
    const buffer = this.buffers.get(key);
    if (!buffer) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buffer;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
      // Ignore audio scheduling errors when tab is inactive
    }
  }
}

export const cafeAudio = new CafeAudio();
