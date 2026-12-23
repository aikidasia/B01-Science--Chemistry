import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { computeStoichiometry, SHIFTS } from '../shifts';
import {
  GameScreen,
  GameStateSnapshot,
  PredictionOutcome,
  ReactantId,
  ShiftConfig,
  ShiftPhase,
  StoichiometrySolution,
} from '../types';

export interface SceneCallbacks {
  onStateChange: (snapshot: GameStateSnapshot, shift: ShiftConfig, solution: StoichiometrySolution, lastOutcome: PredictionOutcome | null) => void;
  onShiftSummary: (summary: ShiftSummaryData) => void;
  onGameComplete: (report: FinalReportData) => void;
}

export interface ShiftSummaryData {
  shift: ShiftConfig;
  solution: StoichiometrySolution;
  producedCount: number;
  productRevenue: number;
  predictionBonus: number;
  recycleBonus: number;
  totalShiftProfit: number;
  energySurgeEarned: boolean;
  predictionOutcome: PredictionOutcome | null;
}

export interface FinalReportData {
  totalProfit: number;
  accuracyPercent: number;
  predictionsPerfect: number;
  predictionsTotal: number;
  totalProductsMade: number;
  totalExcessRecycled: number;
  rank: 'S' | 'A' | 'B' | 'C';
}

interface LaneVisual {
  index: number;
  crateX: number;
  crateY: number;
  armX: number;
  armY: number;
  beltStartX: number;
  beltStartY: number;
  beltEndX: number;
  beltEndY: number;
  crateSprite: Phaser.GameObjects.Image;
  armSprite: Phaser.GameObjects.Sprite;
  armAura: Phaser.GameObjects.Arc;
  stackContainer: Phaser.GameObjects.Container;
  counterBg: Phaser.GameObjects.Graphics;
  counterLabel: Phaser.GameObjects.Text;
  counterValue: Phaser.GameObjects.Text;
  counterIcon: Phaser.GameObjects.Image;
  excessContainer: Phaser.GameObjects.Container;
  excessRing: Phaser.GameObjects.Arc;
  excessLabel: Phaser.GameObjects.Text;
  excessItems: Phaser.GameObjects.Image[];
  excessHitZone: Phaser.GameObjects.Zone;
}

interface MovingItem {
  sprite: Phaser.GameObjects.Image;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  progress: number;
  speed: number;
  arcHeight: number;
  kind: 'reactant' | 'product' | 'recycle';
  onArrive?: () => void;
}

interface FloatingText {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

const LANE_LAYOUT = [
  { crateX: -335, crateY: -135, armX: -245, armY: -175, beltStartX: -275, beltStartY: -108, beltEndX: 20, beltEndY: -15 },
  { crateX: -395, crateY: 18,   armX: -300, armY: -22,  beltStartX: -330, beltStartY: 28,   beltEndX: -5, beltEndY: 28 },
  { crateX: -305, crateY: 168,  armX: -210, armY: 120,  beltStartX: -242, beltStartY: 142,  beltEndX: 25, beltEndY: 66 },
];

const ASSEMBLER_POS = { x: 68, y: 12 };
const OUTPUT_BELT = { startX: 125, startY: 50, endX: 382, endY: 155 };
const SUPERVISOR_POS = { x: -475, y: 175 };
const RECYCLE_POS = { x: 268, y: -145 };
const WARNING_POSITIONS = [
  { x: -65, y: -178 },
  { x: 275, y: 12 },
];

export class FactoryScene extends Phaser.Scene {
  private audio!: AudioManager;
  private callbacks!: SceneCallbacks;

  private screen: GameScreen = 'title';
  private phase: ShiftPhase = 'predict';
  private shiftIndex = 0;
  private shift: ShiftConfig = SHIFTS[0];
  private solution: StoichiometrySolution = computeStoichiometry(SHIFTS[0]);

  private score = 0;
  private lives = 3;
  private producedCount = 0;
  private remainingStock: Record<string, number> = {};
  private recycledPiles = new Set<ReactantId>();
  private energySurgeActive = false;
  private energySurgeEarnedThisShift = false;
  private predictionsTotal = 0;
  private predictionsPerfect = 0;
  private totalProductsMade = 0;
  private totalExcessRecycled = 0;
  private shiftRecycleBonus = 0;
  private lastOutcome: PredictionOutcome | null = null;
  private paused = false;

  // Simulation timers
  private batchTimer = 0;
  private batchesCompleted = 0;
  private beltOffset = 0;
  private warningFlashTime = 0;
  private titleDemoTimer = 0;
  private haltBuzzerPlayed = false;
  private tabletDockedDesktop = true;

  // Scene display objects
  private worldContainer!: Phaser.GameObjects.Container;
  private bgImage!: Phaser.GameObjects.Image;
  private conveyorGraphics!: Phaser.GameObjects.Graphics;
  private surgeGraphics!: Phaser.GameObjects.Graphics;
  private lanes: LaneVisual[] = [];
  private assemblerSprite!: Phaser.GameObjects.Image;
  private assemblerGlow!: Phaser.GameObjects.Arc;
  private supervisorSprite!: Phaser.GameObjects.Image;
  private recycleSprite!: Phaser.GameObjects.Image;
  private recycleGlow!: Phaser.GameObjects.Arc;
  private warningSprites: Phaser.GameObjects.Image[] = [];
  private warningGlows: Phaser.GameObjects.Arc[] = [];
  private questionContainer!: Phaser.GameObjects.Container;
  private questionHalo!: Phaser.GameObjects.Arc;
  private questionText!: Phaser.GameObjects.Text;
  private shippingCounterText!: Phaser.GameObjects.Text;
  private surgeBannerText!: Phaser.GameObjects.Text;

  private movingItems: MovingItem[] = [];
  private floatingTexts: FloatingText[] = [];
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'FactoryScene' });
  }

  public configure(audio: AudioManager, callbacks: SceneCallbacks): void {
    this.audio = audio;
    this.callbacks = callbacks;
  }

  public preload(): void {
    this.load.image('factory_floor', 'assets/backgrounds/factory_floor.png');
    this.load.image('supervisor', 'assets/sprites/supervisor.png');
    this.load.image('robot_arm', 'assets/sprites/robot_arm.png');
    this.load.spritesheet('robot_arm_work', 'assets/sprites/robot_arm_work_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('assembler', 'assets/sprites/assembler.png');
    this.load.image('crate', 'assets/sprites/crate.png');
    this.load.image('sandwich', 'assets/sprites/sandwich.png');
    this.load.image('tablet', 'assets/sprites/tablet.png');
    this.load.image('recycle_bin', 'assets/sprites/recycle_bin.png');
    this.load.image('warning_light', 'assets/sprites/warning_light.png');
    this.load.image('ing_bread', 'assets/sprites/ing_bread.png');
    this.load.image('ing_cheese', 'assets/sprites/ing_cheese.png');
    this.load.image('ing_tomato', 'assets/sprites/ing_tomato.png');
    this.load.image('ing_active', 'assets/sprites/ing_active.png');
    this.load.image('ing_binder', 'assets/sprites/ing_binder.png');
    this.load.image('ing_coat', 'assets/sprites/ing_coat.png');
  }

  public create(): void {
    this.resetRunState();

    if (!this.anims.exists('arm_pick_cycle')) {
      this.anims.create({
        key: 'arm_pick_cycle',
        frames: this.anims.generateFrameNumbers('robot_arm_work', { start: 0, end: 20 }),
        frameRate: 14,
        repeat: 0,
      });
    }

    this.worldContainer = this.add.container(0, 0);

    // Background floor locked to world coordinates
    this.bgImage = this.add.image(0, 0, 'factory_floor').setOrigin(0.5, 0.5).setScale(0.86);
    this.worldContainer.add(this.bgImage);

    // Conveyor belt layer
    this.conveyorGraphics = this.add.graphics();
    this.worldContainer.add(this.conveyorGraphics);

    // Energy surge arcs layer
    this.surgeGraphics = this.add.graphics();
    this.worldContainer.add(this.surgeGraphics);

    // Recycling Hopper in upper right bay
    this.recycleGlow = this.add.circle(RECYCLE_POS.x, RECYCLE_POS.y + 10, 68, 0x10b981, 0.0);
    this.recycleSprite = this.add.image(RECYCLE_POS.x, RECYCLE_POS.y, 'recycle_bin').setOrigin(0.5, 0.68).setScale(0.42);
    const recycleLabelBg = this.add.graphics();
    recycleLabelBg.fillStyle(0x064e3b, 0.9);
    recycleLabelBg.fillRoundedRect(RECYCLE_POS.x - 62, RECYCLE_POS.y + 52, 124, 24, 8);
    recycleLabelBg.lineStyle(2, 0x34d399, 1);
    recycleLabelBg.strokeRoundedRect(RECYCLE_POS.x - 62, RECYCLE_POS.y + 52, 124, 24, 8);
    const recycleLabel = this.add.text(RECYCLE_POS.x, RECYCLE_POS.y + 64, 'RECYCLE HOPPER', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#a7f3d0',
    }).setOrigin(0.5);
    this.worldContainer.add([this.recycleGlow, this.recycleSprite, recycleLabelBg, recycleLabel]);

    // Warning lights
    this.warningSprites = [];
    this.warningGlows = [];
    for (const pos of WARNING_POSITIONS) {
      const glow = this.add.circle(pos.x, pos.y - 16, 62, 0xff2222, 0);
      const sprite = this.add.image(pos.x, pos.y, 'warning_light').setOrigin(0.5, 0.72).setScale(0.32);
      this.worldContainer.add([glow, sprite]);
      this.warningGlows.push(glow);
      this.warningSprites.push(sprite);
    }

    // Build 3 input lanes
    this.lanes = LANE_LAYOUT.map((cfg, idx) => this.createLaneVisual(idx, cfg));

    // Central Assembler Machine
    this.assemblerGlow = this.add.circle(ASSEMBLER_POS.x, ASSEMBLER_POS.y + 8, 92, 0x38bdf8, 0.0);
    this.assemblerSprite = this.add.image(ASSEMBLER_POS.x, ASSEMBLER_POS.y, 'assembler').setOrigin(0.5, 0.6).setScale(0.46);
    this.worldContainer.add([this.assemblerGlow, this.assemblerSprite]);

    // Output shipping zone counter
    const shipBg = this.add.graphics();
    shipBg.fillStyle(0x0f172a, 0.88);
    shipBg.fillRoundedRect(OUTPUT_BELT.endX - 58, OUTPUT_BELT.endY + 26, 116, 44, 10);
    shipBg.lineStyle(2, 0x38bdf8, 0.9);
    shipBg.strokeRoundedRect(OUTPUT_BELT.endX - 58, OUTPUT_BELT.endY + 26, 116, 44, 10);
    const shipTitle = this.add.text(OUTPUT_BELT.endX, OUTPUT_BELT.endY + 37, 'YIELD PRODUCED', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '9px',
      color: '#93c5fd',
    }).setOrigin(0.5);
    this.shippingCounterText = this.add.text(OUTPUT_BELT.endX, OUTPUT_BELT.endY + 55, '0', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5);
    this.worldContainer.add([shipBg, shipTitle, this.shippingCounterText]);

    // Supervisor character in lower-left foreground
    this.supervisorSprite = this.add.image(SUPERVISOR_POS.x, SUPERVISOR_POS.y, 'supervisor').setOrigin(0.5, 0.85).setScale(0.52);
    this.worldContainer.add(this.supervisorSprite);

    // Giant Glowing Question Mark (?) overlay above depleted limiting reactant slot
    this.questionContainer = this.add.container(0, 0).setVisible(false);
    this.questionHalo = this.add.circle(0, 0, 48, 0xef4444, 0.35);
    const questionRing = this.add.circle(0, 0, 38, 0xfef08a, 0.95).setStrokeStyle(5, 0xdc2626);
    this.questionText = this.add.text(0, 2, '?', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '58px',
      color: '#b91c1c',
      stroke: '#ffffff',
      strokeThickness: 6,
    }).setOrigin(0.5);
    const qSubBg = this.add.graphics();
    qSubBg.fillStyle(0x991b1b, 0.95);
    qSubBg.fillRoundedRect(-58, 38, 116, 22, 8);
    const qSubText = this.add.text(0, 49, 'EMPTY! 0 LEFT', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#fef08a',
    }).setOrigin(0.5);
    this.questionContainer.add([this.questionHalo, questionRing, this.questionText, qSubBg, qSubText]);
    this.questionContainer.setInteractive(
      new Phaser.Geom.Circle(0, 0, 52),
      Phaser.Geom.Circle.Contains
    );
    this.questionContainer.on('pointerdown', () => {
      if (this.phase === 'halted') {
        this.dismissAlarm();
      }
    });
    this.worldContainer.add(this.questionContainer);

    // Floating Energy Surge banner in-world
    this.surgeBannerText = this.add.text(ASSEMBLER_POS.x, -210, '⚡ ENERGY SURGE! 2x ARM SPEED! ⚡', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '30px',
      color: '#fef08a',
      stroke: '#0c4a6e',
      strokeThickness: 7,
    }).setOrigin(0.5).setVisible(false);
    this.worldContainer.add(this.surgeBannerText);

    // Load initial shift visuals
    this.loadShift(0, false);

    // Responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.emitState();
  }

  private createLaneVisual(
    index: number,
    cfg: typeof LANE_LAYOUT[number]
  ): LaneVisual {
    // Robotic arm behind/beside crate
    const armAura = this.add.circle(cfg.armX, cfg.armY + 12, 52, 0x38bdf8, 0.0);
    const armSprite = this.add
      .sprite(cfg.armX, cfg.armY, 'robot_arm_work', 0)
      .setOrigin(0.5, 0.65)
      .setScale(0.30);

    // Supply crate
    const crateSprite = this.add
      .image(cfg.crateX, cfg.crateY, 'crate')
      .setOrigin(0.5, 0.62)
      .setScale(0.42);

    // Stack of mini reactant icons inside crate
    const stackContainer = this.add.container(cfg.crateX, cfg.crateY - 14);

    // Crisp inventory counter plaque below/left of crate
    const counterBg = this.add.graphics();
    const px = cfg.crateX - 58;
    const py = cfg.crateY + 26;
    counterBg.fillStyle(0x1e293b, 0.94);
    counterBg.fillRoundedRect(px, py, 116, 36, 9);
    counterBg.lineStyle(2, 0xfbbf24, 0.95);
    counterBg.strokeRoundedRect(px, py, 116, 36, 9);

    const counterIcon = this.add
      .image(px + 18, py + 18, 'ing_bread')
      .setOrigin(0.5)
      .setScale(0.11);

    const counterLabel = this.add
      .text(px + 34, py + 9, 'BREAD', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#cbd5e1',
      })
      .setOrigin(0, 0.5);

    const counterValue = this.add
      .text(px + 106, py + 20, '8', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fef08a',
      })
      .setOrigin(1, 0.5);

    // Excess pile container (appears beside crate when halted with leftover stock)
    const exX = cfg.crateX + 94;
    const exY = cfg.crateY + 52;
    const excessContainer = this.add.container(exX, exY).setVisible(false);
    const excessRing = this.add.circle(0, 0, 40, 0x10b981, 0.34).setStrokeStyle(3.5, 0x34d399);
    const excessPill = this.add.graphics();
    excessPill.fillStyle(0x065f46, 0.96);
    excessPill.fillRoundedRect(-54, 24, 108, 22, 8);
    excessPill.lineStyle(2, 0x6ee7b7, 1);
    excessPill.strokeRoundedRect(-54, 24, 108, 22, 8);
    const excessLabel = this.add
      .text(0, 35, '+2 EXCESS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ecfdf5',
      })
      .setOrigin(0.5);

    const excessItems: Phaser.GameObjects.Image[] = [];
    const offsets = [
      { x: -14, y: 5 },
      { x: 14, y: 5 },
      { x: 0, y: -11 },
    ];
    for (const off of offsets) {
      const img = this.add.image(off.x, off.y, 'ing_bread').setScale(0.17);
      excessItems.push(img);
    }
    excessContainer.add([excessRing, ...excessItems, excessPill, excessLabel]);

    const excessHitZone = this.add
      .zone(exX, exY + 8, 120, 92)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    excessHitZone.on('pointerdown', () => {
      const spec = this.shift.reactants[index];
      if (spec) {
        this.recyclePile(spec.id);
      }
    });

    this.worldContainer.add([
      armAura,
      armSprite,
      crateSprite,
      stackContainer,
      counterBg,
      counterIcon,
      counterLabel,
      counterValue,
      excessContainer,
      excessHitZone,
    ]);

    return {
      index,
      ...cfg,
      crateSprite,
      armSprite,
      armAura,
      stackContainer,
      counterBg,
      counterLabel,
      counterValue,
      counterIcon,
      excessContainer,
      excessRing,
      excessLabel,
      excessItems,
      excessHitZone,
    };
  }

  public setTabletDocked(docked: boolean): void {
    this.tabletDockedDesktop = docked;
    if (this.scale) {
      this.layoutScene(this.scale.width, this.scale.height);
    }
  }

  public layoutScene(w: number, h: number): void {
    if (!this.worldContainer) return;
    const isDesktopDocked = w >= 920 && this.screen === 'playing' && this.tabletDockedDesktop;
    const usableW = isDesktopDocked ? w - 355 : w;
    const topSafe = 68;
    const usableH = Math.max(260, h - topSafe);

    const designW = 1040;
    const designH = 560;
    const scale = Math.min(usableW / designW, usableH / designH);
    const clampedScale = Phaser.Math.Clamp(scale, 0.48, 1.35);

    this.worldContainer.setScale(clampedScale);
    this.worldContainer.setPosition(
      usableW * 0.52,
      topSafe + usableH * 0.50
    );

    // Ensure background covers entire viewport even on ultrawide/tall aspect ratios
    const neededBgW = (w / clampedScale) * 1.35;
    const neededBgH = (h / clampedScale) * 1.35;
    const bgScale = Math.max(0.86, neededBgW / 2048, neededBgH / 1024);
    this.bgImage.setScale(bgScale);
  }

  private resetRunState(): void {
    this.screen = 'title';
    this.phase = 'predict';
    this.shiftIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.producedCount = 0;
    this.energySurgeActive = false;
    this.energySurgeEarnedThisShift = false;
    this.predictionsTotal = 0;
    this.predictionsPerfect = 0;
    this.totalProductsMade = 0;
    this.totalExcessRecycled = 0;
    this.shiftRecycleBonus = 0;
    this.lastOutcome = null;
    this.paused = false;
  }

  public startGame(): void {
    this.audio.unlock();
    this.audio.play('click', 0.6);
    this.resetRunState();
    this.screen = 'playing';
    this.loadShift(0, true);
    this.layoutScene(this.scale.width, this.scale.height);
    this.emitState();
  }

  public restartGame(): void {
    this.startGame();
  }

  public pause(): void {
    this.paused = true;
  }

  public resume(): void {
    this.paused = false;
  }

  private loadShift(index: number, emit = true): void {
    this.shiftIndex = index;
    this.shift = SHIFTS[index];
    this.solution = computeStoichiometry(this.shift);
    this.phase = 'predict';
    this.producedCount = 0;
    this.batchesCompleted = 0;
    this.batchTimer = 0;
    this.shiftRecycleBonus = 0;
    this.energySurgeEarnedThisShift = false;
    this.lastOutcome = null;
    this.haltBuzzerPlayed = false;
    this.recycledPiles.clear();
    this.clearMovingItems();

    this.remainingStock = {};
    for (const r of this.shift.reactants) {
      this.remainingStock[r.id] = r.startStock;
    }

    this.questionContainer.setVisible(false);
    this.shippingCounterText.setText('0');
    this.surgeBannerText.setVisible(this.energySurgeActive);

    // Update each lane's crate contents and counter
    for (let i = 0; i < this.lanes.length; i++) {
      const lane = this.lanes[i];
      const spec = this.shift.reactants[i];
      lane.counterIcon.setTexture(spec.spriteKey);
      lane.counterLabel.setText(spec.name.toUpperCase());
      lane.excessContainer.setVisible(false);
      lane.excessHitZone.disableInteractive();
      lane.armSprite.stop();
      lane.armSprite.setFrame(0);
      for (const item of lane.excessItems) {
        item.setTexture(spec.spriteKey);
      }
      this.refreshLaneStockVisual(i);
    }

    if (emit) {
      this.emitState();
    }
  }

  private refreshLaneStockVisual(laneIdx: number): void {
    const lane = this.lanes[laneIdx];
    const spec = this.shift.reactants[laneIdx];
    const count = this.remainingStock[spec.id] ?? 0;

    lane.counterValue.setText(String(count));
    if (count === 0) {
      lane.counterValue.setColor('#f87171');
    } else if (count < spec.coeff) {
      lane.counterValue.setColor('#fb923c');
    } else {
      lane.counterValue.setColor('#fef08a');
    }

    // Populate visual mini-items inside the crate
    lane.stackContainer.removeAll(true);
    const visibleIcons = Math.min(count, 6);
    for (let k = 0; k < visibleIcons; k++) {
      const col = k % 3;
      const row = Math.floor(k / 3);
      const ix = (col - 1) * 14;
      const iy = 6 - row * 12;
      const mini = this.add.image(ix, iy, spec.spriteKey).setScale(0.11);
      lane.stackContainer.add(mini);
    }
  }

  public submitPrediction(limitingId: ReactantId, predictedYield: number): void {
    if (this.screen !== 'playing' || this.phase !== 'predict') return;
    this.audio.unlock();

    const limitingCorrect = limitingId === this.solution.limitingId;
    const yieldCorrect = predictedYield === this.solution.theoreticalYield;

    let bonusProfit = 0;
    if (limitingCorrect && yieldCorrect) {
      bonusProfit = 250;
      this.predictionsPerfect += 1;
      this.audio.play('correct', 0.8);
    } else if (limitingCorrect || yieldCorrect) {
      bonusProfit = 100;
      this.audio.play('coin', 0.7);
    } else {
      bonusProfit = 0;
      this.audio.play('wrong', 0.7);
    }

    this.predictionsTotal += 1;
    this.score += bonusProfit;
    this.lastOutcome = {
      limitingCorrect,
      yieldCorrect,
      bonusProfit,
      limitingId,
      predictedYield,
      actualLimitingId: this.solution.limitingId,
      actualYield: this.solution.theoreticalYield,
    };

    if (bonusProfit > 0) {
      this.spawnFloatingText(
        SUPERVISOR_POS.x + 25,
        SUPERVISOR_POS.y - 125,
        limitingCorrect && yieldCorrect ? `PERFECT! +$${bonusProfit}` : `PARTIAL +$${bonusProfit}`,
        '#fde047'
      );
    }

    this.phase = 'running';
    this.batchTimer = 0.25; // Start first batch quickly
    this.emitState();
  }

  private runOneBatch(): void {
    const canRun = this.shift.reactants.every(
      (r) => (this.remainingStock[r.id] ?? 0) >= r.coeff
    );
    if (!canRun) {
      this.triggerLimitingHalt();
      return;
    }

    this.audio.play('arm', 0.45);
    const speedMult = this.energySurgeActive ? 2.0 : 1.0;

    // Deduct reactant stock & animate each robotic arm + reactants moving along input belts
    this.shift.reactants.forEach((spec, idx) => {
      const lane = this.lanes[idx];
      this.remainingStock[spec.id] = Math.max(0, (this.remainingStock[spec.id] ?? 0) - spec.coeff);
      this.refreshLaneStockVisual(idx);

      lane.armSprite.play({
        key: 'arm_pick_cycle',
        frameRate: 16 * speedMult,
      });

      const visualCount = Math.min(spec.coeff, 3);
      for (let c = 0; c < visualCount; c++) {
        const sprite = this.add
          .image(lane.beltStartX, lane.beltStartY, spec.spriteKey)
          .setScale(0.14);
        this.worldContainer.add(sprite);
        this.movingItems.push({
          sprite,
          startX: lane.beltStartX - c * 14,
          startY: lane.beltStartY - c * 4,
          endX: lane.beltEndX,
          endY: lane.beltEndY,
          progress: 0,
          speed: 1.45 * speedMult,
          arcHeight: 10,
          kind: 'reactant',
        });
      }
    });

    // After reactants reach assembler, spawn finished product(s)
    const prodKey = this.shift.productKind === 'sandwich' ? 'sandwich' : 'tablet';
    const prodCount = this.shift.productCoeff;

    for (let p = 0; p < prodCount; p++) {
      const sprite = this.add
        .image(OUTPUT_BELT.startX, OUTPUT_BELT.startY, prodKey)
        .setScale(0.18)
        .setVisible(false);
      this.worldContainer.add(sprite);

      // Delay product appearance slightly until reactants arrive
      const startOffset = -(0.55 + p * 0.18);
      this.movingItems.push({
        sprite,
        startX: OUTPUT_BELT.startX,
        startY: OUTPUT_BELT.startY,
        endX: OUTPUT_BELT.endX,
        endY: OUTPUT_BELT.endY,
        progress: startOffset,
        speed: 1.15 * speedMult,
        arcHeight: 14,
        kind: 'product',
        onArrive: () => {
          this.producedCount += 1;
          this.totalProductsMade += 1;
          this.score += this.shift.unitPrice;
          this.shippingCounterText.setText(String(this.producedCount));
          this.audio.play('produce', 0.55);
          this.spawnFloatingText(
            OUTPUT_BELT.endX,
            OUTPUT_BELT.endY - 22,
            `+$${this.shift.unitPrice}`,
            '#86efac'
          );
          this.emitState();
        },
      });
    }

    // Subtle squash bounce on assembler
    this.tweens.add({
      targets: this.assemblerSprite,
      scaleX: 0.49,
      scaleY: 0.43,
      duration: Math.round(140 / speedMult),
      yoyo: true,
      ease: 'Sine.easeInOut',
    });

    this.batchesCompleted += 1;
    this.emitState();
  }

  private triggerLimitingHalt(): void {
    if (this.phase === 'halted' || this.phase === 'recycling' || this.phase === 'summary') {
      return;
    }
    this.phase = 'halted';
    this.warningFlashTime = 0;

    // Consume energy surge after the boosted shift completes its run
    if (this.energySurgeActive) {
      this.energySurgeActive = false;
      this.surgeBannerText.setVisible(false);
    }

    if (!this.haltBuzzerPlayed) {
      this.haltBuzzerPlayed = true;
      this.audio.play('buzzer', 0.8);
    }

    // Position giant glowing '?' over the depleted limiting reactant slot
    const limitingIdx = this.shift.reactants.findIndex((r) => r.id === this.solution.limitingId);
    const limLane = this.lanes[Math.max(0, limitingIdx)];
    this.questionContainer.setPosition(limLane.crateX, limLane.crateY - 82);
    this.questionContainer.setScale(0.1).setVisible(true);
    this.tweens.add({
      targets: this.questionContainer,
      scale: 1,
      duration: 380,
      ease: 'Back.easeOut',
    });

    // Reveal excess reactant piles for any remaining stock > 0
    this.revealExcessPiles();
    this.emitState();
  }

  private revealExcessPiles(): void {
    this.shift.reactants.forEach((spec, idx) => {
      const rem = this.remainingStock[spec.id] ?? 0;
      const lane = this.lanes[idx];
      if (rem > 0 && !this.recycledPiles.has(spec.id)) {
        lane.excessLabel.setText(`+${rem} EXCESS`);
        lane.excessContainer.setVisible(true).setScale(0.85);
        lane.excessHitZone.setInteractive({ useHandCursor: true });
        this.tweens.add({
          targets: lane.excessContainer,
          scale: 1,
          duration: 200,
          ease: 'Back.easeOut',
        });
      } else {
        lane.excessContainer.setVisible(false);
        lane.excessHitZone.disableInteractive();
      }
    });
  }

  public dismissAlarm(): void {
    if (this.phase !== 'halted') return;
    this.audio.play('click', 0.6);
    this.phase = 'recycling';
    this.questionContainer.setVisible(false);

    // If there happen to be 0 excess piles, go directly to summary
    if (this.getExcessPilesRemaining() === 0) {
      this.finishShift();
      return;
    }
    this.emitState();
  }

  public recyclePile(id: ReactantId): void {
    if (this.screen !== 'playing') return;
    if (this.phase !== 'halted' && this.phase !== 'recycling') return;

    // Clicking an excess pile directly while halted also silences the alarm
    if (this.phase === 'halted') {
      this.phase = 'recycling';
      this.questionContainer.setVisible(false);
    }

    const idx = this.shift.reactants.findIndex((r) => r.id === id);
    if (idx < 0) return;
    const rem = this.remainingStock[id] ?? 0;
    if (rem <= 0 || this.recycledPiles.has(id)) return;

    this.recycledPiles.add(id);
    this.remainingStock[id] = 0;
    this.totalExcessRecycled += rem;
    this.refreshLaneStockVisual(idx);

    const lane = this.lanes[idx];
    const spec = this.shift.reactants[idx];
    lane.excessContainer.setVisible(false);
    lane.excessHitZone.disableInteractive();

    const pileBonus = rem * 25;
    this.shiftRecycleBonus += pileBonus;
    this.score += pileBonus;
    this.audio.play('coin', 0.75);

    // Launch excess reactant sprites in an arc to the Recycling Hopper
    const launchCount = Math.min(rem, 4);
    for (let k = 0; k < launchCount; k++) {
      const sprite = this.add
        .image(lane.crateX + 86, lane.crateY + 38, spec.spriteKey)
        .setScale(0.15);
      this.worldContainer.add(sprite);
      this.movingItems.push({
        sprite,
        startX: lane.crateX + 86 + (k - 1) * 10,
        startY: lane.crateY + 38,
        endX: RECYCLE_POS.x,
        endY: RECYCLE_POS.y - 24,
        progress: -k * 0.1,
        speed: 1.9,
        arcHeight: 95,
        kind: 'recycle',
      });
    }

    this.spawnFloatingText(
      lane.crateX + 86,
      lane.crateY + 10,
      `RECYCLED! +$${pileBonus}`,
      '#6ee7b7'
    );

    // Pulse recycle hopper
    this.tweens.add({
      targets: this.recycleSprite,
      scaleX: 0.46,
      scaleY: 0.38,
      duration: 140,
      yoyo: true,
    });

    // Check if ALL excess piles are now recycled -> Trigger ENERGY SURGE!
    if (this.getExcessPilesRemaining() === 0) {
      this.triggerEnergySurge();
    } else {
      this.emitState();
    }
  }

  private triggerEnergySurge(): void {
    this.energySurgeActive = true;
    this.energySurgeEarnedThisShift = true;
    const surgeBonus = 100;
    this.shiftRecycleBonus += surgeBonus;
    this.score += surgeBonus;

    this.audio.play('kaching', 0.85);
    this.audio.play('surge', 0.75);

    this.surgeBannerText.setVisible(true).setScale(0.3);
    this.tweens.add({
      targets: this.surgeBannerText,
      scale: 1,
      duration: 360,
      ease: 'Back.easeOut',
    });

    this.spawnFloatingText(
      RECYCLE_POS.x,
      RECYCLE_POS.y - 75,
      `⚡ ENERGY SURGE! +$${surgeBonus}`,
      '#fde047'
    );

    // Cheerful supervisor hop
    this.tweens.add({
      targets: this.supervisorSprite,
      y: SUPERVISOR_POS.y - 24,
      duration: 180,
      yoyo: true,
      repeat: 1,
      ease: 'Quad.easeOut',
    });

    // Brief celebration beat, then open shift summary
    this.time.delayedCall(950, () => {
      if (this.phase === 'recycling') {
        this.finishShift();
      }
    });
    this.emitState();
  }

  private finishShift(): void {
    this.phase = 'summary';
    this.questionContainer.setVisible(false);

    const productRevenue = this.producedCount * this.shift.unitPrice;
    const predictionBonus = this.lastOutcome?.bonusProfit ?? 0;
    const totalShiftProfit = productRevenue + predictionBonus + this.shiftRecycleBonus;

    this.callbacks.onShiftSummary({
      shift: this.shift,
      solution: this.solution,
      producedCount: this.producedCount,
      productRevenue,
      predictionBonus,
      recycleBonus: this.shiftRecycleBonus,
      totalShiftProfit,
      energySurgeEarned: this.energySurgeEarnedThisShift,
      predictionOutcome: this.lastOutcome,
    });
    this.emitState();
  }

  public nextShift(): void {
    this.audio.play('click', 0.6);
    if (this.shiftIndex + 1 < SHIFTS.length) {
      this.loadShift(this.shiftIndex + 1, true);
    } else {
      this.screen = 'gameover';
      const acc = this.getAccuracyPercent();
      const rank: FinalReportData['rank'] =
        acc >= 90 ? 'S' : acc >= 75 ? 'A' : acc >= 50 ? 'B' : 'C';
      this.callbacks.onGameComplete({
        totalProfit: this.score,
        accuracyPercent: acc,
        predictionsPerfect: this.predictionsPerfect,
        predictionsTotal: this.predictionsTotal,
        totalProductsMade: this.totalProductsMade,
        totalExcessRecycled: this.totalExcessRecycled,
        rank,
      });
      this.emitState();
    }
  }

  private spawnFloatingText(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color,
        stroke: '#0f172a',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.worldContainer.add(text);
    this.floatingTexts.push({
      text,
      vy: -42,
      life: 0,
      maxLife: 1.35,
    });
  }

  private clearMovingItems(): void {
    for (const item of this.movingItems) {
      item.sprite.destroy();
    }
    this.movingItems = [];
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;

    // Gentle supervisor breathing animation
    const t = this.time.now * 0.003;
    if (this.supervisorSprite && !this.tweens.isTweening(this.supervisorSprite)) {
      this.supervisorSprite.setScale(0.52, 0.52 + Math.sin(t) * 0.012);
    }

    // Conveyor belt scrolling speed
    const speedMult = this.energySurgeActive ? 2.0 : 1.0;
    const beltRunning = this.screen === 'title' || this.phase === 'running';
    if (beltRunning) {
      this.beltOffset = (this.beltOffset + dt * 52 * speedMult) % 24;
    }
    this.drawConveyors(beltRunning);

    // Live title demo animation (keep world lively behind title screen)
    if (this.screen === 'title') {
      this.titleDemoTimer -= dt;
      if (this.titleDemoTimer <= 0) {
        this.titleDemoTimer = 1.4;
        const demoIdx = Math.floor(Math.random() * 3);
        const lane = this.lanes[demoIdx];
        const spec = this.shift.reactants[demoIdx];
        lane.armSprite.play({ key: 'arm_pick_cycle', frameRate: 14 });
        const s = this.add.image(lane.beltStartX, lane.beltStartY, spec.spriteKey).setScale(0.14);
        this.worldContainer.add(s);
        this.movingItems.push({
          sprite: s,
          startX: lane.beltStartX,
          startY: lane.beltStartY,
          endX: lane.beltEndX,
          endY: lane.beltEndY,
          progress: 0,
          speed: 1.1,
          arcHeight: 8,
          kind: 'reactant',
        });
        const prod = this.add.image(OUTPUT_BELT.startX, OUTPUT_BELT.startY, 'sandwich').setScale(0.18);
        this.worldContainer.add(prod);
        this.movingItems.push({
          sprite: prod,
          startX: OUTPUT_BELT.startX,
          startY: OUTPUT_BELT.startY,
          endX: OUTPUT_BELT.endX,
          endY: OUTPUT_BELT.endY,
          progress: 0,
          speed: 0.9,
          arcHeight: 10,
          kind: 'product',
        });
      }
    }

    // Production batch stepping
    if (this.screen === 'playing' && this.phase === 'running') {
      this.batchTimer -= dt;
      if (this.batchTimer <= 0) {
        if (this.batchesCompleted < this.solution.maxBatches) {
          this.runOneBatch();
          this.batchTimer = 1.25 / speedMult;
        } else if (this.movingItems.length === 0) {
          this.triggerLimitingHalt();
        }
      }
    }

    // Warning beacons & glowing '?' pulse during halt
    this.warningFlashTime += dt;
    if (this.phase === 'halted') {
      const pulse = 0.5 + 0.5 * Math.sin(this.warningFlashTime * 11);
      for (let i = 0; i < this.warningGlows.length; i++) {
        this.warningGlows[i].setFillStyle(0xff2222, 0.15 + pulse * 0.45);
        this.warningGlows[i].setScale(0.85 + pulse * 0.35);
        this.warningSprites[i].setTint(pulse > 0.5 ? 0xff9999 : 0xffffff);
      }
      this.questionHalo.setScale(0.9 + pulse * 0.32);
      this.questionHalo.setFillStyle(0xef4444, 0.25 + pulse * 0.35);
      this.questionContainer.y += Math.sin(this.warningFlashTime * 6) * 0.18;
    } else {
      for (let i = 0; i < this.warningGlows.length; i++) {
        this.warningGlows[i].setFillStyle(0xff2222, 0);
        this.warningSprites[i].clearTint();
      }
    }

    // Pulse excess pile rings when clickable
    if (this.phase === 'halted' || this.phase === 'recycling') {
      const pulse = 0.5 + 0.5 * Math.sin(this.warningFlashTime * 6);
      this.recycleGlow.setFillStyle(0x10b981, 0.12 + pulse * 0.22);
      for (const lane of this.lanes) {
        if (lane.excessContainer.visible) {
          lane.excessRing.setScale(0.92 + pulse * 0.16);
        }
      }
    } else {
      this.recycleGlow.setFillStyle(0x10b981, 0);
    }

    // Energy surge visual aura around robotic arms & assembler
    this.surgeGraphics.clear();
    if (this.energySurgeActive) {
      const pulse = 0.5 + 0.5 * Math.sin(this.warningFlashTime * 9);
      this.assemblerGlow.setFillStyle(0x38bdf8, 0.16 + pulse * 0.18);
      for (const lane of this.lanes) {
        lane.armAura.setFillStyle(0x38bdf8, 0.18 + pulse * 0.22);
        lane.armAura.setScale(0.9 + pulse * 0.18);
        // Draw electric surge line from recycle hopper to robotic arm
        this.surgeGraphics.lineStyle(2.5, 0x38bdf8, 0.28 + pulse * 0.32);
        this.surgeGraphics.beginPath();
        this.surgeGraphics.moveTo(RECYCLE_POS.x, RECYCLE_POS.y - 10);
        this.surgeGraphics.lineTo(
          (RECYCLE_POS.x + lane.armX) * 0.5,
          (RECYCLE_POS.y + lane.armY) * 0.5 - 24 + Math.sin(this.warningFlashTime * 16 + lane.index) * 8
        );
        this.surgeGraphics.lineTo(lane.armX, lane.armY);
        this.surgeGraphics.strokePath();
      }
    } else {
      this.assemblerGlow.setFillStyle(0x38bdf8, 0);
      for (const lane of this.lanes) {
        lane.armAura.setFillStyle(0x38bdf8, 0);
      }
    }

    // Update moving items on belts and recycling arcs
    for (let i = this.movingItems.length - 1; i >= 0; i--) {
      const item = this.movingItems[i];
      item.progress += dt * item.speed;
      if (item.progress < 0) {
        item.sprite.setVisible(false);
        continue;
      }
      item.sprite.setVisible(true);
      if (item.progress >= 1) {
        item.onArrive?.();
        item.sprite.destroy();
        this.movingItems.splice(i, 1);
        continue;
      }
      const p = item.progress;
      const x = Phaser.Math.Linear(item.startX, item.endX, p);
      const y = Phaser.Math.Linear(item.startY, item.endY, p) - Math.sin(p * Math.PI) * item.arcHeight;
      item.sprite.setPosition(x, y);
    }

    // Update floating score/feedback texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life += dt;
      ft.text.y += ft.vy * dt;
      ft.text.setAlpha(Math.max(0, 1 - ft.life / ft.maxLife));
      if (ft.life >= ft.maxLife) {
        ft.text.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private drawConveyors(running: boolean): void {
    const g = this.conveyorGraphics;
    g.clear();

    const drawBelt = (x1: number, y1: number, x2: number, y2: number, width: number) => {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy);
      if (len < 1) return;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy * (width * 0.5);
      const ny = ux * (width * 0.5);

      // Shadow base
      g.fillStyle(0x0f172a, 0.35);
      g.beginPath();
      g.moveTo(x1 + nx, y1 + ny + 10);
      g.lineTo(x2 + nx, y2 + ny + 10);
      g.lineTo(x2 - nx, y2 - ny + 10);
      g.lineTo(x1 - nx, y1 - ny + 10);
      g.closePath();
      g.fillPath();

      // Steel rail bed
      g.fillStyle(0x334155, 1);
      g.lineStyle(3, 0x0f172a, 1);
      g.beginPath();
      g.moveTo(x1 + nx * 1.18, y1 + ny * 1.18);
      g.lineTo(x2 + nx * 1.18, y2 + ny * 1.18);
      g.lineTo(x2 - nx * 1.18, y2 - ny * 1.18);
      g.lineTo(x1 - nx * 1.18, y1 - ny * 1.18);
      g.closePath();
      g.fillPath();
      g.strokePath();

      // Dark rubber belt track
      g.fillStyle(0x1e293b, 1);
      g.beginPath();
      g.moveTo(x1 + nx * 0.85, y1 + ny * 0.85);
      g.lineTo(x2 + nx * 0.85, y2 + ny * 0.85);
      g.lineTo(x2 - nx * 0.85, y2 - ny * 0.85);
      g.lineTo(x1 - nx * 0.85, y1 - ny * 0.85);
      g.closePath();
      g.fillPath();

      // Moving chevrons / slats
      const slatColor = this.energySurgeActive
        ? 0x38bdf8
        : this.phase === 'halted'
        ? 0xef4444
        : running
        ? 0xfbbf24
        : 0x64748b;
      g.lineStyle(2.5, slatColor, 0.85);
      for (let d = this.beltOffset; d < len - 6; d += 24) {
        const cx = x1 + ux * d;
        const cy = y1 + uy * d;
        const tipX = cx + ux * 6;
        const tipY = cy + uy * 6;
        g.beginPath();
        g.moveTo(cx + nx * 0.65, cy + ny * 0.65);
        g.lineTo(tipX, tipY);
        g.lineTo(cx - nx * 0.65, cy - ny * 0.65);
        g.strokePath();
      }
    };

    for (const lane of this.lanes) {
      drawBelt(lane.beltStartX, lane.beltStartY, lane.beltEndX, lane.beltEndY, 34);
    }
    drawBelt(OUTPUT_BELT.startX, OUTPUT_BELT.startY, OUTPUT_BELT.endX, OUTPUT_BELT.endY, 44);
  }

  private getExcessPilesRemaining(): number {
    let count = 0;
    for (const r of this.shift.reactants) {
      if ((this.remainingStock[r.id] ?? 0) > 0 && !this.recycledPiles.has(r.id)) {
        count += 1;
      }
    }
    return count;
  }

  private getAccuracyPercent(): number {
    if (this.predictionsTotal === 0) return 100;
    return Math.round((this.predictionsPerfect / this.predictionsTotal) * 100);
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      phase: this.phase,
      shiftIndex: this.shiftIndex,
      shiftNumber: this.shift.shiftNumber,
      totalShifts: SHIFTS.length,
      score: this.score,
      lives: this.lives,
      producedCount: this.producedCount,
      theoreticalYield: this.solution.theoreticalYield,
      limitingId: this.solution.limitingId,
      remainingStock: { ...this.remainingStock },
      recycledPiles: Array.from(this.recycledPiles),
      excessPilesRemaining: this.getExcessPilesRemaining(),
      energySurgeActive: this.energySurgeActive,
      predictionsTotal: this.predictionsTotal,
      predictionsPerfect: this.predictionsPerfect,
      accuracyPercent: this.getAccuracyPercent(),
      player: { x: SUPERVISOR_POS.x, y: SUPERVISOR_POS.y },
    };
  }

  private emitState(): void {
    this.callbacks?.onStateChange(
      this.getSnapshot(),
      this.shift,
      this.solution,
      this.lastOutcome
    );
  }
}
