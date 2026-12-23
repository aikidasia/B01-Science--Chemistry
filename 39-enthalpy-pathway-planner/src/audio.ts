export type SfxName =
  | 'card_place'
  | 'card_pickup'
  | 'flip'
  | 'multiply'
  | 'cancel_pop'
  | 'neutralize'
  | 'glyph'
  | 'sabotage_warn'
  | 'sabotage_hit'
  | 'unlock'
  | 'ui_tap';

const SFX_URLS: Record<SfxName, string> = {
  card_place: 'assets/audio/sfx_card_place.wav',
  card_pickup: 'assets/audio/sfx_card_pickup.wav',
  flip: 'assets/audio/sfx_flip.wav',
  multiply: 'assets/audio/sfx_multiply.wav',
  cancel_pop: 'assets/audio/sfx_cancel_pop.wav',
  neutralize: 'assets/audio/sfx_neutralize.wav',
  glyph: 'assets/audio/sfx_glyph.wav',
  sabotage_warn: 'assets/audio/sfx_sabotage_warn.wav',
  sabotage_hit: 'assets/audio/sfx_sabotage_hit.wav',
  unlock: 'assets/audio/sfx_unlock.wav',
  ui_tap: 'assets/audio/sfx_ui_tap.wav',
};

export class SoundManager {
  private ctx: AudioContext | null = null;
  private buffers = new Map<SfxName, AudioBuffer>();
  private bgmEl: HTMLAudioElement | null = null;
  private unlocked = false;
  private muted = false;
  private loadingStarted = false;

  constructor(initialMuted = false) {
    this.muted = initialMuted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.bgmEl) {
      this.bgmEl.muted = muted;
      if (!muted && this.unlocked && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.loadingStarted && this.ctx) {
      this.loadingStarted = true;
      this.preloadSfx();
    }

    if (!this.bgmEl) {
      const audio = new Audio('assets/audio/bgm_cartography.mp3');
      audio.loop = true;
      audio.volume = 0.24;
      audio.muted = this.muted;
      this.bgmEl = audio;
    }

    this.unlocked = true;
    if (!this.muted && this.bgmEl.paused) {
      this.bgmEl.play().catch(() => {});
    }
  }

  private preloadSfx(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    (Object.keys(SFX_URLS) as SfxName[]).forEach((name) => {
      fetch(SFX_URLS[name])
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf ? ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) this.buffers.set(name, decoded);
        })
        .catch(() => {
          // Graceful fallback if offline or headless
        });
    });
  }

  public play(name: SfxName, volume = 0.75, pitchJitter = 0.04): void {
    if (this.muted || !this.unlocked || !this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const buffer = this.buffers.get(name);
    if (!buffer) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    if (pitchJitter > 0) {
      src.playbackRate.value = 1 + (Math.random() * 2 - 1) * pitchJitter;
    }
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(0);
  }
}
