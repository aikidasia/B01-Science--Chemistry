import Phaser from 'phaser';
import { audio } from '../audio';
import {
  buildChoices,
  getConservationSummary,
  pickNextEquation,
  type ShuffledChoice,
} from '../chemistry';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, triggerHaptic } from '../platform';
import type {
  GameScreen,
  GameStateSnapshot,
  LossReason,
  NuclearEquation,
  NuclideTerm,
  SaveData,
} from '../types';

interface NeutronSim {
  /** Normalized position inside reactor core window: x in [0,1], y in [0,1] */
  nx: number;
  ny: number;
  vx: number;
  vy: number;
  age: number;
  sprite: Phaser.GameObjects.Image;
}

interface VaporParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  scale: number;
  sprite: Phaser.GameObjects.Image;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  sprite: Phaser.GameObjects.Image;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  topBarH: number;
  // Pipe zone (left)
  pipeX: number;
  pipeTopY: number;
  pipeBotY: number;
  pipeScale: number;
  jointCoords: { x: number; y: number }[];
  clampDockX: number;
  clampDockY: number;
  clampScale: number;
  // Reactor zone (center-left)
  reactorX: number;
  reactorY: number;
  reactorScale: number;
  windowRect: { x: number; y: number; w: number; h: number };
  rodSliderX: number;
  rodSliderTop: number;
  rodSliderBot: number;
  coolantBtnX: number;
  coolantBtnY: number;
  coolantBtnW: number;
  coolantBtnH: number;
  autoX: number;
  autoY: number;
  autoScale: number;
  // Equation panel (right)
  eqX: number;
  eqY: number;
  eqW: number;
  eqH: number;
}

const FONT_UI = '"Chakra Petch", sans-serif';
const FONT_MONO = '"Space Mono", monospace';

// Exact window bbox in reactor_vessel.png (512x512): x0:159, y0:125, w:194, h:273
const VESSEL_WIN = { x0: 159 / 512, y0: 125 / 512, w: 194 / 512, h: 273 / 512 };

export class ReactorScene extends Phaser.Scene {
  // --- Game state ---
  private screen: GameScreen = 'title';
  private score = 0;
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private shift = 1;
  private shiftDuration = 60;
  private shiftTimeLeft = 60;
  private kFactor = 1.0;
  private temperature = 32; // 0..100 (100 = meltdown)
  private cityPower = 55; // 0..100 MW%
  private gridStability = 100; // 0..100 (0 = blackout)
  private rodDepth = 0.5; // 0 (raised) .. 1 (fully inserted)
  private targetRodDepth = 0.5;
  private coolantCooldown = 0; // seconds remaining
  private coolantFlashTimer = 0;
  private equationsSolved = 0;
  private equationStreak = 0;
  private leaksSealed = 0;
  private activeLeakPipe = -1; // -1 none, 0 top/left, 1 bottom/right
  private leakSeverity = 0;
  private nextLeakTimer = 14;
  private autoBalancerLevel = 0;
  private autoBalancerEnabled = true;
  private lossReason: LossReason = null;
  private paused = false;
  private warningBeepTimer = 0;
  private driftPhase = 0;
  private elapsedTotal = 0;

  // --- Equation state ---
  private currentEquation!: NuclearEquation;
  private currentChoices: ShuffledChoice[] = [];
  private eqFeedbackTimer = 0;
  private eqFeedbackText = '';
  private eqFeedbackColor = '#5ef2ff';
  private eqSolvedPulse = 0;

  // --- Simulation entities ---
  private neutrons: NeutronSim[] = [];
  private vapors: VaporParticle[] = [];
  private sparks: SparkParticle[] = [];
  private vaporSpawnAccum = 0;
  private fissionSpawnAccum = 0;

  // --- Input state ---
  private keys!: {
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
    one: Phaser.Input.Keyboard.Key;
    two: Phaser.Input.Keyboard.Key;
    three: Phaser.Input.Keyboard.Key;
    keyA: Phaser.Input.Keyboard.Key;
    keyM: Phaser.Input.Keyboard.Key;
  };
  private isDraggingRod = false;
  private isDraggingClamp = false;
  private holdingRaise = false;
  private holdingLower = false;
  private clampHomePos = { x: 0, y: 0 };

  // --- Layout ---
  private layout!: LayoutMetrics;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  // --- Display Objects ---
  private bgImage!: Phaser.GameObjects.Image;
  private bgScrim!: Phaser.GameObjects.Graphics;
  private deskGlassOverlay!: Phaser.GameObjects.Graphics;

  // Reactor vessel & internals
  private coreGlowGfx!: Phaser.GameObjects.Graphics;
  private coreMaskGfx!: Phaser.GameObjects.Graphics;
  private coreMask!: Phaser.Display.Masks.GeometryMask;
  private reactorVessel!: Phaser.GameObjects.Image;
  private boronRods: Phaser.GameObjects.Image[] = [];
  private rodBarGfx!: Phaser.GameObjects.Graphics;
  private rodSliderGfx!: Phaser.GameObjects.Graphics;
  private rodHandleZone!: Phaser.GameObjects.Zone;
  private raiseBtnContainer!: Phaser.GameObjects.Container;
  private lowerBtnContainer!: Phaser.GameObjects.Container;
  private kMeterGfx!: Phaser.GameObjects.Graphics;
  private kValueText!: Phaser.GameObjects.Text;
  private kStatusText!: Phaser.GameObjects.Text;

  // Coolant Flush Button
  private coolantBtnBg!: Phaser.GameObjects.Graphics;
  private coolantBtnLabel!: Phaser.GameObjects.Text;
  private coolantBtnZone!: Phaser.GameObjects.Zone;

  // Auto-Balancer module
  private autoPanelGfx!: Phaser.GameObjects.Graphics;
  private autoSprite!: Phaser.GameObjects.Image;
  private autoTitleText!: Phaser.GameObjects.Text;
  private autoStatusText!: Phaser.GameObjects.Text;
  private autoZone!: Phaser.GameObjects.Zone;

  // Coolant Pipes & Clamp
  private pipePanelGfx!: Phaser.GameObjects.Graphics;
  private pipeSprites: Phaser.GameObjects.Image[] = [];
  private leakAlertGfx!: Phaser.GameObjects.Graphics;
  private leakBannerText!: Phaser.GameObjects.Text;
  private clampDockGfx!: Phaser.GameObjects.Graphics;
  private clampDockLabel!: Phaser.GameObjects.Text;
  private pipeClamp!: Phaser.GameObjects.Image;

  // Top HUD
  private topHudGfx!: Phaser.GameObjects.Graphics;
  private hudShiftText!: Phaser.GameObjects.Text;
  private hudTimerText!: Phaser.GameObjects.Text;
  private hudPowerLabel!: Phaser.GameObjects.Text;
  private hudTempLabel!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudMuteBtn!: Phaser.GameObjects.Container;
  private hudMuteText!: Phaser.GameObjects.Text;

  // Right Equation Console
  private eqPanelGfx!: Phaser.GameObjects.Graphics;
  private eqCategoryText!: Phaser.GameObjects.Text;
  private eqStreakText!: Phaser.GameObjects.Text;
  private eqHintText!: Phaser.GameObjects.Text;
  private eqFeedbackLabel!: Phaser.GameObjects.Text;
  private eqFormulaContainer!: Phaser.GameObjects.Container;
  private choiceContainers: Phaser.GameObjects.Container[] = [];
  private choiceBgs: Phaser.GameObjects.Graphics[] = [];
  private choiceZones: Phaser.GameObjects.Zone[] = [];

  // Overlays (Title, Shift Complete, Game Over)
  private overlayContainer!: Phaser.GameObjects.Container;

  constructor() {
    super('ReactorScene');
  }

  public init(): void {
    this.screen = 'title';
    this.score = 0;
    this.shift = 1;
    this.shiftDuration = 60;
    this.shiftTimeLeft = 60;
    this.kFactor = 1.0;
    this.temperature = 30;
    this.cityPower = 55;
    this.gridStability = 100;
    this.rodDepth = 0.5;
    this.targetRodDepth = 0.5;
    this.coolantCooldown = 0;
    this.coolantFlashTimer = 0;
    this.equationsSolved = 0;
    this.equationStreak = 0;
    this.leaksSealed = 0;
    this.activeLeakPipe = -1;
    this.leakSeverity = 0;
    this.nextLeakTimer = 14;
    this.autoBalancerLevel = 0;
    this.autoBalancerEnabled = true;
    this.lossReason = null;
    this.paused = false;
    this.isDraggingRod = false;
    this.isDraggingClamp = false;
    this.holdingRaise = false;
    this.holdingLower = false;
    this.neutrons = [];
    this.vapors = [];
    this.sparks = [];
    this.boronRods = [];
    this.pipeSprites = [];
    this.choiceContainers = [];
    this.choiceBgs = [];
    this.choiceZones = [];
  }

  public create(): void {
    this.layout = this.computeLayout(this.scale.width, this.scale.height);

    // Non-blocking save hydration
    loadSaveData().then((data) => {
      this.saveData = data;
      this.refreshOverlayIfVisible();
    });

    this.buildBackground();
    this.buildTopHud();
    this.buildPipesAndClamp();
    this.buildReactorCore();
    this.buildEquationConsole();
    this.buildOverlayContainer();
    this.setupInputs();

    // Seed initial neutrons & equation
    this.seedNeutrons(16);
    this.loadNewEquation(null);

    // Apply initial layout
    this.applyLayout();
    this.renderOverlay();

    // Register resize listener and clean up on shutdown
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.layout = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
      this.renderOverlay();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      audio.updateReactorHum(0, 0, false);
    });

    // Expose deterministic window.game handle
    this.exposeGameHandle();
  }

  private exposeGameHandle(): void {
    const getSnapshot = (): GameStateSnapshot => ({
      screen: this.screen,
      score: Math.round(this.score),
      bestScore: Math.max(this.saveData.bestScore, Math.round(this.score)),
      lives: this.screen === 'gameover' ? 0 : 1,
      shift: this.shift,
      shiftTimeLeft: Number(this.shiftTimeLeft.toFixed(2)),
      shiftDuration: this.shiftDuration,
      kFactor: Number(this.kFactor.toFixed(3)),
      temperature: Number(this.temperature.toFixed(1)),
      cityPower: Number(this.cityPower.toFixed(1)),
      gridStability: Number(this.gridStability.toFixed(1)),
      rodDepth: Number(this.rodDepth.toFixed(3)),
      coolantCooldown: Number(this.coolantCooldown.toFixed(2)),
      equationsSolved: this.equationsSolved,
      equationStreak: this.equationStreak,
      leaksSealed: this.leaksSealed,
      activeLeakPipe: this.activeLeakPipe,
      leakSeverity: Number(this.leakSeverity.toFixed(2)),
      autoBalancerLevel: this.autoBalancerLevel,
      autoBalancerEnabled: this.autoBalancerEnabled,
      lossReason: this.lossReason,
      muted: audio.muted,
      player: {
        x: Math.round(this.layout?.reactorX ?? 0),
        y: Math.round(this.layout?.reactorY ?? 0),
        rodDepth: Number(this.rodDepth.toFixed(3)),
      },
    });

    window.game = {
      get state() {
        return getSnapshot();
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => {
        this.startShift(1, true);
      },
    };
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const compact = w < 900 || h < 480;
    const topBarH = compact ? 44 : 56;
    const pad = compact ? 10 : 18;
    const bodyTop = topBarH + pad;
    const bodyH = Math.max(240, h - bodyTop - pad);
    const bodyMidY = bodyTop + bodyH * 0.5;

    // 3 horizontal columns:
    // Left: Coolant Pipes & Clamp Dock (~21% width)
    // Center: Reactor Core + Rod Slider + Coolant Flush + Auto-Balancer (~39% width)
    // Right: Atomic-Mass Equation Console (~36% width)
    const pipeColW = Math.max(126, Math.min(220, w * 0.19));
    const eqW = Math.max(255, Math.min(440, w * 0.365));
    const centerStart = pad + pipeColW + pad * 0.7;
    const centerEnd = w - pad - eqW - pad * 0.7;
    const centerW = Math.max(220, centerEnd - centerStart);

    // Pipe column geometry
    const pipeX = pad + pipeColW * 0.5;
    const pipeAreaH = bodyH * 0.66;
    const pipeScale = Math.min((pipeAreaH * 0.48) / 512, (pipeColW * 0.52) / 256);
    const pipeH = 512 * pipeScale;
    const pipeTopY = bodyTop + pipeH * 0.54 + (compact ? 16 : 22);
    const pipeBotY = pipeTopY + pipeH * 0.96;
    // Joint center is exact middle of coolant_pipe.png
    const jointCoords = [
      { x: pipeX, y: pipeTopY },
      { x: pipeX, y: pipeBotY },
    ];
    const clampDockX = pipeX;
    const clampDockY = bodyTop + bodyH - (compact ? 42 : 58);
    const clampScale = Math.min((compact ? 64 : 84) / 256, (pipeColW * 0.52) / 256);

    // Reactor center geometry
    const vesselMaxH = bodyH * (compact ? 0.66 : 0.68);
    const vesselMaxW = centerW * 0.58;
    const reactorScale = Math.min(vesselMaxH / 512, vesselMaxW / 512);
    const vesselSize = 512 * reactorScale;
    const reactorX = centerStart + centerW * 0.44;
    const reactorY = bodyTop + vesselSize * 0.5 + (compact ? 8 : 16);

    const winX = reactorX - vesselSize * 0.5 + VESSEL_WIN.x0 * vesselSize;
    const winY = reactorY - vesselSize * 0.5 + VESSEL_WIN.y0 * vesselSize;
    const winW = VESSEL_WIN.w * vesselSize;
    const winH = VESSEL_WIN.h * vesselSize;

    const rodSliderX = reactorX + vesselSize * 0.38 + (compact ? 16 : 24);
    const rodSliderTop = winY + 6;
    const rodSliderBot = winY + winH - 6;

    // Coolant flush & Auto-balancer along bottom of center column
    const bottomRowY = bodyTop + bodyH - (compact ? 34 : 44);
    const coolantBtnW = Math.min(compact ? 138 : 176, centerW * 0.54);
    const coolantBtnH = compact ? 42 : 48;
    const coolantBtnX = centerStart + coolantBtnW * 0.5 + 4;
    const coolantBtnY = bottomRowY;

    const autoX = centerEnd - (compact ? 54 : 74);
    const autoY = bottomRowY;
    const autoScale = (compact ? 48 : 64) / 256;

    // Equation panel geometry
    const eqX = w - pad - eqW;
    const eqY = bodyTop;
    const eqH = bodyH;

    return {
      w,
      h,
      compact,
      topBarH,
      pipeX,
      pipeTopY,
      pipeBotY,
      pipeScale,
      jointCoords,
      clampDockX,
      clampDockY,
      clampScale,
      reactorX,
      reactorY,
      reactorScale,
      windowRect: { x: winX, y: winY, w: winW, h: winH },
      rodSliderX,
      rodSliderTop,
      rodSliderBot,
      coolantBtnX,
      coolantBtnY,
      coolantBtnW,
      coolantBtnH,
      autoX,
      autoY,
      autoScale,
      eqX,
      eqY,
      eqW,
      eqH,
    };
  }

  private buildBackground(): void {
    this.bgImage = this.add.image(0, 0, 'bg_desk').setOrigin(0.5, 0.5).setDepth(0);
    this.bgScrim = this.add.graphics().setDepth(1);
    this.deskGlassOverlay = this.add.graphics().setDepth(2);
  }

  private buildTopHud(): void {
    this.topHudGfx = this.add.graphics().setDepth(30);

    this.hudShiftText = this.add
      .text(0, 0, 'SHIFT 1', {
        fontFamily: FONT_UI,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#6ff6ff',
      })
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.hudTimerText = this.add
      .text(0, 0, '01:00', {
        fontFamily: FONT_MONO,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.hudPowerLabel = this.add
      .text(0, 0, 'CITY POWER 55%', {
        fontFamily: FONT_UI,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#8cf6ff',
      })
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.hudTempLabel = this.add
      .text(0, 0, 'CORE TEMP 30°', {
        fontFamily: FONT_UI,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffd080',
      })
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.hudScoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: FONT_MONO,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#e8fbff',
      })
      .setOrigin(1, 0.5)
      .setDepth(31);

    // Mute button
    this.hudMuteBtn = this.add.container(0, 0).setDepth(32);
    const muteBg = this.add.graphics();
    muteBg.fillStyle(0x0c2238, 0.9);
    muteBg.lineStyle(1.5, 0x35c9ff, 0.75);
    muteBg.fillRoundedRect(-22, -16, 44, 32, 6);
    muteBg.strokeRoundedRect(-22, -16, 44, 32, 6);
    this.hudMuteText = this.add
      .text(0, 0, 'SFX', {
        fontFamily: FONT_MONO,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#7ef4ff',
      })
      .setOrigin(0.5);
    const muteHit = this.add.zone(0, 0, 46, 36).setInteractive({ useHandCursor: true });
    muteHit.on('pointerdown', () => {
      audio.unlock();
      const muted = audio.toggleMute();
      this.hudMuteText.setText(muted ? 'OFF' : 'SFX');
      this.hudMuteText.setColor(muted ? '#ff7d7d' : '#7ef4ff');
      if (!muted) audio.play('ui_click', 0.6);
    });
    this.hudMuteBtn.add([muteBg, this.hudMuteText, muteHit]);
  }

  private buildPipesAndClamp(): void {
    this.pipePanelGfx = this.add.graphics().setDepth(4);
    for (let i = 0; i < 2; i++) {
      const pipe = this.add.image(0, 0, 'coolant_pipe').setOrigin(0.5).setDepth(8);
      this.pipeSprites.push(pipe);
    }

    this.leakAlertGfx = this.add.graphics().setDepth(16);
    this.leakBannerText = this.add
      .text(0, 0, 'COOLANT LOOP OK', {
        fontFamily: FONT_UI,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#6df3ff',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(17);

    this.clampDockGfx = this.add.graphics().setDepth(7);
    this.clampDockLabel = this.add
      .text(0, 0, 'PIPE CLAMP', {
        fontFamily: FONT_UI,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffbe55',
      })
      .setOrigin(0.5)
      .setDepth(9);

    this.pipeClamp = this.add
      .image(0, 0, 'pipe_clamp')
      .setOrigin(0.5)
      .setDepth(28)
      .setInteractive({ useHandCursor: true });

    this.pipeClamp.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      audio.unlock();
      if (this.screen !== 'playing') return;
      this.isDraggingClamp = true;
      this.pipeClamp.setDepth(42);
      this.pipeClamp.setPosition(pointer.x, pointer.y);
      audio.play('ui_click', 0.5);
    });
  }

  private buildReactorCore(): void {
    this.coreGlowGfx = this.add.graphics().setDepth(6);
    this.coreMaskGfx = this.add.graphics();
    this.coreMaskGfx.setVisible(false);
    this.coreMask = this.coreMaskGfx.createGeometryMask();

    // 3 Boron Control Rods (dynamically cropped cleanly to the core window top edge)
    for (let i = 0; i < 3; i++) {
      const rod = this.add.image(0, 0, 'boron_rod').setOrigin(0.5, 1).setDepth(11);
      this.boronRods.push(rod);
    }

    // Reactor pressure vessel frame drawn around core
    this.reactorVessel = this.add.image(0, 0, 'reactor_vessel').setOrigin(0.5).setDepth(7);
    // Re-layer: vessel behind neutrons/rods? Wait: reactor_vessel.png has an opaque blue window,
    // so vessel sits at depth 6, coreGlowGfx additive/overlay at depth 7, neutrons at depth 10, boron rods at depth 11!
    this.reactorVessel.setDepth(6);
    this.coreGlowGfx.setDepth(7);

    // Rod actuator slider & buttons
    this.rodBarGfx = this.add.graphics().setDepth(12);
    this.rodSliderGfx = this.add.graphics().setDepth(14);
    this.rodHandleZone = this.add.zone(0, 0, 56, 200).setInteractive({ useHandCursor: true }).setDepth(15);
    this.rodHandleZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      audio.unlock();
      if (this.screen !== 'playing') return;
      this.isDraggingRod = true;
      this.updateRodFromPointerY(pointer.y);
    });

    // Raise / Lower tap buttons for precision touch & mouse
    this.raiseBtnContainer = this.makeMiniButton('▲', () => {
      audio.unlock();
      if (this.screen !== 'playing') return;
      this.holdingRaise = true;
      this.nudgeRod(-0.08);
    }, () => {
      this.holdingRaise = false;
    });

    this.lowerBtnContainer = this.makeMiniButton('▼', () => {
      audio.unlock();
      if (this.screen !== 'playing') return;
      this.holdingLower = true;
      this.nudgeRod(0.08);
    }, () => {
      this.holdingLower = false;
    });

    // Multiplication Factor (k) meter
    this.kMeterGfx = this.add.graphics().setDepth(14);
    this.kValueText = this.add
      .text(0, 0, 'k = 1.00', {
        fontFamily: FONT_MONO,
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#6effd8',
      })
      .setOrigin(0.5)
      .setDepth(15);
    this.kStatusText = this.add
      .text(0, 0, 'CRITICAL OPTIMAL', {
        fontFamily: FONT_UI,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#6effd8',
      })
      .setOrigin(0.5)
      .setDepth(15);

    // Emergency Moderator Cooling Flush button
    this.coolantBtnBg = this.add.graphics().setDepth(14);
    this.coolantBtnLabel = this.add
      .text(0, 0, 'COOLANT FLUSH', {
        fontFamily: FONT_UI,
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#e8feff',
      })
      .setOrigin(0.5)
      .setDepth(15);
    this.coolantBtnZone = this.add.zone(0, 0, 160, 48).setInteractive({ useHandCursor: true }).setDepth(16);
    this.coolantBtnZone.on('pointerdown', () => {
      audio.unlock();
      if (this.screen !== 'playing') return;
      this.triggerCoolantFlush();
    });

    // Auto-Balancer Servo Unit
    this.autoPanelGfx = this.add.graphics().setDepth(13);
    this.autoSprite = this.add.image(0, 0, 'auto_balancer').setOrigin(0.5).setDepth(15);
    this.autoTitleText = this.add
      .text(0, 0, 'AUTO-BALANCER', {
        fontFamily: FONT_UI,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#8fdfff',
      })
      .setOrigin(0.5)
      .setDepth(15);
    this.autoStatusText = this.add
      .text(0, 0, 'LOCKED', {
        fontFamily: FONT_MONO,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#889bb0',
      })
      .setOrigin(0.5)
      .setDepth(15);
    this.autoZone = this.add.zone(0, 0, 110, 56).setInteractive({ useHandCursor: true }).setDepth(16);
    this.autoZone.on('pointerdown', () => {
      audio.unlock();
      if (this.screen !== 'playing' || this.autoBalancerLevel <= 0) return;
      this.autoBalancerEnabled = !this.autoBalancerEnabled;
      audio.play('ui_click', 0.6);
      this.redrawAutoBalancer();
    });
  }

  private makeMiniButton(
    label: string,
    onDown: () => void,
    onUp: () => void,
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0).setDepth(16);
    const bg = this.add.graphics();
    bg.fillStyle(0x0c243b, 0.94);
    bg.lineStyle(1.5, 0x35d4ff, 0.85);
    bg.fillRoundedRect(-22, -18, 44, 36, 7);
    bg.strokeRoundedRect(-22, -18, 44, 36, 7);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: FONT_UI,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#88f4ff',
      })
      .setOrigin(0.5);
    const hit = this.add.zone(0, 0, 46, 44).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', onDown);
    hit.on('pointerup', onUp);
    hit.on('pointerout', onUp);
    c.add([bg, txt, hit]);
    return c;
  }

  private buildEquationConsole(): void {
    this.eqPanelGfx = this.add.graphics().setDepth(10);

    this.eqCategoryText = this.add
      .text(0, 0, 'ALPHA DECAY', {
        fontFamily: FONT_UI,
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffbe55',
      })
      .setOrigin(0, 0.5)
      .setDepth(12);

    this.eqStreakText = this.add
      .text(0, 0, 'STREAK ×0', {
        fontFamily: FONT_MONO,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#7ef4ff',
      })
      .setOrigin(1, 0.5)
      .setDepth(12);

    this.eqHintText = this.add
      .text(0, 0, 'ΣA = 238   ΣZ = 92', {
        fontFamily: FONT_MONO,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#8dd7eb',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);

    this.eqFeedbackLabel = this.add
      .text(0, 0, 'Select missing particle to stabilize core', {
        fontFamily: FONT_UI,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#a8d8ea',
        align: 'center',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);

    this.eqFormulaContainer = this.add.container(0, 0).setDepth(13);

    // 3 answer choice tiles
    for (let i = 0; i < 3; i++) {
      const bg = this.add.graphics().setDepth(12);
      const cont = this.add.container(0, 0).setDepth(14);
      const zone = this.add.zone(0, 0, 120, 56).setInteractive({ useHandCursor: true }).setDepth(15);
      const idx = i;
      zone.on('pointerdown', () => {
        audio.unlock();
        if (this.screen !== 'playing') return;
        this.submitEquationChoice(idx);
      });
      this.choiceBgs.push(bg);
      this.choiceContainers.push(cont);
      this.choiceZones.push(zone);
    }
  }

  private buildOverlayContainer(): void {
    this.overlayContainer = this.add.container(0, 0).setDepth(60);
  }

  private setupInputs(): void {
    if (this.input.keyboard) {
      this.keys = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        enter: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
        one: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        two: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        three: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        keyA: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        keyM: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      };

      this.keys.space.on('down', () => {
        audio.unlock();
        if (this.screen === 'title') {
          this.startShift(1, true);
        } else if (this.screen === 'playing') {
          this.triggerCoolantFlush();
        } else if (this.screen === 'shift_complete') {
          this.startShift(this.shift + 1, false);
        } else if (this.screen === 'gameover') {
          this.startShift(1, true);
        }
      });

      this.keys.enter.on('down', () => {
        audio.unlock();
        if (this.screen === 'title') {
          this.startShift(1, true);
        } else if (this.screen === 'shift_complete') {
          this.startShift(this.shift + 1, false);
        } else if (this.screen === 'gameover') {
          this.startShift(1, true);
        }
      });

      this.keys.one.on('down', () => {
        if (this.screen === 'playing') {
          audio.unlock();
          this.submitEquationChoice(0);
        }
      });
      this.keys.two.on('down', () => {
        if (this.screen === 'playing') {
          audio.unlock();
          this.submitEquationChoice(1);
        }
      });
      this.keys.three.on('down', () => {
        if (this.screen === 'playing') {
          audio.unlock();
          this.submitEquationChoice(2);
        }
      });
      this.keys.keyA.on('down', () => {
        if (this.screen === 'playing' && this.autoBalancerLevel > 0) {
          audio.unlock();
          this.autoBalancerEnabled = !this.autoBalancerEnabled;
          audio.play('ui_click', 0.6);
          this.redrawAutoBalancer();
        }
      });
      this.keys.keyM.on('down', () => {
        audio.unlock();
        const muted = audio.toggleMute();
        this.hudMuteText.setText(muted ? 'OFF' : 'SFX');
        this.hudMuteText.setColor(muted ? '#ff7d7d' : '#7ef4ff');
      });
    }

    // Global pointer move & release for smooth rod dragging & clamp dragging
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.isDraggingRod && this.screen === 'playing') {
        this.updateRodFromPointerY(pointer.y);
      }
      if (this.isDraggingClamp && this.screen === 'playing') {
        this.pipeClamp.setPosition(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      this.isDraggingRod = false;
      this.holdingRaise = false;
      this.holdingLower = false;

      if (this.isDraggingClamp) {
        this.isDraggingClamp = false;
        this.pipeClamp.setDepth(28);
        this.trySealLeakAt(pointer.x, pointer.y);
      }
    });
  }

  private updateRodFromPointerY(py: number): void {
    const { rodSliderTop, rodSliderBot } = this.layout;
    const norm = Phaser.Math.Clamp((py - rodSliderTop) / Math.max(1, rodSliderBot - rodSliderTop), 0, 1);
    if (Math.abs(norm - this.targetRodDepth) > 0.03) {
      audio.play('rod_move', 0.35, 70);
    }
    this.targetRodDepth = norm;
  }

  private nudgeRod(delta: number): void {
    this.targetRodDepth = Phaser.Math.Clamp(this.targetRodDepth + delta, 0, 1);
    audio.play('rod_move', 0.4, 70);
  }

  private trySealLeakAt(px: number, py: number): void {
    if (this.activeLeakPipe >= 0) {
      const joint = this.layout.jointCoords[this.activeLeakPipe];
      const dist = Phaser.Math.Distance.Between(px, py, joint.x, joint.y);
      const snapRadius = this.layout.compact ? 74 : 92;
      if (dist <= snapRadius) {
        // Sealed!
        this.sealActiveLeak(joint.x, joint.y);
        return;
      }
    }
    // Snap smoothly back to dock
    this.tweens.add({
      targets: this.pipeClamp,
      x: this.clampHomePos.x,
      y: this.clampHomePos.y,
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  private sealActiveLeak(jx: number, jy: number): void {
    audio.play('pneumatic_hiss', 0.85, 50);
    triggerHaptic(22);

    this.activeLeakPipe = -1;
    this.leakSeverity = 0;
    this.leaksSealed += 1;
    this.score += 200;
    this.temperature = Math.max(20, this.temperature - 10);
    this.nextLeakTimer = Math.max(9, 17 - this.shift * 1.8) + Math.random() * 5;

    // Pneumatic snap animation on joint then return to dock
    this.pipeClamp.setPosition(jx, jy);
    this.spawnSparks(jx, jy, 14, 0x6ff8ff);

    this.tweens.add({
      targets: this.pipeClamp,
      scaleX: this.layout.clampScale * 1.18,
      scaleY: this.layout.clampScale * 1.18,
      duration: 90,
      yoyo: true,
      onComplete: () => {
        this.tweens.add({
          targets: this.pipeClamp,
          x: this.clampHomePos.x,
          y: this.clampHomePos.y,
          duration: 240,
          delay: 140,
          ease: 'Cubic.easeOut',
        });
      },
    });
  }

  private triggerCoolantFlush(): void {
    if (this.coolantCooldown > 0) {
      audio.play('error_buzz', 0.35, 120);
      return;
    }
    audio.play('coolant_flush', 0.85, 100);
    triggerHaptic(18);
    this.coolantCooldown = 8.0;
    this.coolantFlashTimer = 0.85;
    this.temperature = Math.max(18, this.temperature - 34);
    this.kFactor = Math.max(0.72, this.kFactor - 0.14);

    // Absorb excess neutrons visually
    const targetCount = Math.min(this.neutrons.length, 14);
    while (this.neutrons.length > targetCount) {
      const removed = this.neutrons.pop();
      if (removed) {
        this.spawnSparks(removed.sprite.x, removed.sprite.y, 4, 0x7af8ff);
        removed.sprite.destroy();
      }
    }

    const { windowRect } = this.layout;
    this.spawnSparks(windowRect.x + windowRect.w * 0.5, windowRect.y + windowRect.h * 0.5, 18, 0x7af8ff);
  }

  private loadNewEquation(lastId: string | null): void {
    this.currentEquation = pickNextEquation(this.shift, lastId);
    this.currentChoices = buildChoices(this.currentEquation);
    this.eqCategoryText.setText(this.currentEquation.category);
    this.eqHintText.setText(getConservationSummary(this.currentEquation));
    this.renderEquationFormula();
    this.renderChoiceTiles();
  }

  private submitEquationChoice(index: number): void {
    const choice = this.currentChoices[index];
    if (!choice) return;

    if (choice.isCorrect) {
      audio.play('chime_balance', 0.85, 60);
      triggerHaptic(12);
      this.equationsSolved += 1;
      this.equationStreak += 1;
      const bonus = 150 + Math.min(150, (this.equationStreak - 1) * 30);
      this.score += bonus;

      // Stabilize k slightly toward 1.0, cool core slightly, boost city power
      this.kFactor = Phaser.Math.Linear(this.kFactor, 1.0, 0.25);
      this.temperature = Math.max(20, this.temperature - 8);
      this.cityPower = Math.min(100, this.cityPower + 8);
      this.gridStability = Math.min(100, this.gridStability + 6);

      this.eqSolvedPulse = 0.7;
      this.eqFeedbackText = `BALANCED! +${bonus} PTS  •  CORE STABILIZED`;
      this.eqFeedbackColor = '#6effc8';
      this.eqFeedbackTimer = 1.6;

      // Celebration sparks on formula
      this.spawnSparks(this.eqFormulaContainer.x, this.eqFormulaContainer.y, 12, 0x6effc8);
      this.loadNewEquation(this.currentEquation.id);
    } else {
      audio.play('error_buzz', 0.65, 80);
      triggerHaptic(25);
      this.equationStreak = 0;
      this.kFactor = Phaser.Math.Clamp(this.kFactor + (Math.random() > 0.5 ? 0.08 : -0.08), 0.5, 1.5);
      this.eqFeedbackText = this.currentEquation.hint;
      this.eqFeedbackColor = '#ffaa55';
      this.eqFeedbackTimer = 2.6;

      // Subtle shake on wrong choice tile
      const cont = this.choiceContainers[index];
      if (cont) {
        const ox = cont.x;
        this.tweens.add({
          targets: cont,
          x: ox + 6,
          duration: 45,
          yoyo: true,
          repeat: 2,
          onComplete: () => {
            cont.x = ox;
          },
        });
      }
    }
    this.eqStreakText.setText(`STREAK ×${this.equationStreak}`);
  }

  /** Build crisp stacked nuclear notation: optional coeff + mass (sup) / atomic (sub) + symbol */
  private createNuclideNode(
    term: NuclideTerm,
    scale: number,
    highlightColor = '#eefbff',
  ): { container: Phaser.GameObjects.Container; width: number } {
    const c = this.add.container(0, 0);
    let cursorX = 0;

    if (term.coeff && term.coeff > 1) {
      const coeffTxt = this.add
        .text(cursorX, 0, `${term.coeff}`, {
          fontFamily: FONT_MONO,
          fontSize: `${Math.round(22 * scale)}px`,
          fontStyle: 'bold',
          color: '#7ef4ff',
        })
        .setOrigin(0, 0.5);
      c.add(coeffTxt);
      cursorX += coeffTxt.width + 4 * scale;
    }

    const massStr = `${term.mass}`;
    const atomicStr = `${term.atomic}`;
    const numFontSize = Math.round(13 * scale);
    const numStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: FONT_MONO,
      fontSize: `${numFontSize}px`,
      fontStyle: 'bold',
      color: '#7ceeff',
    };

    const massTxt = this.add.text(0, -10 * scale, massStr, numStyle).setOrigin(1, 0.5);
    const atomicTxt = this.add.text(0, 10 * scale, atomicStr, numStyle).setOrigin(1, 0.5);
    const numColW = Math.max(massTxt.width, atomicTxt.width);
    massTxt.setX(cursorX + numColW);
    atomicTxt.setX(cursorX + numColW);
    c.add([massTxt, atomicTxt]);
    cursorX += numColW + 3 * scale;

    const symTxt = this.add
      .text(cursorX, 0, term.symbol, {
        fontFamily: FONT_UI,
        fontSize: `${Math.round(25 * scale)}px`,
        fontStyle: 'bold',
        color: highlightColor,
      })
      .setOrigin(0, 0.5);
    c.add(symTxt);
    cursorX += symTxt.width;

    return { container: c, width: cursorX };
  }

  private renderEquationFormula(): void {
    this.eqFormulaContainer.removeAll(true);
    if (!this.currentEquation) return;

    const { eqW, compact } = this.layout;
    const baseScale = compact ? 0.78 : 0.96;
    const items: { obj: Phaser.GameObjects.GameObject; w: number }[] = [];

    const addOp = (str: string, color = '#7bb8cf') => {
      const t = this.add
        .text(0, 0, str, {
          fontFamily: FONT_MONO,
          fontSize: `${Math.round(20 * baseScale)}px`,
          fontStyle: 'bold',
          color,
        })
        .setOrigin(0, 0.5);
      items.push({ obj: t, w: t.width });
    };

    this.currentEquation.reactants.forEach((r, idx) => {
      if (idx > 0) addOp('+');
      const node = this.createNuclideNode(r, baseScale);
      items.push({ obj: node.container, w: node.width });
    });

    addOp('→', '#ffbe55');

    this.currentEquation.products.forEach((p, idx) => {
      if (idx > 0) addOp('+');
      if (p.isMissing) {
        const boxW = Math.round(52 * baseScale);
        const boxH = Math.round(38 * baseScale);
        const slot = this.add.container(0, 0);
        const g = this.add.graphics();
        g.fillStyle(0x0c2e48, 0.95);
        g.lineStyle(2, 0xffbe55, 0.95);
        g.fillRoundedRect(0, -boxH * 0.5, boxW, boxH, 7);
        g.strokeRoundedRect(0, -boxH * 0.5, boxW, boxH, 7);
        const q = this.add
          .text(boxW * 0.5, 0, '?', {
            fontFamily: FONT_MONO,
            fontSize: `${Math.round(22 * baseScale)}px`,
            fontStyle: 'bold',
            color: '#ffd166',
          })
          .setOrigin(0.5);
        slot.add([g, q]);
        items.push({ obj: slot, w: boxW });
      } else {
        const node = this.createNuclideNode(p, baseScale);
        items.push({ obj: node.container, w: node.width });
      }
    });

    const gap = Math.round(9 * baseScale);
    const totalW = items.reduce((s, it) => s + it.w, 0) + gap * Math.max(0, items.length - 1);
    const maxAvailW = eqW - 28;
    const fitScale = totalW > maxAvailW ? maxAvailW / totalW : 1;

    let x = -totalW * 0.5;
    items.forEach((it) => {
      (it.obj as Phaser.GameObjects.Container | Phaser.GameObjects.Text).setPosition(x, 0);
      this.eqFormulaContainer.add(it.obj);
      x += it.w + gap;
    });
    this.eqFormulaContainer.setScale(fitScale);
  }

  private renderChoiceTiles(): void {
    const { eqX, eqY, eqW, eqH, compact } = this.layout;
    const pad = compact ? 10 : 16;
    const innerW = eqW - pad * 2;
    const tileH = Math.max(46, Math.min(compact ? 52 : 66, (eqH * 0.48) / 3 - 8));
    const startY = eqY + eqH - pad - tileH * 3 - (compact ? 16 : 24) - (compact ? 22 : 28);

    for (let i = 0; i < 3; i++) {
      const choice = this.currentChoices[i];
      const bg = this.choiceBgs[i];
      const cont = this.choiceContainers[i];
      const zone = this.choiceZones[i];

      const cy = startY + i * (tileH + (compact ? 8 : 12)) + tileH * 0.5;
      const cx = eqX + eqW * 0.5;

      bg.clear();
      bg.fillStyle(0x091f34, 0.92);
      bg.lineStyle(1.8, 0x2ec8ff, 0.72);
      bg.fillRoundedRect(eqX + pad, cy - tileH * 0.5, innerW, tileH, 9);
      bg.strokeRoundedRect(eqX + pad, cy - tileH * 0.5, innerW, tileH, 9);

      zone.setPosition(cx, cy).setSize(innerW, tileH);

      cont.removeAll(true);
      cont.setPosition(cx, cy);

      if (choice) {
        // Key badge on left
        const badge = this.add
          .text(-innerW * 0.5 + 16, 0, `[${i + 1}]`, {
            fontFamily: FONT_MONO,
            fontSize: compact ? '13px' : '15px',
            fontStyle: 'bold',
            color: '#6fb6cc',
          })
          .setOrigin(0, 0.5);
        cont.add(badge);

        const node = this.createNuclideNode(choice.term, compact ? 0.84 : 1.0, '#ffffff');
        node.container.setPosition(-node.width * 0.5 + 8, 0);
        cont.add(node.container);
      }
    }
  }

  private seedNeutrons(count: number): void {
    while (this.neutrons.length > 0) {
      this.neutrons.pop()?.sprite.destroy();
    }
    for (let i = 0; i < count; i++) {
      this.spawnNeutron(Math.random(), 0.2 + Math.random() * 0.72);
    }
  }

  private spawnNeutron(nx: number, ny: number): void {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.42 + Math.random() * 0.36;
    const sprite = this.add.image(0, 0, 'fx_neutron').setDepth(10).setBlendMode(Phaser.BlendModes.ADD);
    sprite.setScale(this.layout.compact ? 0.45 : 0.6);
    this.neutrons.push({
      nx: Phaser.Math.Clamp(nx, 0.06, 0.94),
      ny: Phaser.Math.Clamp(ny, 0.06, 0.94),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      sprite,
    });
  }

  private spawnSparks(x: number, y: number, count: number, tint: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 140;
      const s = this.add
        .image(x, y, 'fx_spark')
        .setDepth(35)
        .setTint(tint)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(0.35 + Math.random() * 0.45);
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.25 + Math.random() * 0.28,
        sprite: s,
      });
    }
  }

  private spawnVaporPuff(jx: number, jy: number): void {
    if (this.vapors.length > 42) return;
    // Wispy vapor clouds hissing rightward across the glass control desk
    const vx = 70 + Math.random() * 130;
    const vy = -25 + (Math.random() - 0.5) * 65;
    const sprite = this.add
      .image(jx + 10, jy + (Math.random() - 0.5) * 14, 'fx_vapor')
      .setDepth(26)
      .setAlpha(0.75)
      .setScale(0.35 + Math.random() * 0.35);
    this.vapors.push({
      x: sprite.x,
      y: sprite.y,
      vx,
      vy,
      life: 0,
      maxLife: 1.1 + Math.random() * 0.7,
      scale: sprite.scaleX,
      sprite,
    });
  }

  private startShift(shiftNum: number, resetRun: boolean): void {
    audio.unlock();
    audio.play('ui_click', 0.7);
    this.screen = 'playing';
    this.shift = shiftNum;
    this.shiftDuration = 55 + (shiftNum - 1) * 10;
    this.shiftTimeLeft = this.shiftDuration;
    this.lossReason = null;

    if (resetRun) {
      this.score = 0;
      this.equationsSolved = 0;
      this.equationStreak = 0;
      this.leaksSealed = 0;
      this.autoBalancerLevel = 0;
      this.autoBalancerEnabled = true;
    }

    this.kFactor = 1.0;
    this.temperature = 30;
    this.cityPower = 60;
    this.gridStability = 100;
    this.rodDepth = 0.5;
    this.targetRodDepth = 0.5;
    this.coolantCooldown = 0;
    this.activeLeakPipe = -1;
    this.leakSeverity = 0;
    this.nextLeakTimer = Math.max(8, 14 - shiftNum * 1.5);

    this.seedNeutrons(16);
    this.loadNewEquation(null);
    this.renderOverlay();
    this.redrawAutoBalancer();
  }

  private completeShift(): void {
    this.screen = 'shift_complete';
    audio.play('shift_complete', 0.85, 100);
    triggerHaptic(30);

    // Unlock / upgrade Auto-Balancer between shifts
    this.autoBalancerLevel = Math.min(3, this.autoBalancerLevel + 1);
    this.autoBalancerEnabled = true;
    this.score += 350 * this.shift;

    // Clear active leak cleanly
    this.activeLeakPipe = -1;
    this.leakSeverity = 0;

    this.commitProgress();
    this.renderOverlay();
    this.redrawAutoBalancer();
  }

  private triggerGameOver(reason: LossReason): void {
    this.screen = 'gameover';
    this.lossReason = reason;
    audio.play('error_buzz', 0.9, 100);
    triggerHaptic(45);
    this.commitProgress();
    this.renderOverlay();
  }

  private commitProgress(): void {
    const updated: SaveData = {
      bestScore: Math.max(this.saveData.bestScore, Math.round(this.score)),
      highestShift: Math.max(this.saveData.highestShift, this.shift),
      totalEquations: this.saveData.totalEquations + this.equationsSolved,
      totalLeaksSealed: this.saveData.totalLeaksSealed + this.leaksSealed,
    };
    this.saveData = updated;
    persistSaveData(updated);
  }

  public update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.pollHardwareGamepad(dt);
    this.stepSimulation(dt);
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.screen !== 'playing') return;
    try {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      for (const pad of pads) {
        if (!pad) continue;
        const axisY = pad.axes?.[1] ?? 0;
        if (Math.abs(axisY) > 0.2) {
          this.targetRodDepth = Phaser.Math.Clamp(this.targetRodDepth + axisY * 0.7 * dt, 0, 1);
        }
        if (pad.buttons?.[0]?.pressed && this.coolantCooldown <= 0) {
          this.triggerCoolantFlush();
        }
        break;
      }
    } catch {
      // Ignore gamepad API restriction
    }
  }

  private stepSimulation(dt: number): void {
    this.elapsedTotal += dt;
    this.driftPhase += dt * (0.45 + this.shift * 0.12);

    // Keyboard & hold-button rod movement
    if (this.screen === 'playing') {
      const rodSpeed = 0.65;
      const moveUp =
        this.holdingRaise ||
        Boolean(this.keys?.w.isDown) ||
        Boolean(this.keys?.up.isDown);
      const moveDown =
        this.holdingLower ||
        Boolean(this.keys?.s.isDown) ||
        Boolean(this.keys?.down.isDown);
      if (moveUp) {
        this.targetRodDepth = Phaser.Math.Clamp(this.targetRodDepth - rodSpeed * dt, 0, 1);
      }
      if (moveDown) {
        this.targetRodDepth = Phaser.Math.Clamp(this.targetRodDepth + rodSpeed * dt, 0, 1);
      }

      // Auto-Balancer gently offsets minor drifts when unlocked & enabled
      if (this.autoBalancerLevel > 0 && this.autoBalancerEnabled) {
        const kErr = this.kFactor - 1.0;
        if (Math.abs(kErr) > 0.03 && Math.abs(kErr) < 0.34) {
          const assistStrength = 0.24 + this.autoBalancerLevel * 0.14;
          this.targetRodDepth = Phaser.Math.Clamp(
            this.targetRodDepth + kErr * assistStrength * dt,
            0.05,
            0.95,
          );
        }
      }
    }

    // Smooth rod depth
    this.rodDepth = Phaser.Math.Linear(this.rodDepth, this.targetRodDepth, Math.min(1, dt * 10));

    // Update neutrons & core reactions
    this.stepNeutrons(dt);
    this.stepParticles(dt);

    if (this.screen === 'playing') {
      this.stepReactorPhysics(dt);
      this.stepCoolantLeaks(dt);
      audio.updateReactorHum(this.kFactor, this.temperature / 100, true);
    } else {
      // Idle attract-mode core animation on title/intermission
      this.rodDepth = 0.5 + Math.sin(this.elapsedTotal * 0.7) * 0.12;
      this.targetRodDepth = this.rodDepth;
      this.kFactor = 1.0 + Math.sin(this.elapsedTotal * 0.9) * 0.05;
      audio.updateReactorHum(1.0, 0.25, false);
    }

    if (this.coolantCooldown > 0) {
      this.coolantCooldown = Math.max(0, this.coolantCooldown - dt);
    }
    if (this.coolantFlashTimer > 0) {
      this.coolantFlashTimer = Math.max(0, this.coolantFlashTimer - dt);
    }
    if (this.eqFeedbackTimer > 0) {
      this.eqFeedbackTimer = Math.max(0, this.eqFeedbackTimer - dt);
    }
    if (this.eqSolvedPulse > 0) {
      this.eqSolvedPulse = Math.max(0, this.eqSolvedPulse - dt);
    }

    // Redraw dynamic visuals
    this.redrawDynamicFrame();
  }

  private stepReactorPhysics(dt: number): void {
    // External grid demand drift wave that players counteract with boron rods
    const driftAmp = 0.14 + (this.shift - 1) * 0.04;
    const gridDrift = Math.sin(this.driftPhase) * driftAmp + Math.sin(this.driftPhase * 2.13) * (driftAmp * 0.45);
    const leakPenalty = this.activeLeakPipe >= 0 ? 0.12 * this.leakSeverity : 0;

    // Higher rodDepth absorbs more neutrons -> lowers k
    // At rodDepth = 0.5 with zero drift, targetK = 1.0
    const targetK = Phaser.Math.Clamp(1.0 + (0.5 - this.rodDepth) * 1.15 + gridDrift + leakPenalty, 0.42, 1.58);
    this.kFactor = Phaser.Math.Linear(this.kFactor, targetK, Math.min(1, dt * 2.4));

    // Match visible neutron count loosely to kFactor
    const desiredNeutrons = Math.round(Phaser.Math.Clamp(6 + (this.kFactor - 0.4) * 24, 6, 36));
    this.fissionSpawnAccum += dt;
    if (this.fissionSpawnAccum > 0.22) {
      this.fissionSpawnAccum = 0;
      if (this.neutrons.length < desiredNeutrons) {
        this.spawnNeutron(0.2 + Math.random() * 0.6, 0.35 + Math.random() * 0.5);
      } else if (this.neutrons.length > desiredNeutrons + 2) {
        const n = this.neutrons.pop();
        n?.sprite.destroy();
      }
    }

    // Temperature dynamics
    const optimal = this.kFactor >= 0.88 && this.kFactor <= 1.12;
    let tempDelta = 0;
    if (this.kFactor > 1.12) {
      tempDelta += (this.kFactor - 1.12) * 34;
    } else if (this.kFactor < 0.92) {
      tempDelta -= (0.92 - this.kFactor) * 14;
    } else {
      // Gently settles toward 36° in optimal band
      tempDelta += (36 - this.temperature) * 0.25;
    }
    if (this.activeLeakPipe >= 0) {
      tempDelta += 5.5 + this.leakSeverity * 7.5;
    }
    this.temperature = Phaser.Math.Clamp(this.temperature + tempDelta * dt, 15, 100);

    // City power & grid stability
    if (optimal) {
      this.cityPower = Math.min(100, this.cityPower + 8.5 * dt);
      this.gridStability = Math.min(100, this.gridStability + 5.0 * dt);
      this.score += 18 * dt;
    } else if (this.kFactor < 0.85) {
      // Stalling output
      const stallFactor = (0.85 - this.kFactor) * 42;
      this.cityPower = Math.max(0, this.cityPower - stallFactor * dt);
      if (this.cityPower < 25) {
        this.gridStability = Math.max(0, this.gridStability - 13 * dt);
      }
    } else if (this.kFactor > 1.16) {
      // Over-surging power destabilizes grid slightly while overheating core
      this.cityPower = Math.min(100, this.cityPower + 4 * dt);
    }

    // Warning alert beeps when critical
    const isCritical = this.temperature >= 76 || this.gridStability <= 30 || this.activeLeakPipe >= 0;
    if (isCritical) {
      this.warningBeepTimer -= dt;
      if (this.warningBeepTimer <= 0) {
        audio.play('warning_beep', 0.42, 400);
        this.warningBeepTimer = this.temperature >= 85 ? 0.9 : 1.7;
      }
    } else {
      this.warningBeepTimer = 0.2;
    }

    // Shift timer
    this.shiftTimeLeft = Math.max(0, this.shiftTimeLeft - dt);

    // Win / Loss checks
    if (this.temperature >= 100) {
      this.triggerGameOver('meltdown');
      return;
    }
    if (this.gridStability <= 0) {
      this.triggerGameOver('blackout');
      return;
    }
    if (this.shiftTimeLeft <= 0) {
      this.completeShift();
    }
  }

  private stepCoolantLeaks(dt: number): void {
    if (this.activeLeakPipe < 0) {
      this.nextLeakTimer -= dt;
      if (this.nextLeakTimer <= 0 && this.shiftTimeLeft > 8) {
        this.activeLeakPipe = Math.random() < 0.5 ? 0 : 1;
        this.leakSeverity = 0.25;
        audio.play('leak_steam', 0.8, 100);
        triggerHaptic(25);
      }
    } else {
      this.leakSeverity = Math.min(1, this.leakSeverity + dt * 0.14);
      this.vaporSpawnAccum += dt;
      if (this.vaporSpawnAccum >= 0.065) {
        this.vaporSpawnAccum = 0;
        const joint = this.layout.jointCoords[this.activeLeakPipe];
        this.spawnVaporPuff(joint.x, joint.y);
      }
    }
  }

  private stepNeutrons(dt: number): void {
    const { windowRect } = this.layout;
    const rodXs = [0.26, 0.5, 0.74];
    const rodHalfW = 0.055;
    const rodBottomNorm = 0.08 + this.rodDepth * 0.86;
    const speedScale = 0.75 + this.kFactor * 0.45;

    for (let i = this.neutrons.length - 1; i >= 0; i--) {
      const n = this.neutrons[i];
      n.age += dt;
      n.nx += n.vx * speedScale * dt;
      n.ny += n.vy * speedScale * dt;

      if (n.nx < 0.05) {
        n.nx = 0.05;
        n.vx = Math.abs(n.vx);
      } else if (n.nx > 0.95) {
        n.nx = 0.95;
        n.vx = -Math.abs(n.vx);
      }
      if (n.ny < 0.05) {
        n.ny = 0.05;
        n.vy = Math.abs(n.vy);
      } else if (n.ny > 0.95) {
        n.ny = 0.95;
        n.vy = -Math.abs(n.vy);
      }

      // Check boron rod interception
      let absorbed = false;
      if (n.ny < rodBottomNorm) {
        for (const rx of rodXs) {
          if (Math.abs(n.nx - rx) < rodHalfW) {
            absorbed = true;
            break;
          }
        }
      }

      const wx = windowRect.x + n.nx * windowRect.w;
      const wy = windowRect.y + n.ny * windowRect.h;

      if (absorbed && this.neutrons.length > 6) {
        this.spawnSparks(wx, wy, 3, 0x3ef2ff);
        // Respawn at bottom fuel zone so stream stays active
        n.nx = 0.15 + Math.random() * 0.7;
        n.ny = 0.88 + Math.random() * 0.06;
        const angle = -Math.PI * (0.2 + Math.random() * 0.6);
        const spd = 0.45 + Math.random() * 0.32;
        n.vx = Math.cos(angle) * spd;
        n.vy = Math.sin(angle) * spd;
      }

      n.sprite.setPosition(wx, wy);
      const pulse = 0.85 + Math.sin(this.elapsedTotal * 9 + i) * 0.2;
      n.sprite.setScale((this.layout.compact ? 0.42 : 0.56) * pulse);
      if (this.temperature > 72) {
        n.sprite.setTint(0xffaa66);
      } else {
        n.sprite.clearTint();
      }
    }
  }

  private stepParticles(dt: number): void {
    for (let i = this.vapors.length - 1; i >= 0; i--) {
      const v = this.vapors[i];
      v.life += dt;
      if (v.life >= v.maxLife) {
        v.sprite.destroy();
        this.vapors.splice(i, 1);
        continue;
      }
      const p = v.life / v.maxLife;
      v.x += v.vx * dt;
      v.y += v.vy * dt;
      v.sprite.setPosition(v.x, v.y);
      v.sprite.setScale(v.scale * (1 + p * 1.9));
      v.sprite.setAlpha((1 - p) * 0.62);
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.sprite.destroy();
        this.sparks.splice(i, 1);
        continue;
      }
      const p = s.life / s.maxLife;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.sprite.setPosition(s.x, s.y);
      s.sprite.setAlpha(1 - p);
    }
  }

  private applyLayout(): void {
    const L = this.layout;

    // Background cover fit
    const bgScale = Math.max(L.w / 2048, L.h / 1024);
    this.bgImage.setPosition(L.w * 0.5, L.h * 0.5).setScale(bgScale);

    // Subtle dark schematic scrim for crisp foreground legibility
    this.bgScrim.clear();
    this.bgScrim.fillStyle(0x040b16, 0.58);
    this.bgScrim.fillRect(0, 0, L.w, L.h);

    // Subtle glowing glass desk rim at bottom
    this.deskGlassOverlay.clear();
    this.deskGlassOverlay.lineStyle(2, 0x22c8ff, 0.28);
    this.deskGlassOverlay.lineBetween(0, L.topBarH, L.w, L.topBarH);

    // Top HUD layout
    this.hudShiftText.setPosition(16, L.topBarH * 0.5).setFontSize(L.compact ? 14 : 18);
    this.hudTimerText.setPosition(L.compact ? 92 : 112, L.topBarH * 0.5).setFontSize(L.compact ? 14 : 18);

    const barMid1 = L.w * 0.33;
    const barMid2 = L.w * 0.57;
    this.hudPowerLabel.setPosition(barMid1 - (L.compact ? 58 : 80), L.topBarH * 0.34).setFontSize(L.compact ? 11 : 13);
    this.hudTempLabel.setPosition(barMid2 - (L.compact ? 58 : 80), L.topBarH * 0.34).setFontSize(L.compact ? 11 : 13);

    this.hudMuteBtn.setPosition(L.w - 34, L.topBarH * 0.5);
    this.hudScoreText.setPosition(L.w - 68, L.topBarH * 0.5).setFontSize(L.compact ? 13 : 16);

    // Pipe panel & sprites
    const pipeColLeft = L.compact ? 10 : 18;
    const pipeColW = (L.pipeX - pipeColLeft) * 2;
    this.pipePanelGfx.clear();
    this.pipePanelGfx.fillStyle(0x061322, 0.78);
    this.pipePanelGfx.lineStyle(1.5, 0x25b8f0, 0.42);
    this.pipePanelGfx.fillRoundedRect(pipeColLeft, L.eqY, pipeColW, L.eqH, 12);
    this.pipePanelGfx.strokeRoundedRect(pipeColLeft, L.eqY, pipeColW, L.eqH, 12);

    this.pipeSprites[0].setPosition(L.pipeX, L.pipeTopY).setScale(L.pipeScale);
    this.pipeSprites[1].setPosition(L.pipeX, L.pipeBotY).setScale(L.pipeScale);

    this.leakBannerText
      .setPosition(L.pipeX, L.eqY + (L.compact ? 14 : 18))
      .setFontSize(L.compact ? 11 : 12);

    // Clamp dock
    this.clampHomePos = { x: L.clampDockX, y: L.clampDockY };
    const dockW = pipeColW - 16;
    const dockH = L.compact ? 72 : 94;
    this.clampDockGfx.clear();
    this.clampDockGfx.fillStyle(0x0b1c2e, 0.92);
    this.clampDockGfx.lineStyle(1.5, 0xffaa33, 0.65);
    this.clampDockGfx.fillRoundedRect(L.clampDockX - dockW * 0.5, L.clampDockY - dockH * 0.5, dockW, dockH, 10);
    this.clampDockGfx.strokeRoundedRect(L.clampDockX - dockW * 0.5, L.clampDockY - dockH * 0.5, dockW, dockH, 10);

    this.clampDockLabel
      .setPosition(L.clampDockX, L.clampDockY + dockH * 0.5 - 11)
      .setFontSize(L.compact ? 10 : 11);

    if (!this.isDraggingClamp) {
      this.pipeClamp.setPosition(L.clampDockX, L.clampDockY - 6).setScale(L.clampScale);
    } else {
      this.pipeClamp.setScale(L.clampScale);
    }

    // Reactor vessel & mask
    this.reactorVessel.setPosition(L.reactorX, L.reactorY).setScale(L.reactorScale);
    this.coreMaskGfx.clear();
    this.coreMaskGfx.fillStyle(0xffffff, 1);
    this.coreMaskGfx.fillRoundedRect(L.windowRect.x, L.windowRect.y, L.windowRect.w, L.windowRect.h, 8);

    // Boron rods scale
    const rodTargetW = L.windowRect.w * 0.17;
    const rodScale = Math.min(rodTargetW / 82, (L.windowRect.h * 0.98) / 504);
    for (let i = 0; i < 3; i++) {
      this.boronRods[i].setScale(rodScale);
    }

    // Rod slider hit zone & buttons
    const sliderH = L.rodSliderBot - L.rodSliderTop;
    this.rodHandleZone.setPosition(L.rodSliderX, (L.rodSliderTop + L.rodSliderBot) * 0.5).setSize(52, sliderH + 20);
    this.raiseBtnContainer.setPosition(L.rodSliderX, L.rodSliderTop - (L.compact ? 22 : 26));
    this.lowerBtnContainer.setPosition(L.rodSliderX, L.rodSliderBot + (L.compact ? 22 : 26));

    // k-Factor meter below vessel
    const vesselBottom = L.reactorY + 256 * L.reactorScale;
    const kCenterY = vesselBottom + (L.compact ? 18 : 26);
    this.kValueText.setPosition(L.reactorX, kCenterY - 8).setFontSize(L.compact ? 15 : 18);
    this.kStatusText.setPosition(L.reactorX, kCenterY + 11).setFontSize(L.compact ? 10 : 12);

    // Coolant flush button
    this.coolantBtnLabel.setPosition(L.coolantBtnX, L.coolantBtnY).setFontSize(L.compact ? 12 : 14);
    this.coolantBtnZone.setPosition(L.coolantBtnX, L.coolantBtnY).setSize(L.coolantBtnW, L.coolantBtnH);

    // Auto-balancer unit
    this.autoSprite.setPosition(L.autoX - (L.compact ? 28 : 36), L.autoY).setScale(L.autoScale);
    this.autoTitleText.setPosition(L.autoX + (L.compact ? 20 : 28), L.autoY - 9).setFontSize(L.compact ? 9 : 11);
    this.autoStatusText.setPosition(L.autoX + (L.compact ? 20 : 28), L.autoY + 9).setFontSize(L.compact ? 10 : 11);
    this.autoZone.setPosition(L.autoX, L.autoY).setSize(L.compact ? 116 : 146, L.compact ? 44 : 52);

    // Equation panel
    this.eqPanelGfx.clear();
    this.eqPanelGfx.fillStyle(0x061425, 0.86);
    this.eqPanelGfx.lineStyle(1.8, 0x2ec8ff, 0.55);
    this.eqPanelGfx.fillRoundedRect(L.eqX, L.eqY, L.eqW, L.eqH, 12);
    this.eqPanelGfx.strokeRoundedRect(L.eqX, L.eqY, L.eqW, L.eqH, 12);

    const pad = L.compact ? 12 : 18;
    this.eqCategoryText.setPosition(L.eqX + pad, L.eqY + (L.compact ? 18 : 24)).setFontSize(L.compact ? 12 : 14);
    this.eqStreakText.setPosition(L.eqX + L.eqW - pad, L.eqY + (L.compact ? 18 : 24)).setFontSize(L.compact ? 11 : 13);

    const formulaY = L.eqY + L.eqH * (L.compact ? 0.25 : 0.24);
    this.eqFormulaContainer.setPosition(L.eqX + L.eqW * 0.5, formulaY);
    this.eqHintText
      .setPosition(L.eqX + L.eqW * 0.5, formulaY + (L.compact ? 28 : 38))
      .setFontSize(L.compact ? 11 : 13);
    this.eqFeedbackLabel
      .setPosition(L.eqX + L.eqW * 0.5, L.eqY + L.eqH - (L.compact ? 14 : 18))
      .setFontSize(L.compact ? 11 : 12)
      .setWordWrapWidth(L.eqW - 24);

    this.renderEquationFormula();
    this.renderChoiceTiles();
    this.redrawAutoBalancer();
  }

  private redrawAutoBalancer(): void {
    const L = this.layout;
    const boxW = L.compact ? 136 : 172;
    const boxH = L.compact ? 42 : 48;
    const unlocked = this.autoBalancerLevel > 0;
    const active = unlocked && this.autoBalancerEnabled;

    this.autoPanelGfx.clear();
    this.autoPanelGfx.fillStyle(active ? 0x0a293f : 0x091624, 0.9);
    this.autoPanelGfx.lineStyle(1.5, active ? 0x4ef6ff : 0x3b5369, active ? 0.85 : 0.55);
    this.autoPanelGfx.fillRoundedRect(L.autoX - boxW * 0.5, L.autoY - boxH * 0.5, boxW, boxH, 8);
    this.autoPanelGfx.strokeRoundedRect(L.autoX - boxW * 0.5, L.autoY - boxH * 0.5, boxW, boxH, 8);

    this.autoSprite.setAlpha(unlocked ? 1 : 0.4);
    if (!unlocked) {
      this.autoStatusText.setText('SHIFT 2+').setColor('#7c93a8');
    } else if (active) {
      this.autoStatusText.setText(`LV.${this.autoBalancerLevel} ON`).setColor('#6effd8');
    } else {
      this.autoStatusText.setText(`LV.${this.autoBalancerLevel} OFF`).setColor('#ffbe55');
    }
  }

  private redrawDynamicFrame(): void {
    const L = this.layout;

    // 1. Top HUD bar & progress meters
    this.topHudGfx.clear();
    this.topHudGfx.fillStyle(0x050e1c, 0.92);
    this.topHudGfx.fillRect(0, 0, L.w, L.topBarH);

    const mins = Math.floor(this.shiftTimeLeft / 60);
    const secs = Math.floor(this.shiftTimeLeft % 60);
    this.hudShiftText.setText(`SHIFT ${this.shift}`);
    this.hudTimerText.setText(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
    this.hudScoreText.setText(`SCORE ${Math.round(this.score)}`);

    // City power bar
    const barW = L.compact ? 116 : 160;
    const barH = L.compact ? 8 : 10;
    const pBarX = L.w * 0.33 - barW * 0.5;
    const pBarY = L.topBarH * 0.66;
    const powerColor = this.cityPower < 30 ? 0xff5a5a : this.cityPower > 65 ? 0x4ef6c8 : 0x38d4ff;
    this.topHudGfx.fillStyle(0x10253a, 1);
    this.topHudGfx.fillRoundedRect(pBarX, pBarY, barW, barH, 4);
    this.topHudGfx.fillStyle(powerColor, 1);
    this.topHudGfx.fillRoundedRect(pBarX, pBarY, barW * (this.cityPower / 100), barH, 4);
    this.hudPowerLabel.setText(`CITY POWER ${Math.round(this.cityPower)}%`);
    this.hudPowerLabel.setColor(this.cityPower < 30 ? '#ff7d7d' : '#8cf6ff');

    // Core temp bar
    const tBarX = L.w * 0.57 - barW * 0.5;
    const tempColor = this.temperature >= 78 ? 0xff4444 : this.temperature >= 58 ? 0xffaa33 : 0x38d4ff;
    this.topHudGfx.fillStyle(0x10253a, 1);
    this.topHudGfx.fillRoundedRect(tBarX, pBarY, barW, barH, 4);
    this.topHudGfx.fillStyle(tempColor, 1);
    this.topHudGfx.fillRoundedRect(tBarX, pBarY, barW * (this.temperature / 100), barH, 4);
    this.hudTempLabel.setText(`CORE TEMP ${Math.round(this.temperature)}°`);
    this.hudTempLabel.setColor(this.temperature >= 78 ? '#ff6b6b' : '#ffd080');

    // 2. Core Cherenkov glow & coolant flush overlay
    const wr = L.windowRect;
    this.coreGlowGfx.clear();
    const glowAlpha = 0.14 + Math.min(0.32, (this.kFactor - 0.4) * 0.25);
    const glowColor = this.temperature >= 78 ? 0xff5522 : 0x00d8ff;
    this.coreGlowGfx.fillStyle(glowColor, glowAlpha);
    this.coreGlowGfx.fillRoundedRect(wr.x, wr.y, wr.w, wr.h, 8);
    if (this.coolantFlashTimer > 0) {
      this.coreGlowGfx.fillStyle(0x90ffff, this.coolantFlashTimer * 0.55);
      this.coreGlowGfx.fillRoundedRect(wr.x, wr.y, wr.w, wr.h, 8);
    }

    // 3. Boron Control Rods position & clean window-top crop
    const rodXs = [wr.x + wr.w * 0.26, wr.x + wr.w * 0.5, wr.x + wr.w * 0.74];
    const rodBottomY = wr.y + wr.h * (0.08 + this.rodDepth * 0.86);
    for (let i = 0; i < 3; i++) {
      const rod = this.boronRods[i];
      rod.setPosition(rodXs[i], rodBottomY);
      const visibleWorldH = Math.max(4, rodBottomY - wr.y);
      const visibleSrcH = Math.min(512, visibleWorldH / Math.max(0.01, rod.scaleY));
      const cropTop = Math.max(0, 512 - visibleSrcH);
      rod.setCrop(0, cropTop, 128, visibleSrcH);
    }

    // 4. Rod slider track & glowing thumb
    this.rodSliderGfx.clear();
    this.rodSliderGfx.fillStyle(0x091c2f, 0.92);
    this.rodSliderGfx.lineStyle(1.5, 0x2ec8ff, 0.6);
    this.rodSliderGfx.fillRoundedRect(L.rodSliderX - 7, L.rodSliderTop, 14, L.rodSliderBot - L.rodSliderTop, 7);
    this.rodSliderGfx.strokeRoundedRect(L.rodSliderX - 7, L.rodSliderTop, 14, L.rodSliderBot - L.rodSliderTop, 7);

    // Fill from top to rodDepth
    const thumbY = Phaser.Math.Linear(L.rodSliderTop, L.rodSliderBot, this.rodDepth);
    this.rodSliderGfx.fillStyle(0x28d6ff, 0.85);
    this.rodSliderGfx.fillRoundedRect(L.rodSliderX - 5, L.rodSliderTop + 2, 10, Math.max(4, thumbY - L.rodSliderTop), 5);

    // Actuator thumb knob
    this.rodSliderGfx.fillStyle(0xffbe44, 1);
    this.rodSliderGfx.lineStyle(2, 0xffffff, 0.9);
    this.rodSliderGfx.fillRoundedRect(L.rodSliderX - 15, thumbY - 9, 30, 18, 6);
    this.rodSliderGfx.strokeRoundedRect(L.rodSliderX - 15, thumbY - 9, 30, 18, 6);

    // 5. Multiplication Factor (k) bar
    this.kMeterGfx.clear();
    const vesselBottom = L.reactorY + 256 * L.reactorScale;
    const kBarW = Math.min(200, L.windowRect.w * 1.45);
    const kBarH = 7;
    const kBarX = L.reactorX - kBarW * 0.5;
    const kBarY = vesselBottom + (L.compact ? 2 : 6);

    this.kMeterGfx.fillStyle(0x0b1f33, 0.95);
    this.kMeterGfx.fillRoundedRect(kBarX, kBarY, kBarW, kBarH, 4);
    // Optimal green/cyan band [0.88 .. 1.12] inside [0.4 .. 1.6]
    const optStart = ((0.88 - 0.4) / 1.2) * kBarW;
    const optW = ((1.12 - 0.88) / 1.2) * kBarW;
    this.kMeterGfx.fillStyle(0x36f2b4, 0.45);
    this.kMeterGfx.fillRect(kBarX + optStart, kBarY, optW, kBarH);

    const kNorm = Phaser.Math.Clamp((this.kFactor - 0.4) / 1.2, 0, 1);
    const kNeedleX = kBarX + kNorm * kBarW;
    const kOptimal = this.kFactor >= 0.88 && this.kFactor <= 1.12;
    const kColorHex = this.kFactor > 1.16 ? '#ff6464' : this.kFactor < 0.85 ? '#ffbe55' : '#6effd8';
    const kColorNum = this.kFactor > 1.16 ? 0xff5555 : this.kFactor < 0.85 ? 0xffbe55 : 0x6effd8;

    this.kMeterGfx.fillStyle(kColorNum, 1);
    this.kMeterGfx.fillCircle(kNeedleX, kBarY + kBarH * 0.5, 5);
    this.kValueText.setText(`k = ${this.kFactor.toFixed(2)}`).setColor(kColorHex);
    this.kStatusText
      .setText(kOptimal ? 'CRITICAL OPTIMAL' : this.kFactor > 1.12 ? 'OVERHEATING — LOWER RODS' : 'STALLING — RAISE RODS')
      .setColor(kColorHex);

    // 6. Coolant Flush button state
    this.coolantBtnBg.clear();
    const ready = this.coolantCooldown <= 0;
    const urgent = ready && this.temperature >= 66;
    const pulse = urgent ? 0.75 + Math.sin(this.elapsedTotal * 10) * 0.25 : 1;
    this.coolantBtnBg.fillStyle(ready ? (urgent ? 0x0e5e78 : 0x0b3852) : 0x0b1c2c, 0.94);
    this.coolantBtnBg.lineStyle(2, ready ? (urgent ? 0x7affff : 0x2ec8ff) : 0x3a556a, pulse);
    this.coolantBtnBg.fillRoundedRect(
      L.coolantBtnX - L.coolantBtnW * 0.5,
      L.coolantBtnY - L.coolantBtnH * 0.5,
      L.coolantBtnW,
      L.coolantBtnH,
      9,
    );
    this.coolantBtnBg.strokeRoundedRect(
      L.coolantBtnX - L.coolantBtnW * 0.5,
      L.coolantBtnY - L.coolantBtnH * 0.5,
      L.coolantBtnW,
      L.coolantBtnH,
      9,
    );
    this.coolantBtnLabel.setText(ready ? 'COOLANT FLUSH' : `RECHARGE ${Math.ceil(this.coolantCooldown)}s`);
    this.coolantBtnLabel.setColor(ready ? '#e6ffff' : '#7b98ad');

    // 7. Auto-balancer subtle live motion when active
    if (this.autoBalancerLevel > 0 && this.autoBalancerEnabled && this.screen === 'playing') {
      this.autoSprite.setAngle(Math.sin(this.elapsedTotal * 4.2) * 4);
    } else {
      this.autoSprite.setAngle(0);
    }

    // 8. Leak alert visual & clamp pulsing cue
    this.leakAlertGfx.clear();
    if (this.activeLeakPipe >= 0) {
      const joint = L.jointCoords[this.activeLeakPipe];
      const rPulse = 22 + Math.sin(this.elapsedTotal * 12) * 8;
      this.leakAlertGfx.lineStyle(3, 0xff5a36, 0.9);
      this.leakAlertGfx.strokeCircle(joint.x, joint.y, rPulse);
      this.leakAlertGfx.lineStyle(1.5, 0xffcc44, 0.7);
      this.leakAlertGfx.strokeCircle(joint.x, joint.y, rPulse + 9);

      this.leakBannerText.setText('LEAK! DRAG CLAMP').setColor('#ff7b54');

      // Highlight clamp dock when not dragging
      if (!this.isDraggingClamp) {
        const dockPulse = 0.5 + Math.sin(this.elapsedTotal * 10) * 0.5;
        this.leakAlertGfx.lineStyle(2.5, 0xffbe44, dockPulse);
        this.leakAlertGfx.strokeCircle(L.clampDockX, L.clampDockY - 6, 36);
      }
    } else {
      this.leakBannerText.setText('COOLANT LOOP OK').setColor('#6df3ff');
    }

    // 9. Equation feedback label
    if (this.eqFeedbackTimer > 0) {
      this.eqFeedbackLabel.setText(this.eqFeedbackText).setColor(this.eqFeedbackColor);
    } else {
      this.eqFeedbackLabel.setText('Balance A & Z to stabilize reactor').setColor('#8cb7cc');
    }
  }

  private refreshOverlayIfVisible(): void {
    if (this.screen !== 'playing') {
      this.renderOverlay();
    }
  }

  private renderOverlay(): void {
    this.overlayContainer.removeAll(true);
    if (this.screen === 'playing') {
      this.overlayContainer.setVisible(false);
      return;
    }

    this.overlayContainer.setVisible(true);
    const { w, h, compact } = this.layout;

    // Dim backdrop so the live glowing core still shines through
    const dim = this.add.graphics();
    dim.fillStyle(0x030a15, 0.74);
    dim.fillRect(0, 0, w, h);
    this.overlayContainer.add(dim);

    const cardW = Math.min(compact ? 560 : 660, w - 36);
    const cardH = Math.min(compact ? 310 : 410, h - 32);
    const cx = w * 0.5;
    const cy = h * 0.5;

    const card = this.add.graphics();
    card.fillStyle(0x07182b, 0.95);
    card.lineStyle(2.5, 0x32d6ff, 0.88);
    card.fillRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
    card.strokeRoundedRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH, 16);
    // Inner top cyan accent bar
    card.fillStyle(0x22d4ff, 0.2);
    card.fillRoundedRect(cx - cardW * 0.5 + 8, cy - cardH * 0.5 + 8, cardW - 16, compact ? 38 : 48, 10);
    this.overlayContainer.add(card);

    if (this.screen === 'title') {
      const kTag = this.add
        .text(cx, cy - cardH * 0.5 + (compact ? 26 : 32), 'CLEAN-ENERGY FISSION CONTROL TERMINAL', {
          fontFamily: FONT_MONO,
          fontSize: compact ? '11px' : '13px',
          fontStyle: 'bold',
          color: '#7ef4ff',
        })
        .setOrigin(0.5);

      const title = this.add
        .text(cx, cy - cardH * 0.5 + (compact ? 74 : 96), 'CORE BALANCE PROTOCOL', {
          fontFamily: FONT_UI,
          fontSize: compact ? '30px' : '42px',
          fontStyle: 'bold',
          color: '#ffffff',
        })
        .setOrigin(0.5)
        .setShadow(0, 3, '#00aaff', 10, false, true);

      const sub = this.add
        .text(
          cx,
          cy - cardH * 0.5 + (compact ? 112 : 144),
          'Keep multiplication factor k near 1.0 to power the city without overheating.',
          {
            fontFamily: FONT_UI,
            fontSize: compact ? '13px' : '16px',
            color: '#b8e8f8',
            align: 'center',
            wordWrap: { width: cardW - 44 },
          },
        )
        .setOrigin(0.5);

      // 3 crisp onboarding cues
      const cues = [
        '1. RODS (Drag / W-S): Intercept neutrons to hold k ≈ 1.0',
        '2. EQUATIONS (Tap / 1-3): Balance A & Z to stabilize core',
        '3. PIPE LEAKS: Drag the amber Clamp onto hissing joints',
      ];
      const cueStartY = cy + (compact ? 2 : 14);
      const cueGap = compact ? 24 : 30;
      cues.forEach((line, idx) => {
        const t = this.add
          .text(cx, cueStartY + idx * cueGap, line, {
            fontFamily: FONT_MONO,
            fontSize: compact ? '11px' : '13px',
            fontStyle: 'bold',
            color: idx === 2 ? '#ffcb77' : '#8bf2ff',
            align: 'center',
          })
          .setOrigin(0.5);
        this.overlayContainer.add(t);
      });

      const bestTxt =
        this.saveData.bestScore > 0
          ? this.add
              .text(cx, cy + cardH * 0.5 - (compact ? 76 : 92), `BEST SCORE: ${this.saveData.bestScore}`, {
                fontFamily: FONT_MONO,
                fontSize: compact ? '12px' : '13px',
                fontStyle: 'bold',
                color: '#7ef4ff',
              })
              .setOrigin(0.5)
          : null;

      const startBtn = this.makeOverlayCta(cx, cy + cardH * 0.5 - (compact ? 38 : 48), 'START SHIFT 1', () => {
        this.startShift(1, true);
      });

      this.overlayContainer.add([kTag, title, sub, startBtn]);
      if (bestTxt) this.overlayContainer.add(bestTxt);
    } else if (this.screen === 'shift_complete') {
      const header = this.add
        .text(cx, cy - cardH * 0.5 + (compact ? 26 : 32), `SHIFT ${this.shift} COMPLETE — CITY POWER SECURED`, {
          fontFamily: FONT_MONO,
          fontSize: compact ? '12px' : '14px',
          fontStyle: 'bold',
          color: '#6effc8',
        })
        .setOrigin(0.5);

      const scoreTxt = this.add
        .text(
          cx,
          cy - cardH * 0.5 + (compact ? 74 : 92),
          `SCORE ${Math.round(this.score)}   •   EQUATIONS ${this.equationsSolved}   •   LEAKS SEALED ${this.leaksSealed}`,
          {
            fontFamily: FONT_MONO,
            fontSize: compact ? '12px' : '15px',
            fontStyle: 'bold',
            color: '#e8fbff',
          },
        )
        .setOrigin(0.5);

      // Auto-Balancer unlock showcase
      const abSprite = this.add
        .image(cx - (compact ? 110 : 140), cy + 6, 'auto_balancer')
        .setScale(compact ? 0.34 : 0.44);

      const abTitle = this.add
        .text(
          cx - (compact ? 45 : 60),
          cy - 18,
          this.autoBalancerLevel === 1
            ? 'UNLOCKED: MECHANICAL AUTO-BALANCER'
            : `UPGRADED: AUTO-BALANCER LV.${this.autoBalancerLevel}`,
          {
            fontFamily: FONT_UI,
            fontSize: compact ? '15px' : '19px',
            fontStyle: 'bold',
            color: '#7ef4ff',
          },
        )
        .setOrigin(0, 0.5);

      const abDesc = this.add
        .text(
          cx - (compact ? 45 : 60),
          cy + 14,
          'Automatically offsets minor neutron drifts\nto keep k near 1.0 during heavy shifts.',
          {
            fontFamily: FONT_UI,
            fontSize: compact ? '12px' : '14px',
            color: '#b8e4f5',
          },
        )
        .setOrigin(0, 0.5);

      const nextBtn = this.makeOverlayCta(
        cx,
        cy + cardH * 0.5 - (compact ? 38 : 48),
        `START SHIFT ${this.shift + 1}`,
        () => {
          this.startShift(this.shift + 1, false);
        },
      );

      this.overlayContainer.add([header, scoreTxt, abSprite, abTitle, abDesc, nextBtn]);
    } else if (this.screen === 'gameover') {
      const isMeltdown = this.lossReason === 'meltdown';
      const header = this.add
        .text(cx, cy - cardH * 0.5 + (compact ? 26 : 32), isMeltdown ? 'EMERGENCY SCRAM TRIGGERED' : 'CITY GRID OFFLINE', {
          fontFamily: FONT_MONO,
          fontSize: compact ? '12px' : '14px',
          fontStyle: 'bold',
          color: '#ff7d6b',
        })
        .setOrigin(0.5);

      const title = this.add
        .text(cx, cy - cardH * 0.5 + (compact ? 74 : 96), isMeltdown ? 'CORE MELTDOWN' : 'CITY BLACKOUT', {
          fontFamily: FONT_UI,
          fontSize: compact ? '30px' : '40px',
          fontStyle: 'bold',
          color: '#ff6b57',
        })
        .setOrigin(0.5);

      const tip = this.add
        .text(
          cx,
          cy - 10,
          isMeltdown
            ? 'Core temperature reached 100°. Lower boron rods, clamp pipe leaks, and use Coolant Flush!'
            : 'City power stalled too long. Raise boron rods when k drops below 0.88 to keep fission active!',
          {
            fontFamily: FONT_UI,
            fontSize: compact ? '13px' : '15px',
            color: '#cdeaf5',
            align: 'center',
            wordWrap: { width: cardW - 56 },
          },
        )
        .setOrigin(0.5);

      const stats = this.add
        .text(
          cx,
          cy + (compact ? 34 : 46),
          `SHIFT ${this.shift}   •   SCORE ${Math.round(this.score)}   •   BEST ${this.saveData.bestScore}\nEQUATIONS BALANCED: ${this.equationsSolved}   •   LEAKS SEALED: ${this.leaksSealed}`,
          {
            fontFamily: FONT_MONO,
            fontSize: compact ? '11px' : '14px',
            fontStyle: 'bold',
            color: '#8cf6ff',
            align: 'center',
          },
        )
        .setOrigin(0.5);

      const retryBtn = this.makeOverlayCta(cx, cy + cardH * 0.5 - (compact ? 38 : 48), 'NEW SHIFT', () => {
        this.startShift(1, true);
      });

      this.overlayContainer.add([header, title, tip, stats, retryBtn]);
    }
  }

  private makeOverlayCta(x: number, y: number, label: string, onClick: () => void): Phaser.GameObjects.Container {
    const compact = this.layout.compact;
    const bw = compact ? 220 : 260;
    const bh = compact ? 44 : 52;
    const c = this.add.container(x, y);

    const g = this.add.graphics();
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(hover ? 0x1ae2ff : 0x0fbde0, 1);
      g.lineStyle(2, 0xc8ffff, 0.95);
      g.fillRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 10);
      g.strokeRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 10);
    };
    draw(false);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: FONT_UI,
        fontSize: compact ? '17px' : '20px',
        fontStyle: 'bold',
        color: '#031322',
      })
      .setOrigin(0.5);

    const hit = this.add.zone(0, 0, bw + 12, bh + 12).setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => draw(true));
    hit.on('pointerout', () => draw(false));
    hit.on('pointerdown', () => {
      onClick();
    });

    c.add([g, txt, hit]);
    return c;
  }
}
