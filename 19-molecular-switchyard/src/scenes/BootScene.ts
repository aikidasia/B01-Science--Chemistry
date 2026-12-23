import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    const barBg = this.add.rectangle(width / 2, height / 2, 260, 14, 0x1e293b).setOrigin(0.5);
    const barFill = this.add
      .rectangle(width / 2 - 126, height / 2, 4, 8, 0x38bdf8)
      .setOrigin(0, 0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, 252 * val);
    });

    this.load.once('complete', () => {
      barBg.destroy();
      barFill.destroy();
    });

    // Background & Sprites
    this.load.image('refinery_yard', 'assets/backgrounds/refinery_yard.png');
    this.load.image('bay_synthesis', 'assets/sprites/bay_synthesis.png');
    this.load.image('bay_decomposition', 'assets/sprites/bay_decomposition.png');
    this.load.image('bay_single', 'assets/sprites/bay_single.png');
    this.load.image('bay_double', 'assets/sprites/bay_double.png');
    this.load.image('bay_combustion', 'assets/sprites/bay_combustion.png');
    this.load.image('railcar_base', 'assets/sprites/railcar_base.png');
    this.load.image('railcar_hazard', 'assets/sprites/railcar_hazard.png');
    this.load.image('control_tower', 'assets/sprites/control_tower.png');
    this.load.image('supervisor_portrait', 'assets/sprites/supervisor_portrait.png');

    // Audio
    this.load.audio('bgm_refinery', 'assets/audio/bgm_refinery.mp3');
    this.load.audio('sfx_switch', 'assets/audio/sfx_switch.wav');
    this.load.audio('sfx_steam', 'assets/audio/sfx_steam.wav');
    this.load.audio('sfx_whistle', 'assets/audio/sfx_whistle.wav');
    this.load.audio('sfx_correct', 'assets/audio/sfx_correct.wav');
    this.load.audio('sfx_alarm', 'assets/audio/sfx_alarm.wav');
    this.load.audio('sfx_shield', 'assets/audio/sfx_shield.wav');
    this.load.audio('sfx_shield_block', 'assets/audio/sfx_shield_block.wav');
    this.load.audio('sfx_radio', 'assets/audio/sfx_radio.wav');
  }

  create(): void {
    this.createParticleTextures();

    const startNext = () => {
      if (this.scene.isActive('BootScene')) {
        this.scene.start('SwitchyardScene');
      }
    };

    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]).then(startNext);
    } else {
      startNext();
    }
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('soft_puff')) {
      const tex = this.textures.createCanvas('soft_puff', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.5, 'rgba(240,248,255,0.55)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        tex.refresh();
      }
    }

    if (!this.textures.exists('spark_dot')) {
      const tex = this.textures.createCanvas('spark_dot', 24, 24);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(12, 12, 1, 12, 12, 11);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.45, 'rgba(255,230,140,0.85)');
        grad.addColorStop(1, 'rgba(255,180,60,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 24, 24);
        tex.refresh();
      }
    }
  }
}
