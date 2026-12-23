import Phaser from 'phaser';
import { audioManager } from '../audio';
import { getCachedSave, hydrateSave } from '../platform';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    this.load.image('lab_chamber', 'assets/backgrounds/lab_chamber.png');
    this.load.image('proton', 'assets/sprites/proton.png');
    this.load.image('neutron', 'assets/sprites/neutron.png');
    this.load.image('electron', 'assets/sprites/electron.png');
    this.load.image('tongs', 'assets/sprites/tongs.png');
    this.load.image('technician_holo', 'assets/sprites/technician_holo.png');
    this.load.image('star_confetti', 'assets/sprites/star_confetti.png');
  }

  public create(): void {
    // Hydrate saved state asynchronously without blocking boot
    audioManager.init(getCachedSave().muted);
    hydrateSave().then((save) => {
      audioManager.setMuted(save.muted);
    });

    this.scene.start('TitleScene');
  }
}
