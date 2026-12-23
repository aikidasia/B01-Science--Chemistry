import Phaser from 'phaser';
import { ELEMENTS } from '../chemistry';
import { ElementSymbol } from '../types';
import { loadSaveData } from '../platform';
import { audio } from '../audio';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const cx = width * 0.5;
    const cy = height * 0.5;

    const bg = this.add.rectangle(cx, cy, width, height, 0x16120f);
    bg.setOrigin(0.5);

    const barW = Math.min(340, width * 0.6);
    const barBg = this.add.rectangle(cx, cy + 20, barW, 14, 0x2a211b).setStrokeStyle(2, 0xc99a4b);
    const barFill = this.add.rectangle(cx - barW * 0.5 + 2, cy + 20, 4, 10, 0xf5b942).setOrigin(0, 0.5);

    const titleText = this.add
      .text(cx, cy - 16, 'CALIBRATING REACTOR...', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        color: '#f5d799',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, (barW - 4) * val);
    });

    this.load.on('complete', () => {
      barBg.destroy();
      barFill.destroy();
      titleText.destroy();
      bg.destroy();
    });

    // Background & sprites
    this.load.image('lab_bg', 'assets/backgrounds/lab_bg.png');
    this.load.image('operator', 'assets/sprites/operator.png');
    this.load.image('scale_pedestal', 'assets/sprites/scale_pedestal.png');
    this.load.image('scale_pan_back', 'assets/sprites/scale_pan_back.png');
    this.load.image('scale_dome_front', 'assets/sprites/scale_dome_front.png');
    this.load.image('brass_dial', 'assets/sprites/brass_dial.png');
    this.load.image('catalyst_vial', 'assets/sprites/catalyst_vial.png');
    this.load.image('generator', 'assets/sprites/generator.png');
    this.load.image('brass_pin', 'assets/sprites/brass_pin.png');

    // Audio
    this.load.audio('lab_bgm', 'assets/audio/lab_bgm.mp3');
    this.load.audio('dial_click', 'assets/audio/dial_click.wav');
    this.load.audio('scale_settle', 'assets/audio/scale_settle.wav');
    this.load.audio('steam_hiss', 'assets/audio/steam_hiss.wav');
    this.load.audio('ignite_chime', 'assets/audio/ignite_chime.wav');
    this.load.audio('catalyst_pickup', 'assets/audio/catalyst_pickup.wav');
    this.load.audio('pin_unlock', 'assets/audio/pin_unlock.wav');
    this.load.audio('ui_click', 'assets/audio/ui_click.wav');
  }

  public create(): void {
    this.createProceduralEffectTextures();

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.catch(() => {})
        : Promise.resolve();

    Promise.all([fontsReady, loadSaveData()]).then(([, save]) => {
      this.registry.set('saveData', save);
      audio.setMuted(save.muted, this);
      this.scene.start('TitleScene');
    });
  }

  private createProceduralEffectTextures(): void {
    // 1. Soft radial golden glow texture (128x128 POT)
    if (!this.textures.exists('fx_glow')) {
      const ct = this.textures.createCanvas('fx_glow', 128, 128);
      if (ct) {
        const ctx = ct.getContext();
        const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255, 244, 196, 1.0)');
        grad.addColorStop(0.35, 'rgba(255, 198, 72, 0.72)');
        grad.addColorStop(0.7, 'rgba(245, 158, 11, 0.25)');
        grad.addColorStop(1, 'rgba(245, 158, 11, 0.0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        ct.refresh();
      }
    }

    // 2. Soft steam puff texture (64x64 POT)
    if (!this.textures.exists('fx_steam')) {
      const ct = this.textures.createCanvas('fx_steam', 64, 64);
      if (ct) {
        const ctx = ct.getContext();
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
        grad.addColorStop(0, 'rgba(248, 250, 252, 0.85)');
        grad.addColorStop(0.55, 'rgba(226, 232, 240, 0.45)');
        grad.addColorStop(1, 'rgba(226, 232, 240, 0.0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        ct.refresh();
      }
    }

    // 3. Crisp 3D-shaded CPK atom sphere textures (64x64 POT each)
    for (const sym of Object.keys(ELEMENTS) as ElementSymbol[]) {
      const key = `atom_${sym}`;
      if (this.textures.exists(key)) continue;
      const info = ELEMENTS[sym];
      const ct = this.textures.createCanvas(key, 64, 64);
      if (!ct) continue;
      const ctx = ct.getContext();
      const cx = 32;
      const cy = 32;
      const r = 26;

      // Drop shadow
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy + 2, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 10, 8, 0.35)';
      ctx.fill();
      ctx.restore();

      // Main 3D sphere radial gradient
      const baseColor = Phaser.Display.Color.IntegerToColor(info.color);
      const hiColor = Phaser.Display.Color.IntegerToColor(info.highlight);
      const darkR = Math.max(0, Math.floor(baseColor.red * 0.45));
      const darkG = Math.max(0, Math.floor(baseColor.green * 0.45));
      const darkB = Math.max(0, Math.floor(baseColor.blue * 0.45));

      const grad = ctx.createRadialGradient(cx - 8, cy - 9, 3, cx, cy, r);
      grad.addColorStop(0, `rgb(${hiColor.red}, ${hiColor.green}, ${hiColor.blue})`);
      grad.addColorStop(0.45, `rgb(${baseColor.red}, ${baseColor.green}, ${baseColor.blue})`);
      grad.addColorStop(1, `rgb(${darkR}, ${darkG}, ${darkB})`);

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      // Crisp dark ink outline matching illustration style
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#1b1613';
      ctx.stroke();

      // Glossy specular dot
      ctx.beginPath();
      ctx.ellipse(cx - 8, cy - 10, 6.5, 4, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fill();

      // Element symbol centered
      ctx.font = '700 20px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = info.textColor;
      ctx.fillText(info.symbol, cx, cy + 2);

      ct.refresh();
    }
  }
}
