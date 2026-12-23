import Phaser from 'phaser';
import { PortAudio } from '../audio';
import { COMPOUND_BANK, getShiftConfig, UPGRADE_CATALOG } from '../data/compounds';
import { loadBestScore, registerAutoSave, saveBestScore, vibrateLight } from '../platform';
import type {
  CompoundCategory,
  CompoundEntry,
  GameStateSnapshot,
  ScreenMode,
  UpgradeState,
} from '../types';
import { PortOverlays } from '../ui/overlays';

interface CrateEntity {
  id: number;
  entry: CompoundEntry;
  claimedName: string;
  isMislabeled: boolean;
  isRelabeled: boolean;
  isVip: boolean;
  resolved: boolean;
  resolvedAction: 'cleared' | 'rerouted' | null;
  stability: number;
  maxStability: number;
  hasGull: boolean;
  hissCooldown: number;
  vaporColor: number;
  container: Phaser.GameObjects.Container;
  crateSprite: Phaser.GameObjects.Image;
  selectRing: Phaser.GameObjects.Graphics;
  tagBg: Phaser.GameObjects.Graphics;
  formulaText: Phaser.GameObjects.Text;
  nameText: Phaser.GameObjects.Text;
  badgeText: Phaser.GameObjects.Text;
  hintStrip: Phaser.GameObjects.Text;
  stabilityBg: Phaser.GameObjects.Rectangle;
  stabilityFill: Phaser.GameObjects.Rectangle;
  stampMark: Phaser.GameObjects.Container | null;
  gullSprite: Phaser.GameObjects.Image | null;
}

interface DeskButton {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  subLabel: Phaser.GameObjects.Text;
  width: number;
  height: number;
  baseColor: number;
  borderColor: number;
}

const VAPOR_COLORS: Record<CompoundCategory, number> = {
  transition: 0xd97d36,
  polyatomic: 0x6ab56c,
  covalent: 0x67a7c9,
};

export class DeskScene extends Phaser.Scene {
  private audio!: PortAudio;
  private overlays!: PortOverlays;

  private deskBg!: Phaser.GameObjects.Image;
  private conveyorBelt!: Phaser.GameObjects.TileSprite;
  private inspectionZoneGfx!: Phaser.GameObjects.Graphics;
  private hudBarGfx!: Phaser.GameObjects.Graphics;
  private hudShiftText!: Phaser.GameObjects.Text;
  private hudProgressText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private hudLivesText!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;

  private handbookProp!: Phaser.GameObjects.Image;
  private handbookBadge!: Phaser.GameObjects.Text;
  private stampProp!: Phaser.GameObjects.Image;
  private stampHomeX = 0;
  private stampHomeY = 0;

  private btnStamp!: DeskButton;
  private btnRelabel!: DeskButton;
  private btnReroute!: DeskButton;

  private toastContainer!: Phaser.GameObjects.Container;
  private toastBg!: Phaser.GameObjects.Graphics;
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;

  private vipBanner!: Phaser.GameObjects.Container;
  private vipBannerText!: Phaser.GameObjects.Text;

  // Game state
  private screenMode: ScreenMode = 'title';
  private paused = false;
  private score = 0;
  private bestScore = 0;
  private credits = 0;
  private lives = 3;
  private readonly maxLives = 3;
  private shift = 1;
  private streak = 0;
  private cratesClearedInShift = 0;
  private cratesTargetInShift = 6;
  private totalInspected = 0;
  private totalCorrect = 0;
  private totalMistakes = 0;
  private shiftCleared = 0;
  private shiftMistakes = 0;

  private upgrades: UpgradeState = {
    tabTransition: false,
    tabPolyatomic: false,
    tabCovalent: false,
    conveyorBrakes: false,
    gullWhistle: false,
  };

  private crates: CrateEntity[] = [];
  private nextCrateId = 1;
  private selectedCrateId: number | null = null;
  private spawnTimer = 0;
  private gullTimer = 10;
  private recentCompoundIds: string[] = [];

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private beltY = 360;
  private beltHeight = 200;
  private crateDisplaySize = 196;

  private unsubscribeAutoSave: (() => void) | null = null;
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'DeskScene' });
  }

  public preload(): void {
    this.load.image('desk_bg', 'assets/backgrounds/desk_bg.png');
    this.load.image('conveyor_belt', 'assets/backgrounds/conveyor_belt.png');
    this.load.image('crate_standard', 'assets/sprites/crate_standard.png');
    this.load.image('crate_vip', 'assets/sprites/crate_vip.png');
    this.load.image('rubber_stamp', 'assets/sprites/rubber_stamp.png');
    this.load.image('sooty_gull', 'assets/sprites/sooty_gull.png');
    this.load.image('handbook', 'assets/sprites/handbook.png');

    this.load.audio('bgm_port', 'assets/audio/port_theme.mp3');
    this.load.audio('sfx_stamp', 'assets/audio/stamp.wav');
    this.load.audio('sfx_correct', 'assets/audio/correct.wav');
    this.load.audio('sfx_wrong', 'assets/audio/wrong.wav');
    this.load.audio('sfx_hiss', 'assets/audio/hiss.wav');
    this.load.audio('sfx_gull', 'assets/audio/gull.wav');
    this.load.audio('sfx_vip_horn', 'assets/audio/vip_horn.wav');
    this.load.audio('sfx_page_flip', 'assets/audio/page_flip.wav');
    this.load.audio('sfx_click', 'assets/audio/click.wav');
    this.load.audio('sfx_shift_complete', 'assets/audio/shift_complete.wav');
  }

  public create(): void {
    this.resetRunState();
    this.audio = new PortAudio(this);
    this.createParticleTexture();

    // Background Desk
    this.deskBg = this.add.image(0, 0, 'desk_bg').setOrigin(0.5).setDepth(0);

    // Conveyor Belt TileSprite
    this.conveyorBelt = this.add
      .tileSprite(0, 0, 1280, 220, 'conveyor_belt')
      .setOrigin(0.5)
      .setDepth(2);

    // Subtle brass inspection zone highlight in center of belt
    this.inspectionZoneGfx = this.add.graphics().setDepth(3);

    // Interactive Desk Props (Handbook on left, Rubber Stamp on right)
    this.handbookProp = this.add
      .image(0, 0, 'handbook')
      .setDepth(18)
      .setInteractive({ useHandCursor: true });
    this.handbookProp.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.screenMode !== 'playing') return;
      this.openHandbook();
    });

    this.handbookBadge = this.add
      .text(0, 0, 'HANDBOOK [H]', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f4ead2',
        backgroundColor: '#3b2216',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(19);

    this.stampProp = this.add
      .image(0, 0, 'rubber_stamp')
      .setDepth(45)
      .setInteractive({ useHandCursor: true });
    this.stampProp.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.screenMode !== 'playing' || this.paused) return;
      this.handleStampAction();
    });

    // Bottom Tactile Action Buttons
    this.btnStamp = this.createDeskButton('STAMP CLEARED', '[SPACE]', 0x1f6b3b, 0x144525, () => {
      this.audio.unlockAndStartBgm();
      this.handleStampAction();
    });
    this.btnRelabel = this.createDeskButton('FIX LABEL', '[F]', 0xc99b44, 0x5c4012, () => {
      this.audio.unlockAndStartBgm();
      this.openRelabelForSelected();
    }, '#24130b', '#4d3110');
    this.btnReroute = this.createDeskButton('REROUTE', '[R]', 0x9e3e22, 0x541b0c, () => {
      this.audio.unlockAndStartBgm();
      this.handleRerouteAction();
    });

    // Top HUD Ledger Bar
    this.createTopHud();

    // Feedback Toast
    this.toastContainer = this.add.container(0, 0).setDepth(55).setVisible(false);
    this.toastBg = this.add.graphics();
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#f4ead2',
        align: 'center',
        wordWrap: { width: 520 },
      })
      .setOrigin(0.5);
    this.toastContainer.add([this.toastBg, this.toastText]);

    // VIP Freighter Rush Banner
    this.vipBanner = this.add.container(0, 0).setDepth(56).setVisible(false);
    const vipBg = this.add.graphics();
    vipBg.fillStyle(0x2b170b, 0.94);
    vipBg.lineStyle(3, 0xe8be66, 1);
    vipBg.fillRoundedRect(-220, -24, 440, 48, 6);
    vipBg.strokeRoundedRect(-220, -24, 440, 48, 6);
    this.vipBannerText = this.add
      .text(0, 0, 'VIP FREIGHTER RUSH  •  2X BONUS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#f6d27a',
      })
      .setOrigin(0.5);
    this.vipBanner.add([vipBg, this.vipBannerText]);

    // Diegetic HTML Overlays
    this.overlays = new PortOverlays({
      onStartGame: () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('sfx_click', 0.6);
        this.startNewRun();
      },
      onRestartGame: () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('sfx_click', 0.6);
        this.startNewRun();
      },
      onNextShift: () => {
        this.audio.unlockAndStartBgm();
        this.audio.play('sfx_click', 0.6);
        this.beginShift(this.shift + 1);
      },
      onBuyUpgrade: (key) => {
        this.purchaseUpgrade(key);
      },
      onSelectRelabel: (chosenName) => this.handleRelabelSelection(chosenName),
      onCloseRelabel: () => {
        this.audio.play('sfx_click', 0.45);
        this.overlays.hideRelabel();
      },
      onOpenHandbook: () => {
        this.audio.unlockAndStartBgm();
        this.openHandbook();
      },
      onCloseHandbook: () => {
        this.closeHandbook();
      },
      onTabFlip: () => {
        this.audio.play('sfx_page_flip', 0.55);
      },
    });

    // Keyboard Controls
    this.bindKeyboard();

    // Responsive Layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.unsubscribeAutoSave?.();
      this.unsubscribeAutoSave = null;
      this.audio.destroy();
    });

    // Hydrate best score asynchronously without blocking boot
    loadBestScore().then((best) => {
      this.bestScore = Math.max(this.bestScore, best);
      this.overlays.setBestScore(this.bestScore);
    });

    this.unsubscribeAutoSave = registerAutoSave(() => ({
      port_inspector_best_score: Math.max(this.bestScore, this.score),
    }));

    // Show Title Dossier over live animated desk
    this.overlays.showTitle(this.bestScore);
    this.registerWindowHandle();
    this.refreshHud();
  }

  private createParticleTexture(): void {
    if (!this.textures.exists('vapor_puff')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 14);
      g.generateTexture('vapor_puff', 32, 32);
      g.destroy();
    }
    if (!this.textures.exists('feather_puff')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xf5efe0, 1);
      g.fillEllipse(14, 8, 22, 9);
      g.generateTexture('feather_puff', 28, 16);
      g.destroy();
    }
  }

  private createDeskButton(
    title: string,
    shortcut: string,
    baseColor: number,
    borderColor: number,
    onClick: () => void,
    labelColor = '#fdf6e3',
    subColor = '#f0ddb2'
  ): DeskButton {
    const container = this.add.container(0, 0).setDepth(30);
    const bg = this.add.graphics();
    const label = this.add
      .text(0, -6, title, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: labelColor,
      })
      .setOrigin(0.5);
    const subLabel = this.add
      .text(0, 12, shortcut, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: subColor,
      })
      .setOrigin(0.5);

    container.add([bg, label, subLabel]);

    const btn: DeskButton = {
      container,
      bg,
      label,
      subLabel,
      width: 170,
      height: 52,
      baseColor,
      borderColor,
    };

    const hitArea = new Phaser.Geom.Rectangle(-85, -26, 170, 52);
    container.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);
    if (container.input) {
      container.input.cursor = 'pointer';
    }
    container.on('pointerdown', () => {
      if (this.screenMode !== 'playing' || this.paused) return;
      this.tweens.add({
        targets: container,
        scaleX: 0.95,
        scaleY: 0.95,
        duration: 60,
        yoyo: true,
      });
      onClick();
    });

    this.redrawDeskButton(btn);
    return btn;
  }

  private redrawDeskButton(btn: DeskButton): void {
    btn.bg.clear();
    const hw = btn.width / 2;
    const hh = btn.height / 2;
    // Drop shadow
    btn.bg.fillStyle(0x160b05, 0.6);
    btn.bg.fillRoundedRect(-hw, -hh + 4, btn.width, btn.height, 6);
    // Main plate
    btn.bg.fillStyle(btn.baseColor, 1);
    btn.bg.lineStyle(2.5, btn.borderColor, 1);
    btn.bg.fillRoundedRect(-hw, -hh, btn.width, btn.height, 6);
    btn.bg.strokeRoundedRect(-hw, -hh, btn.width, btn.height, 6);
    // Brass inner highlight
    btn.bg.lineStyle(1, 0xf2d48f, 0.45);
    btn.bg.strokeRoundedRect(-hw + 3, -hh + 3, btn.width - 6, btn.height - 6, 4);

    if (btn.container.input?.hitArea instanceof Phaser.Geom.Rectangle) {
      btn.container.input.hitArea.setTo(-hw, -hh, btn.width, btn.height);
    }
  }

  private createTopHud(): void {
    this.hudBarGfx = this.add.graphics().setDepth(40);
    const style: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#f4ead2',
    };
    this.hudShiftText = this.add.text(0, 0, 'SHIFT 1', style).setOrigin(0, 0.5).setDepth(41);
    this.hudProgressText = this.add.text(0, 0, 'CRATES 0/6', style).setOrigin(0, 0.5).setDepth(41);
    this.hudScoreText = this.add
      .text(0, 0, 'SCORE 0', { ...style, color: '#f5d27a' })
      .setOrigin(0.5, 0.5)
      .setDepth(41);
    this.hudStreakText = this.add
      .text(0, 0, '', { ...style, fontSize: '13px', color: '#8be09b' })
      .setOrigin(0.5, 0.5)
      .setDepth(41);
    this.hudLivesText = this.add
      .text(0, 0, '♥ ♥ ♥', { ...style, fontSize: '19px', color: '#e35d52' })
      .setOrigin(1, 0.5)
      .setDepth(41);

    this.muteBtn = this.add.container(0, 0).setDepth(42);
    const mBg = this.add.graphics();
    mBg.fillStyle(0x3b2216, 0.95);
    mBg.lineStyle(2, 0xc99b44, 1);
    mBg.fillRoundedRect(-36, -18, 72, 36, 5);
    mBg.strokeRoundedRect(-36, -18, 72, 36, 5);
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f4ead2',
      })
      .setOrigin(0.5);
    this.muteBtn.add([mBg, this.muteBtnText]);
    this.muteBtn.setInteractive(new Phaser.Geom.Rectangle(-36, -18, 72, 36), Phaser.Geom.Rectangle.Contains);
    if (this.muteBtn.input) this.muteBtn.input.cursor = 'pointer';
    this.muteBtn.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTED' : 'SFX ON');
    });
  }

  private bindKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    kb.on('keydown-SPACE', () => {
      if (this.screenMode !== 'playing' || this.paused) return;
      if (this.overlays.isRelabelOpen()) return;
      this.audio.unlockAndStartBgm();
      this.handleStampAction();
    });
    kb.on('keydown-F', () => {
      if (this.screenMode !== 'playing' || this.paused) return;
      this.audio.unlockAndStartBgm();
      if (this.overlays.isRelabelOpen()) {
        this.overlays.hideRelabel();
      } else {
        this.openRelabelForSelected();
      }
    });
    kb.on('keydown-R', () => {
      if (this.screenMode !== 'playing' || this.paused) return;
      if (this.overlays.isRelabelOpen()) return;
      this.audio.unlockAndStartBgm();
      this.handleRerouteAction();
    });
    kb.on('keydown-H', () => {
      if (this.screenMode === 'playing') {
        this.audio.unlockAndStartBgm();
        if (this.overlays.isHandbookOpen()) {
          this.closeHandbook();
        } else {
          this.openHandbook();
        }
      }
    });
    kb.on('keydown-ESC', () => {
      if (this.overlays.isHandbookOpen()) {
        this.closeHandbook();
      } else if (this.overlays.isRelabelOpen()) {
        this.overlays.hideRelabel();
      }
    });
    kb.on('keydown-ONE', () => this.overlays.triggerRelabelChoiceByIndex(0));
    kb.on('keydown-TWO', () => this.overlays.triggerRelabelChoiceByIndex(1));
    kb.on('keydown-THREE', () => this.overlays.triggerRelabelChoiceByIndex(2));
    kb.on('keydown-FOUR', () => this.overlays.triggerRelabelChoiceByIndex(3));
  }

  private layoutScene(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(300, height);
    const compact = this.viewH < 460 || this.viewW < 760;

    // Cover background proportionally
    const bgTex = this.textures.get('desk_bg').getSourceImage();
    const bgScale = Math.max(this.viewW / bgTex.width, this.viewH / bgTex.height);
    this.deskBg.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);

    // Conveyor belt positioned across center desk track
    this.beltY = Math.round(this.viewH * (compact ? 0.47 : 0.48));
    this.beltHeight = Math.round(Phaser.Math.Clamp(this.viewH * (compact ? 0.42 : 0.34), 145, 255));
    this.crateDisplaySize = Math.round(this.beltHeight * 0.94);

    const beltTexH = this.textures.get('conveyor_belt').getSourceImage().height || 1024;
    const tileScaleY = this.beltHeight / beltTexH;
    this.conveyorBelt
      .setPosition(this.viewW / 2, this.beltY)
      .setSize(this.viewW, this.beltHeight)
      .setTileScale(tileScaleY, tileScaleY);

    // Inspection zone brass bracket in center of belt
    this.inspectionZoneGfx.clear();
    const zoneW = Math.min(this.viewW * 0.44, this.crateDisplaySize * 2.1);
    const zoneH = this.beltHeight + 12;
    this.inspectionZoneGfx.lineStyle(2, 0xe8be66, 0.35);
    this.inspectionZoneGfx.strokeRoundedRect(
      this.viewW / 2 - zoneW / 2,
      this.beltY - zoneH / 2,
      zoneW,
      zoneH,
      8
    );

    // Top HUD bar (safe top-left clearance on phones)
    const hudH = compact ? 44 : 52;
    const hudY = compact ? 28 : 34;
    const hudPadX = compact ? 16 : 24;
    const barW = this.viewW - hudPadX * 2;
    this.hudBarGfx.clear();
    this.hudBarGfx.fillStyle(0x26140b, 0.9);
    this.hudBarGfx.lineStyle(2, 0xc99b44, 0.95);
    this.hudBarGfx.fillRoundedRect(hudPadX, hudY - hudH / 2, barW, hudH, 6);
    this.hudBarGfx.strokeRoundedRect(hudPadX, hudY - hudH / 2, barW, hudH, 6);

    const hudFontSize = compact ? '13px' : '15px';
    this.hudShiftText.setFontSize(hudFontSize).setPosition(hudPadX + 14, hudY);
    this.hudProgressText
      .setFontSize(hudFontSize)
      .setPosition(hudPadX + (compact ? 94 : 118), hudY);
    this.hudScoreText.setFontSize(compact ? '14px' : '17px').setPosition(this.viewW / 2, hudY - (compact ? 0 : 4));
    this.hudStreakText.setPosition(this.viewW / 2, hudY + 13).setVisible(!compact && this.streak >= 2);
    this.muteBtn.setPosition(this.viewW - hudPadX - 46, hudY);
    this.hudLivesText
      .setFontSize(compact ? '16px' : '20px')
      .setPosition(this.viewW - hudPadX - 94, hudY);

    // Bottom desk controls & props
    const bottomY = this.viewH - (compact ? 36 : 54);
    const btnGap = compact ? 10 : 18;
    const btnW = compact ? Math.min(138, (this.viewW - 180) / 3) : 176;
    const btnH = compact ? 46 : 54;

    const buttons = [this.btnStamp, this.btnRelabel, this.btnReroute];
    buttons.forEach((b, idx) => {
      b.width = Math.max(106, btnW);
      b.height = btnH;
      b.label.setFontSize(compact ? '12px' : '14px');
      b.subLabel.setVisible(!compact);
      b.label.setY(compact ? 0 : -7);
      this.redrawDeskButton(b);
      const offsetX = (idx - 1) * (b.width + btnGap);
      b.container.setPosition(this.viewW / 2 + offsetX, bottomY);
    });

    // Handbook prop on lower-left desk
    const propScale = compact ? 0.24 : 0.36;
    const leftPropX = Math.max(54, hudPadX + (compact ? 38 : 66));
    this.handbookProp.setPosition(leftPropX, bottomY - (compact ? 4 : 8)).setScale(propScale);
    this.handbookBadge
      .setPosition(leftPropX, bottomY + (compact ? 22 : 34))
      .setFontSize(compact ? '10px' : '12px');

    // Rubber stamp prop on lower-right desk
    this.stampHomeX = this.viewW - Math.max(54, hudPadX + (compact ? 38 : 68));
    this.stampHomeY = bottomY - (compact ? 4 : 10);
    this.stampProp.setPosition(this.stampHomeX, this.stampHomeY).setScale(compact ? 0.3 : 0.44);

    // Toast & VIP banner positions
    this.toastContainer.setPosition(this.viewW / 2, hudY + hudH / 2 + 26);
    this.vipBanner.setPosition(this.viewW / 2, this.beltY - this.beltHeight / 2 - 30);

    // Reposition existing crates onto belt Y and scale
    for (const crate of this.crates) {
      crate.container.y = this.beltY;
      this.scaleCrateVisuals(crate);
    }
  }

  private resetRunState(): void {
    this.screenMode = 'title';
    this.paused = false;
    this.score = 0;
    this.credits = 0;
    this.lives = this.maxLives;
    this.shift = 1;
    this.streak = 0;
    this.cratesClearedInShift = 0;
    this.cratesTargetInShift = getShiftConfig(1).cratesTarget;
    this.totalInspected = 0;
    this.totalCorrect = 0;
    this.totalMistakes = 0;
    this.shiftCleared = 0;
    this.shiftMistakes = 0;
    this.upgrades = {
      tabTransition: false,
      tabPolyatomic: false,
      tabCovalent: false,
      conveyorBrakes: false,
      gullWhistle: false,
    };
    this.recentCompoundIds = [];
    this.clearAllCrates();
  }

  private startNewRun(): void {
    this.resetRunState();
    this.overlays.hideAllModals();
    this.beginShift(1);
  }

  private beginShift(shiftNum: number): void {
    this.clearAllCrates();
    this.overlays.hideAllModals();
    this.screenMode = 'playing';
    this.paused = false;
    this.shift = shiftNum;
    const cfg = getShiftConfig(shiftNum);
    this.cratesClearedInShift = 0;
    this.cratesTargetInShift = cfg.cratesTarget;
    this.shiftCleared = 0;
    this.shiftMistakes = 0;
    this.spawnTimer = cfg.spawnIntervalSec * 0.72;
    this.gullTimer = this.upgrades.gullWhistle ? cfg.gullIntervalSec * 1.9 : cfg.gullIntervalSec * 0.85;
    const firstCrate = this.spawnCrate(false);
    firstCrate.container.x = Math.max(130, this.crateDisplaySize * 0.75);
    this.refreshHud();
    this.showToast(`Shift ${shiftNum} started — inspect ${cfg.cratesTarget} crates!`, 0x3b2216, 2.2);
  }

  private clearAllCrates(): void {
    for (const c of this.crates) {
      c.container.destroy();
    }
    this.crates = [];
    this.selectedCrateId = null;
  }

  public update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.1);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    const cfg = getShiftConfig(this.shift);
    const brakeFactor = this.upgrades.conveyorBrakes ? 0.8 : 1.0;
    const beltSpeed = cfg.beltSpeedPxPerSec * brakeFactor;

    // Always scroll conveyor gently on title screen for living world
    if (this.screenMode === 'title') {
      this.conveyorBelt.tilePositionX -= 28 * dt;
      return;
    }

    if (this.screenMode !== 'playing' || this.paused) {
      return;
    }

    // Scroll conveyor belt
    const beltTexH = this.textures.get('conveyor_belt').getSourceImage().height || 1024;
    const tileScaleY = this.beltHeight / beltTexH;
    this.conveyorBelt.tilePositionX -= (beltSpeed / Math.max(0.05, tileScaleY)) * dt;

    // Toast decay
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastContainer.setVisible(false);
      }
    }

    // Spawn crates
    this.spawnTimer -= dt;
    const unresolvedCount = this.crates.filter((c) => !c.resolved).length;
    const needMore = this.cratesClearedInShift + unresolvedCount < this.cratesTargetInShift;
    const hasLeftRoom = this.crates.every((c) => c.container.x > this.crateDisplaySize * 1.25);

    if (this.spawnTimer <= 0 && needMore && unresolvedCount < 3 && hasLeftRoom) {
      const isVip = Math.random() < cfg.vipChance && this.cratesClearedInShift > 0;
      this.spawnCrate(isVip);
      this.spawnTimer = cfg.spawnIntervalSec;
    }

    // Sooty gull visits
    this.gullTimer -= dt;
    if (this.gullTimer <= 0) {
      this.trySpawnGull();
      this.gullTimer = this.upgrades.gullWhistle ? cfg.gullIntervalSec * 1.9 : cfg.gullIntervalSec;
    }

    // Update crates
    for (let i = this.crates.length - 1; i >= 0; i--) {
      const crate = this.crates[i];
      if (crate.resolved) {
        crate.container.x += beltSpeed * 3.8 * dt;
        if (crate.container.x > this.viewW + this.crateDisplaySize) {
          crate.container.destroy();
          this.crates.splice(i, 1);
        }
        continue;
      }

      const speedMult = crate.isVip ? 1.18 : 1.0;
      crate.container.x += beltSpeed * speedMult * dt;
      crate.stability -= dt;

      // Update stability bar
      const ratio = Phaser.Math.Clamp(crate.stability / crate.maxStability, 0, 1);
      crate.stabilityFill.setScale(ratio, 1);
      if (ratio < 0.35) {
        crate.stabilityFill.setFillStyle(0xc93628);
        crate.hissCooldown -= dt;
        if (crate.hissCooldown <= 0) {
          crate.hissCooldown = 0.7;
          this.emitVaporHiss(crate);
        }
        // Subtle rattle when destabilizing
        crate.crateSprite.x = Math.sin(this.time.now * 0.045) * 2.2;
      } else if (ratio < 0.65) {
        crate.stabilityFill.setFillStyle(0xd99226);
        crate.crateSprite.x = 0;
      } else {
        crate.stabilityFill.setFillStyle(0x2f854b);
        crate.crateSprite.x = 0;
      }

      // Check destabilization or falling off right end of belt
      const passedRight = crate.container.x > this.viewW + this.crateDisplaySize * 0.45;
      if (crate.stability <= 0 || passedRight) {
        this.handleCrateFailed(
          crate,
          crate.stability <= 0
            ? `${crate.entry.formula} destabilized on the belt!`
            : `${crate.entry.formula} slipped past the desk!`
        );
        crate.container.destroy();
        this.crates.splice(i, 1);
      }
    }

    // Auto-select first unresolved crate if none selected
    if (this.selectedCrateId === null || !this.getSelectedCrate()) {
      const first = this.crates.find((c) => !c.resolved);
      this.selectCrate(first ? first.id : null);
    }

    this.checkShiftComplete();
  }

  private pickCompound(): CompoundEntry {
    const pool = COMPOUND_BANK.filter((c) => !this.recentCompoundIds.includes(c.id));
    const source = pool.length > 0 ? pool : COMPOUND_BANK;
    const entry = source[Math.floor(Math.random() * source.length)];
    this.recentCompoundIds.push(entry.id);
    if (this.recentCompoundIds.length > 14) {
      this.recentCompoundIds.shift();
    }
    return entry;
  }

  private spawnCrate(isVip: boolean): CrateEntity {
    const cfg = getShiftConfig(this.shift);
    const entry = this.pickCompound();
    const isMislabeled = Math.random() < cfg.mislabelChance;
    const claimedName = isMislabeled
      ? entry.wrongNames[Math.floor(Math.random() * entry.wrongNames.length)]
      : entry.correctName;

    const maxStability = isVip ? cfg.crateStabilitySec * 0.78 : cfg.crateStabilitySec;
    const startX = -this.crateDisplaySize * 0.55;
    const container = this.add.container(startX, this.beltY).setDepth(12);

    const crateSprite = this.add
      .image(0, 0, isVip ? 'crate_vip' : 'crate_standard')
      .setOrigin(0.5);

    const selectRing = this.add.graphics();
    const tagBg = this.add.graphics();

    const badgeText = this.add
      .text(0, -52, isVip ? '★ VIP PRIORITY ★' : 'MANIFEST TAG', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: isVip ? '#8a1c14' : '#73583c',
      })
      .setOrigin(0.5);

    const formulaText = this.add
      .text(0, -24, entry.formula, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#20130a',
      })
      .setOrigin(0.5);

    const nameText = this.add
      .text(0, 14, claimedName, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#2d1c11',
        align: 'center',
        wordWrap: { width: 132 },
      })
      .setOrigin(0.5);

    const hintStrip = this.add
      .text(0, 44, this.getQuickRefBadge(entry.category), {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '9px',
        fontStyle: 'bold',
        color: '#1d5e34',
      })
      .setOrigin(0.5);

    const stabilityBg = this.add.rectangle(0, 56, 118, 7, 0x3b281c).setOrigin(0.5);
    const stabilityFill = this.add.rectangle(-59, 56, 118, 7, 0x2f854b).setOrigin(0, 0.5);

    container.add([
      selectRing,
      crateSprite,
      tagBg,
      badgeText,
      formulaText,
      nameText,
      hintStrip,
      stabilityBg,
      stabilityFill,
    ]);

    const crate: CrateEntity = {
      id: this.nextCrateId++,
      entry,
      claimedName,
      isMislabeled,
      isRelabeled: false,
      isVip,
      resolved: false,
      resolvedAction: null,
      stability: maxStability,
      maxStability,
      hasGull: false,
      hissCooldown: 0.2,
      vaporColor: VAPOR_COLORS[entry.category],
      container,
      crateSprite,
      selectRing,
      tagBg,
      formulaText,
      nameText,
      badgeText,
      hintStrip,
      stabilityBg,
      stabilityFill,
      stampMark: null,
      gullSprite: null,
    };

    this.scaleCrateVisuals(crate);

    // Make crate clickable/tappable
    const hitSize = this.crateDisplaySize * 0.92;
    container.setInteractive(
      new Phaser.Geom.Rectangle(-hitSize / 2, -hitSize / 2, hitSize, hitSize),
      Phaser.Geom.Rectangle.Contains
    );
    if (container.input) container.input.cursor = 'pointer';
    container.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.screenMode !== 'playing' || this.paused || crate.resolved) return;
      if (crate.hasGull) {
        this.shooGull(crate);
        return;
      }
      if (this.selectedCrateId === crate.id) {
        this.openRelabelForSelected();
      } else {
        this.audio.play('sfx_click', 0.4);
        this.selectCrate(crate.id);
      }
    });

    this.crates.push(crate);

    if (this.selectedCrateId === null) {
      this.selectCrate(crate.id);
    }

    if (isVip) {
      this.announceVipRush();
    }

    return crate;
  }

  private getQuickRefBadge(category: CompoundCategory): string {
    if (category === 'transition' && this.upgrades.tabTransition) return 'TAB: ROMAN NUMERAL';
    if (category === 'polyatomic' && this.upgrades.tabPolyatomic) return 'TAB: -IDE / -ATE / -ITE';
    if (category === 'covalent' && this.upgrades.tabCovalent) return 'TAB: GREEK PREFIX';
    return '';
  }

  private scaleCrateVisuals(crate: CrateEntity): void {
    // crate_standard and crate_vip have 320px opaque body inside 512px padded canvas
    const spriteScale = this.crateDisplaySize / 320;
    crate.crateSprite.setScale(spriteScale);

    const tagW = Math.round(this.crateDisplaySize * 0.72);
    const tagH = Math.round(this.crateDisplaySize * 0.68);

    crate.tagBg.clear();
    crate.tagBg.fillStyle(crate.isRelabeled ? 0xfbf6e4 : 0xf4ead2, 0.98);
    crate.tagBg.lineStyle(2, crate.isRelabeled ? 0x1f6b3b : 0x5c4128, 1);
    crate.tagBg.fillRoundedRect(-tagW / 2, -tagH / 2, tagW, tagH, 4);
    crate.tagBg.strokeRoundedRect(-tagW / 2, -tagH / 2, tagW, tagH, 4);

    const compact = this.crateDisplaySize < 165;
    crate.badgeText.setY(-tagH * 0.38).setFontSize(compact ? '9px' : '10px');
    crate.formulaText.setY(-tagH * 0.16).setFontSize(compact ? '19px' : '24px');
    crate.nameText
      .setY(tagH * 0.12)
      .setFontSize(compact ? '12px' : '15px')
      .setWordWrapWidth(tagW - 14);
    crate.hintStrip.setY(tagH * 0.34).setFontSize(compact ? '8px' : '9px');

    const isSelected = crate.id === this.selectedCrateId && !crate.resolved;
    crate.selectRing.clear();
    if (isSelected) {
      const r = this.crateDisplaySize * 0.54;
      crate.selectRing.lineStyle(4, 0xf5cf6b, 0.95);
      crate.selectRing.strokeRoundedRect(-r, -r, r * 2, r * 2, 10);
    }

    if (crate.container.input?.hitArea instanceof Phaser.Geom.Rectangle) {
      const hitSize = this.crateDisplaySize * 0.94;
      crate.container.input.hitArea.setTo(-hitSize / 2, -hitSize / 2, hitSize, hitSize);
    }
  }

  private selectCrate(id: number | null): void {
    this.selectedCrateId = id;
    for (const c of this.crates) {
      this.scaleCrateVisuals(c);
    }
    if (this.overlays.isRelabelOpen()) {
      this.overlays.hideRelabel();
    }
  }

  private getSelectedCrate(): CrateEntity | null {
    if (this.selectedCrateId === null) return null;
    return this.crates.find((c) => c.id === this.selectedCrateId && !c.resolved) ?? null;
  }

  private handleStampAction(): void {
    const crate = this.getSelectedCrate();
    if (!crate) return;
    if (crate.hasGull) {
      this.shooGull(crate);
      return;
    }

    this.totalInspected++;
    this.animateStampSlam(crate.container.x, crate.container.y);
    this.audio.play('sfx_stamp', 0.7);
    vibrateLight(16);

    if (!crate.isMislabeled) {
      // Correctly stamped valid (or freshly relabeled) crate!
      crate.resolved = true;
      crate.resolvedAction = 'cleared';
      this.addStampMark(crate, 'CLEARED', 0x1f6b3b);

      this.streak++;
      this.totalCorrect++;
      this.cratesClearedInShift++;
      this.shiftCleared++;

      const basePts = crate.isRelabeled ? 130 : 100;
      const vipMult = crate.isVip ? 2 : 1;
      const streakBonus = Math.min(80, (this.streak - 1) * 15);
      const earned = (basePts + streakBonus) * vipMult;

      this.score += earned;
      this.credits += Math.round(earned * 0.45);
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveBestScore(this.bestScore);
      }

      this.audio.play('sfx_correct', 0.55);
      this.showToast(
        `${crate.entry.formula} — ${crate.entry.correctName} cleared! +${earned}`,
        0x1f6b3b,
        2.0
      );
      this.selectNextUnresolvedCrate();
      this.refreshHud();
      this.checkShiftComplete();
    } else {
      // Stamped a mislabeled crate as cleared -> Dock Penalty!
      this.applyDockPenalty(
        `Mislabeled! ${crate.entry.formula} is ${crate.entry.correctName}. (${crate.entry.ruleHint})`
      );
      crate.resolved = true;
      crate.resolvedAction = 'rerouted';
      this.addStampMark(crate, 'PENALTY', 0x9e2a22);
      this.selectNextUnresolvedCrate();
    }
  }

  private handleRerouteAction(): void {
    const crate = this.getSelectedCrate();
    if (!crate) return;
    if (crate.hasGull) {
      this.shooGull(crate);
      return;
    }

    this.totalInspected++;
    this.animateStampSlam(crate.container.x, crate.container.y);
    this.audio.play('sfx_stamp', 0.65);
    vibrateLight(12);

    if (crate.isMislabeled) {
      // Rerouted a mislabeled crate safely (smaller reward than relabeling + stamping)
      crate.resolved = true;
      crate.resolvedAction = 'rerouted';
      this.addStampMark(crate, 'REROUTED', 0xb36b17);

      this.streak++;
      this.totalCorrect++;
      this.cratesClearedInShift++;
      this.shiftCleared++;

      const earned = crate.isVip ? 110 : 60;
      this.score += earned;
      this.credits += Math.round(earned * 0.4);
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveBestScore(this.bestScore);
      }

      this.audio.play('sfx_correct', 0.45);
      this.showToast(
        `Rerouted mislabeled ${crate.entry.formula} (+${earned}). Tip: Fix Label for 2× pts!`,
        0x8a5210,
        2.4
      );
      this.selectNextUnresolvedCrate();
      this.refreshHud();
      this.checkShiftComplete();
    } else {
      // Rerouted a valid crate by mistake!
      this.applyDockPenalty(
        `${crate.entry.formula} WAS valid (${crate.entry.correctName})! Should have stamped CLEARED.`
      );
      crate.resolved = true;
      crate.resolvedAction = 'rerouted';
      this.addStampMark(crate, 'ERROR', 0x9e2a22);
      this.selectNextUnresolvedCrate();
    }
  }

  private openRelabelForSelected(): void {
    const crate = this.getSelectedCrate();
    if (!crate) return;
    if (crate.hasGull) {
      this.shooGull(crate);
      return;
    }

    this.audio.play('sfx_page_flip', 0.5);
    const choices = Phaser.Utils.Array.Shuffle([
      crate.entry.correctName,
      ...crate.entry.wrongNames,
    ]);

    const showHint =
      (crate.entry.category === 'transition' && this.upgrades.tabTransition) ||
      (crate.entry.category === 'polyatomic' && this.upgrades.tabPolyatomic) ||
      (crate.entry.category === 'covalent' && this.upgrades.tabCovalent);

    this.overlays.showRelabel(
      crate.entry.formula,
      choices,
      showHint ? crate.entry.ruleHint : null
    );
  }

  private handleRelabelSelection(chosenName: string): boolean {
    const crate = this.getSelectedCrate();
    if (!crate) {
      this.overlays.hideRelabel();
      return false;
    }

    if (chosenName === crate.entry.correctName) {
      crate.claimedName = chosenName;
      crate.isMislabeled = false;
      crate.isRelabeled = true;
      crate.nameText.setText(chosenName).setColor('#18542d');
      crate.stability = Math.min(crate.maxStability, crate.stability + 3.5);
      this.scaleCrateVisuals(crate);
      this.overlays.hideRelabel();
      this.audio.play('sfx_page_flip', 0.6);
      this.showToast(`Tag corrected to ${chosenName} — now STAMP CLEARED!`, 0x1f6b3b, 1.8);
      return true;
    } else {
      this.audio.play('sfx_wrong', 0.55);
      crate.stability = Math.max(1.5, crate.stability - 2.5);
      this.streak = 0;
      this.totalMistakes++;
      this.shiftMistakes++;
      this.showToast(`Not quite! Check ${crate.entry.formula} in your Handbook.`, 0x9e2a22, 1.8);
      this.refreshHud();
      return false;
    }
  }

  private handleCrateFailed(crate: CrateEntity, reason: string): void {
    this.totalInspected++;
    if (crate.id === this.selectedCrateId) {
      this.overlays.hideRelabel();
      this.selectedCrateId = null;
    }
    this.applyDockPenalty(reason);
  }

  private applyDockPenalty(message: string): void {
    this.lives = Math.max(0, this.lives - 1);
    this.streak = 0;
    this.totalMistakes++;
    this.shiftMistakes++;
    this.audio.play('sfx_wrong', 0.7);
    vibrateLight(35);
    this.cameras.main.shake(180, 0.006);
    this.showToast(message, 0x9e2a22, 2.8);
    this.refreshHud();

    if (this.lives <= 0) {
      this.triggerGameOver('Dock integrity reached zero after repeated nomenclature errors.');
    }
  }

  private selectNextUnresolvedCrate(): void {
    const next = this.crates.find((c) => !c.resolved);
    this.selectCrate(next ? next.id : null);
  }

  private addStampMark(crate: CrateEntity, label: string, color: number): void {
    if (crate.stampMark) crate.stampMark.destroy();
    const mark = this.add.container(0, 2);
    const gfx = this.add.graphics();
    gfx.lineStyle(3, color, 0.9);
    gfx.strokeRoundedRect(-54, -18, 108, 36, 4);
    gfx.fillStyle(color, 0.14);
    gfx.fillRoundedRect(-54, -18, 108, 36, 4);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: `#${color.toString(16).padStart(6, '0')}`,
      })
      .setOrigin(0.5);
    mark.add([gfx, txt]);
    mark.setRotation(Phaser.Math.FloatBetween(-0.22, 0.22));
    mark.setScale(1.35);
    this.tweens.add({
      targets: mark,
      scaleX: 1,
      scaleY: 1,
      duration: 120,
      ease: 'Back.easeOut',
    });
    crate.container.add(mark);
    crate.stampMark = mark;
  }

  private animateStampSlam(targetX: number, targetY: number): void {
    this.tweens.killTweensOf(this.stampProp);
    this.tweens.add({
      targets: this.stampProp,
      x: targetX,
      y: targetY - 12,
      scaleX: this.stampProp.scaleX * 0.9,
      scaleY: this.stampProp.scaleY * 0.9,
      duration: 90,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.tweens.add({
          targets: this.stampProp,
          x: this.stampHomeX,
          y: this.stampHomeY,
          scaleX: this.viewH < 460 || this.viewW < 760 ? 0.3 : 0.44,
          scaleY: this.viewH < 460 || this.viewW < 760 ? 0.3 : 0.44,
          duration: 190,
          ease: 'Quad.easeOut',
        });
      },
    });
  }

  private emitVaporHiss(crate: CrateEntity): void {
    this.audio.play('sfx_hiss', 0.26);
    const half = this.crateDisplaySize * 0.36;
    for (let i = 0; i < 4; i++) {
      const px = crate.container.x + Phaser.Math.Between(-half, half);
      const py = crate.container.y + Phaser.Math.Between(-half, half);
      const puff = this.add
        .image(px, py, 'vapor_puff')
        .setDepth(24)
        .setTint(crate.vaporColor)
        .setAlpha(0.65)
        .setScale(0.35);
      this.tweens.add({
        targets: puff,
        y: py - Phaser.Math.Between(28, 52),
        x: px + Phaser.Math.Between(-16, 16),
        scaleX: 1.15,
        scaleY: 1.15,
        alpha: 0,
        duration: 620,
        ease: 'Quad.easeOut',
        onComplete: () => puff.destroy(),
      });
    }
  }

  private trySpawnGull(): void {
    const candidates = this.crates.filter(
      (c) => !c.resolved && !c.hasGull && c.container.x > 100 && c.container.x < this.viewW - 140
    );
    if (candidates.length === 0) return;
    const target = candidates[Math.floor(Math.random() * candidates.length)];
    this.attachGullToCrate(target);
  }

  private attachGullToCrate(crate: CrateEntity): void {
    if (crate.hasGull) return;
    crate.hasGull = true;
    const gullScale = (this.crateDisplaySize * 0.72) / 215;
    const gull = this.add
      .image(0, -140, 'sooty_gull')
      .setOrigin(0.5)
      .setScale(gullScale)
      .setInteractive({ useHandCursor: true });

    gull.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.shooGull(crate);
    });

    crate.container.add(gull);
    crate.gullSprite = gull;
    this.audio.play('sfx_gull', 0.45);
    this.showToast('Sooty gull blocking the tag! Tap the gull to shoo it away.', 0x5a4636, 2.0);

    this.tweens.add({
      targets: gull,
      y: -4,
      duration: 260,
      ease: 'Bounce.easeOut',
    });
  }

  private shooGull(crate: CrateEntity): void {
    if (!crate.hasGull || !crate.gullSprite) return;
    crate.hasGull = false;
    const gull = crate.gullSprite;
    crate.gullSprite = null;
    gull.disableInteractive();
    this.audio.play('sfx_gull', 0.65);
    vibrateLight(10);

    // Feather puff burst
    const wx = crate.container.x;
    const wy = crate.container.y;
    for (let i = 0; i < 6; i++) {
      const f = this.add
        .image(wx, wy, 'feather_puff')
        .setDepth(35)
        .setScale(0.75)
        .setRotation(Phaser.Math.FloatBetween(0, Math.PI * 2));
      this.tweens.add({
        targets: f,
        x: wx + Phaser.Math.Between(-65, 65),
        y: wy + Phaser.Math.Between(-65, 45),
        rotation: f.rotation + Phaser.Math.FloatBetween(-2, 2),
        alpha: 0,
        duration: 520,
        ease: 'Quad.easeOut',
        onComplete: () => f.destroy(),
      });
    }

    this.tweens.add({
      targets: gull,
      x: 180,
      y: -220,
      angle: -25,
      alpha: 0,
      duration: 380,
      ease: 'Quad.easeIn',
      onComplete: () => gull.destroy(),
    });
  }

  private announceVipRush(): void {
    this.audio.play('sfx_vip_horn', 0.55);
    this.vipBanner.setVisible(true).setAlpha(0);
    this.tweens.killTweensOf(this.vipBanner);
    this.tweens.add({
      targets: this.vipBanner,
      alpha: 1,
      duration: 180,
      hold: 1700,
      yoyo: true,
      onComplete: () => this.vipBanner.setVisible(false),
    });
  }

  private checkShiftComplete(): void {
    if (this.screenMode !== 'playing') return;
    if (this.cratesClearedInShift < this.cratesTargetInShift) return;
    const anyUnresolved = this.crates.some((c) => !c.resolved);
    if (anyUnresolved) return;

    this.screenMode = 'shift_summary';
    this.overlays.hideRelabel();
    this.audio.play('sfx_shift_complete', 0.65);
    const totalShiftAttempts = Math.max(1, this.shiftCleared + this.shiftMistakes);
    const accuracy = Math.round((this.shiftCleared / totalShiftAttempts) * 100);
    // Restore 1 life between shifts if damaged
    if (this.lives < this.maxLives) {
      this.lives++;
    }
    this.refreshHud();

    this.overlays.showShiftSummary({
      shift: this.shift,
      score: this.score,
      credits: this.credits,
      cleared: this.shiftCleared,
      mistakes: this.shiftMistakes,
      accuracy,
      upgrades: { ...this.upgrades },
    });
  }

  private purchaseUpgrade(key: keyof UpgradeState): void {
    const def = UPGRADE_CATALOG.find((u) => u.key === key);
    if (!def || this.upgrades[key] || this.credits < def.cost) return;
    this.credits -= def.cost;
    this.upgrades[key] = true;
    this.audio.play('sfx_correct', 0.55);

    const totalShiftAttempts = Math.max(1, this.shiftCleared + this.shiftMistakes);
    const accuracy = Math.round((this.shiftCleared / totalShiftAttempts) * 100);
    this.overlays.showShiftSummary({
      shift: this.shift,
      score: this.score,
      credits: this.credits,
      cleared: this.shiftCleared,
      mistakes: this.shiftMistakes,
      accuracy,
      upgrades: { ...this.upgrades },
    });
  }

  private triggerGameOver(reason: string): void {
    this.screenMode = 'gameover';
    this.overlays.hideRelabel();
    this.overlays.hideHandbook();
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      saveBestScore(this.bestScore);
    }
    const accuracy =
      this.totalInspected > 0
        ? Math.round((this.totalCorrect / this.totalInspected) * 100)
        : 0;
    this.overlays.showGameOver({
      score: this.score,
      bestScore: this.bestScore,
      shift: this.shift,
      accuracy,
      reason,
    });
  }

  private openHandbook(): void {
    this.audio.play('sfx_page_flip', 0.6);
    this.overlays.hideRelabel();
    if (this.screenMode === 'playing') {
      this.paused = true;
    }
    const sel = this.getSelectedCrate();
    this.overlays.showHandbook(sel ? sel.entry.category : undefined);
  }

  private closeHandbook(): void {
    this.audio.play('sfx_page_flip', 0.45);
    this.overlays.hideHandbook();
    if (this.screenMode === 'playing') {
      this.paused = false;
    }
  }

  private showToast(message: string, bgColor: number, durationSec: number): void {
    this.toastText.setText(message);
    const padX = 16;
    const padY = 8;
    const w = Math.min(this.viewW - 40, this.toastText.width + padX * 2);
    const h = this.toastText.height + padY * 2;
    this.toastBg.clear();
    this.toastBg.fillStyle(bgColor, 0.94);
    this.toastBg.lineStyle(2, 0xe8be66, 0.9);
    this.toastBg.fillRoundedRect(-w / 2, -h / 2, w, h, 5);
    this.toastBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 5);
    this.toastContainer.setVisible(true);
    this.toastTimer = durationSec;
  }

  private refreshHud(): void {
    this.hudShiftText.setText(`SHIFT ${this.shift}`);
    this.hudProgressText.setText(`CRATES ${this.cratesClearedInShift}/${this.cratesTargetInShift}`);
    this.hudScoreText.setText(`SCORE ${this.score}`);
    if (this.streak >= 2) {
      this.hudStreakText.setText(`STREAK ×${this.streak}`).setVisible(this.viewH >= 460);
    } else {
      this.hudStreakText.setVisible(false);
    }
    const hearts = '♥ '.repeat(this.lives).trim() + (this.lives < this.maxLives ? ' ' + '♡ '.repeat(this.maxLives - this.lives).trim() : '');
    this.hudLivesText.setText(hearts.trim());
  }

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screenMode,
      score: this.score,
      bestScore: this.bestScore,
      credits: this.credits,
      lives: this.lives,
      maxLives: this.maxLives,
      shift: this.shift,
      streak: this.streak,
      cratesClearedInShift: this.cratesClearedInShift,
      cratesTargetInShift: this.cratesTargetInShift,
      activeCrates: this.crates.filter((c) => !c.resolved).length,
      selectedCrateId: this.selectedCrateId,
      gullActive: this.crates.some((c) => c.hasGull),
      handbookOpen: this.overlays.isHandbookOpen(),
      relabelOpen: this.overlays.isRelabelOpen(),
      player: {
        inspected: this.totalInspected,
        correct: this.totalCorrect,
        mistakes: this.totalMistakes,
      },
    };
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state(): GameStateSnapshot {
        return scene.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause(): void {
        scene.paused = true;
      },
      resume(): void {
        scene.paused = false;
      },
      startShift(): void {
        scene.startNewRun();
      },
      openHandbook(): void {
        scene.openHandbook();
      },
      closeHandbook(): void {
        scene.closeHandbook();
      },
      triggerVip(): void {
        if (scene.screenMode === 'playing') {
          scene.spawnCrate(true);
        }
      },
      spawnGull(): void {
        if (scene.screenMode === 'playing') {
          scene.trySpawnGull();
        }
      },
    };
  }
}
