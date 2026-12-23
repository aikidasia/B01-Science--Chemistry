import Phaser from 'phaser';

export interface GaugeConfig {
  label: string;
  unit: string;
  min: number;
  max: number;
  sweetMin: number;
  sweetMax: number;
  dangerAt?: number;
  accentColor: number;
}

export class AnalogGauge {
  public container: Phaser.GameObjects.Container;
  private bezel: Phaser.GameObjects.Image;
  private gfx: Phaser.GameObjects.Graphics;
  private labelText: Phaser.GameObjects.Text;
  private valueText: Phaser.GameObjects.Text;
  private unitText: Phaser.GameObjects.Text;

  private config: GaugeConfig;
  private radius = 64;
  private currentVal: number;
  private displayVal: number;
  private needleVel = 0;
  private dangerBlink = false;
  private surgeGlow = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, radius: number, config: GaugeConfig) {
    this.config = { ...config };
    this.radius = radius;
    this.currentVal = config.min;
    this.displayVal = config.min;

    this.container = scene.add.container(x, y);
    this.bezel = scene.add.image(0, 0, 'dial_bezel');
    this.gfx = scene.add.graphics();

    this.labelText = scene.add.text(0, -radius * 0.42, config.label, {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#94a3b8',
    }).setOrigin(0.5);

    this.valueText = scene.add.text(0, radius * 0.34, '0', {
      fontFamily: '"Space Mono", monospace',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#f8fafc',
    }).setOrigin(0.5);

    this.unitText = scene.add.text(0, radius * 0.58, config.unit, {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '11px',
      color: '#64748b',
    }).setOrigin(0.5);

    this.container.add([this.bezel, this.gfx, this.labelText, this.valueText, this.unitText]);
    this.resize(x, y, radius);
  }

  public setConfig(config: GaugeConfig): void {
    this.config = { ...config };
    this.labelText.setText(config.label);
    this.unitText.setText(config.unit);
  }

  public resize(x: number, y: number, radius: number): void {
    this.radius = radius;
    this.container.setPosition(x, y);
    const scale = (radius * 2) / 256;
    this.bezel.setScale(scale);

    const labelPx = Math.max(10, Math.round(radius * 0.175));
    const valPx = Math.max(12, Math.round(radius * 0.25));
    const unitPx = Math.max(9, Math.round(radius * 0.155));

    this.labelText.setFontSize(labelPx).setPosition(0, -radius * 0.36);
    this.valueText.setFontSize(valPx).setPosition(0, radius * 0.34);
    this.unitText.setFontSize(unitPx).setPosition(0, radius * 0.57);
  }

  public setValue(val: number, dangerBlink = false): void {
    this.currentVal = Math.max(this.config.min, Math.min(this.config.max, val));
    this.dangerBlink = dangerBlink;
  }

  public triggerPuritySurge(): void {
    this.surgeGlow = 1.0;
    this.needleVel += 260;
  }

  public update(dt: number, nowMs: number, decimals = 0): void {
    // Smooth spring-damped needle motion
    const stiffness = this.surgeGlow > 0.1 ? 140 : 75;
    const damping = this.surgeGlow > 0.1 ? 14 : 13;
    const diff = this.currentVal - this.displayVal;
    const range = Math.max(1, this.config.max - this.config.min);
    this.needleVel += (diff / range) * stiffness * dt * range;
    this.needleVel *= Math.exp(-damping * dt);
    this.displayVal = Math.max(
      this.config.min,
      Math.min(this.config.max, this.displayVal + this.needleVel * dt)
    );
    if (Math.abs(diff) < 0.05 && Math.abs(this.needleVel) < 0.05) {
      this.displayVal = this.currentVal;
    }

    if (this.surgeGlow > 0) {
      this.surgeGlow = Math.max(0, this.surgeGlow - dt * 1.35);
    }

    this.valueText.setText(this.currentVal.toFixed(decimals));

    const r = this.radius;
    const g = this.gfx;
    g.clear();

    // Sweep from 135 deg to 405 deg (270 deg total arc)
    const startDeg = 135;
    const sweepDeg = 270;
    const valToRad = (v: number): number => {
      const t = Math.max(0, Math.min(1, (v - this.config.min) / range));
      return Phaser.Math.DegToRad(startDeg + t * sweepDeg);
    };

    const arcR = r * 0.67;
    const arcW = Math.max(4, r * 0.085);

    // Base dark track arc
    g.lineStyle(arcW, 0x1e293b, 0.9);
    g.beginPath();
    g.arc(0, 0, arcR, Phaser.Math.DegToRad(startDeg), Phaser.Math.DegToRad(startDeg + sweepDeg), false);
    g.strokePath();

    // Optimal green sweet-spot arc
    g.lineStyle(arcW, 0x10b981, 0.92);
    g.beginPath();
    g.arc(0, 0, arcR, valToRad(this.config.sweetMin), valToRad(this.config.sweetMax), false);
    g.strokePath();

    // Danger arc (amber -> red) if configured
    if (this.config.dangerAt !== undefined && this.config.dangerAt < this.config.max) {
      g.lineStyle(arcW, 0xf59e0b, 0.9);
      g.beginPath();
      g.arc(0, 0, arcR, valToRad(this.config.dangerAt), valToRad(this.config.max), false);
      g.strokePath();
    }

    // Crisp radial tick marks
    const ticks = 12;
    for (let i = 0; i <= ticks; i++) {
      const ang = Phaser.Math.DegToRad(startDeg + (i / ticks) * sweepDeg);
      const isMajor = i % 3 === 0;
      const inner = arcR - (isMajor ? r * 0.13 : r * 0.08);
      const outer = arcR - r * 0.02;
      g.lineStyle(isMajor ? 2 : 1, isMajor ? 0xcbd5e1 : 0x64748b, 0.85);
      g.beginPath();
      g.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
      g.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
      g.strokePath();
    }

    // Blinking amber warning ring when in danger zone
    if (this.dangerBlink) {
      const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.016);
      g.lineStyle(Math.max(4, r * 0.09), 0xf59e0b, 0.35 + pulse * 0.65);
      g.strokeCircle(0, 0, r * 0.86);
      this.valueText.setColor(pulse > 0.5 ? '#fbbf24' : '#fef3c7');
    } else if (this.surgeGlow > 0.02) {
      g.lineStyle(Math.max(5, r * 0.11), 0x34d399, this.surgeGlow * 0.9);
      g.strokeCircle(0, 0, r * 0.86);
      this.valueText.setColor('#6ee7b7');
    } else {
      const inSweet = this.currentVal >= this.config.sweetMin && this.currentVal <= this.config.sweetMax;
      this.valueText.setColor(inSweet ? '#34d399' : '#f8fafc');
    }

    // Glowing needle
    const needleAng = valToRad(this.displayVal);
    const needleLen = r * 0.64;
    const tailLen = r * 0.16;
    const needleColor = this.dangerBlink
      ? 0xf59e0b
      : this.surgeGlow > 0.1
      ? 0x34d399
      : this.config.accentColor;

    // Outer glow stroke
    g.lineStyle(Math.max(5, r * 0.09), needleColor, 0.35);
    g.beginPath();
    g.moveTo(-Math.cos(needleAng) * tailLen, -Math.sin(needleAng) * tailLen);
    g.lineTo(Math.cos(needleAng) * needleLen, Math.sin(needleAng) * needleLen);
    g.strokePath();

    // Core crisp needle
    g.lineStyle(Math.max(2.5, r * 0.042), 0xffffff, 0.96);
    g.beginPath();
    g.moveTo(-Math.cos(needleAng) * tailLen, -Math.sin(needleAng) * tailLen);
    g.lineTo(Math.cos(needleAng) * needleLen, Math.sin(needleAng) * needleLen);
    g.strokePath();

    // Center hub cap
    g.fillStyle(0x0f172a, 1);
    g.fillCircle(0, 0, Math.max(5, r * 0.1));
    g.lineStyle(2, needleColor, 0.95);
    g.strokeCircle(0, 0, Math.max(5, r * 0.1));
  }
}
