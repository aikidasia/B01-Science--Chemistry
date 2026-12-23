import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager';
import { BAY_BY_TYPE, BAY_CONFIGS, pickReaction } from '../data/reactions';
import {
  DEFAULT_SAVE,
  loadSaveData,
  persistSaveData,
  registerAutoSave,
  vibratePulse,
} from '../platform';
import {
  computeYardRect,
  getNextSegment,
  getNodePos,
  getSegmentLength,
  JUNCTION_IDS,
  JUNCTION_KEYS,
  normToWorld,
  sampleSegment,
  SEGMENT_MAP,
  SegmentId,
  traceActiveRoute,
  TRACK_SEGMENTS,
  YardRect,
} from '../track/TrackNetwork';
import {
  GameScreen,
  GameStateSnapshot,
  JunctionId,
  ReactionItem,
  ReactionType,
  SaveData,
  SwitchDir,
} from '../types';

interface Railcar {
  id: number;
  reaction: ReactionItem;
  isHazard: boolean;
  segment: SegmentId;
  t: number; // 0..1 progress along current segment
  speedMult: number;
  age: number;
  smokeTimer: number;
  leakingSmoke: boolean;
  sprite: Phaser.GameObjects.Image;
  tagContainer: Phaser.GameObjects.Container;
  tagBg: Phaser.GameObjects.Graphics;
  tagText: Phaser.GameObjects.Text;
  hazardBar?: Phaser.GameObjects.Graphics;
}

interface JunctionVisual {
  id: JunctionId;
  container: Phaser.GameObjects.Container;
  padGfx: Phaser.GameObjects.Graphics;
  arrowGfx: Phaser.GameObjects.Graphics;
  keyBadge: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

interface BayVisual {
  index: number;
  type: ReactionType;
  sprite: Phaser.GameObjects.Image;
  glowGfx: Phaser.GameObjects.Graphics;
  labelContainer: Phaser.GameObjects.Container;
  labelBg: Phaser.GameObjects.Graphics;
  titleText: Phaser.GameObjects.Text;
  patternText: Phaser.GameObjects.Text;
  cooldownText: Phaser.GameObjects.Text;
  flashTimer: number;
}

interface SmokeCloud {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  baseAlpha: number;
  baseScale: number;
}

interface FloatingPopup {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

const TARGET_SHIFT_CARS = 24;
const MAX_LIVES = 5;
const BAY_COOLDOWN_SEC = 8.0;
const HAZARD_LEAK_DELAY = 5.0;

export class SwitchyardScene extends Phaser.Scene {
  private soundMgr!: SoundManager;
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private unsubAutoSave?: () => void;

  // Screen & run state
  private screen: GameScreen = 'title';
  private paused = false;
  private shiftWon = false;
  private score = 0;
  private lives = MAX_LIVES;
  private combo = 0;
  private maxCombo = 0;
  private pressure = 0;
  private shields = 1;
  private shieldActive = false;
  private carsSpawned = 0;
  private carsRouted = 0;
  private carsCorrect = 0;
  private nextCarId = 1;
  private spawnTimer = 1.1;
  private lastSpawnType: ReactionType | null = null;
  private simTime = 0;
  private ambientSteamTimer = 0;
  private radioHideTimer = 0;
  private lastGamepadButtons: boolean[] = [];

  // Per-reaction stats for shift summary
  private typeStats: Record<ReactionType, { ok: number; total: number }> = {
    synthesis: { ok: 0, total: 0 },
    decomposition: { ok: 0, total: 0 },
    single: { ok: 0, total: 0 },
    double: { ok: 0, total: 0 },
    combustion: { ok: 0, total: 0 },
  };

  // Switchyard state
  private junctions: Record<JunctionId, SwitchDir> = {
    J1: 'up',
    J2: 'up',
    J3: 'up',
    J4: 'up',
  };
  private bayCooldowns: Record<ReactionType, number> = {
    synthesis: 0,
    decomposition: 0,
    single: 0,
    double: 0,
    combustion: 0,
  };

  // Layout & display objects
  private yard: YardRect = { x: 20, y: 74, w: 1240, h: 618 };
  private isCompact = false;
  private isCoarsePointer = false;

  private bgImage!: Phaser.GameObjects.Image;
  private bgVignette!: Phaser.GameObjects.Graphics;
  private trackBaseGfx!: Phaser.GameObjects.Graphics;
  private trackActiveGfx!: Phaser.GameObjects.Graphics;
  private shieldAuraGfx!: Phaser.GameObjects.Graphics;
  private towerSprite!: Phaser.GameObjects.Image;
  private towerWhistleRing!: Phaser.GameObjects.Graphics;

  private junctionVisuals!: Record<JunctionId, JunctionVisual>;
  private bayVisuals: BayVisual[] = [];
  private cars: Railcar[] = [];
  private smokeClouds: SmokeCloud[] = [];
  private popups: FloatingPopup[] = [];

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBarGfx!: Phaser.GameObjects.Graphics;
  private shiftText!: Phaser.GameObjects.Text;
  private livesGfx!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private pressureGfx!: Phaser.GameObjects.Graphics;
  private pressureLabel!: Phaser.GameObjects.Text;
  private shieldBtnContainer!: Phaser.GameObjects.Container;
  private shieldBtnBg!: Phaser.GameObjects.Graphics;
  private shieldBtnText!: Phaser.GameObjects.Text;
  private shieldHitZone!: Phaser.GameObjects.Zone;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private pauseBtnContainer!: Phaser.GameObjects.Container;
  private pauseBtnBg!: Phaser.GameObjects.Graphics;
  private pauseBtnText!: Phaser.GameObjects.Text;

  // Supervisor radio toast
  private radioContainer!: Phaser.GameObjects.Container;
  private radioBg!: Phaser.GameObjects.Graphics;
  private radioPortrait!: Phaser.GameObjects.Image;
  private radioSpeakerText!: Phaser.GameObjects.Text;
  private radioMsgText!: Phaser.GameObjects.Text;

  // Overlays
  private titleContainer!: Phaser.GameObjects.Container;
  private gameOverContainer!: Phaser.GameObjects.Container;
  private pauseOverlay!: Phaser.GameObjects.Container;

  // Resize handler ref for clean teardown
  private boundResizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'SwitchyardScene' });
  }

  init(): void {
    this.screen = 'title';
    this.paused = false;
    this.shiftWon = false;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.combo = 0;
    this.maxCombo = 0;
    this.pressure = 0;
    this.shields = 1;
    this.shieldActive = false;
    this.carsSpawned = 0;
    this.carsRouted = 0;
    this.carsCorrect = 0;
    this.nextCarId = 1;
    this.spawnTimer = 1.0;
    this.lastSpawnType = null;
    this.simTime = 0;
    this.ambientSteamTimer = 0;
    this.radioHideTimer = 0;
    this.cars = [];
    this.smokeClouds = [];
    this.popups = [];
    this.bayVisuals = [];
    this.junctions = { J1: 'up', J2: 'up', J3: 'up', J4: 'up' };
    this.bayCooldowns = {
      synthesis: 0,
      decomposition: 0,
      single: 0,
      double: 0,
      combustion: 0,
    };
    this.resetTypeStats();
  }

  create(): void {
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(pointer: coarse)').matches);

    this.soundMgr = new SoundManager(this, this.saveData.muted);

    // Hydrate saved state asynchronously without blocking first frame
    loadSaveData().then((loaded) => {
      this.saveData = loaded;
      if (this.soundMgr) {
        this.soundMgr.setMuted(loaded.muted);
        this.updateMuteButtonVisual();
      }
    });

    this.unsubAutoSave = registerAutoSave(() => this.saveData);

    // Build layered scene graph
    this.buildWorldLayers();
    this.buildBays();
    this.buildJunctions();
    this.buildHud();
    this.buildSupervisorRadio();
    this.buildTitleOverlay();
    this.buildGameOverOverlay();
    this.buildPauseOverlay();
    this.bindInput();

    // Initial layout
    this.layoutScene(this.scale.width, this.scale.height);

    // Subscribe to Phaser resize
    this.boundResizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResizeHandler);

    // Expose deterministic window.game handle
    this.exposeGameHandle();

    // Clean teardown on shutdown
    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
      }
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = undefined;
      }
      if (this.soundMgr) {
        this.soundMgr.destroy();
      }
    });
  }

  private resetTypeStats(): void {
    this.typeStats = {
      synthesis: { ok: 0, total: 0 },
      decomposition: { ok: 0, total: 0 },
      single: { ok: 0, total: 0 },
      double: { ok: 0, total: 0 },
      combustion: { ok: 0, total: 0 },
    };
  }

  private buildWorldLayers(): void {
    this.bgImage = this.add.image(0, 0, 'refinery_yard').setOrigin(0.5).setDepth(0);
    this.bgVignette = this.add.graphics().setDepth(1);
    this.trackBaseGfx = this.add.graphics().setDepth(5);
    this.trackActiveGfx = this.add.graphics().setDepth(6);
    this.shieldAuraGfx = this.add.graphics().setDepth(12);

    this.towerSprite = this.add
      .image(0, 0, 'control_tower')
      .setOrigin(0.5, 0.85)
      .setDepth(28);
    this.towerWhistleRing = this.add.graphics().setDepth(29);
  }

  private buildBays(): void {
    this.bayVisuals = BAY_CONFIGS.map((cfg) => {
      const glowGfx = this.add.graphics().setDepth(9);
      const sprite = this.add
        .image(0, 0, cfg.spriteKey)
        .setOrigin(0.5, 0.56)
        .setDepth(14);

      const labelContainer = this.add.container(0, 0).setDepth(22);
      const labelBg = this.add.graphics();
      const titleText = this.add
        .text(0, 0, cfg.label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '13px',
          color: '#f8fafc',
          stroke: '#090d16',
          strokeThickness: 2,
        })
        .setOrigin(0, 0.5);
      const patternText = this.add
        .text(0, 0, cfg.pattern, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          color: cfg.glowHex,
        })
        .setOrigin(0, 0.5);
      const cooldownText = this.add
        .text(0, 0, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#fecaca',
          backgroundColor: '#991b1b',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
        .setVisible(false);

      labelContainer.add([labelBg, titleText, patternText, cooldownText]);

      return {
        index: cfg.index,
        type: cfg.type,
        sprite,
        glowGfx,
        labelContainer,
        labelBg,
        titleText,
        patternText,
        cooldownText,
        flashTimer: 0,
      };
    });
  }

  private buildJunctions(): void {
    const visuals = {} as Record<JunctionId, JunctionVisual>;
    for (const id of JUNCTION_IDS) {
      const container = this.add.container(0, 0).setDepth(24);
      const padGfx = this.add.graphics();
      const arrowGfx = this.add.graphics();
      const keyBadge = this.add
        .text(0, 24, `[${JUNCTION_KEYS[id]}]`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#fef08a',
          backgroundColor: '#0f172a',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5);

      const hitZone = this.add
        .zone(0, 0, 62, 62)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        this.soundMgr.unlockAndStartBgm();
        if (this.screen === 'playing' && !this.paused) {
          this.toggleJunction(id);
        }
      });

      container.add([padGfx, arrowGfx, keyBadge, hitZone]);
      visuals[id] = { id, container, padGfx, arrowGfx, keyBadge, hitZone };
    }
    this.junctionVisuals = visuals;
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(60);
    this.hudBarGfx = this.add.graphics();

    this.shiftText = this.add
      .text(0, 0, 'SHIFT 00/24', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#e2e8f0',
      })
      .setOrigin(0, 0.5);

    this.livesGfx = this.add.graphics();

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        color: '#fef08a',
      })
      .setOrigin(0.5, 0.5);

    this.comboText = this.add
      .text(0, 0, 'COMBO x1', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#38bdf8',
      })
      .setOrigin(0.5, 0.5);

    this.pressureGfx = this.add.graphics();
    this.pressureLabel = this.add
      .text(0, 0, 'PRESSURE 0%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5, 0.5);

    // Shield button
    this.shieldBtnContainer = this.add.container(0, 0);
    this.shieldBtnBg = this.add.graphics();
    this.shieldBtnText = this.add
      .text(0, 0, 'SHIELD (1)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#e0f2fe',
      })
      .setOrigin(0.5);
    this.shieldHitZone = this.add
      .zone(0, 0, 128, 44)
      .setInteractive({ useHandCursor: true });
    this.shieldHitZone.on('pointerdown', () => {
      this.soundMgr.unlockAndStartBgm();
      if (this.screen === 'playing' && !this.paused) {
        this.activateShield();
      }
    });
    this.shieldBtnContainer.add([
      this.shieldBtnBg,
      this.shieldBtnText,
      this.shieldHitZone,
    ]);

    // Mute button
    this.muteBtnContainer = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);
    const muteZone = this.add
      .zone(0, 0, 44, 44)
      .setInteractive({ useHandCursor: true });
    muteZone.on('pointerdown', () => {
      this.soundMgr.unlockAndStartBgm();
      const muted = this.soundMgr.toggleMute();
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
      this.updateMuteButtonVisual();
    });
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText, muteZone]);

    // Pause button
    this.pauseBtnContainer = this.add.container(0, 0);
    this.pauseBtnBg = this.add.graphics();
    this.pauseBtnText = this.add
      .text(0, 0, 'II', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);
    const pauseZone = this.add
      .zone(0, 0, 44, 44)
      .setInteractive({ useHandCursor: true });
    pauseZone.on('pointerdown', () => {
      if (this.screen === 'playing') {
        this.setPaused(!this.paused);
      }
    });
    this.pauseBtnContainer.add([this.pauseBtnBg, this.pauseBtnText, pauseZone]);

    this.hudContainer.add([
      this.hudBarGfx,
      this.shiftText,
      this.livesGfx,
      this.scoreText,
      this.comboText,
      this.pressureGfx,
      this.pressureLabel,
      this.shieldBtnContainer,
      this.muteBtnContainer,
      this.pauseBtnContainer,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
    this.hudContainer.setVisible(false);
  }

  private buildSupervisorRadio(): void {
    this.radioContainer = this.add.container(0, 0).setDepth(58);
    this.radioBg = this.add.graphics();
    this.radioPortrait = this.add
      .image(0, 0, 'supervisor_portrait')
      .setOrigin(0.5);
    this.radioSpeakerText = this.add
      .text(0, 0, 'SHIFT SUPERVISOR • CH.4', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        color: '#4ade80',
      })
      .setOrigin(0, 0);
    this.radioMsgText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#f8fafc',
        wordWrap: { width: 320 },
      })
      .setOrigin(0, 0);

    this.radioContainer.add([
      this.radioBg,
      this.radioPortrait,
      this.radioSpeakerText,
      this.radioMsgText,
    ]);
    this.radioContainer.setScrollFactor(0, 0, true);
    this.radioContainer.setVisible(false);
  }

  private buildTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(90);
    this.titleContainer.setScrollFactor(0, 0, true);
  }

  private rebuildTitleOverlay(w: number, h: number): void {
    this.titleContainer.removeAll(true);
    const compact = h < 480 || w < 860;

    // Subtle dark scrim so the live animated refinery yard shines behind it
    const scrim = this.add
      .rectangle(w / 2, h / 2, w, h, 0x090d16, 0.56)
      .setInteractive();
    scrim.on('pointerdown', () => {
      if (this.screen === 'title') {
        this.startGame();
      }
    });

    const panelW = Math.min(w - 32, compact ? 640 : 720);
    const panelH = Math.min(h - 28, compact ? 310 : 410);
    const px = w / 2 - panelW / 2;
    const py = h / 2 - panelH / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0x0f172a, 0.92);
    panel.fillRoundedRect(px, py, panelW, panelH, 16);
    panel.lineStyle(3, 0xf59e0b, 0.9);
    panel.strokeRoundedRect(px, py, panelW, panelH, 16);
    // Copper industrial top bar accent
    panel.fillStyle(0xf59e0b, 0.22);
    panel.fillRoundedRect(px + 6, py + 6, panelW - 12, compact ? 36 : 44, 10);

    const badgeText = this.add
      .text(w / 2, py + (compact ? 24 : 28), 'CHEMICAL REFINERY SIGNAL TOWER • G9–G11 CHEMISTRY', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '11px' : '13px',
        color: '#fcd34d',
      })
      .setOrigin(0.5);

    const titleText = this.add
      .text(w / 2, py + (compact ? 74 : 96), 'MOLECULAR SWITCHYARD', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '34px' : '50px',
        color: '#f8fafc',
        stroke: '#090d16',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subtitleText = this.add
      .text(
        w / 2,
        py + (compact ? 112 : 144),
        this.isCoarsePointer
          ? 'Tap track junctions to route each reaction railcar into its glowing processing bay.'
          : 'Click junctions (or press 1–4) to route each reaction railcar into its matching bay.',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '14px' : '16px',
          color: '#cbd5e1',
          align: 'center',
          wordWrap: { width: panelW - 44 },
        }
      )
      .setOrigin(0.5);

    // 5-bay legend strip
    const legendY = py + (compact ? 168 : 216);
    const chipGap = 8;
    const chipW = (panelW - 44 - chipGap * 4) / 5;
    const chipH = compact ? 52 : 64;
    const legendItems: Phaser.GameObjects.GameObject[] = [];

    BAY_CONFIGS.forEach((bay, idx) => {
      const cx = px + 22 + idx * (chipW + chipGap);
      const g = this.add.graphics();
      g.fillStyle(0x1e293b, 0.95);
      g.fillRoundedRect(cx, legendY - chipH / 2, chipW, chipH, 8);
      g.lineStyle(2, bay.colorNum, 0.95);
      g.strokeRoundedRect(cx, legendY - chipH / 2, chipW, chipH, 8);

      const t1 = this.add
        .text(cx + chipW / 2, legendY - (compact ? 9 : 11), bay.shortLabel, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: bay.glowHex,
        })
        .setOrigin(0.5);

      const patShort =
        bay.type === 'combustion' ? 'CxHy+O₂→CO₂+H₂O' : bay.pattern;
      const t2 = this.add
        .text(cx + chipW / 2, legendY + (compact ? 11 : 13), patShort, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '9px' : '10px',
          color: '#e2e8f0',
        })
        .setOrigin(0.5);

      legendItems.push(g, t1, t2);
    });

    // Primary Start CTA button
    const btnW = compact ? 220 : 256;
    const btnH = compact ? 48 : 56;
    const btnY = py + panelH - (compact ? 48 : 66);

    const btnGfx = this.add.graphics();
    const drawBtn = (hovered: boolean) => {
      btnGfx.clear();
      btnGfx.fillStyle(hovered ? 0x34d399 : 0x10b981, 1);
      btnGfx.fillRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      btnGfx.lineStyle(3, 0xa7f3d0, 1);
      btnGfx.strokeRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
    };
    drawBtn(false);

    const btnLabel = this.add
      .text(w / 2, btnY, 'START SHIFT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '20px' : '24px',
        color: '#052e16',
      })
      .setOrigin(0.5);

    const btnZone = this.add
      .zone(w / 2, btnY, btnW, btnH)
      .setInteractive({ useHandCursor: true });
    btnZone.on('pointerover', () => drawBtn(true));
    btnZone.on('pointerout', () => drawBtn(false));
    btnZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.startGame();
    });

    const bestText =
      this.saveData.bestScore > 0
        ? this.add
            .text(
              w / 2,
              btnY + (compact ? 34 : 42),
              `BEST SCORE: ${this.saveData.bestScore}  •  SHIFTS CLEARED: ${this.saveData.shiftsCompleted}`,
              {
                fontFamily: 'SpaceMono, monospace',
                fontSize: '11px',
                color: '#94a3b8',
              }
            )
            .setOrigin(0.5)
        : null;

    this.titleContainer.add([
      scrim,
      panel,
      badgeText,
      titleText,
      subtitleText,
      ...legendItems,
      btnGfx,
      btnLabel,
      btnZone,
      ...(bestText ? [bestText] : []),
    ]);
    this.titleContainer.setVisible(this.screen === 'title');
  }

  private buildGameOverOverlay(): void {
    this.gameOverContainer = this.add.container(0, 0).setDepth(95);
    this.gameOverContainer.setScrollFactor(0, 0, true);
    this.gameOverContainer.setVisible(false);
  }

  private rebuildGameOverOverlay(w: number, h: number): void {
    this.gameOverContainer.removeAll(true);
    if (this.screen !== 'gameover') return;

    const compact = h < 480 || w < 860;
    const scrim = this.add.rectangle(w / 2, h / 2, w, h, 0x090d16, 0.72).setInteractive();

    const panelW = Math.min(w - 32, compact ? 560 : 620);
    const panelH = Math.min(h - 28, compact ? 310 : 390);
    const px = w / 2 - panelW / 2;
    const py = h / 2 - panelH / 2;

    const accent = this.shiftWon ? 0x22c55e : 0xef4444;
    const panel = this.add.graphics();
    panel.fillStyle(0x0f172a, 0.96);
    panel.fillRoundedRect(px, py, panelW, panelH, 16);
    panel.lineStyle(3, accent, 0.95);
    panel.strokeRoundedRect(px, py, panelW, panelH, 16);

    const header = this.add
      .text(
        w / 2,
        py + (compact ? 36 : 48),
        this.shiftWon ? 'SHIFT COMPLETE!' : 'YARD SHUTDOWN',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '30px' : '40px',
          color: this.shiftWon ? '#4ade80' : '#f87171',
        }
      )
      .setOrigin(0.5);

    const accuracy =
      this.carsRouted > 0 ? Math.round((this.carsCorrect / this.carsRouted) * 100) : 0;

    const statsLine = this.add
      .text(
        w / 2,
        py + (compact ? 84 : 110),
        `SCORE: ${this.score}   •   BEST: ${this.saveData.bestScore}\nACCURACY: ${accuracy}%   •   MAX COMBO: x${Math.max(1, this.maxCombo)}   •   ROUTED: ${this.carsCorrect}/${TARGET_SHIFT_CARS}`,
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '13px' : '15px',
          color: '#f8fafc',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    // Per-reaction accuracy chips
    const breakdownY = py + (compact ? 168 : 206);
    const chipGap = 8;
    const chipW = (panelW - 44 - chipGap * 4) / 5;
    const chipH = compact ? 54 : 62;
    const breakdownObjs: Phaser.GameObjects.GameObject[] = [];

    BAY_CONFIGS.forEach((bay, idx) => {
      const st = this.typeStats[bay.type];
      const cx = px + 22 + idx * (chipW + chipGap);
      const g = this.add.graphics();
      g.fillStyle(0x1e293b, 0.95);
      g.fillRoundedRect(cx, breakdownY - chipH / 2, chipW, chipH, 8);
      g.lineStyle(2, bay.colorNum, 0.85);
      g.strokeRoundedRect(cx, breakdownY - chipH / 2, chipW, chipH, 8);

      const lbl = this.add
        .text(cx + chipW / 2, breakdownY - 10, bay.shortLabel, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '11px' : '13px',
          color: bay.glowHex,
        })
        .setOrigin(0.5);

      const val = this.add
        .text(cx + chipW / 2, breakdownY + 11, `${st.ok}/${st.total}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '12px' : '14px',
          color: '#f8fafc',
        })
        .setOrigin(0.5);

      breakdownObjs.push(g, lbl, val);
    });

    // Play Again CTA
    const btnW = compact ? 210 : 244;
    const btnH = compact ? 46 : 54;
    const btnY = py + panelH - (compact ? 42 : 52);
    const btnGfx = this.add.graphics();
    const drawBtn = (hovered: boolean) => {
      btnGfx.clear();
      btnGfx.fillStyle(hovered ? 0x38bdf8 : 0x0284c7, 1);
      btnGfx.fillRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      btnGfx.lineStyle(3, 0xbae6fd, 1);
      btnGfx.strokeRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
    };
    drawBtn(false);

    const btnLabel = this.add
      .text(w / 2, btnY, 'PLAY AGAIN', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '19px' : '22px',
        color: '#f8fafc',
      })
      .setOrigin(0.5);

    const btnZone = this.add
      .zone(w / 2, btnY, btnW, btnH)
      .setInteractive({ useHandCursor: true });
    btnZone.on('pointerover', () => drawBtn(true));
    btnZone.on('pointerout', () => drawBtn(false));
    btnZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.startGame();
    });

    this.gameOverContainer.add([
      scrim,
      panel,
      header,
      statsLine,
      ...breakdownObjs,
      btnGfx,
      btnLabel,
      btnZone,
    ]);
    this.gameOverContainer.setVisible(true);
  }

  private buildPauseOverlay(): void {
    this.pauseOverlay = this.add.container(0, 0).setDepth(92);
    this.pauseOverlay.setScrollFactor(0, 0, true);
    this.pauseOverlay.setVisible(false);
  }

  private rebuildPauseOverlay(w: number, h: number): void {
    this.pauseOverlay.removeAll(true);
    const scrim = this.add.rectangle(w / 2, h / 2, w, h, 0x090d16, 0.65).setInteractive();
    const box = this.add.graphics();
    box.fillStyle(0x0f172a, 0.96);
    box.fillRoundedRect(w / 2 - 150, h / 2 - 80, 300, 160, 14);
    box.lineStyle(2, 0x38bdf8, 0.9);
    box.strokeRoundedRect(w / 2 - 150, h / 2 - 80, 300, 160, 14);

    const title = this.add
      .text(w / 2, h / 2 - 34, 'SHIFT PAUSED', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '26px',
        color: '#f8fafc',
      })
      .setOrigin(0.5);

    const btnBg = this.add.graphics();
    btnBg.fillStyle(0x10b981, 1);
    btnBg.fillRoundedRect(w / 2 - 92, h / 2 + 6, 184, 44, 10);

    const btnText = this.add
      .text(w / 2, h / 2 + 28, 'RESUME', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        color: '#052e16',
      })
      .setOrigin(0.5);

    const btnZone = this.add
      .zone(w / 2, h / 2 + 28, 184, 44)
      .setInteractive({ useHandCursor: true });
    btnZone.on('pointerdown', () => this.setPaused(false));

    this.pauseOverlay.add([scrim, box, title, btnBg, btnText, btnZone]);
    this.pauseOverlay.setVisible(this.paused && this.screen === 'playing');
  }

  private bindInput(): void {
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      this.soundMgr.unlockAndStartBgm();
      if (this.screen === 'title') {
        if (ev.code === 'Space' || ev.code === 'Enter') {
          this.startGame();
        }
        return;
      }
      if (this.screen === 'gameover') {
        if (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'KeyR') {
          this.startGame();
        }
        return;
      }
      if (ev.code === 'KeyP' || ev.code === 'Escape') {
        this.setPaused(!this.paused);
        return;
      }
      if (this.paused) return;

      if (ev.code === 'Digit1' || ev.code === 'Numpad1') this.toggleJunction('J1');
      else if (ev.code === 'Digit2' || ev.code === 'Numpad2') this.toggleJunction('J2');
      else if (ev.code === 'Digit3' || ev.code === 'Numpad3') this.toggleJunction('J3');
      else if (ev.code === 'Digit4' || ev.code === 'Numpad4') this.toggleJunction('J4');
      else if (ev.code === 'Space' || ev.code === 'KeyS') this.activateShield();
      else if (ev.code === 'KeyM') {
        const muted = this.soundMgr.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteButtonVisual();
      }
    });
  }

  public startGame(): void {
    this.soundMgr.unlockAndStartBgm();
    this.soundMgr.playWhistle();

    // Clear existing dynamic entities
    this.clearCars();
    this.clearSmoke();
    this.clearPopups();

    this.screen = 'playing';
    this.paused = false;
    this.shiftWon = false;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.combo = 0;
    this.maxCombo = 0;
    this.pressure = 0;
    this.shields = 1;
    this.shieldActive = false;
    this.carsSpawned = 0;
    this.carsRouted = 0;
    this.carsCorrect = 0;
    this.spawnTimer = 0.65;
    this.lastSpawnType = null;
    this.junctions = { J1: 'up', J2: 'up', J3: 'up', J4: 'up' };
    this.bayCooldowns = {
      synthesis: 0,
      decomposition: 0,
      single: 0,
      double: 0,
      combustion: 0,
    };
    this.resetTypeStats();

    this.titleContainer.setVisible(false);
    this.gameOverContainer.setVisible(false);
    this.pauseOverlay.setVisible(false);
    this.hudContainer.setVisible(true);

    this.redrawAllTracks();
    this.redrawAllJunctions();
    this.updateHudDisplay();
    this.emitTowerSteam(8);

    this.showRadioMessage(
      this.isCoarsePointer
        ? 'Tower online! Tap junctions to route each reaction car to its glowing bay.'
        : 'Tower online! Flip junctions [1–4] to route each chemical reaction to its bay.'
    );
  }

  public setPaused(val: boolean): void {
    if (this.screen !== 'playing') return;
    this.paused = val;
    this.pauseOverlay.setVisible(val);
    this.pauseBtnText.setText(val ? '▶' : 'II');
  }

  public toggleJunction(id: JunctionId): void {
    this.junctions[id] = this.junctions[id] === 'up' ? 'down' : 'up';
    this.soundMgr.playSwitch();
    vibratePulse(12);

    const pos = getNodePos(id, this.yard);
    this.emitSteamBurst(pos.x, pos.y, 4, 0xe2e8f0);

    // Quick tactile bounce on the junction pad
    const vis = this.junctionVisuals[id];
    if (vis) {
      this.tweens.killTweensOf(vis.container);
      vis.container.setScale(1.18);
      this.tweens.add({
        targets: vis.container,
        scale: 1,
        duration: 140,
        ease: 'Back.Out',
      });
    }

    this.redrawAllJunctions();
    this.redrawAllTracks();
  }

  public activateShield(): boolean {
    if (this.shieldActive || this.shields <= 0) return false;
    this.shields -= 1;
    this.shieldActive = true;
    this.soundMgr.playShieldArm();
    vibratePulse(20);
    this.updateHudDisplay();
    this.showRadioMessage(
      'Pressure Booster Shield armed! Next routing mistake will be absorbed with zero bay cooldown.'
    );
    return true;
  }

  private layoutScene(w: number, h: number): void {
    this.isCompact = h < 480 || w < 860;
    this.yard = computeYardRect(w, h);

    // Cover-scale background
    if (this.bgImage) {
      this.bgImage.setPosition(w / 2, h / 2);
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      const cover = Math.max(scaleX, scaleY);
      this.bgImage.setScale(cover);
    }

    // Subtle readability vignette
    this.bgVignette.clear();
    this.bgVignette.fillStyle(0x0b1120, 0.28);
    this.bgVignette.fillRect(0, 0, w, h);

    // Control tower in lower-left overlooking the yard
    const towerPos = normToWorld(0.095, 0.80, this.yard);
    const towerScale = Math.min(0.56, (this.yard.h * 0.30) / 256);
    this.towerSprite.setPosition(towerPos.x, towerPos.y).setScale(towerScale);

    // Layout 5 bays + side nameplates cleanly
    const baySpriteScale = Math.min(0.45, (this.yard.h * 0.19) / 256);
    const labelW = this.isCompact ? Math.min(132, w * 0.165) : Math.min(168, w * 0.135);
    const labelH = this.isCompact ? 38 : 48;

    this.bayVisuals.forEach((bv) => {
      const cfg = BAY_CONFIGS[bv.index];
      const bayPos = normToWorld(0.815, cfg.ny, this.yard);
      bv.sprite.setPosition(bayPos.x, bayPos.y).setScale(baySpriteScale);

      const labelX = Math.min(w - labelW - 10, bayPos.x + baySpriteScale * 112 + 4);
      bv.labelContainer.setPosition(labelX, bayPos.y);

      bv.labelBg.clear();
      bv.labelBg.fillStyle(0x0b1220, 0.92);
      bv.labelBg.fillRoundedRect(0, -labelH / 2, labelW, labelH, 7);
      bv.labelBg.fillStyle(cfg.colorNum, 1);
      bv.labelBg.fillRoundedRect(0, -labelH / 2, 5, labelH, 3);
      bv.labelBg.lineStyle(1.5, cfg.colorNum, 0.75);
      bv.labelBg.strokeRoundedRect(0, -labelH / 2, labelW, labelH, 7);

      bv.titleText
        .setFontSize(this.isCompact ? '11px' : '13px')
        .setPosition(10, -labelH * 0.21);

      const patText =
        cfg.type === 'combustion' && this.isCompact ? 'CxHy+O₂→CO₂+H₂O' : cfg.pattern;
      bv.patternText
        .setText(patText)
        .setFontSize(this.isCompact ? '9px' : '11px')
        .setPosition(10, labelH * 0.22);

      bv.cooldownText.setPosition(labelW / 2, 0);
    });

    // Layout junctions
    for (const id of JUNCTION_IDS) {
      const pos = getNodePos(id, this.yard);
      const vis = this.junctionVisuals[id];
      vis.container.setPosition(pos.x, pos.y);
      vis.keyBadge.setVisible(!this.isCoarsePointer);
    }

    // Layout HUD bar
    this.layoutHud(w);

    // Layout Supervisor Radio toast (bottom-left next to tower)
    const radioW = this.isCompact ? Math.min(390, w * 0.48) : Math.min(440, w * 0.37);
    const radioH = this.isCompact ? 56 : 66;
    const radioX = Math.max(16, towerPos.x + towerScale * 90 + 8);
    const radioY = h - radioH - (this.isCompact ? 8 : 14);
    this.radioContainer.setPosition(radioX, radioY);

    this.radioBg.clear();
    this.radioBg.fillStyle(0x0b1220, 0.92);
    this.radioBg.fillRoundedRect(0, 0, radioW, radioH, 10);
    this.radioBg.lineStyle(2, 0x22c55e, 0.85);
    this.radioBg.strokeRoundedRect(0, 0, radioW, radioH, 10);

    const pScale = (radioH - 12) / 256;
    this.radioPortrait.setPosition(radioH / 2 + 2, radioH / 2).setScale(pScale);
    this.radioSpeakerText
      .setFontSize(this.isCompact ? '10px' : '11px')
      .setPosition(radioH + 8, 7);
    this.radioMsgText
      .setFontSize(this.isCompact ? '11px' : '13px')
      .setWordWrapWidth(radioW - radioH - 16)
      .setPosition(radioH + 8, this.isCompact ? 22 : 25);

    // Rebuild overlays for new viewport
    this.rebuildTitleOverlay(w, h);
    this.rebuildGameOverOverlay(w, h);
    this.rebuildPauseOverlay(w, h);

    // Redraw tracks, junctions, and reposition active cars
    this.redrawAllTracks();
    this.redrawAllJunctions();
    this.updateBayGlows();
    this.syncAllCarPositions();
    this.updateHudDisplay();
  }

  private layoutHud(w: number): void {
    const barH = this.isCompact ? 48 : 62;
    this.hudBarGfx.clear();
    this.hudBarGfx.fillStyle(0x0b1220, 0.9);
    this.hudBarGfx.fillRect(0, 0, w, barH);
    this.hudBarGfx.lineStyle(2, 0x334155, 0.9);
    this.hudBarGfx.lineBetween(0, barH, w, barH);

    // Leave top-left breathing room for host Play menu on compact viewports
    const leftSafe = this.isCompact ? 56 : 20;
    this.shiftText
      .setFontSize(this.isCompact ? '13px' : '15px')
      .setPosition(leftSafe, barH * 0.34);

    // Center score + combo + pressure gauge
    const centerX = w * 0.45;
    this.scoreText
      .setFontSize(this.isCompact ? '15px' : '18px')
      .setPosition(centerX - (this.isCompact ? 68 : 96), barH * 0.34);
    this.comboText
      .setFontSize(this.isCompact ? '12px' : '14px')
      .setPosition(centerX - (this.isCompact ? 68 : 96), barH * 0.72);
    this.pressureLabel.setPosition(centerX + (this.isCompact ? 54 : 84), barH * 0.32);

    // Right controls: Shield, Mute, Pause
    const rightMargin = 14;
    const btnSize = this.isCompact ? 38 : 42;
    const pauseX = w - rightMargin - btnSize / 2;
    const muteX = pauseX - btnSize - 8;
    const shieldW = this.isCompact ? 108 : 134;
    const shieldX = muteX - btnSize / 2 - 10 - shieldW / 2;

    this.pauseBtnContainer.setPosition(pauseX, barH / 2);
    this.pauseBtnBg.clear();
    this.pauseBtnBg.fillStyle(0x1e293b, 1);
    this.pauseBtnBg.fillRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 8);
    this.pauseBtnBg.lineStyle(1.5, 0x475569, 1);
    this.pauseBtnBg.strokeRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 8);

    this.muteBtnContainer.setPosition(muteX, barH / 2);
    this.updateMuteButtonVisual();

    this.shieldBtnContainer.setPosition(shieldX, barH / 2);
    this.shieldHitZone.setSize(shieldW, 44);
  }

  private updateMuteButtonVisual(): void {
    if (!this.muteBtnBg || !this.muteBtnText) return;
    const btnSize = this.isCompact ? 38 : 42;
    const muted = this.soundMgr?.isMuted() ?? false;
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(muted ? 0x450a0a : 0x1e293b, 1);
    this.muteBtnBg.fillRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 8);
    this.muteBtnBg.lineStyle(1.5, muted ? 0xef4444 : 0x475569, 1);
    this.muteBtnBg.strokeRoundedRect(-btnSize / 2, -btnSize / 2, btnSize, btnSize, 8);
    this.muteBtnText.setText(muted ? 'OFF' : 'SFX').setColor(muted ? '#fca5a5' : '#e2e8f0');
  }

  private updateHudDisplay(): void {
    const w = this.scale.width;
    const barH = this.isCompact ? 48 : 62;
    const leftSafe = this.isCompact ? 56 : 20;

    this.shiftText.setText(
      `SHIFT ${String(this.carsRouted).padStart(2, '0')}/${TARGET_SHIFT_CARS}`
    );

    // Draw integrity pips
    this.livesGfx.clear();
    const pipY = barH * 0.72;
    const pipW = this.isCompact ? 14 : 18;
    const pipH = this.isCompact ? 7 : 9;
    for (let i = 0; i < MAX_LIVES; i++) {
      const active = i < this.lives;
      this.livesGfx.fillStyle(active ? 0x22c55e : 0x334155, 1);
      this.livesGfx.fillRoundedRect(leftSafe + i * (pipW + 5), pipY - pipH / 2, pipW, pipH, 3);
      if (active) {
        this.livesGfx.lineStyle(1, 0x86efac, 0.9);
        this.livesGfx.strokeRoundedRect(leftSafe + i * (pipW + 5), pipY - pipH / 2, pipW, pipH, 3);
      }
    }

    // Score & combo
    const mult = Math.min(5, 1 + Math.floor(this.combo / 2));
    this.scoreText.setText(`SCORE ${this.score}`);
    this.comboText
      .setText(this.combo >= 2 ? `COMBO ${this.combo} (x${mult})` : `COMBO x1`)
      .setColor(this.combo >= 6 ? '#facc15' : this.combo >= 3 ? '#4ade80' : '#38bdf8');

    // Pressure gauge bar
    const centerX = w * 0.45;
    const gaugeX = centerX + (this.isCompact ? 8 : 24);
    const gaugeW = this.isCompact ? 96 : 124;
    const gaugeH = this.isCompact ? 11 : 14;
    const gaugeY = barH * 0.68 - gaugeH / 2;

    this.pressureGfx.clear();
    this.pressureGfx.fillStyle(0x1e293b, 1);
    this.pressureGfx.fillRoundedRect(gaugeX, gaugeY, gaugeW, gaugeH, 6);

    const fillPct = Phaser.Math.Clamp(this.pressure / 100, 0, 1);
    const fillColor =
      this.pressure >= 85 ? 0xf97316 : this.pressure >= 50 ? 0xfacc15 : 0x38bdf8;
    if (fillPct > 0.01) {
      this.pressureGfx.fillStyle(fillColor, 1);
      this.pressureGfx.fillRoundedRect(
        gaugeX + 2,
        gaugeY + 2,
        Math.max(4, (gaugeW - 4) * fillPct),
        gaugeH - 4,
        4
      );
    }
    this.pressureGfx.lineStyle(1.5, this.pressure >= 85 ? 0xfdba74 : 0x475569, 1);
    this.pressureGfx.strokeRoundedRect(gaugeX, gaugeY, gaugeW, gaugeH, 6);

    this.pressureLabel
      .setText(this.pressure >= 85 ? 'OVERDRIVE!' : `PRESSURE ${Math.round(this.pressure)}%`)
      .setColor(this.pressure >= 85 ? '#fdba74' : '#cbd5e1');

    // Shield button visual
    const shieldW = this.isCompact ? 108 : 134;
    const shieldH = this.isCompact ? 38 : 42;
    this.shieldBtnBg.clear();
    if (this.shieldActive) {
      this.shieldBtnBg.fillStyle(0x0ea5e9, 1);
      this.shieldBtnBg.fillRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
      this.shieldBtnBg.lineStyle(2.5, 0xfef08a, 1);
      this.shieldBtnBg.strokeRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
      this.shieldBtnText.setText('SHIELD ARMED').setColor('#082f49');
    } else if (this.shields > 0) {
      this.shieldBtnBg.fillStyle(0x1d4ed8, 1);
      this.shieldBtnBg.fillRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
      this.shieldBtnBg.lineStyle(2, 0x7dd3fc, 1);
      this.shieldBtnBg.strokeRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
      this.shieldBtnText
        .setText(this.isCompact ? `SHIELD (${this.shields})` : `SHIELD (${this.shields}) [SPC]`)
        .setFontSize(this.isCompact ? '12px' : '12px')
        .setColor('#e0f2fe');
    } else {
      this.shieldBtnBg.fillStyle(0x1e293b, 0.9);
      this.shieldBtnBg.fillRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
      this.shieldBtnBg.lineStyle(1.5, 0x475569, 0.8);
      this.shieldBtnBg.strokeRoundedRect(-shieldW / 2, -shieldH / 2, shieldW, shieldH, 9);
      this.shieldBtnText.setText('SHIELD (0)').setColor('#64748b');
    }
  }

  private redrawAllTracks(): void {
    this.trackBaseGfx.clear();
    this.trackActiveGfx.clear();

    const active = traceActiveRoute(this.junctions);
    const activeSet = new Set<SegmentId>(active.segments);

    // Draw ballast bed, wooden sleepers, and twin steel rails for every segment
    for (const seg of TRACK_SEGMENTS) {
      const steps = 22;
      const pts: { x: number; y: number; dx: number; dy: number }[] = [];
      for (let i = 0; i <= steps; i++) {
        pts.push(sampleSegment(seg.id, i / steps, this.yard));
      }

      // Gravel track bed
      this.trackBaseGfx.lineStyle(18, 0x1e293b, 0.52);
      this.strokePath(this.trackBaseGfx, pts);

      // Wooden sleepers
      this.trackBaseGfx.lineStyle(3, 0x5c4033, 0.9);
      for (let i = 1; i < pts.length; i += 2) {
        const p = pts[i];
        const mag = Math.hypot(p.dx, p.dy) || 1;
        const nx = -p.dy / mag;
        const ny = p.dx / mag;
        this.trackBaseGfx.lineBetween(p.x - nx * 8, p.y - ny * 8, p.x + nx * 8, p.y + ny * 8);
      }

      // Twin steel rails
      const railOffset = 4.5;
      const leftPts = pts.map((p) => {
        const m = Math.hypot(p.dx, p.dy) || 1;
        return { x: p.x - (p.dy / m) * railOffset, y: p.y + (p.dx / m) * railOffset };
      });
      const rightPts = pts.map((p) => {
        const m = Math.hypot(p.dx, p.dy) || 1;
        return { x: p.x + (p.dy / m) * railOffset, y: p.y - (p.dx / m) * railOffset };
      });

      const isActive = activeSet.has(seg.id);
      this.trackBaseGfx.lineStyle(2.6, isActive ? 0x94a3b8 : 0x64748b, 0.95);
      this.strokePath(this.trackBaseGfx, leftPts);
      this.strokePath(this.trackBaseGfx, rightPts);

      // Active route neon glow guide
      if (isActive) {
        this.trackActiveGfx.lineStyle(7, active.colorNum, 0.25);
        this.strokePath(this.trackActiveGfx, pts);
        this.trackActiveGfx.lineStyle(2.5, active.colorNum, 0.92);
        this.strokePath(this.trackActiveGfx, pts);

        // Animated directional chevrons along the active path
        const pulseOffset = (this.simTime * 0.75) % 1;
        for (let k = 0; k < 2; k++) {
          const t = (pulseOffset + k * 0.5) % 1;
          const pt = sampleSegment(seg.id, t, this.yard);
          const ang = Math.atan2(pt.dy, pt.dx);
          const size = 6;
          this.trackActiveGfx.lineStyle(2.5, 0xffffff, 0.85);
          this.trackActiveGfx.beginPath();
          this.trackActiveGfx.moveTo(
            pt.x - Math.cos(ang - 0.65) * size,
            pt.y - Math.sin(ang - 0.65) * size
          );
          this.trackActiveGfx.lineTo(pt.x, pt.y);
          this.trackActiveGfx.lineTo(
            pt.x - Math.cos(ang + 0.65) * size,
            pt.y - Math.sin(ang + 0.65) * size
          );
          this.trackActiveGfx.strokePath();
        }
      }
    }
  }

  private strokePath(gfx: Phaser.GameObjects.Graphics, pts: { x: number; y: number }[]): void {
    if (pts.length < 2) return;
    gfx.beginPath();
    gfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      gfx.lineTo(pts[i].x, pts[i].y);
    }
    gfx.strokePath();
  }

  private redrawAllJunctions(): void {
    const active = traceActiveRoute(this.junctions);
    const radius = this.isCompact ? 18 : 21;

    for (const id of JUNCTION_IDS) {
      const vis = this.junctionVisuals[id];
      const dir = this.junctions[id];
      const nextSegId =
        id === 'J1'
          ? dir === 'up'
            ? 'J1_J2'
            : 'J1_J3'
          : id === 'J2'
            ? dir === 'up'
              ? 'J2_BAY0'
              : 'J2_BAY1'
            : id === 'J3'
              ? dir === 'up'
                ? 'J3_BAY2'
                : 'J3_J4'
              : dir === 'up'
                ? 'J4_BAY3'
                : 'J4_BAY4';

      const segSample = sampleSegment(nextSegId, 0.14, this.yard);
      const nodePos = getNodePos(id, this.yard);
      const ang = Math.atan2(segSample.y - nodePos.y, segSample.x - nodePos.x);

      const isOnActivePath = active.segments.includes(nextSegId);
      const ringColor = isOnActivePath ? active.colorNum : 0xf59e0b;

      vis.padGfx.clear();
      vis.padGfx.fillStyle(0x0f172a, 0.95);
      vis.padGfx.fillCircle(0, 0, radius);
      vis.padGfx.lineStyle(3, ringColor, 1);
      vis.padGfx.strokeCircle(0, 0, radius);
      // Outer subtle glow ring
      vis.padGfx.lineStyle(2, ringColor, 0.32);
      vis.padGfx.strokeCircle(0, 0, radius + 4);

      // Directional switch arrow
      vis.arrowGfx.clear();
      const tipX = Math.cos(ang) * (radius - 5);
      const tipY = Math.sin(ang) * (radius - 5);
      const tailX = -Math.cos(ang) * (radius - 8);
      const tailY = -Math.sin(ang) * (radius - 8);
      vis.arrowGfx.lineStyle(3.5, 0xffffff, 1);
      vis.arrowGfx.lineBetween(tailX, tailY, tipX, tipY);

      const headLen = 7;
      vis.arrowGfx.lineBetween(
        tipX,
        tipY,
        tipX - Math.cos(ang - 0.6) * headLen,
        tipY - Math.sin(ang - 0.6) * headLen
      );
      vis.arrowGfx.lineBetween(
        tipX,
        tipY,
        tipX - Math.cos(ang + 0.6) * headLen,
        tipY - Math.sin(ang + 0.6) * headLen
      );

      vis.keyBadge.setPosition(0, radius + 11);
    }
  }

  private updateBayGlows(): void {
    const active = traceActiveRoute(this.junctions);
    const pulse = 0.55 + 0.45 * Math.sin(this.simTime * 4.5);

    this.shieldAuraGfx.clear();
    if (this.shieldActive) {
      const shieldPulse = 0.55 + 0.45 * Math.sin(this.simTime * 7);
      this.bayVisuals.forEach((bv) => {
        this.shieldAuraGfx.lineStyle(3, 0x38bdf8, 0.55 + shieldPulse * 0.35);
        this.shieldAuraGfx.strokeCircle(bv.sprite.x, bv.sprite.y, this.isCompact ? 34 : 46);
      });
    }

    this.bayVisuals.forEach((bv) => {
      const cfg = BAY_CONFIGS[bv.index];
      const cd = this.bayCooldowns[bv.type];
      bv.glowGfx.clear();

      if (cd > 0) {
        // Offline cooldown state: red warning ring & dimmed bay
        const blink = Math.sin(this.simTime * 14) > 0;
        bv.sprite.setTint(0x7f1d1d).setTintMode(Phaser.TintModes.MULTIPLY);
        bv.glowGfx.fillStyle(0xef4444, blink ? 0.36 : 0.16);
        bv.glowGfx.fillEllipse(
          bv.sprite.x,
          bv.sprite.y + 8,
          this.isCompact ? 68 : 96,
          this.isCompact ? 34 : 48
        );
        bv.glowGfx.lineStyle(2.5, 0xf87171, blink ? 0.95 : 0.45);
        bv.glowGfx.strokeEllipse(
          bv.sprite.x,
          bv.sprite.y + 8,
          this.isCompact ? 68 : 96,
          this.isCompact ? 34 : 48
        );
        bv.cooldownText.setText(`OFFLINE ${cd.toFixed(1)}s`).setVisible(true);
      } else {
        if (bv.flashTimer > 0) {
          bv.sprite.setTint(cfg.colorNum).setTintMode(Phaser.TintModes.FILL);
        } else {
          bv.sprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
        bv.cooldownText.setVisible(false);

        const isTargeted = active.bayIndex === bv.index;
        const alpha = isTargeted ? 0.35 + pulse * 0.25 : 0.14;
        bv.glowGfx.fillStyle(cfg.colorNum, alpha);
        bv.glowGfx.fillEllipse(
          bv.sprite.x,
          bv.sprite.y + 8,
          this.isCompact ? 66 : 94,
          this.isCompact ? 32 : 44
        );
        if (isTargeted) {
          bv.glowGfx.lineStyle(2.5, cfg.colorNum, 0.85);
          bv.glowGfx.strokeEllipse(
            bv.sprite.x,
            bv.sprite.y + 8,
            this.isCompact ? 68 : 96,
            this.isCompact ? 34 : 46
          );
        }
      }
    });
  }

  private spawnRailcar(): void {
    const cooldownSet = new Set<ReactionType>(
      (Object.keys(this.bayCooldowns) as ReactionType[]).filter(
        (k) => this.bayCooldowns[k] > 2.5
      )
    );
    const reaction = pickReaction(this.carsSpawned, this.lastSpawnType, cooldownSet);
    this.lastSpawnType = reaction.type;
    this.carsSpawned += 1;

    // Periodic unstable hazardous cargo car (every ~5th car starting at #5)
    const isHazard =
      this.carsSpawned >= 5 && (this.carsSpawned % 5 === 0 || (this.carsSpawned > 14 && Math.random() < 0.28));

    const carScale = Math.min(0.32, (this.yard.h * 0.13) / 256);
    const sprite = this.add
      .image(0, 0, isHazard ? 'railcar_hazard' : 'railcar_base')
      .setOrigin(0.5, 0.62)
      .setScale(carScale)
      .setDepth(18);

    // Floating high-contrast chemical equation tag above railcar
    const tagContainer = this.add.container(0, 0).setDepth(32);
    const tagBg = this.add.graphics();
    const tagText = this.add
      .text(0, 0, reaction.equation, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: this.isCompact ? '12px' : '14px',
        color: isHazard ? '#ecfccb' : '#ffffff',
      })
      .setOrigin(0.5);

    const padX = 12;
    const dotStripW = reaction.cargoPattern.length * 10 + 6;
    const boxW = Math.max(110, tagText.width + padX * 2 + dotStripW);
    const boxH = this.isCompact ? 24 : 28;
    tagText.setPosition(dotStripW / 2 - 2, 0);

    tagBg.fillStyle(isHazard ? 0x1a2e05 : 0x0b1220, 0.94);
    tagBg.fillRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 7);
    tagBg.fillTriangle(-5, boxH / 2 - 1, 5, boxH / 2 - 1, 0, boxH / 2 + 6);
    tagBg.lineStyle(2, isHazard ? 0xa3e635 : 0x38bdf8, 0.95);
    tagBg.strokeRoundedRect(-boxW / 2, -boxH / 2, boxW, boxH, 7);

    // Molecular cargo colored atom dots on left of tag
    reaction.cargoPattern.forEach((hex, i) => {
      const colNum = parseInt(hex.replace('#', ''), 16);
      tagBg.fillStyle(colNum, 1);
      tagBg.fillCircle(-boxW / 2 + 11 + i * 10, 0, 3.6);
      tagBg.lineStyle(1, 0x0f172a, 0.8);
      tagBg.strokeCircle(-boxW / 2 + 11 + i * 10, 0, 3.6);
    });

    const hazardBar = isHazard ? this.add.graphics() : undefined;
    tagContainer.add(hazardBar ? [tagBg, tagText, hazardBar] : [tagBg, tagText]);

    const car: Railcar = {
      id: this.nextCarId++,
      reaction,
      isHazard,
      segment: 'ENTRY_J1',
      t: 0,
      speedMult: isHazard ? 1.06 : 1.0,
      age: 0,
      smokeTimer: 0,
      leakingSmoke: false,
      sprite,
      tagContainer,
      tagBg,
      tagText,
      hazardBar,
    };

    this.cars.push(car);
    this.syncCarPosition(car);

    if (isHazard) {
      this.soundMgr.playSteam();
      this.showRadioMessage(
        'Unstable hazardous cargo on the trunk! Route it quickly before it leaks smoke across the yard!'
      );
    }
  }

  private syncAllCarPositions(): void {
    for (const car of this.cars) {
      this.syncCarPosition(car);
    }
  }

  private syncCarPosition(car: Railcar): void {
    const sample = sampleSegment(car.segment, car.t, this.yard);
    car.sprite.setPosition(sample.x, sample.y);

    // Base railcar sprite faces NE (up-right). Flip horizontally when moving down-right (SE).
    car.sprite.setFlipX(sample.dy > 10);

    const tagOffsetY = this.isCompact ? -30 : -38;
    const halfTagW = Math.max(60, car.tagText.width * 0.5 + 28);
    const clampedTagX = Phaser.Math.Clamp(
      sample.x,
      halfTagW + 6,
      this.scale.width - halfTagW - 6
    );
    car.tagContainer.setPosition(clampedTagX, sample.y + tagOffsetY);

    if (car.isHazard && car.hazardBar) {
      car.hazardBar.clear();
      const pct = Phaser.Math.Clamp(1 - car.age / HAZARD_LEAK_DELAY, 0, 1);
      const barW = 54;
      car.hazardBar.fillStyle(0x0f172a, 0.9);
      car.hazardBar.fillRect(-barW / 2, 13, barW, 4);
      car.hazardBar.fillStyle(pct > 0.35 ? 0xa3e635 : 0xef4444, 1);
      car.hazardBar.fillRect(-barW / 2, 13, barW * pct, 4);
    }
  }

  private destroyCar(car: Railcar): void {
    car.sprite.destroy();
    car.tagContainer.destroy();
  }

  private clearCars(): void {
    for (const c of this.cars) this.destroyCar(c);
    this.cars = [];
  }

  private handleCarArrival(car: Railcar, bayIndex: number): void {
    const bayCfg = BAY_CONFIGS[bayIndex];
    const bayVis = this.bayVisuals[bayIndex];
    const bayPos = { x: bayVis.sprite.x, y: bayVis.sprite.y };

    const isOffline = this.bayCooldowns[bayCfg.type] > 0;
    const isCorrect = !isOffline && car.reaction.type === bayCfg.type;

    this.carsRouted += 1;
    this.typeStats[car.reaction.type].total += 1;

    if (isCorrect) {
      this.carsCorrect += 1;
      this.typeStats[car.reaction.type].ok += 1;
      this.combo += 1;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;

      const mult = Math.min(5, 1 + Math.floor(this.combo / 2));
      const hazardBonus = car.isHazard ? 250 : 0;
      const pts = 100 * mult + hazardBonus;
      this.score += pts;

      this.pressure = Math.min(100, this.pressure + 22);
      bayVis.flashTimer = 0.28;

      this.soundMgr.playCorrect(this.combo);
      this.emitSteamBurst(bayPos.x, bayPos.y - 16, 10, bayCfg.colorNum);
      this.spawnPopup(
        bayPos.x - 10,
        bayPos.y - 36,
        `+${pts} ${bayCfg.shortLabel}!`,
        bayCfg.glowHex
      );

      // Clearing a hazard car clears yard smoke!
      if (car.isHazard) {
        this.clearSmoke();
        this.showRadioMessage('Hazard cargo stabilized! Visibility restored across the yard.');
      }

      // Grant Pressure Booster Shield every 4 combo hits
      if (this.combo > 0 && this.combo % 4 === 0) {
        if (this.shields < 3) {
          this.shields += 1;
          this.showRadioMessage(
            'Combo peaking! Pressure Booster Shield charged — hit SHIELD to prevent cooldowns.'
          );
        } else {
          this.showRadioMessage('Pressure gauge peaking! Keep those junctions snapping!');
        }
        this.soundMgr.playWhistle();
        this.emitTowerSteam(12);
        this.pulseWhistleRing();
      }
    } else {
      // Mistake: wrong bay or bay offline
      if (this.shieldActive) {
        this.shieldActive = false;
        this.soundMgr.playShieldBlock();
        this.emitSteamBurst(bayPos.x, bayPos.y - 10, 12, 0x38bdf8);
        this.spawnPopup(bayPos.x - 16, bayPos.y - 36, 'SHIELD ABSORBED!', '#7dd3fc');
        this.showRadioMessage(
          `Pressure Shield absorbed the misroute! (${BAY_BY_TYPE[car.reaction.type].label} needed)`
        );
      } else {
        this.lives = Math.max(0, this.lives - 1);
        this.combo = 0;
        this.pressure = Math.max(0, this.pressure - 35);
        this.bayCooldowns[bayCfg.type] = BAY_COOLDOWN_SEC;

        this.soundMgr.playAlarm();
        vibratePulse(40);
        this.cameras.main.shake(180, 0.008);
        this.emitSteamBurst(bayPos.x, bayPos.y - 10, 14, 0xef4444);

        const reason = isOffline
          ? 'BAY OFFLINE!'
          : `WRONG! NEEDS ${BAY_BY_TYPE[car.reaction.type].shortLabel}`;
        this.spawnPopup(bayPos.x - 20, bayPos.y - 38, reason, '#fca5a5');
        this.showRadioMessage(
          isOffline
            ? `${bayCfg.label} bay is on cooldown! Route around offline bays.`
            : `Wrong bay! ${car.reaction.equation} is ${BAY_BY_TYPE[car.reaction.type].label}. Bay cooling down!`
        );
      }
    }

    this.destroyCar(car);
    this.updateHudDisplay();
    this.checkEndConditions();
  }

  private checkCarCollisions(): void {
    const minDist = this.isCompact ? 34 : 46;
    const toRemove = new Set<number>();

    for (let i = 0; i < this.cars.length; i++) {
      for (let j = i + 1; j < this.cars.length; j++) {
        const a = this.cars[i];
        const b = this.cars[j];
        if (toRemove.has(a.id) || toRemove.has(b.id)) continue;
        // Only collide if on same segment or close to same junction
        if (a.segment !== b.segment) continue;
        const dist = Math.hypot(a.sprite.x - b.sprite.x, a.sprite.y - b.sprite.y);
        if (dist < minDist) {
          toRemove.add(a.id);
          toRemove.add(b.id);
          const mx = (a.sprite.x + b.sprite.x) / 2;
          const my = (a.sprite.y + b.sprite.y) / 2;
          this.emitSteamBurst(mx, my, 16, 0xf97316);
          this.soundMgr.playAlarm();
          this.cameras.main.shake(220, 0.01);
          this.spawnPopup(mx, my - 26, 'RAILCAR COLLISION!', '#fca5a5');

          if (this.shieldActive) {
            this.shieldActive = false;
            this.showRadioMessage('Pressure Shield absorbed the track collision!');
          } else {
            this.lives = Math.max(0, this.lives - 1);
            this.combo = 0;
            this.pressure = Math.max(0, this.pressure - 40);
          }
          this.carsRouted += 2;
        }
      }
    }

    if (toRemove.size > 0) {
      this.cars = this.cars.filter((c) => {
        if (toRemove.has(c.id)) {
          this.destroyCar(c);
          return false;
        }
        return true;
      });
      this.updateHudDisplay();
      this.checkEndConditions();
    }
  }

  private checkEndConditions(): void {
    if (this.screen !== 'playing') return;
    if (this.lives <= 0) {
      this.finishShift(false);
    } else if (this.carsRouted >= TARGET_SHIFT_CARS && this.cars.length === 0) {
      this.finishShift(true);
    }
  }

  private finishShift(won: boolean): void {
    this.screen = 'gameover';
    this.shiftWon = won;
    this.paused = false;
    this.clearCars();
    this.clearSmoke();

    if (won) {
      this.soundMgr.playWhistle();
      this.saveData.shiftsCompleted += 1;
    } else {
      this.soundMgr.playAlarm();
    }

    if (this.score > this.saveData.bestScore) {
      this.saveData.bestScore = this.score;
    }
    if (this.maxCombo > this.saveData.bestCombo) {
      this.saveData.bestCombo = this.maxCombo;
    }
    persistSaveData(this.saveData);

    this.radioContainer.setVisible(false);
    this.rebuildGameOverOverlay(this.scale.width, this.scale.height);
  }

  private showRadioMessage(msg: string): void {
    this.radioMsgText.setText(msg);
    this.radioContainer.setVisible(true);
    this.radioContainer.setAlpha(1);
    this.radioHideTimer = 5.5;
    this.soundMgr.playRadio();
  }

  private emitSteamBurst(x: number, y: number, count: number, tint = 0xffffff): void {
    for (let i = 0; i < count; i++) {
      const puff = this.add
        .image(x + Phaser.Math.Between(-8, 8), y + Phaser.Math.Between(-6, 6), 'soft_puff')
        .setTint(tint)
        .setDepth(35)
        .setScale(Phaser.Math.FloatBetween(0.22, 0.45))
        .setAlpha(0.85);

      this.tweens.add({
        targets: puff,
        x: puff.x + Phaser.Math.Between(-34, 34),
        y: puff.y - Phaser.Math.Between(24, 58),
        scale: puff.scale * 2.1,
        alpha: 0,
        duration: Phaser.Math.Between(420, 760),
        ease: 'Cubic.Out',
        onComplete: () => puff.destroy(),
      });
    }
  }

  private emitTowerSteam(count: number): void {
    const x = this.towerSprite.x;
    const y = this.towerSprite.y - this.towerSprite.displayHeight * 0.82;
    this.emitSteamBurst(x, y, count, 0xfef9c3);
  }

  private pulseWhistleRing(): void {
    const x = this.towerSprite.x;
    const y = this.towerSprite.y - this.towerSprite.displayHeight * 0.78;
    const state = { r: 10, a: 0.9 };
    this.tweens.add({
      targets: state,
      r: 72,
      a: 0,
      duration: 520,
      ease: 'Cubic.Out',
      onUpdate: () => {
        this.towerWhistleRing.clear();
        this.towerWhistleRing.lineStyle(3, 0xfef08a, state.a);
        this.towerWhistleRing.strokeCircle(x, y, state.r);
      },
      onComplete: () => this.towerWhistleRing.clear(),
    });
  }

  private spawnSmokeCloud(x: number, y: number): void {
    if (this.smokeClouds.length >= 16) return;
    const sprite = this.add
      .image(x + Phaser.Math.Between(-18, 18), y + Phaser.Math.Between(-18, 18), 'soft_puff')
      .setTint(0x65a30d)
      .setDepth(42)
      .setScale(this.isCompact ? 1.5 : 2.3)
      .setAlpha(0);

    this.smokeClouds.push({
      sprite,
      vx: Phaser.Math.FloatBetween(-16, 22),
      vy: Phaser.Math.FloatBetween(-14, 10),
      life: 0,
      maxLife: Phaser.Math.FloatBetween(4.2, 6.2),
      baseAlpha: Phaser.Math.FloatBetween(0.42, 0.58),
      baseScale: this.isCompact ? 1.8 : 2.7,
    });
  }

  private clearSmoke(): void {
    for (const sc of this.smokeClouds) sc.sprite.destroy();
    this.smokeClouds = [];
  }

  private spawnPopup(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: this.isCompact ? '14px' : '17px',
        color,
        stroke: '#090d16',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(52);

    this.popups.push({ text: t, vy: -36, life: 0, maxLife: 1.05 });
  }

  private clearPopups(): void {
    for (const p of this.popups) p.text.destroy();
    this.popups = [];
  }

  private pollHardwareGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const pressed = pad.buttons.map((b) => Boolean(b?.pressed));
    const justPressed = (idx: number) => pressed[idx] && !this.lastGamepadButtons[idx];

    if (this.screen === 'title' || this.screen === 'gameover') {
      if (justPressed(0) || justPressed(9)) {
        this.startGame();
      }
    } else if (this.screen === 'playing' && !this.paused) {
      if (justPressed(0)) this.toggleJunction('J1');
      if (justPressed(1)) this.toggleJunction('J2');
      if (justPressed(2)) this.toggleJunction('J3');
      if (justPressed(3)) this.toggleJunction('J4');
      if (justPressed(4) || justPressed(5)) this.activateShield();
      if (justPressed(9)) this.setPaused(true);
    } else if (this.screen === 'playing' && this.paused) {
      if (justPressed(9) || justPressed(0)) this.setPaused(false);
    }

    this.lastGamepadButtons = pressed;
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;

    // Ambient tower steam even on title screen for living world feel
    this.ambientSteamTimer -= dt;
    if (this.ambientSteamTimer <= 0) {
      this.ambientSteamTimer = 2.4;
      this.emitTowerSteam(2);
    }

    // Update animated chevrons & bay glows continuously
    this.redrawAllTracks();
    this.updateBayGlows();

    // Update popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life += dt;
      p.text.y += p.vy * dt;
      p.text.setAlpha(Math.max(0, 1 - p.life / p.maxLife));
      if (p.life >= p.maxLife) {
        p.text.destroy();
        this.popups.splice(i, 1);
      }
    }

    if (this.screen !== 'playing' || this.paused) return;

    // Decay pressure slowly when idle
    if (this.pressure > 0) {
      this.pressure = Math.max(0, this.pressure - dt * 2.2);
    }

    // Bay cooldowns & flash timers
    let hudDirty = false;
    for (const bv of this.bayVisuals) {
      if (bv.flashTimer > 0) bv.flashTimer = Math.max(0, bv.flashTimer - dt);
      if (this.bayCooldowns[bv.type] > 0) {
        this.bayCooldowns[bv.type] = Math.max(0, this.bayCooldowns[bv.type] - dt);
      }
    }

    // Supervisor radio auto-fade
    if (this.radioHideTimer > 0) {
      this.radioHideTimer -= dt;
      if (this.radioHideTimer <= 0.6) {
        this.radioContainer.setAlpha(Math.max(0, this.radioHideTimer / 0.6));
      }
      if (this.radioHideTimer <= 0) {
        this.radioContainer.setVisible(false);
      }
    }

    // Spawn incoming reaction railcars with fair spacing
    if (this.carsSpawned < TARGET_SHIFT_CARS) {
      this.spawnTimer -= dt;
      const entryClear = this.cars.every(
        (c) => c.segment !== 'ENTRY_J1' || c.t > 0.42
      );
      if (this.spawnTimer <= 0 && entryClear) {
        this.spawnRailcar();
        const comboFactor = Math.min(0.85, this.combo * 0.08);
        const waveFactor = Math.min(1.1, this.carsSpawned * 0.045);
        this.spawnTimer = Math.max(2.6, 5.1 - comboFactor - waveFactor);
        hudDirty = true;
      }
    }

    // Advance railcars along the spline graph
    const basePxPerSec =
      (this.yard.w * 0.082) *
      (1 + Math.min(0.65, this.combo * 0.075) + Math.min(0.25, this.carsRouted * 0.01));

    const arrived: { car: Railcar; bayIndex: number }[] = [];

    for (const car of this.cars) {
      car.age += dt;
      const segLen = getSegmentLength(car.segment, this.yard);
      const speedPx = basePxPerSec * car.speedMult;
      car.t += (speedPx * dt) / segLen;

      // Unstable hazardous cargo leaks visibility-reducing smoke if delayed too long
      if (car.isHazard && car.age >= HAZARD_LEAK_DELAY) {
        car.leakingSmoke = true;
        car.smokeTimer -= dt;
        if (car.smokeTimer <= 0) {
          car.smokeTimer = 0.55;
          this.spawnSmokeCloud(car.sprite.x, car.sprite.y);
        }
      }

      if (car.t >= 1) {
        const overflow = (car.t - 1) * segLen;
        const nextSeg = getNextSegment(car.segment, this.junctions);
        if (nextSeg) {
          car.segment = nextSeg;
          const nextLen = getSegmentLength(nextSeg, this.yard);
          car.t = Math.min(0.99, overflow / nextLen);
          this.syncCarPosition(car);
        } else {
          const targetBay = SEGMENT_MAP[car.segment].targetBayIndex ?? 0;
          arrived.push({ car, bayIndex: targetBay });
        }
      } else {
        this.syncCarPosition(car);
      }
    }

    // Process bay arrivals
    if (arrived.length > 0) {
      const arrivedIds = new Set(arrived.map((a) => a.car.id));
      this.cars = this.cars.filter((c) => !arrivedIds.has(c.id));
      for (const item of arrived) {
        this.handleCarArrival(item.car, item.bayIndex);
      }
    }

    // Check car-to-car collisions
    this.checkCarCollisions();

    // Update drifting hazardous smoke clouds
    for (let i = this.smokeClouds.length - 1; i >= 0; i--) {
      const sc = this.smokeClouds[i];
      sc.life += dt;
      sc.sprite.x += sc.vx * dt;
      sc.sprite.y += sc.vy * dt;
      const t = sc.life / sc.maxLife;
      const fadeIn = Math.min(1, t * 4);
      const fadeOut = Math.max(0, 1 - Math.max(0, t - 0.65) / 0.35);
      sc.sprite.setAlpha(sc.baseAlpha * fadeIn * fadeOut);
      sc.sprite.setScale(sc.baseScale * (0.75 + t * 0.55));
      if (sc.life >= sc.maxLife) {
        sc.sprite.destroy();
        this.smokeClouds.splice(i, 1);
      }
    }

    if (hudDirty || Math.floor(this.simTime * 10) !== Math.floor((this.simTime - dt) * 10)) {
      this.updateHudDisplay();
    }
  }

  update(_time: number, delta: number): void {
    this.pollHardwareGamepad();
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.saveData.bestScore,
      lives: this.lives,
      maxLives: MAX_LIVES,
      combo: this.combo,
      maxCombo: this.maxCombo,
      pressure: Math.round(this.pressure),
      shields: this.shields,
      shieldActive: this.shieldActive,
      carsRouted: this.carsRouted,
      carsCorrect: this.carsCorrect,
      targetCars: TARGET_SHIFT_CARS,
      activeCarCount: this.cars.length,
      smokeLevel: this.smokeClouds.length,
      paused: this.paused,
      shiftWon: this.shiftWon,
      junctions: { ...this.junctions },
      bayCooldowns: { ...this.bayCooldowns },
      player: {
        x: Math.round(this.towerSprite?.x ?? 0),
        y: Math.round(this.towerSprite?.y ?? 0),
      },
    };
  }

  private exposeGameHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
      },
      pause(): void {
        self.setPaused(true);
      },
      resume(): void {
        self.setPaused(false);
      },
      startGame(): void {
        self.startGame();
      },
      toggleJunction(id: JunctionId): void {
        self.toggleJunction(id);
      },
      activateShield(): boolean {
        return self.activateShield();
      },
    };
  }
}
