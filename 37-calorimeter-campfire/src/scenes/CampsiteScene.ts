import Phaser from 'phaser';
import { SoundManager } from '../audio';
import {
  AMBIENT_TEMP_C,
  CHALLENGES,
  MATERIALS,
  computeEquilibriumTemp,
  computeHeatTint,
  computeWaterHeatJ,
  deduceSpecificHeat,
} from '../physics/calorimetry';
import { SavedProgress, saveProgress } from '../platform';
import {
  ChallengeConfig,
  CurvePoint,
  LiveTelemetry,
  MaterialId,
  SampleLocation,
} from '../types';

interface ScatteredSample {
  sprite: Phaser.GameObjects.Image;
  baseXRatio: number;
  baseYRatio: number;
  recalling: boolean;
}

interface FloatingParticle {
  gfx: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  grow: number;
}

export interface SceneCallbacks {
  onTelemetry: (t: LiveTelemetry) => void;
  onChallengeFinished: (opts: {
    passed: boolean;
    stars: number;
    title: string;
    breakdownLines: string[];
    isLastLevel: boolean;
  }) => void;
}

export class CampsiteScene extends Phaser.Scene {
  private soundMgr!: SoundManager;
  private callbacks!: SceneCallbacks;
  private progress: SavedProgress = { starsByChallenge: {}, bestScore: 0 };

  // Layout anchors (computed dynamically on resize)
  private worldW = 1280;
  private worldH = 720;
  private benchTopY = 500;
  private fireGratePos = { x: 250, y: 490 };
  private benchPadPos = { x: 520, y: 470 };
  private calPos = { x: 640, y: 455 };
  private calDropZone = new Phaser.Geom.Rectangle(0, 0, 120, 160);
  private fireDropZone = new Phaser.Geom.Rectangle(0, 0, 180, 150);
  private trayDropZone = new Phaser.Geom.Rectangle(0, 0, 130, 100);
  private tongsHomePos = { x: 750, y: 475 };
  private trayPos = { x: 840, y: 475 };
  private squirtPos = { x: 430, y: 460 };
  private bellowsPos = { x: 115, y: 545 };

  // Display objects
  private bg!: Phaser.GameObjects.Image;
  private fireGlow!: Phaser.GameObjects.Arc;
  private metallurgist!: Phaser.GameObjects.Image;
  private campfireHearth!: Phaser.GameObjects.Image;
  private bellows!: Phaser.GameObjects.Image;
  private workbench!: Phaser.GameObjects.Image;
  private calorimeter!: Phaser.GameObjects.Image;
  private sampleSprite!: Phaser.GameObjects.Image;
  private sampleGlow!: Phaser.GameObjects.Arc;
  private sampleLabel!: Phaser.GameObjects.Text;
  private sortingTray!: Phaser.GameObjects.Image;
  private labTongs!: Phaser.GameObjects.Image;
  private squirtBottle!: Phaser.GameObjects.Image;
  private raccoon!: Phaser.GameObjects.Image;
  private raccoonBubble!: Phaser.GameObjects.Text;

  // Diegetic meters & labels drawn in canvas
  private meterGfx!: Phaser.GameObjects.Graphics;
  private thermoText!: Phaser.GameObjects.Text;
  private fireHeatText!: Phaser.GameObjects.Text;
  private bellowsPrompt!: Phaser.GameObjects.Text;
  private trayPrompt!: Phaser.GameObjects.Text;

  // Particles & scattered ores
  private particles: FloatingParticle[] = [];
  private scatteredSamples: ScatteredSample[] = [];

  // Core simulation state
  private screen: 'title' | 'playing' | 'result' | 'gameover' = 'title';
  private challengeIndex = 0;
  private challenge: ChallengeConfig = CHALLENGES[0];
  private sampleLocation: SampleLocation = 'bench';
  private blockTempC = AMBIENT_TEMP_C;
  private blockDropTempC: number | null = null;
  private waterTempC = AMBIENT_TEMP_C;
  private waterInitialC = AMBIENT_TEMP_C;
  private targetEqTempC: number | null = null;
  private equilibrating = false;
  private equilibrated = false;
  private eqElapsed = 0;
  private fireHeat = 32; // 0..100
  private pressure = 0; // 0..100
  private curve: CurvePoint[] = [];
  private curveSampleAccum = 0;

  // Campsite event state
  private raccoonActive = false;
  private raccoonFleeing = false;
  private raccoonTimer = 17;
  private raccoonXRatio = 0.86;
  private raccoonBobT = 0;
  private mistakes = 0;
  private score = 0;
  private idleAnimT = 0;
  private emberAccum = 0;
  private steamAccum = 0;
  private telemetryAccum = 0;
  private isPaused = false;
  private draggingTongs = false;
  private bathEvaluated = false;

  // Resize listener ref for clean teardown
  private boundResizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'CampsiteScene' });
  }

  public configure(
    soundMgr: SoundManager,
    callbacks: SceneCallbacks,
    progress: SavedProgress
  ): void {
    this.soundMgr = soundMgr;
    this.callbacks = callbacks;
    this.progress = progress;
    this.score = progress.bestScore || 0;
  }

  public preload(): void {
    this.load.image('campsite_bg', 'assets/backgrounds/campsite_bg.png');
    this.load.image('metallurgist', 'assets/sprites/metallurgist.png');
    this.load.image('campfire_hearth', 'assets/sprites/campfire_hearth.png');
    this.load.image('bellows', 'assets/sprites/bellows.png');
    this.load.image('workbench', 'assets/sprites/workbench.png');
    this.load.image('calorimeter', 'assets/sprites/calorimeter.png');
    this.load.image('ingot_raw', 'assets/sprites/ingot_raw.png');
    this.load.image('water_flask', 'assets/sprites/water_flask.png');
    this.load.image('squirt_bottle', 'assets/sprites/squirt_bottle.png');
    this.load.image('sorting_tray', 'assets/sprites/sorting_tray.png');
    this.load.image('lab_tongs', 'assets/sprites/lab_tongs.png');
    this.load.image('raccoon', 'assets/sprites/raccoon.png');
  }

  public create(): void {
    // Reset per-run flags cleanly on scene create/restart
    this.particles = [];
    this.scatteredSamples = [];
    this.isPaused = false;
    this.draggingTongs = false;

    // 1. Background
    this.bg = this.add.image(0, 0, 'campsite_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Warm campfire ground glow
    this.fireGlow = this.add
      .circle(0, 0, 120, 0xff7b29, 0.28)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(2);

    // 3. Metallurgist standing warmly behind the workbench
    this.metallurgist = this.add.image(0, 0, 'metallurgist').setOrigin(0.5, 1).setDepth(4);

    // 4. Campfire Hearth & Bellows
    this.campfireHearth = this.add.image(0, 0, 'campfire_hearth').setOrigin(0.5, 0.82).setDepth(6);
    this.bellows = this.add
      .image(0, 0, 'bellows')
      .setOrigin(0.5, 0.5)
      .setDepth(10)
      .setInteractive({ useHandCursor: true });

    // 5. Workbench foreground
    this.workbench = this.add.image(0, 0, 'workbench').setOrigin(0.5, 0.22).setDepth(8);

    // 6. Calorimeter
    this.calorimeter = this.add
      .image(0, 0, 'calorimeter')
      .setOrigin(0.5, 0.88)
      .setDepth(12)
      .setInteractive({ useHandCursor: true });

    // 7. Squirt Bottle (flipped to point right across the workbench toward raccoons)
    this.squirtBottle = this.add
      .image(0, 0, 'squirt_bottle')
      .setOrigin(0.5, 0.88)
      .setFlipX(true)
      .setDepth(13)
      .setInteractive({ useHandCursor: true });

    // 8. Sorting Tray & Lab Tongs
    this.sortingTray = this.add
      .image(0, 0, 'sorting_tray')
      .setOrigin(0.5, 0.82)
      .setDepth(11)
      .setInteractive({ useHandCursor: true });

    this.labTongs = this.add
      .image(0, 0, 'lab_tongs')
      .setOrigin(0.5, 0.5)
      .setDepth(14)
      .setInteractive({ useHandCursor: true, draggable: true });

    // 9. Active Sample (Ingot or Water Flask) + Glow + Temp Tag
    this.sampleGlow = this.add
      .circle(0, 0, 44, 0xff6e1a, 0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(14);

    this.sampleSprite = this.add
      .image(0, 0, 'ingot_raw')
      .setOrigin(0.5, 0.65)
      .setDepth(15)
      .setInteractive({ useHandCursor: true, draggable: true });

    this.sampleLabel = this.add
      .text(0, 0, '20.0°C', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#fff6e3',
        backgroundColor: 'rgba(42, 24, 14, 0.86)',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(22);

    // 10. Curious Raccoon
    this.raccoon = this.add
      .image(0, 0, 'raccoon')
      .setOrigin(0.5, 0.88)
      .setDepth(16)
      .setVisible(false)
      .setInteractive({ useHandCursor: true });

    this.raccoonBubble = this.add
      .text(0, 0, '!', {
        fontFamily: 'Spectral, serif',
        fontSize: '22px',
        color: '#ffe074',
        stroke: '#3a1a08',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(23)
      .setVisible(false);

    // 11. Diegetic Thermometer Bar & Fire Heat Graphics
    this.meterGfx = this.add.graphics().setDepth(18);
    this.thermoText = this.add
      .text(0, 0, '20.0°C', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#d9f7ff',
        backgroundColor: 'rgba(22, 34, 42, 0.86)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 1)
      .setDepth(21);

    this.fireHeatText = this.add
      .text(0, 0, 'Coals 32%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#ffd49c',
        backgroundColor: 'rgba(45, 22, 12, 0.84)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(21);

    this.bellowsPrompt = this.add
      .text(0, 0, 'Pump Bellows', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#ffe5b4',
        backgroundColor: 'rgba(45, 26, 15, 0.82)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(21);

    this.trayPrompt = this.add
      .text(0, 0, 'Sorting Tray', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#ffe5b4',
        backgroundColor: 'rgba(45, 26, 15, 0.82)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(21);

    this.setupInteractions();

    // Initial layout + resize subscription with clean shutdown cleanup
    this.layoutScene(this.scale.width, this.scale.height);
    this.boundResizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResizeHandler);
    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
      }
    });

    this.loadChallenge(0, false);
    this.emitTelemetry();
  }

  private setupInteractions(): void {
    // Unlock audio on any pointer down
    this.input.on('pointerdown', () => {
      this.soundMgr?.unlock();
    });

    // Bellows click/tap
    this.bellows.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.pumpBellows();
    });

    // Keyboard shortcut B or Space to pump bellows
    this.input.keyboard?.on('keydown-B', () => {
      if (this.screen === 'playing') this.pumpBellows();
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'playing') this.pumpBellows();
    });

    // Squirt bottle click OR clicking raccoon directly sprays water
    this.squirtBottle.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.spraySquirtBottle();
    });
    this.raccoon.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.spraySquirtBottle();
    });

    // Sorting tray click also recalls if player taps tray while samples scattered
    this.sortingTray.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      if (this.scatteredSamples.length > 0) {
        this.recallSamples();
      }
    });

    // Dragging sample ingot/flask & lab tongs
    this.input.on(
      'dragstart',
      (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
        if (this.screen !== 'playing') return;
        this.soundMgr?.unlock();
        if (obj === this.sampleSprite && !this.equilibrating) {
          this.sampleLocation = 'dragging';
          this.sampleSprite.setDepth(24);
          this.soundMgr?.playSfx('chime', 0.45);
        } else if (obj === this.labTongs) {
          this.draggingTongs = true;
          this.labTongs.setDepth(24);
          this.soundMgr?.playSfx('chime', 0.4);
        }
      }
    );

    this.input.on(
      'drag',
      (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject, dragX: number, dragY: number) => {
        if (this.screen !== 'playing') return;
        if (obj === this.sampleSprite && this.sampleLocation === 'dragging') {
          this.sampleSprite.setPosition(dragX, dragY);
        } else if (obj === this.labTongs && this.draggingTongs) {
          this.labTongs.setPosition(dragX, dragY);
        }
      }
    );

    this.input.on(
      'dragend',
      (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
        if (this.screen !== 'playing') return;
        if (obj === this.sampleSprite && this.sampleLocation === 'dragging') {
          this.sampleSprite.setDepth(15);
          const x = this.sampleSprite.x;
          const y = this.sampleSprite.y;

          if (Phaser.Geom.Rectangle.Contains(this.calDropZone, x, y)) {
            this.dropSampleInCalorimeter();
          } else if (Phaser.Geom.Rectangle.Contains(this.fireDropZone, x, y)) {
            this.moveSampleToFire();
          } else {
            this.sampleLocation = 'bench';
            this.snapSampleToCurrentAnchor();
            this.soundMgr?.playSfx('chime', 0.35);
          }
          this.emitTelemetry();
        } else if (obj === this.labTongs && this.draggingTongs) {
          this.draggingTongs = false;
          this.labTongs.setDepth(14);
          const x = this.labTongs.x;
          const y = this.labTongs.y;
          if (Phaser.Geom.Rectangle.Contains(this.trayDropZone, x, y)) {
            this.recallSamples();
          }
          this.tweens.add({
            targets: this.labTongs,
            x: this.tongsHomePos.x,
            y: this.tongsHomePos.y,
            duration: 220,
            ease: 'Back.easeOut',
          });
        }
      }
    );
  }

  public layoutScene(w: number, h: number): void {
    this.worldW = Math.max(320, w);
    this.worldH = Math.max(240, h);

    // Leave right-side breathing room on wide screens for the Lab Notebook panel
    const notebookReserve = w >= 920 ? 318 : w >= 720 ? 270 : 0;
    const playW = Math.max(460, w - notebookReserve);
    const scaleU = Math.min(playW / 940, h / 700);

    // Background cover fit
    const bgTex = this.textures.get('campsite_bg').getSourceImage();
    const bgScale = Math.max(w / bgTex.width, h / bgTex.height);
    this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Ground / workbench baseline
    const groundY = h * 0.84;
    this.benchTopY = groundY - 118 * scaleU;

    // Campfire Hearth (left clearing)
    const hearthX = playW * 0.22;
    const hearthY = groundY + 8 * scaleU;
    this.campfireHearth.setPosition(hearthX, hearthY).setScale(0.52 * scaleU);
    this.fireGlow.setPosition(hearthX, hearthY - 46 * scaleU).setRadius(110 * scaleU);
    this.fireGratePos = { x: hearthX, y: hearthY - 82 * scaleU };
    this.fireDropZone.setTo(
      hearthX - 110 * scaleU,
      hearthY - 175 * scaleU,
      220 * scaleU,
      180 * scaleU
    );

    // Bellows (far left pointing at campfire)
    this.bellowsPos = { x: Math.max(58 * scaleU, playW * 0.085), y: hearthY - 18 * scaleU };
    this.bellows.setPosition(this.bellowsPos.x, this.bellowsPos.y).setScale(0.28 * scaleU);
    this.bellowsPrompt.setPosition(this.bellowsPos.x, this.bellowsPos.y + 42 * scaleU);
    this.fireHeatText.setPosition(hearthX, hearthY + 26 * scaleU);

    // Wooden Workbench (center-right of playable area)
    const benchX = playW * 0.65;
    this.workbench.setPosition(benchX, this.benchTopY).setScale(0.95 * scaleU, 0.78 * scaleU);

    // Metallurgist standing behind left-center of workbench
    this.metallurgist
      .setPosition(benchX - 145 * scaleU, this.benchTopY + 55 * scaleU)
      .setScale(0.52 * scaleU);

    // Props on top of workbench
    const propY = this.benchTopY + 12 * scaleU;
    this.squirtPos = { x: benchX - 190 * scaleU, y: propY + 4 * scaleU };
    this.squirtBottle.setPosition(this.squirtPos.x, this.squirtPos.y).setScale(0.32 * scaleU);

    this.benchPadPos = { x: benchX - 96 * scaleU, y: propY + 4 * scaleU };

    this.calPos = { x: benchX + 18 * scaleU, y: propY + 8 * scaleU };
    this.calorimeter.setPosition(this.calPos.x, this.calPos.y).setScale(0.38 * scaleU);
    this.calDropZone.setTo(
      this.calPos.x - 75 * scaleU,
      this.calPos.y - 175 * scaleU,
      150 * scaleU,
      185 * scaleU
    );

    this.tongsHomePos = { x: benchX + 128 * scaleU, y: propY - 16 * scaleU };
    if (!this.draggingTongs) {
      this.labTongs.setPosition(this.tongsHomePos.x, this.tongsHomePos.y).setScale(0.34 * scaleU);
    }

    this.trayPos = { x: benchX + 195 * scaleU, y: propY + 10 * scaleU };
    this.sortingTray.setPosition(this.trayPos.x, this.trayPos.y).setScale(0.24 * scaleU);
    this.trayDropZone.setTo(
      this.trayPos.x - 70 * scaleU,
      this.trayPos.y - 60 * scaleU,
      140 * scaleU,
      100 * scaleU
    );
    this.trayPrompt.setPosition(this.trayPos.x, this.trayPos.y + 24 * scaleU);

    // Sample sprite scaling
    const sampleScale = this.challenge.materialId === 'water' ? 0.27 * scaleU : 0.28 * scaleU;
    this.sampleSprite.setScale(sampleScale);
    this.sampleGlow.setRadius(44 * scaleU);
    this.snapSampleToCurrentAnchor();

    // Raccoon scaling & placement
    this.raccoon.setScale(0.34 * scaleU);
    if (this.raccoonActive) {
      this.raccoon.setPosition(playW * this.raccoonXRatio, propY + 8 * scaleU);
    }

    // Reposition scattered ore samples
    for (const s of this.scatteredSamples) {
      if (!s.recalling) {
        s.sprite.setPosition(playW * s.baseXRatio, h * s.baseYRatio).setScale(0.15 * scaleU);
      }
    }

    this.drawDiegeticMeters();
  }

  public startGame(): void {
    this.soundMgr?.unlock();
    this.soundMgr?.playSfx('chime', 0.65);
    this.screen = 'playing';
    this.loadChallenge(this.challengeIndex, true);
  }

  public loadChallenge(index: number, playChime = true): void {
    this.challengeIndex = ((index % CHALLENGES.length) + CHALLENGES.length) % CHALLENGES.length;
    this.challenge = CHALLENGES[this.challengeIndex];

    this.sampleLocation = 'bench';
    this.blockTempC = AMBIENT_TEMP_C;
    this.blockDropTempC = null;
    this.waterInitialC = this.challenge.waterInitialC;
    this.waterTempC = this.challenge.waterInitialC;
    this.targetEqTempC = null;
    this.equilibrating = false;
    this.equilibrated = false;
    this.eqElapsed = 0;
    this.fireHeat = 35;
    this.pressure = 0;
    this.curve = [];
    this.curveSampleAccum = 0;
    this.mistakes = 0;
    this.bathEvaluated = false;

    // Clear raccoon & scattered samples
    this.raccoonActive = false;
    this.raccoonFleeing = false;
    this.raccoon.setVisible(false);
    this.raccoonBubble.setVisible(false);
    this.raccoonTimer = 15 + (this.challengeIndex % 3) * 3;
    this.clearScatteredSamples();

    const mat = MATERIALS[this.challenge.materialId];
    this.sampleSprite.setTexture(mat.spriteKey);
    this.sampleSprite.setAlpha(1);
    this.updateSampleVisuals();
    this.layoutScene(this.worldW, this.worldH);

    if (playChime) {
      this.soundMgr?.playSfx('chime', 0.55);
    }
    this.emitTelemetry();
  }

  public resetWaterAndSample(): void {
    if (this.screen !== 'playing') return;
    this.soundMgr?.playSfx('chime', 0.5);
    this.sampleLocation = 'bench';
    this.blockTempC = AMBIENT_TEMP_C;
    this.blockDropTempC = null;
    this.waterTempC = this.challenge.waterInitialC;
    this.targetEqTempC = null;
    this.equilibrating = false;
    this.equilibrated = false;
    this.eqElapsed = 0;
    this.pressure = 0;
    this.curve = [];
    this.bathEvaluated = false;
    this.sampleSprite.setAlpha(1);
    this.snapSampleToCurrentAnchor();
    this.updateSampleVisuals();
    this.emitTelemetry();
  }

  public pumpBellows(): void {
    this.soundMgr?.unlock();
    this.fireHeat = Math.min(100, this.fireHeat + 26);
    this.soundMgr?.playSfx('bellows', 0.78);

    // Tactile squash-and-stretch pump tween
    this.tweens.killTweensOf(this.bellows);
    const baseSX = this.bellows.scaleX;
    const baseSY = this.bellows.scaleY;
    this.tweens.add({
      targets: this.bellows,
      scaleY: baseSY * 0.72,
      scaleX: baseSX * 1.12,
      duration: 95,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    // Puff of air & ember burst
    for (let i = 0; i < 8; i++) {
      this.spawnParticle(
        this.bellowsPos.x + 42,
        this.bellowsPos.y + Phaser.Math.Between(-8, 8),
        Phaser.Math.Between(140, 240),
        Phaser.Math.Between(-35, 20),
        0xfff0d4,
        Phaser.Math.Between(4, 7),
        0.35,
        0.5
      );
    }
    for (let i = 0; i < 7; i++) {
      this.spawnParticle(
        this.fireGratePos.x + Phaser.Math.Between(-35, 35),
        this.fireGratePos.y + 35,
        Phaser.Math.Between(-35, 35),
        Phaser.Math.Between(-130, -65),
        i % 2 === 0 ? 0xffa630 : 0xff5a1f,
        Phaser.Math.Between(3, 6),
        0.75,
        -0.3
      );
    }
    this.emitTelemetry();
  }

  public moveSampleToFire(): void {
    if (this.equilibrating) return;
    this.sampleLocation = 'fire';
    this.snapSampleToCurrentAnchor();
    this.soundMgr?.playSfx('chime', 0.5);
    this.emitTelemetry();
  }

  public dropSampleInCalorimeter(): void {
    if (this.equilibrating) return;
    const mat = MATERIALS[this.challenge.materialId];
    this.sampleLocation = 'calorimeter';
    this.blockDropTempC = this.blockTempC;
    this.waterInitialC = this.waterTempC;
    this.targetEqTempC = computeEquilibriumTemp(
      this.challenge.blockMassG,
      mat.specificHeat,
      this.blockTempC,
      this.challenge.waterMassG,
      this.waterInitialC
    );
    this.equilibrating = true;
    this.equilibrated = false;
    this.eqElapsed = 0;
    this.curve = [{ t: 0, blockC: this.blockTempC, waterC: this.waterTempC }];
    this.curveSampleAccum = 0;
    this.bathEvaluated = false;

    this.snapSampleToCurrentAnchor();
    this.soundMgr?.playSfx('sizzle', this.blockTempC > 45 ? 0.85 : 0.45);

    // Burst of rising steam curls scaled by ΔT
    const dT = Math.max(0, this.blockTempC - this.waterTempC);
    const burstCount = Math.min(18, Math.max(4, Math.floor(dT / 12)));
    for (let i = 0; i < burstCount; i++) {
      this.spawnParticle(
        this.calPos.x + Phaser.Math.Between(-24, 24),
        this.calPos.y - 68,
        Phaser.Math.Between(-22, 22),
        Phaser.Math.Between(-85, -40),
        0xeaf7ff,
        Phaser.Math.Between(7, 13),
        1.1,
        1.4
      );
    }

    // Cheerful reaction bounce on metallurgist
    this.tweens.add({
      targets: this.metallurgist,
      y: this.metallurgist.y - 8,
      duration: 130,
      yoyo: true,
      ease: 'Sine.easeOut',
    });

    this.emitTelemetry();
  }

  public triggerPressurePop(): void {
    this.soundMgr?.playSfx('pop', 0.9);
    this.pressure = 0;
    this.mistakes += 1;

    // Cool ingot slightly and bounce it back to workbench
    this.blockTempC = Math.min(this.blockTempC, 210);
    this.sampleLocation = 'bench';
    this.snapSampleToCurrentAnchor();

    // Camera micro-shake + ember burst
    this.cameras.main.shake(220, 0.008);
    for (let i = 0; i < 16; i++) {
      this.spawnParticle(
        this.fireGratePos.x,
        this.fireGratePos.y,
        Phaser.Math.Between(-180, 180),
        Phaser.Math.Between(-200, -40),
        i % 2 === 0 ? 0xff7722 : 0xffe29c,
        Phaser.Math.Between(4, 9),
        0.8,
        -0.4
      );
    }

    // Scatter 3 loose ore samples across the campsite
    this.spawnScatteredOres(3);
    this.emitTelemetry();
  }

  private spawnScatteredOres(count: number): void {
    const spots = [
      { xr: 0.14, yr: 0.72 },
      { xr: 0.34, yr: 0.87 },
      { xr: 0.56, yr: 0.90 },
      { xr: 0.74, yr: 0.88 },
    ];
    const notebookReserve = this.worldW >= 920 ? 318 : this.worldW >= 720 ? 270 : 0;
    const playW = Math.max(460, this.worldW - notebookReserve);
    const scaleU = Math.min(playW / 940, this.worldH / 700);

    for (let i = 0; i < count; i++) {
      if (this.scatteredSamples.length >= 4) break;
      const spot = spots[this.scatteredSamples.length % spots.length];
      const sprite = this.add
        .image(this.fireGratePos.x, this.fireGratePos.y, 'ingot_raw')
        .setScale(0.15 * scaleU)
        .setTint(0xc89a74)
        .setDepth(17)
        .setAngle(Phaser.Math.Between(-25, 25));

      const targetX = playW * spot.xr;
      const targetY = this.worldH * spot.yr;
      this.tweens.add({
        targets: sprite,
        x: targetX,
        y: targetY,
        angle: Phaser.Math.Between(-40, 40),
        duration: 420 + i * 70,
        ease: 'Bounce.easeOut',
      });

      this.scatteredSamples.push({
        sprite,
        baseXRatio: spot.xr,
        baseYRatio: spot.yr,
        recalling: false,
      });
    }
  }

  public recallSamples(): void {
    if (this.scatteredSamples.length === 0) {
      this.soundMgr?.playSfx('chime', 0.45);
      return;
    }
    this.soundMgr?.playSfx('recall', 0.82);

    const toRecall = [...this.scatteredSamples];
    this.scatteredSamples = [];

    for (let i = 0; i < toRecall.length; i++) {
      const item = toRecall[i];
      item.recalling = true;
      this.tweens.add({
        targets: item.sprite,
        x: this.trayPos.x + Phaser.Math.Between(-16, 16),
        y: this.trayPos.y - 8,
        scale: item.sprite.scale * 0.45,
        alpha: 0,
        duration: 360 + i * 60,
        ease: 'Back.easeIn',
        onComplete: () => {
          item.sprite.destroy();
        },
      });
    }

    // Golden sparkle over sorting tray
    for (let i = 0; i < 10; i++) {
      this.spawnParticle(
        this.trayPos.x + Phaser.Math.Between(-24, 24),
        this.trayPos.y - 10,
        Phaser.Math.Between(-45, 45),
        Phaser.Math.Between(-95, -30),
        0xffdc73,
        Phaser.Math.Between(3, 6),
        0.65,
        -0.2
      );
    }

    this.emitTelemetry();
  }

  private clearScatteredSamples(): void {
    for (const s of this.scatteredSamples) {
      s.sprite.destroy();
    }
    this.scatteredSamples = [];
  }

  public spawnRaccoon(): void {
    if (this.raccoonActive) return;
    this.raccoonActive = true;
    this.raccoonFleeing = false;
    this.raccoonXRatio = 0.92;
    this.raccoonBobT = 0;

    const notebookReserve = this.worldW >= 920 ? 318 : this.worldW >= 720 ? 270 : 0;
    const playW = Math.max(460, this.worldW - notebookReserve);
    const scaleU = Math.min(playW / 940, this.worldH / 700);

    this.raccoon
      .setFlipX(false)
      .setPosition(playW * this.raccoonXRatio, this.benchTopY + 20 * scaleU)
      .setVisible(true);
    this.raccoonBubble.setVisible(false);
    this.soundMgr?.playSfx('raccoon', 0.72);
    this.emitTelemetry();
  }

  public spraySquirtBottle(): void {
    this.soundMgr?.unlock();
    this.soundMgr?.playSfx('squirt', 0.8);

    // Bottle recoil tween
    this.tweens.killTweensOf(this.squirtBottle);
    this.tweens.add({
      targets: this.squirtBottle,
      angle: 12,
      duration: 85,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    // Water droplets arc toward raccoon (or right across table)
    const targetX = this.raccoonActive ? this.raccoon.x : this.squirtPos.x + 190;
    const targetY = this.raccoonActive ? this.raccoon.y - 26 : this.squirtPos.y - 30;
    const dx = targetX - this.squirtPos.x;
    const dy = targetY - (this.squirtPos.y - 35);

    for (let i = 0; i < 11; i++) {
      const f = 0.75 + Math.random() * 0.5;
      this.spawnParticle(
        this.squirtPos.x + 12,
        this.squirtPos.y - 38,
        dx * 1.9 * f + Phaser.Math.Between(-25, 25),
        dy * 1.9 * f + Phaser.Math.Between(-45, 10),
        0x7be8ff,
        Phaser.Math.Between(3, 6),
        0.42,
        0.2
      );
    }

    if (this.raccoonActive && !this.raccoonFleeing) {
      this.raccoonFleeing = true;
      this.raccoon.setFlipX(true);
      this.raccoonBubble
        .setText('!')
        .setPosition(this.raccoon.x, this.raccoon.y - 54)
        .setVisible(true);
      this.soundMgr?.playSfx('raccoon', 0.6);
      this.score += 50;
      this.emitTelemetry();
    }
  }

  public submitIdentification(guess: MaterialId): void {
    if (this.screen !== 'playing' || this.challenge.mode !== 'identify') return;
    const trueMat = MATERIALS[this.challenge.materialId];
    const guessMat = MATERIALS[guess];

    if (guess === this.challenge.materialId) {
      const stars = Math.max(1, 3 - this.mistakes - (this.scatteredSamples.length > 0 ? 1 : 0));
      this.completeChallenge(stars, [
        `Identified: ${trueMat.name} (${trueMat.symbol})`,
        `True Specific Heat: ${trueMat.specificHeat.toFixed(3)} J/g°C`,
        `Measured T_eq: ${this.waterTempC.toFixed(1)}°C`,
        `Efficiency Bonus: ${stars === 3 ? 'Flawless Lab Work!' : 'Solid Deduction'}`,
      ]);
    } else {
      this.mistakes += 1;
      this.soundMgr?.playSfx('error', 0.75);
      this.cameras.main.shake(150, 0.005);
      this.emitTelemetry();
      // Give clear immediate feedback in hint toast via telemetry
      this.callbacks.onTelemetry({
        ...this.buildTelemetry(),
        hintText: `Not ${guessMat.name} (${guessMat.specificHeat} J/g°C) — compare your deduced c in the Lab Notebook!`,
        hintAlert: true,
      });
    }
  }

  private evaluateThermalBath(): void {
    if (this.bathEvaluated || this.challenge.mode !== 'thermal_bath') return;
    this.bathEvaluated = true;

    const target = this.challenge.targetTempC ?? 35.0;
    const tol = this.challenge.toleranceC ?? 2.0;
    const perfTol = this.challenge.perfectToleranceC ?? 0.8;
    const diff = Math.abs(this.waterTempC - target);

    if (diff <= tol) {
      let stars = diff <= perfTol ? 3 : 2;
      if (this.mistakes > 0 || this.scatteredSamples.length > 0) {
        stars = Math.max(1, stars - 1);
      }
      this.completeChallenge(stars, [
        `Target Bath: ${target.toFixed(1)}°C (±${tol.toFixed(1)}°C)`,
        `Your Bath T_eq: ${this.waterTempC.toFixed(1)}°C (Δ = ${diff.toFixed(2)}°C)`,
        `Heat Transferred: ${Math.round(
          computeWaterHeatJ(this.challenge.waterMassG, this.waterInitialC, this.waterTempC)
        )} J`,
        `Precision: ${diff <= perfTol ? 'Master Metallurgist!' : 'Within Tolerance'}`,
      ]);
    } else {
      this.mistakes += 1;
      this.soundMgr?.playSfx('error', 0.72);
      this.callbacks.onTelemetry({
        ...this.buildTelemetry(),
        hintText: `Bath reached ${this.waterTempC.toFixed(1)}°C (Goal: ${target.toFixed(1)}°C ±${tol.toFixed(1)}°C). Click Reset Water to try again!`,
        hintAlert: true,
      });
    }
  }

  private completeChallenge(stars: number, breakdownLines: string[]): void {
    this.screen = 'result';
    this.soundMgr?.playSfx('success', 0.85);

    const prev = this.progress.starsByChallenge[this.challenge.id] ?? 0;
    this.progress.starsByChallenge[this.challenge.id] = Math.max(prev, stars);
    this.score += stars * 150 + 100;
    this.progress.bestScore = Math.max(this.progress.bestScore, this.score);
    void saveProgress(this.progress);

    this.emitTelemetry();
    this.callbacks.onChallengeFinished({
      passed: true,
      stars,
      title: `${this.challenge.title} — Complete!`,
      breakdownLines,
      isLastLevel: this.challengeIndex === CHALLENGES.length - 1,
    });
  }

  public pauseSim(): void {
    this.isPaused = true;
  }

  public resumeSim(): void {
    this.isPaused = false;
  }

  public update(_time: number, deltaMs: number): void {
    if (this.isPaused) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.idleAnimT += dt;

    // 1. Ambient campfire glow pulse & rising embers
    const heatNorm = this.fireHeat / 100;
    const flicker = 0.92 + 0.08 * Math.sin(this.idleAnimT * 11.5) + 0.04 * Math.cos(this.idleAnimT * 23);
    this.fireGlow.setAlpha((0.18 + 0.34 * heatNorm) * flicker);
    this.fireGlow.setScale(0.88 + 0.25 * heatNorm * flicker);

    // Subtle metallurgist breathing
    const baseMetScale = this.metallurgist.scaleX;
    this.metallurgist.setScale(baseMetScale, baseMetScale * (1 + 0.008 * Math.sin(this.idleAnimT * 2.4)));

    this.emberAccum += dt * (2.5 + 8 * heatNorm);
    while (this.emberAccum >= 1) {
      this.emberAccum -= 1;
      this.spawnParticle(
        this.fireGratePos.x + Phaser.Math.Between(-36, 36),
        this.fireGratePos.y + 38,
        Phaser.Math.Between(-16, 16),
        Phaser.Math.Between(-75, -35),
        Math.random() > 0.4 ? 0xff9e38 : 0xff5a1f,
        Phaser.Math.Between(2, 4),
        0.95,
        -0.25
      );
    }

    // 2. Active gameplay physics
    if (this.screen === 'playing') {
      // Campfire heat decays gently toward warm baseline (28%)
      if (this.fireHeat > 28) {
        this.fireHeat = Math.max(28, this.fireHeat - 7.5 * dt);
      }

      // Heating on campfire grate
      if (this.sampleLocation === 'fire') {
        const mat = MATERIALS[this.challenge.materialId];
        // Lower specific heat warms up slightly faster, scaled by fireHeat!
        const cFactor = Math.min(1.6, Math.max(0.55, 0.9 / mat.specificHeat));
        const rate = (12 + 44 * heatNorm) * cFactor;
        this.blockTempC = Math.min(315, this.blockTempC + rate * dt);

        // Pressure builds above 255°C
        if (this.blockTempC > 255) {
          this.pressure = Math.min(100, this.pressure + (this.blockTempC - 250) * 0.65 * dt);
          if (this.pressure >= 100 || this.blockTempC >= 308) {
            this.triggerPressurePop();
          }
        } else {
          this.pressure = Math.max(0, this.pressure - 25 * dt);
        }
      } else if (this.sampleLocation === 'bench') {
        // Gentle air cooling on workbench
        if (this.blockTempC > AMBIENT_TEMP_C) {
          this.blockTempC = Math.max(
            AMBIENT_TEMP_C,
            this.blockTempC - (this.blockTempC - AMBIENT_TEMP_C) * 0.045 * dt
          );
        }
        this.pressure = Math.max(0, this.pressure - 35 * dt);
      } else if (this.sampleLocation === 'calorimeter' && this.equilibrating && this.targetEqTempC !== null) {
        // Exponential thermal equilibration obeying q_lost(t) = -q_gained(t) at every instant
        this.eqElapsed += dt;
        const k = 1.15; // equilibration rate constant (~4.2s to settle)
        const expFactor = Math.exp(-k * this.eqElapsed);
        const tb0 = this.blockDropTempC ?? this.blockTempC;
        const eq = this.targetEqTempC;

        this.blockTempC = eq + (tb0 - eq) * expFactor;
        this.waterTempC = eq - (eq - this.waterInitialC) * expFactor;

        this.curveSampleAccum += dt;
        if (this.curveSampleAccum >= 0.09) {
          this.curveSampleAccum = 0;
          this.curve.push({ t: this.eqElapsed, blockC: this.blockTempC, waterC: this.waterTempC });
        }

        // Rising steam curls while ΔT is noticeable
        const deltaT = Math.abs(this.blockTempC - this.waterTempC);
        this.steamAccum += dt * Math.min(10, 1.5 + deltaT * 0.09);
        while (this.steamAccum >= 1) {
          this.steamAccum -= 1;
          this.spawnParticle(
            this.calPos.x + Phaser.Math.Between(-18, 18),
            this.calPos.y - 68,
            Phaser.Math.Between(-12, 12),
            Phaser.Math.Between(-55, -28),
            0xeaf7ff,
            Phaser.Math.Between(6, 10),
            1.15,
            1.2
          );
        }

        if (this.eqElapsed >= 4.2 || Math.abs(this.blockTempC - eq) < 0.08) {
          this.blockTempC = eq;
          this.waterTempC = eq;
          this.equilibrating = false;
          this.equilibrated = true;
          this.curve.push({ t: this.eqElapsed, blockC: eq, waterC: eq });
          this.soundMgr?.playSfx('chime', 0.65);

          if (this.challenge.mode === 'thermal_bath') {
            this.evaluateThermalBath();
          }
          this.emitTelemetry();
        }
      }

      // 3. Curious Raccoon event loop
      if (!this.raccoonActive) {
        this.raccoonTimer -= dt;
        if (this.raccoonTimer <= 0) {
          this.spawnRaccoon();
        }
      } else {
        this.raccoonBobT += dt;
        const notebookReserve = this.worldW >= 920 ? 318 : this.worldW >= 720 ? 270 : 0;
        const playW = Math.max(460, this.worldW - notebookReserve);
        const scaleU = Math.min(playW / 940, this.worldH / 700);
        const baseY = this.benchTopY + 20 * scaleU;

        if (this.raccoonFleeing) {
          this.raccoonXRatio += 0.42 * dt;
          this.raccoon.setPosition(
            playW * this.raccoonXRatio,
            baseY - Math.abs(Math.sin(this.raccoonBobT * 14)) * 18 * scaleU
          );
          this.raccoonBubble.setPosition(this.raccoon.x, this.raccoon.y - 54 * scaleU);
          if (this.raccoonXRatio > 1.08) {
            this.raccoonActive = false;
            this.raccoonFleeing = false;
            this.raccoon.setVisible(false);
            this.raccoonBubble.setVisible(false);
            this.raccoonTimer = 20 + Math.random() * 8;
            this.emitTelemetry();
          }
        } else {
          this.raccoonXRatio -= 0.068 * dt;
          this.raccoon.setPosition(
            playW * this.raccoonXRatio,
            baseY - Math.abs(Math.sin(this.raccoonBobT * 9)) * 7 * scaleU
          );
          // Reached sample area!
          if (this.raccoonXRatio <= 0.54) {
            this.raccoonFleeing = true;
            this.raccoon.setFlipX(true);
            this.mistakes += 1;
            this.soundMgr?.playSfx('error', 0.65);
            this.spawnScatteredOres(2);
            this.emitTelemetry();
          }
        }
      }
    }

    // 4. Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.gfx.destroy();
        this.particles.splice(i, 1);
        continue;
      }
      p.gfx.x += p.vx * dt;
      p.gfx.y += p.vy * dt;
      const frac = 1 - p.life / p.maxLife;
      p.gfx.setAlpha(frac * 0.85);
      p.gfx.setScale(Math.max(0.2, 1 + (1 - frac) * p.grow));
    }

    // 5. Visuals & periodic telemetry push
    this.updateSampleVisuals();
    this.drawDiegeticMeters();

    this.telemetryAccum += dt;
    if (this.telemetryAccum >= 0.1) {
      this.telemetryAccum = 0;
      this.emitTelemetry();
    }
  }

  private snapSampleToCurrentAnchor(): void {
    const notebookReserve = this.worldW >= 920 ? 318 : this.worldW >= 720 ? 270 : 0;
    const playW = Math.max(460, this.worldW - notebookReserve);
    const scaleU = Math.min(playW / 940, this.worldH / 700);
    const baseScale = this.challenge.materialId === 'water' ? 0.27 * scaleU : 0.28 * scaleU;

    if (this.sampleLocation === 'bench') {
      this.sampleSprite.setPosition(this.benchPadPos.x, this.benchPadPos.y).setScale(baseScale).setAlpha(1);
    } else if (this.sampleLocation === 'fire') {
      this.sampleSprite.setPosition(this.fireGratePos.x, this.fireGratePos.y).setScale(baseScale).setAlpha(1);
    } else if (this.sampleLocation === 'calorimeter') {
      // Sits neatly submerged inside the cutaway water window of the calorimeter
      this.sampleSprite
        .setPosition(this.calPos.x, this.calPos.y - 26 * scaleU)
        .setScale(baseScale * 0.56)
        .setAlpha(0.86);
    }
  }

  private updateSampleVisuals(): void {
    const mat = MATERIALS[this.challenge.materialId];
    const isMystery = this.challenge.mode === 'identify';
    const tint =
      this.challenge.materialId === 'water'
        ? 0xffffff
        : computeHeatTint(this.blockTempC, mat.baseTint, isMystery);
    this.sampleSprite.setTint(tint);

    const heatAlpha = Math.max(0, Math.min(0.75, (this.blockTempC - 55) / 220));
    this.sampleGlow.setPosition(this.sampleSprite.x, this.sampleSprite.y - 8).setAlpha(heatAlpha);

    const tag =
      isMystery
        ? `??? • ${this.blockTempC.toFixed(1)}°C`
        : `${mat.symbol} • ${this.blockTempC.toFixed(1)}°C`;
    this.sampleLabel
      .setText(tag)
      .setPosition(this.sampleSprite.x, this.sampleSprite.y - 36);
  }

  private drawDiegeticMeters(): void {
    const g = this.meterGfx;
    g.clear();

    const notebookReserve = this.worldW >= 920 ? 318 : this.worldW >= 720 ? 270 : 0;
    const playW = Math.max(460, this.worldW - notebookReserve);
    const scaleU = Math.min(playW / 940, this.worldH / 700);

    // 1. Crisp Vertical Thermometer Bar beside the Calorimeter
    const barX = this.calPos.x + 56 * scaleU;
    const barW = 14 * scaleU;
    const barH = 118 * scaleU;
    const barTop = this.calPos.y - 132 * scaleU;

    // Wooden backing frame
    g.fillStyle(0x281810, 0.92);
    g.fillRoundedRect(barX - 4, barTop - 4, barW + 8, barH + 8, 6);
    g.lineStyle(2, 0xc99655, 1);
    g.strokeRoundedRect(barX - 4, barTop - 4, barW + 8, barH + 8, 6);

    // Inner glass tube
    g.fillStyle(0x16242c, 1);
    g.fillRoundedRect(barX, barTop, barW, barH, 4);

    // Target temperature green window in Thermal Bath mode
    const minT = 15;
    const maxT = 75;
    const tempToY = (t: number): number => {
      const n = Math.max(0, Math.min(1, (t - minT) / (maxT - minT)));
      return barTop + barH * (1 - n);
    };

    if (this.challenge.mode === 'thermal_bath' && this.challenge.targetTempC !== undefined) {
      const tc = this.challenge.targetTempC;
      const tol = this.challenge.toleranceC ?? 2.0;
      const y1 = tempToY(tc + tol);
      const y2 = tempToY(tc - tol);
      g.fillStyle(0x52e07c, 0.45);
      g.fillRect(barX - 2, y1, barW + 4, Math.max(4, y2 - y1));
    }

    // Mercury / thermal liquid fill
    const fillY = tempToY(this.waterTempC);
    const fillColor = this.waterTempC > 45 ? 0xff7838 : this.waterTempC > 30 ? 0xffb84d : 0x4dd6ff;
    g.fillStyle(fillColor, 1);
    g.fillRoundedRect(barX + 2, fillY, barW - 4, Math.max(3, barTop + barH - fillY), 3);

    this.thermoText
      .setText(`${this.waterTempC.toFixed(1)}°C`)
      .setPosition(barX + barW * 0.5, barTop - 8);

    // 2. Campfire Heat & Overheat Pressure Bar
    const fhW = 104 * scaleU;
    const fhH = 10 * scaleU;
    const fhX = this.fireGratePos.x - fhW * 0.5;
    const fhY = this.fireHeatText.y - 16 * scaleU;

    g.fillStyle(0x28160d, 0.9);
    g.fillRoundedRect(fhX - 2, fhY - 2, fhW + 4, fhH + 4, 4);
    g.fillStyle(this.pressure > 20 ? 0xff3b1f : 0xff922e, 1);
    g.fillRoundedRect(fhX, fhY, fhW * (this.fireHeat / 100), fhH, 3);

    this.fireHeatText.setText(
      this.pressure > 15
        ? `PRESSURE ${Math.round(this.pressure)}%`
        : `Coals ${Math.round(this.fireHeat)}%`
    );

    // Subtle highlight ring on Sorting Tray when samples are scattered
    if (this.scatteredSamples.length > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(this.idleAnimT * 8);
      g.lineStyle(3, 0xffd75e, 0.5 + 0.5 * pulse);
      g.strokeRoundedRect(
        this.trayPos.x - 56 * scaleU,
        this.trayPos.y - 36 * scaleU,
        112 * scaleU,
        66 * scaleU,
        10
      );
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    color: number,
    radius: number,
    maxLife: number,
    grow: number
  ): void {
    if (this.particles.length > 90) return;
    const gfx = this.add.circle(x, y, radius, color, 0.85).setDepth(19);
    this.particles.push({ gfx, vx, vy, life: 0, maxLife, grow });
  }

  private getTotalStars(): number {
    return Object.values(this.progress.starsByChallenge).reduce((acc, v) => acc + v, 0);
  }

  public buildTelemetry(): LiveTelemetry {
    const heatJ = computeWaterHeatJ(
      this.challenge.waterMassG,
      this.waterInitialC,
      this.waterTempC
    );
    const deducedC =
      this.equilibrated && this.blockDropTempC !== null
        ? deduceSpecificHeat(
            this.challenge.waterMassG,
            this.waterInitialC,
            this.waterTempC,
            this.challenge.blockMassG,
            this.blockDropTempC
          )
        : null;

    let hintText = 'Drag the sample onto the campfire grate and pump the bellows to heat it!';
    let hintAlert = false;

    if (this.raccoonActive && !this.raccoonFleeing) {
      hintText = 'Curious raccoon on the workbench! Click the Squirt Bottle to spray water!';
      hintAlert = true;
    } else if (this.scatteredSamples.length > 0) {
      hintText = 'Ore samples scattered! Drag the Tongs onto the Sorting Tray (or click Tray) to recall them!';
      hintAlert = true;
    } else if (this.pressure > 25) {
      hintText = 'High heat pressure! Lift the sample off the campfire before it pops!';
      hintAlert = true;
    } else if (this.sampleLocation === 'fire') {
      hintText = 'Heating on the coals — pump the bellows for faster heat, then drag into the calorimeter!';
    } else if (this.equilibrating) {
      hintText = 'Equilibrating... Watch the live q_lost = -q_gained temperature curves converge!';
    } else if (this.equilibrated && this.challenge.mode === 'identify') {
      hintText = 'Equilibrium reached! Compare deduced c in the Lab Notebook and pick the metal.';
    }

    return {
      challengeIndex: this.challengeIndex,
      challenge: this.challenge,
      sampleLocation: this.sampleLocation,
      blockTempC: this.blockTempC,
      blockDropTempC: this.blockDropTempC,
      waterTempC: this.waterTempC,
      waterInitialC: this.waterInitialC,
      targetEqTempC: this.targetEqTempC,
      equilibrating: this.equilibrating,
      equilibrated: this.equilibrated,
      fireHeat: this.fireHeat,
      pressure: this.pressure,
      heatTransferredJ: heatJ,
      deducedC,
      curve: this.curve,
      scatteredCount: this.scatteredSamples.length,
      raccoonActive: this.raccoonActive,
      mistakes: this.mistakes,
      starsEarnedTotal: this.getTotalStars(),
      score: this.score,
      screen: this.screen,
      hintText,
      hintAlert,
    };
  }

  private emitTelemetry(): void {
    if (!this.callbacks) return;
    this.callbacks.onTelemetry(this.buildTelemetry());
  }
}
