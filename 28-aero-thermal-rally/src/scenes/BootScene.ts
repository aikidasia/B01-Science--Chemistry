import Phaser from 'phaser';
import { hydrateProgress } from '../platform';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const barW = Math.min(340, width * 0.6);
    const barX = width * 0.5 - barW * 0.5;
    const barY = height * 0.52;

    const bg = this.add.graphics();
    bg.fillStyle(0x1f2d3d, 1).fillRect(0, 0, width, height);

    const title = this.add
      .text(width * 0.5, height * 0.42, 'AERO THERMAL RALLY', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#f8e3b5',
      })
      .setOrigin(0.5);

    const progressBox = this.add.graphics();
    progressBox.lineStyle(2, 0xd8a852, 0.9).strokeRoundedRect(barX, barY, barW, 16, 8);
    const progressFill = this.add.graphics();

    this.load.on('progress', (val: number) => {
      progressFill.clear();
      progressFill.fillStyle(0xf2b94b, 1).fillRoundedRect(barX + 2, barY + 2, (barW - 4) * val, 12, 6);
    });

    this.load.once('complete', () => {
      title.destroy();
      progressBox.destroy();
      progressFill.destroy();
      bg.destroy();
    });

    // Raster backgrounds & parallax layers
    this.load.image('sky_backdrop', 'assets/backgrounds/sky_backdrop.png');
    this.load.image('far_mountains', 'assets/backgrounds/far_mountains.png');
    this.load.image('mid_clouds', 'assets/backgrounds/mid_clouds.png');

    // Foreground sprites
    this.load.image('balloon', 'assets/sprites/balloon.png');
    this.load.image('mountain_peak', 'assets/sprites/mountain_peak.png');
    this.load.image('ice_arch', 'assets/sprites/ice_arch.png');
    this.load.image('fuel_canister', 'assets/sprites/fuel_canister.png');
    this.load.image('valve_upgrade', 'assets/sprites/valve_upgrade.png');
    this.load.image('checkpoint_banner', 'assets/sprites/checkpoint_banner.png');

    // Audio
    this.load.audio('bgm_rally', 'assets/audio/bgm_rally.mp3');
    this.load.audio('sfx_burner', 'assets/audio/sfx_burner.wav');
    this.load.audio('sfx_vent', 'assets/audio/sfx_vent.wav');
    this.load.audio('sfx_warning', 'assets/audio/sfx_warning.wav');
    this.load.audio('sfx_wind', 'assets/audio/sfx_wind.wav');
    this.load.audio('sfx_checkpoint', 'assets/audio/sfx_checkpoint.wav');
    this.load.audio('sfx_fuel', 'assets/audio/sfx_fuel.wav');
    this.load.audio('sfx_upgrade', 'assets/audio/sfx_upgrade.wav');
    this.load.audio('sfx_crash', 'assets/audio/sfx_crash.wav');
    this.load.audio('sfx_victory', 'assets/audio/sfx_victory.wav');
  }

  public create(): void {
    this.createParticleTextures();
    // Kick off non-blocking storage hydration
    void hydrateProgress();

    // Ensure offline OFL fonts are ready before launching TitleScene
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    void Promise.race([fontsReady, new Promise((r) => setTimeout(r, 800))]).then(() => {
      this.scene.start('TitleScene');
    });
  }

  private createParticleTextures(): void {
    // Soft glowing radial dot for burner flames & lantern glow
    if (!this.textures.exists('glow_dot')) {
      const tex = this.textures.createCanvas('glow_dot', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255,255,230,1)');
        grad.addColorStop(0.4, 'rgba(255,190,80,0.85)');
        grad.addColorStop(1, 'rgba(255,120,20,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        tex.refresh();
      }
    }

    // Crisp snowflake / frost speck for cold storm fronts
    if (!this.textures.exists('snow_dot')) {
      const tex = this.textures.createCanvas('snow_dot', 16, 16);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 7);
        grad.addColorStop(0, 'rgba(240,252,255,1)');
        grad.addColorStop(0.6, 'rgba(170,228,255,0.7)');
        grad.addColorStop(1, 'rgba(140,210,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 16, 16);
        tex.refresh();
      }
    }

    // Soft steam puff for pressure venting
    if (!this.textures.exists('steam_puff')) {
      const tex = this.textures.createCanvas('steam_puff', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255,255,255,0.9)');
        grad.addColorStop(0.65, 'rgba(210,235,248,0.45)');
        grad.addColorStop(1, 'rgba(210,235,248,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }
  }
}
