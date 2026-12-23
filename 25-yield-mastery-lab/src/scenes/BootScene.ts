import Phaser from 'phaser';
import { loadSaveData } from '../platform';
import type { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    this.load.image('lab_console_bg', 'assets/backgrounds/lab_console_bg.png');
    this.load.image('reactor_column', 'assets/sprites/reactor_column.png');
    this.load.image('dial_bezel', 'assets/sprites/dial_bezel.png');
    this.load.image('cooling_coil_btn', 'assets/sprites/cooling_coil_btn.png');
    this.load.image('valve_wheel', 'assets/sprites/valve_wheel.png');

    this.load.audio('lab_bgm', 'assets/audio/lab_bgm.mp3');
    this.load.audio('sfx_beep_warn', 'assets/audio/sfx_beep_warn.wav');
    this.load.audio('sfx_purity_click', 'assets/audio/sfx_purity_click.wav');
    this.load.audio('sfx_cooling_hiss', 'assets/audio/sfx_cooling_hiss.wav');
    this.load.audio('sfx_grant_chime', 'assets/audio/sfx_grant_chime.wav');
    this.load.audio('sfx_spill', 'assets/audio/sfx_spill.wav');
    this.load.audio('sfx_dial_tick', 'assets/audio/sfx_dial_tick.wav');
    this.load.audio('sfx_boilover', 'assets/audio/sfx_boilover.wav');
    this.load.audio('sfx_valve_open', 'assets/audio/sfx_valve_open.wav');
  }

  public create(): void {
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    void Promise.all([fontsReady, loadSaveData()]).then(([, saveData]: [unknown, SaveData]) => {
      this.scene.start('LabScene', { saveData });
    });
  }
}
