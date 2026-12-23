import Phaser from 'phaser';
import { loadSaveData } from '../platform';
import { audio } from '../audio';

export class BootScene extends Phaser.Scene {
  private fontsReady = false;
  private saveReady = false;
  private assetsReady = false;
  private launched = false;

  constructor() {
    super('BootScene');
  }

  public init(): void {
    this.fontsReady = false;
    this.saveReady = false;
    this.assetsReady = false;
    this.launched = false;
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#f5ebd6');

    const barW = Math.min(320, width * 0.6);
    const barH = 18;
    const bx = width / 2 - barW / 2;
    const by = height / 2 + 12;

    const label = this.add
      .text(width / 2, height / 2 - 22, 'Preparing Lab Glassware...', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '26px',
        color: '#4b3626',
      })
      .setOrigin(0.5);

    const frame = this.add.graphics();
    frame.lineStyle(3, 0x6b4c35, 1);
    frame.fillStyle(0xfff9ec, 1);
    frame.fillRoundedRect(bx, by, barW, barH, 9);
    frame.strokeRoundedRect(bx, by, barW, barH, 9);

    const fill = this.add.graphics();
    this.load.on('progress', (val: number) => {
      fill.clear();
      fill.fillStyle(0x2ba8d9, 1);
      fill.fillRoundedRect(bx + 3, by + 3, Math.max(8, (barW - 6) * val), barH - 6, 6);
    });

    this.load.on('complete', () => {
      label.setText('Ready!');
    });

    // Background
    this.load.image('lab_bg', 'assets/backgrounds/lab_bg.png');

    // Sprites
    this.load.image('courier_water', 'assets/sprites/courier_water.png');
    this.load.image('courier_alkane', 'assets/sprites/courier_alkane.png');
    this.load.image('courier_ketone', 'assets/sprites/courier_ketone.png');
    this.load.image('courier_frozen', 'assets/sprites/courier_frozen.png');
    this.load.spritesheet('courier_hop', 'assets/sprites/courier_hop_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.load.image('goal_flask', 'assets/sprites/goal_flask.png');
    this.load.image('enzyme_flask', 'assets/sprites/enzyme_flask.png');
    this.load.image('solvent_capsule', 'assets/sprites/solvent_capsule.png');
    this.load.image('bunsen_vent', 'assets/sprites/bunsen_vent.png');
    this.load.image('cryo_nozzle', 'assets/sprites/cryo_nozzle.png');

    this.load.image('tile_bench', 'assets/sprites/tile_bench.png');
    this.load.image('tile_glass_wall', 'assets/sprites/tile_glass_wall.png');
    this.load.image('tile_wax_slide', 'assets/sprites/tile_wax_slide.png');
    this.load.image('tile_polar_panel', 'assets/sprites/tile_polar_panel.png');

    // Audio
    this.load.audio('lab_bgm', 'assets/audio/lab_bgm.mp3');
    this.load.audio('sfx_jump', 'assets/audio/sfx_jump.wav');
    this.load.audio('sfx_cling', 'assets/audio/sfx_cling.wav');
    this.load.audio('sfx_swap_alkane', 'assets/audio/sfx_swap_alkane.wav');
    this.load.audio('sfx_swap_ketone', 'assets/audio/sfx_swap_ketone.wav');
    this.load.audio('sfx_swap_water', 'assets/audio/sfx_swap_water.wav');
    this.load.audio('sfx_perfect_chime', 'assets/audio/sfx_perfect_chime.wav');
    this.load.audio('sfx_sizzle', 'assets/audio/sfx_sizzle.wav');
    this.load.audio('sfx_freeze', 'assets/audio/sfx_freeze.wav');
    this.load.audio('sfx_melt', 'assets/audio/sfx_melt.wav');
    this.load.audio('sfx_capsule', 'assets/audio/sfx_capsule.wav');
    this.load.audio('sfx_enzyme', 'assets/audio/sfx_enzyme.wav');
    this.load.audio('sfx_warning', 'assets/audio/sfx_warning.wav');
    this.load.audio('sfx_win', 'assets/audio/sfx_win.wav');
    this.load.audio('sfx_evaporate', 'assets/audio/sfx_evaporate.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');

    // Async fonts & save hydration
    const fontPromise = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.race([fontPromise, new Promise((r) => setTimeout(r, 900))]).then(() => {
      this.fontsReady = true;
      this.tryLaunch();
    });

    loadSaveData().then(() => {
      audio.initFromSave();
      this.saveReady = true;
      this.tryLaunch();
    });
  }

  public create(): void {
    // Create shared procedural particle texture if not already present
    if (!this.textures.exists('soft_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 14);
      g.generateTexture('soft_dot', 32, 32);
      g.destroy();
    }

    if (!this.anims.exists('courier_water_hop')) {
      this.anims.create({
        key: 'courier_water_hop',
        frames: this.anims.generateFrameNumbers('courier_hop', { start: 2, end: 13 }),
        frameRate: 12,
        repeat: -1,
      });
    }

    this.assetsReady = true;
    this.tryLaunch();
  }

  private tryLaunch(): void {
    if (this.launched || !this.assetsReady || !this.fontsReady || !this.saveReady) return;
    this.launched = true;
    this.scene.start('TitleScene');
  }
}
