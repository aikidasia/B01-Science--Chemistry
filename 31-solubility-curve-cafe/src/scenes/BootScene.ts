import Phaser from 'phaser';
import { cafeAudio } from '../audio';
import { loadSaveData } from '../platform';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.cameras.main.setBackgroundColor('#1e140e');

    const title = this.add
      .text(w / 2, h / 2 - 36, 'Solubility Curve Café', {
        fontFamily: 'SpectralTitle, Georgia, serif',
        fontSize: '34px',
        color: '#f9e3b4',
      })
      .setOrigin(0.5);

    const barBg = this.add
      .rectangle(w / 2, h / 2 + 16, 280, 14, 0x3b2618)
      .setStrokeStyle(2, 0xc89b54);
    const barFill = this.add
      .rectangle(w / 2 - 136, h / 2 + 16, 4, 8, 0xffb84d)
      .setOrigin(0, 0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, 272 * val);
    });

    this.load.on('complete', () => {
      title.destroy();
      barBg.destroy();
      barFill.destroy();
    });

    // Visual assets
    this.load.image('cafe_bg', 'assets/backgrounds/cafe_bg.png');
    this.load.image('barista', 'assets/sprites/barista.png');
    this.load.image('beaker', 'assets/sprites/beaker.png');
    this.load.image('spill', 'assets/sprites/spill.png');

    this.load.spritesheet('customers', 'assets/sprites/customers_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('jars', 'assets/sprites/jars_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });

    // Audio assets
    this.load.audio('cafe_bgm', 'assets/audio/cafe_bgm.mp3');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
    this.load.audio('sfx_scoop', 'assets/audio/sfx_scoop.wav');
    this.load.audio('sfx_equilibrium', 'assets/audio/sfx_equilibrium.wav');
    this.load.audio('sfx_stir', 'assets/audio/sfx_stir.wav');
    this.load.audio('sfx_bubble', 'assets/audio/sfx_bubble.wav');
    this.load.audio('sfx_serve_good', 'assets/audio/sfx_serve_good.wav');
    this.load.audio('sfx_crash', 'assets/audio/sfx_crash.wav');
    this.load.audio('sfx_spill', 'assets/audio/sfx_spill.wav');
    this.load.audio('sfx_scrub', 'assets/audio/sfx_scrub.wav');
    this.load.audio('sfx_rinse', 'assets/audio/sfx_rinse.wav');
  }

  async create(): Promise<void> {
    // Wait briefly for offline @font-face fonts so Phaser canvas text renders with custom typography
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    }

    const save = await loadSaveData();
    this.registry.set('save', save);
    cafeAudio.setMuted(this, save.muted);

    this.scene.start('TitleScene');
  }
}
