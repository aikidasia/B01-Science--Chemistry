import Phaser from 'phaser';
import {
  AMBIENT_TEMP_C,
  computeReactionPhysics,
  getActivator,
  getOrder,
  getPouchMaterial,
  getReagent,
} from '../data/chemistry';
import type { LabSimulation } from '../systems/simulation';
import type { LabSnapshot } from '../types';

interface SnowFlake {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
}

interface LabParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
}

interface SpillBlob {
  ox: number;
  oy: number;
  rx: number;
  ry: number;
  color: number;
}

export class LabScene extends Phaser.Scene {
  private sim!: LabSimulation;
  private bgImage!: Phaser.GameObjects.Image;
  private snowGfx!: Phaser.GameObjects.Graphics;
  private benchGfx!: Phaser.GameObjects.Graphics;
  private pouchGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private thermalGfx!: Phaser.GameObjects.Graphics;
  private alarmGfx!: Phaser.GameObjects.Graphics;

  private pouchLabel!: Phaser.GameObjects.Text;
  private thermalTempText!: Phaser.GameObjects.Text;
  private heatFlowText!: Phaser.GameObjects.Text;
  private pouchHitZone!: Phaser.GameObjects.Zone;

  private centerX = 640;
  private benchY = 470;
  private pouchScale = 1;

  private snowFlakes: SnowFlake[] = [];
  private particles: LabParticle[] = [];
  private spillBlobs: SpillBlob[] = [];

  private dropOffsetY = 0;
  private squashX = 1;
  private squashY = 1;
  private pouchShake = 0;
  private shockwaveRadius = 0;
  private shockwaveAlpha = 0;
  private elapsed = 0;

  private onResizeBound?: () => void;
  private onReagentAdded?: () => void;
  private onPouchSealed?: () => void;
  private onReactionStarted?: () => void;
  private onDropProgress?: (p: number) => void;
  private onDropImpact?: () => void;
  private onLeak?: () => void;
  private onLeakCleared?: () => void;
  private onBenchReset?: () => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  public attachSimulation(sim: LabSimulation): void {
    this.sim = sim;
  }

  public preload(): void {
    this.load.image('alpine_lab', 'assets/backgrounds/alpine_lab.png');
  }

  public create(): void {
    this.particles = [];
    this.spillBlobs = [];
    this.dropOffsetY = 0;
    this.squashX = 1;
    this.squashY = 1;
    this.pouchShake = 0;
    this.shockwaveRadius = 0;
    this.shockwaveAlpha = 0;

    this.bgImage = this.add.image(0, 0, 'alpine_lab').setOrigin(0.5, 0.5).setDepth(0);
    this.snowGfx = this.add.graphics().setDepth(1);
    this.benchGfx = this.add.graphics().setDepth(2);
    this.pouchGfx = this.add.graphics().setDepth(4);
    this.fxGfx = this.add.graphics().setDepth(5);
    this.thermalGfx = this.add.graphics().setDepth(6);
    this.alarmGfx = this.add.graphics().setDepth(8);

    this.pouchLabel = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f8fafc',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(5);

    this.thermalTempText = this.add
      .text(0, 0, '20.0°C', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#e2e8f0',
        backgroundColor: 'rgba(11, 18, 32, 0.82)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(7);

    this.heatFlowText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#38bdf8',
        backgroundColor: 'rgba(11, 18, 32, 0.8)',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(7);

    this.pouchHitZone = this.add
      .zone(0, 0, 190, 220)
      .setInteractive({ useHandCursor: true })
      .setDepth(9);

    this.pouchHitZone.on('pointerdown', () => {
      if (!this.sim) return;
      const snap = this.sim.getSnapshot();
      if (snap.screen === 'playing') {
        this.sim.advanceBenchAction();
      }
    });

    this.initSnow();
    this.layout();

    this.onResizeBound = () => this.layout();
    this.scale.on('resize', this.onResizeBound);

    if (this.sim) {
      this.bindSimEvents();
    }

    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      this.unbindSimEvents();
    });
  }

  private bindSimEvents(): void {
    this.onReagentAdded = () => {
      const snap = this.sim.getSnapshot();
      const reagent = getReagent(snap.config.reagentId);
      for (let i = 0; i < 18; i++) {
        this.particles.push({
          x: this.centerX + Phaser.Math.Between(-24, 24),
          y: this.benchY - 125 * this.pouchScale + Phaser.Math.Between(-20, 0),
          vx: Phaser.Math.FloatBetween(-25, 25),
          vy: Phaser.Math.FloatBetween(60, 130),
          r: Phaser.Math.FloatBetween(2.5, 4.5),
          color: reagent.color,
          alpha: 0.95,
          life: 0,
          maxLife: Phaser.Math.FloatBetween(0.45, 0.75),
          gravity: 260,
        });
      }
      this.squashX = 1.06;
      this.squashY = 0.94;
    };

    this.onPouchSealed = () => {
      this.squashX = 0.94;
      this.squashY = 1.06;
      for (let i = 0; i < 14; i++) {
        this.particles.push({
          x: this.centerX + Phaser.Math.Between(-65, 65) * this.pouchScale,
          y: this.benchY - 102 * this.pouchScale,
          vx: Phaser.Math.FloatBetween(-40, 40),
          vy: Phaser.Math.FloatBetween(-50, -15),
          r: Phaser.Math.FloatBetween(2, 3.5),
          color: 0x7dd3fc,
          alpha: 0.85,
          life: 0,
          maxLife: 0.45,
          gravity: -20,
        });
      }
    };

    this.onReactionStarted = () => {
      this.pouchShake = 0.25;
      const snap = this.sim.getSnapshot();
      const reagent = getReagent(snap.config.reagentId);
      const col = reagent.type === 'endothermic' ? 0x38bdf8 : 0xfb923c;
      for (let i = 0; i < 24; i++) {
        const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
        const spd = Phaser.Math.FloatBetween(35, 110);
        this.particles.push({
          x: this.centerX,
          y: this.benchY - 40 * this.pouchScale,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: Phaser.Math.FloatBetween(2.5, 5),
          color: col,
          alpha: 0.9,
          life: 0,
          maxLife: 0.6,
          gravity: 0,
        });
      }
    };

    this.onDropProgress = (p: number) => {
      const snap = this.sim.getSnapshot();
      const order = getOrder(snap.activeOrderId);
      const maxLift = Math.min(185, (90 + order.dropHeightM * 22) * this.pouchScale);

      if (p < 0.36) {
        // Hoist up smoothly
        const u = p / 0.36;
        const eased = 1 - (1 - u) * (1 - u);
        this.dropOffsetY = -maxLift * eased;
      } else if (p < 0.62) {
        // Free-fall acceleration
        const u = (p - 0.36) / 0.26;
        this.dropOffsetY = -maxLift * (1 - u * u);
      } else {
        // Elastic bounce and settle
        const u = (p - 0.62) / 0.38;
        this.dropOffsetY = -Math.abs(Math.sin(u * Math.PI * 1.6)) * 22 * (1 - u);
      }
    };

    this.onDropImpact = () => {
      this.squashX = 1.24;
      this.squashY = 0.76;
      this.shockwaveRadius = 12;
      this.shockwaveAlpha = 0.9;
      this.cameras.main.shake(160, 0.0045);
      for (let i = 0; i < 16; i++) {
        this.particles.push({
          x: this.centerX + Phaser.Math.Between(-50, 50) * this.pouchScale,
          y: this.benchY + 46 * this.pouchScale,
          vx: Phaser.Math.FloatBetween(-120, 120),
          vy: Phaser.Math.FloatBetween(-90, -20),
          r: Phaser.Math.FloatBetween(2.5, 4.5),
          color: 0xe2e8f0,
          alpha: 0.85,
          life: 0,
          maxLife: 0.45,
          gravity: 220,
        });
      }
    };

    this.onLeak = () => {
      this.dropOffsetY = 0;
      this.cameras.main.shake(280, 0.008);
      const snap = this.sim.getSnapshot();
      const reagent = getReagent(snap.config.reagentId);
      const spillColor = reagent.type === 'endothermic' ? 0x0ea5e9 : 0xf97316;
      this.spillBlobs = [];
      for (let i = 0; i < 9; i++) {
        this.spillBlobs.push({
          ox: Phaser.Math.FloatBetween(-120, 120),
          oy: Phaser.Math.FloatBetween(20, 75),
          rx: Phaser.Math.FloatBetween(18, 48),
          ry: Phaser.Math.FloatBetween(8, 18),
          color: i % 3 === 0 ? 0xf43f5e : spillColor,
        });
      }
      for (let i = 0; i < 36; i++) {
        this.particles.push({
          x: this.centerX + Phaser.Math.Between(-20, 20),
          y: this.benchY,
          vx: Phaser.Math.FloatBetween(-190, 190),
          vy: Phaser.Math.FloatBetween(-160, -30),
          r: Phaser.Math.FloatBetween(3, 6.5),
          color: i % 2 === 0 ? spillColor : 0xf43f5e,
          alpha: 0.95,
          life: 0,
          maxLife: Phaser.Math.FloatBetween(0.55, 0.95),
          gravity: 320,
        });
      }
    };

    this.onLeakCleared = () => {
      this.spillBlobs = [];
      this.dropOffsetY = 0;
    };

    this.onBenchReset = () => {
      this.spillBlobs = [];
      this.dropOffsetY = 0;
      this.squashX = 1;
      this.squashY = 1;
    };

    this.sim.on('reagentAdded', this.onReagentAdded);
    this.sim.on('pouchSealed', this.onPouchSealed);
    this.sim.on('reactionStarted', this.onReactionStarted);
    this.sim.on('dropTestProgress', this.onDropProgress);
    this.sim.on('dropTestImpact', this.onDropImpact);
    this.sim.on('chemicalLeak', this.onLeak);
    this.sim.on('leakCleared', this.onLeakCleared);
    this.sim.on('benchReset', this.onBenchReset);
  }

  private unbindSimEvents(): void {
    if (!this.sim) return;
    if (this.onReagentAdded) this.sim.off('reagentAdded', this.onReagentAdded);
    if (this.onPouchSealed) this.sim.off('pouchSealed', this.onPouchSealed);
    if (this.onReactionStarted) this.sim.off('reactionStarted', this.onReactionStarted);
    if (this.onDropProgress) this.sim.off('dropTestProgress', this.onDropProgress);
    if (this.onDropImpact) this.sim.off('dropTestImpact', this.onDropImpact);
    if (this.onLeak) this.sim.off('chemicalLeak', this.onLeak);
    if (this.onLeakCleared) this.sim.off('leakCleared', this.onLeakCleared);
    if (this.onBenchReset) this.sim.off('benchReset', this.onBenchReset);
  }

  private initSnow(): void {
    this.snowFlakes = [];
    for (let i = 0; i < 42; i++) {
      this.snowFlakes.push({
        x: Math.random(),
        y: Math.random(),
        r: Phaser.Math.FloatBetween(1.4, 3.2),
        vx: Phaser.Math.FloatBetween(-0.015, 0.012),
        vy: Phaser.Math.FloatBetween(0.025, 0.06),
        alpha: Phaser.Math.FloatBetween(0.35, 0.8),
      });
    }
  }

  private layout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    if (this.bgImage) {
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    // Position centerpiece pouch in the clear center zone between side panels & above bottom dock
    const compact = w <= 860 || h <= 460;
    this.centerX = compact ? w * 0.31 : w * 0.485;
    this.benchY = compact ? h * 0.5 : h * 0.62;
    this.pouchScale = compact
      ? Math.max(0.48, Math.min(0.62, h / 660))
      : Math.max(0.62, Math.min(1.08, Math.min(w / 1150, h / 660)));

    if (this.pouchHitZone) {
      this.pouchHitZone.setPosition(this.centerX, this.benchY - 24 * this.pouchScale);
      this.pouchHitZone.setSize(190 * this.pouchScale, 210 * this.pouchScale);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;

    if (this.sim) {
      this.sim.step(dt);
    }

    // Spring-recover pouch squash & shake
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 10);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 10);
    this.pouchShake = Math.max(0, this.pouchShake - dt);

    if (this.shockwaveAlpha > 0) {
      this.shockwaveRadius += dt * 260;
      this.shockwaveAlpha = Math.max(0, this.shockwaveAlpha - dt * 2.2);
    }

    const snap = this.sim ? this.sim.getSnapshot() : null;
    this.updateSnow(dt);
    this.updateParticles(dt, snap);
    this.drawBenchRig(snap);
    this.drawPouch(snap);
    this.drawThermalOverlay(snap);
    this.drawAlarmOverlay(snap);
  }

  private updateSnow(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.snowGfx.clear();

    // Constrain snow to the alpine window region in the upper center
    const winX = w * 0.22;
    const winY = h * 0.1;
    const winW = w * 0.56;
    const winH = h * 0.44;

    for (const s of this.snowFlakes) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.y > 1) {
        s.y = 0;
        s.x = Math.random();
      }
      if (s.x < 0) s.x = 1;
      if (s.x > 1) s.x = 0;

      this.snowGfx.fillStyle(0xffffff, s.alpha);
      this.snowGfx.fillCircle(winX + s.x * winW, winY + s.y * winH, s.r);
    }
  }

  private updateParticles(dt: number, snap: LabSnapshot | null): void {
    // Emit ambient thermal vapor/frost or leak fumes
    if (snap && snap.screen === 'playing') {
      if (snap.leakActive && Math.random() < 0.35) {
        this.particles.push({
          x: this.centerX + Phaser.Math.FloatBetween(-85, 85) * this.pouchScale,
          y: this.benchY + 38 * this.pouchScale,
          vx: Phaser.Math.FloatBetween(-12, 12),
          vy: Phaser.Math.FloatBetween(-55, -25),
          r: Phaser.Math.FloatBetween(3, 6),
          color: 0xf43f5e,
          alpha: 0.6,
          life: 0,
          maxLife: 0.9,
          gravity: -15,
        });
      } else if (
        (snap.phase === 'reacting' || snap.phase === 'ready_drop') &&
        Math.abs(snap.currentTempC - AMBIENT_TEMP_C) > 6 &&
        Math.random() < 0.25
      ) {
        const isCold = snap.currentTempC < AMBIENT_TEMP_C;
        this.particles.push({
          x: this.centerX + Phaser.Math.FloatBetween(-60, 60) * this.pouchScale,
          y: this.benchY + this.dropOffsetY + Phaser.Math.FloatBetween(-65, 25) * this.pouchScale,
          vx: Phaser.Math.FloatBetween(-10, 10),
          vy: isCold ? Phaser.Math.FloatBetween(12, 32) : Phaser.Math.FloatBetween(-45, -18),
          r: Phaser.Math.FloatBetween(2, 4.2),
          color: isCold ? 0x7dd3fc : 0xfdba74,
          alpha: 0.55,
          life: 0,
          maxLife: 0.85,
          gravity: isCold ? 12 : -18,
        });
      }
    }

    this.fxGfx.clear();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = p.alpha * (1 - p.life / p.maxLife);
      this.fxGfx.fillStyle(p.color, a);
      this.fxGfx.fillCircle(p.x, p.y, p.r);
    }

    // Impact shockwave ring
    if (this.shockwaveAlpha > 0) {
      this.fxGfx.lineStyle(3, 0x38bdf8, this.shockwaveAlpha);
      this.fxGfx.strokeEllipse(
        this.centerX,
        this.benchY + 52 * this.pouchScale,
        this.shockwaveRadius * 2,
        this.shockwaveRadius * 0.42
      );
    }
  }

  private drawBenchRig(snap: LabSnapshot | null): void {
    this.benchGfx.clear();
    const s = this.pouchScale;
    const cx = this.centerX;
    const plateY = this.benchY + 56 * s;

    // Steel drop-test anvil / impact plate on the lab bench
    this.benchGfx.fillStyle(0x0f172a, 0.85);
    this.benchGfx.fillRoundedRect(cx - 120 * s, plateY - 10 * s, 240 * s, 28 * s, 8 * s);
    this.benchGfx.lineStyle(2, 0x475569, 0.9);
    this.benchGfx.strokeRoundedRect(cx - 120 * s, plateY - 10 * s, 240 * s, 28 * s, 8 * s);

    // Subtle vertical drop height gauge rail behind pouch
    this.benchGfx.lineStyle(2, 0x64748b, 0.45);
    this.benchGfx.beginPath();
    this.benchGfx.moveTo(cx - 98 * s, plateY - 10 * s);
    this.benchGfx.lineTo(cx - 98 * s, plateY - 210 * s);
    this.benchGfx.strokePath();

    // Tick marks along height rail
    for (let i = 1; i <= 5; i++) {
      const ty = plateY - 10 * s - i * 38 * s;
      this.benchGfx.lineStyle(1.5, 0x94a3b8, 0.55);
      this.benchGfx.beginPath();
      this.benchGfx.moveTo(cx - 104 * s, ty);
      this.benchGfx.lineTo(cx - 90 * s, ty);
      this.benchGfx.strokePath();
    }

    // Chemical spill puddles on bench if leaked
    if (snap?.leakActive && this.spillBlobs.length > 0) {
      for (const b of this.spillBlobs) {
        const pulse = 1 + 0.04 * Math.sin(this.elapsed * 7 + b.ox);
        this.benchGfx.fillStyle(b.color, 0.72);
        this.benchGfx.fillEllipse(
          cx + b.ox * s,
          this.benchY + b.oy * s,
          b.rx * 2 * s * pulse,
          b.ry * 2 * s * pulse
        );
      }
    }
  }

  private drawPouch(snap: LabSnapshot | null): void {
    this.pouchGfx.clear();
    if (!snap) return;

    const s = this.pouchScale;
    const reagent = getReagent(snap.config.reagentId);
    const activator = getActivator(snap.config.activatorId);
    const pouchMat = getPouchMaterial(snap.config.pouchId);

    const shakeX =
      this.pouchShake > 0 ? Math.sin(this.elapsed * 55) * 6 * this.pouchShake * s : 0;
    const cx = this.centerX + shakeX;
    const cy = this.benchY - 26 * s + this.dropOffsetY;

    const baseW = 148 * s * this.squashX;
    const baseH = 164 * s * this.squashY;
    const left = cx - baseW / 2;
    const top = cy - baseH / 2;

    // Ground shadow on steel plate
    const shadowScale = Math.max(0.35, 1 + this.dropOffsetY / 260);
    this.pouchGfx.fillStyle(0x020617, 0.45 * shadowScale);
    this.pouchGfx.fillEllipse(
      cx,
      this.benchY + 54 * s,
      baseW * 0.9 * shadowScale,
      18 * s * shadowScale
    );

    // Outer flexible pouch body
    this.pouchGfx.fillStyle(pouchMat.bodyColor, 0.94);
    this.pouchGfx.fillRoundedRect(left, top, baseW, baseH, 16 * s);

    // Subtle inner translucent chamber
    const pad = 12 * s;
    this.pouchGfx.fillStyle(0x0f172a, 0.85);
    this.pouchGfx.fillRoundedRect(
      left + pad,
      top + pad + 10 * s,
      baseW - pad * 2,
      baseH - pad * 2 - 10 * s,
      10 * s
    );

    // Reagent fill inside chamber
    const chamberH = baseH - pad * 2 - 14 * s;
    const fillH = chamberH * (0.28 + snap.config.fillRatio * 0.62);
    const fillTop = top + baseH - pad - fillH;

    // Color shifts toward icy-blue or ember-orange as reaction progresses
    let fillColor = reagent.color;
    if (snap.phase === 'reacting' || snap.phase === 'ready_drop' || snap.phase === 'dropping' || snap.phase === 'evaluated') {
      const physics = computeReactionPhysics(snap.config);
      if (physics.compatible && snap.reactionProgress > 0.25) {
        fillColor = reagent.type === 'endothermic' ? 0x38bdf8 : 0xfb923c;
      }
    }

    this.pouchGfx.fillStyle(fillColor, snap.leakActive ? 0.35 : 0.78);
    this.pouchGfx.fillRoundedRect(
      left + pad + 3 * s,
      fillTop,
      baseW - pad * 2 - 6 * s,
      fillH,
      8 * s
    );

    // Inner Activator Capsule / Disc / Vent
    if (snap.phase === 'mixing' || snap.phase === 'sealed') {
      const capY = cy - 10 * s;
      this.pouchGfx.fillStyle(activator.color, 0.92);
      if (activator.id === 'water') {
        this.pouchGfx.fillRoundedRect(cx - 24 * s, capY - 14 * s, 48 * s, 28 * s, 12 * s);
        this.pouchGfx.lineStyle(2, 0xe0f2fe, 0.9);
        this.pouchGfx.strokeRoundedRect(cx - 24 * s, capY - 14 * s, 48 * s, 28 * s, 12 * s);
      } else if (activator.id === 'click_disc') {
        this.pouchGfx.fillCircle(cx, capY, 16 * s);
        this.pouchGfx.lineStyle(2, 0xfef3c7, 0.95);
        this.pouchGfx.strokeCircle(cx, capY, 16 * s);
      } else {
        // Oxygen vent mesh
        this.pouchGfx.fillRoundedRect(cx - 26 * s, capY - 11 * s, 52 * s, 22 * s, 6 * s);
        this.pouchGfx.lineStyle(1.5, 0xf8fafc, 0.75);
        for (let vx = -18; vx <= 18; vx += 9) {
          this.pouchGfx.lineBetween(cx + vx * s, capY - 8 * s, cx + vx * s, capY + 8 * s);
        }
      }
    }

    // Pouch border & reinforced seam stitching
    const borderColor = snap.leakActive ? 0xf43f5e : pouchMat.accentColor;
    const borderWidth = pouchMat.id === 'kevlar' ? 4 : pouchMat.id === 'tpu' ? 3 : 2;
    this.pouchGfx.lineStyle(borderWidth, borderColor, 0.95);
    this.pouchGfx.strokeRoundedRect(left, top, baseW, baseH, 16 * s);

    // Top heat-seal crimp bar
    const sealed = snap.phase !== 'mixing';
    this.pouchGfx.fillStyle(sealed ? borderColor : 0x475569, sealed ? 0.9 : 0.45);
    this.pouchGfx.fillRect(left + 6 * s, top + 6 * s, baseW - 12 * s, 8 * s);

    // Torn rupture zigzag if leaked
    if (snap.leakActive) {
      this.pouchGfx.lineStyle(3.5, 0xf43f5e, 1);
      this.pouchGfx.beginPath();
      this.pouchGfx.moveTo(cx - 32 * s, cy + 16 * s);
      this.pouchGfx.lineTo(cx - 10 * s, cy + 32 * s);
      this.pouchGfx.lineTo(cx + 8 * s, cy + 18 * s);
      this.pouchGfx.lineTo(cx + 30 * s, cy + 36 * s);
      this.pouchGfx.strokePath();
    }

    // Pouch center formula label
    this.pouchLabel.setPosition(cx, cy + 38 * s);
    this.pouchLabel.setText(
      snap.leakActive
        ? 'RUPTURED'
        : `${reagent.formula} • ${Math.round(snap.config.fillRatio * 100)}%`
    );
    this.pouchLabel.setVisible(snap.screen === 'playing');
  }

  private drawThermalOverlay(snap: LabSnapshot | null): void {
    this.thermalGfx.clear();
    if (!snap || snap.screen !== 'playing' || !snap.thermalCamOn) {
      this.thermalTempText.setVisible(false);
      this.heatFlowText.setVisible(false);
      return;
    }

    const s = this.pouchScale;
    const cx = this.centerX;
    const cy = this.benchY - 26 * s + this.dropOffsetY;
    const tempDelta = snap.currentTempC - AMBIENT_TEMP_C;
    const intensity = Math.min(1, Math.abs(tempDelta) / 28);
    const isCold = tempDelta < -1;
    const isHot = tempDelta > 1;
    const thermalColor = snap.leakActive
      ? 0xf43f5e
      : isCold
        ? 0x38bdf8
        : isHot
          ? 0xfb923c
          : 0x94a3b8;

    // False-color radial thermal camera glow around pouch
    if (intensity > 0.04 || snap.leakActive) {
      const pulse = 1 + 0.05 * Math.sin(this.elapsed * 5);
      const baseAlpha = snap.leakActive ? 0.3 : 0.14 + intensity * 0.24;
      this.thermalGfx.fillStyle(thermalColor, baseAlpha * 0.5);
      this.thermalGfx.fillCircle(cx, cy, 126 * s * pulse);
      this.thermalGfx.fillStyle(thermalColor, baseAlpha);
      this.thermalGfx.fillCircle(cx, cy, 90 * s * pulse);
    }

    // Crisp FLIR viewfinder corner brackets
    const bw = 112 * s;
    const bh = 112 * s;
    const arm = 18 * s;
    this.thermalGfx.lineStyle(2.5, thermalColor, 0.9);
    // Top-left
    this.thermalGfx.lineBetween(cx - bw, cy - bh, cx - bw + arm, cy - bh);
    this.thermalGfx.lineBetween(cx - bw, cy - bh, cx - bw, cy - bh + arm);
    // Top-right
    this.thermalGfx.lineBetween(cx + bw, cy - bh, cx + bw - arm, cy - bh);
    this.thermalGfx.lineBetween(cx + bw, cy - bh, cx + bw, cy - bh + arm);
    // Bottom-left
    this.thermalGfx.lineBetween(cx - bw, cy + bh, cx - bw + arm, cy + bh);
    this.thermalGfx.lineBetween(cx - bw, cy + bh, cx - bw, cy + bh - arm);
    // Bottom-right
    this.thermalGfx.lineBetween(cx + bw, cy + bh, cx + bw - arm, cy + bh);
    this.thermalGfx.lineBetween(cx + bw, cy + bh, cx + bw, cy + bh - arm);

    // Animated Heat-Flow Arrows (INWARD for Endothermic, OUTWARD for Exothermic)
    if ((isCold || isHot) && !snap.leakActive) {
      const arrowCount = 6;
      const flowCycle = (this.elapsed * 1.15) % 1;
      for (let i = 0; i < arrowCount; i++) {
        const ang = (i / arrowCount) * Math.PI * 2 + Math.PI / 6;
        const rStart = isCold ? (128 - flowCycle * 34) * s : (84 + flowCycle * 38) * s;
        const dir = isCold ? -1 : 1;
        const ax = cx + Math.cos(ang) * rStart;
        const ay = cy + Math.sin(ang) * rStart;
        const tx = ax + Math.cos(ang) * 14 * s * dir;
        const ty = ay + Math.sin(ang) * 14 * s * dir;

        this.thermalGfx.lineStyle(2.5, thermalColor, 0.9);
        this.thermalGfx.lineBetween(ax, ay, tx, ty);

        // Arrowhead
        const headAng = Math.atan2(ty - ay, tx - ax);
        this.thermalGfx.lineBetween(
          tx,
          ty,
          tx - Math.cos(headAng - 0.55) * 7 * s,
          ty - Math.sin(headAng - 0.55) * 7 * s
        );
        this.thermalGfx.lineBetween(
          tx,
          ty,
          tx - Math.cos(headAng + 0.55) * 7 * s,
          ty - Math.sin(headAng + 0.55) * 7 * s
        );
      }
    }

    // Floating Thermal Readout & Heat-Flow Caption
    this.thermalTempText.setVisible(true);
    this.thermalTempText.setPosition(cx, cy - 126 * s);
    if (snap.leakActive) {
      const err = (Math.sin(this.elapsed * 22) * 60 + 25).toFixed(1);
      this.thermalTempText.setText(`IR ERR // ${err}°C`);
      this.thermalTempText.setColor('#fda4af');
    } else {
      this.thermalTempText.setText(`IR ${snap.currentTempC.toFixed(1)}°C`);
      this.thermalTempText.setColor(isCold ? '#38bdf8' : isHot ? '#fb923c' : '#e2e8f0');
    }

    if (isCold && !snap.leakActive) {
      this.heatFlowText.setVisible(true);
      this.heatFlowText.setPosition(cx, cy + 124 * s);
      this.heatFlowText.setText('→ HEAT ABSORBED (+ΔH ENDO) ←');
      this.heatFlowText.setColor('#38bdf8');
    } else if (isHot && !snap.leakActive) {
      this.heatFlowText.setVisible(true);
      this.heatFlowText.setPosition(cx, cy + 124 * s);
      this.heatFlowText.setText('← HEAT RELEASED (-ΔH EXO) →');
      this.heatFlowText.setColor('#fb923c');
    } else {
      this.heatFlowText.setVisible(false);
    }
  }

  private drawAlarmOverlay(snap: LabSnapshot | null): void {
    this.alarmGfx.clear();
    if (!snap?.leakActive) return;

    const w = this.scale.width;
    const h = this.scale.height;
    const flash = 0.08 + 0.12 * (0.5 + 0.5 * Math.sin(this.elapsed * 11));
    this.alarmGfx.fillStyle(0xf43f5e, flash);
    this.alarmGfx.fillRect(0, 0, w, h);
    this.alarmGfx.lineStyle(8, 0xf43f5e, flash * 3.2);
    this.alarmGfx.strokeRect(4, 4, w - 8, h - 8);
  }
}
