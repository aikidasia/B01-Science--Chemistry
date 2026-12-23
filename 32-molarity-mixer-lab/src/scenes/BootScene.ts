import Phaser from 'phaser';
import { hydrateSaveData } from '../platform';
import { labAudio } from '../audio';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#e6f4f5');

    const title = this.add
      .text(width / 2, height / 2 - 42, 'MOLARITY MIXER LAB', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#0f4c5c',
      })
      .setOrigin(0.5);

    const status = this.add
      .text(width / 2, height / 2 + 34, 'Calibrating clean-room glassware...', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#3b6e7c',
      })
      .setOrigin(0.5);

    const barW = Math.min(340, width - 64);
    const barH = 14;
    const barBg = this.add.graphics();
    barBg.fillStyle(0xcbe5e8, 1);
    barBg.fillRoundedRect(width / 2 - barW / 2, height / 2 - barH / 2, barW, barH, 7);

    const barFill = this.add.graphics();

    this.load.on('progress', (val: number) => {
      barFill.clear();
      barFill.fillStyle(0x0f766e, 1);
      barFill.fillRoundedRect(
        width / 2 - barW / 2,
        height / 2 - barH / 2,
        Math.max(10, barW * val),
        barH,
        7
      );
    });

    this.load.on('complete', () => {
      title.destroy();
      status.destroy();
      barBg.destroy();
      barFill.destroy();
    });

    // Background & Lab Equipment Sprites
    this.load.image('lab_bench', 'assets/backgrounds/lab_bench.png');
    this.load.image('bottle_cobalt', 'assets/sprites/bottle_cobalt.png');
    this.load.image('bottle_emerald', 'assets/sprites/bottle_emerald.png');
    this.load.image('bottle_magenta', 'assets/sprites/bottle_magenta.png');
    this.load.image('water_dispenser', 'assets/sprites/water_dispenser.png');
    this.load.image('volumetric_flask', 'assets/sprites/volumetric_flask.png');
    this.load.image('pipette', 'assets/sprites/pipette.png');
    this.load.image('spectrophotometer', 'assets/sprites/spectrophotometer.png');
    this.load.image('vent_valve', 'assets/sprites/vent_valve.png');
    this.load.image('generator_switch', 'assets/sprites/generator_switch.png');

    // Audio: BGM & Clinical SFX
    this.load.audio('lab_bgm', 'assets/audio/lab_bgm.mp3');
    this.load.audio('pipette_click', 'assets/audio/pipette_click.wav');
    this.load.audio('pipette_draw', 'assets/audio/pipette_draw.wav');
    this.load.audio('pipette_dispense', 'assets/audio/pipette_dispense.wav');
    this.load.audio('water_pour', 'assets/audio/water_pour.wav');
    this.load.audio('fizz_bubble', 'assets/audio/fizz_bubble.wav');
    this.load.audio('valve_hiss', 'assets/audio/valve_hiss.wav');
    this.load.audio('spectro_chime', 'assets/audio/spectro_chime.wav');
    this.load.audio('batch_fail', 'assets/audio/batch_fail.wav');
    this.load.audio('power_surge', 'assets/audio/power_surge.wav');
    this.load.audio('generator_clunk', 'assets/audio/generator_clunk.wav');
    this.load.audio('ui_click', 'assets/audio/ui_click.wav');
  }

  public create(): void {
    labAudio.bind(this);
    // Hydrate save data non-blocking so TitleScene boots immediately
    void hydrateSaveData().then(() => {
      labAudio.bind(this);
    });
    this.scene.start('TitleScene');
  }
}
