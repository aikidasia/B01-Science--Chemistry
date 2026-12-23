import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  ALLOY_CODEX,
  ATOMS,
  createInitialLattice,
  evaluateLattice,
  getOrderByIndex,
} from '../data/chemistry';
import { forgeAudio } from '../audio';
import { loadProgress, registerAutoSave, saveProgress } from '../platform';
import {
  AlloyEntry,
  BaseMetal,
  GameMode,
  GameRuntimeState,
  ImpurityKind,
  LatticeEvaluation,
  LatticeSite,
  ScreenState,
  StrikeResult,
} from '../types';

interface ElectronParticle {
  x: number; // normalized 0..1 across lattice + coil span
  y: number; // normalized 0..1 within lattice height
  vx: number;
  phase: number;
  size: number;
  gold: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface FloatingLabel {
  x: number;
  y: number;
  vy: number;
  text: Phaser.GameObjects.Text;
  life: number;
  maxLife: number;
}

export class ForgeScene extends Phaser.Scene {
  public readonly bus = new EventEmitter();

  // Persistent / runtime state
  private screen: ScreenState = 'title';
  private mode: GameMode = 'orders';
  private score = 0;
  private highScore = 0;
  private power = 100;
  private streak = 1;
  private bestStreak = 1;
  private forgedCount = 0;
  private orderIndex = 0;
  private baseMetal: BaseMetal = 'Cu';
  private selectedImpurity: ImpurityKind = 'Sn';
  private unlockedCodex = new Set<string>();
  private lattice: LatticeSite[] = [];
  private evaluation: LatticeEvaluation;

  // Interactive / animation state
  private isStriking = false;
  private strikePhase: 'idle' | 'windup' | 'slam' | 'surge' | 'recover' = 'idle';
  private strikeTimer = 0;
  private hammerProgress = 0; // 0 = raised, 1 = slammed
  private shearAmount = 0;
  private crackAlpha = 0;
  private surgeWave = -1; // -1 inactive, 0..1 moving left->right
  private coilGlowRight = 0.25;
  private sparkFlashAlpha = 0;
  private pendingStrikeResult: StrikeResult | null = null;

  // Brownout & Magnetic Clamp state
  private brownoutActive = false;
  private brownoutCooldown = 19;
  private brownoutTimeLeft = 0;
  private clampProgress = 0; // 0..100
  private clampPulseAlpha = 0;
  private dimOverlayAlpha = 0;

  // Pointer & Magnetic Tongs
  private pointerX = 640;
  private pointerY = 360;
  private isDraggingAtom = false;
  private hoveredSiteId: string | null = null;
  private parallaxOffset = 0;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private latticeCenterX = 640;
  private latticeCenterY = 390;
  private latticeW = 340;
  private latticeH = 185;
  private hammerRestY = 120;
  private hammerStrikeY = 265;
  private leftCoilTip = { x: 260, y: 310 };
  private rightCoilTip = { x: 1020, y: 310 };

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private furnaceGlowGfx!: Phaser.GameObjects.Graphics;
  private blacksmithSprite!: Phaser.GameObjects.Sprite;
  private leftCoilSprite!: Phaser.GameObjects.Image;
  private rightCoilSprite!: Phaser.GameObjects.Image;
  private anvilSprite!: Phaser.GameObjects.Image;
  private hammerSprite!: Phaser.GameObjects.Image;
  private latticeBgGfx!: Phaser.GameObjects.Graphics;
  private electronGfx!: Phaser.GameObjects.Graphics;
  private atomGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private tongsSprite!: Phaser.GameObjects.Image;
  private tongsHeldGfx!: Phaser.GameObjects.Graphics;
  private dimRect!: Phaser.GameObjects.Rectangle;
  private atomLabels = new Map<string, Phaser.GameObjects.Text>();
  private coilLabelLeft!: Phaser.GameObjects.Text;
  private coilLabelRight!: Phaser.GameObjects.Text;

  // Particles
  private electrons: ElectronParticle[] = [];
  private sparks: SparkParticle[] = [];
  private floatingLabels: FloatingLabel[] = [];
  private elapsed = 0;
  private unsubscribeAutoSave: (() => void) | null = null;
  private spaceKey?: Phaser.Input.Keyboard.Key;
  private enterKey?: Phaser.Input.Keyboard.Key;

  constructor() {
    super('ForgeScene');
    this.lattice = createInitialLattice('Cu');
    this.evaluation = evaluateLattice('Cu', this.lattice);
  }

  public preload(): void {
    this.load.image('workshop_bg', 'assets/backgrounds/workshop_bg.png');
    this.load.image('anvil_bench', 'assets/sprites/anvil_bench.png');
    this.load.image('hammer_head', 'assets/sprites/hammer_head.png');
    this.load.image('power_coil', 'assets/sprites/power_coil.png');
    this.load.image('magnetic_tongs', 'assets/sprites/magnetic_tongs.png');
    this.load.spritesheet('blacksmith_idle', 'assets/sprites/blacksmith_idle_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.viewW = this.scale.width;
    this.viewH = this.scale.height;
    this.pointerX = this.viewW * 0.5;
    this.pointerY = this.viewH * 0.52;

    // Reset all per-run state cleanly on create / restart
    this.score = 0;
    this.power = 100;
    this.streak = 1;
    this.forgedCount = 0;
    this.orderIndex = 0;
    this.baseMetal = 'Cu';
    this.selectedImpurity = 'Sn';
    this.isStriking = false;
    this.strikePhase = 'idle';
    this.strikeTimer = 0;
    this.hammerProgress = 0;
    this.shearAmount = 0;
    this.crackAlpha = 0;
    this.surgeWave = -1;
    this.sparkFlashAlpha = 0;
    this.pendingStrikeResult = null;
    this.brownoutActive = false;
    this.brownoutCooldown = 19;
    this.clampProgress = 0;
    this.clampPulseAlpha = 0;
    this.sparks = [];
    this.floatingLabels = [];
    this.atomLabels.clear();

    // Background & warm furnace ambience
    this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, 'workshop_bg').setDepth(0);
    this.furnaceGlowGfx = this.add.graphics().setDepth(1);

    // Blacksmith idle animation
    if (!this.anims.exists('blacksmith-idle')) {
      this.anims.create({
        key: 'blacksmith-idle',
        frames: this.anims.generateFrameNumbers('blacksmith_idle', { start: 0, end: 23 }),
        frameRate: 10,
        repeat: -1,
      });
    }
    this.blacksmithSprite = this.add.sprite(0, 0, 'blacksmith_idle').setDepth(3);
    this.blacksmithSprite.setOrigin(0.5, 1.0);
    this.blacksmithSprite.play('blacksmith-idle');

    // Workshop props
    this.leftCoilSprite = this.add.image(0, 0, 'power_coil').setOrigin(0.5, 1.0).setDepth(4);
    this.rightCoilSprite = this.add.image(0, 0, 'power_coil').setOrigin(0.5, 1.0).setDepth(4);
    this.anvilSprite = this.add.image(0, 0, 'anvil_bench').setOrigin(0.5, 1.0).setDepth(5);

    // Lattice graphics layers
    this.latticeBgGfx = this.add.graphics().setDepth(6);
    this.electronGfx = this.add.graphics().setDepth(7);
    this.atomGfx = this.add.graphics().setDepth(8);

    // Overhead hydraulic hammer
    this.hammerSprite = this.add.image(0, 0, 'hammer_head').setOrigin(0.5, 1.0).setDepth(11);

    // FX layer (arcs, cracks, sparks, clamp pulses)
    this.fxGfx = this.add.graphics().setDepth(12);

    // In-world diegetic coil labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#a8f4ff',
      backgroundColor: 'rgba(14, 18, 24, 0.78)',
      padding: { x: 6, y: 3 },
    };
    this.coilLabelLeft = this.add.text(0, 0, 'e⁻ SOURCE', labelStyle).setOrigin(0.5, 0.5).setDepth(10);
    this.coilLabelRight = this.add.text(0, 0, 'LOAD COIL', labelStyle).setOrigin(0.5, 0.5).setDepth(10);

    // Brownout dim overlay
    this.dimRect = this.add
      .rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 0x050b14, 0)
      .setDepth(13);

    // Glowing Magnetic Tongs cursor/tool
    this.tongsHeldGfx = this.add.graphics().setDepth(14);
    this.tongsSprite = this.add
      .image(this.pointerX, this.pointerY, 'magnetic_tongs')
      .setOrigin(0.82, 0.18)
      .setDepth(15)
      .setVisible(false);

    // Initialize electrons
    this.initElectrons();
    this.resetLatticeForBase(this.baseMetal);
    this.layoutScene(this.viewW, this.viewH);

    // Input listeners
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointerup', this.onPointerUp, this);
    this.input.mouse?.disableContextMenu();

    if (this.input.keyboard) {
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    }

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', this.handleShutdown, this);

    // Hydrate saved progress asynchronously without blocking boot
    loadProgress().then((saved) => {
      this.highScore = Math.max(this.highScore, saved.highScore);
      this.bestStreak = Math.max(this.bestStreak, saved.bestStreak);
      for (const id of saved.unlockedCodex) {
        this.unlockedCodex.add(id);
      }
      this.emitState();
    });

    this.unsubscribeAutoSave = registerAutoSave(() => ({
      schemaVersion: 1,
      highScore: this.highScore,
      bestStreak: this.bestStreak,
      unlockedCodex: Array.from(this.unlockedCodex),
    }));

    this.emitState();
  }

  private handleShutdown(): void {
    this.scale.off('resize', this.handleResize, this);
    this.input.off('pointermove', this.onPointerMove, this);
    this.input.off('pointerdown', this.onPointerDown, this);
    this.input.off('pointerup', this.onPointerUp, this);
    if (this.unsubscribeAutoSave) {
      this.unsubscribeAutoSave();
      this.unsubscribeAutoSave = null;
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutScene(gameSize.width, gameSize.height);
  }

  private layoutScene(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);

    // Cover-fit background
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024) * 1.06;
    this.bgImage.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);

    const floorY = this.viewH * 0.86;
    const compact = this.viewH < 480 || this.viewW < 860;

    // Anvil workbench centered
    const anvilScale = Math.min(this.viewW / 1180, this.viewH / 640) * (compact ? 0.92 : 1.04);
    this.anvilSprite.setPosition(this.viewW * 0.5, floorY).setScale(anvilScale);

    // Crystal Lattice sits prominently right above the anvil cradle
    this.latticeW = Math.min(this.viewW * (compact ? 0.40 : 0.34), 390);
    this.latticeH = Math.min(this.viewH * (compact ? 0.32 : 0.27), 196);
    this.latticeCenterX = this.viewW * 0.5;
    this.latticeCenterY = floorY - 195 * anvilScale - this.latticeH * 0.44;
    if (this.latticeCenterY < this.viewH * 0.38) {
      this.latticeCenterY = this.viewH * 0.44;
    }

    // Power coils flanking the anvil
    const coilScale = anvilScale * 0.68;
    const coilOffset = Math.max(this.latticeW * 0.68, this.viewW * 0.24);
    const leftCoilX = Math.max(this.viewW * 0.17, this.latticeCenterX - coilOffset);
    const rightCoilX = Math.min(this.viewW * 0.83, this.latticeCenterX + coilOffset);

    this.leftCoilSprite.setPosition(leftCoilX, floorY).setScale(coilScale);
    this.rightCoilSprite.setPosition(rightCoilX, floorY).setScale(coilScale);

    this.leftCoilTip = { x: leftCoilX, y: floorY - 285 * coilScale };
    this.rightCoilTip = { x: rightCoilX, y: floorY - 285 * coilScale };

    this.coilLabelLeft.setPosition(leftCoilX, floorY - 18);
    this.coilLabelRight.setPosition(rightCoilX, floorY - 18);

    // Blacksmith standing on the far left side
    const bsScale = Math.min(this.viewW / 1450, this.viewH / 760) * (compact ? 0.85 : 1.0);
    const bsX = Math.max(66, leftCoilX - (compact ? 95 : 145));
    this.blacksmithSprite.setPosition(bsX, floorY + 8).setScale(bsScale);

    // Overhead hydraulic hammer
    const hammerScale = anvilScale * 0.62;
    this.hammerRestY = this.latticeCenterY - this.latticeH * 0.5 - (compact ? 38 : 68);
    this.hammerStrikeY = this.latticeCenterY - this.latticeH * 0.5 + 10;
    this.hammerSprite.setScale(hammerScale);
    this.hammerSprite.setPosition(
      this.latticeCenterX,
      Phaser.Math.Linear(this.hammerRestY, this.hammerStrikeY, this.hammerProgress)
    );

    // Tongs scale
    this.tongsSprite.setScale(Math.max(0.32, Math.min(0.50, anvilScale * 0.48)));

    // Dim overlay
    this.dimRect.setPosition(this.viewW / 2, this.viewH / 2).setSize(this.viewW, this.viewH);

    // Reposition atom text labels
    this.syncAtomLabels();
  }

  private initElectrons(): void {
    this.electrons = [];
    for (let i = 0; i < 64; i++) {
      this.electrons.push({
        x: Math.random(),
        y: 0.08 + Math.random() * 0.84,
        vx: 0.22 + Math.random() * 0.26,
        phase: Math.random() * Math.PI * 2,
        size: 2.2 + Math.random() * 2.2,
        gold: Math.random() < 0.25,
      });
    }
  }

  // --- Public API called by UI & window.game ---

  public startOrders(): void {
    forgeAudio.unlock();
    forgeAudio.play('ui_click', 0.55);
    this.screen = 'playing';
    this.mode = 'orders';
    this.score = 0;
    this.power = 100;
    this.streak = 1;
    this.forgedCount = 0;
    this.orderIndex = 0;
    this.brownoutActive = false;
    this.brownoutCooldown = 19;
    this.clampProgress = 0;
    this.isStriking = false;
    this.strikePhase = 'idle';
    this.hammerProgress = 0;
    this.shearAmount = 0;
    this.crackAlpha = 0;
    const order = getOrderByIndex(0);
    this.baseMetal = order.baseMetal;
    this.resetLatticeForBase(this.baseMetal);
    this.emitState();
  }

  public startSandbox(): void {
    forgeAudio.unlock();
    forgeAudio.play('ui_click', 0.55);
    this.screen = 'playing';
    this.mode = 'sandbox';
    this.power = 100;
    this.brownoutActive = false;
    this.clampProgress = 0;
    this.isStriking = false;
    this.strikePhase = 'idle';
    this.hammerProgress = 0;
    this.shearAmount = 0;
    this.crackAlpha = 0;
    this.resetLatticeForBase(this.baseMetal);
    this.emitState();
  }

  public toggleMode(): void {
    if (this.mode === 'orders') {
      this.startSandbox();
      this.bus.emit('toast', { text: 'Free Sandbox Mode — Experiment freely with Cu & Fe!', kind: 'codex' });
    } else {
      this.mode = 'orders';
      this.power = Math.max(50, this.power);
      this.brownoutActive = false;
      this.brownoutCooldown = 18;
      const order = getOrderByIndex(this.orderIndex);
      this.baseMetal = order.baseMetal;
      this.resetLatticeForBase(this.baseMetal);
      this.emitState();
      this.bus.emit('toast', { text: `Guided Orders Mode — ${order.title}`, kind: 'codex' });
    }
  }

  public toggleBaseMetal(): void {
    if (this.mode !== 'sandbox' || this.isStriking) return;
    forgeAudio.play('ui_click', 0.5);
    this.baseMetal = this.baseMetal === 'Cu' ? 'Fe' : 'Cu';
    this.resetLatticeForBase(this.baseMetal);
    this.emitState();
  }

  public selectImpurity(kind: ImpurityKind, fromDrag = false): void {
    forgeAudio.unlock();
    this.selectedImpurity = kind;
    this.isDraggingAtom = fromDrag;
    forgeAudio.play('tongs_pickup', 0.55);
    this.emitState();
  }

  public clearLattice(): void {
    if (this.isStriking) return;
    forgeAudio.play('atom_remove', 0.55);
    this.resetLatticeForBase(this.baseMetal);
    this.emitState();
  }

  public triggerStrike(): void {
    if (this.screen !== 'playing' || this.isStriking) return;
    forgeAudio.unlock();
    this.isStriking = true;
    this.strikePhase = 'windup';
    this.strikeTimer = 0;
    this.shearAmount = 0;
    this.crackAlpha = 0;
    this.surgeWave = -1;
    this.pendingStrikeResult = this.computeStrikeResult();
    this.emitState();
  }

  public triggerClamp(): void {
    if (!this.brownoutActive) return;
    forgeAudio.unlock();
    forgeAudio.play('clamp_lock', 0.72);
    this.clampProgress = Math.min(100, this.clampProgress + 28);
    this.clampPulseAlpha = 1.0;

    // Snap jittering ions tighter on each clamp pulse
    for (const s of this.lattice) {
      s.jitterX *= 0.35;
      s.jitterY *= 0.35;
    }

    if (this.clampProgress >= 100) {
      this.brownoutActive = false;
      this.brownoutCooldown = 20 + Math.random() * 8;
      this.clampProgress = 0;
      this.score += 50 * this.streak;
      this.highScore = Math.max(this.highScore, this.score);
      this.spawnSparks(this.latticeCenterX, this.latticeCenterY, 20, 0x48e5ff);
      this.spawnFloatingText(this.latticeCenterX, this.latticeCenterY - 60, `CLAMP LOCKED! +${50 * this.streak}`, '#6df2ff');
      this.bus.emit('toast', { text: 'Magnetic Clamp locked shifting ions! Grid restored.', kind: 'codex' });
      this.persistProgress();
    }
    this.emitState();
  }

  public getRuntimeState(): GameRuntimeState {
    return {
      screen: this.screen,
      mode: this.mode,
      score: this.score,
      highScore: this.highScore,
      lives: Math.ceil(this.power / 25),
      power: Math.round(this.power),
      streak: this.streak,
      bestStreak: this.bestStreak,
      forgedCount: this.forgedCount,
      orderIndex: this.orderIndex,
      baseMetal: this.baseMetal,
      selectedImpurity: this.selectedImpurity,
      unlockedCodex: Array.from(this.unlockedCodex),
      brownoutActive: this.brownoutActive,
      clampProgress: Math.round(this.clampProgress),
      muted: forgeAudio.muted,
      player: {
        x: Math.round(this.pointerX),
        y: Math.round(this.pointerY),
        tongsHolding: this.isDraggingAtom ? this.selectedImpurity : null,
      },
      evaluation: this.evaluation,
    };
  }

  public simStep(dtSeconds: number): void {
    const dt = Math.min(0.05, Math.max(0.001, dtSeconds));
    this.elapsed += dt;

    // Keyboard shortcuts
    if (this.screen === 'playing') {
      if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        if (this.brownoutActive) {
          this.triggerClamp();
        } else if (!this.isStriking) {
          this.triggerStrike();
        }
      }
      if (this.enterKey && Phaser.Input.Keyboard.JustDown(this.enterKey) && !this.isStriking) {
        this.triggerStrike();
      }
    }

    // Subtle parallax background sway following pointer
    const targetParallax = ((this.pointerX / this.viewW) - 0.5) * -28;
    this.parallaxOffset = Phaser.Math.Linear(this.parallaxOffset, targetParallax, dt * 4);
    this.bgImage.x = this.viewW / 2 + this.parallaxOffset;

    // Update Hammer Strike state machine
    if (this.isStriking) {
      this.updateStrike(dt);
    } else {
      this.hammerProgress = Phaser.Math.Linear(this.hammerProgress, 0, dt * 7);
      this.shearAmount = Phaser.Math.Linear(this.shearAmount, 0, dt * 4);
      this.crackAlpha = Math.max(0, this.crackAlpha - dt * 1.4);
      this.coilGlowRight = Phaser.Math.Linear(
        this.coilGlowRight,
        this.evaluation.conductivity / 130,
        dt * 3
      );
    }

    this.hammerSprite.y = Phaser.Math.Linear(
      this.hammerRestY,
      this.hammerStrikeY,
      this.hammerProgress
    );

    // Update Brownout events in Orders mode
    if (this.screen === 'playing' && this.mode === 'orders' && !this.isStriking) {
      if (!this.brownoutActive) {
        this.brownoutCooldown -= dt;
        if (this.brownoutCooldown <= 0) {
          this.startBrownout();
        }
      } else {
        this.brownoutTimeLeft -= dt;
        this.clampProgress = Math.max(0, this.clampProgress - dt * 7.5);
        for (const s of this.lattice) {
          s.jitterX = Math.sin(this.elapsed * 22 + s.col * 1.7 + s.row) * 7.5;
          s.jitterY = Math.cos(this.elapsed * 19 + s.row * 2.1 + s.col) * 5.0;
        }
        if (this.brownoutTimeLeft <= 0) {
          this.failBrownout();
        }
      }
    } else if (!this.brownoutActive) {
      for (const s of this.lattice) {
        s.jitterX = Phaser.Math.Linear(s.jitterX, 0, dt * 10);
        s.jitterY = Phaser.Math.Linear(s.jitterY, 0, dt * 10);
      }
    }

    // Dim overlay during brownout
    const targetDim = this.brownoutActive ? 0.36 + Math.sin(this.elapsed * 16) * 0.08 : 0;
    this.dimOverlayAlpha = Phaser.Math.Linear(this.dimOverlayAlpha, targetDim, dt * 8);
    this.dimRect.setFillStyle(0x060d18, this.dimOverlayAlpha);

    // Decay visual pulses
    this.clampPulseAlpha = Math.max(0, this.clampPulseAlpha - dt * 2.8);
    this.sparkFlashAlpha = Math.max(0, this.sparkFlashAlpha - dt * 2.6);

    // Update Electrons
    const speedFactor =
      (this.evaluation.conductivity / 85) *
      (this.brownoutActive ? 0.32 : 1.0) *
      (this.strikePhase === 'surge' ? 2.1 : 1.0);
    for (const e of this.electrons) {
      e.x += e.vx * speedFactor * dt;
      if (e.x > 1.05) {
        e.x = -0.05;
        e.y = 0.08 + Math.random() * 0.84;
      }
    }

    // Update Sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 460 * dt;
      if (sp.life <= 0) {
        this.sparks.splice(i, 1);
      }
    }

    // Update Floating Labels
    for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
      const fl = this.floatingLabels[i];
      fl.life -= dt;
      fl.y += fl.vy * dt;
      fl.text.setPosition(fl.x, fl.y);
      fl.text.setAlpha(Math.max(0, fl.life / fl.maxLife));
      if (fl.life <= 0) {
        fl.text.destroy();
        this.floatingLabels.splice(i, 1);
      }
    }

    // Render all dynamic layers
    this.drawFurnaceGlow();
    this.drawLatticeAndAtoms();
    this.drawElectronSea();
    this.drawFx();
    this.drawTongs();
  }

  public update(_time: number, delta: number): void {
    this.simStep(delta / 1000);
  }

  // --- Strike Sequence ---

  private computeStrikeResult(): StrikeResult {
    const evalRes = evaluateLattice(this.baseMetal, this.lattice);
    this.evaluation = evalRes;

    let passed = true;
    let reason = 'Alloy survived hammer impact & conducted cleanly!';

    if (this.mode === 'orders') {
      const order = getOrderByIndex(this.orderIndex);
      if (evalRes.isBrittleFail) {
        passed = false;
        reason = 'Alloy shattered! Too many interstitial/large impurities made it brittle.';
      } else if (evalRes.strength < order.minStrength) {
        passed = false;
        reason = `Slip planes sheared! Strength ${evalRes.strength}% < ${order.minStrength}%. Add lock atoms!`;
      } else if (evalRes.conductivity < order.minConductivity) {
        passed = false;
        reason = `Electron sea disrupted! Conductivity ${evalRes.conductivity}% < ${order.minConductivity}%.`;
      } else {
        const alloyName = evalRes.identifiedAlloy ? evalRes.identifiedAlloy.name : 'Custom Alloy';
        reason = `${alloyName} forged! Resisted impact with ${evalRes.conductivity}% conductivity.`;
      }
    } else {
      // Sandbox mode: succeeds if not brittle and conductivity >= 35%
      if (evalRes.isBrittleFail) {
        passed = false;
        reason = 'Brittle fracture! Too many crowding atoms cracked the crystal lattice.';
      } else if (evalRes.conductivity < 35) {
        passed = false;
        reason = 'Electron sea stalled! Too much scattering disrupted current flow.';
      } else {
        const alloyName = evalRes.identifiedAlloy ? evalRes.identifiedAlloy.name : 'Custom Alloy';
        reason = `${alloyName} tested: Strength ${evalRes.strength}%, Conductivity ${evalRes.conductivity}%.`;
      }
    }

    let newlyUnlockedAlloy: AlloyEntry | null = null;
    if (passed && evalRes.identifiedAlloy && !this.unlockedCodex.has(evalRes.identifiedAlloy.id)) {
      newlyUnlockedAlloy = evalRes.identifiedAlloy;
    }

    const reputationDelta =
      passed && this.mode === 'orders'
        ? Math.round((120 + evalRes.strength + evalRes.conductivity) * this.streak)
        : passed
        ? 50
        : 0;
    const powerDelta = passed ? (this.mode === 'orders' ? 10 : 0) : this.mode === 'orders' ? -25 : 0;

    return {
      passed,
      reason,
      evaluation: evalRes,
      reputationDelta,
      powerDelta,
      newlyUnlockedAlloy,
    };
  }

  private updateStrike(dt: number): void {
    this.strikeTimer += dt;
    const res = this.pendingStrikeResult;
    if (!res) {
      this.isStriking = false;
      this.strikePhase = 'idle';
      return;
    }

    if (this.strikePhase === 'windup') {
      this.hammerProgress = -0.22 * Math.min(1, this.strikeTimer / 0.22);
      if (this.strikeTimer >= 0.22) {
        this.strikePhase = 'slam';
        this.strikeTimer = 0;
      }
    } else if (this.strikePhase === 'slam') {
      const p = Math.min(1, this.strikeTimer / 0.12);
      this.hammerProgress = Phaser.Math.Linear(-0.22, 1.0, p * p);
      if (p >= 1) {
        // IMPACT!
        forgeAudio.play('hammer_clang', 0.85, 0.03);
        this.cameras.main.shake(220, 0.011);
        this.spawnSparks(this.latticeCenterX, this.latticeCenterY - this.latticeH * 0.35, 30, 0xffa640);
        if (res.evaluation.isBrittleFail) {
          this.crackAlpha = 1.0;
          this.spawnSparks(this.latticeCenterX, this.latticeCenterY, 24, 0xff4d4d);
        } else if (res.evaluation.strength < 55) {
          // Visible slip plane shear for malleable pure metals / weak lattices
          this.shearAmount = (1 - res.evaluation.slipLockRatio) * 34;
        }
        this.strikePhase = 'surge';
        this.strikeTimer = 0;
        this.surgeWave = 0;
      }
    } else if (this.strikePhase === 'surge') {
      this.hammerProgress = Phaser.Math.Linear(this.hammerProgress, 0.0, dt * 6);
      this.surgeWave = Math.min(1, this.strikeTimer / 0.58);
      if (this.surgeWave >= 1) {
        this.resolveStrike(res);
        this.strikePhase = 'recover';
        this.strikeTimer = 0;
      }
    } else if (this.strikePhase === 'recover') {
      this.hammerProgress = Phaser.Math.Linear(this.hammerProgress, 0, dt * 7);
      if (this.strikeTimer >= 0.65) {
        this.isStriking = false;
        this.strikePhase = 'idle';
        this.surgeWave = -1;
        this.pendingStrikeResult = null;
        if (this.screen === 'playing' && res.passed && this.mode === 'orders') {
          this.orderIndex++;
          const nextOrder = getOrderByIndex(this.orderIndex);
          this.baseMetal = nextOrder.baseMetal;
          this.resetLatticeForBase(this.baseMetal);
        }
        this.emitState();
      }
    }
  }

  private resolveStrike(res: StrikeResult): void {
    if (res.passed) {
      forgeAudio.play('circuit_success', 0.78);
      this.coilGlowRight = 1.2;
      this.spawnSparks(this.rightCoilTip.x, this.rightCoilTip.y, 26, 0x48e5ff);
      this.spawnSparks(this.rightCoilTip.x, this.rightCoilTip.y, 14, 0xffd166);
      this.forgedCount++;
      this.score += res.reputationDelta;
      this.highScore = Math.max(this.highScore, this.score);
      if (this.mode === 'orders') {
        this.streak++;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        this.power = Math.min(100, this.power + res.powerDelta);
      }
      this.spawnFloatingText(
        this.latticeCenterX,
        this.latticeCenterY - 75,
        `+${res.reputationDelta} REP!`,
        '#4be38a'
      );

      if (res.newlyUnlockedAlloy) {
        this.unlockedCodex.add(res.newlyUnlockedAlloy.id);
        forgeAudio.play('codex_unlock', 0.8);
        this.bus.emit('toast', {
          text: `CODEX UNLOCKED: ${res.newlyUnlockedAlloy.name}! (${res.reason})`,
          kind: 'codex',
        });
      } else {
        this.bus.emit('toast', { text: res.reason, kind: 'success' });
      }
    } else {
      forgeAudio.play('spark_fail', 0.82);
      this.cameras.main.shake(260, 0.015);
      this.sparkFlashAlpha = 0.95;
      this.coilGlowRight = 0.05;
      this.spawnSparks(this.latticeCenterX, this.latticeCenterY, 34, 0x5ceeff);
      this.spawnSparks(this.latticeCenterX, this.latticeCenterY, 22, 0xff5a36);
      if (this.mode === 'orders') {
        this.streak = 1;
        this.power = Math.max(0, this.power + res.powerDelta);
      }
      this.spawnFloatingText(
        this.latticeCenterX,
        this.latticeCenterY - 75,
        this.mode === 'orders' ? 'SPARK FAIL! -25% PWR' : 'ALLOY FAILED!',
        '#ff6b6b'
      );
      this.bus.emit('toast', { text: res.reason, kind: 'fail' });

      if (this.mode === 'orders' && this.power <= 0) {
        this.screen = 'gameover';
        this.brownoutActive = false;
      }
    }

    this.persistProgress();
    this.emitState();
  }

  private startBrownout(): void {
    this.brownoutActive = true;
    this.brownoutTimeLeft = 6.0;
    this.clampProgress = 12;
    forgeAudio.play('brownout_warn', 0.72);
    this.emitState();
  }

  private failBrownout(): void {
    this.brownoutActive = false;
    this.brownoutCooldown = 21 + Math.random() * 6;
    this.clampProgress = 0;
    this.sparkFlashAlpha = 0.75;
    forgeAudio.play('spark_fail', 0.7);
    this.cameras.main.shake(180, 0.01);
    this.power = Math.max(0, this.power - 12);
    this.spawnFloatingText(this.latticeCenterX, this.latticeCenterY - 60, 'BROWNOUT SURGE! -12% PWR', '#ff7b54');
    this.bus.emit('toast', { text: 'Grid dip rattled the lattice! Tap CLAMP quickly next time.', kind: 'fail' });
    if (this.power <= 0) {
      this.screen = 'gameover';
    }
    this.emitState();
  }

  // --- Lattice Placement & Pointer Logic ---

  private resetLatticeForBase(base: BaseMetal): void {
    this.lattice = createInitialLattice(base);
    this.evaluation = evaluateLattice(base, this.lattice);
    this.rebuildAtomLabels();
  }

  private rebuildAtomLabels(): void {
    for (const txt of this.atomLabels.values()) {
      txt.destroy();
    }
    this.atomLabels.clear();

    for (const site of this.lattice) {
      const txt = this.add
        .text(0, 0, site.atom ?? '+', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: site.siteType === 'interstitial' ? '12px' : '15px',
          fontStyle: 'bold',
          color: '#18120e',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(9);
      this.atomLabels.set(site.id, txt);
    }
    this.syncAtomLabels();
  }

  private getSiteWorldPos(site: LatticeSite): { x: number; y: number } {
    const left = this.latticeCenterX - this.latticeW * 0.5;
    const top = this.latticeCenterY - this.latticeH * 0.5;
    const colStep = this.latticeW / 5;
    const rowStep = this.latticeH / 3;

    // Slip-plane shear shifts top row right and bottom row slightly left
    const shearRowOffset =
      site.siteType === 'substitutional'
        ? site.row === 0
          ? this.shearAmount
          : site.row === 1
          ? this.shearAmount * 0.42
          : 0
        : site.row === 0
        ? this.shearAmount * 0.7
        : this.shearAmount * 0.2;

    if (site.siteType === 'substitutional') {
      return {
        x: left + colStep * (site.col + 0.5) + shearRowOffset + site.jitterX,
        y: top + rowStep * (site.row + 0.5) + site.jitterY,
      };
    } else {
      return {
        x: left + colStep * (site.col + 1.0) + shearRowOffset + site.jitterX,
        y: top + rowStep * (site.row + 1.0) + site.jitterY,
      };
    }
  }

  private syncAtomLabels(): void {
    for (const site of this.lattice) {
      const txt = this.atomLabels.get(site.id);
      if (!txt) continue;
      const pos = this.getSiteWorldPos(site);
      txt.setPosition(pos.x, pos.y);
      if (site.atom) {
        const def = ATOMS[site.atom];
        txt.setText(def.symbol);
        txt.setColor(def.textHex);
        txt.setVisible(true);
      } else {
        txt.setVisible(false);
      }
    }
  }

  private findClosestSite(x: number, y: number, kind: ImpurityKind | 'any'): LatticeSite | null {
    const desiredType = kind === 'any' ? null : ATOMS[kind].siteType;
    let best: LatticeSite | null = null;
    let bestDist = 34;

    for (const site of this.lattice) {
      if (desiredType && site.siteType !== desiredType) continue;
      const pos = this.getSiteWorldPos(site);
      const d = Phaser.Math.Distance.Between(x, y, pos.x, pos.y);
      if (d < bestDist) {
        bestDist = d;
        best = site;
      }
    }
    return best;
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    this.pointerX = pointer.x;
    this.pointerY = pointer.y;
    if (this.screen === 'playing' && !this.isStriking) {
      const target = this.findClosestSite(pointer.x, pointer.y, this.selectedImpurity);
      this.hoveredSiteId = target ? target.id : null;
    } else {
      this.hoveredSiteId = null;
    }
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    forgeAudio.unlock();
    this.pointerX = pointer.x;
    this.pointerY = pointer.y;
    if (this.screen !== 'playing' || this.isStriking) return;

    // Right click removes an impurity atom
    if (pointer.rightButtonDown()) {
      const anySite = this.findClosestSite(pointer.x, pointer.y, 'any');
      if (anySite) this.removeImpurityFromSite(anySite);
      return;
    }

    const site = this.findClosestSite(pointer.x, pointer.y, this.selectedImpurity);
    if (site) {
      this.toggleSiteAtom(site, this.selectedImpurity);
    } else {
      // Allow tapping an occupied impurity of another type to remove it
      const anySite = this.findClosestSite(pointer.x, pointer.y, 'any');
      if (anySite && anySite.atom && anySite.atom !== this.baseMetal) {
        this.removeImpurityFromSite(anySite);
      }
    }
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (this.isDraggingAtom && this.screen === 'playing' && !this.isStriking) {
      const site = this.findClosestSite(pointer.x, pointer.y, this.selectedImpurity);
      if (site) {
        this.toggleSiteAtom(site, this.selectedImpurity, true);
      }
    }
    this.isDraggingAtom = false;
    this.emitState();
  }

  private toggleSiteAtom(site: LatticeSite, kind: ImpurityKind, forcePlace = false): void {
    if (site.siteType === 'substitutional') {
      if (!forcePlace && site.atom === kind) {
        site.atom = this.baseMetal;
        forgeAudio.play('atom_remove', 0.55);
      } else {
        site.atom = kind;
        forgeAudio.play('atom_place', 0.65);
        const pos = this.getSiteWorldPos(site);
        this.spawnSparks(pos.x, pos.y, 8, ATOMS[kind].rimHex);
      }
    } else {
      if (!forcePlace && site.atom === kind) {
        site.atom = null;
        forgeAudio.play('atom_remove', 0.55);
      } else {
        site.atom = kind;
        forgeAudio.play('atom_place', 0.65);
        const pos = this.getSiteWorldPos(site);
        this.spawnSparks(pos.x, pos.y, 10, 0xffad5c);
      }
    }
    this.evaluation = evaluateLattice(this.baseMetal, this.lattice);
    this.syncAtomLabels();
    this.emitState();
  }

  private removeImpurityFromSite(site: LatticeSite): void {
    if (site.siteType === 'substitutional' && site.atom !== this.baseMetal) {
      site.atom = this.baseMetal;
      forgeAudio.play('atom_remove', 0.55);
    } else if (site.siteType === 'interstitial' && site.atom !== null) {
      site.atom = null;
      forgeAudio.play('atom_remove', 0.55);
    } else {
      return;
    }
    this.evaluation = evaluateLattice(this.baseMetal, this.lattice);
    this.syncAtomLabels();
    this.emitState();
  }

  // --- Rendering Helpers ---

  private drawFurnaceGlow(): void {
    const g = this.furnaceGlowGfx;
    g.clear();
    const baseR = Math.min(this.viewW, this.viewH) * 0.48;
    const pulse = 0.045 + Math.sin(this.elapsed * 2.4) * 0.015;
    g.fillStyle(0xff842b, pulse * 0.55);
    g.fillCircle(this.viewW * 0.5, this.viewH * 0.52, baseR);
    g.fillStyle(0xff842b, pulse * 0.75);
    g.fillCircle(this.viewW * 0.5, this.viewH * 0.52, baseR * 0.68);
    g.fillStyle(0xffa44a, pulse);
    g.fillCircle(this.viewW * 0.5, this.viewH * 0.52, baseR * 0.38);
  }

  private drawLatticeAndAtoms(): void {
    const bg = this.latticeBgGfx;
    const ag = this.atomGfx;
    bg.clear();
    ag.clear();

    const left = this.latticeCenterX - this.latticeW * 0.5 - 12;
    const top = this.latticeCenterY - this.latticeH * 0.5 - 10;
    const boxW = this.latticeW + 24;
    const boxH = this.latticeH + 20;

    // Magnetic containment chamber backing behind the crystal lattice
    bg.fillStyle(0x0c1118, 0.78);
    bg.fillRoundedRect(left, top, boxW, boxH, 10);
    bg.lineStyle(2, this.brownoutActive ? 0x48e5ff : 0xd97a3a, 0.85);
    bg.strokeRoundedRect(left, top, boxW, boxH, 10);

    // Subtle slip-plane dashed lines between cation rows
    const rowStep = this.latticeH / 3;
    bg.lineStyle(1, 0x48e5ff, 0.22);
    for (let r = 1; r <= 2; r++) {
      const py = this.latticeCenterY - this.latticeH * 0.5 + rowStep * r;
      bg.beginPath();
      bg.moveTo(left + 10, py);
      bg.lineTo(left + boxW - 10, py);
      bg.strokePath();
    }

    // Power conduit cables connecting left/right Tesla coils to the lattice chamber
    bg.lineStyle(4, 0x48e5ff, this.brownoutActive ? 0.28 : 0.65);
    bg.beginPath();
    bg.moveTo(this.leftCoilTip.x, this.leftCoilTip.y);
    bg.lineTo(left, this.latticeCenterY);
    bg.strokePath();

    bg.lineStyle(4, 0x48e5ff, Math.min(0.95, this.coilGlowRight));
    bg.beginPath();
    bg.moveTo(left + boxW, this.latticeCenterY);
    bg.lineTo(this.rightCoilTip.x, this.rightCoilTip.y);
    bg.strokePath();

    const baseRadius = Math.min(this.latticeW / 12.8, this.latticeH / 7.5);

    // Draw substitutional cation nodes first
    for (const site of this.lattice) {
      if (site.siteType !== 'substitutional') continue;
      const pos = this.getSiteWorldPos(site);
      const atomKey = site.atom ?? this.baseMetal;
      const def = ATOMS[atomKey];
      const radius = baseRadius * def.radiusRatio;
      const isHovered = this.hoveredSiteId === site.id;

      // Subtle glow for substitutional impurities
      if (atomKey !== this.baseMetal) {
        ag.fillStyle(def.rimHex, 0.22);
        ag.fillCircle(pos.x, pos.y, radius + 6);
      }

      ag.fillStyle(def.fillHex, 1);
      ag.fillCircle(pos.x, pos.y, radius);
      ag.lineStyle(isHovered ? 3 : 2, isHovered ? 0x6df2ff : def.rimHex, 1);
      ag.strokeCircle(pos.x, pos.y, radius);

      // Specular metallic highlight
      ag.fillStyle(0xffffff, 0.32);
      ag.fillCircle(pos.x - radius * 0.28, pos.y - radius * 0.28, radius * 0.26);
    }

    // Draw interstitial diamond pockets + Carbon atoms
    const showInterstitialGuide = this.selectedImpurity === 'C';
    for (const site of this.lattice) {
      if (site.siteType !== 'interstitial') continue;
      const pos = this.getSiteWorldPos(site);
      const isHovered = this.hoveredSiteId === site.id;

      if (site.atom === 'C') {
        const def = ATOMS.C;
        const r = baseRadius * def.radiusRatio;
        ag.fillStyle(0xff9d3b, 0.26);
        ag.fillCircle(pos.x, pos.y, r + 5);
        ag.fillStyle(def.fillHex, 1);
        ag.fillCircle(pos.x, pos.y, r);
        ag.lineStyle(isHovered ? 3 : 2, isHovered ? 0x6df2ff : def.rimHex, 1);
        ag.strokeCircle(pos.x, pos.y, r);
      } else {
        const d = showInterstitialGuide ? 9 : 6;
        ag.lineStyle(isHovered ? 2.5 : 1.5, isHovered ? 0x6df2ff : 0xffa64d, showInterstitialGuide ? 0.85 : 0.35);
        ag.beginPath();
        ag.moveTo(pos.x, pos.y - d);
        ag.lineTo(pos.x + d, pos.y);
        ag.lineTo(pos.x, pos.y + d);
        ag.lineTo(pos.x - d, pos.y);
        ag.closePath();
        ag.strokePath();
      }
    }

    this.syncAtomLabels();
  }

  private drawElectronSea(): void {
    const g = this.electronGfx;
    g.clear();

    const left = this.latticeCenterX - this.latticeW * 0.5 - 6;
    const top = this.latticeCenterY - this.latticeH * 0.5;
    const alphaBase = this.brownoutActive ? 0.35 : 0.85;

    for (const e of this.electrons) {
      const px = left + e.x * (this.latticeW + 12);
      const py = top + e.y * this.latticeH + Math.sin(this.elapsed * 5 + e.phase) * 5;
      const color = e.gold ? 0xffd166 : 0x48e5ff;

      g.fillStyle(color, alphaBase * 0.28);
      g.fillCircle(px, py, e.size * 2.1);
      g.fillStyle(color, alphaBase);
      g.fillCircle(px, py, e.size);
    }

    // Active surge wave sweeping across lattice on hammer test
    if (this.surgeWave >= 0 && this.surgeWave <= 1) {
      const waveX = left + this.surgeWave * (this.latticeW + 12);
      g.fillStyle(0x7af5ff, 0.28);
      g.fillRect(waveX - 18, top - 6, 36, this.latticeH + 12);
      g.lineStyle(3, 0xffffff, 0.85);
      g.beginPath();
      g.moveTo(waveX, top - 6);
      g.lineTo(waveX, top + this.latticeH + 6);
      g.strokePath();
    }
  }

  private drawFx(): void {
    const g = this.fxGfx;
    g.clear();

    // Left Tesla coil glow
    const leftGlow = this.brownoutActive ? 0.25 : 0.72 + Math.sin(this.elapsed * 9) * 0.14;
    g.fillStyle(0x48e5ff, leftGlow * 0.32);
    g.fillCircle(this.leftCoilTip.x, this.leftCoilTip.y, 34);
    g.fillStyle(0xbef9ff, leftGlow * 0.8);
    g.fillCircle(this.leftCoilTip.x, this.leftCoilTip.y, 11);

    // Right Load coil glow
    const rightGlow = Math.max(0.08, this.coilGlowRight * (this.brownoutActive ? 0.3 : 1.0));
    g.fillStyle(0x48e5ff, rightGlow * 0.35);
    g.fillCircle(this.rightCoilTip.x, this.rightCoilTip.y, 36);
    if (rightGlow > 0.75) {
      g.fillStyle(0xffd166, (rightGlow - 0.5) * 0.45);
      g.fillCircle(this.rightCoilTip.x, this.rightCoilTip.y, 48);
    }
    g.fillStyle(0xffffff, Math.min(1, rightGlow * 0.85));
    g.fillCircle(this.rightCoilTip.x, this.rightCoilTip.y, 10);

    // Brittle fracture lines
    if (this.crackAlpha > 0.01) {
      g.lineStyle(3, 0xff5a4f, this.crackAlpha);
      g.beginPath();
      g.moveTo(this.latticeCenterX - 70, this.latticeCenterY - 75);
      g.lineTo(this.latticeCenterX - 15, this.latticeCenterY - 12);
      g.lineTo(this.latticeCenterX + 22, this.latticeCenterY + 18);
      g.lineTo(this.latticeCenterX + 68, this.latticeCenterY + 75);
      g.strokePath();
    }

    // Magnetic Clamp shockwave ring
    if (this.clampPulseAlpha > 0.01) {
      const r = (1 - this.clampPulseAlpha) * 210 + 40;
      g.lineStyle(4, 0x6df2ff, this.clampPulseAlpha);
      g.strokeCircle(this.latticeCenterX, this.latticeCenterY, r);
    }

    // Electric spark discharge flash on failure
    if (this.sparkFlashAlpha > 0.01) {
      g.fillStyle(0x9ff6ff, this.sparkFlashAlpha * 0.25);
      g.fillRect(0, 0, this.viewW, this.viewH);
      g.lineStyle(3, 0xffffff, this.sparkFlashAlpha);
      g.beginPath();
      let lx = this.leftCoilTip.x;
      let ly = this.leftCoilTip.y;
      g.moveTo(lx, ly);
      for (let i = 1; i <= 7; i++) {
        lx = Phaser.Math.Linear(this.leftCoilTip.x, this.rightCoilTip.x, i / 7);
        ly = this.latticeCenterY + (Math.random() - 0.5) * 90;
        g.lineTo(lx, ly);
      }
      g.strokePath();
    }

    // Sparks
    for (const sp of this.sparks) {
      const alpha = Math.max(0, sp.life / sp.maxLife);
      g.fillStyle(sp.color, alpha);
      g.fillCircle(sp.x, sp.y, sp.size);
    }
  }

  private drawTongs(): void {
    const g = this.tongsHeldGfx;
    g.clear();

    const nearLattice =
      this.screen === 'playing' &&
      !this.isStriking &&
      (this.isDraggingAtom ||
        Math.abs(this.pointerX - this.latticeCenterX) < this.latticeW * 0.72 &&
          Math.abs(this.pointerY - this.latticeCenterY) < this.latticeH * 0.85);

    this.tongsSprite.setVisible(nearLattice);
    if (!nearLattice) return;

    this.tongsSprite.setPosition(this.pointerX, this.pointerY);
    const def = ATOMS[this.selectedImpurity];
    const r = this.selectedImpurity === 'C' ? 11 : 16;

    // Glowing magnetic aura + held atom inside tongs tips
    g.fillStyle(0x48e5ff, 0.28);
    g.fillCircle(this.pointerX, this.pointerY, r + 8);
    g.fillStyle(def.fillHex, 0.92);
    g.fillCircle(this.pointerX, this.pointerY, r);
    g.lineStyle(2, def.rimHex, 1);
    g.strokeCircle(this.pointerX, this.pointerY, r);
  }

  private spawnSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 240;
      const maxLife = 0.25 + Math.random() * 0.45;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        life: maxLife,
        maxLife,
        color,
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const text = this.add
      .text(x, y, message, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color,
        stroke: '#100c0d',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(16);

    this.floatingLabels.push({
      x,
      y,
      vy: -38,
      text,
      life: 1.35,
      maxLife: 1.35,
    });
  }

  private persistProgress(): void {
    saveProgress({
      schemaVersion: 1,
      highScore: this.highScore,
      bestStreak: this.bestStreak,
      unlockedCodex: Array.from(this.unlockedCodex),
    }).catch(() => {});
  }

  private emitState(): void {
    this.bus.emit('stateChanged', this.getRuntimeState());
  }
}

export { ALLOY_CODEX };
