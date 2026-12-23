import Phaser from 'phaser';
import { audio } from '../audio';
import { hydrateSave } from '../platform';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    const { width, height } = this.scale;

    const barW = Math.min(340, width * 0.65);
    const barH = 12;
    const bx = width * 0.5 - barW * 0.5;
    const by = height * 0.54;

    const titleTxt = this.add
      .text(width * 0.5, height * 0.44, 'QUANTUM SPARK SYMPHONY', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffd966',
      })
      .setOrigin(0.5);

    const bgBar = this.add.graphics();
    bgBar.fillStyle(0x161d3a, 1);
    bgBar.fillRoundedRect(bx, by, barW, barH, 6);
    bgBar.lineStyle(1.5, 0x4b5c9e, 0.8);
    bgBar.strokeRoundedRect(bx, by, barW, barH, 6);

    const fillBar = this.add.graphics();

    this.load.on('progress', (val: number) => {
      fillBar.clear();
      fillBar.fillStyle(0xffc94d, 1);
      fillBar.fillRoundedRect(bx + 2, by + 2, Math.max(4, (barW - 4) * val), barH - 4, 4);
    });

    this.load.once('complete', () => {
      titleTxt.destroy();
      bgBar.destroy();
      fillBar.destroy();
    });

    // Visual raster assets
    this.load.image('midnight_harbor', 'assets/backgrounds/midnight_harbor.png');
    this.load.image('barge_deck', 'assets/sprites/barge_deck.png');
    this.load.image('mortar_tube', 'assets/sprites/mortar_tube.png');
    this.load.image('golden_trophy', 'assets/sprites/golden_trophy.png');
    this.load.spritesheet('pyro_sheet', 'assets/sprites/pyro_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Audio assets
    this.load.audio('festival_bgm', 'assets/audio/festival_bgm.mp3');
    this.load.audio('sfx_pack', 'assets/audio/sfx_pack.wav');
    this.load.audio('sfx_launch', 'assets/audio/sfx_launch.wav');
    this.load.audio('sfx_boom', 'assets/audio/sfx_boom.wav');
    this.load.audio('sfx_miss', 'assets/audio/sfx_miss.wav');
    this.load.audio('sfx_combo', 'assets/audio/sfx_combo.wav');
    this.load.audio('sfx_wind', 'assets/audio/sfx_wind.wav');
    this.load.audio('sfx_shield', 'assets/audio/sfx_shield.wav');
    this.load.audio('sfx_overload', 'assets/audio/sfx_overload.wav');
    this.load.audio('sfx_trophy', 'assets/audio/sfx_trophy.wav');
  }

  public create(): void {
    this.ensureParticleTextures();
    void hydrateSave().then(() => {
      audio.initFromSave();
    });
    this.scene.start('TitleScene');
  }

  private ensureParticleTextures(): void {
    if (!this.textures.exists('spark_glow')) {
      const tex = this.textures.createCanvas('spark_glow', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.28, 'rgba(255,255,255,0.85)');
        grad.addColorStop(0.6, 'rgba(255,255,255,0.28)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        tex.refresh();
      }
    }

    if (!this.textures.exists('spark_star')) {
      const tex = this.textures.createCanvas('spark_star', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        ctx.clearRect(0, 0, 32, 32);
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.4, 'rgba(255,255,255,0.75)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(16, 16, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(15, 4, 2, 24);
        ctx.fillRect(4, 15, 24, 2);
        tex.refresh();
      }
    }
  }
}
