import Phaser from 'phaser';
import { soundManager } from '../audio';
import { loadSaveState } from '../platform';
import { SaveState } from '../types';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const loadingText = this.add
      .text(width / 2, height / 2, 'TUNING CRYSTAL LATTICE...', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '22px',
        color: '#ffe28a',
      })
      .setOrigin(0.5);

    this.load.on('complete', () => {
      loadingText.destroy();
    });

    this.load.image('crystal_floor', 'assets/backgrounds/crystal_floor.png');
    this.load.image('crystal_pad', 'assets/sprites/crystal_pad.png');
    this.load.image('cation_gem', 'assets/sprites/cation_gem.png');
    this.load.image('anion_gem', 'assets/sprites/anion_gem.png');
    this.load.image('matchmaker', 'assets/sprites/matchmaker.png');

    this.load.spritesheet('matchmaker_idle', 'assets/sprites/matchmaker_idle_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.load.spritesheet('mineral_gems_1', 'assets/sprites/mineral_gems_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.load.spritesheet('mineral_gems_2', 'assets/sprites/mineral_gems_2_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    // Generate crisp circular glow particle texture once
    if (!this.textures.exists('spark_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 14);
      g.fillStyle(0xffffff, 0.45);
      g.fillCircle(16, 16, 16);
      g.generateTexture('spark_dot', 32, 32);
      g.destroy();
    }

    // Create smooth hovering animation for the crystalline matchmaker (frames 0..19)
    if (!this.anims.exists('matchmaker_hover')) {
      this.anims.create({
        key: 'matchmaker_hover',
        frames: this.anims.generateFrameNumbers('matchmaker_idle', { start: 0, end: 19 }),
        frameRate: 10,
        repeat: -1,
      });
    }

    // Hydrate save state + fonts without blocking boot for long
    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 400))])
        : Promise.resolve();

    Promise.all([loadSaveState(), fontsReady]).then(([save]) => {
      const saveState: SaveState = save;
      this.registry.set('saveState', saveState);
      soundManager.init(saveState.muted);
      this.scene.start('TitleScene');
    });
  }
}
