import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.load.image('plasma_vessel', 'assets/backgrounds/plasma_vessel.png');
    this.load.image('bio_guardian', 'assets/sprites/bio_guardian.png');
    this.load.spritesheet('bio_guardian_swim', 'assets/sprites/bio_guardian_swim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('vessel_core', 'assets/sprites/vessel_core.png');
    this.load.image('ion_acid', 'assets/sprites/ion_acid.png');
    this.load.image('ion_base', 'assets/sprites/ion_base.png');
    this.load.image('buffer_hco3', 'assets/sprites/buffer_hco3.png');
    this.load.image('buffer_h2co3', 'assets/sprites/buffer_h2co3.png');
  }

  create(): void {
    // Enable REPEAT wrap mode on seamless plasma background for hardware-repeated TileSprite
    const bgTex = this.textures.get('plasma_vessel');
    if (bgTex && bgTex.source[0]?.glTexture) {
      bgTex.source[0].glTexture.wrapS = Phaser.Textures.WrapMode.REPEAT;
      bgTex.source[0].glTexture.wrapT = Phaser.Textures.WrapMode.REPEAT;
    }

    // Create smooth bio-guardian swimming loop using middle frames (2..19) for seamless undulation
    if (!this.anims.exists('guardian_swim')) {
      this.anims.create({
        key: 'guardian_swim',
        frames: this.anims.generateFrameNumbers('bio_guardian_swim', { start: 2, end: 19 }),
        frameRate: 10,
        repeat: -1,
      });
    }

    // Generate soft circular glow particle texture once
    if (!this.textures.exists('glow_dot')) {
      const c = this.textures.createCanvas('glow_dot', 64, 64);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.35, 'rgba(255,255,255,0.65)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        c.refresh();
      }
    }

    this.scene.start('GameScene');
  }
}
