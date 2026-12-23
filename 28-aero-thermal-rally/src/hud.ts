import Phaser from 'phaser';
import type { GasPhysicsState } from './types';
import { P_REDLINE_KPA, P_WARN_KPA, T_ENV_MAX, T_ENV_MIN, V_NEUTRAL } from './physics';
import { getLegNameForDistance } from './course';
import { isTouchPrimary } from './platform';

export interface HudCallbacks {
  onTogglePause: () => void;
  onToggleMute: () => void;
}

export class BrassHud {
  private scene: Phaser.Scene;
  private root: Phaser.GameObjects.Container;
  private callbacks: HudCallbacks;

  // Top progress banner
  private topGfx: Phaser.GameObjects.Graphics;
  private legText: Phaser.GameObjects.Text;
  private distText: Phaser.GameObjects.Text;
  private scoreText: Phaser.GameObjects.Text;
  private windBadgeText: Phaser.GameObjects.Text;
  private pauseBtn: Phaser.GameObjects.Container;
  private muteBtn: Phaser.GameObjects.Container;
  private muteLabel: Phaser.GameObjects.Text;

  // Bottom brass instrument cluster
  private panelContainer: Phaser.GameObjects.Container;
  private panelGfx: Phaser.GameObjects.Graphics;
  private tempReadout: Phaser.GameObjects.Text;
  private volReadout: Phaser.GameObjects.Text;
  private charlesFormula: Phaser.GameObjects.Text;
  private fuelReadout: Phaser.GameObjects.Text;
  private valveBadge: Phaser.GameObjects.Text;
  private pressReadout: Phaser.GameObjects.Text;
  private pressStatus: Phaser.GameObjects.Text;
  private gayLussacFormula: Phaser.GameObjects.Text;

  // Touch / Mouse diegetic brass controls
  private burnBtn: Phaser.GameObjects.Container;
  private burnGfx: Phaser.GameObjects.Graphics;
  private burnLabel: Phaser.GameObjects.Text;
  private ventBtn: Phaser.GameObjects.Container;
  private ventGfx: Phaser.GameObjects.Graphics;
  private trimLeftBtn: Phaser.GameObjects.Container;
  private trimRightBtn: Phaser.GameObjects.Container;

  // Active pointer input state
  public pointerBurner = false;
  public pointerVent = false;
  public pointerTrimLeft = false;
  public pointerTrimRight = false;

  // Banner alert toast
  private alertText: Phaser.GameObjects.Text;
  private alertTimer = 0;

  // Cached layout metrics
  private viewW = 1280;
  private viewH = 720;
  private panelScale = 1;
  private flashPhase = 0;

  constructor(scene: Phaser.Scene, callbacks: HudCallbacks) {
    this.scene = scene;
    this.callbacks = callbacks;

    this.root = scene.add.container(0, 0).setDepth(50);

    // --- TOP STRIP ---
    this.topGfx = scene.add.graphics();
    this.root.add(this.topGfx);

    this.legText = scene.add
      .text(0, 0, 'LEG 1 · EMERALD VALLEY', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#f8e7c2',
        stroke: '#2b1b0e',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    this.distText = scene.add
      .text(0, 0, '0m / 4800m', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffe8a8',
      })
      .setOrigin(0.5, 0.5);

    this.scoreText = scene.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fff6de',
      })
      .setOrigin(1, 0.5);

    this.windBadgeText = scene.add
      .text(0, 0, 'CALM AIR', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#d8f3ff',
      })
      .setOrigin(0, 0.5);

    this.root.add([this.legText, this.distText, this.scoreText, this.windBadgeText]);

    // Mute & Pause brass buttons (top-right)
    this.muteLabel = scene.add
      .text(0, 0, 'SFX', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f9e7be',
      })
      .setOrigin(0.5);
    this.muteBtn = this.createMiniBrassButton(this.muteLabel, () => this.callbacks.onToggleMute());

    const pauseTxt = scene.add
      .text(0, 0, 'II', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#f9e7be',
      })
      .setOrigin(0.5);
    this.pauseBtn = this.createMiniBrassButton(pauseTxt, () => this.callbacks.onTogglePause());
    this.root.add([this.muteBtn, this.pauseBtn]);

    // Zone / pickup alert banner
    this.alertText = scene.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#fff3cf',
        stroke: '#251509',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setAlpha(0);
    this.root.add(this.alertText);

    // --- BOTTOM BRASS INSTRUMENT CLUSTER ---
    this.panelContainer = scene.add.container(0, 0);
    this.panelGfx = scene.add.graphics();
    this.panelContainer.add(this.panelGfx);

    this.charlesFormula = scene.add
      .text(-168, -50, 'CHARLES  V₁/T₁ = V₂/T₂', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#e8c98a',
      })
      .setOrigin(0.5);

    this.tempReadout = scene.add
      .text(-168, -2, '350 K', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fff4d4',
        stroke: '#24140a',
        strokeThickness: 2,
      })
      .setOrigin(0.5);

    this.volReadout = scene.add
      .text(-168, 17, '117 m³', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffd580',
      })
      .setOrigin(0.5);

    this.fuelReadout = scene.add
      .text(0, -14, 'PROPANE 100%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffebb8',
      })
      .setOrigin(0.5);

    this.valveBadge = scene.add
      .text(0, 26, 'VALVE Mk.I · 1.0x', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f5d27a',
      })
      .setOrigin(0.5);

    this.gayLussacFormula = scene.add
      .text(168, -50, 'GAY-LUSSAC  P₁/T₁ = P₂/T₂', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#e8c98a',
      })
      .setOrigin(0.5);

    this.pressReadout = scene.add
      .text(168, -2, '155 kPa', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fff4d4',
        stroke: '#24140a',
        strokeThickness: 2,
      })
      .setOrigin(0.5);

    this.pressStatus = scene.add
      .text(168, 17, 'SAFE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#9bf0a8',
      })
      .setOrigin(0.5);

    this.panelContainer.add([
      this.charlesFormula,
      this.tempReadout,
      this.volReadout,
      this.fuelReadout,
      this.valveBadge,
      this.gayLussacFormula,
      this.pressReadout,
      this.pressStatus,
    ]);
    this.root.add(this.panelContainer);

    // --- DIEGETIC BRASS TOUCH / CLICK CONTROLS ---
    this.burnGfx = scene.add.graphics();
    this.burnLabel = scene.add
      .text(0, 0, isTouchPrimary() ? 'BURN' : 'BURN\n[SPACE]', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        align: 'center',
        color: '#fff6da',
        stroke: '#3a1608',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.burnBtn = this.createHoldButton(84, 72, this.burnGfx, this.burnLabel, (down) => {
      this.pointerBurner = down;
    });

    this.ventGfx = scene.add.graphics();
    const ventLabel = scene.add
      .text(0, 0, isTouchPrimary() ? 'VENT' : 'VENT [S]', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#d9f4ff',
        stroke: '#102938',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.ventBtn = this.createHoldButton(76, 44, this.ventGfx, ventLabel, (down) => {
      this.pointerVent = down;
    });

    const leftGfx = scene.add.graphics();
    this.drawTrimButton(leftGfx, false);
    const leftTxt = scene.add
      .text(0, 0, '◀', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#fbe6b6',
      })
      .setOrigin(0.5);
    this.trimLeftBtn = this.createHoldButton(52, 52, leftGfx, leftTxt, (down) => {
      this.pointerTrimLeft = down;
      this.drawTrimButton(leftGfx, down);
    });

    const rightGfx = scene.add.graphics();
    this.drawTrimButton(rightGfx, false);
    const rightTxt = scene.add
      .text(0, 0, '▶', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#fbe6b6',
      })
      .setOrigin(0.5);
    this.trimRightBtn = this.createHoldButton(52, 52, rightGfx, rightTxt, (down) => {
      this.pointerTrimRight = down;
      this.drawTrimButton(rightGfx, down);
    });

    this.root.add([this.burnBtn, this.ventBtn, this.trimLeftBtn, this.trimRightBtn]);
    this.root.setScrollFactor(0, 0, true);
  }

  private createMiniBrassButton(
    label: Phaser.GameObjects.Text,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(0, 0);
    const bg = this.scene.add.graphics();
    bg.fillStyle(0x3a2414, 0.9);
    bg.fillRoundedRect(-24, -20, 48, 40, 10);
    bg.lineStyle(2, 0xd8a852, 0.95);
    bg.strokeRoundedRect(-24, -20, 48, 40, 10);
    c.add([bg, label]);

    const hit = new Phaser.Geom.Rectangle(-24, -20, 48, 40);
    c.setInteractive(hit, Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', () => onClick());
    c.setScrollFactor(0, 0, true);
    return c;
  }

  private createHoldButton(
    w: number,
    h: number,
    gfx: Phaser.GameObjects.Graphics,
    label: Phaser.GameObjects.Text,
    onState: (down: boolean) => void
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(0, 0);
    c.add([gfx, label]);
    const hit = new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h);
    c.setInteractive(hit, Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', () => onState(true));
    c.on('pointerup', () => onState(false));
    c.on('pointerout', () => onState(false));
    c.setScrollFactor(0, 0, true);
    return c;
  }

  private drawTrimButton(gfx: Phaser.GameObjects.Graphics, active: boolean): void {
    gfx.clear();
    gfx.fillStyle(active ? 0x8a5824 : 0x382314, 0.88);
    gfx.fillRoundedRect(-26, -26, 52, 52, 12);
    gfx.lineStyle(2.5, active ? 0xffdf8b : 0xcfa04c, 0.95);
    gfx.strokeRoundedRect(-26, -26, 52, 52, 12);
  }

  public showAlert(message: string, color = '#fff3cf', duration = 2.0): void {
    this.alertText.setText(message);
    this.alertText.setColor(color);
    this.alertText.setAlpha(1);
    this.alertTimer = duration;
  }

  public setMutedVisual(muted: boolean): void {
    this.muteLabel.setText(muted ? 'MUTE' : 'SFX');
    this.muteLabel.setColor(muted ? '#f29b9b' : '#f9e7be');
  }

  public layout(width: number, height: number): void {
    this.viewW = width;
    this.viewH = height;

    const compact = height < 480 || width < 760;
    this.panelScale = compact ? Math.min(0.84, (width - 250) / 510) : Math.min(1.0, (width - 260) / 520);
    this.panelScale = Math.max(0.62, this.panelScale);

    // Top bar layout (centered, safely clear of top-left host menu)
    const topY = compact ? 24 : 30;
    const barW = Math.min(width - 210, compact ? 420 : 540);
    const barX = width * 0.5;

    this.legText.setPosition(barX, topY - 8);
    this.legText.setFontSize(compact ? '13px' : '15px');
    this.distText.setPosition(barX, topY + 12);
    this.distText.setFontSize(compact ? '12px' : '14px');

    this.windBadgeText.setPosition(barX - barW * 0.46, topY + 2);
    this.windBadgeText.setFontSize(compact ? '11px' : '13px');
    this.scoreText.setPosition(barX + barW * 0.46, topY + 2);
    this.scoreText.setFontSize(compact ? '12px' : '14px');

    this.pauseBtn.setPosition(width - 36, topY + 2);
    this.muteBtn.setPosition(width - 92, topY + 2);

    this.alertText.setPosition(width * 0.5, topY + (compact ? 48 : 64));

    // Bottom brass instrument cluster
    const panelY = height - (compact ? 52 : 66);
    this.panelContainer.setPosition(width * 0.5, panelY);
    this.panelContainer.setScale(this.panelScale);

    // Controls: bottom-left trim, bottom-right burn + vent
    const ctrlScale = compact ? 0.88 : 1.0;
    this.trimLeftBtn.setScale(ctrlScale).setPosition(44, height - (compact ? 42 : 52));
    this.trimRightBtn.setScale(ctrlScale).setPosition(104, height - (compact ? 42 : 52));

    this.burnBtn.setScale(ctrlScale).setPosition(width - 60, height - (compact ? 48 : 58));
    this.ventBtn
      .setScale(ctrlScale)
      .setPosition(width - 60, height - (compact ? 106 : 126));
  }

  public update(
    state: GasPhysicsState,
    distanceM: number,
    totalDistanceM: number,
    score: number,
    dt: number
  ): void {
    this.flashPhase += dt * 10;

    // Update top strip
    const compact = this.viewH < 480 || this.viewW < 760;
    const topY = compact ? 24 : 30;
    const barW = Math.min(this.viewW - 210, compact ? 420 : 540);
    const barX = this.viewW * 0.5;
    const progress = Math.max(0, Math.min(1, distanceM / totalDistanceM));

    this.topGfx.clear();
    // Ornate dark-mahogany & brass top plaque
    this.topGfx.fillStyle(0x28190e, 0.84);
    this.topGfx.fillRoundedRect(barX - barW / 2, topY - 22, barW, 46, 12);
    this.topGfx.lineStyle(2, 0xd8a852, 0.92);
    this.topGfx.strokeRoundedRect(barX - barW / 2, topY - 22, barW, 46, 12);

    // Course progress track
    const trackW = barW * 0.42;
    const trackX = barX - trackW / 2;
    const trackY = topY + 21;
    this.topGfx.fillStyle(0x18100a, 0.95);
    this.topGfx.fillRoundedRect(trackX, trackY - 3, trackW, 6, 3);
    this.topGfx.fillStyle(0xf5b947, 1);
    this.topGfx.fillRoundedRect(trackX, trackY - 3, Math.max(4, trackW * progress), 6, 3);

    this.legText.setText(getLegNameForDistance(distanceM));
    this.distText.setText(`${Math.round(distanceM)}m / ${totalDistanceM}m`);
    this.scoreText.setText(`SCORE ${Math.round(score)}`);

    // Wind / Cold Front badge
    if (state.inColdFront) {
      this.windBadgeText.setText(`❄ ${Math.round(state.ambientTempK)}K FRONT`);
      this.windBadgeText.setColor('#8de2ff');
    } else if (state.windX > 15) {
      this.windBadgeText.setText(`GALE ▶▶ +${Math.round(state.windX)}`);
      this.windBadgeText.setColor('#a7f5c2');
    } else if (state.windX < -15) {
      this.windBadgeText.setText(`◀◀ GALE ${Math.round(state.windX)}`);
      this.windBadgeText.setColor('#ffb885');
    } else {
      this.windBadgeText.setText(`AIR ${Math.round(state.ambientTempK)}K`);
      this.windBadgeText.setColor('#e4ecf5');
    }

    // Fade alert toast
    if (this.alertTimer > 0) {
      this.alertTimer -= dt;
      if (this.alertTimer < 0.45) {
        this.alertText.setAlpha(Math.max(0, this.alertTimer / 0.45));
      }
    }

    // --- DRAW BRASS INSTRUMENT CLUSTER ---
    const g = this.panelGfx;
    g.clear();

    // Base mahogany & brass instrument deck
    g.fillStyle(0x28180d, 0.88);
    g.fillRoundedRect(-264, -62, 528, 118, 16);
    g.lineStyle(3, 0xd9a64e, 0.95);
    g.strokeRoundedRect(-264, -62, 528, 118, 16);
    g.lineStyle(1, 0x6b4720, 0.9);
    g.strokeRoundedRect(-258, -56, 516, 106, 12);

    // 1. LEFT DIAL: Charles's Law (Envelope Temp K & Volume m^3)
    const tempNorm = Phaser.Math.Clamp((state.tempEnvK - T_ENV_MIN) / (T_ENV_MAX - T_ENV_MIN), 0, 1);
    const liftPositive = state.volumeM3 >= V_NEUTRAL;
    const tempColor =
      state.tempEnvK < 310 ? 0x56c8ff : state.tempEnvK < 365 ? 0xf5c04f : 0xff7b38;

    this.drawBrassDial(g, -168, 6, 43, tempNorm, tempColor, false, 0.52);
    this.tempReadout.setText(`${Math.round(state.tempEnvK)} K`);
    this.tempReadout.setColor(state.tempEnvK < 310 ? '#9de6ff' : '#fff4d4');
    this.volReadout.setText(`${state.volumeM3.toFixed(0)} m³ ${liftPositive ? '▲' : '▼'}`);
    this.volReadout.setColor(liftPositive ? '#ffd97d' : '#8fd6ff');

    // 2. CENTER: Propane Fuel Bar & Valve Tier
    const fuelNorm = Phaser.Math.Clamp(state.fuel / 100, 0, 1);
    const fuelColor = fuelNorm < 0.22 ? 0xff4e42 : fuelNorm < 0.45 ? 0xf5a631 : 0xf4c752;
    g.fillStyle(0x160e08, 0.95);
    g.fillRoundedRect(-64, -2, 128, 16, 6);
    g.fillStyle(fuelColor, 1);
    g.fillRoundedRect(-62, 0, Math.max(0, 124 * fuelNorm), 12, 5);
    g.lineStyle(1.5, 0xc79543, 0.95);
    g.strokeRoundedRect(-64, -2, 128, 16, 6);

    this.fuelReadout.setText(`PROPANE ${Math.round(state.fuel)}%`);
    this.fuelReadout.setColor(fuelNorm < 0.22 ? '#ff8b82' : '#ffebb8');

    const roman = ['I', 'II', 'III', 'IV'][Math.min(3, Math.max(0, state.valveTier - 1))];
    const eff = (1 + (state.valveTier - 1) * 0.25).toFixed(2);
    this.valveBadge.setText(`VALVE Mk.${roman} · ${eff}x`);

    // 3. RIGHT DIAL: Gay-Lussac's Law (Rigid Tank Pressure kPa)
    const pMin = 115;
    const pNorm = Phaser.Math.Clamp((state.pressureKPa - pMin) / (P_REDLINE_KPA - pMin), 0, 1);
    const isWarn = state.pressureKPa >= P_WARN_KPA;
    const isDanger = state.pressureKPa >= P_REDLINE_KPA - 14;
    const flashOn = isWarn && Math.sin(this.flashPhase * (isDanger ? 2.1 : 1.2)) > 0;
    const pressColor = isWarn ? (flashOn ? 0xff2b2b : 0xff7043) : pNorm > 0.58 ? 0xf5b942 : 0x6de08d;

    this.drawBrassDial(g, 168, 6, 43, pNorm, pressColor, flashOn, (P_WARN_KPA - pMin) / (P_REDLINE_KPA - pMin));
    this.pressReadout.setText(`${Math.round(state.pressureKPa)} kPa`);
    this.pressReadout.setColor(isWarn ? (flashOn ? '#ff4a4a' : '#ffcf9e') : '#fff4d4');
    this.pressStatus.setText(isDanger ? 'REDLINE!' : isWarn ? 'HIGH P!' : 'SAFE');
    this.pressStatus.setColor(isWarn ? '#ff6464' : '#9bf0a8');

    // Update Burn & Vent brass button visuals
    this.drawBurnButton(state.burnerOn, state.fuel > 0);
    this.drawVentButton(state.venting, isWarn);
  }

  private drawBrassDial(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    radius: number,
    norm: number,
    arcColor: number,
    flashRed: boolean,
    markerNorm: number
  ): void {
    // Glowing danger halo behind dial if near redline
    if (flashRed) {
      g.fillStyle(0xff2222, 0.34);
      g.fillCircle(cx, cy, radius + 9);
    }

    // Dial face
    g.fillStyle(flashRed ? 0x451212 : 0x1b120b, 0.95);
    g.fillCircle(cx, cy, radius);
    g.lineStyle(3, flashRed ? 0xff4c4c : 0xdba952, 1);
    g.strokeCircle(cx, cy, radius);

    // Gauge arc from 140 deg to 400 deg (260 deg sweep)
    const startRad = Phaser.Math.DegToRad(140);
    const sweepRad = Phaser.Math.DegToRad(260);
    const endRad = startRad + sweepRad * Math.max(0.02, norm);

    // Background track
    g.lineStyle(6, 0x3d2a18, 0.9);
    g.beginPath();
    g.arc(cx, cy, radius - 7, startRad, startRad + sweepRad, false);
    g.strokePath();

    // Active glowing arc
    g.lineStyle(6, arcColor, 1);
    g.beginPath();
    g.arc(cx, cy, radius - 7, startRad, endRad, false);
    g.strokePath();

    // Threshold tick mark (Neutral lift or Redline warning)
    const mRad = startRad + sweepRad * markerNorm;
    const ix = cx + Math.cos(mRad) * (radius - 12);
    const iy = cy + Math.sin(mRad) * (radius - 12);
    const ox = cx + Math.cos(mRad) * (radius - 2);
    const oy = cy + Math.sin(mRad) * (radius - 2);
    g.lineStyle(2, 0xffffff, 0.9);
    g.beginPath();
    g.moveTo(ix, iy);
    g.lineTo(ox, oy);
    g.strokePath();
  }

  private drawBurnButton(active: boolean, hasFuel: boolean): void {
    const g = this.burnGfx;
    g.clear();
    const fill = !hasFuel ? 0x3b3330 : active ? 0xd4521e : 0x7c2f14;
    const stroke = !hasFuel ? 0x776d66 : active ? 0xffe082 : 0xe0a84b;
    g.fillStyle(fill, 0.94);
    g.fillRoundedRect(-42, -36, 84, 72, 16);
    g.lineStyle(3, stroke, 1);
    g.strokeRoundedRect(-42, -36, 84, 72, 16);
    if (active && hasFuel) {
      g.lineStyle(2, 0xffb84d, 0.55);
      g.strokeRoundedRect(-46, -40, 92, 80, 18);
    }
  }

  private drawVentButton(active: boolean, urgent: boolean): void {
    const g = this.ventGfx;
    g.clear();
    const fill = active ? 0x2c6f8a : urgent ? 0x5c2323 : 0x203542;
    const stroke = active ? 0x99ebff : urgent ? 0xff6e6e : 0x89bfd6;
    g.fillStyle(fill, 0.92);
    g.fillRoundedRect(-38, -22, 76, 44, 12);
    g.lineStyle(2, stroke, 1);
    g.strokeRoundedRect(-38, -22, 76, 44, 12);
  }

  public destroy(): void {
    this.root.destroy(true);
  }
}
