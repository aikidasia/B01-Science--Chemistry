import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const loadingText = this.add
      .text(width / 2, height / 2, 'PREPARING APOTHECARY...', {
        fontFamily: 'Silkscreen, monospace',
        fontSize: '18px',
        color: '#f5deb3',
      })
      .setOrigin(0.5);

    this.load.on('complete', () => {
      loadingText.destroy();
    });

    // Background & Sprites
    this.load.image('workshop_bg', 'assets/backgrounds/workshop_bg.png');
    this.load.spritesheet('apprentice', 'assets/sprites/apprentice_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('tool_magnet', 'assets/sprites/tool_magnet.png');
    this.load.image('tool_sieve', 'assets/sprites/tool_sieve.png');
    this.load.image('tool_filter', 'assets/sprites/tool_filter.png');
    this.load.image('tool_burner', 'assets/sprites/tool_burner.png');
    this.load.image('jar_base', 'assets/sprites/jar_base.png');
    this.load.image('crystal_reward', 'assets/sprites/crystal_reward.png');
    this.load.image('wax_seal', 'assets/sprites/wax_seal.png');
    this.load.image('royal_bell', 'assets/sprites/royal_bell.png');

    // Audio
    this.load.audio('workshop_bgm', 'assets/audio/workshop_bgm.mp3');
    const sfxList = [
      'clink',
      'magnet',
      'sieve',
      'filter',
      'burner',
      'draft',
      'relight',
      'backfire',
      'crystal',
      'bell',
      'wax_seal',
      'click',
    ];
    for (const sfx of sfxList) {
      this.load.audio(sfx, `assets/audio/${sfx}.wav`);
    }
  }

  public create(): void {
    this.ensureParticleTextures();
    this.scene.start('WorkshopScene');
  }

  private ensureParticleTextures(): void {
    if (!this.textures.exists('px_spark')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillRect(2, 0, 4, 8);
      g.fillRect(0, 2, 8, 4);
      g.generateTexture('px_spark', 8, 8);
      g.destroy();
    }
    if (!this.textures.exists('px_smoke')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(10, 10, 9);
      g.generateTexture('px_smoke', 20, 20);
      g.destroy();
    }
    if (!this.textures.exists('px_wind')) {
      const g = this.add.graphics();
      g.fillStyle(0xdff9ff, 1);
      g.fillRoundedRect(0, 1, 28, 4, 2);
      g.generateTexture('px_wind', 28, 6);
      g.destroy();
    }
  }
}
