import Phaser from 'phaser';
import { AudioManager } from '../audio';
import {
  countSubshellElectrons,
  countTotalElectrons,
  createEmptyHotel,
  formatConfiguration,
  getLowestUnfilledSubshellIndex,
  getShiftForIndex,
  isSubshellFull,
  SUBSHELLS,
  validatePlacement,
} from '../chemistry';
import { loadProgress, saveProgress } from '../platform';
import {
  GameStateSnapshot,
  OrbitalBoxState,
  PlacementResult,
  ScreenMode,
  WarningTagState,
} from '../types';

interface FloorVisual {
  subshellIndex: number;
  container: Phaser.GameObjects.Container;
  beamBg: Phaser.GameObjects.Graphics;
  neonMat: Phaser.GameObjects.Graphics;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  subLabelText: Phaser.GameObjects.Text;
  countText: Phaser.GameObjects.Text;
  boxes: BoxVisual[];
  y: number;
  width: number;
  height: number;
}

interface BoxVisual {
  subshellIndex: number;
  boxIndex: number;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  hitZone: Phaser.GameObjects.Rectangle;
  guestGhost: Phaser.GameObjects.Image;
  upArrow: Phaser.GameObjects.Text;
  downArrow: Phaser.GameObjects.Text;
  warningBadge: Phaser.GameObjects.Container;
  warningBg: Phaser.GameObjects.Graphics;
  warningText: Phaser.GameObjects.Text;
  focusRing: Phaser.GameObjects.Graphics;
  worldX: number;
  worldY: number;
  boxW: number;
  boxH: number;
}

const PALETTE = {
  bgDeep: 0x0b2226,
  walnutDark: 0x2b1911,
  walnutMid: 0x4b2b1a,
  walnutLight: 0x6b3e26,
  tealDeep: 0x0f3b40,
  tealMid: 0x165359,
  brass: 0xd9a84e,
  brassBright: 0xf6cf78,
  brassDark: 0x8f6626,
  cream: 0xf7ecd5,
  cyanGlow: 0x45f2ff,
  amberGlow: 0xffbf47,
  neonRed: 0xff2e4c,
  neonMint: 0x35f5a6,
  neonMagenta: 0xff52b8,
};

export class HotelScene extends Phaser.Scene {
  private audio!: AudioManager;
  private screenMode: ScreenMode = 'title';
  private paused = false;

  // Core game state
  private hotel: OrbitalBoxState[][] = createEmptyHotel();
  private shiftIndex = 0;
  private score = 0;
  private bestScore = 0;
  private highestShift = 0;
  private streak = 0;
  private violationsThisShift = 0;
  private energy = 12; // 0..100
  private activeFloorIndex = 0;
  private shiftTransitionTimer = 0;
  private vipActive = false;
  private scientistCooldown = 9.5;
  private warningTag: WarningTagState = {
    active: false,
    subshellIndex: 0,
    boxIndex: 0,
    timer: 0,
  };
  private elapsedTime = 0;
  private lastGamepadPress = 0;
  private keyboardFocusActive = false;
  private focusSubIdx = 0;
  private focusBoxIdx = 0;

  // Visual layers
  private backdrop!: Phaser.GameObjects.Image;
  private backdropShade!: Phaser.GameObjects.Rectangle;
  private shaftGraphics!: Phaser.GameObjects.Graphics;
  private elevatorContainer!: Phaser.GameObjects.Container;
  private elevatorSprite!: Phaser.GameObjects.Image;
  private conciergeSprite!: Phaser.GameObjects.Image;
  private keyGlow!: Phaser.GameObjects.Arc;
  private floorVisuals: FloorVisual[] = [];

  // Right lobby / inspector stage
  private lobbyPanel!: Phaser.GameObjects.Graphics;
  private lobbyTitleText!: Phaser.GameObjects.Text;
  private lobbyCountText!: Phaser.GameObjects.Text;
  private lobbyGuestSprites: Phaser.GameObjects.Image[] = [];
  private scientistSprite!: Phaser.GameObjects.Image;
  private vipSprite!: Phaser.GameObjects.Image;

  // Dimming overlay (when Lead Scientist slaps a neon-red warning tag)
  private dimOverlay!: Phaser.GameObjects.Rectangle;
  private warningLayer!: Phaser.GameObjects.Container;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudTopBg!: Phaser.GameObjects.Graphics;
  private elementBadgeBg!: Phaser.GameObjects.Graphics;
  private elementNumberText!: Phaser.GameObjects.Text;
  private elementSymbolText!: Phaser.GameObjects.Text;
  private elementNameText!: Phaser.GameObjects.Text;
  private elementProgressText!: Phaser.GameObjects.Text;
  private configLabelText!: Phaser.GameObjects.Text;
  private configValueText!: Phaser.GameObjects.Text;
  private scoreLabelText!: Phaser.GameObjects.Text;
  private scoreValueText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;
  private energyLabelText!: Phaser.GameObjects.Text;
  private energyBarBg!: Phaser.GameObjects.Graphics;
  private energyBarFill!: Phaser.GameObjects.Graphics;
  private energyPctText!: Phaser.GameObjects.Text;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private statusRibbonBg!: Phaser.GameObjects.Graphics;
  private statusRibbonText!: Phaser.GameObjects.Text;

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private titleCardBg!: Phaser.GameObjects.Graphics;
  private titleHeaderText!: Phaser.GameObjects.Text;
  private titleSubText!: Phaser.GameObjects.Text;
  private titleRulesText!: Phaser.GameObjects.Text;
  private startBtnContainer!: Phaser.GameObjects.Container;
  private startBtnBg!: Phaser.GameObjects.Graphics;
  private startBtnText!: Phaser.GameObjects.Text;

  private gameOverOverlay!: Phaser.GameObjects.Container;
  private gameOverCardBg!: Phaser.GameObjects.Graphics;
  private gameOverTitleText!: Phaser.GameObjects.Text;
  private gameOverStatsText!: Phaser.GameObjects.Text;
  private retryBtnContainer!: Phaser.GameObjects.Container;
  private retryBtnBg!: Phaser.GameObjects.Graphics;
  private retryBtnText!: Phaser.GameObjects.Text;

  // Banner popup
  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private bannerText!: Phaser.GameObjects.Text;

  // Layout metrics cache
  private layoutW = 1280;
  private layoutH = 720;
  private energyBarRect = { x: 0, y: 0, w: 120, h: 16 };
  private elevatorX = 100;
  private floorYs: number[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'HotelScene' });
  }

  public preload(): void {
    this.load.image('hotel_backdrop', 'assets/backgrounds/hotel_backdrop.png');
    this.load.image('concierge', 'assets/sprites/concierge.png');
    this.load.image('scientist', 'assets/sprites/scientist.png');
    this.load.image('vip_inspector', 'assets/sprites/vip_inspector.png');
    this.load.image('electron_guest', 'assets/sprites/electron_guest.png');
    this.load.image('elevator_car', 'assets/sprites/elevator_car.png');

    this.load.audio('lounge_bgm', 'assets/audio/lounge_bgm.mp3');
    this.load.audio('sfx_checkin', 'assets/audio/sfx_checkin.wav');
    this.load.audio('sfx_pair', 'assets/audio/sfx_pair.wav');
    this.load.audio('sfx_violation', 'assets/audio/sfx_violation.wav');
    this.load.audio('sfx_elevator', 'assets/audio/sfx_elevator.wav');
    this.load.audio('sfx_vip', 'assets/audio/sfx_vip.wav');
    this.load.audio('sfx_warning', 'assets/audio/sfx_warning.wav');
    this.load.audio('sfx_clear_warning', 'assets/audio/sfx_clear_warning.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
    this.load.audio('sfx_gameover', 'assets/audio/sfx_gameover.wav');
  }

  public create(): void {
    // Reset all per-run state for clean scene restarts
    this.screenMode = 'title';
    this.paused = false;
    this.hotel = createEmptyHotel();
    this.shiftIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.violationsThisShift = 0;
    this.energy = 12;
    this.activeFloorIndex = 0;
    this.shiftTransitionTimer = 0;
    this.vipActive = false;
    this.scientistCooldown = 9.5;
    this.warningTag = { active: false, subshellIndex: 0, boxIndex: 0, timer: 0 };
    this.elapsedTime = 0;
    this.keyboardFocusActive = false;
    this.focusSubIdx = 0;
    this.focusBoxIdx = 0;
    this.floorVisuals = [];
    this.lobbyGuestSprites = [];

    this.audio = new AudioManager(this);

    // Hydrate saved best score asynchronously
    void loadProgress().then((saved) => {
      this.bestScore = Math.max(this.bestScore, saved.bestScore);
      this.highestShift = Math.max(this.highestShift, saved.highestShift);
    });

    this.buildWorld();
    this.buildHud();
    this.buildOverlays();
    this.bindInputs();

    this.layout(this.scale.width, this.scale.height);
    this.refreshAllVisuals();
    this.setScreenMode('title');

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive()) return;
      this.layout(gameSize.width, gameSize.height);
      this.refreshAllVisuals();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.audio.destroy();
    });

    this.registerWindowHandle();
  }

  private buildWorld(): void {
    // 1. Mid-century hotel backdrop
    this.backdrop = this.add.image(0, 0, 'hotel_backdrop').setOrigin(0.5, 0.5).setDepth(0);
    this.backdropShade = this.add
      .rectangle(0, 0, 1280, 720, 0x07181b, 0.42)
      .setOrigin(0, 0)
      .setDepth(1);

    // 2. Brass Elevator Shaft & Car + Concierge
    this.shaftGraphics = this.add.graphics().setDepth(5);
    this.elevatorContainer = this.add.container(0, 0).setDepth(12);
    this.elevatorSprite = this.add.image(0, 0, 'elevator_car').setOrigin(0.5, 0.88);
    this.keyGlow = this.add.circle(26, -34, 16, PALETTE.brassBright, 0.35);
    this.conciergeSprite = this.add.image(20, 0, 'concierge').setOrigin(0.5, 0.94);
    this.elevatorContainer.add([this.elevatorSprite, this.keyGlow, this.conciergeSprite]);

    // 3. Dimming overlay (between hotel rooms and highlighted warning tag)
    this.dimOverlay = this.add
      .rectangle(0, 0, 1280, 720, 0x050814, 0)
      .setOrigin(0, 0)
      .setDepth(35);

    // 4. Right-side Lobby Queue & Inspector Stage
    this.lobbyPanel = this.add.graphics().setDepth(8);
    this.lobbyTitleText = this.add
      .text(0, 0, 'LOBBY QUEUE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f6cf78',
      })
      .setOrigin(0.5, 0)
      .setDepth(10);
    this.lobbyCountText = this.add
      .text(0, 0, '2 GUESTS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#45f2ff',
      })
      .setOrigin(0.5, 0)
      .setDepth(10);

    for (let i = 0; i < 4; i++) {
      const ghost = this.add
        .image(0, 0, 'electron_guest')
        .setOrigin(0.5, 0.85)
        .setDepth(11)
        .setAlpha(0.92 - i * 0.14);
      this.lobbyGuestSprites.push(ghost);
    }

    this.scientistSprite = this.add
      .image(0, 0, 'scientist')
      .setOrigin(0.5, 0.92)
      .setDepth(42)
      .setVisible(false);

    this.vipSprite = this.add
      .image(0, 0, 'vip_inspector')
      .setOrigin(0.5, 0.92)
      .setDepth(42)
      .setVisible(false);

    // 5. Build the 7 Aufbau Orbital Hotel Floors
    this.warningLayer = this.add.container(0, 0).setDepth(44);

    for (let subIdx = 0; subIdx < SUBSHELLS.length; subIdx++) {
      const sub = SUBSHELLS[subIdx];
      const floorContainer = this.add.container(0, 0).setDepth(15);
      const beamBg = this.add.graphics();
      const neonMat = this.add.graphics();
      const labelBg = this.add.graphics();

      const labelText = this.add
        .text(0, 0, sub.label, {
          fontFamily: 'Spectral, serif',
          fontSize: '22px',
          fontStyle: 'bold',
          color: '#f7ecd5',
        })
        .setOrigin(0.5, 0.5);

      const subLabelText = this.add
        .text(0, 0, `F${sub.floorNumber}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#d9a84e',
        })
        .setOrigin(0.5, 0.5);

      const countText = this.add
        .text(0, 0, `0/${sub.capacity}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#a8d5d8',
        })
        .setOrigin(1, 0.5);

      floorContainer.add([beamBg, neonMat, labelBg, labelText, subLabelText, countText]);

      const boxes: BoxVisual[] = [];
      for (let boxIdx = 0; boxIdx < sub.boxes; boxIdx++) {
        const boxContainer = this.add.container(0, 0);
        const bg = this.add.graphics();
        const guestGhost = this.add
          .image(0, 0, 'electron_guest')
          .setOrigin(0.5, 0.5)
          .setAlpha(0);
        const upArrow = this.add
          .text(-11, 0, '↑', {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '26px',
            fontStyle: 'bold',
            color: '#45f2ff',
            stroke: '#06262c',
            strokeThickness: 4,
          })
          .setOrigin(0.5, 0.5)
          .setAlpha(0);
        const downArrow = this.add
          .text(11, 0, '↓', {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '26px',
            fontStyle: 'bold',
            color: '#ffbf47',
            stroke: '#2e1a05',
            strokeThickness: 4,
          })
          .setOrigin(0.5, 0.5)
          .setAlpha(0);
        const focusRing = this.add.graphics();

        const hitZone = this.add
          .rectangle(0, 0, 64, 52, 0xffffff, 0)
          .setOrigin(0.5, 0.5)
          .setInteractive({ useHandCursor: true });

        hitZone.on('pointerdown', () => {
          this.audio.unlockAndStartBgm();
          if (this.screenMode !== 'playing' || this.paused) return;
          this.keyboardFocusActive = false;
          this.handleOrbitalClick(subIdx, boxIdx);
        });

        hitZone.on('pointerover', () => {
          if (this.screenMode !== 'playing') return;
          boxContainer.setScale(1.06);
        });
        hitZone.on('pointerout', () => {
          boxContainer.setScale(1.0);
        });

        // Neon red Scientist Warning Tag badge (lives in warningLayer above dimOverlay!)
        const warningBadge = this.add.container(0, 0).setVisible(false);
        const warningBg = this.add.graphics();
        const warningText = this.add
          .text(0, 0, 'AUDIT!', {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#ffffff',
          })
          .setOrigin(0.5, 0.5);
        warningBadge.add([warningBg, warningText]);
        this.warningLayer.add(warningBadge);

        boxContainer.add([bg, guestGhost, upArrow, downArrow, focusRing, hitZone]);
        floorContainer.add(boxContainer);

        boxes.push({
          subshellIndex: subIdx,
          boxIndex: boxIdx,
          container: boxContainer,
          bg,
          hitZone,
          guestGhost,
          upArrow,
          downArrow,
          warningBadge,
          warningBg,
          warningText,
          focusRing,
          worldX: 0,
          worldY: 0,
          boxW: 64,
          boxH: 50,
        });
      }

      this.floorVisuals.push({
        subshellIndex: subIdx,
        container: floorContainer,
        beamBg,
        neonMat,
        labelBg,
        labelText,
        subLabelText,
        countText,
        boxes,
        y: 0,
        width: 500,
        height: 60,
      });
    }
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(60);
    this.hudTopBg = this.add.graphics();
    this.elementBadgeBg = this.add.graphics();

    this.elementNumberText = this.add
      .text(0, 0, '2', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f6cf78',
      })
      .setOrigin(0, 0);

    this.elementSymbolText = this.add
      .text(0, 0, 'He', {
        fontFamily: 'Spectral, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#f7ecd5',
      })
      .setOrigin(0.5, 0.5);

    this.elementNameText = this.add
      .text(0, 0, 'HELIUM · SHIFT 1', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f6cf78',
      })
      .setOrigin(0, 0.5);

    this.elementProgressText = this.add
      .text(0, 0, '0 / 2 e⁻', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#45f2ff',
      })
      .setOrigin(0, 0.5);

    this.configLabelText = this.add
      .text(0, 0, 'CONFIGURATION', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#d9a84e',
      })
      .setOrigin(0.5, 0);

    this.configValueText = this.add
      .text(0, 0, 'Empty Hotel', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#f7ecd5',
      })
      .setOrigin(0.5, 0.5);

    this.scoreLabelText = this.add
      .text(0, 0, 'SCORE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#d9a84e',
      })
      .setOrigin(1, 0);

    this.scoreValueText = this.add
      .text(0, 0, '0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f7ecd5',
      })
      .setOrigin(1, 0.5);

    this.streakText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#35f5a6',
      })
      .setOrigin(1, 0.5);

    this.energyLabelText = this.add
      .text(0, 0, 'ENERGY', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#f6cf78',
      })
      .setOrigin(0, 0);

    this.energyBarBg = this.add.graphics();
    this.energyBarFill = this.add.graphics();
    this.energyPctText = this.add
      .text(0, 0, '12%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#f7ecd5',
      })
      .setOrigin(1, 0);

    // Mute button
    this.muteBtnContainer = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#f6cf78',
      })
      .setOrigin(0.5, 0.5);
    const muteHit = this.add
      .rectangle(0, 0, 56, 36, 0xffffff, 0)
      .setInteractive({ useHandCursor: true });
    muteHit.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTED' : 'SFX ON');
      this.muteBtnText.setColor(muted ? '#ff6b7a' : '#f6cf78');
    });
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText, muteHit]);

    // Bottom status ribbon
    this.statusRibbonBg = this.add.graphics();
    this.statusRibbonText = this.add
      .text(0, 0, 'Tap an orbital suite to check in ↑ then ↓ electrons!', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f7ecd5',
      })
      .setOrigin(0.5, 0.5);

    // Center celebratory / violation banner
    this.bannerContainer = this.add.container(0, 0).setDepth(70).setAlpha(0);
    this.bannerBg = this.add.graphics();
    this.bannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#f7ecd5',
        stroke: '#1c1008',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);
    this.bannerContainer.add([this.bannerBg, this.bannerText]);

    this.hudContainer.add([
      this.hudTopBg,
      this.elementBadgeBg,
      this.elementNumberText,
      this.elementSymbolText,
      this.elementNameText,
      this.elementProgressText,
      this.configLabelText,
      this.configValueText,
      this.scoreLabelText,
      this.scoreValueText,
      this.streakText,
      this.energyLabelText,
      this.energyBarBg,
      this.energyBarFill,
      this.energyPctText,
      this.muteBtnContainer,
      this.statusRibbonBg,
      this.statusRibbonText,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private buildOverlays(): void {
    // TITLE OVERLAY
    this.titleOverlay = this.add.container(0, 0).setDepth(90);
    this.titleCardBg = this.add.graphics();
    this.titleHeaderText = this.add
      .text(0, 0, 'QUANTUM HOTEL\nCONCIERGE', {
        fontFamily: 'Spectral, serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#f6cf78',
        align: 'center',
        stroke: '#1b0f08',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5);

    this.titleSubText = this.add
      .text(0, 0, 'Check electron guests into orbital suites before energy overloads!', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#45f2ff',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.titleRulesText = this.add
      .text(
        0,
        0,
        '• AUFBAU: Fill lowest floors first (1s → 2s → 2p → 3s → 3p → 4s → 3d)\n• HUND\'S RULE: Half-fill every box on a floor with ↑ before pairing ↓\n• PAULI: Max 2 opposite spins (↑↓) per suite · Clear red Scientist audits!',
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '13px',
          color: '#f7ecd5',
          align: 'left',
          lineSpacing: 6,
        }
      )
      .setOrigin(0.5, 0.5);

    this.startBtnContainer = this.add.container(0, 0);
    this.startBtnBg = this.add.graphics();
    this.startBtnText = this.add
      .text(0, 0, 'START SHIFT', {
        fontFamily: 'Spectral, serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#1b0f08',
      })
      .setOrigin(0.5, 0.5);
    const startHit = this.add
      .rectangle(0, 0, 240, 56, 0xffffff, 0)
      .setInteractive({ useHandCursor: true });
    startHit.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('sfx_elevator', 0.7);
      this.startNewRun();
    });
    startHit.on('pointerover', () => this.startBtnContainer.setScale(1.05));
    startHit.on('pointerout', () => this.startBtnContainer.setScale(1.0));
    this.startBtnContainer.add([this.startBtnBg, this.startBtnText, startHit]);

    this.titleOverlay.add([
      this.titleCardBg,
      this.titleHeaderText,
      this.titleSubText,
      this.titleRulesText,
      this.startBtnContainer,
    ]);

    // GAME OVER OVERLAY
    this.gameOverOverlay = this.add.container(0, 0).setDepth(95).setVisible(false);
    this.gameOverCardBg = this.add.graphics();
    this.gameOverTitleText = this.add
      .text(0, 0, 'HOTEL BLACKOUT!', {
        fontFamily: 'Spectral, serif',
        fontSize: '40px',
        fontStyle: 'bold',
        color: '#ff4d6a',
        align: 'center',
        stroke: '#1b080d',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5);

    this.gameOverStatsText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#f7ecd5',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5, 0.5);

    this.retryBtnContainer = this.add.container(0, 0);
    this.retryBtnBg = this.add.graphics();
    this.retryBtnText = this.add
      .text(0, 0, 'PLAY AGAIN', {
        fontFamily: 'Spectral, serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#1b0f08',
      })
      .setOrigin(0.5, 0.5);
    const retryHit = this.add
      .rectangle(0, 0, 220, 52, 0xffffff, 0)
      .setInteractive({ useHandCursor: true });
    retryHit.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx('sfx_click', 0.7);
      this.startNewRun();
    });
    retryHit.on('pointerover', () => this.retryBtnContainer.setScale(1.05));
    retryHit.on('pointerout', () => this.retryBtnContainer.setScale(1.0));
    this.retryBtnContainer.add([this.retryBtnBg, this.retryBtnText, retryHit]);

    this.gameOverOverlay.add([
      this.gameOverCardBg,
      this.gameOverTitleText,
      this.gameOverStatsText,
      this.retryBtnContainer,
    ]);
  }

  private bindInputs(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-ENTER', () => {
      this.audio.unlockAndStartBgm();
      if (this.screenMode === 'title' || this.screenMode === 'gameover') {
        this.startNewRun();
      } else if (this.screenMode === 'playing' && !this.paused) {
        this.handleOrbitalClick(this.focusSubIdx, this.focusBoxIdx);
      }
    });

    kb.on('keydown-SPACE', () => {
      this.audio.unlockAndStartBgm();
      if (this.screenMode === 'title' || this.screenMode === 'gameover') {
        this.startNewRun();
      } else if (this.screenMode === 'playing' && !this.paused) {
        this.handleOrbitalClick(this.focusSubIdx, this.focusBoxIdx);
      }
    });

    kb.on('keydown-R', () => {
      if (this.screenMode === 'gameover') {
        this.startNewRun();
      }
    });

    kb.on('keydown-M', () => {
      const muted = this.audio.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTED' : 'SFX ON');
    });

    kb.on('keydown-UP', () => this.moveKeyboardFocus(1, 0));
    kb.on('keydown-W', () => this.moveKeyboardFocus(1, 0));
    kb.on('keydown-DOWN', () => this.moveKeyboardFocus(-1, 0));
    kb.on('keydown-S', () => this.moveKeyboardFocus(-1, 0));
    kb.on('keydown-LEFT', () => this.moveKeyboardFocus(0, -1));
    kb.on('keydown-A', () => this.moveKeyboardFocus(0, -1));
    kb.on('keydown-RIGHT', () => this.moveKeyboardFocus(0, 1));
    kb.on('keydown-D', () => this.moveKeyboardFocus(0, 1));

    // Direct floor hotkeys 1..7
    const keys = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'];
    keys.forEach((k, idx) => {
      kb.on(`keydown-${k}`, () => {
        if (this.screenMode !== 'playing') return;
        this.keyboardFocusActive = true;
        this.focusSubIdx = idx;
        this.focusBoxIdx = Math.min(this.focusBoxIdx, SUBSHELLS[idx].boxes - 1);
        this.moveElevatorToFloor(idx);
        this.refreshAllVisuals();
      });
    });
  }

  private moveKeyboardFocus(dFloor: number, dBox: number): void {
    if (this.screenMode !== 'playing' || this.paused) return;
    this.keyboardFocusActive = true;
    const nextFloor = Phaser.Math.Clamp(this.focusSubIdx + dFloor, 0, SUBSHELLS.length - 1);
    const maxBox = SUBSHELLS[nextFloor].boxes - 1;
    const nextBox = Phaser.Math.Clamp(this.focusBoxIdx + dBox, 0, maxBox);
    if (nextFloor !== this.focusSubIdx) {
      this.moveElevatorToFloor(nextFloor);
    }
    this.focusSubIdx = nextFloor;
    this.focusBoxIdx = nextBox;
    this.refreshAllVisuals();
  }

  private layout(width: number, height: number): void {
    this.layoutW = Math.max(width, 320);
    this.layoutH = Math.max(height, 280);
    const W = this.layoutW;
    const H = this.layoutH;
    const compact = H < 460 || W < 760;

    // 1. Backdrop cover
    const scaleX = W / 2048;
    const scaleY = H / 1024;
    const bgScale = Math.max(scaleX, scaleY);
    this.backdrop.setPosition(W / 2, H / 2).setScale(bgScale);
    this.backdropShade.setSize(W, H);
    this.dimOverlay.setSize(W, H);

    // 2. Top HUD Bar geometry
    const topBarH = compact ? 52 : 66;
    const bottomBarH = compact ? 30 : 38;
    const padX = compact ? 10 : 18;

    this.hudTopBg.clear();
    this.hudTopBg.fillStyle(PALETTE.walnutDark, 0.94);
    this.hudTopBg.fillRect(0, 0, W, topBarH);
    this.hudTopBg.lineStyle(2, PALETTE.brass, 0.9);
    this.hudTopBg.lineBetween(0, topBarH, W, topBarH);

    // Element plaque on top-left
    const badgeW = compact ? 40 : 48;
    const badgeH = compact ? 38 : 48;
    const badgeX = padX;
    const badgeY = (topBarH - badgeH) / 2;
    this.elementBadgeBg.clear();
    this.elementBadgeBg.fillStyle(PALETTE.tealDeep, 1);
    this.elementBadgeBg.fillRoundedRect(badgeX, badgeY, badgeW, badgeH, 6);
    this.elementBadgeBg.lineStyle(2, PALETTE.brassBright, 1);
    this.elementBadgeBg.strokeRoundedRect(badgeX, badgeY, badgeW, badgeH, 6);

    this.elementNumberText
      .setPosition(badgeX + 4, badgeY + 2)
      .setFontSize(compact ? '10px' : '11px');
    this.elementSymbolText
      .setPosition(badgeX + badgeW / 2, badgeY + badgeH * 0.56)
      .setFontSize(compact ? '20px' : '24px');

    this.elementNameText
      .setPosition(badgeX + badgeW + 10, topBarH * 0.30)
      .setFontSize(compact ? '11px' : '13px');
    this.elementProgressText
      .setPosition(badgeX + badgeW + 10, topBarH * 0.68)
      .setFontSize(compact ? '11px' : '13px');

    // Center configuration readout
    const centerX = W * 0.47;
    this.configLabelText
      .setPosition(centerX, compact ? 5 : 8)
      .setFontSize(compact ? '9px' : '10px');
    this.configValueText
      .setPosition(centerX, compact ? topBarH * 0.64 : topBarH * 0.62)
      .setFontSize(compact ? '13px' : W < 950 ? '14px' : '16px');

    // Right side: Mute btn, Energy bar, Score
    const muteW = compact ? 48 : 56;
    const muteH = compact ? 30 : 34;
    const muteX = W - padX - muteW / 2;
    const muteY = topBarH / 2;
    this.muteBtnContainer.setPosition(muteX, muteY);
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(PALETTE.tealDeep, 1);
    this.muteBtnBg.fillRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 6);
    this.muteBtnBg.lineStyle(1.5, PALETTE.brass, 0.9);
    this.muteBtnBg.strokeRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 6);
    this.muteBtnText.setFontSize(compact ? '9px' : '11px');

    const energyW = compact ? 96 : Math.min(148, W * 0.14);
    const energyH = compact ? 13 : 16;
    const energyX = muteX - muteW / 2 - 12 - energyW;
    const energyY = compact ? 24 : 30;
    this.energyBarRect = { x: energyX, y: energyY, w: energyW, h: energyH };

    this.energyLabelText
      .setPosition(energyX, compact ? 7 : 10)
      .setFontSize(compact ? '9px' : '10px');
    this.energyPctText
      .setPosition(energyX + energyW, compact ? 7 : 10)
      .setFontSize(compact ? '10px' : '11px');

    const scoreRightX = energyX - (compact ? 12 : 20);
    this.scoreLabelText
      .setPosition(scoreRightX, compact ? 6 : 9)
      .setFontSize(compact ? '9px' : '10px');
    this.scoreValueText
      .setPosition(scoreRightX, compact ? 29 : 34)
      .setFontSize(compact ? '15px' : '18px');
    this.streakText
      .setPosition(scoreRightX, compact ? 44 : 53)
      .setFontSize(compact ? '9px' : '11px');

    // Bottom status ribbon
    this.statusRibbonBg.clear();
    this.statusRibbonBg.fillStyle(PALETTE.walnutDark, 0.94);
    this.statusRibbonBg.fillRect(0, H - bottomBarH, W, bottomBarH);
    this.statusRibbonBg.lineStyle(2, PALETTE.brass, 0.85);
    this.statusRibbonBg.lineBetween(0, H - bottomBarH, W, H - bottomBarH);
    this.statusRibbonText
      .setPosition(W / 2, H - bottomBarH / 2)
      .setFontSize(compact ? '11px' : '13px');

    // 3. Hotel Cross-Section Interior Layout
    const playTop = topBarH + (compact ? 8 : 14);
    const playBottom = H - bottomBarH - (compact ? 8 : 14);
    const playH = Math.max(playBottom - playTop, 200);

    const shaftW = compact ? 84 : Math.min(138, W * 0.125);
    const lobbyW = compact ? 104 : Math.min(176, W * 0.16);
    const shaftLeft = padX;
    this.elevatorX = shaftLeft + shaftW / 2;

    const hotelLeft = shaftLeft + shaftW + (compact ? 10 : 18);
    const hotelRight = W - padX - lobbyW - (compact ? 10 : 18);
    const hotelW = Math.max(hotelRight - hotelLeft, 280);

    // Draw Brass Elevator Shaft
    this.shaftGraphics.clear();
    this.shaftGraphics.fillStyle(0x160e09, 0.86);
    this.shaftGraphics.fillRoundedRect(shaftLeft, playTop, shaftW, playH, 8);
    this.shaftGraphics.lineStyle(3, PALETTE.brass, 0.9);
    this.shaftGraphics.strokeRoundedRect(shaftLeft, playTop, shaftW, playH, 8);
    // Vertical brass elevator cables
    this.shaftGraphics.lineStyle(2, PALETTE.brassDark, 0.75);
    this.shaftGraphics.lineBetween(this.elevatorX - 10, playTop + 6, this.elevatorX - 10, playBottom - 6);
    this.shaftGraphics.lineBetween(this.elevatorX + 10, playTop + 6, this.elevatorX + 10, playBottom - 6);

    // Draw 7 Floors stacked bottom-to-top (index 0 = 1s at bottom, index 6 = 3d at top)
    const floorCount = SUBSHELLS.length;
    const floorGap = compact ? 4 : 8;
    const floorH = Math.floor((playH - floorGap * (floorCount - 1)) / floorCount);
    this.floorYs = [];

    const labelZoneW = compact ? 52 : 76;
    const countZoneW = compact ? 38 : 54;
    const boxesAreaX = labelZoneW + (compact ? 8 : 16);
    const boxesAreaW = hotelW - boxesAreaX - countZoneW - (compact ? 8 : 14);
    const maxCols = 5; // 3d has 5 boxes
    const boxGap = compact ? 6 : 12;
    const maxBoxW = Math.floor((boxesAreaW - boxGap * (maxCols - 1)) / maxCols);
    const boxW = Phaser.Math.Clamp(maxBoxW, 44, compact ? 68 : 96);
    const boxH = Phaser.Math.Clamp(floorH - (compact ? 8 : 12), 34, 62);

    for (let i = 0; i < floorCount; i++) {
      // Bottom-to-top stacking: i=0 at bottom, i=6 at top
      const rowFromTop = floorCount - 1 - i;
      const fy = playTop + rowFromTop * (floorH + floorGap) + floorH / 2;
      this.floorYs[i] = fy;

      const fv = this.floorVisuals[i];
      fv.y = fy;
      fv.width = hotelW;
      fv.height = floorH;
      fv.container.setPosition(hotelLeft, fy);

      fv.labelText
        .setPosition(labelZoneW / 2, -3)
        .setFontSize(compact ? '17px' : '22px');
      fv.subLabelText
        .setPosition(labelZoneW / 2, floorH * 0.28)
        .setFontSize(compact ? '9px' : '10px');
      fv.countText
        .setPosition(hotelW - (compact ? 8 : 14), 0)
        .setFontSize(compact ? '11px' : '13px');

      const numBoxes = fv.boxes.length;
      const startX = boxesAreaX + boxW / 2;

      for (let b = 0; b < numBoxes; b++) {
        const bv = fv.boxes[b];
        const bx = startX + b * (boxW + boxGap);
        bv.boxW = boxW;
        bv.boxH = boxH;
        bv.worldX = hotelLeft + bx;
        bv.worldY = fy;
        bv.container.setPosition(bx, 0);
        bv.hitZone.setSize(Math.max(boxW, 44), Math.max(boxH, 44));

        // Scale ghost electron silhouette nicely inside orbital box
        const ghostScale = (boxH * 0.86) / 256;
        bv.guestGhost.setScale(ghostScale);

        const arrowSize = compact ? '20px' : '26px';
        const arrowOffset = Math.max(9, boxW * 0.17);
        bv.upArrow.setPosition(-arrowOffset, 0).setFontSize(arrowSize);
        bv.downArrow.setPosition(arrowOffset, 0).setFontSize(arrowSize);

        // Warning tag badge sits on top-right corner of the box in world space
        bv.warningBadge.setPosition(bv.worldX, bv.worldY - boxH * 0.36);
        bv.warningBg.clear();
        bv.warningBg.fillStyle(PALETTE.neonRed, 0.96);
        bv.warningBg.fillRoundedRect(-28, -10, 56, 20, 4);
        bv.warningBg.lineStyle(1.5, 0xffffff, 0.95);
        bv.warningBg.strokeRoundedRect(-28, -10, 56, 20, 4);
      }
    }

    // Elevator & Concierge sizing
    const elevScale = Math.min((shaftW * 1.04) / 256, (floorH * 1.9) / 512);
    const clampedElevScale = Phaser.Math.Clamp(elevScale, 0.20, 0.44);
    this.elevatorSprite.setScale(clampedElevScale);
    this.conciergeSprite.setScale(clampedElevScale * 0.90).setPosition(shaftW * 0.20, 2);
    this.keyGlow.setPosition(shaftW * 0.35, -floorH * 0.42).setRadius(compact ? 10 : 15);
    this.elevatorContainer.setPosition(this.elevatorX, this.floorYs[this.activeFloorIndex] + floorH * 0.44);

    // 4. Right Lobby Panel & Inspector Stage
    const lobbyLeft = W - padX - lobbyW;
    this.lobbyPanel.clear();
    this.lobbyPanel.fillStyle(PALETTE.walnutDark, 0.88);
    this.lobbyPanel.fillRoundedRect(lobbyLeft, playTop, lobbyW, playH, 10);
    this.lobbyPanel.lineStyle(2, PALETTE.brass, 0.85);
    this.lobbyPanel.strokeRoundedRect(lobbyLeft, playTop, lobbyW, playH, 10);

    const lobbyCenterX = lobbyLeft + lobbyW / 2;
    this.lobbyTitleText
      .setPosition(lobbyCenterX, playTop + (compact ? 8 : 14))
      .setFontSize(compact ? '10px' : '12px');
    this.lobbyCountText
      .setPosition(lobbyCenterX, playTop + (compact ? 22 : 34))
      .setFontSize(compact ? '12px' : '15px');

    const guestScale = Phaser.Math.Clamp((lobbyW * 0.42) / 128, 0.22, 0.45);
    for (let i = 0; i < this.lobbyGuestSprites.length; i++) {
      const gx = lobbyCenterX + (i % 2 === 0 ? -10 : 10);
      const gy = playBottom - 16 - i * (compact ? 38 : 64);
      this.lobbyGuestSprites[i].setPosition(gx, gy).setScale(guestScale);
    }

    const inspectorScale = Phaser.Math.Clamp((lobbyW * 0.78) / 256, 0.26, 0.54);
    this.scientistSprite.setScale(inspectorScale).setPosition(lobbyCenterX, playTop + playH * 0.52);
    this.vipSprite.setScale(inspectorScale).setPosition(lobbyCenterX, playTop + playH * 0.54);

    // 5. Center Banner
    this.bannerContainer.setPosition(W / 2, topBarH + playH * 0.22);

    // 6. Title Overlay layout
    this.titleOverlay.setPosition(W / 2, H / 2);
    const titleW = Math.min(W - 36, compact ? 520 : 620);
    const titleH = Math.min(H - 36, compact ? 290 : 370);
    this.titleCardBg.clear();
    this.titleCardBg.fillStyle(0x0a1c1f, 0.94);
    this.titleCardBg.fillRoundedRect(-titleW / 2, -titleH / 2, titleW, titleH, 14);
    this.titleCardBg.lineStyle(3, PALETTE.brassBright, 1);
    this.titleCardBg.strokeRoundedRect(-titleW / 2, -titleH / 2, titleW, titleH, 14);
    this.titleCardBg.lineStyle(1, PALETTE.brass, 0.5);
    this.titleCardBg.strokeRoundedRect(-titleW / 2 + 8, -titleH / 2 + 8, titleW - 16, titleH - 16, 10);

    this.titleHeaderText
      .setPosition(0, -titleH * 0.27)
      .setFontSize(compact ? '28px' : '40px');
    this.titleSubText
      .setPosition(0, -titleH * 0.04)
      .setFontSize(compact ? '11px' : '14px')
      .setWordWrapWidth(titleW - 44);
    this.titleRulesText
      .setPosition(0, titleH * 0.14)
      .setFontSize(compact ? '10px' : '12px')
      .setWordWrapWidth(titleW - 44);

    const btnW = compact ? 200 : 240;
    const btnH = compact ? 44 : 54;
    this.startBtnContainer.setPosition(0, titleH * 0.36);
    this.startBtnBg.clear();
    this.startBtnBg.fillStyle(PALETTE.brassBright, 1);
    this.startBtnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
    this.startBtnBg.lineStyle(2, PALETTE.cream, 0.9);
    this.startBtnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 10);
    this.startBtnText.setFontSize(compact ? '19px' : '23px');

    // 7. Game Over Overlay layout
    this.gameOverOverlay.setPosition(W / 2, H / 2);
    const goW = Math.min(W - 36, compact ? 440 : 500);
    const goH = Math.min(H - 36, compact ? 250 : 300);
    this.gameOverCardBg.clear();
    this.gameOverCardBg.fillStyle(0x160a0d, 0.95);
    this.gameOverCardBg.fillRoundedRect(-goW / 2, -goH / 2, goW, goH, 14);
    this.gameOverCardBg.lineStyle(3, PALETTE.neonRed, 0.95);
    this.gameOverCardBg.strokeRoundedRect(-goW / 2, -goH / 2, goW, goH, 14);

    this.gameOverTitleText
      .setPosition(0, -goH * 0.30)
      .setFontSize(compact ? '28px' : '38px');
    this.gameOverStatsText
      .setPosition(0, -goH * 0.02)
      .setFontSize(compact ? '13px' : '15px');

    this.retryBtnContainer.setPosition(0, goH * 0.32);
    this.retryBtnBg.clear();
    this.retryBtnBg.fillStyle(PALETTE.brassBright, 1);
    this.retryBtnBg.fillRoundedRect(-110, -25, 220, 50, 10);
    this.retryBtnBg.lineStyle(2, PALETTE.cream, 0.9);
    this.retryBtnBg.strokeRoundedRect(-110, -25, 220, 50, 10);
  }

  private setScreenMode(mode: ScreenMode): void {
    this.screenMode = mode;
    this.titleOverlay.setVisible(mode === 'title');
    this.gameOverOverlay.setVisible(mode === 'gameover');
    if (mode === 'title') {
      this.dimOverlay.setAlpha(0.32);
    } else if (mode === 'gameover') {
      this.dimOverlay.setAlpha(0.76);
      const shift = getShiftForIndex(this.shiftIndex);
      this.gameOverStatsText.setText(
        `FINAL SCORE: ${this.score}\nBEST SCORE: ${this.bestScore}\nREACHED: Shift ${this.shiftIndex + 1} (${shift.name})`
      );
    } else {
      this.dimOverlay.setAlpha(this.warningTag.active ? 0.48 : 0);
    }
  }

  public startNewRun(): void {
    this.shiftIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.energy = 10;
    this.vipActive = false;
    this.shiftTransitionTimer = 0;
    this.clearWarningTag(false);
    this.beginShift(0);
    this.setScreenMode('playing');
  }

  private beginShift(index: number): void {
    this.shiftIndex = index;
    this.hotel = createEmptyHotel();
    this.violationsThisShift = 0;
    this.vipActive = false;
    this.vipSprite.setVisible(false);
    this.tweens.killTweensOf(this.bannerContainer);
    this.bannerContainer.setAlpha(0);
    this.clearWarningTag(false);
    this.scientistCooldown = index === 0 ? 999 : Math.max(6.5, 11.5 - index * 0.45);
    this.activeFloorIndex = 0;
    this.focusSubIdx = 0;
    this.focusBoxIdx = 0;
    this.moveElevatorToFloor(0, false);

    const shift = getShiftForIndex(this.shiftIndex);
    this.setStatusMessage(
      `SHIFT ${this.shiftIndex + 1}: ${shift.name} (${shift.symbol}, Z=${shift.atomicNumber}) — ${shift.hint}`,
      '#f7ecd5'
    );
    this.refreshAllVisuals();
  }

  public handleOrbitalClick(subIdx: number, boxIdx: number): PlacementResult {
    if (this.screenMode !== 'playing' || this.shiftTransitionTimer > 0) {
      return { valid: false, violation: 'COMPLETE', message: 'Wait for next shift...' };
    }

    const shift = getShiftForIndex(this.shiftIndex);
    this.moveElevatorToFloor(subIdx, true);

    // Special case: if clicking a box that has an active Lead Scientist Warning Tag AND is already full,
    // tapping it verifies compliance and clears the warning tag!
    const isTaggedBox =
      this.warningTag.active &&
      this.warningTag.subshellIndex === subIdx &&
      this.warningTag.boxIndex === boxIdx;

    if (isTaggedBox && this.hotel[subIdx][boxIdx].up && this.hotel[subIdx][boxIdx].down) {
      this.clearWarningTag(true);
      this.score += 150;
      this.energy = Math.max(0, this.energy - 8);
      this.setStatusMessage('AUDIT PASSED! Lights restored! +150 pts', '#35f5a6');
      this.spawnFloatingText(
        this.floorVisuals[subIdx].boxes[boxIdx].worldX,
        this.floorVisuals[subIdx].boxes[boxIdx].worldY - 14,
        'AUDIT OK +150',
        '#35f5a6'
      );
      this.refreshAllVisuals();
      return { valid: true, message: 'Audit passed!' };
    }

    const result = validatePlacement(this.hotel, subIdx, boxIdx, shift.atomicNumber);

    if (!result.valid) {
      this.onQuantumViolation(subIdx, boxIdx, result);
      return result;
    }

    // Valid electron check-in!
    const boxState = this.hotel[subIdx][boxIdx];
    if (result.spin === 'up') {
      boxState.up = true;
      this.audio.playSfx('sfx_checkin', 0.65);
    } else {
      boxState.down = true;
      this.audio.playSfx('sfx_pair', 0.7);
    }

    // Clear warning tag if this was the tagged box
    let auditBonus = 0;
    if (isTaggedBox) {
      this.clearWarningTag(true);
      auditBonus = 150;
      this.energy = Math.max(0, this.energy - 8);
    }

    this.streak += 1;
    const multiplier = Math.min(4, 1 + Math.floor(this.streak / 5));
    const basePts = result.spin === 'down' ? 60 : 50;
    const gained = basePts * multiplier + auditBonus;
    this.score += gained;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
    }
    this.energy = Math.max(0, this.energy - 3.6);

    // Subtle haptic feedback on supported phones
    try {
      navigator.vibrate?.(12);
    } catch {
      // Ignore
    }

    const bv = this.floorVisuals[subIdx].boxes[boxIdx];
    this.animateGuestCheckIn(bv, result.spin === 'down');
    this.spawnFloatingText(
      bv.worldX,
      bv.worldY - 12,
      auditBonus > 0 ? `+${gained} AUDIT!` : `+${gained}`,
      result.spin === 'down' ? '#ffbf47' : '#45f2ff'
    );

    // Check if floor just filled completely
    if (isSubshellFull(this.hotel, subIdx)) {
      this.pulseNeonFloorMat(subIdx);
    }

    // Check if shift is complete!
    const totalPlaced = countTotalElectrons(this.hotel);
    if (totalPlaced >= shift.atomicNumber) {
      this.onShiftComplete();
    } else {
      const nextSub = getLowestUnfilledSubshellIndex(this.hotel);
      this.setStatusMessage(
        auditBonus > 0
          ? `AUDIT CLEARED! Lights restored! Next room: ${SUBSHELLS[nextSub].id}`
          : `${result.message} (${totalPlaced}/${shift.atomicNumber} e⁻)`,
        auditBonus > 0 ? '#35f5a6' : '#f7ecd5'
      );
    }

    this.refreshAllVisuals();
    return result;
  }

  private onQuantumViolation(subIdx: number, boxIdx: number, result: PlacementResult): void {
    this.violationsThisShift += 1;
    this.streak = 0;
    const spike = result.violation === 'PAULI' ? 12 : 16;
    this.energy = Math.min(100, this.energy + spike);

    this.audio.playSfx('sfx_violation', 0.78);
    try {
      navigator.vibrate?.([25, 20, 25]);
    } catch {
      // Ignore
    }

    const bv = this.floorVisuals[subIdx].boxes[boxIdx];

    // Noisy bounce-back electron animation
    const bounceGuest = this.add
      .image(bv.worldX, bv.worldY, 'electron_guest')
      .setScale(0.24)
      .setTint(PALETTE.neonRed)
      .setDepth(55);

    this.tweens.add({
      targets: bounceGuest,
      x: bv.worldX + 68,
      y: bv.worldY - 36,
      angle: 220,
      alpha: 0,
      scale: 0.14,
      duration: 460,
      ease: 'Back.easeOut',
      onComplete: () => bounceGuest.destroy(),
    });

    // Shake the box
    const origX = bv.container.x;
    this.tweens.add({
      targets: bv.container,
      x: origX + 9,
      duration: 50,
      yoyo: true,
      repeat: 3,
      onComplete: () => bv.container.setX(origX),
    });

    this.cameras.main.shake(180, 0.006);

    const shortLabel =
      result.violation === 'AUFBAU'
        ? 'AUFBAU VIOLATION!'
        : result.violation === 'HUND'
          ? 'HUND\'S RULE!'
          : 'PAULI EXCLUSION!';

    this.spawnFloatingText(bv.worldX, bv.worldY - 16, shortLabel, '#ff4d6a');
    this.setStatusMessage(result.message, '#ff6b7a');

    // Briefly highlight the expected lower floor in gold so the player learns why!
    if (typeof result.expectedSubshellIndex === 'number') {
      this.pulseNeonFloorMat(result.expectedSubshellIndex, PALETTE.amberGlow);
    }

    if (this.energy >= 100) {
      this.triggerGameOver();
    } else {
      this.refreshAllVisuals();
    }
  }

  private onShiftComplete(): void {
    const shift = getShiftForIndex(this.shiftIndex);
    const flawless = this.violationsThisShift === 0;
    this.clearWarningTag(false);

    if (flawless) {
      this.vipActive = true;
      const bonus = shift.isNobleGas ? 1000 : 500;
      this.score += bonus;
      this.energy = Math.max(0, this.energy - 26);
      this.audio.playSfx('sfx_vip', 0.8);

      // Show VIP Noble Gas Inspector on the right stage!
      this.vipSprite.setVisible(true).setAlpha(0).setScale(this.vipSprite.scaleX * 0.85);
      this.tweens.add({
        targets: this.vipSprite,
        alpha: 1,
        scaleX: this.vipSprite.scaleX / 0.85,
        scaleY: this.vipSprite.scaleY / 0.85,
        duration: 320,
        ease: 'Back.easeOut',
      });

      const title = shift.isNobleGas
        ? `★ NOBLE GAS VIP! ${shift.name.toUpperCase()} +${bonus} ★`
        : `★ FLAWLESS FLOOR! VIP BONUS +${bonus} ★`;
      this.showBanner(title, PALETTE.neonMint);
      this.setStatusMessage(
        `${shift.name} (${formatConfiguration(this.hotel)}) complete! VIP Neon Inspection!`,
        '#35f5a6'
      );
      this.shiftTransitionTimer = 1.9;
    } else {
      const bonus = 250;
      this.score += bonus;
      this.energy = Math.max(0, this.energy - 16);
      this.audio.playSfx('sfx_elevator', 0.75);
      this.showBanner(`${shift.name.toUpperCase()} COMPLETE! +${bonus}`, PALETTE.brassBright);
      this.setStatusMessage(
        `${shift.name} (${formatConfiguration(this.hotel)}) complete! Next shift arriving...`,
        '#f6cf78'
      );
      this.shiftTransitionTimer = 1.35;
    }

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
    }
    if (this.shiftIndex + 1 > this.highestShift) {
      this.highestShift = this.shiftIndex + 1;
    }
    saveProgress({ bestScore: this.bestScore, highestShift: this.highestShift });
  }

  public triggerScientistVisit(): void {
    if (this.screenMode !== 'playing' || this.shiftTransitionTimer > 0 || this.warningTag.active) {
      return;
    }
    const lowest = getLowestUnfilledSubshellIndex(this.hotel);
    // Pick a valid box on the current active floor (or an already-filled box if shift nearly done)
    const floorBoxes = this.hotel[lowest];
    let targetBox = floorBoxes.findIndex((b) => !b.up);
    if (targetBox === -1) {
      targetBox = floorBoxes.findIndex((b) => !b.down);
    }
    if (targetBox === -1) targetBox = 0;

    this.warningTag = {
      active: true,
      subshellIndex: lowest,
      boxIndex: targetBox,
      timer: 0,
    };

    this.audio.playSfx('sfx_warning', 0.78);
    this.scientistSprite.setVisible(true).setAlpha(0);
    this.tweens.add({
      targets: this.scientistSprite,
      alpha: 1,
      duration: 240,
    });

    // Dim the hotel lights!
    this.tweens.add({
      targets: this.dimOverlay,
      alpha: 0.48,
      duration: 320,
    });

    this.setStatusMessage(
      `LEAD SCIENTIST AUDIT! Neon warning tag on ${SUBSHELLS[lowest].id} — fill or tap the tagged door to restore lights!`,
      '#ff6b7a'
    );
    this.refreshAllVisuals();
  }

  private clearWarningTag(playSound: boolean): void {
    const wasActive = this.warningTag.active;
    this.warningTag.active = false;
    this.warningTag.timer = 0;
    this.scientistSprite.setVisible(false);

    if (wasActive && this.screenMode === 'playing') {
      this.tweens.add({
        targets: this.dimOverlay,
        alpha: 0,
        duration: 260,
      });
      if (playSound) {
        this.audio.playSfx('sfx_clear_warning', 0.72);
      }
    }
  }

  private triggerGameOver(): void {
    this.energy = 100;
    this.clearWarningTag(false);
    this.audio.playSfx('sfx_gameover', 0.8);
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
    }
    saveProgress({ bestScore: this.bestScore, highestShift: this.highestShift });
    this.setScreenMode('gameover');
    this.refreshAllVisuals();
  }

  private moveElevatorToFloor(floorIdx: number, playDing = true): void {
    const changed = this.activeFloorIndex !== floorIdx;
    this.activeFloorIndex = floorIdx;
    const targetY = this.floorYs[floorIdx] + (this.floorVisuals[floorIdx]?.height ?? 56) * 0.44;
    this.tweens.killTweensOf(this.elevatorContainer);
    this.tweens.add({
      targets: this.elevatorContainer,
      y: targetY,
      duration: 220,
      ease: 'Cubic.easeOut',
    });
    if (changed && playDing) {
      this.audio.playSfx('sfx_elevator', 0.42);
    }
  }

  private animateGuestCheckIn(bv: BoxVisual, isPair: boolean): void {
    const guest = this.add
      .image(this.elevatorX + 26, bv.worldY, 'electron_guest')
      .setScale(0.22)
      .setTint(isPair ? PALETTE.amberGlow : PALETTE.cyanGlow)
      .setDepth(52);

    this.tweens.add({
      targets: guest,
      x: bv.worldX,
      y: bv.worldY,
      alpha: 0,
      scale: 0.14,
      duration: 240,
      ease: 'Quad.easeOut',
      onComplete: () => guest.destroy(),
    });
  }

  private pulseNeonFloorMat(subIdx: number, color = PALETTE.neonMint): void {
    const fv = this.floorVisuals[subIdx];
    if (!fv) return;
    const flash = this.add.graphics().setDepth(30);
    flash.fillStyle(color, 0.45);
    flash.fillRoundedRect(
      fv.container.x,
      fv.y - fv.height / 2,
      fv.width,
      fv.height,
      8
    );
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 480,
      onComplete: () => flash.destroy(),
    });
  }

  private showBanner(text: string, borderColor: number): void {
    this.bannerText.setText(text);
    const bw = Math.min(this.layoutW - 40, Math.max(320, this.bannerText.width + 52));
    const bh = 54;
    this.bannerBg.clear();
    this.bannerBg.fillStyle(PALETTE.walnutDark, 0.96);
    this.bannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    this.bannerBg.lineStyle(3, borderColor, 1);
    this.bannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);

    this.tweens.killTweensOf(this.bannerContainer);
    this.bannerContainer.setAlpha(1).setScale(0.88);
    this.tweens.add({
      targets: this.bannerContainer,
      scale: 1,
      duration: 180,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: this.bannerContainer,
          alpha: 0,
          delay: 1100,
          duration: 300,
        });
      },
    });
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#0d0704',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(80);

    this.tweens.add({
      targets: txt,
      y: y - 34,
      alpha: 0,
      duration: 750,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private setStatusMessage(msg: string, color = '#f7ecd5'): void {
    this.statusRibbonText.setText(msg).setColor(color);
  }

  private refreshAllVisuals(): void {
    const shift = getShiftForIndex(this.shiftIndex);
    const totalPlaced = countTotalElectrons(this.hotel);
    const remaining = Math.max(0, shift.atomicNumber - totalPlaced);

    // Update Top HUD
    this.elementNumberText.setText(String(shift.atomicNumber));
    this.elementSymbolText.setText(shift.symbol);
    this.elementNameText.setText(
      `${shift.name.toUpperCase()} · SH ${this.shiftIndex + 1}${shift.isNobleGas ? ' ★VIP' : ''}`
    );
    this.elementProgressText.setText(`${totalPlaced} / ${shift.atomicNumber} e⁻`);
    this.configValueText.setText(formatConfiguration(this.hotel));
    this.scoreValueText.setText(String(this.score));
    this.streakText.setText(this.streak >= 3 ? `STREAK x${this.streak}` : '');

    // Energy Overload Bar
    const { x, y, w, h } = this.energyBarRect;
    this.energyBarBg.clear();
    this.energyBarBg.fillStyle(0x120a07, 1);
    this.energyBarBg.fillRoundedRect(x, y, w, h, 4);
    this.energyBarBg.lineStyle(1.5, PALETTE.brass, 0.9);
    this.energyBarBg.strokeRoundedRect(x, y, w, h, 4);

    const pct = Phaser.Math.Clamp(this.energy / 100, 0, 1);
    const barColor =
      this.energy >= 75
        ? PALETTE.neonRed
        : this.energy >= 45
          ? PALETTE.amberGlow
          : PALETTE.neonMint;
    this.energyBarFill.clear();
    if (pct > 0) {
      this.energyBarFill.fillStyle(barColor, 1);
      this.energyBarFill.fillRoundedRect(x + 2, y + 2, Math.max(2, (w - 4) * pct), h - 4, 3);
    }
    this.energyPctText.setText(`${Math.round(this.energy)}%`);

    // Lobby Guest Queue
    this.lobbyCountText.setText(remaining === 1 ? '1 GUEST' : `${remaining} GUESTS`);
    for (let i = 0; i < this.lobbyGuestSprites.length; i++) {
      this.lobbyGuestSprites[i].setVisible(i < remaining && !this.vipActive && !this.warningTag.active);
    }

    // Update all 7 Orbital Hotel Floors
    for (let s = 0; s < this.floorVisuals.length; s++) {
      const fv = this.floorVisuals[s];
      const sub = SUBSHELLS[s];
      const count = countSubshellElectrons(this.hotel, s);
      const full = count >= sub.capacity;
      const neonOn = this.vipActive ? count > 0 : full;

      // Floor beam
      fv.beamBg.clear();
      fv.beamBg.fillStyle(PALETTE.walnutDark, 0.84);
      fv.beamBg.fillRoundedRect(0, -fv.height / 2, fv.width, fv.height, 8);
      fv.beamBg.lineStyle(1.5, full ? PALETTE.brassBright : PALETTE.brassDark, 0.85);
      fv.beamBg.strokeRoundedRect(0, -fv.height / 2, fv.width, fv.height, 8);

      // Glowing Neon Floor Mat along bottom edge of each floor
      fv.neonMat.clear();
      if (neonOn) {
        const matColor = this.vipActive ? PALETTE.neonMagenta : PALETTE.neonMint;
        fv.neonMat.fillStyle(matColor, 0.34);
        fv.neonMat.fillRoundedRect(6, fv.height / 2 - 7, fv.width - 12, 6, 3);
        fv.neonMat.lineStyle(2, this.vipActive ? PALETTE.cyanGlow : PALETTE.neonMint, 0.95);
        fv.neonMat.lineBetween(10, fv.height / 2 - 3, fv.width - 10, fv.height / 2 - 3);
      } else {
        fv.neonMat.lineStyle(1.5, PALETTE.brass, 0.35);
        fv.neonMat.lineBetween(10, fv.height / 2 - 2, fv.width - 10, fv.height / 2 - 2);
      }

      // Subshell label plaque
      const lw = this.layoutH < 460 || this.layoutW < 760 ? 48 : 66;
      fv.labelBg.clear();
      fv.labelBg.fillStyle(full ? PALETTE.tealMid : PALETTE.walnutMid, 1);
      fv.labelBg.fillRoundedRect(4, -fv.height / 2 + 4, lw, fv.height - 8, 6);
      fv.labelBg.lineStyle(1.5, full ? PALETTE.brassBright : PALETTE.brass, 0.9);
      fv.labelBg.strokeRoundedRect(4, -fv.height / 2 + 4, lw, fv.height - 8, 6);

      fv.countText.setText(`${count}/${sub.capacity}`);
      fv.countText.setColor(full ? '#35f5a6' : count > 0 ? '#45f2ff' : '#8fb3b8');

      // Orbital Boxes
      for (let b = 0; b < fv.boxes.length; b++) {
        const bv = fv.boxes[b];
        const state = this.hotel[s][b];
        const isTagged =
          this.warningTag.active &&
          this.warningTag.subshellIndex === s &&
          this.warningTag.boxIndex === b;

        const halfW = bv.boxW / 2;
        const halfH = bv.boxH / 2;

        bv.bg.clear();
        const fillCol = isTagged
          ? 0x45101a
          : state.up && state.down
            ? 0x164a4f
            : state.up
              ? 0x123c42
              : 0x1d140e;
        const strokeCol = isTagged
          ? PALETTE.neonRed
          : state.up && state.down
            ? PALETTE.brassBright
            : state.up
              ? PALETTE.cyanGlow
              : PALETTE.brass;

        bv.bg.fillStyle(fillCol, 0.96);
        bv.bg.fillRoundedRect(-halfW, -halfH, bv.boxW, bv.boxH, 6);
        bv.bg.lineStyle(isTagged ? 2.5 : 2, strokeCol, 1);
        bv.bg.strokeRoundedRect(-halfW, -halfH, bv.boxW, bv.boxH, 6);

        // Luminous electron guest silhouette inside occupied rooms
        bv.guestGhost.setAlpha(state.up ? (state.down ? 0.36 : 0.24) : 0);
        bv.upArrow.setAlpha(state.up ? 1 : 0);
        bv.downArrow.setAlpha(state.down ? 1 : 0);

        // Warning tag visibility
        bv.warningBadge.setVisible(isTagged);

        // Keyboard/Gamepad focus outline
        bv.focusRing.clear();
        if (this.keyboardFocusActive && this.focusSubIdx === s && this.focusBoxIdx === b) {
          bv.focusRing.lineStyle(2.5, PALETTE.cream, 0.95);
          bv.focusRing.strokeRoundedRect(-halfW - 3, -halfH - 3, bv.boxW + 6, bv.boxH + 6, 8);
        }
      }
    }
  }

  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    // Gentle ambient animations (key-ring glow + lobby guests bobbing + title elevator cruise)
    this.keyGlow.setAlpha(0.24 + 0.16 * Math.sin(this.elapsedTime * 4.2));

    for (let i = 0; i < this.lobbyGuestSprites.length; i++) {
      const sprite = this.lobbyGuestSprites[i];
      if (sprite.visible) {
        sprite.setAngle(Math.sin(this.elapsedTime * 2.4 + i) * 3);
      }
    }

    if (this.screenMode === 'title') {
      // Gently glide elevator up & down on title screen for living hotel showcase
      const t = (Math.sin(this.elapsedTime * 0.7) + 1) * 0.5;
      if (this.floorYs.length === SUBSHELLS.length) {
        const yBottom = this.floorYs[0] + 24;
        const yTop = this.floorYs[SUBSHELLS.length - 1] + 24;
        this.elevatorContainer.setY(Phaser.Math.Linear(yBottom, yTop, t));
      }
      return;
    }

    if (this.screenMode !== 'playing' || this.paused) return;

    // Poll hardware gamepad if connected
    this.pollGamepad();

    // Shift transition countdown
    if (this.shiftTransitionTimer > 0) {
      this.shiftTransitionTimer -= dt;
      if (this.shiftTransitionTimer <= 0) {
        this.shiftTransitionTimer = 0;
        this.beginShift(this.shiftIndex + 1);
      }
      return;
    }

    // Energy meter steady rise (faster with shift difficulty and when Lead Scientist warning dims lights!)
    const baseRate = 2.0 + Math.min(2.8, this.shiftIndex * 0.35);
    const warningMult = this.warningTag.active ? 1.65 : 1.0;
    this.energy = Math.min(100, this.energy + baseRate * warningMult * dt);

    // Pulse warning tag
    if (this.warningTag.active) {
      this.warningTag.timer += dt;
      const bv = this.floorVisuals[this.warningTag.subshellIndex]?.boxes[this.warningTag.boxIndex];
      if (bv) {
        bv.warningBadge.setScale(1 + 0.08 * Math.sin(this.elapsedTime * 9));
      }
    } else if (this.shiftIndex >= 1) {
      // Random Lead Scientist visit countdown
      this.scientistCooldown -= dt;
      if (this.scientistCooldown <= 0) {
        this.scientistCooldown = Math.max(7.0, 12.0 - this.shiftIndex * 0.4);
        this.triggerScientistVisit();
      }
    }

    if (this.energy >= 100) {
      this.triggerGameOver();
    } else {
      this.refreshAllVisuals();
    }
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const now = this.elapsedTime;
    if (now - this.lastGamepadPress < 0.2) return;

    const axX = pad.axes[0] ?? 0;
    const axY = pad.axes[1] ?? 0;
    const up = pad.buttons[12]?.pressed || axY < -0.5;
    const down = pad.buttons[13]?.pressed || axY > 0.5;
    const left = pad.buttons[14]?.pressed || axX < -0.5;
    const right = pad.buttons[15]?.pressed || axX > 0.5;
    const confirm = pad.buttons[0]?.pressed;

    if (up) {
      this.lastGamepadPress = now;
      this.moveKeyboardFocus(1, 0);
    } else if (down) {
      this.lastGamepadPress = now;
      this.moveKeyboardFocus(-1, 0);
    } else if (left) {
      this.lastGamepadPress = now;
      this.moveKeyboardFocus(0, -1);
    } else if (right) {
      this.lastGamepadPress = now;
      this.moveKeyboardFocus(0, 1);
    } else if (confirm) {
      this.lastGamepadPress = now;
      this.handleOrbitalClick(this.focusSubIdx, this.focusBoxIdx);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.stepSimulation(dt);
  }

  public getStateSnapshot(): GameStateSnapshot {
    const shift = getShiftForIndex(this.shiftIndex);
    return {
      screen: this.screenMode,
      score: this.score,
      bestScore: this.bestScore,
      lives: this.screenMode === 'gameover' ? 0 : 1,
      shiftIndex: this.shiftIndex,
      elementSymbol: shift.symbol,
      elementName: shift.name,
      targetElectrons: shift.atomicNumber,
      placedElectrons: countTotalElectrons(this.hotel),
      energy: Math.round(this.energy * 10) / 10,
      streak: this.streak,
      violationsThisShift: this.violationsThisShift,
      warningActive: this.warningTag.active,
      vipActive: this.vipActive,
      configString: formatConfiguration(this.hotel),
      player: {
        floorIndex: this.activeFloorIndex,
        x: Math.round(this.elevatorContainer?.x ?? 0),
        y: Math.round(this.elevatorContainer?.y ?? 0),
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startShift() {
        self.startNewRun();
      },
      clickOrbital(subIdx: number, boxIdx: number) {
        return self.handleOrbitalClick(subIdx, boxIdx);
      },
      triggerScientist() {
        self.triggerScientistVisit();
      },
    };
  }
}
