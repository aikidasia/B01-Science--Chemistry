import Phaser from 'phaser';
import { audioManager } from '../audio';
import { loadSaveData } from '../platform';
import { applyLoadedSave, appState } from '../state';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const barW = Math.min(360, width * 0.6);
    const barH = 14;
    const bx = (width - barW) / 2;
    const by = height / 2 + 20;

    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x0b1320);
    bg.setDepth(0);

    const titleText = this.add
      .text(width / 2, height / 2 - 22, 'MOLE BRIDGE BUILDER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#38bdf8',
      })
      .setOrigin(0.5);

    const frame = this.add.graphics();
    frame.lineStyle(2, 0x38bdf8, 0.7);
    frame.strokeRoundedRect(bx, by, barW, barH, 6);

    const fill = this.add.graphics();
    this.load.on('progress', (val: number) => {
      fill.clear();
      fill.fillStyle(0x22d3ee, 1);
      fill.fillRoundedRect(bx + 2, by + 2, Math.max(4, (barW - 4) * val), barH - 4, 4);
    });

    // Visual assets
    this.load.image('lab_bg', 'assets/backgrounds/lab_bg.png');
    this.load.image('supply_depot', 'assets/sprites/supply_depot.png');
    this.load.image('bridge_tile', 'assets/sprites/bridge_tile_frame.png');
    this.load.image('robot_railcar', 'assets/sprites/robot_railcar.png');
    this.load.spritesheet('reactor_states', 'assets/sprites/reactor_states_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('robot_railcar_ride', 'assets/sprites/robot_railcar_ride_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Audio assets
    this.load.audio('bgm_lab', 'assets/audio/bgm_lab.mp3');
    this.load.audio('sfx_snap', 'assets/audio/sfx_snap.wav');
    this.load.audio('sfx_flip', 'assets/audio/sfx_flip.wav');
    this.load.audio('sfx_cancel', 'assets/audio/sfx_cancel.wav');
    this.load.audio('sfx_derail', 'assets/audio/sfx_derail.wav');
    this.load.audio('sfx_reactor', 'assets/audio/sfx_reactor.wav');
    this.load.audio('sfx_launch', 'assets/audio/sfx_launch.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');

    this.load.once('complete', () => {
      titleText.setText('CALIBRATING REACTOR...');
    });
  }

  public create(): void {
    this.createParticleTextures();

    if (!this.anims.exists('robot_ride')) {
      this.anims.create({
        key: 'robot_ride',
        frames: this.anims.generateFrameNumbers('robot_railcar_ride', { start: 2, end: 17 }),
        frameRate: 12,
        repeat: -1,
      });
    }

    const waitFonts = document.fonts ? document.fonts.ready : Promise.resolve();
    void Promise.all([loadSaveData(), waitFonts]).then(([save]) => {
      applyLoadedSave(save);
      audioManager.bind(this.sound, appState.save.muted);
      this.scene.start('TitleScene');
    });
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('particle_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 7);
      g.generateTexture('particle_dot', 16, 16);
      g.destroy();
    }
    if (!this.textures.exists('particle_spark')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(0, 5, 18, 6, 3);
      g.generateTexture('particle_spark', 18, 16);
      g.destroy();
    }
  }
}
