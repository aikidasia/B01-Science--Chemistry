import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;

    const barW = Math.min(360, width * 0.65);
    const barH = 14;
    const cx = width * 0.5;
    const cy = height * 0.5;

    const bg = this.add.rectangle(cx, cy, barW + 8, barH + 8, 0x0b252d).setStrokeStyle(2, 0xc89a4b);
    const fill = this.add.rectangle(cx - barW / 2, cy, 2, barH, 0x3bf0ff).setOrigin(0, 0.5);
    const label = this.add
      .text(cx, cy - 28, 'CALIBRATING SPECTROMETER...', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        color: '#d8f6ff',
      })
      .setOrigin(0.5);

    this.load.on('progress', (p: number) => {
      fill.width = Math.max(2, barW * p);
    });

    this.load.on('complete', () => {
      bg.destroy();
      fill.destroy();
      label.destroy();
    });

    // Visual assets
    this.load.image('vault_lab_bg', 'assets/backgrounds/vault_lab_bg.png');
    this.load.image('vault_door', 'assets/sprites/vault_door.png');
    this.load.image('radiochemist', 'assets/sprites/radiochemist.png');
    this.load.image('scale_base', 'assets/sprites/scale_base.png');
    this.load.image('vial_cyan', 'assets/sprites/vial_cyan.png');
    this.load.image('vial_amber', 'assets/sprites/vial_amber.png');
    this.load.image('vial_magenta', 'assets/sprites/vial_magenta.png');

    // Audio assets
    this.load.audio('vault_bgm', 'assets/audio/vault_bgm.mp3');
    this.load.audio('dial_tick', 'assets/audio/dial_tick.wav');
    this.load.audio('bubble_pop', 'assets/audio/bubble_pop.wav');
    this.load.audio('steam_vent', 'assets/audio/steam_vent.wav');
    this.load.audio('vault_unlock', 'assets/audio/vault_unlock.wav');
    this.load.audio('ui_click', 'assets/audio/ui_click.wav');
  }

  public create(): void {
    const launch = () => {
      this.scene.start('VaultScene');
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]).then(launch);
    } else {
      launch();
    }
  }
}
