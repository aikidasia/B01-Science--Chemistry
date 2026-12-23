import Phaser from 'phaser';
import { DivePhase, GameScreen, GasKey, GasMix } from '../types';

export interface SceneVisualState {
  screen: GameScreen;
  phase: DivePhase;
  targetDepthM: number;
  diverDepthM: number;
  maxScaleDepthM: number;
  mix: GasMix;
  hybridBoost: boolean;
  isSafe: boolean;
  aborting: boolean;
}

interface BubbleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
}

interface SteamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
}

interface SonarRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

export class DiveScene extends Phaser.Scene {
  private oceanBg!: Phaser.GameObjects.Image;
  private depthGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private tankGfx!: Phaser.GameObjects.Graphics;
  private diverSprite!: Phaser.GameObjects.Image;
  private beaconSprite!: Phaser.GameObjects.Image;
  private tankSprites!: Record<GasKey, Phaser.GameObjects.Image>;
  private depthLabels: Phaser.GameObjects.Text[] = [];
  private targetLabel!: Phaser.GameObjects.Text;
  private diverBadge!: Phaser.GameObjects.Text;

  private bubbles: BubbleParticle[] = [];
  private steam: SteamParticle[] = [];
  private rings: SonarRing[] = [];

  private elapsed = 0;
  private bubbleTimer = 0;
  private sonarTimer = 0;
  private redFlashAlpha = 0;
  private tankPulse: Record<GasKey, number> = { o2: 0, n2: 0, he: 0 };

  private vis: SceneVisualState = {
    screen: 'title',
    phase: 'blending',
    targetDepthM: 15,
    diverDepthM: 0,
    maxScaleDepthM: 110,
    mix: { o2: 21, n2: 79, he: 0 },
    hybridBoost: false,
    isSafe: true,
    aborting: false,
  };

  private onReadyCb?: () => void;
  private onStepCb?: (dtSec: number) => void;
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'DiveScene' });
  }

  public bindCallbacks(onReady: () => void, onStep: (dtSec: number) => void): void {
    this.onReadyCb = onReady;
    this.onStepCb = onStep;
  }

  public syncVisualState(next: SceneVisualState): void {
    this.vis = { ...next, mix: { ...next.mix } };
  }

  public pulseTank(gas: GasKey): void {
    this.tankPulse[gas] = 1.0;
  }

  public triggerPurgeVfx(): void {
    const slots = this.getTankSlotRects();
    (['o2', 'n2', 'he'] as GasKey[]).forEach((gas) => {
      const rect = slots[gas];
      if (!rect) return;
      for (let i = 0; i < 16; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
        const speed = 70 + Math.random() * 140;
        this.steam.push({
          x: rect.x + rect.w * 0.5 + (Math.random() - 0.5) * 18,
          y: rect.y + rect.h * 0.18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 4 + Math.random() * 8,
          alpha: 0.85,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          color: 0xe6f8ff,
        });
      }
    });
  }

  public triggerRescueVfx(): void {
    const shaft = this.getOceanShaftRect();
    const targetY = this.depthToY(this.vis.targetDepthM, shaft);
    const cx = shaft.x + shaft.w * 0.52;
    this.rings.push({ x: cx, y: targetY, radius: 14, maxRadius: 150, color: 0x38f2c2, alpha: 0.95 });
    this.rings.push({ x: cx, y: targetY, radius: 6, maxRadius: 110, color: 0xffd166, alpha: 0.9 });
    for (let i = 0; i < 24; i++) {
      this.bubbles.push({
        x: cx + (Math.random() - 0.5) * 56,
        y: targetY + (Math.random() - 0.5) * 32,
        vx: (Math.random() - 0.5) * 55,
        vy: -55 - Math.random() * 90,
        r: 2.5 + Math.random() * 4.5,
        alpha: 0.9,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.8,
        color: i % 2 === 0 ? 0x7ef9ff : 0xffdf6b,
      });
    }
  }

  public triggerAbortVfx(): void {
    this.redFlashAlpha = 0.72;
    const shaft = this.getOceanShaftRect();
    const diverY = this.depthToY(this.vis.diverDepthM, shaft);
    const cx = shaft.x + shaft.w * 0.52;
    this.rings.push({ x: cx, y: diverY, radius: 12, maxRadius: 145, color: 0xff3b5c, alpha: 0.95 });
  }

  public preload(): void {
    this.load.image('ocean_depths', 'assets/backgrounds/ocean_depths.png');
    this.load.image('diver', 'assets/sprites/diver.png');
    this.load.image('tank_o2', 'assets/sprites/tank_o2.png');
    this.load.image('tank_n2', 'assets/sprites/tank_n2.png');
    this.load.image('tank_he', 'assets/sprites/tank_he.png');
    this.load.image('rescue_beacon', 'assets/sprites/rescue_beacon.png');
  }

  public create(): void {
    this.bubbles = [];
    this.steam = [];
    this.rings = [];
    this.depthLabels = [];
    this.elapsed = 0;
    this.redFlashAlpha = 0;

    this.oceanBg = this.add.image(0, 0, 'ocean_depths').setOrigin(0.5, 0.5).setDepth(0);
    this.depthGfx = this.add.graphics().setDepth(2);
    this.beaconSprite = this.add.image(0, 0, 'rescue_beacon').setOrigin(0.5, 0.5).setDepth(4);
    this.diverSprite = this.add.image(0, 0, 'diver').setOrigin(0.5, 0.5).setDepth(6);
    this.fxGfx = this.add.graphics().setDepth(8);

    this.tankGfx = this.add.graphics().setDepth(10);
    this.tankSprites = {
      o2: this.add.image(0, 0, 'tank_o2').setOrigin(0.5, 0.5).setDepth(11),
      n2: this.add.image(0, 0, 'tank_n2').setOrigin(0.5, 0.5).setDepth(11),
      he: this.add.image(0, 0, 'tank_he').setOrigin(0.5, 0.5).setDepth(11),
    };

    const markerDepths = [0, 20, 40, 60, 80, 100, 120];
    for (const d of markerDepths) {
      const txt = this.add
        .text(0, 0, `${d}m · ${(1 + d / 10).toFixed(0)} atm`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          color: '#a8e4f5',
          stroke: '#041421',
          strokeThickness: 3,
        })
        .setOrigin(0, 0.5)
        .setDepth(5);
      txt.setData('depthM', d);
      this.depthLabels.push(txt);
    }

    this.targetLabel = this.add
      .text(0, 0, 'TARGET 15m', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffe07d',
        backgroundColor: '#061c2ecc',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(1, 0.5)
      .setDepth(7);

    this.diverBadge = this.add
      .text(0, 0, '0.0m', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#e8fbff',
        backgroundColor: '#062033dd',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(9);

    this.resizeHandler = () => this.layoutAndRedraw();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.layoutAndRedraw();
    this.onReadyCb?.();
  }

  public update(_time: number, delta: number): void {
    const dtSec = Math.min(0.05, Math.max(0.001, delta / 1000));
    this.onStepCb?.(dtSec);
    this.advanceVisuals(dtSec);
  }

  public advanceVisuals(dtSec: number): void {
    this.elapsed += dtSec;
    this.redFlashAlpha = Math.max(0, this.redFlashAlpha - dtSec * 1.15);

    (['o2', 'n2', 'he'] as GasKey[]).forEach((g) => {
      this.tankPulse[g] = Math.max(0, this.tankPulse[g] - dtSec * 3.5);
    });

    // Ambient ocean bubbles
    this.bubbleTimer += dtSec;
    const spawnRate = this.vis.phase === 'descending' || this.vis.phase === 'ascending' ? 0.055 : 0.18;
    if (this.bubbleTimer >= spawnRate) {
      this.bubbleTimer = 0;
      const shaft = this.getOceanShaftRect();
      const fromDiver = this.vis.screen === 'playing' && (this.vis.phase === 'descending' || this.vis.phase === 'rescuing' || this.vis.phase === 'ascending');
      const diverY = this.depthToY(this.vis.diverDepthM, shaft);
      const bx = fromDiver
        ? shaft.x + shaft.w * 0.52 + (Math.random() - 0.5) * 18
        : shaft.x + 20 + Math.random() * Math.max(40, shaft.w - 40);
      const by = fromDiver
        ? diverY - 12
        : shaft.y + shaft.h - 8;

      this.bubbles.push({
        x: bx,
        y: by,
        vx: (Math.random() - 0.5) * 18,
        vy: -38 - Math.random() * 52,
        r: fromDiver ? 2 + Math.random() * 3.5 : 1.5 + Math.random() * 3,
        alpha: 0.65,
        life: 0,
        maxLife: fromDiver ? 1.8 : 3.2,
        color: this.vis.hybridBoost && fromDiver ? 0xffb74d : 0xb3f3ff,
      });
    }

    // Periodic beacon sonar ring
    this.sonarTimer += dtSec;
    if (this.sonarTimer >= 1.7 && this.vis.screen !== 'gameover') {
      this.sonarTimer = 0;
      const shaft = this.getOceanShaftRect();
      const ty = this.depthToY(this.vis.targetDepthM, shaft);
      this.rings.push({
        x: shaft.x + shaft.w * 0.52,
        y: ty,
        radius: 10,
        maxRadius: Math.min(95, shaft.w * 0.34),
        color: 0xffc857,
        alpha: 0.72,
      });
    }

    // Update bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.life += dtSec;
      b.x += (b.vx + Math.sin(this.elapsed * 3.5 + i) * 10) * dtSec;
      b.y += b.vy * dtSec;
      b.alpha = Math.max(0, 0.7 * (1 - b.life / b.maxLife));
      if (b.life >= b.maxLife) this.bubbles.splice(i, 1);
    }

    // Update steam
    for (let i = this.steam.length - 1; i >= 0; i--) {
      const s = this.steam[i];
      s.life += dtSec;
      s.x += s.vx * dtSec;
      s.y += s.vy * dtSec;
      s.vx *= 0.94;
      s.vy *= 0.94;
      s.r += dtSec * 14;
      s.alpha = Math.max(0, 0.85 * (1 - s.life / s.maxLife));
      if (s.life >= s.maxLife) this.steam.splice(i, 1);
    }

    // Update sonar rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += dtSec * 72;
      r.alpha = Math.max(0, 0.85 * (1 - r.radius / r.maxRadius));
      if (r.radius >= r.maxRadius) this.rings.splice(i, 1);
    }

    this.layoutAndRedraw();
  }

  public getDiverWorldPosition(): { x: number; y: number } {
    return { x: Math.round(this.diverSprite?.x ?? 0), y: Math.round(this.diverSprite?.y ?? 0) };
  }

  private getOceanShaftRect(): { x: number; y: number; w: number; h: number } {
    const w = this.scale.width;
    const h = this.scale.height;
    if (this.vis.screen === 'title') {
      return { x: 0, y: 0, w, h };
    }
    const el = document.getElementById('ocean-viewport');
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.width > 40 && r.height > 40) {
        return { x: r.left, y: r.top, w: r.width, h: r.height };
      }
    }
    return { x: w * 0.62, y: 54, w: w * 0.38, h: h - 54 };
  }

  private getTankSlotRects(): Partial<Record<GasKey, { x: number; y: number; w: number; h: number }>> {
    if (this.vis.screen !== 'playing') return {};
    const out: Partial<Record<GasKey, { x: number; y: number; w: number; h: number }>> = {};
    (['o2', 'n2', 'he'] as GasKey[]).forEach((gas) => {
      const el = document.getElementById(`tank-slot-${gas}`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width > 12 && r.height > 20) {
        out[gas] = { x: r.left, y: r.top, w: r.width, h: r.height };
      }
    });
    return out;
  }

  private depthToY(depthM: number, shaft: { y: number; h: number }): number {
    const padTop = Math.max(36, shaft.h * 0.11);
    const padBot = Math.max(28, shaft.h * 0.08);
    const maxD = Math.max(100, this.vis.maxScaleDepthM);
    const t = Phaser.Math.Clamp(depthM / maxD, 0, 1);
    return shaft.y + padTop + t * Math.max(20, shaft.h - padTop - padBot);
  }

  private layoutAndRedraw(): void {
    const W = this.scale.width;
    const H = this.scale.height;
    if (W <= 0 || H <= 0) return;

    const shaft = this.getOceanShaftRect();
    const isTitle = this.vis.screen === 'title';

    // Scale ocean background to cover full canvas (cleanly shows behind console + full right shaft)
    const bgScale = Math.max(W / this.oceanBg.width, H / this.oceanBg.height);
    this.oceanBg.setPosition(W * 0.5, H * 0.5).setScale(bgScale);

    this.depthGfx.clear();
    this.fxGfx.clear();
    this.tankGfx.clear();

    // Shimmering depth bands inside the ocean shaft
    const bands = [
      { from: 0, to: 20, color: 0x12c2d9, alpha: 0.11 },
      { from: 20, to: 40, color: 0x0b7ec2, alpha: 0.13 },
      { from: 40, to: 60, color: 0x084c94, alpha: 0.17 },
      { from: 60, to: 80, color: 0x052a61, alpha: 0.22 },
      { from: 80, to: 120, color: 0x02122e, alpha: 0.32 },
    ];
    for (const band of bands) {
      const y1 = this.depthToY(band.from, shaft);
      const y2 = this.depthToY(band.to, shaft);
      this.depthGfx.fillStyle(band.color, band.alpha);
      this.depthGfx.fillRect(shaft.x, y1, shaft.w, Math.max(2, y2 - y1));
    }

    // Animated caustic diagonal shimmer beams
    for (let i = 0; i < 4; i++) {
      const sway = Math.sin(this.elapsed * 0.9 + i * 1.6) * 24;
      const bx = shaft.x + shaft.w * (0.18 + i * 0.22) + sway;
      const beamW = 22 + (i % 2) * 14;
      const beamH = shaft.h * 0.58;
      this.depthGfx.fillStyle(0x7ef9ff, 0.055 + 0.025 * Math.sin(this.elapsed * 1.4 + i));
      this.depthGfx.beginPath();
      this.depthGfx.moveTo(bx, shaft.y);
      this.depthGfx.lineTo(bx + beamW, shaft.y);
      this.depthGfx.lineTo(bx + beamW * 1.9 + 28, shaft.y + beamH);
      this.depthGfx.lineTo(bx + 18, shaft.y + beamH);
      this.depthGfx.closePath();
      this.depthGfx.fillPath();
    }

    // Horizontal depth band lines + labels
    const maxScale = Math.max(100, this.vis.maxScaleDepthM);
    for (const lbl of this.depthLabels) {
      const d = lbl.getData('depthM') as number;
      if (isTitle || d > maxScale) {
        lbl.setVisible(false);
        continue;
      }
      const y = this.depthToY(d, shaft);
      this.depthGfx.lineStyle(1, 0x62d6f0, d === 0 ? 0.45 : 0.2);
      this.depthGfx.beginPath();
      this.depthGfx.moveTo(shaft.x + 8, y);
      this.depthGfx.lineTo(shaft.x + shaft.w - 8, y);
      this.depthGfx.strokePath();

      lbl.setVisible(true);
      lbl.setPosition(shaft.x + 10, y - 9);
    }

    // Target depth laser band
    const targetY = this.depthToY(this.vis.targetDepthM, shaft);
    const beaconX = isTitle ? W * 0.8 : shaft.x + shaft.w * 0.54;
    const beaconY = isTitle ? H * 0.68 : targetY;

    if (!isTitle) {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.2);
      this.depthGfx.fillStyle(0xffc857, 0.08 + pulse * 0.06);
      this.depthGfx.fillRect(shaft.x, targetY - 12, shaft.w, 24);
      this.depthGfx.lineStyle(2, 0xffd166, 0.72 + pulse * 0.25);
      this.depthGfx.beginPath();
      this.depthGfx.moveTo(shaft.x + 6, targetY);
      this.depthGfx.lineTo(shaft.x + shaft.w - 6, targetY);
      this.depthGfx.strokePath();

      this.targetLabel
        .setVisible(true)
        .setText(`TARGET ${this.vis.targetDepthM}m · ${(1 + this.vis.targetDepthM / 10).toFixed(1)} atm`)
        .setPosition(shaft.x + shaft.w - 10, targetY - 16);
    } else {
      this.targetLabel.setVisible(false);
    }

    // Rescue Beacon sprite
    const beaconScale = Phaser.Math.Clamp((isTitle ? H * 0.14 : shaft.w * 0.16) / 256, 0.16, 0.42);
    const bobBeacon = Math.sin(this.elapsed * 2.1) * 3;
    this.beaconSprite
      .setPosition(beaconX, beaconY + bobBeacon)
      .setScale(beaconScale)
      .setVisible(true);

    // Rescue Diver sprite + surface tether line
    const diverX = isTitle ? W * 0.2 : shaft.x + shaft.w * 0.52;
    const diverBaseY = isTitle ? H * 0.46 : this.depthToY(this.vis.diverDepthM, shaft);
    const bobDiver = Math.sin(this.elapsed * 2.8) * (this.vis.phase === 'blending' ? 4 : 2);
    const diverScale = Phaser.Math.Clamp((isTitle ? H * 0.24 : Math.min(shaft.w * 0.28, shaft.h * 0.19)) / 512, 0.13, 0.34);

    if (!isTitle) {
      const surfaceY = this.depthToY(0, shaft);
      this.depthGfx.lineStyle(2, 0xffdf6b, 0.55);
      this.depthGfx.beginPath();
      this.depthGfx.moveTo(diverX - 8, surfaceY - 16);
      this.depthGfx.lineTo(diverX - 6, diverBaseY + bobDiver - 12);
      this.depthGfx.strokePath();
    }

    this.diverSprite
      .setPosition(diverX, diverBaseY + bobDiver)
      .setScale(diverScale)
      .setRotation(
        this.vis.phase === 'descending'
          ? 0.14
          : this.vis.phase === 'ascending' || this.vis.phase === 'aborting'
            ? -0.14
            : Math.sin(this.elapsed * 1.6) * 0.05
      );

    if (this.vis.aborting || this.redFlashAlpha > 0.15) {
      this.diverSprite.setTint(0xff6b81);
    } else if (this.vis.hybridBoost && this.vis.phase === 'descending') {
      this.diverSprite.setTint(0xffe082);
    } else {
      this.diverSprite.clearTint();
    }

    if (!isTitle) {
      this.diverBadge
        .setVisible(true)
        .setText(`${this.vis.diverDepthM.toFixed(1)}m`)
        .setPosition(diverX, diverBaseY + bobDiver - diverScale * 210);
    } else {
      this.diverBadge.setVisible(false);
    }

    // Sonar rings
    for (const r of this.rings) {
      this.fxGfx.lineStyle(2.5, r.color, r.alpha);
      this.fxGfx.strokeCircle(r.x, r.y, r.radius);
    }

    // Bubbles
    for (const b of this.bubbles) {
      this.fxGfx.fillStyle(b.color, b.alpha * 0.45);
      this.fxGfx.fillCircle(b.x, b.y, b.r);
      this.fxGfx.lineStyle(1, 0xffffff, b.alpha * 0.75);
      this.fxGfx.strokeCircle(b.x, b.y, b.r);
    }

    // Red abort overlay inside ocean shaft
    if (!isTitle && this.redFlashAlpha > 0.01) {
      this.fxGfx.fillStyle(0xff2a4d, this.redFlashAlpha * 0.35);
      this.fxGfx.fillRect(shaft.x, shaft.y, shaft.w, shaft.h);
    }

    // Showcase 3 color-coded gas cylinders on the Title screen; during gameplay they render crisply in DOM slots
    if (isTitle) {
      const tankOrder: GasKey[] = ['o2', 'n2', 'he'];
      const baseScale = Phaser.Math.Clamp((H * 0.24) / 512, 0.16, 0.36);
      tankOrder.forEach((gas, idx) => {
        const sprite = this.tankSprites[gas];
        const tx = W * 0.14 + idx * (W * 0.055);
        const ty = H * 0.78 + Math.sin(this.elapsed * 1.8 + idx) * 4;
        sprite.setVisible(true).setPosition(tx, ty).setScale(baseScale);
      });
    } else {
      (['o2', 'n2', 'he'] as GasKey[]).forEach((gas) => {
        this.tankSprites[gas].setVisible(false);
      });
    }

    // Steam purge particles over tank bay
    for (const s of this.steam) {
      this.tankGfx.fillStyle(s.color, s.alpha * 0.65);
      this.tankGfx.fillCircle(s.x, s.y, s.r);
    }
  }
}
