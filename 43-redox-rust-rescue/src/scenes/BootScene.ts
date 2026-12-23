import Phaser from 'phaser';
import { loadRecords } from '../platform';
import { audioManager } from '../audio';

export const ENGINEER_ANIMS = [
  'engineer_idle',
  'engineer_run',
  'engineer_climb',
  'engineer_action',
  'engineer_hurt',
] as const;

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#0b141c');

    const title = this.add
      .text(width / 2, height / 2 - 42, 'REDOX RUST RESCUE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '28px',
        color: '#e6f4ff',
      })
      .setOrigin(0.5);

    const barBg = this.add
      .rectangle(width / 2, height / 2 + 8, 280, 14, 0x162836)
      .setStrokeStyle(2, 0x38bdf8, 0.7);
    const barFill = this.add
      .rectangle(width / 2 - 136, height / 2 + 8, 4, 8, 0x38bdf8)
      .setOrigin(0, 0.5);

    const statusText = this.add
      .text(width / 2, height / 2 + 34, 'CALIBRATING ELECTROCHEMICAL SENSORS...', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#7dd3fc',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, Math.round(272 * val));
    });

    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      // Non-fatal if an optional animation pack is not present yet
      console.warn('Asset load warning:', file?.key, file?.url);
    });

    // Backgrounds
    this.load.image('sky_storm', 'assets/backgrounds/sky_storm.png');
    this.load.image('ocean_waves', 'assets/backgrounds/ocean_waves.png');

    // Sprites & equipment
    this.load.image('pier_column', 'assets/sprites/pier_column.png');
    this.load.image('girder_span', 'assets/sprites/girder_span.png');
    this.load.image('barge', 'assets/sprites/barge.png');
    this.load.image('engineer_fallback', 'assets/engineer_idle.png');
    this.load.spritesheet('anodes_sheet', 'assets/sprites/anodes_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });

    // Engineer video-generated animation packs
    for (const anim of ENGINEER_ANIMS) {
      this.load.pack(`${anim}_pack`, `assets/${anim}/pack.json`);
    }

    // Audio
    this.load.audio('bgm_storm', 'assets/audio/bgm_storm.mp3');
    this.load.audio('sfx_scan', 'assets/audio/sfx_scan.wav');
    this.load.audio('sfx_bolt', 'assets/audio/sfx_bolt.wav');
    this.load.audio('sfx_cascade', 'assets/audio/sfx_cascade.wav');
    this.load.audio('sfx_sealant', 'assets/audio/sfx_sealant.wav');
    this.load.audio('sfx_sonar', 'assets/audio/sfx_sonar.wav');
    this.load.audio('sfx_barge_crash', 'assets/audio/sfx_barge_crash.wav');
    this.load.audio('sfx_alarm', 'assets/audio/sfx_alarm.wav');
    this.load.audio('sfx_upgrade', 'assets/audio/sfx_upgrade.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');

    this.events.once('shutdown', () => {
      title.destroy();
      barBg.destroy();
      barFill.destroy();
      statusText.destroy();
    });
  }

  create(): void {
    // Hydrate saved records asynchronously so TitleScene boots immediately
    loadRecords().then((records) => {
      this.registry.set('records', records);
      audioManager.setMuted(records.muted, this);
    });

    this.scene.start('TitleScene');
  }
}
