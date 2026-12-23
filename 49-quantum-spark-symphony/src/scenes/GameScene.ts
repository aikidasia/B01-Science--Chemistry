import Phaser from 'phaser';
import { audio } from '../audio';
import {
  computeTrophyTier,
  FESTIVAL_ACTS,
  METAL_SALTS,
  SALT_MAP,
  wavelengthToColorNum,
} from '../chemistry';
import { getCachedSave, hidePlatformGamepad, persistSave } from '../platform';
import { registerSimHooks, syncWindowGameState } from '../stateBridge';
import { FestivalCue, MetalSalt, SaltId, ShowSummaryData, TimingGrade } from '../types';

interface ActiveRocket {
  salt: MetalSalt;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  age: number;
  maxAge: number;
  drifted: boolean;
  grade: TimingGrade;
  sprite: Phaser.GameObjects.Image;
  trailTimer: number;
}

interface FireworkSpark {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  life: number;
  maxLife: number;
  baseScale: number;
  twinkle: boolean;
}

interface SpectralCallout {
  container: Phaser.GameObjects.Container;
  age: number;
  maxAge: number;
}

interface WindStreak {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface SaltJarButton {
  salt: MetalSalt;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  symbolTxt: Phaser.GameObjects.Text;
  colorTxt: Phaser.GameObjects.Text;
  keyTxt: Phaser.GameObjects.Text;
  w: number;
  h: number;
}

export class GameScene extends Phaser.Scene {
  // World visuals
  private bgTile!: Phaser.GameObjects.TileSprite;
  private barge!: Phaser.GameObjects.Image;
  private pyro!: Phaser.GameObjects.Sprite;
  private mortar!: Phaser.GameObjects.Image;
  private packedGlow!: Phaser.GameObjects.Image;
  private packedLabel!: Phaser.GameObjects.Text;
  private shieldGfx!: Phaser.GameObjects.Graphics;
  private windGfx!: Phaser.GameObjects.Graphics;
  private overloadGfx!: Phaser.GameObjects.Graphics;
  private flashRect!: Phaser.GameObjects.Rectangle;

  // Rhythm track visuals
  private trackGfx!: Phaser.GameObjects.Graphics;
  private cueLayer!: Phaser.GameObjects.Container;
  private cueVisuals = new Map<number, Phaser.GameObjects.Container>();

  // HUD
  private topHudGfx!: Phaser.GameObjects.Graphics;
  private actText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private hypeText!: Phaser.GameObjects.Text;
  private windBanner!: Phaser.GameObjects.Text;
  private actBanner!: Phaser.GameObjects.Text;
  private feedbackText!: Phaser.GameObjects.Text;

  // Top-right buttons
  private keyBtn!: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnLabel!: Phaser.GameObjects.Text;

  // Bottom workbench
  private workbenchBg!: Phaser.GameObjects.Graphics;
  private jarButtons: SaltJarButton[] = [];
  private launchBtn!: Phaser.GameObjects.Container;
  private launchBtnBg!: Phaser.GameObjects.Graphics;
  private launchBtnText!: Phaser.GameObjects.Text;
  private shieldBtn!: Phaser.GameObjects.Container;
  private shieldBtnBg!: Phaser.GameObjects.Graphics;
  private shieldBtnText!: Phaser.GameObjects.Text;
  private overloadBtn!: Phaser.GameObjects.Container;
  private overloadBtnBg!: Phaser.GameObjects.Graphics;
  private overloadBtnText!: Phaser.GameObjects.Text;

  // Reference overlay
  private refOverlay!: Phaser.GameObjects.Container;
  private refOpen = false;

  // Simulation state
  private simTime = 0;
  private realTime = 0;
  private paused = false;
  private ended = false;
  private actIndex = 0;
  private actTransitionTimer = 0;
  private packedSalt: SaltId = 'Li';
  private poseTimer = 0;
  private currentPose = 'idle';

  private score = 0;
  private lives = 5;
  private combo = 0;
  private maxCombo = 0;
  private perfectCount = 0;
  private greatCount = 0;
  private goodCount = 0;
  private missCount = 0;
  private totalCuesResolved = 0;
  private totalCuesPlanned = 36;

  private cues: FestivalCue[] = [];
  private nextCueId = 1;
  private actCuesSpawned = 0;
  private actCuesResolved = 0;
  private nextSpawnTime = 1.6;

  // Powers & Hazards
  private windActive = false;
  private windWarning = false;
  private windTimer = 0;
  private nextWindTime = 10.0;
  private windStreaks: WindStreak[] = [];

  private shieldActive = false;
  private shieldTimer = 0;
  private shieldCooldown = 0;

  private overloadActive = false;
  private overloadTimer = 0;
  private overloadCharge = 35; // Start with partial prism charge for immediate tactile progression

  // Dynamic entities
  private rockets: ActiveRocket[] = [];
  private sparks: FireworkSpark[] = [];
  private callouts: SpectralCallout[] = [];

  // Layout metrics
  private layout = {
    w: 1280,
    h: 720,
    compact: false,
    trackY: 400,
    targetX: 290,
    spawnX: 1240,
    bargeX: 280,
    bargeY: 590,
    bargeScale: 0.9,
    mortarX: 365,
    mortarY: 535,
    workbenchH: 88,
  };

  // Gamepad edge detection
  private prevPadButtons: boolean[] = [];
  private resizeHandler?: () => void;

  constructor() {
    super('GameScene');
  }

  public init(): void {
    this.simTime = 0;
    this.realTime = 0;
    this.paused = false;
    this.ended = false;
    this.refOpen = false;
    this.actIndex = 0;
    this.actTransitionTimer = 0;
    this.packedSalt = 'Li';
    this.poseTimer = 0;
    this.currentPose = 'idle';

    this.score = 0;
    this.lives = 5;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfectCount = 0;
    this.greatCount = 0;
    this.goodCount = 0;
    this.missCount = 0;
    this.totalCuesResolved = 0;
    this.totalCuesPlanned = FESTIVAL_ACTS.reduce((acc, a) => acc + a.cueCount, 0);

    this.cues = [];
    this.nextCueId = 1;
    this.actCuesSpawned = 0;
    this.actCuesResolved = 0;
    this.nextSpawnTime = 1.4;

    this.windActive = false;
    this.windWarning = false;
    this.windTimer = 0;
    this.nextWindTime = 10.5;
    this.windStreaks = [];

    this.shieldActive = false;
    this.shieldTimer = 0;
    this.shieldCooldown = 0;

    this.overloadActive = false;
    this.overloadTimer = 0;
    this.overloadCharge = 35;

    this.rockets = [];
    this.sparks = [];
    this.callouts = [];
    this.cueVisuals.clear();
    this.jarButtons = [];
    this.prevPadButtons = [];
  }

  public create(): void {
    hidePlatformGamepad();
    audio.unlockAndStartBgm(this);
    audio.setOverloadRate(false);

    // 1. Background & World
    this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, 'midnight_harbor');
    this.bgTile.setOrigin(0, 0).setDepth(0);

    this.overloadGfx = this.add.graphics().setDepth(2);
    this.windGfx = this.add.graphics().setDepth(12);

    this.barge = this.add.image(0, 0, 'barge_deck').setOrigin(0.5, 0.86).setDepth(6);
    this.mortar = this.add.image(0, 0, 'mortar_tube').setOrigin(0.5, 0.92).setDepth(7);
    this.pyro = this.add.sprite(0, 0, 'pyro_sheet', 0).setOrigin(0.5, 0.96).setDepth(8);

    this.packedGlow = this.add
      .image(0, 0, 'spark_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(9)
      .setScale(0.75);

    this.packedLabel = this.add
      .text(0, 0, 'Li · 650nm', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#0b1230dd',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(10);

    this.shieldGfx = this.add.graphics().setDepth(11);

    // 2. Rhythm Cue Track
    this.trackGfx = this.add.graphics().setDepth(14);
    this.cueLayer = this.add.container(0, 0).setDepth(15);

    // 3. Sky Flash
    this.flashRect = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0xffffff, 0)
      .setOrigin(0, 0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(16);

    // 4. Top HUD
    this.topHudGfx = this.add.graphics().setDepth(20);
    this.actText = this.add
      .text(0, 0, 'ACT I / III', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffd966',
      })
      .setOrigin(0, 0.5)
      .setDepth(21);

    this.progressText = this.add
      .text(0, 0, '0 / 10', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: '#bcd4ff',
      })
      .setOrigin(0, 0.5)
      .setDepth(21);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);

    this.comboText = this.add
      .text(0, 0, 'x1', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffd966',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);

    this.hypeText = this.add
      .text(0, 0, 'HYPE ★★★★★', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffcf54',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);

    this.createTopButtons();

    // 5. Contextual Banners
    this.windBanner = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#0e3c66dd',
        padding: { x: 14, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(24)
      .setVisible(false);

    this.actBanner = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#fff2bd',
        stroke: '#0d1438',
        strokeThickness: 6,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(25)
      .setAlpha(0);

    this.feedbackText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#090e26',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(25)
      .setAlpha(0);

    // 6. Bottom Workbench
    this.workbenchBg = this.add.graphics().setDepth(20);
    this.createWorkbenchControls();

    // 7. Quick-Reference Flame Test Key Overlay
    this.createReferenceOverlay();

    // 8. Input bindings
    this.bindInputs();

    // 9. Layout & resize listener
    this.layoutAll();
    this.selectSalt('Li', true);
    this.showActBanner(FESTIVAL_ACTS[0].title, FESTIVAL_ACTS[0].subtitle);

    this.resizeHandler = () => this.layoutAll();
    this.scale.on('resize', this.resizeHandler);

    registerSimHooks({
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
    });

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      audio.setOverloadRate(false);
    });

    this.pushStateSnapshot();
  }

  private createTopButtons(): void {
    // Flame Key toggle
    this.keyBtn = this.add.container(0, 0).setDepth(22);
    const kBg = this.add.graphics();
    kBg.fillStyle(0x1b2752, 0.94);
    kBg.fillRoundedRect(-44, -17, 88, 34, 8);
    kBg.lineStyle(1.5, 0x80a6ff, 0.85);
    kBg.strokeRoundedRect(-44, -17, 88, 34, 8);
    const kTxt = this.add
      .text(0, 0, 'KEY [H]', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e5f0ff',
      })
      .setOrigin(0.5);
    this.keyBtn.add([kBg, kTxt]);
    this.keyBtn.setSize(88, 34);
    this.keyBtn.setInteractive({ useHandCursor: true });
    this.keyBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      this.toggleReferenceOverlay();
    });

    // Mute toggle
    this.muteBtn = this.add.container(0, 0).setDepth(22);
    const mBg = this.add.graphics();
    mBg.fillStyle(0x1b2752, 0.94);
    mBg.fillRoundedRect(-36, -17, 72, 34, 8);
    mBg.lineStyle(1.5, 0x80a6ff, 0.85);
    mBg.strokeRoundedRect(-36, -17, 72, 34, 8);
    this.muteBtnLabel = this.add
      .text(0, 0, audio.isMuted() ? 'MUTE' : 'SFX', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e5f0ff',
      })
      .setOrigin(0.5);
    this.muteBtn.add([mBg, this.muteBtnLabel]);
    this.muteBtn.setSize(72, 34);
    this.muteBtn.setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      const muted = audio.toggleMute(this);
      this.muteBtnLabel.setText(muted ? 'MUTE' : 'SFX');
    });
  }

  private createWorkbenchControls(): void {
    // 7 Metal Salt Jars
    for (const salt of METAL_SALTS) {
      const container = this.add.container(0, 0).setDepth(22);
      const bg = this.add.graphics();
      const symbolTxt = this.add
        .text(0, -10, salt.symbol, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#ffffff',
          stroke: '#070b1c',
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      const colorTxt = this.add
        .text(0, 12, salt.colorName, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#e3ecff',
        })
        .setOrigin(0.5);

      const keyTxt = this.add
        .text(0, -24, salt.keyBind, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '10px',
          color: '#a3badf',
        })
        .setOrigin(0.5);

      container.add([bg, symbolTxt, colorTxt, keyTxt]);
      const jar: SaltJarButton = {
        salt,
        container,
        bg,
        symbolTxt,
        colorTxt,
        keyTxt,
        w: 76,
        h: 64,
      };
      this.jarButtons.push(jar);

      container.setSize(76, 64);
      container.setInteractive({ useHandCursor: true });
      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        if (this.refOpen) return;
        this.selectSalt(salt.id, false);
      });
    }

    // LAUNCH button
    this.launchBtn = this.add.container(0, 0).setDepth(22);
    this.launchBtnBg = this.add.graphics();
    this.launchBtnText = this.add
      .text(0, 0, 'LAUNCH\n[SPACE]', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#140d03',
        align: 'center',
      })
      .setOrigin(0.5);
    this.launchBtn.add([this.launchBtnBg, this.launchBtnText]);
    this.launchBtn.setSize(120, 64);
    this.launchBtn.setInteractive({ useHandCursor: true });
    this.launchBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      if (this.refOpen) return;
      this.tryLaunchRocket();
    });

    // SHIELD button
    this.shieldBtn = this.add.container(0, 0).setDepth(22);
    this.shieldBtnBg = this.add.graphics();
    this.shieldBtnText = this.add
      .text(0, 0, 'SHIELD\n[Q]', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#dff8ff',
        align: 'center',
      })
      .setOrigin(0.5);
    this.shieldBtn.add([this.shieldBtnBg, this.shieldBtnText]);
    this.shieldBtn.setSize(96, 64);
    this.shieldBtn.setInteractive({ useHandCursor: true });
    this.shieldBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      if (this.refOpen) return;
      this.tryActivateShield();
    });

    // OVERLOAD button
    this.overloadBtn = this.add.container(0, 0).setDepth(22);
    this.overloadBtnBg = this.add.graphics();
    this.overloadBtnText = this.add
      .text(0, 0, 'OVERLOAD\n35%', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f5dcff',
        align: 'center',
      })
      .setOrigin(0.5);
    this.overloadBtn.add([this.overloadBtnBg, this.overloadBtnText]);
    this.overloadBtn.setSize(96, 64);
    this.overloadBtn.setInteractive({ useHandCursor: true });
    this.overloadBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      if (this.refOpen) return;
      this.tryActivateOverload();
    });
  }

  private createReferenceOverlay(): void {
    this.refOverlay = this.add.container(0, 0).setDepth(40).setVisible(false);
    const panelW = 560;
    const panelH = 344;

    const bg = this.add.graphics();
    bg.fillStyle(0x090f28, 0.96);
    bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
    bg.lineStyle(2, 0xffd25a, 0.88);
    bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);

    const header = this.add
      .text(0, -panelH / 2 + 24, 'ATOMIC EMISSION FLAME TEST KEY  (ΔE = hf)', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffd966',
      })
      .setOrigin(0.5);

    this.refOverlay.add([bg, header]);

    METAL_SALTS.forEach((salt, idx) => {
      const ry = -panelH / 2 + 64 + idx * 36;
      const rowGfx = this.add.graphics();
      rowGfx.fillStyle(0x131d45, 0.9);
      rowGfx.fillRoundedRect(-panelW / 2 + 18, ry - 14, panelW - 36, 28, 6);
      rowGfx.fillStyle(salt.colorNum, 1);
      rowGfx.fillCircle(-panelW / 2 + 36, ry, 7);

      // Mini spectroscope barcode on right side of row
      const bx = 115;
      const bw = 140;
      rowGfx.fillStyle(0x050712, 1);
      rowGfx.fillRect(bx, ry - 9, bw, 18);
      for (const nm of salt.spectralLines) {
        const frac = Phaser.Math.Clamp((nm - 390) / 310, 0.02, 0.98);
        rowGfx.fillStyle(wavelengthToColorNum(nm), 1);
        rowGfx.fillRect(bx + frac * bw - 1.5, ry - 8, 3, 16);
      }
      rowGfx.lineStyle(1, 0x45598a, 0.7);
      rowGfx.strokeRect(bx, ry - 9, bw, 18);

      const label = this.add
        .text(
          -panelW / 2 + 52,
          ry,
          `[${salt.keyBind}] ${salt.symbol.padEnd(2, ' ')} ${salt.name.padEnd(9, ' ')}  ${salt.colorName.padEnd(11, ' ')} ${salt.wavelengthNm}nm   ${salt.quantumJump}`,
          {
            fontFamily: '"Space Mono", monospace',
            fontSize: '11.5px',
            color: '#e4eeff',
          }
        )
        .setOrigin(0, 0.5);

      this.refOverlay.add([rowGfx, label]);
    });

    const closeTxt = this.add
      .text(0, panelH / 2 - 18, 'Click anywhere or press [H] / [ESC] to resume show', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        color: '#9db7e8',
      })
      .setOrigin(0.5);
    this.refOverlay.add(closeTxt);

    this.refOverlay.setSize(panelW, panelH);
    this.refOverlay.setInteractive({ useHandCursor: true });
    this.refOverlay.on('pointerdown', () => this.toggleReferenceOverlay());
  }

  private bindInputs(): void {
    const kb = this.input.keyboard;
    if (kb) {
      const keyMap: Array<[string, SaltId]> = [
        ['ONE', 'Li'],
        ['TWO', 'Na'],
        ['THREE', 'K'],
        ['FOUR', 'Ca'],
        ['FIVE', 'Cu'],
        ['SIX', 'Ba'],
        ['SEVEN', 'Sr'],
      ];
      for (const [keyName, saltId] of keyMap) {
        kb.on(`keydown-${keyName}`, () => {
          if (!this.refOpen && !this.ended) {
            this.selectSalt(saltId, false);
          }
        });
      }

      kb.on('keydown-SPACE', () => {
        if (this.refOpen) {
          this.toggleReferenceOverlay();
        } else if (!this.ended) {
          this.tryLaunchRocket();
        }
      });
      kb.on('keydown-ENTER', () => {
        if (!this.refOpen && !this.ended) {
          this.tryLaunchRocket();
        }
      });
      kb.on('keydown-Q', () => {
        if (!this.refOpen && !this.ended) this.tryActivateShield();
      });
      kb.on('keydown-SHIFT', () => {
        if (!this.refOpen && !this.ended) this.tryActivateShield();
      });
      kb.on('keydown-E', () => {
        if (!this.refOpen && !this.ended) this.tryActivateOverload();
      });
      kb.on('keydown-H', () => this.toggleReferenceOverlay());
      kb.on('keydown-ESC', () => {
        if (this.refOpen) this.toggleReferenceOverlay();
      });
      kb.on('keydown-M', () => {
        const muted = audio.toggleMute(this);
        this.muteBtnLabel.setText(muted ? 'MUTE' : 'SFX');
      });
    }

    // Tapping open sky also launches rocket for super intuitive mobile play
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      audio.unlockAndStartBgm(this);
      if (this.refOpen) {
        this.toggleReferenceOverlay();
        return;
      }
      if (
        !this.ended &&
        pointer.y > 60 &&
        pointer.y < this.layout.h - this.layout.workbenchH - 8
      ) {
        this.tryLaunchRocket();
      }
    });
  }

  private toggleReferenceOverlay(): void {
    this.refOpen = !this.refOpen;
    this.refOverlay.setVisible(this.refOpen);
  }

  private layoutAll(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 780;
    const workbenchH = compact ? 74 : 92;

    this.layout = {
      w,
      h,
      compact,
      trackY: compact ? h * 0.48 : h * 0.54,
      targetX: Math.max(150, w * 0.24),
      spawnX: w + 70,
      bargeX: Math.max(150, w * 0.22),
      bargeY: h - workbenchH - (compact ? 4 : 10),
      bargeScale: Phaser.Math.Clamp(w / 1180, 0.5, 0.98) * (compact ? 0.78 : 1.0),
      mortarX: 0,
      mortarY: 0,
      workbenchH,
    };

    const texScale = Math.max(h / 1024, 0.5);
    this.bgTile.setSize(w, h);
    this.bgTile.setTileScale(texScale, texScale);
    this.flashRect.setSize(w, h);

    // Barge, Pyro, Mortar
    const bs = this.layout.bargeScale;
    this.barge.setPosition(this.layout.bargeX, this.layout.bargeY).setScale(bs);
    this.pyro
      .setPosition(this.layout.bargeX - 46 * bs, this.layout.bargeY - 56 * bs)
      .setScale(0.32 * bs);

    this.layout.mortarX = this.layout.bargeX + 86 * bs;
    this.layout.mortarY = this.layout.bargeY - 50 * bs;
    this.mortar.setPosition(this.layout.mortarX, this.layout.mortarY).setScale(0.35 * bs);
    this.packedGlow.setPosition(this.layout.mortarX, this.layout.mortarY - 76 * bs);
    this.packedLabel.setPosition(this.layout.mortarX, this.layout.mortarY - 102 * bs);

    // Top HUD
    const hudH = compact ? 42 : 48;
    const leftPad = compact ? 52 : 18; // Leave breathing room on top-left for mobile host menu
    this.topHudGfx.clear();
    this.topHudGfx.fillStyle(0x080e26, 0.82);
    this.topHudGfx.fillRect(0, 0, w, hudH);
    this.topHudGfx.lineStyle(1, 0x3b4f8c, 0.7);
    this.topHudGfx.lineBetween(0, hudH, w, hudH);

    this.actText
      .setFontSize(compact ? '13px' : '15px')
      .setPosition(leftPad, hudH * 0.35);
    this.progressText
      .setFontSize(compact ? '11px' : '12px')
      .setPosition(leftPad, hudH * 0.74);

    this.scoreText
      .setFontSize(compact ? '15px' : '18px')
      .setPosition(w * 0.44, hudH * 0.5);
    this.comboText
      .setFontSize(compact ? '13px' : '15px')
      .setPosition(w * 0.58, hudH * 0.5);
    this.hypeText
      .setFontSize(compact ? '12px' : '14px')
      .setPosition(w * 0.71, hudH * 0.5);

    const btnScale = compact ? 0.84 : 1.0;
    this.muteBtn.setPosition(w - 46 * btnScale, hudH * 0.5).setScale(btnScale);
    this.keyBtn.setPosition(w - 134 * btnScale, hudH * 0.5).setScale(btnScale);

    // Banners
    this.windBanner.setPosition(w * 0.5, hudH + (compact ? 22 : 28));
    this.actBanner.setPosition(w * 0.5, h * 0.3);
    this.feedbackText.setPosition(this.layout.targetX + 20, this.layout.trackY - (compact ? 42 : 52));

    // Reference overlay scaling
    const refScale = Math.min((w - 28) / 560, (h - 28) / 344, 1.05);
    this.refOverlay.setPosition(w * 0.5, h * 0.5).setScale(refScale);

    // Bottom Workbench
    const wbY = h - workbenchH;
    this.workbenchBg.clear();
    this.workbenchBg.fillStyle(0x090f28, 0.94);
    this.workbenchBg.fillRect(0, wbY, w, workbenchH);
    this.workbenchBg.lineStyle(2, 0xc99c42, 0.75);
    this.workbenchBg.lineBetween(0, wbY, w, wbY);

    // Reserve right portion for LAUNCH / SHIELD / OVERLOAD buttons
    const rightZoneW = compact ? Math.min(270, w * 0.35) : Math.min(340, w * 0.3);
    const jarZoneW = w - rightZoneW - 20;
    const gap = compact ? 5 : 8;
    const jarW = Math.max(46, Math.min(92, (jarZoneW - gap * 8) / 7));
    const jarH = workbenchH - (compact ? 14 : 20);
    const startX = 12 + jarW * 0.5;
    const centerY = wbY + workbenchH * 0.5;

    this.jarButtons.forEach((jb, i) => {
      jb.w = jarW;
      jb.h = jarH;
      jb.container.setPosition(startX + i * (jarW + gap), centerY);
      jb.container.setSize(jarW, jarH);
      jb.symbolTxt.setFontSize(compact ? '16px' : '20px').setPosition(0, compact ? -7 : -9);
      jb.colorTxt
        .setFontSize(compact ? '9.5px' : '11px')
        .setPosition(0, compact ? 13 : 15)
        .setText(jarW < 62 ? jb.salt.colorName.split('-')[0].slice(0, 6) : jb.salt.colorName);
      jb.keyTxt.setVisible(!compact && jarW >= 58).setPosition(jarW * 0.34, -jarH * 0.34);
    });
    this.redrawSaltJars();

    // Right action buttons
    const actionAreaStart = w - rightZoneW + 6;
    const actGap = compact ? 6 : 10;
    const launchW = Math.round(rightZoneW * 0.38);
    const powerW = Math.round((rightZoneW - launchW - actGap * 3 - 10) * 0.5);
    const btnH = jarH;

    this.launchBtn.setPosition(actionAreaStart + launchW * 0.5, centerY);
    this.launchBtn.setSize(launchW, btnH);
    this.launchBtnText.setFontSize(compact ? '12px' : '14px');

    this.shieldBtn.setPosition(actionAreaStart + launchW + actGap + powerW * 0.5, centerY);
    this.shieldBtn.setSize(powerW, btnH);
    this.shieldBtnText.setFontSize(compact ? '11px' : '12px');

    this.overloadBtn.setPosition(
      actionAreaStart + launchW + actGap * 2 + powerW * 1.5,
      centerY
    );
    this.overloadBtn.setSize(powerW, btnH);
    this.overloadBtnText.setFontSize(compact ? '10.5px' : '12px');

    this.redrawActionButtons(launchW, powerW, btnH);
    this.drawRhythmTrack();
  }

  private redrawSaltJars(): void {
    const activeSalts = FESTIVAL_ACTS[this.actIndex]?.salts ?? [];
    for (const jb of this.jarButtons) {
      const selected = jb.salt.id === this.packedSalt;
      const inCurrentAct = activeSalts.includes(jb.salt.id);
      const hw = jb.w / 2;
      const hh = jb.h / 2;

      jb.bg.clear();
      jb.bg.fillStyle(selected ? 0x1f2d61 : 0x111a3d, inCurrentAct ? 0.96 : 0.65);
      jb.bg.fillRoundedRect(-hw, -hh, jb.w, jb.h, 10);

      // Luminous color strip at top of jar
      jb.bg.fillStyle(jb.salt.colorNum, inCurrentAct ? 1 : 0.55);
      jb.bg.fillRoundedRect(-hw + 4, -hh + 4, jb.w - 8, 7, 4);

      if (selected) {
        jb.bg.lineStyle(2.5, 0xffe066, 1);
        jb.bg.strokeRoundedRect(-hw, -hh, jb.w, jb.h, 10);
      } else {
        jb.bg.lineStyle(1.5, jb.salt.colorNum, inCurrentAct ? 0.65 : 0.25);
        jb.bg.strokeRoundedRect(-hw, -hh, jb.w, jb.h, 10);
      }
      jb.container.setAlpha(inCurrentAct || selected ? 1 : 0.72);
    }
  }

  private redrawActionButtons(launchW?: number, powerW?: number, btnH?: number): void {
    const lw = launchW ?? this.launchBtn.width;
    const pw = powerW ?? this.shieldBtn.width;
    const bh = btnH ?? this.launchBtn.height;

    const cueInWindow = this.findNearestCueInWindow() !== null;

    // LAUNCH button
    this.launchBtnBg.clear();
    this.launchBtnBg.fillStyle(cueInWindow ? 0xffe066 : 0xffbe33, 1);
    this.launchBtnBg.fillRoundedRect(-lw / 2, -bh / 2, lw, bh, 11);
    this.launchBtnBg.lineStyle(cueInWindow ? 3 : 2, 0xfff8dc, 0.95);
    this.launchBtnBg.strokeRoundedRect(-lw / 2, -bh / 2, lw, bh, 11);

    // SHIELD button
    this.shieldBtnBg.clear();
    const shieldReady = !this.shieldActive && this.shieldCooldown <= 0;
    this.shieldBtnBg.fillStyle(
      this.shieldActive ? 0x18a6d6 : shieldReady ? 0x164a78 : 0x162242,
      0.95
    );
    this.shieldBtnBg.fillRoundedRect(-pw / 2, -bh / 2, pw, bh, 10);
    this.shieldBtnBg.lineStyle(2, this.shieldActive ? 0x9ef0ff : shieldReady ? 0x4cc9ff : 0x465880, 0.9);
    this.shieldBtnBg.strokeRoundedRect(-pw / 2, -bh / 2, pw, bh, 10);

    if (this.shieldActive) {
      this.shieldBtnText.setText(`SHIELD\n${this.shieldTimer.toFixed(1)}s`);
    } else if (this.shieldCooldown > 0) {
      this.shieldBtnText.setText(`SHIELD\n${Math.ceil(this.shieldCooldown)}s`);
    } else {
      this.shieldBtnText.setText(this.windWarning || this.windActive ? 'SHIELD!\n[Q]' : 'SHIELD\n[Q]');
    }

    // OVERLOAD button
    this.overloadBtnBg.clear();
    const ovReady = !this.overloadActive && this.overloadCharge >= 50;
    this.overloadBtnBg.fillStyle(
      this.overloadActive ? 0x8f2be0 : ovReady ? 0x4b1d80 : 0x1d173b,
      0.95
    );
    this.overloadBtnBg.fillRoundedRect(-pw / 2, -bh / 2, pw, bh, 10);

    // Charge bar fill along bottom of button
    const fillFrac = this.overloadActive
      ? Phaser.Math.Clamp(this.overloadTimer / 6.0, 0, 1)
      : Phaser.Math.Clamp(this.overloadCharge / 100, 0, 1);
    this.overloadBtnBg.fillStyle(this.overloadActive ? 0xff94f8 : 0xc06bff, 0.85);
    this.overloadBtnBg.fillRoundedRect(-pw / 2 + 4, bh / 2 - 9, (pw - 8) * fillFrac, 5, 3);

    this.overloadBtnBg.lineStyle(2, this.overloadActive ? 0xffccff : ovReady ? 0xd98cff : 0x554780, 0.9);
    this.overloadBtnBg.strokeRoundedRect(-pw / 2, -bh / 2, pw, bh, 10);

    if (this.overloadActive) {
      this.overloadBtnText.setText(`SLOW\n${this.overloadTimer.toFixed(1)}s`);
    } else {
      this.overloadBtnText.setText(ovReady ? `OVERLOAD\n[E] ${Math.floor(this.overloadCharge)}%` : `PRISM\n${Math.floor(this.overloadCharge)}%`);
    }
  }

  private drawRhythmTrack(): void {
    const { w, trackY, targetX, compact } = this.layout;
    const railH = compact ? 38 : 48;
    const g = this.trackGfx;
    g.clear();

    // Translucent midnight rail
    g.fillStyle(0x0a1130, 0.56);
    g.fillRoundedRect(targetX - 42, trackY - railH / 2, w - (targetX - 42) + 20, railH, 22);
    g.lineStyle(1.5, 0x4b63a6, 0.55);
    g.strokeRoundedRect(targetX - 42, trackY - railH / 2, w - (targetX - 42) + 20, railH, 22);

    // Center rhythm guide line
    g.lineStyle(1, 0x6c88d4, 0.25);
    g.lineBetween(targetX, trackY, w, trackY);

    // Target launch reticle ring
    const cueInWindow = this.findNearestCueInWindow() !== null;
    const pulse = 1 + Math.sin(this.realTime * 7.5) * 0.08;
    const radius = (compact ? 22 : 27) * (cueInWindow ? pulse : 1);

    g.fillStyle(cueInWindow ? 0xffd24d : 0x16224a, cueInWindow ? 0.28 : 0.75);
    g.fillCircle(targetX, trackY, radius);
    g.lineStyle(cueInWindow ? 3.5 : 2.5, cueInWindow ? 0xffe47a : 0x89a8f5, 0.95);
    g.strokeCircle(targetX, trackY, radius);
    g.lineStyle(1.5, 0xffffff, 0.5);
    g.strokeCircle(targetX, trackY, radius * 0.55);
  }

  private selectSalt(saltId: SaltId, silent: boolean): void {
    this.packedSalt = saltId;
    const salt = SALT_MAP[saltId];
    this.packedGlow.setTint(salt.colorNum);
    this.packedLabel.setText(`${salt.symbol} · ${salt.wavelengthNm}nm`);
    this.packedLabel.setColor(salt.hex);
    this.redrawSaltJars();

    if (!silent) {
      this.setPyroPose(1, 'pack', 0.35);
      audio.playSfx(this, 'sfx_pack', 0.55, (METAL_SALTS.indexOf(salt) - 3) * 65);
    }
    this.pushStateSnapshot();
  }

  private setPyroPose(frame: number, poseName: string, duration: number): void {
    this.pyro.setFrame(frame);
    this.currentPose = poseName;
    this.poseTimer = duration;
  }

  private tryActivateShield(): void {
    if (this.shieldActive || this.shieldCooldown > 0) return;
    this.shieldActive = true;
    this.shieldTimer = 5.2;
    this.shieldCooldown = 10.0;
    audio.playSfx(this, 'sfx_shield', 0.68);
    this.showFeedback('ATMOSPHERIC SHIELD ACTIVE!', '#7cebff');
    this.redrawActionButtons();
    this.pushStateSnapshot();
  }

  private tryActivateOverload(): void {
    if (this.overloadActive || this.overloadCharge < 50) return;
    this.overloadActive = true;
    this.overloadTimer = 6.0;
    this.overloadCharge = Math.max(0, this.overloadCharge - 50);
    audio.playSfx(this, 'sfx_overload', 0.72);
    audio.setOverloadRate(true);
    this.showFeedback('SPECTRA OVERLOAD! TIME SLOWED', '#f0a6ff');
    this.redrawActionButtons();
    this.pushStateSnapshot();
  }

  private findNearestCueInWindow(): FestivalCue | null {
    let best: FestivalCue | null = null;
    let bestDist = Infinity;
    for (const cue of this.cues) {
      if (cue.resolved) continue;
      const dist = Math.abs(cue.targetTime - this.simTime);
      if (dist <= 0.65 && dist < bestDist) {
        best = cue;
        bestDist = dist;
      }
    }
    return best;
  }

  private tryLaunchRocket(): void {
    const salt = SALT_MAP[this.packedSalt];
    const cue = this.findNearestCueInWindow();

    this.setPyroPose(2, 'launch', 0.42);
    audio.playSfx(this, 'sfx_launch', 0.65);

    // Recoil mortar subtly
    this.tweens.add({
      targets: this.mortar,
      scaleY: this.mortar.scaleY * 0.86,
      duration: 75,
      yoyo: true,
    });

    if (!cue) {
      // Freestyle launch into night sky (still shows real flame test & spectrum!)
      this.spawnRocket(salt, 'GOOD', false);
      this.showFeedback(`${salt.symbol} TEST LAUNCH (${salt.wavelengthNm}nm)`, salt.hex);
      return;
    }

    cue.resolved = true;
    this.actCuesResolved++;
    this.totalCuesResolved++;
    this.removeCueVisual(cue.id);

    const diff = Math.abs(cue.targetTime - this.simTime);
    const isCorrectSalt = cue.saltId === this.packedSalt;
    const isDrifted = this.windActive && !this.shieldActive;

    if (!isCorrectSalt) {
      const expected = SALT_MAP[cue.saltId];
      cue.result = 'WRONG';
      this.combo = 0;
      this.missCount++;
      this.lives = Math.max(0, this.lives - 1);
      audio.playSfx(this, 'sfx_miss', 0.62);
      this.spawnRocket(salt, 'WRONG', isDrifted);
      this.showFeedback(
        `WRONG SALT! Needed ${expected.symbol} (${expected.colorName} ${expected.wavelengthNm}nm)`,
        '#ff6b7a'
      );
      this.checkGameOverOrActAdvance();
      this.updateHudTexts();
      this.pushStateSnapshot();
      return;
    }

    let grade: TimingGrade = 'GOOD';
    let basePts = 140;
    if (diff <= 0.18) {
      grade = 'PERFECT';
      basePts = 300;
      this.perfectCount++;
      this.setPyroPose(3, 'celebrate', 0.55);
    } else if (diff <= 0.38) {
      grade = 'GREAT';
      basePts = 220;
      this.greatCount++;
    } else {
      grade = 'GOOD';
      basePts = 150;
      this.goodCount++;
    }

    if (isDrifted) {
      grade = 'DRIFTED';
      basePts = Math.round(basePts * 0.45);
      this.combo = 0;
    } else {
      this.combo++;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.overloadCharge = Math.min(100, this.overloadCharge + (grade === 'PERFECT' ? 16 : 11));
      if (this.combo > 0 && this.combo % 3 === 0) {
        audio.playSfx(this, 'sfx_combo', 0.6);
      }
    }

    const mult = this.getMultiplier();
    const shieldBonus = this.windActive && this.shieldActive ? 60 : 0;
    const overloadBonus = this.overloadActive ? 1.5 : 1.0;
    const gained = Math.round((basePts * mult + shieldBonus) * overloadBonus);
    this.score += gained;
    cue.result = grade;

    this.spawnRocket(salt, grade, isDrifted);

    if (isDrifted) {
      this.showFeedback(`WIND DRIFT! +${gained}  (Deploy Shield [Q])`, '#8ad8ff');
    } else {
      const shieldTag = shieldBonus > 0 ? ' +SHIELD' : '';
      this.showFeedback(`${grade}! +${gained}${shieldTag}`, salt.hex);
    }

    this.checkGameOverOrActAdvance();
    this.updateHudTexts();
    this.pushStateSnapshot();
  }

  private getMultiplier(): number {
    return Math.min(5, 1 + Math.floor(this.combo / 3));
  }

  private spawnRocket(salt: MetalSalt, grade: TimingGrade, drifted: boolean): void {
    const startX = this.layout.mortarX;
    const startY = this.layout.mortarY - 68 * this.layout.bargeScale;
    const targetY = Phaser.Math.FloatBetween(
      this.layout.h * 0.16,
      this.layout.h * 0.34
    );
    const maxAge = 0.56;
    const targetX = drifted
      ? Math.min(this.layout.w - 80, startX + Phaser.Math.FloatBetween(260, 390))
      : Phaser.Math.FloatBetween(this.layout.w * 0.28, this.layout.w * 0.68);

    const vx = (targetX - startX) / maxAge;
    const vy = (targetY - startY) / maxAge;

    const sprite = this.add
      .image(startX, startY, 'spark_star')
      .setTint(salt.colorNum)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(0.95)
      .setDepth(13);

    this.rockets.push({
      salt,
      x: startX,
      y: startY,
      vx,
      vy,
      targetY,
      age: 0,
      maxAge,
      drifted,
      grade,
      sprite,
      trailTimer: 0,
    });
  }

  private detonateRocket(rocket: ActiveRocket): void {
    const { x, y, salt, grade, drifted } = rocket;
    const isStrong = grade === 'PERFECT' || grade === 'GREAT';
    const outerCount = grade === 'WRONG' ? 20 : isStrong ? 48 : 34;
    const innerCount = grade === 'WRONG' ? 10 : 20;

    audio.playSfx(this, 'sfx_boom', grade === 'WRONG' ? 0.35 : 0.72, Phaser.Math.Between(-90, 90));

    // Dismiss act intro banner early if player starts firing right away
    if (this.actBanner.alpha > 0.1) {
      this.tweens.killTweensOf(this.actBanner);
      this.tweens.add({ targets: this.actBanner, alpha: 0, duration: 240 });
    }

    // Subtle sky flash & radiant bloom halo at detonation center
    this.flashRect.setFillStyle(salt.colorNum, grade === 'WRONG' ? 0.08 : 0.2);
    this.tweens.add({
      targets: this.flashRect,
      alpha: 0,
      duration: 320,
    });
    const coreHalo = this.add
      .image(x, y, 'spark_glow')
      .setTint(salt.colorNum)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setScale(isStrong ? 2.4 : 1.8)
      .setAlpha(0.85)
      .setDepth(12);
    this.tweens.add({
      targets: coreHalo,
      scale: isStrong ? 4.2 : 3.2,
      alpha: 0,
      duration: 620,
      ease: 'Cubic.easeOut',
      onComplete: () => coreHalo.destroy(),
    });

    if (isStrong) {
      this.cameras.main.shake(110, 0.003);
    }

    // Outer chrysanthemum ring
    for (let i = 0; i < outerCount; i++) {
      const angle = (Math.PI * 2 * i) / outerCount + Phaser.Math.FloatBetween(-0.08, 0.08);
      const speed = Phaser.Math.FloatBetween(isStrong ? 125 : 95, isStrong ? 245 : 185);
      const sp = this.add
        .image(x, y, i % 3 === 0 ? 'spark_star' : 'spark_glow')
        .setTint(i % 4 === 0 ? salt.accentNum : salt.colorNum)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(isStrong ? 0.62 : 0.52)
        .setDepth(13);

      this.sparks.push({
        sprite: sp,
        vx: Math.cos(angle) * speed + (drifted ? 65 : 0),
        vy: Math.sin(angle) * speed - 22,
        gravity: 78,
        drag: 0.982,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(1.4, 2.2),
        baseScale: isStrong ? 0.62 : 0.52,
        twinkle: i % 2 === 0,
      });
    }

    // Inner bright strobe core
    for (let i = 0; i < innerCount; i++) {
      const angle = (Math.PI * 2 * i) / innerCount;
      const speed = Phaser.Math.FloatBetween(40, 105);
      const sp = this.add
        .image(x, y, 'spark_star')
        .setTint(0xffffff)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setScale(0.46)
        .setDepth(14);

      this.sparks.push({
        sprite: sp,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 36,
        drag: 0.97,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.75, 1.15),
        baseScale: 0.46,
        twinkle: true,
      });
    }

    // Spawn Quantum Spectral Barcode Callout beside the burst!
    this.spawnSpectralCallout(x, y, salt);
  }

  private spawnSpectralCallout(burstX: number, burstY: number, salt: MetalSalt): void {
    // Keep 1 callout on compact screens, max 2 cleanly separated on desktop
    const maxCallouts = this.layout.compact ? 1 : 2;
    while (this.callouts.length >= maxCallouts) {
      const oldest = this.callouts.shift();
      oldest?.container.destroy();
    }

    const cardW = this.layout.compact ? 236 : 272;
    const cardH = this.layout.compact ? 74 : 84;
    const cx = Phaser.Math.Clamp(burstX + 60, cardW * 0.5 + 16, this.layout.w - cardW * 0.5 - 16);
    const cy = Phaser.Math.Clamp(
      burstY,
      (this.layout.compact ? 58 : 66) + cardH * 0.5,
      this.layout.trackY - cardH * 0.5 - 26
    );

    const cont = this.add.container(cx, cy).setDepth(18);
    const bg = this.add.graphics();
    bg.fillStyle(0x070d24, 0.9);
    bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
    bg.lineStyle(1.8, salt.colorNum, 0.92);
    bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);

    // Header: Element + Color + nm
    const title = this.add
      .text(-cardW / 2 + 12, -cardH / 2 + 9, `${salt.symbol} · ${salt.colorName.toUpperCase()} (${salt.wavelengthNm} nm)`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: this.layout.compact ? '12px' : '13.5px',
        fontStyle: 'bold',
        color: salt.hex,
      })
      .setOrigin(0, 0);

    // Quantum jump equation (fits comfortably inside cardW)
    const jump = this.add
      .text(-cardW / 2 + 12, -cardH / 2 + (this.layout.compact ? 26 : 29), `ΔE = hf | ${salt.quantumJump} (${salt.deltaEv})`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: this.layout.compact ? '10px' : '11px',
        color: '#dbe8ff',
      })
      .setOrigin(0, 0);

    // Spectral Barcode Strip (400nm - 700nm)
    const barW = cardW - 24;
    const barH = this.layout.compact ? 16 : 20;
    const barX = -cardW / 2 + 12;
    const barY = cardH / 2 - barH - 9;

    bg.fillStyle(0x03050d, 1);
    bg.fillRect(barX, barY, barW, barH);
    bg.lineStyle(1, 0x3b4d7d, 0.8);
    bg.strokeRect(barX, barY, barW, barH);

    // Draw each characteristic emission line
    for (const nm of salt.spectralLines) {
      const frac = Phaser.Math.Clamp((nm - 390) / 310, 0.03, 0.97);
      const lx = barX + frac * barW;
      const col = wavelengthToColorNum(nm);
      bg.fillStyle(col, 0.38);
      bg.fillRect(lx - 4, barY + 1, 8, barH - 2);
      bg.fillStyle(col, 1);
      bg.fillRect(lx - 1.5, barY + 1, 3, barH - 2);
    }

    cont.add([bg, title, jump]);
    cont.setScale(0.86);
    this.tweens.add({
      targets: cont,
      scale: 1,
      duration: 160,
      ease: 'Back.easeOut',
    });

    this.callouts.push({ container: cont, age: 0, maxAge: 3.1 });
  }

  private spawnNextCue(): void {
    const act = FESTIVAL_ACTS[this.actIndex];
    if (!act || this.actCuesSpawned >= act.cueCount) return;

    const saltId = act.salts[Math.floor(Math.random() * act.salts.length)];
    const cue: FestivalCue = {
      id: this.nextCueId++,
      saltId,
      spawnTime: this.simTime,
      targetTime: this.simTime + act.travelTimeSec,
      resolved: false,
      isFinale: this.actIndex === FESTIVAL_ACTS.length - 1 && this.actCuesSpawned === act.cueCount - 1,
    };

    this.cues.push(cue);
    this.actCuesSpawned++;
    this.createCueVisual(cue);

    // Occasional double-shell rhythmic burst in Acts 2 & 3
    if (
      this.actCuesSpawned < act.cueCount &&
      Math.random() < act.doubleShellChance
    ) {
      this.nextSpawnTime = this.simTime + act.baseIntervalSec * 0.62;
    } else {
      this.nextSpawnTime = this.simTime + act.baseIntervalSec;
    }
  }

  private createCueVisual(cue: FestivalCue): void {
    const salt = SALT_MAP[cue.saltId];
    const compact = this.layout.compact;
    const pw = compact ? 108 : 130;
    const ph = compact ? 36 : 44;

    const cont = this.add.container(this.layout.spawnX, this.layout.trackY);
    const bg = this.add.graphics();
    bg.fillStyle(0x0d173d, 0.96);
    bg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, ph / 2);
    bg.lineStyle(2.2, salt.colorNum, 0.98);
    bg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, ph / 2);

    // Glowing color orb
    bg.fillStyle(salt.colorNum, 1);
    bg.fillCircle(-pw / 2 + 18, 0, compact ? 9 : 11);
    bg.fillStyle(0xffffff, 0.55);
    bg.fillCircle(-pw / 2 + 15, -3, compact ? 3 : 3.5);

    const colorLabel = this.add
      .text(-pw / 2 + 34, compact ? -6 : -8, salt.colorName.toUpperCase(), {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '10.5px' : '12px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0, 0.5);

    const nmLabel = this.add
      .text(-pw / 2 + 34, compact ? 7 : 9, `${salt.wavelengthNm} nm`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '9.5px' : '11px',
        color: salt.hex,
      })
      .setOrigin(0, 0.5);

    cont.add([bg, colorLabel, nmLabel]);
    this.cueLayer.add(cont);
    this.cueVisuals.set(cue.id, cont);
  }

  private removeCueVisual(cueId: number): void {
    const vis = this.cueVisuals.get(cueId);
    if (vis) {
      vis.destroy();
      this.cueVisuals.delete(cueId);
    }
  }

  private showFeedback(msg: string, colorHex: string): void {
    this.feedbackText.setText(msg);
    this.feedbackText.setColor(colorHex);
    this.feedbackText.setAlpha(1);
    this.feedbackText.setY(this.layout.trackY - (this.layout.compact ? 42 : 54));
    this.tweens.killTweensOf(this.feedbackText);
    this.tweens.add({
      targets: this.feedbackText,
      y: this.feedbackText.y - 18,
      alpha: 0,
      duration: 1250,
      ease: 'Cubic.easeOut',
    });
  }

  private showActBanner(title: string, subtitle: string): void {
    this.actBanner.setText(`${title}\n${subtitle}`);
    this.actBanner.setAlpha(1);
    this.tweens.killTweensOf(this.actBanner);
    this.tweens.add({
      targets: this.actBanner,
      alpha: 0,
      delay: 1900,
      duration: 700,
    });
  }

  private updateHudTexts(): void {
    const act = FESTIVAL_ACTS[this.actIndex] ?? FESTIVAL_ACTS[FESTIVAL_ACTS.length - 1];
    const roman = ['I', 'II', 'III'][this.actIndex] ?? 'III';
    this.actText.setText(`ACT ${roman} / III`);
    this.progressText.setText(`${this.actCuesResolved} / ${act.cueCount} SHELLS`);
    this.scoreText.setText(`SCORE ${this.score.toLocaleString()}`);

    const mult = this.getMultiplier();
    this.comboText.setText(this.combo >= 2 ? `COMBO ${this.combo} (x${mult})` : `x${mult}`);
    this.comboText.setColor(mult >= 4 ? '#ff80f5' : mult >= 2 ? '#ffd94d' : '#a8c0eb');

    const filled = '★'.repeat(Math.max(0, this.lives));
    const empty = '☆'.repeat(Math.max(0, 5 - this.lives));
    this.hypeText.setText(`HYPE ${filled}${empty}`);
    this.hypeText.setColor(this.lives <= 1 ? '#ff5468' : '#ffd95a');
  }

  private checkGameOverOrActAdvance(): void {
    if (this.ended) return;

    if (this.lives <= 0) {
      this.finishShow(false);
      return;
    }

    const act = FESTIVAL_ACTS[this.actIndex];
    if (act && this.actCuesResolved >= act.cueCount) {
      if (this.actIndex + 1 < FESTIVAL_ACTS.length) {
        this.actIndex++;
        this.actCuesSpawned = 0;
        this.actCuesResolved = 0;
        this.actTransitionTimer = 2.4;
        this.nextSpawnTime = this.simTime + 2.6;
        this.nextWindTime = this.simTime + FESTIVAL_ACTS[this.actIndex].windIntervalSec * 0.75;
        this.lives = Math.min(5, this.lives + 1); // Restore 1 hype star between acts
        this.setPyroPose(3, 'celebrate', 0.9);
        audio.playSfx(this, 'sfx_combo', 0.75);
        this.redrawSaltJars();
        this.showActBanner(
          FESTIVAL_ACTS[this.actIndex].title,
          FESTIVAL_ACTS[this.actIndex].subtitle
        );
      } else {
        // Completed all 3 acts! Brief delay to enjoy final burst then transition to SummaryScene
        this.ended = true;
        this.time.delayedCall(1600, () => this.finishShow(true));
      }
    }
  }

  private finishShow(completedShow: boolean): void {
    this.ended = true;
    audio.setOverloadRate(false);

    const totalAttempted = Math.max(1, this.totalCuesResolved);
    const hits = this.perfectCount + this.greatCount + this.goodCount;
    const accuracy = Math.round((hits / totalAttempted) * 100);
    const trophy = computeTrophyTier(this.score, accuracy, completedShow);

    const prevHigh = getCachedSave().highScore;
    const finalHigh = Math.max(prevHigh, this.score);

    void persistSave({
      highScore: finalHigh,
      bestAccuracy: accuracy,
      bestTrophy: trophy,
    });

    const summary: ShowSummaryData = {
      score: this.score,
      highScore: finalHigh,
      accuracy,
      maxCombo: this.maxCombo,
      perfectCount: this.perfectCount,
      greatCount: this.greatCount,
      goodCount: this.goodCount,
      missCount: this.missCount,
      totalCues: this.totalCuesResolved,
      actsCompleted: completedShow ? FESTIVAL_ACTS.length : this.actIndex,
      completedShow,
      trophy,
    };

    this.scene.start('SummaryScene', summary);
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.pollHardwareGamepad();
    this.stepSimulation(dt);
  }

  private pollHardwareGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number): boolean => pressed(idx) && !this.prevPadButtons[idx];

    if (!this.refOpen && !this.ended) {
      if (justPressed(0)) this.tryLaunchRocket(); // A
      if (justPressed(1) || justPressed(2)) this.tryActivateShield(); // B or X
      if (justPressed(3)) this.tryActivateOverload(); // Y
      if (justPressed(4) || justPressed(14)) {
        // LB / D-left
        const cur = METAL_SALTS.findIndex((s) => s.id === this.packedSalt);
        const next = (cur - 1 + METAL_SALTS.length) % METAL_SALTS.length;
        this.selectSalt(METAL_SALTS[next].id, false);
      }
      if (justPressed(5) || justPressed(15)) {
        // RB / D-right
        const cur = METAL_SALTS.findIndex((s) => s.id === this.packedSalt);
        const next = (cur + 1) % METAL_SALTS.length;
        this.selectSalt(METAL_SALTS[next].id, false);
      }
    }

    this.prevPadButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  private stepSimulation(dt: number): void {
    if (this.paused || this.refOpen) return;

    this.realTime += dt;
    const timeScale = this.overloadActive ? 0.45 : 1.0;
    const scaledDt = dt * timeScale;
    this.simTime += scaledDt;

    // Gentle side-scrolling harbor & barge bob
    this.bgTile.tilePositionX += (this.windActive ? 42 : 16) * scaledDt;
    const bobDelta =
      Math.sin(this.realTime * 2.1) * 3.0 - Math.sin((this.realTime - dt) * 2.1) * 3.0;
    this.barge.y += bobDelta;
    this.pyro.y += bobDelta;
    this.mortar.y += bobDelta;
    this.packedGlow.y += bobDelta;
    this.packedLabel.y += bobDelta;
    this.packedGlow.setAlpha(0.55 + Math.sin(this.realTime * 6) * 0.2);

    // Reset pyrotechnician pose after action timer
    if (this.poseTimer > 0) {
      this.poseTimer -= dt;
      if (this.poseTimer <= 0) {
        this.pyro.setFrame(0);
        this.currentPose = 'idle';
      }
    }

    // Timers for Shield & Overload
    if (this.shieldActive) {
      this.shieldTimer -= dt;
      if (this.shieldTimer <= 0) {
        this.shieldActive = false;
        this.shieldTimer = 0;
      }
    } else if (this.shieldCooldown > 0) {
      this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);
    }

    if (this.overloadActive) {
      this.overloadTimer -= dt;
      if (this.overloadTimer <= 0) {
        this.overloadActive = false;
        this.overloadTimer = 0;
        audio.setOverloadRate(false);
      }
    }

    // Wind gust scheduling
    if (!this.ended) {
      const act = FESTIVAL_ACTS[this.actIndex];
      if (!this.windActive && !this.windWarning && this.simTime >= this.nextWindTime) {
        if (Math.random() < act.windChance) {
          this.windWarning = true;
          this.windTimer = 1.65;
          this.windBanner.setText('HARBOR WIND GUST INCOMING — DEPLOY SHIELD [Q]!');
          this.windBanner.setVisible(true);
        } else {
          this.nextWindTime = this.simTime + act.windIntervalSec * 0.7;
        }
      } else if (this.windWarning) {
        this.windTimer -= dt;
        if (this.windTimer <= 0) {
          this.windWarning = false;
          this.windActive = true;
          this.windTimer = 4.6;
          audio.playSfx(this, 'sfx_wind', 0.55);
          this.windBanner.setText(
            this.shieldActive
              ? 'WIND GUST DEFLECTED BY ATMOSPHERIC SHIELD!'
              : 'WIND GUST ACTIVE — ROCKETS WILL DRIFT!'
          );
          this.seedWindStreaks();
        }
      } else if (this.windActive) {
        this.windTimer -= dt;
        this.windBanner.setText(
          this.shieldActive
            ? 'WIND GUST DEFLECTED BY ATMOSPHERIC SHIELD!'
            : 'WIND GUST ACTIVE — DEPLOY SHIELD [Q]!'
        );
        if (this.windTimer <= 0) {
          this.windActive = false;
          this.windBanner.setVisible(false);
          this.windStreaks = [];
          this.nextWindTime = this.simTime + act.windIntervalSec;
        }
      }
    }

    // Spawn rhythm cues
    if (!this.ended) {
      if (this.actTransitionTimer > 0) {
        this.actTransitionTimer -= dt;
      } else if (this.simTime >= this.nextSpawnTime) {
        this.spawnNextCue();
      }
    }

    // Update active cues on track
    const act = FESTIVAL_ACTS[this.actIndex] ?? FESTIVAL_ACTS[0];
    const spanX = this.layout.spawnX - this.layout.targetX;

    for (const cue of this.cues) {
      if (cue.resolved) continue;
      const timeLeft = cue.targetTime - this.simTime;
      const progress = 1 - timeLeft / act.travelTimeSec;
      const x = this.layout.spawnX - progress * spanX;
      const vis = this.cueVisuals.get(cue.id);
      if (vis) {
        vis.setPosition(x, this.layout.trackY);
        const inWindow = Math.abs(timeLeft) <= 0.45;
        vis.setScale(inWindow ? 1.08 + Math.sin(this.realTime * 14) * 0.04 : 1.0);
      }

      // Missed cue past target window
      if (timeLeft < -0.68) {
        cue.resolved = true;
        cue.result = 'MISSED';
        this.actCuesResolved++;
        this.totalCuesResolved++;
        this.missCount++;
        this.combo = 0;
        this.lives = Math.max(0, this.lives - 1);
        this.removeCueVisual(cue.id);
        audio.playSfx(this, 'sfx_miss', 0.5);
        const expected = SALT_MAP[cue.saltId];
        this.showFeedback(`MISSED! ${expected.symbol} = ${expected.colorName}`, '#ff6b7a');
        this.checkGameOverOrActAdvance();
      }
    }

    // Update rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.age += dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.sprite.setPosition(r.x, r.y);
      r.sprite.setAngle(r.age * 420);

      // Rocket ascending trail sparks
      r.trailTimer -= dt;
      if (r.trailTimer <= 0) {
        r.trailTimer = 0.028;
        const tsp = this.add
          .image(r.x, r.y, 'spark_glow')
          .setTint(r.salt.accentNum)
          .setBlendMode(Phaser.BlendModes.ADD)
          .setScale(0.24)
          .setDepth(12);
        this.sparks.push({
          sprite: tsp,
          vx: Phaser.Math.FloatBetween(-18, 18),
          vy: Phaser.Math.FloatBetween(15, 45),
          gravity: 30,
          drag: 0.94,
          life: 0,
          maxLife: 0.3,
          baseScale: 0.24,
          twinkle: false,
        });
      }

      if (r.age >= r.maxAge) {
        r.sprite.destroy();
        this.rockets.splice(i, 1);
        this.detonateRocket(r);
      }
    }

    // Update firework sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.sprite.destroy();
        this.sparks.splice(i, 1);
        continue;
      }
      s.vy += s.gravity * dt;
      s.vx *= s.drag;
      s.vy *= s.drag;
      s.sprite.x += s.vx * dt;
      s.sprite.y += s.vy * dt;
      const frac = s.life / s.maxLife;
      const twinkleAlpha = s.twinkle ? 0.72 + Math.sin(this.realTime * 28 + i) * 0.28 : 1;
      s.sprite.setAlpha((1 - frac) * twinkleAlpha);
      s.sprite.setScale(s.baseScale * (1 - frac * 0.55));
    }

    // Update spectral callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.age += dt;
      if (c.age >= c.maxAge) {
        c.container.destroy();
        this.callouts.splice(i, 1);
        continue;
      }
      if (c.age > c.maxAge - 0.55) {
        c.container.setAlpha((c.maxAge - c.age) / 0.55);
      }
    }

    // Render dynamic VFX overlays
    this.drawRhythmTrack();
    this.drawShieldAndWind(dt);
    this.drawOverloadVignette();
    this.redrawActionButtons();
    this.updateHudTexts();
    this.pushStateSnapshot();
  }

  private seedWindStreaks(): void {
    this.windStreaks = [];
    for (let i = 0; i < 16; i++) {
      this.windStreaks.push({
        x: Phaser.Math.FloatBetween(0, this.layout.w),
        y: Phaser.Math.FloatBetween(64, this.layout.h - this.layout.workbenchH - 40),
        len: Phaser.Math.FloatBetween(70, 170),
        speed: Phaser.Math.FloatBetween(460, 740),
        alpha: Phaser.Math.FloatBetween(0.28, 0.62),
      });
    }
  }

  private drawShieldAndWind(dt: number): void {
    // Atmospheric Shield Dome
    this.shieldGfx.clear();
    if (this.shieldActive) {
      const cx = this.layout.bargeX + 24 * this.layout.bargeScale;
      const cy = this.layout.bargeY - 10;
      const rx = 185 * this.layout.bargeScale;
      const ry = 215 * this.layout.bargeScale;
      const pulse = 0.22 + Math.sin(this.realTime * 6) * 0.06;

      this.shieldGfx.fillStyle(0x45d9ff, pulse * 0.65);
      this.shieldGfx.slice(cx, cy, rx, Math.PI, 0, false);
      this.shieldGfx.fillPath();

      this.shieldGfx.lineStyle(3, 0x8ef2ff, 0.88);
      this.shieldGfx.beginPath();
      this.shieldGfx.arc(cx, cy, rx, Math.PI, 0, false);
      this.shieldGfx.strokePath();

      this.shieldGfx.lineStyle(1.5, 0xffe485, 0.55);
      this.shieldGfx.beginPath();
      this.shieldGfx.arc(cx, cy, rx * 0.92, Math.PI, 0, false);
      this.shieldGfx.strokePath();

      // Subtle vertical launch corridor shield glow
      this.shieldGfx.lineStyle(2, 0x6ce8ff, 0.3);
      this.shieldGfx.lineBetween(cx - rx * 0.45, cy - ry * 0.7, cx - rx * 0.45, 58);
      this.shieldGfx.lineBetween(cx + rx * 0.55, cy - ry * 0.7, cx + rx * 0.55, 58);
    }

    // Wind streaks
    this.windGfx.clear();
    if (this.windActive) {
      for (const st of this.windStreaks) {
        st.x += st.speed * dt;
        if (st.x - st.len > this.layout.w) {
          st.x = -20;
          st.y = Phaser.Math.FloatBetween(64, this.layout.h - this.layout.workbenchH - 40);
        }
        this.windGfx.lineStyle(2.2, this.shieldActive ? 0x9ef0ff : 0xd6eeff, st.alpha);
        this.windGfx.lineBetween(st.x - st.len, st.y, st.x, st.y - 6);
      }
    }
  }

  private drawOverloadVignette(): void {
    this.overloadGfx.clear();
    if (!this.overloadActive) return;
    const { w, h } = this.layout;
    const pulse = 0.14 + Math.sin(this.realTime * 5) * 0.05;
    this.overloadGfx.lineStyle(10, 0xd47dff, pulse + 0.18);
    this.overloadGfx.strokeRect(5, 5, w - 10, h - 10);
    this.overloadGfx.fillStyle(0x6d1fc2, pulse * 0.55);
    this.overloadGfx.fillRect(0, 0, w, h);
  }

  private pushStateSnapshot(): void {
    const totalAttempted = Math.max(1, this.totalCuesResolved);
    const hits = this.perfectCount + this.greatCount + this.goodCount;
    const accuracy = this.totalCuesResolved === 0 ? 100 : Math.round((hits / totalAttempted) * 100);

    syncWindowGameState({
      screen: this.ended ? 'gameover' : 'playing',
      score: this.score,
      lives: this.lives,
      combo: this.combo,
      multiplier: this.getMultiplier(),
      act: this.actIndex + 1,
      packedSalt: this.packedSalt,
      shieldActive: this.shieldActive,
      shieldCooldown: Math.round(this.shieldCooldown * 10) / 10,
      overloadActive: this.overloadActive,
      overloadCharge: Math.round(this.overloadCharge),
      windActive: this.windActive,
      cuesResolved: this.totalCuesResolved,
      cuesTotal: this.totalCuesPlanned,
      accuracy,
      player: {
        x: Math.round(this.pyro.x),
        y: Math.round(this.pyro.y),
        pose: this.currentPose,
      },
    });
  }
}
