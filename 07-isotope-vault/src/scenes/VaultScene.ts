import Phaser from 'phaser';
import { AudioManager } from '../audio';
import {
  VAULT_LEVELS,
  computeAverageAtomicMass,
  rebalanceAbundances,
} from '../data/levels';
import { isCoarsePointer, loadHighScore, saveHighScore } from '../platform';
import { GameScreen, GameStateSnapshot, VaultLevel } from '../types';

interface SliderRowUI {
  index: number;
  container: Phaser.GameObjects.Container;
  dot: Phaser.GameObjects.Arc;
  nameText: Phaser.GameObjects.Text;
  trackBg: Phaser.GameObjects.Rectangle;
  trackFill: Phaser.GameObjects.Rectangle;
  knob: Phaser.GameObjects.Arc;
  knobInner: Phaser.GameObjects.Arc;
  pctText: Phaser.GameObjects.Text;
  minusBtn: Phaser.GameObjects.Container;
  plusBtn: Phaser.GameObjects.Container;
  hitZone: Phaser.GameObjects.Zone;
  trackX: number;
  trackW: number;
}

interface FloatingParticle {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
  alphaStart: number;
}

export class VaultScene extends Phaser.Scene {
  // Game state
  private screen: GameScreen = 'title';
  private levelIndex = 0;
  private abundances: number[] = [];
  private score = 0;
  private bestScore = 0;
  private mistakes = 0;
  private levelMistakes = 0;
  private victory = false;

  // Timers & physics
  private elapsed = 0;
  private beamAngle = 0;
  private beamVelocity = 0;
  private lockRemaining = 0;
  private unlocking = false;
  private unlockTimer = 0;
  private activeSliderIndex = 0;
  private draggingSliderIndex = -1;
  private bubbleSpawnTimer = 0;
  private steamSpawnTimer = 0;
  private gamepadCooldown = 0;

  // Audio
  private audio!: AudioManager;

  // Background & Hero Stage Objects
  private bgImage!: Phaser.GameObjects.Image;
  private bgVignette!: Phaser.GameObjects.Rectangle;
  private radiochemist!: Phaser.GameObjects.Image;
  private visorGlow!: Phaser.GameObjects.Arc;

  // Periodic Vault Door
  private doorContainer!: Phaser.GameObjects.Container;
  private doorSprite!: Phaser.GameObjects.Image;
  private doorRingGlow!: Phaser.GameObjects.Arc;
  private doorAtomicNumText!: Phaser.GameObjects.Text;
  private doorSymbolText!: Phaser.GameObjects.Text;
  private doorNameText!: Phaser.GameObjects.Text;
  private doorTargetText!: Phaser.GameObjects.Text;
  private doorTolText!: Phaser.GameObjects.Text;
  private doorFlashOverlay!: Phaser.GameObjects.Arc;

  // Brass Balance Scale
  private scaleContainer!: Phaser.GameObjects.Container;
  private scaleBase!: Phaser.GameObjects.Image;
  private scaleNeedle!: Phaser.GameObjects.Rectangle;
  private scaleGraphics!: Phaser.GameObjects.Graphics;
  private leftPanContainer!: Phaser.GameObjects.Container;
  private leftWeightText!: Phaser.GameObjects.Text;
  private rightPanContainer!: Phaser.GameObjects.Container;
  private vialSprites: Phaser.GameObjects.Image[] = [];
  private vialGlows: Phaser.GameObjects.Arc[] = [];
  private vialLabels: Phaser.GameObjects.Text[] = [];
  private pivotLocalY = -115;
  private beamHalfSpan = 135;

  // Top HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Rectangle;
  private hudVaultText!: Phaser.GameObjects.Text;
  private hudElementText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteText!: Phaser.GameObjects.Text;

  // Bottom Control Console
  private consoleContainer!: Phaser.GameObjects.Container;
  private consoleBg!: Phaser.GameObjects.Rectangle;
  private consoleTrim!: Phaser.GameObjects.Rectangle;
  private sliderRows: SliderRowUI[] = [];
  private readoutBox!: Phaser.GameObjects.Rectangle;
  private readoutCurrentText!: Phaser.GameObjects.Text;
  private readoutTargetText!: Phaser.GameObjects.Text;
  private readoutDeltaText!: Phaser.GameObjects.Text;
  private readoutStatusText!: Phaser.GameObjects.Text;
  private calibrateBtn!: Phaser.GameObjects.Container;
  private calibrateBtnBg!: Phaser.GameObjects.Rectangle;
  private calibrateBtnFill!: Phaser.GameObjects.Rectangle;
  private calibrateBtnText!: Phaser.GameObjects.Text;

  // Steam Lock Banner & Unlock Banner
  private lockBanner!: Phaser.GameObjects.Container;
  private lockBannerBg!: Phaser.GameObjects.Rectangle;
  private lockBannerTitle!: Phaser.GameObjects.Text;
  private lockBannerHint!: Phaser.GameObjects.Text;
  private lockProgressBar!: Phaser.GameObjects.Rectangle;

  private unlockBanner!: Phaser.GameObjects.Container;
  private unlockBannerBg!: Phaser.GameObjects.Rectangle;
  private unlockBannerTitle!: Phaser.GameObjects.Text;
  private unlockBannerSub!: Phaser.GameObjects.Text;

  // Title & Victory Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private titleDim!: Phaser.GameObjects.Rectangle;
  private titleCard!: Phaser.GameObjects.Rectangle;
  private titleHeader!: Phaser.GameObjects.Text;
  private titleSub!: Phaser.GameObjects.Text;
  private titleDesc!: Phaser.GameObjects.Text;
  private titleHint!: Phaser.GameObjects.Text;
  private startBtn!: Phaser.GameObjects.Container;

  private victoryOverlay!: Phaser.GameObjects.Container;
  private victoryDim!: Phaser.GameObjects.Rectangle;
  private victoryCard!: Phaser.GameObjects.Rectangle;
  private victoryTitle!: Phaser.GameObjects.Text;
  private victoryStats!: Phaser.GameObjects.Text;
  private replayBtn!: Phaser.GameObjects.Container;

  // Particles
  private particleLayer!: Phaser.GameObjects.Container;
  private particles: FloatingParticle[] = [];

  // Cached layout geometry
  private layoutW = 1280;
  private layoutH = 720;
  private consoleTop = 500;
  private consoleH = 212;
  private stageScale = 1;

  // Keyboard bindings
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;

  constructor() {
    super({ key: 'VaultScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.levelIndex = 0;
    this.abundances = [...VAULT_LEVELS[0].initialAbundances];
    this.score = 0;
    this.mistakes = 0;
    this.levelMistakes = 0;
    this.victory = false;
    this.elapsed = 0;
    this.beamAngle = 0;
    this.beamVelocity = 0;
    this.lockRemaining = 0;
    this.unlocking = false;
    this.unlockTimer = 0;
    this.activeSliderIndex = 0;
    this.draggingSliderIndex = -1;
    this.bubbleSpawnTimer = 0;
    this.steamSpawnTimer = 0;
    this.particles = [];
    this.sliderRows = [];
    this.vialSprites = [];
    this.vialGlows = [];
    this.vialLabels = [];
  }

  public create(): void {
    this.audio = new AudioManager(this);
    this.createParticleTextures();

    // Hydrate best score asynchronously without blocking boot
    loadHighScore().then((val) => {
      this.bestScore = Math.max(this.bestScore, val);
      this.refreshHud();
    });

    this.buildBackground();
    this.buildHeroStage();
    this.buildParticlesLayer();
    this.buildTopHud();
    this.buildConsole();
    this.buildBanners();
    this.buildTitleOverlay();
    this.buildVictoryOverlay();

    this.loadLevel(0, false);
    this.layout(this.scale.width, this.scale.height);

    this.bindInputs();
    this.scale.on('resize', this.onResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize, this);
      this.audio.destroy();
    });

    this.syncWindowHandle();
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('particle_bubble')) {
      const tex = this.textures.createCanvas('particle_bubble', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(11, 11, 2, 16, 16, 14);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(0.55, 'rgba(255,255,255,0.55)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(16, 16, 14, 0, Math.PI * 2);
        ctx.fill();
        tex.refresh();
      }
    }

    if (!this.textures.exists('particle_steam')) {
      const tex = this.textures.createCanvas('particle_steam', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 6, 32, 32, 30);
        grad.addColorStop(0, 'rgba(232,248,252,0.88)');
        grad.addColorStop(0.55, 'rgba(180,224,232,0.45)');
        grad.addColorStop(1, 'rgba(140,190,200,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(32, 32, 30, 0, Math.PI * 2);
        ctx.fill();
        tex.refresh();
      }
    }
  }

  private buildBackground(): void {
    this.bgImage = this.add.image(0, 0, 'vault_lab_bg').setOrigin(0.5);
    this.bgVignette = this.add.rectangle(0, 0, 100, 100, 0x041318, 0.24).setOrigin(0.5);
  }

  private buildHeroStage(): void {
    // Forensic Radiochemist on the left flank
    this.radiochemist = this.add.image(0, 0, 'radiochemist').setOrigin(0.5, 1);
    this.visorGlow = this.add
      .circle(0, 0, 10, 0x3bf0ff, 0.35)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Periodic Vault Door
    this.doorContainer = this.add.container(0, 0);
    this.doorRingGlow = this.add
      .circle(0, 0, 128, 0x3bf0ff, 0.14)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.doorSprite = this.add.image(0, 0, 'vault_door').setOrigin(0.5);

    const doorCenterBacking = this.add
      .circle(0, 0, 74, 0x061920, 0.92)
      .setStrokeStyle(2.5, 0x3bf0ff, 0.85);

    this.doorAtomicNumText = this.add
      .text(0, -48, '6', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#8de9f5',
      })
      .setOrigin(0.5);

    this.doorSymbolText = this.add
      .text(0, -14, 'C', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '46px',
        color: '#ffffff',
        stroke: '#04141a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.doorNameText = this.add
      .text(0, 20, 'CARBON', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#f2c97d',
      })
      .setOrigin(0.5);

    this.doorTargetText = this.add
      .text(0, 41, '12.011', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        color: '#3bf0ff',
      })
      .setOrigin(0.5);

    this.doorTolText = this.add
      .text(0, 58, '±0.030 amu', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#9ad6df',
      })
      .setOrigin(0.5);

    this.doorFlashOverlay = this.add
      .circle(0, 0, 130, 0x52ffbe, 0)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.doorContainer.add([
      this.doorRingGlow,
      this.doorSprite,
      doorCenterBacking,
      this.doorAtomicNumText,
      this.doorSymbolText,
      this.doorNameText,
      this.doorTargetText,
      this.doorTolText,
      this.doorFlashOverlay,
    ]);

    // Brass Balance Scale
    this.scaleContainer = this.add.container(0, 0);
    this.scaleBase = this.add.image(0, 0, 'scale_base').setOrigin(0.5, 1);

    // Fulcrum indicator needle inside the dial
    this.scaleNeedle = this.add.rectangle(0, -18, 4, 34, 0x3bf0ff).setOrigin(0.5, 1);

    // Dynamic beam, chains, and pan plates drawn each frame
    this.scaleGraphics = this.add.graphics();

    // Left pan: Reference Target Weight
    this.leftPanContainer = this.add.container(-this.beamHalfSpan, -70);
    const weightPlate = this.add
      .rectangle(0, -24, 96, 44, 0x3a2b16)
      .setStrokeStyle(2.5, 0xe5b869);
    const weightCap = this.add
      .rectangle(0, -49, 44, 10, 0xc89a4b)
      .setStrokeStyle(1.5, 0xffe09c);
    const weightLbl = this.add
      .text(0, -34, 'TARGET', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        color: '#f2c97d',
      })
      .setOrigin(0.5);
    this.leftWeightText = this.add
      .text(0, -16, '12.011', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.leftPanContainer.add([weightCap, weightPlate, weightLbl, this.leftWeightText]);

    // Right pan: Isotope Vials cradle
    this.rightPanContainer = this.add.container(this.beamHalfSpan, -70);

    this.scaleContainer.add([
      this.scaleBase,
      this.scaleNeedle,
      this.scaleGraphics,
      this.leftPanContainer,
      this.rightPanContainer,
    ]);
  }

  private buildParticlesLayer(): void {
    this.particleLayer = this.add.container(0, 0);
  }

  private buildTopHud(): void {
    this.hudContainer = this.add.container(0, 0);

    this.hudBg = this.add
      .rectangle(0, 0, 1280, 46, 0x05151b, 0.86)
      .setOrigin(0, 0)
      .setStrokeStyle(1.5, 0x2c6d7a, 0.7);

    this.hudVaultText = this.add
      .text(80, 23, 'VAULT 1 / 6', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '17px',
        color: '#f2c97d',
      })
      .setOrigin(0, 0.5);

    this.hudElementText = this.add
      .text(640, 23, 'CARBON (C) • TARGET 12.011 amu', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#d8f6ff',
      })
      .setOrigin(0.5, 0.5);

    this.hudScoreText = this.add
      .text(1180, 23, 'SCORE 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#52ffbe',
      })
      .setOrigin(1, 0.5);

    // Mute toggle button (44x36 hit area)
    this.muteBtn = this.add.container(1240, 23);
    const muteBg = this.add
      .rectangle(0, 0, 44, 32, 0x0d2d37)
      .setStrokeStyle(1.5, 0xc89a4b);
    this.muteText = this.add
      .text(0, 0, 'SFX', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#f2c97d',
      })
      .setOrigin(0.5);
    this.muteBtn.add([muteBg, this.muteText]);
    this.muteBtn.setSize(44, 36);
    this.muteBtn.setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', () => {
      const muted = this.audio.toggleMute();
      this.muteText.setText(muted ? 'OFF' : 'SFX');
      this.muteText.setColor(muted ? '#ff7b7b' : '#f2c97d');
      if (!muted) this.audio.playUiClick();
    });

    this.hudContainer.add([
      this.hudBg,
      this.hudVaultText,
      this.hudElementText,
      this.hudScoreText,
      this.muteBtn,
    ]);
  }

  private buildConsole(): void {
    this.consoleContainer = this.add.container(0, 0);

    this.consoleBg = this.add
      .rectangle(0, 0, 1200, 200, 0x071a21, 0.94)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0xb88b43);

    this.consoleTrim = this.add
      .rectangle(0, 0, 1200, 5, 0xc89a4b, 0.85)
      .setOrigin(0, 0);

    // Right-side Spectrometer Readout & Calibrate Button
    this.readoutBox = this.add
      .rectangle(0, 0, 320, 100, 0x041116, 0.96)
      .setOrigin(0, 0)
      .setStrokeStyle(1.5, 0x2c7d8d);

    this.readoutCurrentText = this.add.text(0, 0, 'MIX: 12.502 amu', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '18px',
      color: '#ffffff',
    });

    this.readoutTargetText = this.add.text(0, 0, 'TGT: 12.011 amu', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '14px',
      color: '#9ad6df',
    });

    this.readoutDeltaText = this.add.text(0, 0, 'Δ +0.491 amu', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '14px',
      color: '#ffb83b',
    });

    this.readoutStatusText = this.add.text(0, 0, 'ADJUST MIXTURE', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '12px',
      color: '#9ad6df',
    });

    // Calibrate button
    this.calibrateBtn = this.add.container(0, 0);
    this.calibrateBtnBg = this.add
      .rectangle(0, 0, 300, 50, 0x13424d)
      .setStrokeStyle(2.5, 0xe5b869);
    this.calibrateBtnFill = this.add
      .rectangle(-150, 0, 0, 46, 0xb82e2e, 0.55)
      .setOrigin(0, 0.5);
    this.calibrateBtnText = this.add
      .text(0, 0, 'CALIBRATE VAULT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '19px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.calibrateBtn.add([
      this.calibrateBtnBg,
      this.calibrateBtnFill,
      this.calibrateBtnText,
    ]);
    this.calibrateBtn.setSize(300, 50);
    this.calibrateBtn.setInteractive({ useHandCursor: true });
    this.calibrateBtn.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.attemptCalibrate();
    });
    this.calibrateBtn.on('pointerover', () => {
      if (this.lockRemaining <= 0 && !this.unlocking) {
        this.calibrateBtnBg.setScale(1.02);
      }
    });
    this.calibrateBtn.on('pointerout', () => {
      this.calibrateBtnBg.setScale(1);
    });

    this.consoleContainer.add([
      this.consoleBg,
      this.consoleTrim,
      this.readoutBox,
      this.readoutCurrentText,
      this.readoutTargetText,
      this.readoutDeltaText,
      this.readoutStatusText,
      this.calibrateBtn,
    ]);
  }

  private buildBanners(): void {
    // Steam Lock Banner (shown during 3-second mistake lockout)
    this.lockBanner = this.add.container(0, 0).setVisible(false);
    this.lockBannerBg = this.add
      .rectangle(0, 0, 460, 68, 0x3b1014, 0.94)
      .setStrokeStyle(2.5, 0xff5a5a);
    this.lockBannerTitle = this.add
      .text(0, -14, 'STEAM OVERPRESSURE — DIALS LOCKED 3.0s', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        color: '#ffd1d1',
      })
      .setOrigin(0.5);
    this.lockBannerHint = this.add
      .text(0, 10, 'MIXTURE TOO HEAVY — INCREASE LIGHTER ISOTOPE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#ffb870',
      })
      .setOrigin(0.5);
    this.lockProgressBar = this.add
      .rectangle(-210, 27, 420, 5, 0xff5a5a)
      .setOrigin(0, 0.5);
    this.lockBanner.add([
      this.lockBannerBg,
      this.lockBannerTitle,
      this.lockBannerHint,
      this.lockProgressBar,
    ]);

    // Unlock Celebratory Banner
    this.unlockBanner = this.add.container(0, 0).setVisible(false);
    this.unlockBannerBg = this.add
      .rectangle(0, 0, 420, 74, 0x072b28, 0.95)
      .setStrokeStyle(2.5, 0x52ffbe);
    this.unlockBannerTitle = this.add
      .text(0, -13, 'VAULT CALIBRATED!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '24px',
        color: '#52ffbe',
      })
      .setOrigin(0.5);
    this.unlockBannerSub = this.add
      .text(0, 16, '+1000 PTS • UNLOCKING NEXT CHAMBER...', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#d8f6ff',
      })
      .setOrigin(0.5);
    this.unlockBanner.add([
      this.unlockBannerBg,
      this.unlockBannerTitle,
      this.unlockBannerSub,
    ]);
  }

  private buildTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0);

    this.titleDim = this.add
      .rectangle(0, 0, 1280, 720, 0x031015, 0.62)
      .setOrigin(0, 0)
      .setInteractive();

    this.titleCard = this.add
      .rectangle(0, 0, 560, 286, 0x071d25, 0.95)
      .setStrokeStyle(3, 0xd8a855);

    this.titleHeader = this.add
      .text(0, -88, 'ISOTOPE VAULT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '44px',
        color: '#f8e3b0',
        stroke: '#041217',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.titleSub = this.add
      .text(0, -42, 'MASS SPECTROMETER CALIBRATION', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#3bf0ff',
      })
      .setOrigin(0.5);

    this.titleDesc = this.add
      .text(
        0,
        6,
        'Mix natural isotope abundances to match the exact\naverage atomic mass printed on each periodic vault door.',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '16px',
          color: '#d8f6ff',
          align: 'center',
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5);

    const coarse = isCoarsePointer();
    this.titleHint = this.add
      .text(
        0,
        112,
        coarse
          ? 'Drag abundance sliders • Tap CALIBRATE VAULT'
          : 'Drag sliders or use Arrow Keys • Press ENTER to Calibrate',
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#95c7d1',
        }
      )
      .setOrigin(0.5);

    this.startBtn = this.add.container(0, 68);
    const btnBg = this.add
      .rectangle(0, 0, 260, 52, 0x114c59)
      .setStrokeStyle(2.5, 0x52ffbe);
    const btnTxt = this.add
      .text(0, 0, 'OPEN VAULT LAB', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '21px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.startBtn.add([btnBg, btnTxt]);
    this.startBtn.setSize(260, 52);
    this.startBtn.setInteractive({ useHandCursor: true });

    const triggerStart = () => {
      if (this.screen !== 'title') return;
      this.startGame();
    };
    this.startBtn.on('pointerdown', triggerStart);
    this.titleDim.on('pointerdown', triggerStart);

    this.titleOverlay.add([
      this.titleDim,
      this.titleCard,
      this.titleHeader,
      this.titleSub,
      this.titleDesc,
      this.startBtn,
      this.titleHint,
    ]);
  }

  private buildVictoryOverlay(): void {
    this.victoryOverlay = this.add.container(0, 0).setVisible(false);

    this.victoryDim = this.add
      .rectangle(0, 0, 1280, 720, 0x031015, 0.72)
      .setOrigin(0, 0)
      .setInteractive();

    this.victoryCard = this.add
      .rectangle(0, 0, 540, 290, 0x071d25, 0.96)
      .setStrokeStyle(3, 0x52ffbe);

    this.victoryTitle = this.add
      .text(0, -86, 'ALL VAULTS CALIBRATED!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '34px',
        color: '#52ffbe',
        stroke: '#041217',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.victoryStats = this.add
      .text(0, -4, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#e6f9ff',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    this.replayBtn = this.add.container(0, 92);
    const btnBg = this.add
      .rectangle(0, 0, 240, 50, 0x114c59)
      .setStrokeStyle(2.5, 0xf2c97d);
    const btnTxt = this.add
      .text(0, 0, 'CALIBRATE AGAIN', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.replayBtn.add([btnBg, btnTxt]);
    this.replayBtn.setSize(240, 50);
    this.replayBtn.setInteractive({ useHandCursor: true });

    const restart = () => {
      if (this.screen !== 'gameover') return;
      this.audio.playUiClick();
      this.startGame();
    };
    this.replayBtn.on('pointerdown', restart);

    this.victoryOverlay.add([
      this.victoryDim,
      this.victoryCard,
      this.victoryTitle,
      this.victoryStats,
      this.replayBtn,
    ]);
  }

  private bindInputs(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.draggingSliderIndex >= 0 && pointer.isDown) {
        this.updateSliderFromPointer(this.draggingSliderIndex, pointer.x);
      }
    });

    this.input.on('pointerup', () => {
      this.draggingSliderIndex = -1;
    });

    const kb = this.input.keyboard;
    if (kb) {
      this.cursors = kb.createCursorKeys();
      kb.on('keydown-ENTER', () => this.handleActionKey());
      kb.on('keydown-SPACE', () => this.handleActionKey());
      kb.on('keydown-UP', () => this.cycleActiveSlider(-1));
      kb.on('keydown-DOWN', () => this.cycleActiveSlider(1));
      kb.on('keydown-W', () => this.cycleActiveSlider(-1));
      kb.on('keydown-S', () => this.cycleActiveSlider(1));
      kb.on('keydown-M', () => {
        const muted = this.audio.toggleMute();
        this.muteText.setText(muted ? 'OFF' : 'SFX');
        this.muteText.setColor(muted ? '#ff7b7b' : '#f2c97d');
      });
    }
  }

  private handleActionKey(): void {
    this.audio.unlockAndStartBgm();
    if (this.screen === 'title' || this.screen === 'gameover') {
      this.startGame();
    } else if (this.screen === 'playing') {
      if (this.unlocking) {
        this.advanceToNextLevel();
      } else {
        this.attemptCalibrate();
      }
    }
  }

  private cycleActiveSlider(dir: number): void {
    if (this.screen !== 'playing' || this.lockRemaining > 0 || this.unlocking) return;
    const count = this.getCurrentLevel().isotopes.length;
    this.activeSliderIndex = (this.activeSliderIndex + dir + count) % count;
    this.audio.playDialTick();
    this.refreshSliderVisuals();
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    this.screen = 'playing';
    this.score = 0;
    this.mistakes = 0;
    this.victory = false;
    this.titleOverlay.setVisible(false);
    this.victoryOverlay.setVisible(false);
    this.loadLevel(0, true);
    this.syncWindowHandle();
  }

  private getCurrentLevel(): VaultLevel {
    return VAULT_LEVELS[Math.min(this.levelIndex, VAULT_LEVELS.length - 1)];
  }

  private loadLevel(index: number, resetAngle: boolean): void {
    this.levelIndex = index;
    const level = this.getCurrentLevel();
    this.abundances = [...level.initialAbundances];
    this.levelMistakes = 0;
    this.lockRemaining = 0;
    this.unlocking = false;
    this.unlockTimer = 0;
    this.activeSliderIndex = 0;
    this.draggingSliderIndex = -1;
    this.lockBanner.setVisible(false);
    this.unlockBanner.setVisible(false);
    this.doorSprite.setAngle(0);
    this.doorFlashOverlay.setAlpha(0);

    if (resetAngle) {
      this.beamAngle = 0;
      this.beamVelocity = 0;
    }

    // Update Vault Door periodic tile
    this.doorAtomicNumText.setText(String(level.atomicNumber));
    this.doorSymbolText.setText(level.symbol);
    this.doorNameText.setText(level.name.toUpperCase());
    this.doorTargetText.setText(level.targetMass.toFixed(3));
    this.doorTolText.setText(`±${level.tolerance.toFixed(3)} amu`);
    this.leftWeightText.setText(level.targetMass.toFixed(3));

    this.rebuildVials(level);
    this.rebuildSliders(level);
    this.layoutConsole(this.layoutW, this.layoutH);
    this.refreshAllReadouts();
    this.syncWindowHandle();
  }

  private rebuildVials(level: VaultLevel): void {
    this.rightPanContainer.removeAll(true);
    this.vialSprites = [];
    this.vialGlows = [];
    this.vialLabels = [];

    const count = level.isotopes.length;
    const spacing = count === 2 ? 56 : 42;
    const startX = -((count - 1) * spacing) / 2;

    for (let i = 0; i < count; i++) {
      const iso = level.isotopes[i];
      const vx = startX + i * spacing;

      const glow = this.add
        .circle(vx, -44, 28, iso.accentHex, 0.22)
        .setBlendMode(Phaser.BlendModes.ADD);

      const sprite = this.add
        .image(vx, -4, iso.vialTexture)
        .setOrigin(0.5, 1)
        .setScale(0.24);

      const lbl = this.add
        .text(vx, 10, `${level.symbol}-${iso.massNumber}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: iso.accentCss,
          stroke: '#041217',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0);

      this.rightPanContainer.add([glow, sprite, lbl]);
      this.vialGlows.push(glow);
      this.vialSprites.push(sprite);
      this.vialLabels.push(lbl);
    }
  }

  private rebuildSliders(level: VaultLevel): void {
    for (const row of this.sliderRows) {
      row.container.destroy(true);
    }
    this.sliderRows = [];

    for (let i = 0; i < level.isotopes.length; i++) {
      const iso = level.isotopes[i];
      const container = this.add.container(0, 0);

      const dot = this.add.circle(0, 0, 6, iso.accentHex);
      const nameText = this.add
        .text(14, 0, `${iso.label} (${iso.atomicMass.toFixed(3)})`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '15px',
          color: '#e4f8ff',
        })
        .setOrigin(0, 0.5);

      const trackBg = this.add
        .rectangle(0, 0, 220, 12, 0x0e2a33)
        .setOrigin(0, 0.5)
        .setStrokeStyle(1.5, 0x3b6e7a);

      const trackFill = this.add
        .rectangle(0, 0, 110, 10, iso.accentHex, 0.85)
        .setOrigin(0, 0.5);

      const knob = this.add
        .circle(0, 0, 13, 0xd8a855)
        .setStrokeStyle(2.5, 0xfff0c2);
      const knobInner = this.add.circle(0, 0, 5, iso.accentHex);

      const pctText = this.add
        .text(0, 0, '50.0%', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '15px',
          color: iso.accentCss,
        })
        .setOrigin(1, 0.5);

      // Fine-tune - and + buttons
      const minusBtn = this.createNudgeButton('-', () => this.nudgeSlider(i, -0.5));
      const plusBtn = this.createNudgeButton('+', () => this.nudgeSlider(i, 0.5));

      // Generous invisible hit zone covering the slider track (44px tall for touch)
      const hitZone = this.add.zone(0, 0, 240, 44).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });
      hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.screen !== 'playing' || this.lockRemaining > 0 || this.unlocking) return;
        this.audio.unlockAndStartBgm();
        this.activeSliderIndex = i;
        this.draggingSliderIndex = i;
        this.updateSliderFromPointer(i, pointer.x);
      });

      container.add([
        dot,
        nameText,
        trackBg,
        trackFill,
        knob,
        knobInner,
        minusBtn,
        plusBtn,
        pctText,
        hitZone,
      ]);
      this.consoleContainer.add(container);

      this.sliderRows.push({
        index: i,
        container,
        dot,
        nameText,
        trackBg,
        trackFill,
        knob,
        knobInner,
        pctText,
        minusBtn,
        plusBtn,
        hitZone,
        trackX: 0,
        trackW: 200,
      });
    }
  }

  private createNudgeButton(label: string, onPress: () => void): Phaser.GameObjects.Container {
    const btn = this.add.container(0, 0);
    const bg = this.add
      .rectangle(0, 0, 30, 30, 0x0f323d)
      .setStrokeStyle(1.5, 0xc89a4b);
    const txt = this.add
      .text(0, -1, label, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '17px',
        color: '#f2c97d',
      })
      .setOrigin(0.5);
    btn.add([bg, txt]);
    btn.setSize(36, 36);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.lockRemaining > 0 || this.unlocking) return;
      this.audio.unlockAndStartBgm();
      onPress();
    });
    return btn;
  }

  private updateSliderFromPointer(index: number, pointerX: number): void {
    const row = this.sliderRows[index];
    if (!row) return;
    const localX = pointerX - this.consoleContainer.x - row.container.x;
    const t = Phaser.Math.Clamp((localX - row.trackX) / Math.max(1, row.trackW), 0, 1);
    const newVal = Math.round(t * 1000) / 10; // 0.1% steps
    this.applySliderChange(index, newVal);
  }

  private nudgeSlider(index: number, delta: number): void {
    this.activeSliderIndex = index;
    const current = this.abundances[index] ?? 0;
    this.applySliderChange(index, current + delta);
  }

  private applySliderChange(index: number, newValue: number): void {
    const prev = this.abundances[index];
    const next = rebalanceAbundances(this.abundances, index, newValue);
    if (Math.abs((next[index] ?? 0) - prev) < 0.05) return;

    this.abundances = next;
    this.audio.playDialTick();
    if (Math.random() < 0.28) {
      this.audio.playBubble();
      this.spawnVialBubble(index, 1);
    }
    this.refreshAllReadouts();
    this.syncWindowHandle();
  }

  public setAbundancesDirect(values: number[]): void {
    const level = this.getCurrentLevel();
    if (values.length !== level.isotopes.length) return;
    this.abundances = values.map((v) => Math.max(0, Math.min(100, Math.round(v * 10) / 10)));
    this.refreshAllReadouts();
    this.syncWindowHandle();
  }

  public attemptCalibrate(): void {
    if (this.screen !== 'playing' || this.lockRemaining > 0 || this.unlocking) return;

    const level = this.getCurrentLevel();
    const avg = computeAverageAtomicMass(level, this.abundances);
    const diff = avg - level.targetMass;

    if (Math.abs(diff) <= level.tolerance) {
      this.triggerVaultUnlock(Math.abs(diff), level);
    } else {
      this.triggerSteamLockout(diff);
    }
    this.syncWindowHandle();
  }

  private triggerVaultUnlock(absErr: number, level: VaultLevel): void {
    this.unlocking = true;
    this.unlockTimer = 1.75;
    this.draggingSliderIndex = -1;

    const accuracyBonus = Math.round((1 - absErr / Math.max(0.001, level.tolerance)) * 400);
    const cleanBonus = this.levelMistakes === 0 ? 250 : 0;
    const gained = 1000 + accuracyBonus + cleanBonus;
    this.score += gained;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      saveHighScore(this.bestScore);
    }

    this.audio.playVaultUnlock();
    this.audio.playBubble(true);

    // Chemical neon luminescence burst from all vials
    for (let i = 0; i < level.isotopes.length; i++) {
      this.spawnVialBubble(i, 12, true);
    }

    // Flash vault door neon emerald
    this.doorFlashOverlay.setAlpha(0.75);
    this.tweens.add({
      targets: this.doorFlashOverlay,
      alpha: 0,
      duration: 900,
      ease: 'Cubic.easeOut',
    });
    this.tweens.add({
      targets: this.doorSprite,
      angle: 120,
      duration: 1200,
      ease: 'Back.easeOut',
    });

    this.unlockBannerTitle.setText(`${level.name.toUpperCase()} VAULT UNLOCKED!`);
    this.unlockBannerSub.setText(
      `+${gained} PTS • ${this.levelIndex + 1 < VAULT_LEVELS.length ? 'PREPARING NEXT VAULT...' : 'FINAL CALIBRATION COMPLETE!'}`
    );
    this.unlockBanner.setVisible(true);
    this.refreshHud();
    this.refreshCalibrateButton();
  }

  private triggerSteamLockout(diff: number): void {
    this.lockRemaining = 3.0;
    this.mistakes += 1;
    this.levelMistakes += 1;
    this.draggingSliderIndex = -1;
    this.steamSpawnTimer = 0;

    this.audio.playSteamVent();
    this.cameras.main.shake(220, 0.009);

    const hint =
      diff > 0
        ? 'MIXTURE TOO HEAVY — INCREASE LIGHTER ISOTOPE'
        : 'MIXTURE TOO LIGHT — INCREASE HEAVIER ISOTOPE';
    this.lockBannerHint.setText(hint);
    this.lockBanner.setVisible(true);

    // Immediate burst of pressurized steam clouds across the lab
    this.spawnSteamBurst(18);
    this.refreshCalibrateButton();
  }

  private advanceToNextLevel(): void {
    this.unlocking = false;
    this.unlockBanner.setVisible(false);

    if (this.levelIndex + 1 < VAULT_LEVELS.length) {
      this.loadLevel(this.levelIndex + 1, false);
    } else {
      this.screen = 'gameover';
      this.victory = true;
      this.showVictoryOverlay();
      this.syncWindowHandle();
    }
  }

  private showVictoryOverlay(): void {
    const rating =
      this.mistakes === 0
        ? 'MASTER RADIOCHEMIST'
        : this.mistakes <= 2
          ? 'SENIOR ANALYST'
          : 'CERTIFIED CALIBRATOR';

    this.victoryStats.setText(
      [
        `FINAL SCORE: ${this.score}`,
        `BEST SCORE:  ${this.bestScore}`,
        `VAULTS OPENED: ${VAULT_LEVELS.length} / ${VAULT_LEVELS.length}`,
        `STEAM VENTS: ${this.mistakes}`,
        `RANK: ${rating}`,
      ].join('\n')
    );
    this.victoryOverlay.setVisible(true);
  }

  private refreshAllReadouts(): void {
    this.refreshHud();
    this.refreshSliderVisuals();
    this.refreshSpectrometerReadout();
    this.refreshVialVisuals();
    this.refreshCalibrateButton();
  }

  private refreshHud(): void {
    const level = this.getCurrentLevel();
    this.hudVaultText.setText(`VAULT ${this.levelIndex + 1} / ${VAULT_LEVELS.length}`);
    this.hudElementText.setText(
      `${level.name.toUpperCase()} (${level.symbol}) • TARGET ${level.targetMass.toFixed(3)} amu`
    );
    this.hudScoreText.setText(`SCORE ${this.score}`);
  }

  private refreshSliderVisuals(): void {
    const locked = this.lockRemaining > 0 || this.unlocking;
    for (const row of this.sliderRows) {
      const pct = this.abundances[row.index] ?? 0;
      const frac = Phaser.Math.Clamp(pct / 100, 0, 1);
      const fillW = Math.max(2, row.trackW * frac);
      row.trackFill.width = fillW;
      row.knob.x = row.trackX + row.trackW * frac;
      row.knobInner.x = row.knob.x;
      row.pctText.setText(`${pct.toFixed(1)}%`);

      const isActive = row.index === this.activeSliderIndex && !locked;
      row.knob.setStrokeStyle(isActive ? 3 : 2, isActive ? 0x52ffbe : 0xfff0c2);
      row.container.setAlpha(locked ? 0.52 : 1);
    }
  }

  private refreshSpectrometerReadout(): void {
    const level = this.getCurrentLevel();
    const avg = computeAverageAtomicMass(level, this.abundances);
    const diff = avg - level.targetMass;
    const ok = Math.abs(diff) <= level.tolerance;

    this.readoutCurrentText.setText(`MIX: ${avg.toFixed(3)} amu`);
    this.readoutTargetText.setText(`TGT: ${level.targetMass.toFixed(3)} ±${level.tolerance.toFixed(3)}`);

    const sign = diff >= 0 ? '+' : '';
    this.readoutDeltaText.setText(`Δ ${sign}${diff.toFixed(3)} amu`);
    this.readoutDeltaText.setColor(ok ? '#52ffbe' : Math.abs(diff) < level.tolerance * 3 ? '#ffb83b' : '#ff7b7b');

    if (this.lockRemaining > 0) {
      this.readoutStatusText.setText('PRESSURE VENTING — LOCKED');
      this.readoutStatusText.setColor('#ff7b7b');
    } else if (ok) {
      this.readoutStatusText.setText('RESONANCE LOCKED — READY!');
      this.readoutStatusText.setColor('#52ffbe');
    } else if (diff > 0) {
      this.readoutStatusText.setText('TOO HEAVY — SHIFT LIGHTER');
      this.readoutStatusText.setColor('#ffb83b');
    } else {
      this.readoutStatusText.setText('TOO LIGHT — SHIFT HEAVIER');
      this.readoutStatusText.setColor('#3bf0ff');
    }
  }

  private refreshVialVisuals(): void {
    const level = this.getCurrentLevel();
    const baseScale = level.isotopes.length === 2 ? 0.24 : 0.21;

    for (let i = 0; i < this.vialSprites.length; i++) {
      const pct = this.abundances[i] ?? 0;
      const frac = Phaser.Math.Clamp(pct / 100, 0, 1);
      // Scale vial slightly with abundance so player visually feels the weight shift
      const s = baseScale * (0.76 + 0.34 * frac);
      this.vialSprites[i].setScale(s);
      this.vialSprites[i].setAlpha(0.58 + 0.42 * frac);
      this.vialGlows[i].setAlpha(0.10 + 0.35 * frac);
      this.vialGlows[i].setScale(0.7 + 0.55 * frac);
    }
  }

  private refreshCalibrateButton(): void {
    const level = this.getCurrentLevel();
    const avg = computeAverageAtomicMass(level, this.abundances);
    const ok = Math.abs(avg - level.targetMass) <= level.tolerance;
    const btnW = this.calibrateBtnBg.width;

    if (this.unlocking) {
      this.calibrateBtnBg.setFillStyle(0x0d4f3d).setStrokeStyle(2.5, 0x52ffbe);
      this.calibrateBtnFill.width = 0;
      this.calibrateBtnText.setText('VAULT UNLOCKED');
      this.calibrateBtnText.setColor('#52ffbe');
    } else if (this.lockRemaining > 0) {
      this.calibrateBtnBg.setFillStyle(0x3a1317).setStrokeStyle(2.5, 0xff5a5a);
      this.calibrateBtnFill.x = -btnW / 2;
      this.calibrateBtnFill.width = btnW * (this.lockRemaining / 3.0);
      this.calibrateBtnText.setText(`LOCKED ${this.lockRemaining.toFixed(1)}s`);
      this.calibrateBtnText.setColor('#ffd1d1');
    } else if (ok) {
      this.calibrateBtnBg.setFillStyle(0x0e5a46).setStrokeStyle(3, 0x52ffbe);
      this.calibrateBtnFill.width = 0;
      this.calibrateBtnText.setText('UNLOCK VAULT');
      this.calibrateBtnText.setColor('#e8fff6');
    } else {
      this.calibrateBtnBg.setFillStyle(0x13424d).setStrokeStyle(2.5, 0xe5b869);
      this.calibrateBtnFill.width = 0;
      this.calibrateBtnText.setText('CALIBRATE VAULT');
      this.calibrateBtnText.setColor('#ffffff');
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.pollContinuousControls(dt);
    this.stepSimulation(dt);
  }

  private pollContinuousControls(dt: number): void {
    if (this.screen !== 'playing' || this.lockRemaining > 0 || this.unlocking) return;

    // Keyboard Left/Right fine adjustment
    const kb = this.input.keyboard;
    if (this.cursors) {
      const shiftHeld = kb ? kb.checkDown(kb.addKey('SHIFT'), 999999) : false;
      const speed = shiftHeld ? 12 : 34; // % per second
      if (this.cursors.left.isDown) {
        this.applySliderChange(this.activeSliderIndex, (this.abundances[this.activeSliderIndex] ?? 0) - speed * dt);
      } else if (this.cursors.right.isDown) {
        this.applySliderChange(this.activeSliderIndex, (this.abundances[this.activeSliderIndex] ?? 0) + speed * dt);
      }
    }

    // Hardware Gamepad support
    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      const axisX = pad.axes[0] ?? 0;
      if (Math.abs(axisX) > 0.25) {
        this.applySliderChange(this.activeSliderIndex, (this.abundances[this.activeSliderIndex] ?? 0) + axisX * 32 * dt);
      }
      if (this.gamepadCooldown <= 0) {
        if (pad.buttons[12]?.pressed) {
          this.cycleActiveSlider(-1);
          this.gamepadCooldown = 0.22;
        } else if (pad.buttons[13]?.pressed) {
          this.cycleActiveSlider(1);
          this.gamepadCooldown = 0.22;
        } else if (pad.buttons[0]?.pressed) {
          this.attemptCalibrate();
          this.gamepadCooldown = 0.35;
        }
      }
    }
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // 1. Update 3-second steam lockout timer
    if (this.lockRemaining > 0) {
      this.lockRemaining = Math.max(0, this.lockRemaining - dt);
      this.lockBannerTitle.setText(
        `STEAM OVERPRESSURE — DIALS LOCKED ${this.lockRemaining.toFixed(1)}s`
      );
      this.lockProgressBar.width = 420 * (this.lockRemaining / 3.0);

      this.steamSpawnTimer -= dt;
      if (this.steamSpawnTimer <= 0 && this.lockRemaining > 0.35) {
        this.spawnSteamBurst(3);
        this.steamSpawnTimer = 0.14;
      }

      if (this.lockRemaining <= 0) {
        this.lockBanner.setVisible(false);
        this.refreshAllReadouts();
      } else {
        this.refreshCalibrateButton();
      }
    }

    // 2. Update celebratory unlock transition timer
    if (this.unlocking) {
      this.unlockTimer -= dt;
      if (this.unlockTimer <= 0) {
        this.advanceToNextLevel();
      }
    }

    // 3. Spring-damped balance beam physics
    const level = this.getCurrentLevel();
    const avg = computeAverageAtomicMass(level, this.abundances);
    const diff = avg - level.targetMass;
    const withinTolerance = Math.abs(diff) <= level.tolerance;

    // Map mass delta to beam angle in radians (-0.30 to +0.30 rad)
    const maxSpanMass = Math.max(
      0.6,
      (level.isotopes[level.isotopes.length - 1].atomicMass - level.isotopes[0].atomicMass) * 0.45
    );
    const normalizedDiff = Phaser.Math.Clamp(diff / maxSpanMass, -1, 1);
    const idleSway = this.screen === 'title' ? Math.sin(this.elapsed * 1.4) * 0.08 : Math.sin(this.elapsed * 2.2) * 0.008;
    const targetAngle = this.screen === 'title' ? idleSway : normalizedDiff * 0.28 + idleSway;

    const stiffness = 36;
    const damping = 8.5;
    const accel = (targetAngle - this.beamAngle) * stiffness - this.beamVelocity * damping;
    this.beamVelocity += accel * dt;
    this.beamAngle += this.beamVelocity * dt;

    this.renderBalanceMechanism(withinTolerance);

    // 4. Subtle living animations (radiochemist breathing, visor & door pulse, bubbling vials)
    this.radiochemist.y = this.consoleTop + 10 + Math.sin(this.elapsed * 1.9) * 2.5;
    this.visorGlow.setPosition(
      this.radiochemist.x - 14 * this.radiochemist.scaleX,
      this.radiochemist.y - this.radiochemist.displayHeight * 0.78
    );
    this.visorGlow.setAlpha(withinTolerance ? 0.55 + Math.sin(this.elapsed * 8) * 0.25 : 0.25 + Math.sin(this.elapsed * 3) * 0.1);

    const doorPulse = withinTolerance ? 0.34 + Math.sin(this.elapsed * 7) * 0.14 : 0.12 + Math.sin(this.elapsed * 2.5) * 0.05;
    this.doorRingGlow.setFillStyle(withinTolerance ? 0x52ffbe : 0x3bf0ff, doorPulse);

    // Ambient neon bubbles rising from vials
    this.bubbleSpawnTimer -= dt;
    if (this.bubbleSpawnTimer <= 0) {
      const idx = Math.floor(Math.random() * level.isotopes.length);
      if ((this.abundances[idx] ?? 0) > 4) {
        this.spawnVialBubble(idx, 1);
      }
      this.bubbleSpawnTimer = withinTolerance ? 0.16 : 0.34;
    }

    // 5. Step floating particles (bubbles & steam)
    this.updateParticles(dt);
  }

  private renderBalanceMechanism(withinTolerance: boolean): void {
    const g = this.scaleGraphics;
    g.clear();

    const pivotY = this.pivotLocalY;
    const span = this.beamHalfSpan;
    const cos = Math.cos(this.beamAngle);
    const sin = Math.sin(this.beamAngle);

    const leftX = -span * cos;
    const leftY = pivotY - span * sin;
    const rightX = span * cos;
    const rightY = pivotY + span * sin;

    // Update fulcrum dial needle
    this.scaleNeedle.rotation = Phaser.Math.Clamp(this.beamAngle * 2.4, -0.9, 0.9);
    this.scaleNeedle.setFillStyle(withinTolerance ? 0x52ffbe : 0x3bf0ff);

    // Hanging brass chains
    const chainLen = 88;
    const panHalfW = 54;
    const leftPanY = leftY + chainLen;
    const rightPanY = rightY + chainLen;

    g.lineStyle(2.2, 0xc89a4b, 0.95);
    g.lineBetween(leftX, leftY, leftX - panHalfW + 8, leftPanY);
    g.lineBetween(leftX, leftY, leftX + panHalfW - 8, leftPanY);
    g.lineBetween(rightX, rightY, rightX - panHalfW + 8, rightPanY);
    g.lineBetween(rightX, rightY, rightX + panHalfW - 8, rightPanY);

    // Brass pans
    g.fillStyle(0x6e4e21, 1);
    g.lineStyle(2.5, 0xf2c97d, 1);
    g.fillRoundedRect(leftX - panHalfW, leftPanY - 4, panHalfW * 2, 10, 4);
    g.strokeRoundedRect(leftX - panHalfW, leftPanY - 4, panHalfW * 2, 10, 4);

    const rightPanW = this.getCurrentLevel().isotopes.length === 3 ? 74 : 62;
    g.fillRoundedRect(rightX - rightPanW, rightPanY - 4, rightPanW * 2, 10, 4);
    g.strokeRoundedRect(rightX - rightPanW, rightPanY - 4, rightPanW * 2, 10, 4);

    // Ornate brushed-brass balance beam
    g.lineStyle(11, 0x704d1f, 1);
    g.lineBetween(leftX, leftY, rightX, rightY);
    g.lineStyle(6, 0xe5b869, 1);
    g.lineBetween(leftX, leftY, rightX, rightY);
    g.lineStyle(2, 0xfff1c4, 0.85);
    g.lineBetween(leftX, leftY - 1.5, rightX, rightY - 1.5);

    // Glowing resonance strip along the beam when in tolerance
    if (withinTolerance) {
      g.lineStyle(3, 0x52ffbe, 0.85);
      g.lineBetween(leftX * 0.85, leftY * 0.85 + pivotY * 0.15, rightX * 0.85, rightY * 0.85 + pivotY * 0.15);
    }

    // End finials & central fulcrum medallion
    g.fillStyle(0xf2c97d, 1);
    g.fillCircle(leftX, leftY, 6);
    g.fillCircle(rightX, rightY, 6);
    g.fillStyle(withinTolerance ? 0x52ffbe : 0x3bf0ff, 1);
    g.lineStyle(3, 0xf2c97d, 1);
    g.fillCircle(0, pivotY, 9);
    g.strokeCircle(0, pivotY, 9);

    // Position the hanging pan containers cleanly on top of the brass plates
    this.leftPanContainer.setPosition(leftX, leftPanY - 4);
    this.rightPanContainer.setPosition(rightX, rightPanY - 4);
  }

  private spawnVialBubble(vialIndex: number, count: number, burst = false): void {
    const level = this.getCurrentLevel();
    const iso = level.isotopes[vialIndex];
    const vial = this.vialSprites[vialIndex];
    if (!iso || !vial) return;

    const worldX = this.scaleContainer.x + (this.rightPanContainer.x + vial.x) * this.scaleContainer.scaleX;
    const worldY =
      this.scaleContainer.y +
      (this.rightPanContainer.y + vial.y - vial.displayHeight * 0.72) * this.scaleContainer.scaleY;

    for (let i = 0; i < count; i++) {
      const sprite = this.add
        .image(
          worldX + (Math.random() - 0.5) * 18,
          worldY + (Math.random() - 0.5) * 10,
          'particle_bubble'
        )
        .setTint(iso.accentHex)
        .setBlendMode(Phaser.BlendModes.ADD);

      this.particleLayer.add(sprite);
      this.particles.push({
        sprite,
        vx: (Math.random() - 0.5) * (burst ? 140 : 24),
        vy: -(burst ? 95 + Math.random() * 130 : 35 + Math.random() * 45),
        life: 0,
        maxLife: burst ? 0.75 + Math.random() * 0.45 : 0.8 + Math.random() * 0.5,
        startScale: burst ? 0.35 + Math.random() * 0.35 : 0.22 + Math.random() * 0.18,
        endScale: burst ? 0.08 : 0.04,
        alphaStart: burst ? 0.95 : 0.75,
      });
    }
  }

  private spawnSteamBurst(count: number): void {
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const startX = fromLeft ? this.layoutW * 0.08 : this.layoutW * 0.92;
      const startY = this.consoleTop - 20 + (Math.random() - 0.5) * 110;

      const sprite = this.add
        .image(startX, startY, 'particle_steam')
        .setTint(0xd8f4f8);
      this.particleLayer.add(sprite);

      this.particles.push({
        sprite,
        vx: (fromLeft ? 1 : -1) * (170 + Math.random() * 240),
        vy: -45 - Math.random() * 75,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.55,
        startScale: 0.7 + Math.random() * 0.5,
        endScale: 2.2 + Math.random() * 1.1,
        alphaStart: 0.78,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.sprite.destroy();
        this.particles.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      p.vx *= 1 - Math.min(0.9, dt * 1.6);
      const scale = Phaser.Math.Linear(p.startScale, p.endScale, t);
      p.sprite.setScale(scale);
      p.sprite.setAlpha(p.alphaStart * (1 - t));
    }
  }

  private onResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    this.layoutW = Math.max(320, w);
    this.layoutH = Math.max(300, h);
    const W = this.layoutW;
    const H = this.layoutH;

    // Background cover
    const bgScale = Math.max(W / 2048, H / 1024);
    this.bgImage.setPosition(W * 0.5, H * 0.5).setScale(bgScale);
    this.bgVignette.setPosition(W * 0.5, H * 0.5).setSize(W, H);

    // Top HUD
    const hudH = H < 440 ? 38 : 46;
    this.hudBg.setSize(W, hudH);
    const hudMidY = hudH * 0.5;
    const leftSafe = W < 620 ? 64 : 74;
    this.hudVaultText.setPosition(leftSafe, hudMidY).setFontSize(H < 440 ? '14px' : '17px');
    this.hudElementText
      .setPosition(W * 0.5, hudMidY)
      .setFontSize(W < 700 ? '12px' : '15px')
      .setVisible(W >= 540);
    this.hudScoreText.setPosition(W - 68, hudMidY).setFontSize(H < 440 ? '14px' : '16px');
    this.muteBtn.setPosition(W - 34, hudMidY);

    // Console dimensions
    const isShort = H < 460;
    const numSliders = this.getCurrentLevel().isotopes.length;
    this.consoleH = isShort
      ? Math.min(168, Math.max(134, H * 0.42))
      : Math.min(218, Math.max(176, H * 0.31 + (numSliders === 3 ? 16 : 0)));
    this.consoleTop = H - this.consoleH - 8;

    const stageTop = hudH + 8;
    const stageH = Math.max(120, this.consoleTop - stageTop);
    const stageMidY = stageTop + stageH * 0.5;
    this.stageScale = Phaser.Math.Clamp(Math.min(stageH / 340, W / 1100), 0.48, 1.15);

    // Radiochemist (far left, clear of Vault Door)
    const showChemist = W >= 600;
    this.radiochemist.setVisible(showChemist);
    this.visorGlow.setVisible(showChemist);
    if (showChemist) {
      const chemScale = Phaser.Math.Clamp((stageH * 0.88) / 512, 0.36, 0.78);
      this.radiochemist.setScale(chemScale).setPosition(W * 0.095, this.consoleTop + 10);
    }

    // Periodic Vault Door (left-center)
    const doorX = showChemist ? W * 0.31 : W * 0.26;
    const doorScale = Phaser.Math.Clamp((stageH * 0.84) / 512, 0.34, 0.68);
    this.doorSprite.setScale(1);
    this.doorContainer.setPosition(doorX, stageMidY).setScale(doorScale * 1.45);
    // Keep internal door sprite sized nicely relative to center plate
    this.doorSprite.setScale(0.56);

    // Brass Balance Scale (right-center)
    const scaleX = showChemist ? W * 0.69 : W * 0.68;
    const scaleBaseScale = Phaser.Math.Clamp(Math.min((stageH * 0.94) / 315, (W * 0.48) / 390), 0.52, 1.12);
    this.scaleBase.setScale(0.50);
    this.pivotLocalY = -152;
    this.beamHalfSpan = 134;
    this.scaleContainer.setPosition(scaleX, this.consoleTop - 4).setScale(scaleBaseScale);

    // Banners positioned centered near top of stage
    const bannerScale = Phaser.Math.Clamp(W / 960, 0.68, 1.0);
    this.lockBanner.setPosition(W * 0.5, stageTop + 38 * bannerScale).setScale(bannerScale);
    this.unlockBanner.setPosition(W * 0.5, stageTop + 42 * bannerScale).setScale(bannerScale);

    // Console layout
    this.layoutConsole(W, H);

    // Overlays
    this.titleDim.setSize(W, H);
    const cardScale = Phaser.Math.Clamp(Math.min((W - 32) / 580, (H - 32) / 310), 0.65, 1.05);
    this.titleCard.setPosition(W * 0.5, H * 0.5).setScale(cardScale);
    this.titleHeader.setPosition(W * 0.5, H * 0.5 - 88 * cardScale).setScale(cardScale);
    this.titleSub.setPosition(W * 0.5, H * 0.5 - 42 * cardScale).setScale(cardScale);
    this.titleDesc.setPosition(W * 0.5, H * 0.5 + 6 * cardScale).setScale(cardScale);
    this.startBtn.setPosition(W * 0.5, H * 0.5 + 68 * cardScale).setScale(cardScale);
    this.titleHint.setPosition(W * 0.5, H * 0.5 + 114 * cardScale).setScale(cardScale);

    this.victoryDim.setSize(W, H);
    this.victoryCard.setPosition(W * 0.5, H * 0.5).setScale(cardScale);
    this.victoryTitle.setPosition(W * 0.5, H * 0.5 - 86 * cardScale).setScale(cardScale);
    this.victoryStats.setPosition(W * 0.5, H * 0.5 - 4 * cardScale).setScale(cardScale);
    this.replayBtn.setPosition(W * 0.5, H * 0.5 + 94 * cardScale).setScale(cardScale);
  }

  private layoutConsole(W: number, H: number): void {
    const padX = Math.max(12, Math.min(28, W * 0.025));
    const consoleW = W - padX * 2;
    this.consoleContainer.setPosition(padX, this.consoleTop);
    this.consoleBg.setSize(consoleW, this.consoleH);
    this.consoleTrim.setSize(consoleW, 5);

    const compact = W < 780 || H < 450;
    const rightColW = Math.min(340, Math.max(220, consoleW * 0.34));
    const leftColW = consoleW - rightColW - 28;

    // Layout isotope slider rows in left column
    const count = this.sliderRows.length;
    const usableH = this.consoleH - 22;
    const rowStep = usableH / Math.max(1, count);

    for (let i = 0; i < count; i++) {
      const row = this.sliderRows[i];
      const ry = 14 + rowStep * (i + 0.5);
      row.container.setPosition(16, ry);

      const labelW = compact ? 132 : 185;
      const pctW = 58;
      const nudgeSpace = compact ? 80 : 90;
      const trackX = labelW;
      const trackW = Math.max(85, leftColW - labelW - pctW - nudgeSpace - 20);

      row.trackX = trackX;
      row.trackW = trackW;

      row.dot.setPosition(4, 0);
      row.nameText.setPosition(16, 0).setFontSize(compact ? '12px' : '15px');
      const iso = this.getCurrentLevel().isotopes[i];
      if (iso) {
        row.nameText.setText(
          compact
            ? `${this.getCurrentLevel().symbol}-${iso.massNumber} (${iso.atomicMass.toFixed(2)})`
            : `${iso.label} (${iso.atomicMass.toFixed(3)})`
        );
      }

      row.trackBg.setPosition(trackX, 0).setSize(trackW, compact ? 10 : 12);
      row.trackFill.setPosition(trackX, 0).setSize(trackW * 0.5, compact ? 8 : 10);
      row.hitZone.setPosition(trackX - 8, 0).setSize(trackW + 16, Math.max(38, rowStep * 0.9));

      const afterTrackX = trackX + trackW + 32;
      row.minusBtn.setPosition(afterTrackX, 0).setScale(compact ? 0.85 : 1);
      row.plusBtn.setPosition(afterTrackX + (compact ? 32 : 36), 0).setScale(compact ? 0.85 : 1);
      row.pctText.setPosition(leftColW - 4, 0).setFontSize(compact ? '13px' : '15px');
    }

    // Layout Spectrometer Readout & Calibrate Button in right column
    const rightX = leftColW + 20;
    const btnH = compact ? 42 : 48;
    const readoutH = Math.max(70, this.consoleH - btnH - 28);

    this.readoutBox.setPosition(rightX, 12).setSize(rightColW, readoutH);

    const fontBig = compact ? '15px' : '18px';
    const fontSmall = compact ? '12px' : '14px';
    this.readoutCurrentText.setPosition(rightX + 12, 18).setFontSize(fontBig);
    this.readoutTargetText.setPosition(rightX + 12, 18 + (compact ? 20 : 25)).setFontSize(fontSmall);
    this.readoutDeltaText.setPosition(rightX + 12, 18 + (compact ? 36 : 45)).setFontSize(fontSmall);
    this.readoutStatusText
      .setPosition(rightX + 12, 12 + readoutH - (compact ? 17 : 20))
      .setFontSize(compact ? '11px' : '12px');

    const btnY = 12 + readoutH + 8 + btnH * 0.5;
    this.calibrateBtn.setPosition(rightX + rightColW * 0.5, btnY);
    this.calibrateBtnBg.setSize(rightColW, btnH);
    this.calibrateBtnFill.setSize(0, btnH - 4);
    this.calibrateBtn.setSize(rightColW, btnH);
    this.calibrateBtnText.setFontSize(compact ? '16px' : '19px');

    this.refreshSliderVisuals();
    this.refreshCalibrateButton();
  }

  public getStateSnapshot(): GameStateSnapshot {
    const level = this.getCurrentLevel();
    const currentMass = computeAverageAtomicMass(level, this.abundances);
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      lives: 3,
      levelIndex: this.levelIndex,
      totalLevels: VAULT_LEVELS.length,
      elementName: level.name,
      elementSymbol: level.symbol,
      targetMass: level.targetMass,
      currentMass: Math.round(currentMass * 1000) / 1000,
      tolerance: level.tolerance,
      withinTolerance: Math.abs(currentMass - level.targetMass) <= level.tolerance,
      abundances: [...this.abundances],
      locked: this.lockRemaining > 0,
      lockRemaining: Math.round(this.lockRemaining * 100) / 100,
      mistakes: this.mistakes,
      victory: this.victory,
      player: {
        x: Math.round(this.radiochemist?.x ?? 0),
        y: Math.round(this.radiochemist?.y ?? 0),
      },
    };
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    window.game.state = this.getStateSnapshot();
  }
}
