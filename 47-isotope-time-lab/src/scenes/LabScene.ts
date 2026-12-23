import Phaser from 'phaser';
import {
  ISOTOPES,
  MAX_HALF_LIFE_STEP,
  SPECIMENS,
  TOTAL_ATOMS,
  parentAtomsAtStep,
  parentPercentAtStep,
} from '../data/specimens';
import type { Specimen } from '../types';

interface AtomVisual {
  index: number;
  decayOrder: number; // 0..63; atom is parent if decayOrder < parentCount
  phase: number;
  flash: number;
  x: number;
  y: number;
  isParent: boolean;
}

interface LayoutMetrics {
  width: number;
  height: number;
  topInset: number;
  consoleWidth: number;
  specimenX: number;
  specimenY: number;
  specimenSize: number;
  chamberRect: Phaser.Geom.Rectangle;
  curveRect: Phaser.Geom.Rectangle;
  isCompact: boolean;
}

export class LabScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private specimenSprite!: Phaser.GameObjects.Image;
  private geigerWand!: Phaser.GameObjects.Image;
  private deskGraphics!: Phaser.GameObjects.Graphics;
  private chamberGraphics!: Phaser.GameObjects.Graphics;
  private curveGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private chamberTitleText!: Phaser.GameObjects.Text;
  private chamberLegendText!: Phaser.GameObjects.Text;
  private curveTitleText!: Phaser.GameObjects.Text;
  private curveAxisLabels: Phaser.GameObjects.Text[] = [];
  private curveYAxisLabels: Phaser.GameObjects.Text[] = [];
  private specimenCaptionText!: Phaser.GameObjects.Text;
  private quantumBannerText!: Phaser.GameObjects.Text;

  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private dustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  private atoms: AtomVisual[] = [];
  private currentSpecimen: Specimen = SPECIMENS[0];
  private currentStep = 0;
  private elapsedSec = 0;
  private scanSweep = 0;
  private quantumWave = 0;
  private matchPulse = 0;
  private layoutMetrics!: LayoutMetrics;
  private readyCallback?: () => void;

  constructor() {
    super('LabScene');
  }

  public setOnReady(cb: () => void): void {
    this.readyCallback = cb;
  }

  public preload(): void {
    this.load.image('lab_desk', 'assets/backgrounds/lab_desk.png');
    this.load.image('artifact_scroll', 'assets/sprites/artifact_scroll.png');
    this.load.image('artifact_wood_mask', 'assets/sprites/artifact_wood_mask.png');
    this.load.image('artifact_volcanic_rock', 'assets/sprites/artifact_volcanic_rock.png');
    this.load.image('artifact_meteorite', 'assets/sprites/artifact_meteorite.png');
    this.load.image('artifact_forgery_scroll', 'assets/sprites/artifact_forgery_scroll.png');
    this.load.image('artifact_forgery_idol', 'assets/sprites/artifact_forgery_idol.png');
    this.load.image('geiger_wand', 'assets/sprites/geiger_wand.png');
  }

  public create(): void {
    this.elapsedSec = 0;
    this.scanSweep = 1;
    this.quantumWave = 0;
    this.matchPulse = 0;

    this.ensureParticleTextures();

    this.bgImage = this.add.image(0, 0, 'lab_desk').setOrigin(0.5, 0.5).setDepth(0);

    this.deskGraphics = this.add.graphics().setDepth(2);

    this.specimenSprite = this.add
      .image(0, 0, this.currentSpecimen.spriteKey)
      .setOrigin(0.5, 0.5)
      .setDepth(4);

    this.geigerWand = this.add
      .image(0, 0, 'geiger_wand')
      .setOrigin(0.5, 0.5)
      .setAngle(-22)
      .setDepth(6);

    this.chamberGraphics = this.add.graphics().setDepth(5);
    this.curveGraphics = this.add.graphics().setDepth(5);
    this.fxGraphics = this.add.graphics().setDepth(12);

    // Ambient warm dust motes drifting in desk lamp glow
    this.dustEmitter = this.add.particles(0, 0, 'spark_dot', {
      x: { min: 40, max: 520 },
      y: { min: 60, max: 660 },
      lifespan: { min: 4200, max: 7600 },
      speedX: { min: -6, max: 10 },
      speedY: { min: -12, max: -3 },
      scale: { start: 0.25, end: 0.05 },
      alpha: { start: 0.35, end: 0 },
      tint: [0xf7d894, 0xffe9b8],
      frequency: 260,
      blendMode: 'ADD',
    });
    this.dustEmitter.setDepth(3);

    // Celebratory Geiger green spark emitter (burst on demand)
    this.sparkEmitter = this.add.particles(0, 0, 'spark_dot', {
      speed: { min: 80, max: 290 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 520, max: 1100 },
      gravityY: 160,
      tint: [0x45f098, 0x9bffc9, 0xf7d87c],
      blendMode: 'ADD',
      emitting: false,
    });
    this.sparkEmitter.setDepth(15);

    // Canvas labels inside the brass instrument frames
    this.chamberTitleText = this.add
      .text(0, 0, 'NUCLEI CHAMBER • 64 ATOMS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#e5c27b',
      })
      .setDepth(8);

    this.chamberLegendText = this.add
      .text(0, 0, '● PARENT   ● DAUGHTER', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#b8d9c7',
      })
      .setOrigin(1, 0)
      .setDepth(8);

    this.curveTitleText = this.add
      .text(0, 0, 'EXPONENTIAL DECAY CURVE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#e5c27b',
      })
      .setDepth(8);

    this.specimenCaptionText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#f3e6cc',
        stroke: '#1a0f09',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0)
      .setDepth(8);

    this.quantumBannerText = this.add
      .text(0, 0, 'QUANTUM RESET • 100% PARENT', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#7ef3ff',
        stroke: '#07222b',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setAlpha(0)
      .setDepth(16);

    // Pre-create axis labels for the decay curve (0..6 HL + 100%, 50%, 0%)
    this.curveAxisLabels = [];
    for (let i = 0; i <= MAX_HALF_LIFE_STEP; i++) {
      const lbl = this.add
        .text(0, 0, `${i}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '10px',
          color: '#9fc4b0',
        })
        .setOrigin(0.5, 0)
        .setDepth(8);
      this.curveAxisLabels.push(lbl);
    }

    this.curveYAxisLabels = ['100%', '50%', '0%'].map((txt) =>
      this.add
        .text(0, 0, txt, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '9px',
          color: '#88ad99',
        })
        .setOrigin(1, 0.5)
        .setDepth(8)
    );

    this.initAtomsForSpecimen(this.currentSpecimen);
    this.applyLayout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.readyCallback?.();
  }

  private ensureParticleTextures(): void {
    if (this.textures.exists('spark_dot')) return;
    const tex = this.textures.createCanvas('spark_dot', 32, 32);
    if (!tex) return;
    const ctx = tex.getContext();
    const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.85)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);
    tex.refresh();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.applyLayout(gameSize.width, gameSize.height);
  }

  private applyLayout(width: number, height: number): void {
    const isCompact = height <= 480 || width <= 900;
    const topInset = isCompact ? 48 : 64;
    const bottomInset = isCompact ? 12 : 20;
    const leftInset = isCompact ? 12 : 18;
    const consoleWidth = isCompact ? Math.min(282, width * 0.37) : Math.min(342, width * 0.34);

    const usableW = Math.max(320, width - consoleWidth - leftInset - 14);
    const usableH = Math.max(220, height - topInset - bottomInset);

    // Left 44% of usableW = Velvet specimen pad; Right 56% = Nuclei Chamber + Decay Curve
    const padW = usableW * 0.43;
    const instX = leftInset + padW + 12;
    const instW = Math.max(180, usableW - padW - 12);

    const chamberH = Math.floor(usableH * 0.55);
    const gapY = isCompact ? 8 : 12;
    const curveH = Math.max(96, usableH - chamberH - gapY);

    this.layoutMetrics = {
      width,
      height,
      topInset,
      consoleWidth,
      specimenX: leftInset + padW * 0.5,
      specimenY: topInset + usableH * 0.48,
      specimenSize: Math.min(padW * 0.78, usableH * 0.62, 270),
      chamberRect: new Phaser.Geom.Rectangle(instX, topInset, instW, chamberH),
      curveRect: new Phaser.Geom.Rectangle(instX, topInset + chamberH + gapY, instW, curveH),
      isCompact,
    };

    // Cover-scale background desk cleanly
    const bgScale = Math.max(width / this.bgImage.width, height / this.bgImage.height);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Position specimen sprite preserving aspect ratio
    this.updateSpecimenSpriteScale();

    // Position Geiger wand next to specimen
    const wandScale = Math.min(0.42, (this.layoutMetrics.specimenSize * 0.68) / 512);
    this.geigerWand
      .setPosition(
        this.layoutMetrics.specimenX + this.layoutMetrics.specimenSize * 0.44,
        this.layoutMetrics.specimenY + this.layoutMetrics.specimenSize * 0.24
      )
      .setScale(wandScale);

    // Specimen caption
    this.specimenCaptionText
      .setPosition(
        this.layoutMetrics.specimenX,
        this.layoutMetrics.specimenY + this.layoutMetrics.specimenSize * 0.52 + 6
      )
      .setFontSize(isCompact ? '13px' : '15px');

    // Chamber & Curve header text
    const cr = this.layoutMetrics.chamberRect;
    const iso = ISOTOPES[this.currentSpecimen.isotope];
    this.chamberTitleText
      .setPosition(cr.x + 10, cr.y + (isCompact ? 5 : 9))
      .setFontSize(isCompact ? '10px' : '12px')
      .setText(
        isCompact
          ? `NUCLEI • ${iso.parentSymbol}→${iso.daughterSymbol}`
          : `NUCLEI CHAMBER • ${iso.parentSymbol} → ${iso.daughterSymbol}`
      );
    this.chamberLegendText
      .setPosition(cr.right - 10, cr.y + (isCompact ? 5 : 9))
      .setFontSize(isCompact ? '9px' : '11px')
      .setText(isCompact ? '● PAR  ● DAU' : '● PARENT   ● DAUGHTER');

    const gr = this.layoutMetrics.curveRect;
    this.curveTitleText
      .setPosition(gr.x + 12, gr.y + (isCompact ? 5 : 8))
      .setFontSize(isCompact ? '10px' : '12px');

    this.quantumBannerText.setPosition(cr.centerX, cr.centerY);

    this.positionAtomGrid();
  }

  private updateSpecimenSpriteScale(): void {
    if (!this.specimenSprite || !this.layoutMetrics) return;
    const tex = this.textures.get(this.currentSpecimen.spriteKey);
    const frame = tex.getSourceImage() as HTMLImageElement;
    const natW = frame?.width || 512;
    const natH = frame?.height || 512;
    const target = this.layoutMetrics.specimenSize;
    const scale = Math.min(target / natW, target / natH);
    this.specimenSprite
      .setTexture(this.currentSpecimen.spriteKey)
      .setPosition(this.layoutMetrics.specimenX, this.layoutMetrics.specimenY)
      .setScale(scale);
    this.specimenCaptionText.setText(this.currentSpecimen.name);
  }

  private initAtomsForSpecimen(specimen: Specimen): void {
    // Deterministic seeded shuffle per specimen so decay looks organic and repeatable
    const order = Array.from({ length: TOTAL_ATOMS }, (_, i) => i);
    let seed = (specimen.index + 1) * 9301 + 49297;
    for (let i = order.length - 1; i > 0; i--) {
      seed = (seed * 16807) % 2147483647;
      const j = seed % (i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }

    const parentCount = parentAtomsAtStep(this.currentStep);
    this.atoms = [];
    for (let i = 0; i < TOTAL_ATOMS; i++) {
      const decayOrder = order[i];
      this.atoms.push({
        index: i,
        decayOrder,
        phase: (i * 0.73) % (Math.PI * 2),
        flash: 0,
        x: 0,
        y: 0,
        isParent: decayOrder < parentCount,
      });
    }
    if (this.layoutMetrics) {
      this.positionAtomGrid();
    }
  }

  private positionAtomGrid(): void {
    const cr = this.layoutMetrics.chamberRect;
    const padX = 18;
    const topPad = this.layoutMetrics.isCompact ? 24 : 32;
    const botPad = 12;
    const gridW = Math.max(80, cr.width - padX * 2);
    const gridH = Math.max(64, cr.height - topPad - botPad);
    const cols = 8;
    const rows = 8;
    const cellW = gridW / cols;
    const cellH = gridH / rows;

    for (let i = 0; i < this.atoms.length; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      this.atoms[i].x = cr.x + padX + (col + 0.5) * cellW;
      this.atoms[i].y = cr.y + topPad + (row + 0.5) * cellH;
    }
  }

  public setSpecimen(specimen: Specimen, step: number): void {
    this.currentSpecimen = specimen;
    this.currentStep = step;
    this.scanSweep = 1;
    this.matchPulse = 0;

    if (!this.scene.isActive()) return;
    const iso = ISOTOPES[specimen.isotope];
    this.chamberTitleText.setText(
      this.layoutMetrics?.isCompact
        ? `NUCLEI • ${iso.parentSymbol}→${iso.daughterSymbol}`
        : `NUCLEI CHAMBER • ${iso.parentSymbol} → ${iso.daughterSymbol}`
    );
    this.initAtomsForSpecimen(specimen);
    this.updateSpecimenSpriteScale();

    // Subtle pop-in tween for the new specimen
    const targetScale = this.specimenSprite.scale;
    this.specimenSprite.setScale(targetScale * 0.86).setAlpha(0.35);
    this.tweens.add({
      targets: this.specimenSprite,
      scale: targetScale,
      alpha: 1,
      duration: 280,
      ease: 'Back.easeOut',
    });
  }

  public setHalfLifeStep(newStep: number, prevStep: number): void {
    this.currentStep = newStep;
    this.scanSweep = 0.85;
    const parentCount = parentAtomsAtStep(newStep);
    const prevParentCount = parentAtomsAtStep(prevStep);

    for (const atom of this.atoms) {
      const wasParent = atom.decayOrder < prevParentCount;
      const nowParent = atom.decayOrder < parentCount;
      atom.isParent = nowParent;
      if (wasParent !== nowParent) {
        atom.flash = 1.0;
        // Emit subtle spark on decaying atoms
        if (wasParent && !nowParent && Math.random() < 0.45) {
          this.sparkEmitter.emitParticleAt(atom.x, atom.y, 2);
        }
      }
    }

    if (newStep === this.currentSpecimen.targetHalfLives) {
      this.matchPulse = 1.0;
    }
  }

  public triggerQuantumReset(): void {
    this.currentStep = 0;
    this.quantumWave = 1.0;
    for (const atom of this.atoms) {
      atom.isParent = true;
      atom.flash = 1.3;
    }

    const cr = this.layoutMetrics.chamberRect;
    this.quantumBannerText
      .setPosition(cr.centerX, cr.centerY)
      .setAlpha(1)
      .setScale(0.9);
    this.tweens.killTweensOf(this.quantumBannerText);
    this.tweens.add({
      targets: this.quantumBannerText,
      y: cr.centerY - 26,
      scale: 1.05,
      alpha: 0,
      duration: 1350,
      ease: 'Cubic.easeOut',
    });

    // Cyan-gold spark burst from center of chamber
    this.sparkEmitter.setParticleTint([0x5ee7ff, 0xa8f9ff, 0xf7e19c]);
    this.sparkEmitter.emitParticleAt(cr.centerX, cr.centerY, 34);
  }

  public triggerCelebration(isForgery: boolean): void {
    const tints = isForgery
      ? [0xff6b6b, 0xf7d87c, 0x45f098]
      : [0x45f098, 0x8dffbe, 0xf7e07c];
    this.sparkEmitter.setParticleTint(tints);
    this.sparkEmitter.emitParticleAt(this.layoutMetrics.specimenX, this.layoutMetrics.specimenY, 44);
    this.sparkEmitter.emitParticleAt(
      this.layoutMetrics.chamberRect.centerX,
      this.layoutMetrics.chamberRect.centerY,
      26
    );
    this.matchPulse = 1.4;
  }

  public stepSimulation(dtSec: number): void {
    this.elapsedSec += dtSec;
    if (this.scanSweep > 0) this.scanSweep = Math.max(0, this.scanSweep - dtSec * 1.4);
    if (this.quantumWave > 0) this.quantumWave = Math.max(0, this.quantumWave - dtSec * 1.2);
    if (this.matchPulse > 0) this.matchPulse = Math.max(0, this.matchPulse - dtSec * 1.1);

    for (const atom of this.atoms) {
      if (atom.flash > 0) {
        atom.flash = Math.max(0, atom.flash - dtSec * 2.4);
      }
    }

    // Gentle specimen float & Geiger wand poise
    if (this.specimenSprite && this.layoutMetrics) {
      const bob = Math.sin(this.elapsedSec * 1.9) * 3.5;
      this.specimenSprite.y = this.layoutMetrics.specimenY + bob;
      const wandBob = Math.sin(this.elapsedSec * 2.6 + 1.1) * 3.0;
      this.geigerWand.y =
        this.layoutMetrics.specimenY + this.layoutMetrics.specimenSize * 0.24 + wandBob;
      this.geigerWand.angle = -22 + Math.sin(this.elapsedSec * 1.7) * 3.5;
    }

    this.drawDeskReticle();
    this.drawNucleiChamber();
    this.drawDecayCurve();
    this.drawEffects();
  }

  public update(_time: number, delta: number): void {
    const dtSec = Math.min(0.05, delta / 1000);
    this.stepSimulation(dtSec);
  }

  private drawDeskReticle(): void {
    const g = this.deskGraphics;
    g.clear();
    const { specimenX, specimenY, specimenSize } = this.layoutMetrics;
    const radius = specimenSize * 0.54;

    // Subtle brass inspection ring on the velvet pad
    g.lineStyle(2, 0xc99c52, 0.55);
    g.strokeCircle(specimenX, specimenY, radius);
    g.lineStyle(1, 0x45f098, 0.28 + Math.sin(this.elapsedSec * 3) * 0.1);
    g.strokeCircle(specimenX, specimenY, radius * 0.92);

    // Tick marks around the brass ring
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x1 = specimenX + Math.cos(a) * (radius - 4);
      const y1 = specimenY + Math.sin(a) * (radius - 4);
      const x2 = specimenX + Math.cos(a) * (radius + 5);
      const y2 = specimenY + Math.sin(a) * (radius + 5);
      g.lineStyle(1.5, 0xe5c27b, 0.45);
      g.lineBetween(x1, y1, x2, y2);
    }
  }

  private drawNucleiChamber(): void {
    const g = this.chamberGraphics;
    g.clear();
    const cr = this.layoutMetrics.chamberRect;
    const iso = ISOTOPES[this.currentSpecimen.isotope];

    // Outer mahogany & brass instrument frame
    g.fillStyle(0x111a16, 0.92);
    g.fillRoundedRect(cr.x, cr.y, cr.width, cr.height, 8);
    g.lineStyle(2.5, 0xb88b44, 0.95);
    g.strokeRoundedRect(cr.x, cr.y, cr.width, cr.height, 8);
    g.lineStyle(1, 0xe5c27b, 0.35);
    g.strokeRoundedRect(cr.x + 3, cr.y + 3, cr.width - 6, cr.height - 6, 6);

    // Subtle recessed grid lines
    const topPad = this.layoutMetrics.isCompact ? 22 : 30;
    g.lineStyle(1, 0x2a4538, 0.45);
    g.lineBetween(cr.x + 10, cr.y + topPad - 2, cr.right - 10, cr.y + topPad - 2);

    const cellMin = Math.min((cr.width - 36) / 8, (cr.height - topPad - 12) / 8);
    const atomRadius = Math.max(4.5, Math.min(11, cellMin * 0.34));

    for (const atom of this.atoms) {
      const pulse = 0.88 + Math.sin(this.elapsedSec * 3.8 + atom.phase) * 0.12;
      if (atom.isParent) {
        // Glowing unstable parent nucleus
        const glowR = atomRadius * (1.55 + atom.flash * 0.7) * pulse;
        g.fillStyle(iso.parentColorHex, 0.22 + atom.flash * 0.35);
        g.fillCircle(atom.x, atom.y, glowR);

        g.fillStyle(iso.parentColorHex, 0.95);
        g.fillCircle(atom.x, atom.y, atomRadius);

        // Specular highlight dot
        g.fillStyle(0xffffff, 0.72);
        g.fillCircle(atom.x - atomRadius * 0.28, atom.y - atomRadius * 0.28, atomRadius * 0.28);
      } else {
        // Stable daughter nucleus
        if (atom.flash > 0.05) {
          g.fillStyle(0xf7e28b, atom.flash * 0.7);
          g.fillCircle(atom.x, atom.y, atomRadius * (1.5 + atom.flash));
        }
        g.fillStyle(iso.daughterColorHex, 0.72);
        g.fillCircle(atom.x, atom.y, atomRadius * 0.76);
        g.lineStyle(1, 0xa8bac9, 0.45);
        g.strokeCircle(atom.x, atom.y, atomRadius * 0.76);
      }
    }
  }

  private drawDecayCurve(): void {
    const g = this.curveGraphics;
    g.clear();
    const gr = this.layoutMetrics.curveRect;
    const iso = ISOTOPES[this.currentSpecimen.isotope];

    // Brass oscilloscope housing
    g.fillStyle(0x0d1612, 0.94);
    g.fillRoundedRect(gr.x, gr.y, gr.width, gr.height, 8);
    g.lineStyle(2.5, 0xb88b44, 0.95);
    g.strokeRoundedRect(gr.x, gr.y, gr.width, gr.height, 8);

    const padLeft = 38;
    const padRight = 18;
    const padTop = this.layoutMetrics.isCompact ? 24 : 30;
    const padBottom = this.layoutMetrics.isCompact ? 20 : 24;

    const plotX = gr.x + padLeft;
    const plotY = gr.y + padTop;
    const plotW = Math.max(80, gr.width - padLeft - padRight);
    const plotH = Math.max(44, gr.height - padTop - padBottom);

    // Position Y-axis percentage labels (100%, 50%, 0%)
    if (this.curveYAxisLabels.length === 3) {
      this.curveYAxisLabels[0].setPosition(plotX - 5, plotY);
      this.curveYAxisLabels[1].setPosition(plotX - 5, plotY + plotH * 0.5);
      this.curveYAxisLabels[2].setPosition(plotX - 5, plotY + plotH);
    }

    // Grid lines (25%, 50%, 75%, 100%)
    g.lineStyle(1, 0x234034, 0.65);
    for (let p = 0; p <= 4; p++) {
      const y = plotY + (p / 4) * plotH;
      g.lineBetween(plotX, y, plotX + plotW, y);
    }
    for (let s = 0; s <= MAX_HALF_LIFE_STEP; s++) {
      const x = plotX + (s / MAX_HALF_LIFE_STEP) * plotW;
      g.lineBetween(x, plotY, x, plotY + plotH);
      const lbl = this.curveAxisLabels[s];
      if (lbl) {
        lbl.setPosition(x, plotY + plotH + 3).setVisible(true);
      }
    }

    // Smooth exponential curve N(t) = 100 * 2^(-t)
    g.lineStyle(2.5, iso.parentColorHex, 0.9);
    g.beginPath();
    const samples = 48;
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * MAX_HALF_LIFE_STEP;
      const pct = 100 * Math.pow(0.5, t);
      const px = plotX + (t / MAX_HALF_LIFE_STEP) * plotW;
      const py = plotY + (1 - pct / 100) * plotH;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();

    // Target Mass-Spec dashed horizontal line
    const targetPct = parentPercentAtStep(this.currentSpecimen.targetHalfLives);
    const targetY = plotY + (1 - targetPct / 100) * plotH;
    const isMatched = this.currentStep === this.currentSpecimen.targetHalfLives;
    const targetColor = isMatched ? 0x45f098 : 0xf5b642;

    g.lineStyle(2, targetColor, 0.9);
    const dashLen = 7;
    for (let dx = 0; dx < plotW; dx += dashLen * 2) {
      g.lineBetween(plotX + dx, targetY, Math.min(plotX + plotW, plotX + dx + dashLen), targetY);
    }

    // Current simulated step marker
    const curPct = parentPercentAtStep(this.currentStep);
    const curX = plotX + (this.currentStep / MAX_HALF_LIFE_STEP) * plotW;
    const curY = plotY + (1 - curPct / 100) * plotH;

    // Vertical drop-line
    g.lineStyle(1.5, 0x45f098, 0.45);
    g.lineBetween(curX, curY, curX, plotY + plotH);

    // Outer pulse ring on live dot
    const ringR = 7 + Math.sin(this.elapsedSec * 5) * 2 + this.matchPulse * 6;
    g.lineStyle(2, isMatched ? 0x45f098 : 0xffffff, 0.85);
    g.strokeCircle(curX, curY, ringR);

    g.fillStyle(isMatched ? 0x45f098 : 0xffffff, 1);
    g.fillCircle(curX, curY, 5);
  }

  private drawEffects(): void {
    const g = this.fxGraphics;
    g.clear();

    // Laser scan sweep across specimen when scanning/stepping
    if (this.scanSweep > 0.01) {
      const { specimenX, specimenY, specimenSize } = this.layoutMetrics;
      const half = specimenSize * 0.46;
      const y = specimenY - half + (1 - this.scanSweep) * half * 2;
      g.lineStyle(2.5, 0x45f098, this.scanSweep * 0.85);
      g.lineBetween(specimenX - half, y, specimenX + half, y);
      g.fillStyle(0x45f098, this.scanSweep * 0.14);
      g.fillRect(specimenX - half, y - 8, half * 2, 16);
    }

    // Quantum Reset expanding tunneling wave
    if (this.quantumWave > 0.01) {
      const cr = this.layoutMetrics.chamberRect;
      const maxR = Math.max(cr.width, cr.height) * 0.72;
      const r = (1 - this.quantumWave) * maxR;
      g.lineStyle(4, 0x5ee7ff, this.quantumWave * 0.9);
      g.strokeCircle(cr.centerX, cr.centerY, r);
      g.lineStyle(2, 0xffffff, this.quantumWave * 0.65);
      g.strokeCircle(cr.centerX, cr.centerY, r * 0.72);
    }
  }
}
