import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    // Seamless tileable terrain textures
    this.load.image('tile_grass', 'assets/backgrounds/tile_grass.png');
    this.load.image('tile_water', 'assets/backgrounds/tile_water.png');
    this.load.image('tile_soil', 'assets/backgrounds/tile_soil.png');
    this.load.image('tile_wood', 'assets/backgrounds/tile_wood.png');

    // Static sprites
    this.load.image('biologist', 'assets/sprites/biologist.png');
    this.load.image('otter', 'assets/sprites/otter.png');
    this.load.image('frog', 'assets/sprites/frog.png');
    this.load.image('fish', 'assets/sprites/fish.png');
    this.load.image('dragonfly', 'assets/sprites/dragonfly.png');
    this.load.image('stepping_stone', 'assets/sprites/stepping_stone.png');
    this.load.image('sampling_beaker', 'assets/sprites/sampling_beaker.png');
    this.load.image('cattails_bush', 'assets/sprites/cattails_bush.png');
    this.load.image('aquarium_tank', 'assets/sprites/aquarium_tank.png');

    // Animated spritesheets (power-of-two dimensions preserved)
    this.load.spritesheet('biologist_walk', 'assets/sprites/biologist_walk_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('otter_swim', 'assets/sprites/otter_swim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  create(): void {
    // Create reusable particle texture once
    if (!this.textures.exists('soft_dot')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 14);
      g.generateTexture('soft_dot', 32, 32);
      g.destroy();
    }

    if (!this.anims.exists('bio_walk')) {
      this.anims.create({
        key: 'bio_walk',
        frames: this.anims.generateFrameNumbers('biologist_walk', { start: 2, end: 17 }),
        frameRate: 11,
        repeat: -1,
      });
    }

    if (!this.anims.exists('otter_swim_loop')) {
      this.anims.create({
        key: 'otter_swim_loop',
        frames: this.anims.generateFrameNumbers('otter_swim', { start: 4, end: 23 }),
        frameRate: 10,
        repeat: -1,
      });
    }

    this.scene.start('WorldScene');
  }
}
