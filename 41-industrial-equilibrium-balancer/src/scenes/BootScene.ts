import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;

    const bg = this.add.rectangle(cx, cy, width, height, 0x07111a);
    const barBg = this.add.rectangle(cx, cy + 16, 320, 14, 0x112436).setStrokeStyle(2, 0x22d3ee, 0.7);
    const barFill = this.add.rectangle(cx - 156, cy + 16, 4, 8, 0x34d399).setOrigin(0, 0.5);
    const label = this.add
      .text(cx, cy - 18, 'INITIALIZING REACTOR SCHEMATIC...', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#67e8f9',
      })
      .setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      barFill.width = Math.max(4, 312 * value);
    });

    this.load.on('complete', () => {
      bg.destroy();
      barBg.destroy();
      barFill.destroy();
      label.destroy();
    });

    // Raster art assets
    this.load.image('reactor_bg', 'assets/backgrounds/reactor_bg.png');
    this.load.image('strategist_portrait', 'assets/sprites/strategist_portrait.png');
    this.load.image('valve_wheel', 'assets/sprites/valve_wheel.png');
    this.load.image('piston_head', 'assets/sprites/piston_head.png');
    this.load.image('catalyst_core', 'assets/sprites/catalyst_core.png');

    // Audio assets
    this.load.audio('bgm_reactor', 'assets/audio/bgm_reactor.mp3');
    this.load.audio('sfx_valve_hiss', 'assets/audio/sfx_valve_hiss.wav');
    this.load.audio('sfx_piston_clunk', 'assets/audio/sfx_piston_clunk.wav');
    this.load.audio('sfx_thermal', 'assets/audio/sfx_thermal.wav');
    this.load.audio('sfx_catalyst', 'assets/audio/sfx_catalyst.wav');
    this.load.audio('sfx_leak_alarm', 'assets/audio/sfx_leak_alarm.wav');
    this.load.audio('sfx_seal_lock', 'assets/audio/sfx_seal_lock.wav');
    this.load.audio('sfx_success', 'assets/audio/sfx_success.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
  }

  public create(): void {
    const startMain = () => {
      this.scene.start('ReactorScene');
    };

    if (document.fonts && document.fonts.ready) {
      void Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]).then(startMain);
    } else {
      startMain();
    }
  }
}
