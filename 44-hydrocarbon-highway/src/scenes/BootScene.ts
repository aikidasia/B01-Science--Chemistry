import Phaser from 'phaser';
import { loadProgress } from '../platform';
import { labAudio } from '../audio';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.load.image('lab_workbench', 'assets/backgrounds/lab_workbench.png');
    this.load.image('carbon_c12', 'assets/sprites/carbon_c12.png');
    this.load.image('carbon_c13', 'assets/sprites/carbon_c13.png');
    this.load.image('hydrogen_cap', 'assets/sprites/hydrogen_cap.png');
    this.load.image('precision_clamp', 'assets/sprites/precision_clamp.png');
  }

  create(): void {
    // Ensure clean particle textures exist once globally
    if (!this.textures.exists('spark_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x34d399, 1);
      g.fillCircle(8, 8, 7);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 3);
      g.generateTexture('spark_dot', 16, 16);
      g.destroy();
    }
    if (!this.textures.exists('puff_cloud')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(16, 16, 14);
      g.generateTexture('puff_cloud', 32, 32);
      g.destroy();
    }

    // Hydrate saved progress asynchronously without blocking boot
    loadProgress().then((saved) => {
      this.registry.set('savedProgress', saved);
      labAudio.setMuted(saved.muted);
    });

    this.scene.start('TitleScene');
  }
}
