import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#140c07');

    const loadingText = this.add
      .text(width / 2, height / 2, 'Preparing Laboratory Bench...', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '24px',
        color: '#f2d388',
      })
      .setOrigin(0.5);

    this.load.image('lab_tabletop', 'assets/backgrounds/lab_tabletop.png');
    this.load.image('proctor_portrait', 'assets/sprites/proctor_portrait.png');
    this.load.image('beaker_solution', 'assets/sprites/beaker_solution.png');
    this.load.image('metal_strip', 'assets/sprites/metal_strip.png');
    this.load.image('bunsen_burner', 'assets/sprites/bunsen_burner.png');
    this.load.image('acid_spill', 'assets/sprites/acid_spill.png');
    this.load.image('corrosion_guard', 'assets/sprites/corrosion_guard.png');
    this.load.image('metal_ingot', 'assets/sprites/metal_ingot.png');

    this.load.spritesheet('bunsen_burner_anim', 'assets/sprites/bunsen_burner_anim_2x2.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('beaker_precip_anim', 'assets/sprites/beaker_precip_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.load.on('complete', () => {
      loadingText.destroy();
    });
  }

  public create(): void {
    // Generate crisp reusable particle textures once
    if (!this.textures.exists('fx_spark')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 5);
      g.fillStyle(0xffffff, 0.85);
      g.fillTriangle(16, 0, 19, 13, 13, 13);
      g.fillTriangle(16, 32, 19, 19, 13, 19);
      g.fillTriangle(0, 16, 13, 13, 13, 19);
      g.fillTriangle(32, 16, 19, 13, 19, 19);
      g.generateTexture('fx_spark', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('fx_bubble')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.lineStyle(2, 0xffffff, 0.9);
      g.fillStyle(0xffffff, 0.25);
      g.fillCircle(12, 12, 9);
      g.strokeCircle(12, 12, 9);
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(9, 8, 2.5);
      g.generateTexture('fx_bubble', 24, 24);
      g.destroy();
    }

    if (!this.textures.exists('fx_smoke')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x9ca3af, 0.55);
      g.fillCircle(16, 16, 14);
      g.generateTexture('fx_smoke', 32, 32);
      g.destroy();
    }

    // Register spritesheet animations safely (persist across restarts)
    if (!this.anims.exists('burner_flicker')) {
      this.anims.create({
        key: 'burner_flicker',
        frames: this.anims.generateFrameNumbers('bunsen_burner_anim', { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1,
      });
    }

    if (!this.anims.exists('beaker_precipitate')) {
      this.anims.create({
        key: 'beaker_precipitate',
        frames: this.anims.generateFrameNumbers('beaker_precip_anim', { start: 0, end: 22 }),
        frameRate: 14,
        repeat: 0,
      });
    }

    const launch = () => {
      if (this.scene.isActive('BootScene')) {
        this.scene.start('DuelScene');
      }
    };

    if (document.fonts && document.fonts.ready) {
      void Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 450)),
      ]).then(launch);
    } else {
      launch();
    }
  }
}
