import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    this.load.image('bg_desk', 'assets/backgrounds/control_desk_bg.png');
    this.load.image('reactor_vessel', 'assets/sprites/reactor_vessel.png');
    this.load.image('boron_rod', 'assets/sprites/boron_rod.png');
    this.load.image('pipe_clamp', 'assets/sprites/pipe_clamp.png');
    this.load.image('coolant_pipe', 'assets/sprites/coolant_pipe.png');
    this.load.image('auto_balancer', 'assets/sprites/auto_balancer.png');
  }

  public create(): void {
    this.createParticleTextures();
    this.scene.start('ReactorScene');
  }

  private createParticleTextures(): void {
    // Glowing Cherenkov neutron particle (32x32 power-of-two)
    if (!this.textures.exists('fx_neutron')) {
      const tex = this.textures.createCanvas('fx_neutron', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.32, 'rgba(120, 240, 255, 0.95)');
        grad.addColorStop(0.68, 'rgba(0, 180, 255, 0.45)');
        grad.addColorStop(1, 'rgba(0, 140, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }

    // Wispy steam/vapor cloud puff (64x64 power-of-two)
    if (!this.textures.exists('fx_vapor')) {
      const tex = this.textures.createCanvas('fx_vapor', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
        grad.addColorStop(0, 'rgba(225, 245, 255, 0.72)');
        grad.addColorStop(0.5, 'rgba(180, 220, 240, 0.34)');
        grad.addColorStop(1, 'rgba(140, 190, 220, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        tex.refresh();
      }
    }

    // Crisp spark/flash burst (32x32 power-of-two)
    if (!this.textures.exists('fx_spark')) {
      const tex = this.textures.createCanvas('fx_spark', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255, 255, 230, 1)');
        grad.addColorStop(0.45, 'rgba(0, 230, 255, 0.8)');
        grad.addColorStop(1, 'rgba(0, 180, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }
  }
}
