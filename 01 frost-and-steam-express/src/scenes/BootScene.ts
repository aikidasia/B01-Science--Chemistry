import Phaser from 'phaser';
import { hydrateSave } from '../platform';
import { audioManager } from '../systems/AudioManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#2b1a12');

    const barW = Math.min(360, width * 0.6);
    const barH = 22;
    const cx = width / 2;
    const cy = height / 2;

    const frame = this.add.graphics();
    frame.fillStyle(0x4a2e1f, 1);
    frame.fillRoundedRect(cx - barW / 2 - 4, cy - barH / 2 - 4, barW + 8, barH + 8, 12);
    frame.lineStyle(3, 0xd49a5a, 1);
    frame.strokeRoundedRect(cx - barW / 2 - 4, cy - barH / 2 - 4, barW + 8, barH + 8, 12);

    const fill = this.add.graphics();
    const label = this.add
      .text(cx, cy - 34, 'Warming up the boilers...', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#ffecd1',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      fill.clear();
      fill.fillStyle(0xff9f43, 1);
      fill.fillRoundedRect(cx - barW / 2, cy - barH / 2, Math.max(12, barW * val), barH, 8);
    });

    this.load.on('complete', () => {
      label.setText('Ready!');
    });

    // Backgrounds
    this.load.image('factory_bg', 'assets/backgrounds/factory_bg.png');

    // Sprites & Sheets
    this.load.spritesheet('engineer_sheet', 'assets/sprites/engineer_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('ingredient_states', 'assets/sprites/ingredient_states_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('heat_lamp', 'assets/sprites/heat_lamp.png');
    this.load.image('cryo_fan', 'assets/sprites/cryo_fan.png');
    this.load.image('turbo_fan', 'assets/sprites/turbo_fan.png');
    this.load.image('pipe_gas', 'assets/sprites/pipe_gas.png');
    this.load.image('pipe_liquid', 'assets/sprites/pipe_liquid.png');
    this.load.image('pipe_solid', 'assets/sprites/pipe_solid.png');

    // Audio
    this.load.audio('factory_bgm', 'assets/audio/factory_bgm.mp3');
    this.load.audio('sfx_place', 'assets/audio/sfx_place.wav');
    this.load.audio('sfx_remove', 'assets/audio/sfx_remove.wav');
    this.load.audio('sfx_freeze', 'assets/audio/sfx_freeze.wav');
    this.load.audio('sfx_melt', 'assets/audio/sfx_melt.wav');
    this.load.audio('sfx_boil', 'assets/audio/sfx_boil.wav');
    this.load.audio('sfx_puff', 'assets/audio/sfx_puff.wav');
    this.load.audio('sfx_order', 'assets/audio/sfx_order.wav');
    this.load.audio('sfx_jam', 'assets/audio/sfx_jam.wav');
    this.load.audio('sfx_spurt', 'assets/audio/sfx_spurt.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
  }

  public async create(): Promise<void> {
    try {
      await Promise.race([
        Promise.all([document.fonts?.ready ?? Promise.resolve(), hydrateSave()]),
        new Promise<void>((resolve) => setTimeout(resolve, 900)),
      ]);
    } catch {
      // Continue cleanly even if font/storage promise rejects
    }
    audioManager.initFromSave();
    this.scene.start('TitleScene');
  }
}
